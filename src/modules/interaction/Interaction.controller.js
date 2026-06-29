import { Comment } from './comment.model.js';
import { Like } from './like.model.js';

// ===== COMENTÁRIOS =====
export const createComment = async (req, res) => {
  try {
    const comment = await Comment.create(req.body);
    res.status(201).json(comment);
  } catch (error) {
    res.status(500).json({ message: "Erro ao criar comentário", error: error.message });
  }
};

export const getComments = async (req, res) => {
  try {
    const comments = await Comment.findAll();
    res.status(200).json(comments);
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar comentários", error: error.message });
  }
};

export const deleteComment = async (req, res) => {
  try {
    await Comment.destroy({ where: { id: req.params.id } });
    res.status(200).json({ message: "Comentário deletado" });
  } catch (error) {
    res.status(500).json({ message: "Erro ao deletar comentário", error: error.message });
  }
};

// ===== CURTIDAS =====
export const likeVideo = async (req, res) => {
  try {
    const like = await Like.create(req.body);
    res.status(201).json(like);
  } catch (error) {
    res.status(500).json({ message: "Erro ao curtir vídeo", error: error.message });
  }
};

export const unlikeVideo = async (req, res) => {
  try {
    await Like.destroy({ 
      where: { 
        userId: req.body.userId, 
        videoId: req.body.videoId 
      } 
    });
    res.status(200).json({ message: "Curtida removida" });
  } catch (error) {
    res.status(500).json({ message: "Erro ao remover curtida", error: error.message });
  }
};

export const getLikes = async (req, res) => {
  try {
    const likes = await Like.findAll();
    res.status(200).json(likes);
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar curtidas", error: error.message });
  }
};