// src/modules/admin/admin.routes.js
import express from 'express';
import {
  isAdmin,
  canManageUsers,
  canManageVideos,
} from '../../middlewares/auth.js';
import {
  getDashboard,
  getVideos,
  createVideo,
  deleteVideo,
  getCategories,
  createCategory,
  deleteCategory,
  getUsers,
  updateUserRole,
  updateUserPermissions,
  deleteUser,
  getPermissions,           // ← Adicionar se tiver
} from './admin.controller.js';

const router = express.Router();

// Todos precisam ser admin (ou ter permissão específica via middleware abaixo)
router.use(isAdmin);

// Dashboard — só admin puro
router.get('/', getDashboard);
router.get('/dashboard', getDashboard);

// ── Vídeos ────────────────────────────────────────────────────
router.get('/videos',             canManageVideos, getVideos);
router.post('/videos/create',     canManageVideos, createVideo);
router.post('/videos/:id/delete', canManageVideos, deleteVideo);

// ── Categorias ────────────────────────────────────────────────
// Só admin puro (sem middleware extra, isAdmin já cobre)
router.get('/categories',              getCategories);
router.post('/categories/create',      createCategory);
router.post('/categories/:id/delete',  deleteCategory);

// ── Usuários ──────────────────────────────────────────────────
router.get('/users',                    canManageUsers, getUsers);
router.post('/users/:id/role',          canManageUsers, updateUserRole);
router.post('/users/:id/permissions',   canManageUsers, updateUserPermissions);
router.post('/users/:id/delete',        canManageUsers, deleteUser);

// ── PERMISSÕES (adicione se tiver a view) ─────────────────────
router.get('/permissions', getPermissions); // se tiver

export default router;