import express from 'express';
import {
  register,
  login,
  logout,
  getProfile,
  updateProfile
} from './User.controller.js';

const router = express.Router();

// Autenticação
router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);

// Perfil
router.get('/profile', getProfile);
router.post('/profile', updateProfile);

export default router;