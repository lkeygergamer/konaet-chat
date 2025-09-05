const Message = require('../models/Message');
const Chat = require('../models/Chat');
const Channel = require('../models/Channel');
const User = require('../models/User');

class MessageController {
  // Buscar mensagens (paginação)
  async getMessages(req, res) {
    try {
      const { page = 1, limit = 20 } = req.query;
      const messages = await Message.find()
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .populate('sender', 'username avatar')
        .populate('chat', 'name')
        .populate('channel', 'name');
      const total = await Message.countDocuments();
      res.json({
        messages,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        total
      });
    } catch (error) {
      res.status(500).json({ error: 'Erro ao buscar mensagens' });
    }
  }

  // Buscar mensagem por ID
  async getMessage(req, res) {
    try {
      const { messageId } = req.params;
      const message = await Message.findById(messageId)
        .populate('sender', 'username avatar')
        .populate('chat', 'name')
        .populate('channel', 'name');
      if (!message) return res.status(404).json({ error: 'Mensagem não encontrada' });
      res.json({ message });
    } catch (error) {
      res.status(500).json({ error: 'Erro ao buscar mensagem' });
    }
  }

  // Enviar mensagem
  async sendMessage(req, res) {
    try {
      const { chat, channel, content, type = 'text', replyTo } = req.body;
      const userId = req.user.id;
      const messageData = {
        sender: userId,
        content,
        type,
        replyTo: replyTo || null
      };
      if (chat) messageData.chat = chat;
      if (channel) messageData.channel = channel;
      const message = new Message(messageData);
      await message.save();
      await message.populate('sender', 'username avatar');
      res.status(201).json({ message });
    } catch (error) {
      res.status(500).json({ error: 'Erro ao enviar mensagem' });
    }
  }

  // Editar mensagem
  async editMessage(req, res) {
    try {
      const { messageId } = req.params;
      const { content } = req.body;
      const userId = req.user.id;
      const message = await Message.findById(messageId);
      if (!message) return res.status(404).json({ error: 'Mensagem não encontrada' });
      if (!message.sender.equals(userId)) return res.status(403).json({ error: 'Sem permissão para editar' });
      message.content = content;
      message.edited = true;
      message.editedAt = new Date();
      await message.save();
      res.json({ message });
    } catch (error) {
      res.status(500).json({ error: 'Erro ao editar mensagem' });
    }
  }

  // Deletar mensagem
  async deleteMessage(req, res) {
    try {
      const { messageId } = req.params;
      const userId = req.user.id;
      const message = await Message.findById(messageId);
      if (!message) return res.status(404).json({ error: 'Mensagem não encontrada' });
      if (!message.sender.equals(userId)) return res.status(403).json({ error: 'Sem permissão para deletar' });
      message.deleted = true;
      message.deletedAt = new Date();
      await message.save();
      res.json({ message });
    } catch (error) {
      res.status(500).json({ error: 'Erro ao deletar mensagem' });
    }
  }

  // Adicionar reação
  async addReaction(req, res) {
    try {
      const { messageId } = req.params;
      const { emoji } = req.body;
      const userId = req.user.id;
      const message = await Message.findById(messageId);
      if (!message) return res.status(404).json({ error: 'Mensagem não encontrada' });
      message.reactions.push({ user: userId, emoji });
      await message.save();
      res.json({ message });
    } catch (error) {
      res.status(500).json({ error: 'Erro ao adicionar reação' });
    }
  }

  // Remover reação
  async removeReaction(req, res) {
    try {
      const { messageId } = req.params;
      const userId = req.user.id;
      const message = await Message.findById(messageId);
      if (!message) return res.status(404).json({ error: 'Mensagem não encontrada' });
      message.reactions = message.reactions.filter(r => !r.user.equals(userId));
      await message.save();
      res.json({ message });
    } catch (error) {
      res.status(500).json({ error: 'Erro ao remover reação' });
    }
  }

  // Buscar mensagens por texto
  async searchMessages(req, res) {
    try {
      const { q, limit = 20, page = 1 } = req.query;
      if (!q) return res.status(400).json({ error: 'Termo de busca é obrigatório' });
      const messages = await Message.find({ content: { $regex: q, $options: 'i' } })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .populate('sender', 'username avatar');
      res.json({ messages });
    } catch (error) {
      res.status(500).json({ error: 'Erro ao buscar mensagens' });
    }
  }

  // Buscar mensagens de um chat
  async getChatMessages(req, res) {
    try {
      const { chatId } = req.params;
      const { page = 1, limit = 20 } = req.query;
      const messages = await Message.find({ chat: chatId })
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .populate('sender', 'username avatar');
      res.json({ messages });
    } catch (error) {
      res.status(500).json({ error: 'Erro ao buscar mensagens do chat' });
    }
  }

  // Buscar mensagens de um canal
  async getChannelMessages(req, res) {
    try {
      const { channelId } = req.params;
      const { page = 1, limit = 20 } = req.query;
      const messages = await Message.find({ channel: channelId })
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .populate('sender', 'username avatar');
      res.json({ messages });
    } catch (error) {
      res.status(500).json({ error: 'Erro ao buscar mensagens do canal' });
    }
  }
}

module.exports = new MessageController(); 