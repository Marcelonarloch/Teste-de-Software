import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/database.js';

const Like = sequelize.define('Like', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  videoId: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  timestamps: true,  // cria createdAt e updatedAt automaticamente
  tableName: 'likes'
});

export { Like };