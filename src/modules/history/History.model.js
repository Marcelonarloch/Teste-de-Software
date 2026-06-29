import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/database.js';

const History = sequelize.define('History', {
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
  },
  videoTitle: {
    type: DataTypes.STRING,
    allowNull: true
  },
  thumbnail: {
    type: DataTypes.STRING,
    allowNull: true
  },
  progress: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  watchedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: false,  // não precisa porque já tem watchedAt
  tableName: 'histories'
});

export { History };