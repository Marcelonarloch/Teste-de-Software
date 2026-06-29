import express from 'express';
import { 
  createComment,
  getComments, 
  deleteComment,
  likeVideo,
  unlikeVideo,
  getLikes
} from './Interaction.controller.js';

const router = express.Router();

// Comentários
router.post('/comments', createComment);
router.get('/comments/:videoId', getComments);
router.delete('/comments/:id', deleteComment);

// Curtidas
router.post('/likes', likeVideo);
router.delete('/likes', unlikeVideo);
router.get('/likes', getLikes);

export default router;