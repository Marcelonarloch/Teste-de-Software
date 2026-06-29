import { History } from './History.model.js';

// ========== ADICIONAR VÍDEO AO HISTÓRICO ==========
export const addToHistory = async (req, res) => {
  try {
    const { userId, videoId, videoTitle, thumbnail, progress } = req.body;
    
    let history = await History.findOne({ where: { userId, videoId } });
    
    if (history) {
      history.watchedAt = new Date();
      history.progress = progress || history.progress;
      await history.save();
      return res.status(200).json(history);
    }
    
    history = await History.create({
      userId,
      videoId,
      videoTitle,
      thumbnail,
      progress: progress || 0
    });
    
    res.status(201).json(history);
    
  } catch (error) {
    res.status(500).json({ message: "Erro ao adicionar ao histórico", error: error.message });
  }
};

// ========== LISTAR HISTÓRICO DO USUÁRIO ==========
export const getUserHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const history = await History.findAll({
      where: { userId },
      order: [['watchedAt', 'DESC']]
    });
    
    res.status(200).json(history);
    
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar histórico", error: error.message });
  }
};

// ========== REMOVER VÍDEO DO HISTÓRICO ==========
export const removeFromHistory = async (req, res) => {
  try {
    const { id } = req.params;
    
    await History.destroy({ where: { id } });
    res.status(200).json({ message: "Vídeo removido do histórico" });
    
  } catch (error) {
    res.status(500).json({ message: "Erro ao remover do histórico", error: error.message });
  }
};

// ========== LIMPAR TODO O HISTÓRICO DO USUÁRIO ==========
export const clearHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    
    await History.destroy({ where: { userId } });
    res.status(200).json({ message: "Histórico limpo com sucesso!" });
    
  } catch (error) {
    res.status(500).json({ message: "Erro ao limpar histórico", error: error.message });
  }
};

// ========== VERIFICAR SE USUÁRIO JÁ ASSISTIU ==========
export const hasWatched = async (req, res) => {
  try {
    const { userId, videoId } = req.params;
    
    const history = await History.findOne({ where: { userId, videoId } });
    
    res.status(200).json({ 
      watched: !!history,
      progress: history?.progress || 0 
    });
    
  } catch (error) {
    res.status(500).json({ message: "Erro ao verificar histórico", error: error.message });
  }
};

// ========== CONTINUAR ASSISTINDO (últimos vídeos) ==========
export const continueWatching = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const history = await History.findAll({
      where: { userId, progress: { [Op.lt]: 100 } },
      order: [['watchedAt', 'DESC']],
      limit: 10
    });
    
    res.status(200).json(history);
    
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar 'continuar assistindo'", error: error.message });
  }
};