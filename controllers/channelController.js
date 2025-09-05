const Channel = require('../models/Channel');
const Message = require('../models/Message');
const User = require('../models/User');
const { validateChannel } = require('../middlewares/validation');
const { encryptMessage, decryptMessage } = require('../utils/encryption');

class ChannelController {
  // Criar novo canal
  async createChannel(req, res) {
    try {
      const { name, description, isPrivate, category, permissions } = req.body;
      const userId = req.user.id;

      // Validação
      const validation = validateChannel(req.body);
      if (!validation.isValid) {
        return res.status(400).json({ error: validation.errors });
      }

      // Verificar se nome já existe
      const existingChannel = await Channel.findOne({
        name,
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      });

      if (existingChannel) {
        return res.status(400).json({ error: 'Nome do canal já existe' });
      }

      // Criar canal
      const channel = new Channel({
        name,
        description,
        createdBy: userId,
        isPrivate,
        category,
        permissions: permissions || {
          sendMessages: true,
          readMessages: true,
          manageMessages: false,
          manageChannel: false,
          inviteUsers: false
        }
      });

      // Adicionar criador como admin
      channel.admins.push(userId);
      channel.members.push(userId);

      await channel.save();

      // Popular informações do criador
      await channel.populate('createdBy', 'username email avatar');

      res.status(201).json({
        message: 'Canal criado com sucesso',
        channel
      });
    } catch (error) {
      console.error('Erro ao criar canal:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Obter canais do usuário
  async getUserChannels(req, res) {
    try {
      const userId = req.user.id;
      const { page = 1, limit = 20, category } = req.query;

      const query = {
        $or: [
          { members: userId },
          { isPrivate: false }
        ],
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      };

      if (category) {
        query.category = category;
      }

      const channels = await Channel.find(query)
        .populate('createdBy', 'username')
        .populate('lastMessage')
        .populate('members', 'username email avatar status')
        .sort({ updatedAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .exec();

      const total = await Channel.countDocuments(query);

      res.json({
        channels,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        total
      });
    } catch (error) {
      console.error('Erro ao buscar canais:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Obter canal específico
  async getChannel(req, res) {
    try {
      const { channelId } = req.params;
      const userId = req.user.id;

      const channel = await Channel.findOne({
        _id: channelId,
        $or: [
          { members: userId },
          { isPrivate: false }
        ],
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      })
      .populate('createdBy', 'username email avatar')
      .populate('admins', 'username email avatar')
      .populate('members', 'username email avatar status');

      if (!channel) {
        return res.status(404).json({ error: 'Canal não encontrado' });
      }

      res.json({ channel });
    } catch (error) {
      console.error('Erro ao buscar canal:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Enviar mensagem no canal
  async sendChannelMessage(req, res) {
    try {
      const { channelId } = req.params;
      const { content, type = 'text', replyTo, mentions } = req.body;
      const userId = req.user.id;

      // Verificar se usuário é membro do canal
      const channel = await Channel.findOne({
        _id: channelId,
        members: userId,
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      });

      if (!channel) {
        return res.status(404).json({ error: 'Canal não encontrado' });
      }

      // Verificar permissões
      if (!channel.permissions.sendMessages) {
        return res.status(403).json({ error: 'Sem permissão para enviar mensagens' });
      }

      // Criptografar mensagem
      const encryptedContent = encryptMessage(content, channel.encryptionKey);

      // Criar mensagem
      const message = new Message({
        channel: channelId,
        sender: userId,
        content: encryptedContent,
        type,
        replyTo,
        mentions,
        encryptionKey: channel.encryptionKey
      });

      await message.save();

      // Atualizar último mensagem do canal
      channel.lastMessage = message._id;
      channel.updatedAt = new Date();
      await channel.save();

      // Popular dados da mensagem
      await message.populate([
        { path: 'sender', select: 'username email avatar' },
        { path: 'replyTo', select: 'content sender' }
      ]);

      // Emitir evento via Socket.IO
      req.app.get('io').to(`channel_${channelId}`).emit('new_channel_message', {
        message,
        channelId
      });

      res.status(201).json({
        message: 'Mensagem enviada com sucesso',
        data: message
      });
    } catch (error) {
      console.error('Erro ao enviar mensagem no canal:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Obter mensagens do canal
  async getChannelMessages(req, res) {
    try {
      const { channelId } = req.params;
      const { page = 1, limit = 50, before } = req.query;
      const userId = req.user.id;

      // Verificar se usuário é membro do canal
      const channel = await Channel.findOne({
        _id: channelId,
        members: userId,
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      });

      if (!channel) {
        return res.status(404).json({ error: 'Canal não encontrado' });
      }

      const query = {
        channel: channelId,
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      };

      if (before) {
        query.createdAt = { $lt: new Date(before) };
      }

      const messages = await Message.find(query)
        .populate('sender', 'username email avatar')
        .populate('replyTo', 'content sender')
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .exec();

      // Descriptografar mensagens
      const decryptedMessages = messages.map(msg => {
        const decrypted = { ...msg.toObject() };
        if (msg.content) {
          decrypted.content = decryptMessage(msg.content, channel.encryptionKey);
        }
        return decrypted;
      });

      const total = await Message.countDocuments({ channel: channelId });

      res.json({
        messages: decryptedMessages.reverse(),
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        total
      });
    } catch (error) {
      console.error('Erro ao buscar mensagens do canal:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Entrar no canal
  async joinChannel(req, res) {
    try {
      const { channelId } = req.params;
      const userId = req.user.id;

      const channel = await Channel.findById(channelId);

      if (!channel) {
        return res.status(404).json({ error: 'Canal não encontrado' });
      }

      // Verificar se canal é privado
      if (channel.isPrivate) {
        return res.status(403).json({ error: 'Canal privado - convite necessário' });
      }

      // Verificar se já é membro
      if (channel.members.includes(userId)) {
        return res.status(400).json({ error: 'Já é membro do canal' });
      }

      // Adicionar usuário aos membros
      channel.members.push(userId);
      await channel.save();

      // Emitir evento via Socket.IO
      req.app.get('io').to(`channel_${channelId}`).emit('user_joined_channel', {
        channelId,
        userId
      });

      res.json({ message: 'Entrou no canal com sucesso' });
    } catch (error) {
      console.error('Erro ao entrar no canal:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Sair do canal
  async leaveChannel(req, res) {
    try {
      const { channelId } = req.params;
      const userId = req.user.id;

      const channel = await Channel.findById(channelId);

      if (!channel) {
        return res.status(404).json({ error: 'Canal não encontrado' });
      }

      // Verificar se é membro
      if (!channel.members.includes(userId)) {
        return res.status(400).json({ error: 'Não é membro do canal' });
      }

      // Remover usuário dos membros e admins
      channel.members = channel.members.filter(m => m.toString() !== userId);
      channel.admins = channel.admins.filter(a => a.toString() !== userId);

      await channel.save();

      // Emitir evento via Socket.IO
      req.app.get('io').to(`channel_${channelId}`).emit('user_left_channel', {
        channelId,
        userId
      });

      res.json({ message: 'Saiu do canal com sucesso' });
    } catch (error) {
      console.error('Erro ao sair do canal:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Adicionar membro ao canal
  async addMember(req, res) {
    try {
      const { channelId } = req.params;
      const { userId } = req.body;
      const adminId = req.user.id;

      const channel = await Channel.findById(channelId);

      if (!channel) {
        return res.status(404).json({ error: 'Canal não encontrado' });
      }

      // Verificar se é admin
      if (!channel.admins.includes(adminId)) {
        return res.status(403).json({ error: 'Sem permissão para adicionar membros' });
      }

      // Verificar se usuário existe
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      // Verificar se já é membro
      if (channel.members.includes(userId)) {
        return res.status(400).json({ error: 'Usuário já é membro do canal' });
      }

      // Adicionar usuário aos membros
      channel.members.push(userId);
      await channel.save();

      // Emitir evento via Socket.IO
      req.app.get('io').to(`channel_${channelId}`).emit('member_added', {
        channelId,
        userId
      });

      res.json({ message: 'Membro adicionado com sucesso' });
    } catch (error) {
      console.error('Erro ao adicionar membro:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Remover membro do canal
  async removeMember(req, res) {
    try {
      const { channelId, userId } = req.params;
      const adminId = req.user.id;

      const channel = await Channel.findById(channelId);

      if (!channel) {
        return res.status(404).json({ error: 'Canal não encontrado' });
      }

      // Verificar se é admin
      if (!channel.admins.includes(adminId)) {
        return res.status(403).json({ error: 'Sem permissão para remover membros' });
      }

      // Verificar se usuário é membro
      if (!channel.members.includes(userId)) {
        return res.status(400).json({ error: 'Usuário não é membro do canal' });
      }

      // Remover usuário dos membros e admins
      channel.members = channel.members.filter(m => m.toString() !== userId);
      channel.admins = channel.admins.filter(a => a.toString() !== userId);

      await channel.save();

      // Emitir evento via Socket.IO
      req.app.get('io').to(`channel_${channelId}`).emit('member_removed', {
        channelId,
        userId
      });

      res.json({ message: 'Membro removido com sucesso' });
    } catch (error) {
      console.error('Erro ao remover membro:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Atualizar canal
  async updateChannel(req, res) {
    try {
      const { channelId } = req.params;
      const { name, description, category, permissions } = req.body;
      const userId = req.user.id;

      const channel = await Channel.findById(channelId);

      if (!channel) {
        return res.status(404).json({ error: 'Canal não encontrado' });
      }

      // Verificar se é admin
      if (!channel.admins.includes(userId)) {
        return res.status(403).json({ error: 'Sem permissão para editar canal' });
      }

      // Atualizar campos
      if (name) channel.name = name;
      if (description !== undefined) channel.description = description;
      if (category) channel.category = category;
      if (permissions) channel.permissions = { ...channel.permissions, ...permissions };

      await channel.save();

      res.json({
        message: 'Canal atualizado com sucesso',
        channel
      });
    } catch (error) {
      console.error('Erro ao atualizar canal:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Deletar canal
  async deleteChannel(req, res) {
    try {
      const { channelId } = req.params;
      const userId = req.user.id;

      const channel = await Channel.findById(channelId);

      if (!channel) {
        return res.status(404).json({ error: 'Canal não encontrado' });
      }

      // Verificar se é criador
      if (channel.createdBy.toString() !== userId) {
        return res.status(403).json({ error: 'Apenas o criador pode deletar o canal' });
      }

      // Soft delete
      channel.isDeleted = true;
      channel.deletedAt = new Date();
      channel.deletedBy = userId;
      await channel.save();

      // Emitir evento via Socket.IO
      req.app.get('io').to(`channel_${channelId}`).emit('channel_deleted', {
        channelId
      });

      res.json({ message: 'Canal deletado com sucesso' });
    } catch (error) {
      console.error('Erro ao deletar canal:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Obter canais do usuário
  async getChannels(req, res) {
    try {
      const userId = req.user?.id;
      
      if (!userId) {
        return res.status(401).json({ 
          success: false, 
          message: 'Usuário não autenticado' 
        });
      }

      const { page = 1, limit = 20, type } = req.query;

      const query = {
        'members.user': userId,
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      };

      if (type) {
        query.type = type;
      }

      const channels = await Channel.find(query)
        .populate('members.user', 'username email avatar status')
        .populate('createdBy', 'username')
        .sort({ updatedAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .exec();

      const total = await Channel.countDocuments(query);

      res.json({
        success: true,
        channels,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        total
      });
    } catch (error) {
      console.error('Erro ao buscar canais:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Erro interno do servidor' 
      });
    }
  }

  // Obter canais públicos
  async getPublicChannels(req, res) {
    try {
      const { page = 1, limit = 20, category } = req.query;

      const query = {
        isPrivate: false,
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      };

      if (category) {
        query.category = category;
      }

      const channels = await Channel.find(query)
        .populate('createdBy', 'username')
        .populate('lastMessage')
        .sort({ memberCount: -1, updatedAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .exec();

      const total = await Channel.countDocuments(query);

      res.json({
        channels,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        total
      });
    } catch (error) {
      console.error('Erro ao buscar canais públicos:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Promover a admin
  async promoteToAdmin(req, res) {
    try {
      const { channelId, userId } = req.params;
      const adminId = req.user.id;

      const channel = await Channel.findById(channelId);

      if (!channel) {
        return res.status(404).json({ error: 'Canal não encontrado' });
      }

      // Verificar se é admin
      if (!channel.admins.includes(adminId)) {
        return res.status(403).json({ error: 'Sem permissão para promover usuários' });
      }

      // Verificar se usuário é membro
      if (!channel.members.includes(userId)) {
        return res.status(400).json({ error: 'Usuário não é membro do canal' });
      }

      if (channel.admins.includes(userId)) {
        return res.status(400).json({ error: 'Usuário já é admin' });
      }

      channel.admins.push(userId);
      await channel.save();

      res.json({ message: 'Usuário promovido a admin com sucesso' });
    } catch (error) {
      console.error('Erro ao promover usuário:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Promover a moderador
  async promoteToModerator(req, res) {
    try {
      const { channelId, userId } = req.params;
      const adminId = req.user.id;

      const channel = await Channel.findById(channelId);

      if (!channel) {
        return res.status(404).json({ error: 'Canal não encontrado' });
      }

      // Verificar se é admin
      if (!channel.admins.includes(adminId)) {
        return res.status(403).json({ error: 'Sem permissão para promover usuários' });
      }

      // Verificar se usuário é membro
      if (!channel.members.includes(userId)) {
        return res.status(400).json({ error: 'Usuário não é membro do canal' });
      }

      if (channel.moderators.includes(userId)) {
        return res.status(400).json({ error: 'Usuário já é moderador' });
      }

      channel.moderators.push(userId);
      await channel.save();

      res.json({ message: 'Usuário promovido a moderador com sucesso' });
    } catch (error) {
      console.error('Erro ao promover usuário:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Fixar mensagem
  async pinMessage(req, res) {
    try {
      const { channelId, messageId } = req.params;
      const userId = req.user.id;

      const channel = await Channel.findById(channelId);

      if (!channel) {
        return res.status(404).json({ error: 'Canal não encontrado' });
      }

      // Verificar se é admin
      if (!channel.admins.includes(userId)) {
        return res.status(403).json({ error: 'Sem permissão para fixar mensagens' });
      }

      if (channel.pinnedMessages.includes(messageId)) {
        return res.status(400).json({ error: 'Mensagem já está fixada' });
      }

      channel.pinnedMessages.push(messageId);
      await channel.save();

      res.json({ message: 'Mensagem fixada com sucesso' });
    } catch (error) {
      console.error('Erro ao fixar mensagem:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Desfixar mensagem
  async unpinMessage(req, res) {
    try {
      const { channelId, messageId } = req.params;
      const userId = req.user.id;

      const channel = await Channel.findById(channelId);

      if (!channel) {
        return res.status(404).json({ error: 'Canal não encontrado' });
      }

      // Verificar se é admin
      if (!channel.admins.includes(userId)) {
        return res.status(403).json({ error: 'Sem permissão para desfixar mensagens' });
      }

      if (!channel.pinnedMessages.includes(messageId)) {
        return res.status(400).json({ error: 'Mensagem não está fixada' });
      }

      channel.pinnedMessages = channel.pinnedMessages.filter(m => m.toString() !== messageId);
      await channel.save();

      res.json({ message: 'Mensagem desfixada com sucesso' });
    } catch (error) {
      console.error('Erro ao desfixar mensagem:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Gerar código de convite
  async generateInviteCode(req, res) {
    try {
      const { channelId } = req.params;
      const userId = req.user.id;

      const channel = await Channel.findById(channelId);

      if (!channel) {
        return res.status(404).json({ error: 'Canal não encontrado' });
      }

      // Verificar se é admin
      if (!channel.admins.includes(userId)) {
        return res.status(403).json({ error: 'Sem permissão para gerar convite' });
      }

      // Gerar código único
      const inviteCode = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      channel.inviteCode = inviteCode;
      channel.inviteExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 horas
      await channel.save();

      res.json({
        message: 'Código de convite gerado com sucesso',
        inviteCode,
        expiresAt: channel.inviteExpiresAt
      });
    } catch (error) {
      console.error('Erro ao gerar código de convite:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Buscar canais
  async searchChannels(req, res) {
    try {
      const { q, page = 1, limit = 20 } = req.query;
      const userId = req.user.id;

      if (!q) {
        return res.status(400).json({ error: 'Termo de busca é obrigatório' });
      }

      const searchRegex = new RegExp(q, 'i');

      const channels = await Channel.find({
        $or: [
          { members: userId },
          { isPrivate: false }
        ],
        $or: [
          { name: searchRegex },
          { description: searchRegex }
        ],
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      })
        .populate('createdBy', 'username')
        .populate('lastMessage')
        .sort({ memberCount: -1, updatedAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit);

      res.json({ channels });
    } catch (error) {
      console.error('Erro ao buscar canais:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }
}

module.exports = new ChannelController(); 