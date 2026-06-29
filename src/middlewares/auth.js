// src/middlewares/auth.js

// ========== MIDDLEWARES DE AUTENTICAÇÃO ==========

export const isAuthenticated = (req, res, next) => {
  if (!req.session.user) {
    req.flash('error', 'Faça login primeiro para acessar esta página');
    return res.redirect('/login');
  }
  next();
};

export const isAdmin = (req, res, next) => {
  if (!req.session.user) {
    req.flash('error', 'Faça login primeiro');
    return res.redirect('/login');
  }

  if (req.session.user.role !== 'admin') {
    req.flash('error', 'Acesso negado. Área restrita para administradores.');
    return res.redirect('/');
  }

  next();
};

// ========== MIDDLEWARES DE PERMISSÃO ==========

export const hasPermission = (moduleName) => {
  return (req, res, next) => {
    if (!req.session.user) {
      req.flash('error', 'Faça login primeiro');
      return res.redirect('/login');
    }

    if (req.session.user.role === 'admin') {
      return next();
    }

    const userPermissions = req.session.user.permissions || {};

    if (userPermissions[moduleName] === true) {
      return next();
    }

    req.flash('error', `Você não tem permissão para acessar o módulo ${moduleName}`);
    return res.redirect('/');
  };
};

export const canManageUsers = (req, res, next) => {
  if (!req.session.user) {
    req.flash('error', 'Faça login primeiro');
    return res.redirect('/login');
  }

  const user = req.session.user;

  if (user.role === 'admin') {
    return next();
  }

  const permissions = user.permissions || {};
  if (permissions.users === true || permissions.admin === true) {
    return next();
  }

  req.flash('error', 'Você não tem permissão para gerenciar usuários');
  return res.redirect('/');
};

export const canManageVideos = (req, res, next) => {
  if (!req.session.user) {
    req.flash('error', 'Faça login primeiro');
    return res.redirect('/login');
  }

  const user = req.session.user;

  if (user.role === 'admin') {
    return next();
  }

  const permissions = user.permissions || {};
  if (permissions.videos === true) {
    return next();
  }

  req.flash('error', 'Você não tem permissão para gerenciar vídeos');
  return res.redirect('/');
};

export const canModerateForum = (req, res, next) => {
  if (!req.session.user) {
    req.flash('error', 'Faça login primeiro');
    return res.redirect('/login');
  }

  const user = req.session.user;

  if (user.role === 'admin') {
    return next();
  }

  const permissions = user.permissions || {};
  if (permissions.forum === true) {
    return next();
  }

  req.flash('error', 'Você não tem permissão para moderar o fórum');
  return res.redirect('/forum');
};

// ========== CARREGAR PERMISSÕES NA SESSÃO ==========
// ✅ Se estiver usando UserModel (JSON)
export const loadUserPermissions = async (req, res, next) => {
  if (req.session.user) {
    try {
      // Importar o UserModel correto
      const { default: UserModel } = await import('../models/UserModel.js');
      
      // Buscar usuário pelo ID
      const user = UserModel.findById(req.session.user.id);
      
      if (user) {
        req.session.user.role = user.role;
        req.session.user.permissions = user.permissions || {};
      }
    } catch (err) {
      console.error('Erro ao carregar permissões da sessão:', err.message);
    }
  }
  next();
};

// ========== EXPORTAR TODOS ==========
export default {
  isAuthenticated,
  isAdmin,
  hasPermission,
  canManageUsers,
  canManageVideos,
  canModerateForum,
  loadUserPermissions,
};