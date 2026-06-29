import { User } from './User.model.js';
import bcrypt from 'bcryptjs';

// Registrar usuário - CORRIGIDO
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validação básica
    if (!name || !email || !password) {
      req.flash('error', 'Todos os campos são obrigatórios');
      return res.redirect('/register');
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      req.flash('error', 'Email já cadastrado');
      return res.redirect('/register');
    }

    // Criar usuário - deixar o model lidar com a validação e hash
    const user = await User.create({ name, email, password });

    // Sessão - não forçar profile_picture se não existe
    req.session.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role || 'user',
      bio: user.bio || 'Edite sua bio!',
      profile_picture: user.profile_picture || null  // ← mudar para null
    };

    req.flash('success', 'Cadastro realizado com sucesso!');
    res.redirect('/feed');
    
  } catch (error) {
    console.error('Erro no registro:', error);
    
    // Capturar erros de validação do Sequelize
    if (error.name === 'SequelizeValidationError') {
      req.flash('error', error.errors[0].message);
    } else if (error.name === 'SequelizeUniqueConstraintError') {
      req.flash('error', 'Email já cadastrado');
    } else {
      req.flash('error', 'Erro ao cadastrar. Tente novamente.');
    }
    res.redirect('/register');
  }
};

// Login - OK
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      req.flash('error', 'Credenciais inválidas');
      return res.redirect('/login');
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      req.flash('error', 'Credenciais inválidas');
      return res.redirect('/login');
    }

    req.session.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      bio: user.bio || 'Edite sua bio!',
      profile_picture: user.profile_picture || null
    };

    req.flash('success', 'Login realizado com sucesso!');
    res.redirect('/feed');
  } catch (error) {
    console.error(error);
    req.flash('error', 'Erro interno do servidor');
    res.redirect('/login');
  }
};

// Logout - OK
export const logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Erro ao fazer logout:', err);
    }
    res.redirect('/login');
  });
};

// Buscar perfil por ID
export const getProfileById = async (userId) => {
  try {
    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password'] }
    });
    return user;
  } catch (error) {
    console.error(error);
    return null;
  }
};

// Buscar perfil
export const getProfile = async (req, res) => {
  try {
    const userId = req.session.user?.id;
    
    if (!userId) {
      req.flash('error', 'Você precisa estar logado');
      return res.redirect('/login');
    }
    
    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password'] }
    });
    
    if (!user) {
      req.flash('error', 'Usuário não encontrado');
      return res.redirect('/login');
    }
    
    res.render('profile', { 
      title: 'Perfil | Pet-Flix',
      user: user,
      messages: req.flash()
    });
  } catch (error) {
    console.error(error);
    req.flash('error', 'Erro interno do servidor');
    res.redirect('/feed');
  }
};

// Mostrar formulário de edição de perfil
export const showEditProfile = async (req, res) => {
  try {
    const userId = req.session.user?.id;
    
    if (!userId) {
      req.flash('error', 'Você precisa estar logado');
      return res.redirect('/login');
    }
    
    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password'] }
    });
    
    if (!user) {
      req.flash('error', 'Usuário não encontrado');
      return res.redirect('/login');
    }
    
    res.render('edit-profile', { 
      title: 'Editar Perfil | Pet-Flix',
      user: user,
      messages: req.flash()
    });
  } catch (error) {
    console.error(error);
    req.flash('error', 'Erro ao carregar formulário');
    res.redirect('/profile');
  }
};

// Atualizar perfil - CORRIGIDO
export const updateProfile = async (req, res) => {
  try {
    const userId = req.session.user?.id;
    
    if (!userId) {
      req.flash('error', 'Você precisa estar logado');
      return res.redirect('/login');
    }
    
    const { name, bio, password } = req.body;

    const updateData = { 
      name: name,
      bio: bio || null 
    };

    if (password && password.trim() !== '') {
      updateData.password = password; // O model vai validar e fazer hash
    }

    if (req.file) {
      updateData.profile_picture = req.file.filename;
    }

    await User.update(updateData, { 
      where: { id: userId },
      individualHooks: true // Importante para rodar o beforeUpdate
    });

    const updatedUser = await User.findByPk(userId, {
      attributes: { exclude: ['password'] }
    });
    
    req.session.user = {
      id: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      bio: updatedUser.bio,
      profile_picture: updatedUser.profile_picture
    };

    req.flash('success', 'Perfil atualizado com sucesso!');
    res.redirect('/profile');
    
  } catch (error) {
    console.error('Erro ao atualizar perfil:', error);
    
    if (error.name === 'SequelizeValidationError') {
      req.flash('error', error.errors[0].message);  
    } else {
      req.flash('error', 'Erro ao atualizar perfil');
    }
    res.redirect('/profile');
  }
};