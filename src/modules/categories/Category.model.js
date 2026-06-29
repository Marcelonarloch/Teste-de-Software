import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/database.js';

const Category = sequelize.define('Category', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    comment: 'Nome da categoria (ex: "Cães", "Gatos", "Aves", "Roedores")'
  },
  description: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Descrição da categoria (ex: "Tudo sobre cuidados com cães")'
  },
  icon: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Ícone da categoria (ex: "🐶", "🐱", "🐦")'
  },
  color: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Cor da categoria (ex: "#FF6B6B")'
  },
  order: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Ordem de exibição (1, 2, 3...)'
  }
}, {
  timestamps: true,  // cria createdAt e updatedAt
  tableName: 'categories'
});

export { Category };