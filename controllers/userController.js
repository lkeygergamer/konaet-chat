const User = require('../models/User');
const Chat = require('../models/Chat');
const Channel = require('../models/Channel');
const Notification = require('../models/Notification');
const { validateUserUpdate } = require('../middlewares/validation');
const { processFileUpload } = require('../utils/fileUpload');
const bcrypt = require('bcryptjs');

class UserController {
  // Obter perfil do usuário
  async getProfile(req, res) {
    try {
      const userId = req.user.id;

      const user = await User.findById(userId)
        .select('-password -resetToken -resetTokenExpiry')
        .populate('friends', 'username email avatar status');

      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      res.json({ user });
    } catch (error) {
      console.error('Erro ao buscar perfil:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Atualizar perfil do usuário
  async updateProfile(req, res) {
    try {
      const userId = req.user.id;
      const { username, email, bio, status, privacy } = req.body;

      // Validação
      const validation = validateUserUpdate(req.body);
      if (!validation.isValid) {
        return res.status(400).json({ error: validation.errors });
      }

      const user = await User.findById(userId);

      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      // Processar avatar se fornecido
      if (req.file) {
        const avatarData = await processFileUpload(req.file, userId);
        user.avatar = avatarData.url;
      }

      // Atualizar campos
      if (username) user.username = username;
      if (email) user.email = email;
      if (bio !== undefined) user.bio = bio;
      if (status) user.status = status;
      if (privacy) user.privacy = { ...user.privacy, ...privacy };

      await user.save();

      // Remover senha da resposta
      const userResponse = user.toObject();
      delete userResponse.password;
      delete userResponse.resetToken;
      delete userResponse.resetTokenExpiry;

      res.json({
        message: 'Perfil atualizado com sucesso',
        user: userResponse
      });
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Alterar senha
  async changePassword(req, res) {
    try {
      const userId = req.user.id;
      const { currentPassword, newPassword } = req.body;

      if (!currentPassword || !newPassword) {
        return res.status(400).json({ error: 'Senha atual e nova senha são obrigatórias' });
      }

      const user = await User.findById(userId);

      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      // Verificar senha atual
      const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
      if (!isCurrentPasswordValid) {
        return res.status(400).json({ error: 'Senha atual incorreta' });
      }

      // Verificar se nova senha é diferente
      if (currentPassword === newPassword) {
        return res.status(400).json({ error: 'Nova senha deve ser diferente da atual' });
      }

      // Criptografar nova senha
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

      user.password = hashedPassword;
      await user.save();

      res.json({ message: 'Senha alterada com sucesso' });
    } catch (error) {
      console.error('Erro ao alterar senha:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Buscar usuários
  async searchUsers(req, res) {
    try {
      const { q, page = 1, limit = 20 } = req.query;
      const userId = req.user.id;

      if (!q || q.trim().length < 2) {
        return res.status(400).json({ error: 'Termo de busca deve ter pelo menos 2 caracteres' });
      }

      const searchRegex = new RegExp(q.trim(), 'i');

      const query = {
        _id: { $ne: userId },
        $or: [
          { username: searchRegex },
          { email: searchRegex }
        ],
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      };

      const users = await User.find(query)
        .select('username email avatar status bio privacy')
        .sort({ username: 1 })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .exec();

      const total = await User.countDocuments(query);

      res.json({
        users,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        total
      });
    } catch (error) {
      console.error('Erro ao buscar usuários:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Obter usuário específico
  async getUser(req, res) {
    try {
      const { userId } = req.params;
      const currentUserId = req.user.id;

      const user = await User.findById(userId)
        .select('username email avatar status bio privacy createdAt');

      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      // Verificar se usuário está online
      const isOnline = user.status === 'online';

      // Verificar se são amigos
      const currentUser = await User.findById(currentUserId);
      const areFriends = currentUser.friends.includes(userId);

      const userData = {
        ...user.toObject(),
        isOnline,
        areFriends
      };

      res.json({ user: userData });
    } catch (error) {
      console.error('Erro ao buscar usuário:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Adicionar amigo
  async addFriend(req, res) {
    try {
      const { userId } = req.params;
      const currentUserId = req.user.id;

      if (userId === currentUserId) {
        return res.status(400).json({ error: 'Não é possível adicionar a si mesmo' });
      }

      const [currentUser, targetUser] = await Promise.all([
        User.findById(currentUserId),
        User.findById(userId)
      ]);

      if (!currentUser || !targetUser) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      // Verificar se já são amigos
      if (currentUser.friends.includes(userId)) {
        return res.status(400).json({ error: 'Já são amigos' });
      }

      // Verificar se já existe solicitação pendente
      const existingRequest = await Notification.findOne({
        type: 'friend_request',
        from: currentUserId,
        to: userId,
        status: 'pending'
      });

      if (existingRequest) {
        return res.status(400).json({ error: 'Solicitação de amizade já enviada' });
      }

      // Criar notificação de solicitação de amizade
      const notification = new Notification({
        type: 'friend_request',
        from: currentUserId,
        to: userId,
        title: 'Solicitação de amizade',
        message: `${currentUser.username} quer ser seu amigo`,
        status: 'pending'
      });

      await notification.save();

      // Emitir evento via Socket.IO
      req.app.get('io').to(userId).emit('friend_request', {
        from: currentUserId,
        fromUsername: currentUser.username,
        notificationId: notification._id
      });

      res.json({ message: 'Solicitação de amizade enviada' });
    } catch (error) {
      console.error('Erro ao adicionar amigo:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Aceitar solicitação de amizade
  async acceptFriendRequest(req, res) {
    try {
      const { notificationId } = req.params;
      const currentUserId = req.user.id;

      const notification = await Notification.findById(notificationId);

      if (!notification) {
        return res.status(404).json({ error: 'Solicitação não encontrada' });
      }

      if (notification.to.toString() !== currentUserId) {
        return res.status(403).json({ error: 'Não autorizado' });
      }

      if (notification.status !== 'pending') {
        return res.status(400).json({ error: 'Solicitação já foi processada' });
      }

      const [currentUser, fromUser] = await Promise.all([
        User.findById(currentUserId),
        User.findById(notification.from)
      ]);

      if (!currentUser || !fromUser) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      // Adicionar amigos mutuamente
      currentUser.friends.push(notification.from);
      fromUser.friends.push(currentUserId);

      await Promise.all([currentUser.save(), fromUser.save()]);

      // Atualizar notificação
      notification.status = 'accepted';
      await notification.save();

      // Criar notificação de aceitação
      const acceptanceNotification = new Notification({
        type: 'friend_accepted',
        from: currentUserId,
        to: notification.from,
        title: 'Solicitação aceita',
        message: `${currentUser.username} aceitou sua solicitação de amizade`,
        status: 'read'
      });

      await acceptanceNotification.save();

      // Emitir eventos via Socket.IO
      req.app.get('io').to(notification.from.toString()).emit('friend_accepted', {
        by: currentUserId,
        byUsername: currentUser.username
      });

      res.json({ message: 'Solicitação de amizade aceita' });
    } catch (error) {
      console.error('Erro ao aceitar solicitação:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Rejeitar solicitação de amizade
  async rejectFriendRequest(req, res) {
    try {
      const { notificationId } = req.params;
      const currentUserId = req.user.id;

      const notification = await Notification.findById(notificationId);

      if (!notification) {
        return res.status(404).json({ error: 'Solicitação não encontrada' });
      }

      if (notification.to.toString() !== currentUserId) {
        return res.status(403).json({ error: 'Não autorizado' });
      }

      if (notification.status !== 'pending') {
        return res.status(400).json({ error: 'Solicitação já foi processada' });
      }

      // Marcar como rejeitada
      notification.status = 'rejected';
      await notification.save();

      res.json({ message: 'Solicitação de amizade rejeitada' });
    } catch (error) {
      console.error('Erro ao rejeitar solicitação:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Remover amigo
  async removeFriend(req, res) {
    try {
      const { userId } = req.params;
      const currentUserId = req.user.id;

      const [currentUser, targetUser] = await Promise.all([
        User.findById(currentUserId),
        User.findById(userId)
      ]);

      if (!currentUser || !targetUser) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      // Verificar se são amigos
      if (!currentUser.friends.includes(userId)) {
        return res.status(400).json({ error: 'Não são amigos' });
      }

      // Remover amigos mutuamente
      currentUser.friends = currentUser.friends.filter(f => f.toString() !== userId);
      targetUser.friends = targetUser.friends.filter(f => f.toString() !== currentUserId);

      await Promise.all([currentUser.save(), targetUser.save()]);

      res.json({ message: 'Amigo removido com sucesso' });
    } catch (error) {
      console.error('Erro ao remover amigo:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Obter lista de amigos
  async getFriends(req, res) {
    try {
      const userId = req.user.id;
      const { page = 1, limit = 20 } = req.query;

      const user = await User.findById(userId)
        .populate({
          path: 'friends',
          select: 'username email avatar status bio',
          options: {
            sort: { username: 1 },
            limit: limit * 1,
            skip: (page - 1) * limit
          }
        });

      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      const total = user.friends.length;

      res.json({
        friends: user.friends,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        total
      });
    } catch (error) {
      console.error('Erro ao buscar amigos:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Obter estatísticas do usuário
  async getUserStats(req, res) {
    try {
      const userId = req.user.id;

      const [user, chatCount, channelCount, messageCount] = await Promise.all([
        User.findById(userId).select('username createdAt'),
        Chat.countDocuments({ participants: userId }),
        Channel.countDocuments({ members: userId }),
        Message.countDocuments({ sender: userId })
      ]);

      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      const stats = {
        username: user.username,
        memberSince: user.createdAt,
        totalChats: chatCount,
        totalChannels: channelCount,
        totalMessages: messageCount
      };

      res.json({ stats });
    } catch (error) {
      console.error('Erro ao buscar estatísticas:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Atualizar status online/offline
  async updateStatus(req, res) {
    try {
      const userId = req.user.id;
      const { status } = req.body;

      const validStatuses = ['online', 'away', 'busy', 'offline'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Status inválido' });
      }

      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      user.status = status;
      user.lastSeen = new Date();
      await user.save();

      // Emitir evento via Socket.IO
      req.app.get('io').emit('user_status_changed', {
        userId,
        status,
        lastSeen: user.lastSeen
      });

      res.json({ message: 'Status atualizado com sucesso' });
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Deletar conta
  async deleteAccount(req, res) {
    try {
      const userId = req.user.id;
      const { password } = req.body;

      if (!password) {
        return res.status(400).json({ error: 'Senha é obrigatória para deletar conta' });
      }

      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      // Verificar senha
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res.status(400).json({ error: 'Senha incorreta' });
      }

      // Soft delete
      user.isDeleted = true;
      user.deletedAt = new Date();
      user.status = 'offline';
      await user.save();

      // Remover de chats e canais
      await Promise.all([
        Chat.updateMany(
          { participants: userId },
          { $pull: { participants: userId } }
        ),
        Channel.updateMany(
          { members: userId },
          { $pull: { members: userId, admins: userId } }
        )
      ]);

      res.json({ message: 'Conta deletada com sucesso' });
    } catch (error) {
      console.error('Erro ao deletar conta:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Obter lista de usuários
  async getUsers(req, res) {
    try {
      const { page = 1, limit = 20 } = req.query;
      const userId = req.user.id;

      const users = await User.find({
        _id: { $ne: userId },
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      })
        .select('username email avatar status bio')
        .sort({ username: 1 })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .exec();

      const total = await User.countDocuments({
        _id: { $ne: userId },
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      });

      res.json({
        users,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        total
      });
    } catch (error) {
      console.error('Erro ao buscar usuários:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Obter usuários online
  async getOnlineUsers(req, res) {
    try {
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
      
      const onlineUsers = await User.find({
        lastSeen: { $gte: fiveMinutesAgo },
        status: { $ne: 'invisible' },
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      })
        .select('username email avatar status lastSeen')
        .sort({ lastSeen: -1 })
        .limit(50);

      res.json({ onlineUsers });
    } catch (error) {
      console.error('Erro ao buscar usuários online:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Adicionar contato
  async addContact(req, res) {
    try {
      const { userId } = req.params;
      const currentUserId = req.user.id;

      if (userId === currentUserId) {
        return res.status(400).json({ error: 'Não é possível adicionar a si mesmo como contato' });
      }

      const [currentUser, targetUser] = await Promise.all([
        User.findById(currentUserId),
        User.findById(userId)
      ]);

      if (!currentUser || !targetUser) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      if (currentUser.contacts.includes(userId)) {
        return res.status(400).json({ error: 'Usuário já está na lista de contatos' });
      }

      currentUser.contacts.push(userId);
      await currentUser.save();

      res.json({ message: 'Contato adicionado com sucesso' });
    } catch (error) {
      console.error('Erro ao adicionar contato:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Remover contato
  async removeContact(req, res) {
    try {
      const { userId } = req.params;
      const currentUserId = req.user.id;

      const currentUser = await User.findById(currentUserId);
      if (!currentUser) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      if (!currentUser.contacts.includes(userId)) {
        return res.status(400).json({ error: 'Usuário não está na lista de contatos' });
      }

      currentUser.contacts = currentUser.contacts.filter(c => c.toString() !== userId);
      await currentUser.save();

      res.json({ message: 'Contato removido com sucesso' });
    } catch (error) {
      console.error('Erro ao remover contato:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Bloquear usuário
  async blockUser(req, res) {
    try {
      const { userId } = req.params;
      const currentUserId = req.user.id;

      if (userId === currentUserId) {
        return res.status(400).json({ error: 'Não é possível bloquear a si mesmo' });
      }

      const [currentUser, targetUser] = await Promise.all([
        User.findById(currentUserId),
        User.findById(userId)
      ]);

      if (!currentUser || !targetUser) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      if (currentUser.blockedUsers.includes(userId)) {
        return res.status(400).json({ error: 'Usuário já está bloqueado' });
      }

      // Remover de amigos e contatos se estiverem
      currentUser.friends = currentUser.friends.filter(f => f.toString() !== userId);
      currentUser.contacts = currentUser.contacts.filter(c => c.toString() !== userId);
      currentUser.blockedUsers.push(userId);

      await currentUser.save();

      res.json({ message: 'Usuário bloqueado com sucesso' });
    } catch (error) {
      console.error('Erro ao bloquear usuário:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Desbloquear usuário
  async unblockUser(req, res) {
    try {
      const { userId } = req.params;
      const currentUserId = req.user.id;

      const currentUser = await User.findById(currentUserId);
      if (!currentUser) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      if (!currentUser.blockedUsers.includes(userId)) {
        return res.status(400).json({ error: 'Usuário não está bloqueado' });
      }

      currentUser.blockedUsers = currentUser.blockedUsers.filter(b => b.toString() !== userId);
      await currentUser.save();

      res.json({ message: 'Usuário desbloqueado com sucesso' });
    } catch (error) {
      console.error('Erro ao desbloquear usuário:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }
}

module.exports = new UserController(); 