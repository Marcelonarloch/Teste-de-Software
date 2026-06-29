import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/database.js';

const Topic = sequelize.define('Topic', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Título é obrigatório'
      }
    }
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
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  views: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  is_expert: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  has_expert_answer: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  status: {
    type: DataTypes.ENUM('open', 'closed', 'resolved'),
    defaultValue: 'open'
  }
}, {
  timestamps: true,
  tableName: 'forum_topics',
  underscored: true
});

export { Topic };