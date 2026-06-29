import { Topic } from './Forum.topic.model.js';
import { Reply } from './ForumReply.model.js';  
import { User } from '../user/User.model.js';

export const getForum = async (req, res) => {
  try {
    const topics = await Topic.findAll({
      include: [
        { model: User, as: 'author', attributes: ['id', 'name', 'profile_picture', 'role'] },
        { model: Reply, as: 'replies' }
      ],
      order: [['createdAt', 'DESC']]
    });

    const expertTopics = topics.filter(t => t.is_expert || t.author?.role === 'admin');
    const userTopics = topics.filter(t => !t.is_expert && t.author?.role !== 'admin');

    res.render('forum/forum', {
      title: 'Fórum | Pet-Flix',
      user: req.session.user,
      expertTopics,
      userTopics,
      messages: req.flash()
    });
  } catch (error) {
    console.error(error);
    res.render('forum/forum', {
      title: 'Fórum | Pet-Flix',
      user: req.session.user,
      expertTopics: [],
      userTopics: [],
      messages: req.flash()
    });
  }
};

export const createTopic = async (req, res) => {
  try {
    const { title, content, ask_expert } = req.body;
    const userId = req.session.user.id;

    if (!title || !content) {
      req.flash('error', 'Título e conteúdo são obrigatórios');
      return res.redirect('/forum');
    }

    await Topic.create({
      title,
      content,
      user_id: userId,
      views: 0,
      is_expert: ask_expert === 'true'
    });

    req.flash('success', 'Pergunta publicada com sucesso!');
    res.redirect('/forum');
  } catch (error) {
    console.error(error);
    req.flash('error', 'Erro ao publicar pergunta');
    res.redirect('/forum');
  }
};

export const getTopic = async (req, res) => {
  try {
    const topicId = parseInt(req.params.id, 10);
    console.log('🔍 Buscando tópico:', topicId);

    const topic = await Topic.findByPk(topicId, {
      include: [
        { model: User, as: 'author', attributes: ['id', 'name', 'profile_picture', 'role'] }
      ]
    });

    if (!topic) {
      req.flash('error', 'Tópico não encontrado');
      return res.redirect('/forum');
    }

    await topic.increment('views');

    const replies = await Reply.findAll({
      where: { topic_id: topicId },
      include: [
        {
          model: User,
          attributes: ['id', 'name', 'profile_picture', 'role']
        }
      ],
      order: [['createdAt', 'ASC']]
    });

    console.log(`✅ Respostas encontradas: ${replies.length}`);

    const hasExpertReply = replies.some(r => r.User?.role === 'admin');

    res.render('forum/topic', {
      title: `${topic.title} | Pet-Flix`,
      user: req.session.user,
      topic,
      replies,
      hasExpertReply,
      messages: req.flash()
    });
  } catch (error) {
    console.error('Erro no getTopic:', error);
    res.redirect('/forum');
  }
};

// ========== CREATE REPLY COM VALIDAÇÃO ==========
export const createReply = async (req, res) => {
  const topicId = req.params.id;
  const { content } = req.body;
  const userId = req.session.user?.id;
  const userRole = req.session.user?.role;

  console.log('📝 createReply chamado');
  console.log('topicId:', topicId);
  console.log('userRole:', userRole);

  if (!content) {
    req.flash('error', 'Digite uma resposta');
    return res.redirect(`/forum/topic/${topicId}`);
  }

  try {
    // Buscar o tópico para verificar se é pergunta para especialista
    const topic = await Topic.findByPk(topicId);
    
    if (!topic) {
      req.flash('error', 'Tópico não encontrado');
      return res.redirect('/forum');
    }

    // 🔒 REGRA: Se for pergunta para especialista, só ADMIN pode responder
    if (topic.is_expert === true && userRole !== 'admin') {
      console.log('❌ Bloqueado: Usuário comum tentou responder pergunta para especialista');
      req.flash('error', '⚠️ Esta é uma pergunta para especialistas. Apenas veterinários e profissionais podem responder.');
      return res.redirect(`/forum/topic/${topicId}`);
    }

    // ✅ Criar a resposta
    const newReply = await Reply.create({
      content,
      topic_id: topicId,
      user_id: userId
    });
    
    console.log('✅ Resposta criada com ID:', newReply.id);

    if (userRole === 'admin') {
      await Topic.update({ has_expert_answer: true }, { where: { id: topicId } });
      req.flash('success', '👨‍⚕️ Resposta do especialista enviada!');
    } else {
      req.flash('success', '💬 Resposta enviada! Obrigado por contribuir.');
    }

    res.redirect(`/forum/topic/${topicId}`);
  } catch (error) {
    console.error('❌ Erro:', error);
    req.flash('error', 'Erro ao enviar resposta: ' + error.message);
    res.redirect(`/forum/topic/${topicId}`);
  }
};

export const deleteTopic = async (req, res) => {
  try {
    const topic = await Topic.findByPk(req.params.id);

    if (!topic) {
      req.flash('error', 'Tópico não encontrado');
      return res.redirect('/forum');
    }

    if (req.session.user.role !== 'admin' && topic.user_id !== req.session.user.id) {
      req.flash('error', 'Você não tem permissão');
      return res.redirect('/forum');
    }

    await Reply.destroy({ where: { topic_id: topic.id } });
    await topic.destroy();

    req.flash('success', 'Tópico deletado!');
    res.redirect('/forum');
  } catch (error) {
    console.error(error);
    req.flash('error', 'Erro ao deletar');
    res.redirect('/forum');
  }
};

export const deleteReply = async (req, res) => {
  try {
    const reply = await Reply.findByPk(req.params.id);

    if (!reply) {
      req.flash('error', 'Resposta não encontrada');
      return res.redirect('/forum');
    }

    if (req.session.user.role !== 'admin' && reply.user_id !== req.session.user.id) {
      req.flash('error', 'Você não tem permissão');
      return res.redirect('/forum');
    }

    await reply.destroy();
    req.flash('success', 'Resposta deletada!');
    res.redirect('back');
  } catch (error) {
    console.error(error);
    req.flash('error', 'Erro ao deletar');
    res.redirect('/forum');
  }
};