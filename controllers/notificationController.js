const Notification = require('../models/Notification');
const User = require('../models/User');

class NotificationController {
  // Obter notificações do usuário
  async getUserNotifications(req, res) {
    try {
      const userId = req.user.id;
      const { page = 1, limit = 20, status } = req.query;

      const query = {
        to: userId,
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      };

      if (status) {
        query.status = status;
      }

      const notifications = await Notification.find(query)
        .populate('from', 'username email avatar')
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .exec();

      const total = await Notification.countDocuments(query);

      res.json({
        notifications,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        total
      });
    } catch (error) {
      console.error('Erro ao buscar notificações:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Marcar notificação como lida
  async markAsRead(req, res) {
    try {
      const { notificationId } = req.params;
      const userId = req.user.id;

      const notification = await Notification.findOne({
        _id: notificationId,
        to: userId
      });

      if (!notification) {
        return res.status(404).json({ error: 'Notificação não encontrada' });
      }

      notification.status = 'read';
      notification.readAt = new Date();
      await notification.save();

      res.json({ message: 'Notificação marcada como lida' });
    } catch (error) {
      console.error('Erro ao marcar notificação como lida:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Marcar todas as notificações como lidas
  async markAllAsRead(req, res) {
    try {
      const userId = req.user.id;

      const result = await Notification.updateMany(
        {
          to: userId,
          status: { $ne: 'read' }
        },
        {
          status: 'read',
          readAt: new Date()
        }
      );

      res.json({
        message: 'Todas as notificações marcadas como lidas',
        count: result.modifiedCount
      });
    } catch (error) {
      console.error('Erro ao marcar todas as notificações como lidas:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Deletar notificação
  async deleteNotification(req, res) {
    try {
      const { notificationId } = req.params;
      const userId = req.user.id;

      const notification = await Notification.findOne({
        _id: notificationId,
        to: userId
      });

      if (!notification) {
        return res.status(404).json({ error: 'Notificação não encontrada' });
      }

      // Soft delete
      notification.isDeleted = true;
      notification.deletedAt = new Date();
      await notification.save();

      res.json({ message: 'Notificação deletada com sucesso' });
    } catch (error) {
      console.error('Erro ao deletar notificação:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Deletar todas as notificações
  async deleteAllNotifications(req, res) {
    try {
      const userId = req.user.id;

      const result = await Notification.updateMany(
        { to: userId },
        {
          isDeleted: true,
          deletedAt: new Date()
        }
      );

      res.json({
        message: 'Todas as notificações deletadas',
        count: result.modifiedCount
      });
    } catch (error) {
      console.error('Erro ao deletar todas as notificações:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Obter contagem de notificações não lidas
  async getUnreadCount(req, res) {
    try {
      const userId = req.user.id;

      const count = await Notification.countDocuments({
        to: userId,
        status: { $ne: 'read' },
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      });

      res.json({ unreadCount: count });
    } catch (error) {
      console.error('Erro ao buscar contagem de notificações:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Criar notificação
  async createNotification(req, res) {
    try {
      const { to, type, title, message, data } = req.body;
      const from = req.user.id;

      // Verificar se usuário destinatário existe
      const targetUser = await User.findById(to);
      if (!targetUser) {
        return res.status(404).json({ error: 'Usuário destinatário não encontrado' });
      }

      // Criar notificação
      const notification = new Notification({
        from,
        to,
        type,
        title,
        message,
        data,
        status: 'unread'
      });

      await notification.save();

      // Popular dados do remetente
      await notification.populate('from', 'username email avatar');

      // Emitir evento via Socket.IO
      req.app.get('io').to(to).emit('new_notification', {
        notification
      });

      res.status(201).json({
        message: 'Notificação criada com sucesso',
        notification
      });
    } catch (error) {
      console.error('Erro ao criar notificação:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Atualizar configurações de notificação
  async updateNotificationSettings(req, res) {
    try {
      const userId = req.user.id;
      const { settings } = req.body;

      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      // Atualizar configurações de notificação
      user.notificationSettings = {
        ...user.notificationSettings,
        ...settings
      };

      await user.save();

      res.json({
        message: 'Configurações de notificação atualizadas',
        settings: user.notificationSettings
      });
    } catch (error) {
      console.error('Erro ao atualizar configurações de notificação:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Obter configurações de notificação
  async getNotificationSettings(req, res) {
    try {
      const userId = req.user.id;

      const user = await User.findById(userId).select('notificationSettings');
      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      res.json({ settings: user.notificationSettings });
    } catch (error) {
      console.error('Erro ao buscar configurações de notificação:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Enviar notificação para múltiplos usuários
  async sendBulkNotification(req, res) {
    try {
      const { userIds, type, title, message, data } = req.body;
      const from = req.user.id;

      if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
        return res.status(400).json({ error: 'Lista de usuários é obrigatória' });
      }

      // Verificar se todos os usuários existem
      const users = await User.find({ _id: { $in: userIds } });
      if (users.length !== userIds.length) {
        return res.status(400).json({ error: 'Alguns usuários não foram encontrados' });
      }

      // Criar notificações em lote
      const notifications = userIds.map(userId => ({
        from,
        to: userId,
        type,
        title,
        message,
        data,
        status: 'unread'
      }));

      const createdNotifications = await Notification.insertMany(notifications);

      // Emitir eventos via Socket.IO para cada usuário
      const io = req.app.get('io');
      userIds.forEach((userId, index) => {
        io.to(userId.toString()).emit('new_notification', {
          notification: createdNotifications[index]
        });
      });

      res.status(201).json({
        message: 'Notificações enviadas com sucesso',
        count: createdNotifications.length
      });
    } catch (error) {
      console.error('Erro ao enviar notificações em lote:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Obter estatísticas de notificações
  async getNotificationStats(req, res) {
    try {
      const userId = req.user.id;

      const [total, unread, read, today] = await Promise.all([
        Notification.countDocuments({ to: userId }),
        Notification.countDocuments({ to: userId, status: 'unread' }),
        Notification.countDocuments({ to: userId, status: 'read' }),
        Notification.countDocuments({
          to: userId,
          createdAt: { $gte: new Date().setHours(0, 0, 0, 0) }
        })
      ]);

      const stats = {
        total,
        unread,
        read,
        today
      };

      res.json({ stats });
    } catch (error) {
      console.error('Erro ao buscar estatísticas de notificações:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Obter notificações (alias para getUserNotifications)
  async getNotifications(req, res) {
    try {
      const userId = req.user?.id;
      
      if (!userId) {
        return res.status(401).json({ 
          success: false, 
          message: 'Usuário não autenticado' 
        });
      }

      const { page = 1, limit = 20 } = req.query;

      const notifications = await Notification.find({
        to: userId,
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      })
        .populate('from', 'username email avatar')
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .exec();

      const total = await Notification.countDocuments({
        to: userId,
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      });

      res.json({
        success: true,
        notifications,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        total
      });
    } catch (error) {
      console.error('Erro ao buscar notificações:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Erro interno do servidor' 
      });
    }
  }

  // Obter notificações não lidas
  async getUnreadNotifications(req, res) {
    try {
      const userId = req.user.id;
      const { page = 1, limit = 20 } = req.query;

      const notifications = await Notification.find({
        to: userId,
        status: { $ne: 'read' },
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      })
        .populate('from', 'username email avatar')
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .exec();

      const total = await Notification.countDocuments({
        to: userId,
        status: { $ne: 'read' },
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      });

      res.json({
        notifications,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        total
      });
    } catch (error) {
      console.error('Erro ao buscar notificações não lidas:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }
}

module.exports = new NotificationController(); 