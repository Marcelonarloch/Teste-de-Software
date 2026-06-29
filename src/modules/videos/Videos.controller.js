import { Video } from './Videos.model.js';
import { Category } from '../categories/Category.model.js';

// ========== LISTAR TODOS OS VÍDEOS ==========
export const getVideos = async (req, res) => {
  try {
    const videos = await Video.findAll({
      include: [{ model: Category, attributes: ['id', 'name'] }],
      order: [['createdAt', 'DESC']]
    });
    
    res.status(200).json(videos);
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar vídeos", error: error.message });
  }
};

// ========== BUSCAR VÍDEO POR ID ==========
export const getVideoById = async (req, res) => {
  try {
    const video = await Video.findByPk(req.params.id, {
      include: [{ model: Category, attributes: ['id', 'name'] }]
    });
    
    if (!video) {
      return res.status(404).json({ message: "Vídeo não encontrado" });
    }
    
    res.status(200).json(video);
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar vídeo", error: error.message });
  }
};

// ========== CRIAR NOVO VÍDEO ==========
export const createVideo = async (req, res) => {
  try {
    const { title, description, url, thumbnail, categoryId } = req.body;
    
    const video = await Video.create({
      title,
      description,
      url,
      thumbnail,
      categoryId
    });
    
    res.status(201).json(video);
  } catch (error) {
    res.status(400).json({ message: "Erro ao criar vídeo", error: error.message });
  }
};

// ========== ATUALIZAR VÍDEO ==========
export const updateVideo = async (req, res) => {
  try {
    const video = await Video.findByPk(req.params.id);
    
    if (!video) {
      return res.status(404).json({ message: "Vídeo não encontrado" });
    }
    
    await video.update(req.body);
    res.status(200).json(video);
  } catch (error) {
    res.status(400).json({ message: "Erro ao atualizar vídeo", error: error.message });
  }
};

// ========== DELETAR VÍDEO ==========
export const deleteVideo = async (req, res) => {
  try {
    const video = await Video.findByPk(req.params.id);
    
    if (!video) {
      return res.status(404).json({ message: "Vídeo não encontrado" });
    }
    
    await video.destroy();
    res.status(200).json({ message: "Vídeo deletado com sucesso!" });
  } catch (error) {
    res.status(500).json({ message: "Erro ao deletar vídeo", error: error.message });
  }
};

// ========== BUSCAR VÍDEOS POR CATEGORIA ==========
export const getVideosByCategory = async (req, res) => {
  try {
    const videos = await Video.findAll({
      where: { categoryId: req.params.categoryId },
      order: [['createdAt', 'DESC']]
    });
    
    res.status(200).json(videos);
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar vídeos por categoria", error: error.message });
  }
};

// ========== INCREMENTAR VISUALIZAÇÃO ==========
export const incrementViews = async (req, res) => {
  try {
    const video = await Video.findByPk(req.params.id);
    
    if (!video) {
      return res.status(404).json({ message: "Vídeo não encontrado" });
    }
    
    video.views = (video.views || 0) + 1;
    await video.save();
    
    res.status(200).json(video);
  } catch (error) {
    res.status(500).json({ message: "Erro ao atualizar visualizações", error: error.message });
  }
};