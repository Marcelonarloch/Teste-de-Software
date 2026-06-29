import { Favorite } from './Favorites.model.js';

// ========== ADICIONAR AOS FAVORITOS ==========
export const addFavorite = async (req, res) => {
  try {
    const { userId, videoId, videoTitle, thumbnail } = req.body;
    
    // Verifica se já está favoritado
    const exists = await Favorite.findOne({ where: { userId, videoId } });
    
    if (exists) {
      return res.status(400).json({ message: "Vídeo já está nos favoritos" });
    }
    
    const favorite = await Favorite.create({
      userId,
      videoId,
      videoTitle,
      thumbnail
    });
    
    res.status(201).json({ message: "Adicionado aos favoritos", favorite });
    
  } catch (error) {
    res.status(500).json({ message: "Erro ao adicionar favorito", error: error.message });
  }
};

// ========== LISTAR FAVORITOS DO USUÁRIO ==========
export const getFavorites = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const favorites = await Favorite.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']]  // do mais recente para o mais antigo
    });
    
    res.status(200).json(favorites);
    
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar favoritos", error: error.message });
  }
};

// ========== REMOVER DOS FAVORITOS ==========
export const removeFavorite = async (req, res) => {
  try {
    const { id } = req.params;
    
    const deleted = await Favorite.destroy({ where: { id } });
    
    if (!deleted) {
      return res.status(404).json({ message: "Favorito não encontrado" });
    }
    
    res.status(200).json({ message: "Removido dos favoritos" });
    
  } catch (error) {
    res.status(500).json({ message: "Erro ao remover favorito", error: error.message });
  }
};

// ========== REMOVER POR VÍDEO E USUÁRIO ==========
export const removeFavoriteByVideo = async (req, res) => {
  try {
    const { userId, videoId } = req.body;
    
    const deleted = await Favorite.destroy({ where: { userId, videoId } });
    
    if (!deleted) {
      return res.status(404).json({ message: "Favorito não encontrado" });
    }
    
    res.status(200).json({ message: "Removido dos favoritos" });
    
  } catch (error) {
    res.status(500).json({ message: "Erro ao remover favorito", error: error.message });
  }
};

// ========== VERIFICAR SE VÍDEO É FAVORITO ==========
export const isFavorite = async (req, res) => {
  try {
    const { userId, videoId } = req.params;
    
    const favorite = await Favorite.findOne({ where: { userId, videoId } });
    
    res.status(200).json({ isFavorite: !!favorite });
    // Retorna true se existir, false se não
    
  } catch (error) {
    res.status(500).json({ message: "Erro ao verificar favorito", error: error.message });
  }
};

// ========== CONTAR FAVORITOS DE UM VÍDEO ==========
export const countFavorites = async (req, res) => {
  try {
    const { videoId } = req.params;
    
    const count = await Favorite.count({ where: { videoId } });
    
    res.status(200).json({ videoId, favorites: count });
    
  } catch (error) {
    res.status(500).json({ message: "Erro ao contar favoritos", error: error.message });
  }
};