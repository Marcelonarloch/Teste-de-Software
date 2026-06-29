import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/database.js';

const User = sequelize.define('User', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false
    },
    role: {
        type: DataTypes.STRING,
        defaultValue: 'user'
    },
    permissions: {
        type: DataTypes.JSON,
        defaultValue: {}
    },
    bio: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    profile_picture: {
        type: DataTypes.STRING,
        allowNull: true
    }
}, {
    tableName: 'users',
    timestamps: true
});

export { User };  // ← EXPORTAÇÃO CORRETA

const mockUserModel = {
  findByEmail: vi.fn(),
  create:      vi.fn(),
  findById:    vi.fn(),
  delete:      vi.fn(),
  findAll:     vi.fn()
};

// Configurando comportamento//
mockUserModel.findByEmail
  .mockResolvedValue(null);
mockUserModel.create
  .mockResolvedValue({ id: 1 });

// Mock do bcrypt//
vi.mock('bcryptjs', () => ({
  hash: vi.fn()
    .mockResolvedValue('hashed_pw')
}));
