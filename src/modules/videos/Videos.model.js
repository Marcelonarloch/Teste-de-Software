import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/database.js';
import { Category } from '../categories/Category.model.js';

const Video = sequelize.define('Video', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  url: {
    type: DataTypes.STRING,
    allowNull: false
  },
  thumbnail: {
    type: DataTypes.STRING,
    allowNull: true
  },
  category_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'category_id',
    references: {
      model: Category,
      key: 'id'
    }
  },
  views: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  timestamps: true,
  tableName: 'videos',
  underscored: true  // ← garante snake_case no banco
});

Category.hasMany(Video, { as: 'videos', foreignKey: 'category_id' });
Video.belongsTo(Category, { as: 'category', foreignKey: 'category_id' });

export { Video };