import express from 'express';
import path from 'path';
import cookieParser from 'cookie-parser';
import logger from 'morgan';
import session from 'express-session';
import flash from 'connect-flash';
import expressLayouts from 'express-ejs-layouts';
import upload from './middlewares/multer.js';
import { isAuthenticated, loadUserPermissions, canManageVideos, canManageUsers } from './middlewares/auth.js'; // ← ADICIONADO

// Models
import './modules/user/User.model.js';
import './modules/videos/Videos.model.js';
import './modules/categories/Category.model.js';
import './modules/history/History.model.js';
import './modules/Favorites/Favorites.model.js';
import './modules/forum/associations.js';

// Rotas
import userRoutes from './modules/user/User.routes.js';
import videoRoutes from './modules/videos/Videos.routes.js';
import healthRoutes from './modules/health/health.routes.js';
import adminRoutes from './modules/admin/admin.routes.js';
import forumRoutes from './modules/forum/Forum.routes.js';
import favoritesRoutes from './modules/Favorites/Favorites.routes.js';
import historyRoutes from './modules/history/History.routes.js';
import categoryRoutes from './modules/categories/Category.routes.js';
import interactionRoutes from './modules/interaction/Interaction.routes.js';

export const app = express();

// Configuração do EJS
app.set('views', path.join(process.cwd(), 'src/views/pages'));
app.set('layout', path.join(process.cwd(), 'src/views/layouts/main'));
app.use(expressLayouts);
app.set('view engine', 'ejs');

// Middlewares básicos
app.use(logger('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use(express.static(path.join(process.cwd(), 'src/public')));

// ========== CONFIGURAÇÃO DA SESSÃO ==========
app.use(session({
    secret: process.env.SESSION_SECRET || 'secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24,
        httpOnly: true,
        secure: false,
        sameSite: 'lax'
    }
}));

// Middleware para forçar a sessão a ser mantida
app.use((req, res, next) => {
    if (req.session.user) {
        req.session.touch();
    }
    next();
});

app.use(flash());

// ========== CARREGAR PERMISSÕES DO USUÁRIO NA SESSÃO ==========
app.use(loadUserPermissions); // ← IMPORTANTE! Atualiza permissões

// Middleware para disponibilizar dados para as views
app.use((req, res, next) => {
    res.locals.messages = req.flash();
    res.locals.user = req.session.user || null;
    res.locals.title = 'Pet flix';
    res.locals.canManageVideos = req.session.user?.permissions?.videos || req.session.user?.role === 'admin';
    res.locals.canManageUsers = req.session.user?.permissions?.users || req.session.user?.role === 'admin';
    res.locals.isAdmin = req.session.user?.role === 'admin';
    next();
});

// ========== SERVIDOR DE ARQUIVOS ESTÁTICOS (UPLOADS) ==========
app.use('/uploads', express.static(path.join(process.cwd(), 'public/uploads')));

// ========== LOG PARA DEPURAR A SESSÃO (opcional) ==========
app.use((req, res, next) => {
    if (process.env.NODE_ENV === 'development') {
        console.log(`🔍 ${req.method} ${req.url} - Usuário: ${req.session.user ? req.session.user.name : 'NÃO LOGADO'}`);
    }
    next();
});

// ========== FUNÇÃO VALIDADORA DE SENHA ==========
function validatePassword(password) {
    const errors = [];

    if (!password || password.length === 0) {
        errors.push('A senha é obrigatória');
        return { isValid: false, errors };
    }

    if (password.length < 8) {
        errors.push('A senha deve ter no mínimo 8 caracteres');
    }

    if (!/[A-Z]/.test(password)) {
        errors.push('A senha deve conter pelo menos uma letra maiúscula');
    }

    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
        errors.push('A senha deve conter pelo menos um caractere especial (!@#$%^&* etc.)');
    }

    return {
        isValid: errors.length === 0,
        errors
    };
}

// ========== ROTAS DA API ==========
app.use('/api/users', userRoutes);
app.use('/api/videos', videoRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/interactions', interactionRoutes);

// ========== ROTAS DE MÓDULOS ==========
app.use('/admin', adminRoutes); // As rotas de admin já têm seus próprios middlewares
app.use('/forum', isAuthenticated, forumRoutes);
app.use('/favorites', isAuthenticated, favoritesRoutes);
app.use('/history', isAuthenticated, historyRoutes);

// ========== ROTAS DE PÁGINAS PÚBLICAS ==========

// Página inicial - pública
app.get('/', async (req, res) => {
    try {
        const { Video } = await import('./modules/videos/Videos.model.js');
        const { Category } = await import('./modules/categories/Category.model.js');

        const categories = await Category.findAll({ order: [['order', 'ASC']], limit: 8 }).catch(() => []);
        const recentVideos = await Video.findAll({ order: [['createdAt', 'DESC']], limit: 6 }).catch(() => []);
        const popularVideos = await Video.findAll({ order: [['views', 'DESC']], limit: 6 }).catch(() => []);

        res.render('index', {
            title: 'Pet-Flix',
            user: req.session.user || null,
            categories,
            recentVideos,
            popularVideos
        });
    } catch (error) {
        console.error(error);
        res.render('index', {
            title: 'Pet-Flix',
            user: req.session.user || null,
            categories: [],
            recentVideos: [],
            popularVideos: []
        });
    }
});

// Página de login - pública
app.get('/login', (req, res) => {
    res.render('login', { title: 'Login | Pet-Flix' });
});

// Página de cadastro - pública
app.get('/register', (req, res) => {
    res.render('register', { title: 'Cadastro | Pet-Flix' });
});

// ========== ROTAS PROTEGIDAS ==========

// Página do feed - protegida
app.get('/feed', isAuthenticated, async (req, res) => {
    try {
        const { Video } = await import('./modules/videos/Videos.model.js');
        const { Category } = await import('./modules/categories/Category.model.js');

        const categories = await Category.findAll({ order: [['order', 'ASC']] });
        const videos = await Video.findAll({
            include: [{ model: Category, as: 'category' }],
            order: [['createdAt', 'DESC']]
        });

        res.render('feed', {
            title: 'Feed | Pet-Flix',
            user: req.session.user,
            categories,
            videos,
            messages: req.flash()
        });
    } catch (error) {
        console.error(error);
        res.render('feed', {
            title: 'Feed | Pet-Flix',
            user: req.session.user,
            categories: [],
            videos: [],
            messages: req.flash()
        });
    }
});

// Perfil - protegido
app.get('/profile', isAuthenticated, async (req, res) => {
    if (!req.session.user) {
        req.flash('error', 'Faça login primeiro');
        return res.redirect('/login');
    }

    try {
        const { User } = await import('./modules/user/User.model.js');
        const user = await User.findByPk(req.session.user.id);

        res.render('profile', {
            title: 'Perfil | Pet-Flix',
            user,
            messages: req.flash()
        });
    } catch (error) {
        console.error(error);
        req.flash('error', 'Erro ao carregar perfil');
        res.redirect('/');
    }
});

// Atualizar perfil - protegido
app.post('/profile', isAuthenticated, upload.single('profile_picture'), async (req, res) => {
    try {
        const { name, bio, password } = req.body;
        const userId = req.session.user?.id;

        if (!userId) {
            req.flash('error', 'Usuário não encontrado');
            return res.redirect('/login');
        }

        const { User } = await import('./modules/user/User.model.js');
        const bcrypt = await import('bcryptjs');

        const updateData = {};
        if (name) updateData.name = name;
        if (bio) updateData.bio = bio;
        if (req.file) updateData.profile_picture = req.file.filename;

        if (password && password.trim() !== '') {
            const passwordValidation = validatePassword(password);

            if (!passwordValidation.isValid) {
                req.flash('error', passwordValidation.errors[0]);
                return res.redirect('/profile');
            }

            updateData.password = await bcrypt.hash(password, 10);
        }

        await User.update(updateData, { where: { id: userId } });

        const updatedUser = await User.findByPk(userId);

        req.session.user = {
            id: updatedUser.id,
            name: updatedUser.name,
            email: updatedUser.email,
            role: updatedUser.role,
            permissions: updatedUser.permissions || {}, // ← ADICIONADO
            bio: updatedUser.bio,
            profile_picture: updatedUser.profile_picture
        };

        req.flash('success', 'Perfil atualizado com sucesso!');
        res.redirect('/profile');

    } catch (error) {
        console.error(error);
        req.flash('error', 'Erro ao atualizar perfil');
        res.redirect('/profile');
    }
});

// Logout - protegido
app.get('/logout', isAuthenticated, (req, res) => {
    console.log('🚪 Usuário está saindo...');

    req.session.destroy((err) => {
        if (err) {
            console.error('Erro ao fazer logout:', err);
            req.flash('error', 'Erro ao sair da conta');
            return res.redirect('/profile');
        }

        res.clearCookie('connect.sid');
        console.log('✅ Logout realizado, redirecionando para /login');
        res.redirect('/login');
    });
});

// ========== REDIRECIONAMENTOS ==========
app.get('/profile/edit', isAuthenticated, (req, res) => {
    res.redirect('/profile');
});

app.post('/profile/edit', isAuthenticated, (req, res) => {
    res.redirect('/profile');
});

// ========== 404 ==========
app.use((req, res) => {
    console.log('❌ 404 - Rota não encontrada:', req.method, req.url);
    res.status(404).render('error', { title: 'Página não encontrada' });
});

// ========== CRIAR ADMIN AUTOMATICAMENTE AO INICIAR ==========
async function createDefaultAdmin() {
    try {
        const { User } = await import('./modules/user/User.model.js');
        const bcrypt = await import('bcryptjs');

        const adminExists = await User.findOne({ where: { role: 'admin' } });

        if (!adminExists) {
            const hashedPassword = await bcrypt.hash('@Admin123', 10);
            
            // Permissões completas para o admin
            const permissions = {
                admin: true, categories: true, Favorites: true, forum: true,
                health: true, history: true, interaction: true, user: true, videos: true
            };
            
            await User.create({
                name: 'Administrador',
                email: 'admin@admin.com',
                password: hashedPassword,
                role: 'admin',
                permissions: permissions,
                bio: 'Administrador do sistema'
            });

            console.log('\n========================================');
            console.log('✅ CONTA ADMIN CRIADA AUTOMATICAMENTE!');
            console.log('   Email: admin@admin.com');
            console.log('   Senha: @Admin123');
            console.log('========================================\n');
        } else {
            console.log('✅ Conta admin já existe');
        }
    } catch (error) {
        console.error('Erro ao criar admin:', error.message);
    }
}

createDefaultAdmin();

export default app;