import express from 'express';
import { isAuthenticated } from '../../middlewares/auth.js';
import {
  getForum,
  getTopic,
  createTopic,
  createReply,
  deleteTopic,
  deleteReply
} from './Forum.controller.js';

const router = express.Router();

// Todas as rotas exigem login
router.use(isAuthenticated);

// Listar tópicos
router.get('/', getForum);

// Criar tópico
router.post('/topic/create', createTopic);

// Ver tópico
router.get('/topic/:id', getTopic);

// Responder tópico
router.post('/topic/:id/reply', createReply);

// Deletar
router.post('/topic/:id/delete', deleteTopic);
router.post('/reply/:id/delete', deleteReply);

export default router;