import express from 'express';
import { 
  getVideos, 
  getVideoById, 
  createVideo, 
  updateVideo, 
  deleteVideo,
  getVideosByCategory,
  incrementViews
} from './Videos.controller.js';  

const router = express.Router();

router.get('/', getVideos);
router.get('/category/:categoryId', getVideosByCategory); // ✅ específica antes
router.get('/:id', getVideoById);
router.put('/:id/views', incrementViews);
router.post('/', createVideo);
router.put('/:id', updateVideo);
router.delete('/:id', deleteVideo);

export default router;