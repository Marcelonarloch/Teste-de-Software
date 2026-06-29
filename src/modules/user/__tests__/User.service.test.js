import { describe, test, expect, beforeEach, vi } from 'vitest';
import bcrypt from 'bcryptjs';
import UserService from '../User.service.js';  // ← IMPORTANDO O SERVICE REAL

// ========== MOCK DO UserModel ==========
const mockUserModel = {
    findByEmail: vi.fn(),
    create: vi.fn(),
    findById: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    findAll: vi.fn()
};

// ========== MOCK DO BCRYPT ==========
vi.mock('bcryptjs', () => ({
    default: {
        hash: vi.fn().mockResolvedValue('hashed_password_mock'),
        compare: vi.fn().mockResolvedValue(true)
    },
    hash: vi.fn().mockResolvedValue('hashed_password_mock'),
    compare: vi.fn().mockResolvedValue(true)
}));

// ========== TESTES UNITÁRIOS ==========
describe('UserService', () => {
    let userService;

    beforeEach(() => {
        vi.clearAllMocks();
        userService = new UserService(mockUserModel);
    });

    // ========== TESTES DO createUser ==========

    describe('createUser', () => {
        // TESTE 1: SUCESSO
        test('1 deve criar um usuário com sucesso quando dados são válidos', async () => {
            const userData = {
                name: 'João Silva',
                email: 'joao@email.com',
                password: 'senha123'
            };

            const mockCreatedUser = {
                id: 1,
                name: 'João Silva',
                email: 'joao@email.com',
                password: 'hashed_password_mock',
                role: 'user'
            };

            mockUserModel.findByEmail.mockResolvedValue(null);
            mockUserModel.create.mockResolvedValue(mockCreatedUser);

            const result = await userService.createUser(userData);

            expect(mockUserModel.findByEmail).toHaveBeenCalledWith('joao@email.com');
            expect(mockUserModel.create).toHaveBeenCalledTimes(1);
            expect(bcrypt.hash).toHaveBeenCalledWith('senha123', 10);
            expect(result).toHaveProperty('id', 1);
            expect(result).toHaveProperty('name', 'João Silva');
            expect(result).not.toHaveProperty('password');
        });

        // TESTE 2: FALHA - Sem nome
        test('2 deve lançar erro quando o nome não é fornecido', async () => {
            const userData = {
                email: 'joao@email.com',
                password: 'senha123'
            };

            await expect(userService.createUser(userData))
                .rejects
                .toThrow('Nome, email e senha são obrigatórios');

            expect(mockUserModel.findByEmail).not.toHaveBeenCalled();
        });

        // TESTE 3: FALHA - Sem email
        test('3 deve lançar erro quando o email não é fornecido', async () => {
            const userData = {
                name: 'João Silva',
                password: 'senha123'
            };

            await expect(userService.createUser(userData))
                .rejects
                .toThrow('Nome, email e senha são obrigatórios');
        });

        // TESTE 4: FALHA - Sem senha
        test('4 deve lançar erro quando a senha não é fornecida', async () => {
            const userData = {
                name: 'João Silva',
                email: 'joao@email.com'
            };

            await expect(userService.createUser(userData))
                .rejects
                .toThrow('Nome, email e senha são obrigatórios');
        });

        // TESTE 5: FALHA - Senha muito curta
        test('5 deve lançar erro quando a senha tem menos de 6 caracteres', async () => {
            const userData = {
                name: 'João Silva',
                email: 'joao@email.com',
                password: '123'
            };

            await expect(userService.createUser(userData))
                .rejects
                .toThrow('Senha deve ter no mínimo 6 caracteres');
        });

        // TESTE 6: FALHA - Email inválido
        test('6 deve lançar erro quando o email é inválido (não contém @)', async () => {
            const userData = {
                name: 'João Silva',
                email: 'joaoemail.com',
                password: 'senha123'
            };

            await expect(userService.createUser(userData))
                .rejects
                .toThrow('Email inválido');
        });

        // TESTE 7: FALHA - Email já existe
        test('7 deve lançar erro quando o email já está cadastrado', async () => {
            const userData = {
                name: 'João Silva',
                email: 'joao@email.com',
                password: 'senha123'
            };

            mockUserModel.findByEmail.mockResolvedValue({ id: 1, email: 'joao@email.com' });

            await expect(userService.createUser(userData))
                .rejects
                .toThrow('Email já cadastrado');

            expect(mockUserModel.create).not.toHaveBeenCalled();
        });

        // TESTE 8: SUCESSO - Nome com espaços
        test('8 deve aceitar nome com espaços', async () => {
            const userData = {
                name: 'João Silva Santos',
                email: 'joao@email.com',
                password: 'senha123'
            };

            mockUserModel.findByEmail.mockResolvedValue(null);
            mockUserModel.create.mockResolvedValue({ id: 1, ...userData, password: 'hashed' });

            const result = await userService.createUser(userData);

            expect(result).toHaveProperty('name', 'João Silva Santos');
        });
    });

    // ========== TESTES DO getUserById ==========

    describe('getUserById', () => {
        // TESTE 9: SUCESSO
        test('9 deve retornar usuário quando ID é válido', async () => {
            const mockUser = {
                id: 1,
                name: 'João Silva',
                email: 'joao@email.com',
                password: 'hashed_password',
                role: 'user'
            };

            mockUserModel.findById.mockResolvedValue(mockUser);

            const result = await userService.getUserById(1);

            expect(mockUserModel.findById).toHaveBeenCalledWith(1);
            expect(result).toHaveProperty('id', 1);
            expect(result).not.toHaveProperty('password');
        });

        // TESTE 10: FALHA - ID não fornecido
        test('10 deve lançar erro quando ID não é fornecido', async () => {
            await expect(userService.getUserById())
                .rejects
                .toThrow('ID é obrigatório');
        });
    });

    describe('getAllUsers', () => {
        // TESTE 11
        test('11 deve retornar lista de usuários sem senhas', async () => {
            const mockUsers = [
                { id: 1, name: 'Admin', email: 'admin@email.com', password: 'hash1' },
                { id: 2, name: 'João', email: 'joao@email.com', password: 'hash2' }
            ];

            mockUserModel.findAll.mockResolvedValue(mockUsers);

            const result = await userService.getAllUsers();

            expect(result).toHaveLength(2);
            expect(result[0]).not.toHaveProperty('password');
            expect(result[1]).not.toHaveProperty('password');
        });
    });

    describe('deleteUser', () => {
        // TESTE 12
        test('12 deve deletar usuário com sucesso', async () => {
            mockUserModel.findById.mockResolvedValue({ id: 1, name: 'João' });
            mockUserModel.delete.mockResolvedValue(true);

            const result = await userService.deleteUser(1);

            expect(mockUserModel.delete).toHaveBeenCalledWith(1);
            expect(result).toHaveProperty('success', true);
        });

        // TESTE 13
        test('13 deve lançar erro ao deletar usuário inexistente', async () => {
            mockUserModel.findById.mockResolvedValue(null);

            await expect(userService.deleteUser(999))
                .rejects
                .toThrow('Usuário não encontrado');
        });
    });

    // TESTE 14
    test('14 deve lançar erro quando usuário não é encontrado pelo ID', async () => {
        mockUserModel.findById.mockResolvedValue(null);

        await expect(userService.getUserById(999))
            .rejects
            .toThrow('Usuário não encontrado');
    });

    // TESTE 15
    test('15 deve retornar lista vazia quando não existirem usuários cadastrados', async () => {
        mockUserModel.findAll.mockResolvedValue([]);

        const result = await userService.getAllUsers();

        expect(result).toEqual([]);
        expect(result).toHaveLength(0);
    });

    // TESTE 16
    test('16 deve verificar se o hash da senha foi gerado', async () => {
        const userData = {
            name: 'João Silva',
            email: 'joao@email.com',
            password: 'senha123'
        };

        mockUserModel.findByEmail.mockResolvedValue(null);
        mockUserModel.create.mockResolvedValue({
            id: 1,
            ...userData,
            password: 'hashed_password_mock'
        });

        await userService.createUser(userData);

        expect(bcrypt.hash).toHaveBeenCalledWith('senha123', 10);
    });

    // TESTE 17
    test('17 deve chamar findByEmail ao criar usuário', async () => {
        const userData = {
            name: 'João Silva',
            email: 'joao@email.com',
            password: 'senha123'
        };

        mockUserModel.findByEmail.mockResolvedValue(null);
        mockUserModel.create.mockResolvedValue({
            id: 1,
            ...userData,
            password: 'hashed_password_mock'
        });

        await userService.createUser(userData);

        expect(mockUserModel.findByEmail).toHaveBeenCalledWith('joao@email.com');
    });

    // TESTE 18
    test('18 deve retornar usuários sem a propriedade password', async () => {
        mockUserModel.findAll.mockResolvedValue([
            {
                id: 1,
                name: 'João',
                email: 'joao@email.com',
                password: 'hash123'
            }
        ]);

        const result = await userService.getAllUsers();

        expect(result[0]).not.toHaveProperty('password');
    });
});