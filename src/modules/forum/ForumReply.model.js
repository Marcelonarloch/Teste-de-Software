import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/database.js';
import { User } from '../user/User.model.js';

const Reply = sequelize.define('Reply', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Conteúdo é obrigatório'
      }
    }
  },
  topic_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  likes: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  isSolution: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  timestamps: true,
  tableName: 'replies',
  underscored: true
});

Reply.belongsTo(User, { foreignKey: 'user_id' });

export { Reply };