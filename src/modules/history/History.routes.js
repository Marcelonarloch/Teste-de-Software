import express from 'express';
import { 
  getUserHistory,      // ← nome correto (não getHistory)
  addToHistory, 
  clearHistory,
  removeFromHistory,   // ← adicionar
  hasWatched,          // ← adicionar
  continueWatching     // ← adicionar
} from './History.controller.js';

const router = express.Router();

// Rotas existentes (com nomes corrigidos)
router.get('/user/:userId', getUserHistory);        // Listar histórico
router.post('/', addToHistory);                     // Adicionar ao histórico
router.delete('/user/:userId', clearHistory);       // Limpar histórico

// Rotas que estavam faltando
router.delete('/:id', removeFromHistory);           // Remover vídeo específico
router.get('/check/:userId/:videoId', hasWatched);  // Verificar se assistiu
router.get('/continue/:userId', continueWatching);  // Continuar assistindo

export default router;