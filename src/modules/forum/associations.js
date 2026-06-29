import { Topic } from './Forum.topic.model.js';
import { Reply } from './ForumReply.model.js';
import { User } from '../user/User.model.js';

// Associações ÚNICAS (sem duplicação)

// Topic com User
Topic.belongsTo(User, { as: 'author', foreignKey: 'user_id' });
User.hasMany(Topic, { as: 'topics', foreignKey: 'user_id' });

// Topic com Reply - UMA ÚNICA VEZ
Topic.hasMany(Reply, { as: 'replies', foreignKey: 'topic_id' });
Reply.belongsTo(Topic, { foreignKey: 'topic_id' });

// Reply com User
Reply.belongsTo(User, { foreignKey: 'user_id' });
User.hasMany(Reply, { as: 'user_replies', foreignKey: 'user_id' });

console.log('✅ Associações do fórum configuradas');