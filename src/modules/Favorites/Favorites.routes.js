import express from 'express';
import { 
  addFavorite, 
  getFavorites, 
  removeFavorite, 
  removeFavoriteByVideo, 
  isFavorite, 
  countFavorites 
} from './Favortes.controller.js';

const router = express.Router();

router.post('/', addFavorite);
router.get('/user/:userId', getFavorites);
router.delete('/:id', removeFavorite);
router.delete('/', removeFavoriteByVideo);
router.get('/check/:userId/:videoId', isFavorite);
router.get('/count/:videoId', countFavorites);

export default router;