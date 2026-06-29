import bcrypt from 'bcryptjs';

class UserService {
    constructor(userModel) {
        this.userModel = userModel;
    }

    async createUser(userData) {
        const { name, email, password } = userData;

        if (!name || !email || !password) {
            throw new Error('Nome, email e senha são obrigatórios');
        }

        if (password.length < 6) {
            throw new Error('Senha deve ter no mínimo 6 caracteres');
        }

        if (!email.includes('@')) {
            throw new Error('Email inválido');
        }

        const existingUser = await this.userModel.findByEmail(email);
        if (existingUser) {
            throw new Error('Email já cadastrado');
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await this.userModel.create({
            name,
            email,
            password: hashedPassword,
            role: 'user'
        });

        const { password: _, ...userWithoutPassword } = newUser;
        return userWithoutPassword;
    }

    async getUserById(id) {
        if (!id) {
            throw new Error('ID é obrigatório');
        }

        const user = await this.userModel.findById(id);
        if (!user) {
            throw new Error('Usuário não encontrado');
        }

        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }

    async getAllUsers() {
        const users = await this.userModel.findAll();
        return users.map(({ password, ...user }) => user);
    }

    async deleteUser(id) {
        if (!id) {
            throw new Error('ID é obrigatório');
        }

        const user = await this.userModel.findById(id);
        if (!user) {
            throw new Error('Usuário não encontrado');
        }

        await this.userModel.delete(id);
        return { success: true, message: 'Usuário deletado com sucesso' };
    }
}

export default UserService;