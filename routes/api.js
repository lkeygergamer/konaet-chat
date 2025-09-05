const express = require('express');
const router = express.Router();
const { authenticate, authenticateOptional } = require('../middlewares/auth');
const { validatePagination, handleValidationErrors } = require('../middlewares/validation');

// Importar controladores
const userController = require('../controllers/userController');
const messageController = require('../controllers/messageController');
const chatController = require('../controllers/chatController');
const channelController = require('../controllers/channelController');
const fileController = require('../controllers/fileController');
const notificationController = require('../controllers/notificationController');

// Middleware de autenticação para todas as rotas da API
router.use(authenticateOptional);

// Rotas de usuários
router.get('/users', validatePagination, handleValidationErrors, userController.getUsers);
router.get('/users/online', userController.getOnlineUsers);
router.get('/users/search', userController.searchUsers);
router.get('/users/:userId', userController.getUser);
router.put('/users/profile', userController.updateProfile);
router.post('/users/:userId/contact', userController.addContact);
router.delete('/users/:userId/contact', userController.removeContact);
router.post('/users/:userId/block', userController.blockUser);
router.delete('/users/:userId/block', userController.unblockUser);

// Rotas de mensagens
router.get('/messages', validatePagination, handleValidationErrors, messageController.getMessages);
router.get('/messages/:messageId', messageController.getMessage);
router.post('/messages', messageController.sendMessage);
router.put('/messages/:messageId', messageController.editMessage);
router.delete('/messages/:messageId', messageController.deleteMessage);
router.post('/messages/:messageId/reactions', messageController.addReaction);
router.delete('/messages/:messageId/reactions', messageController.removeReaction);
router.get('/messages/search', messageController.searchMessages);

// Rotas de chats
router.get('/chats', validatePagination, handleValidationErrors, chatController.getChats);
router.post('/chats', chatController.createChat);
router.get('/chats/:chatId', chatController.getChat);
router.put('/chats/:chatId', chatController.updateChat);
router.delete('/chats/:chatId', chatController.deleteChat);
router.post('/chats/:chatId/participants', chatController.addParticipant);
router.delete('/chats/:chatId/participants/:userId', chatController.removeParticipant);
router.post('/chats/:chatId/promote/:userId', chatController.promoteToAdmin);
router.post('/chats/:chatId/messages', messageController.getChatMessages);
router.post('/chats/:chatId/pin/:messageId', chatController.pinMessage);
router.delete('/chats/:chatId/pin/:messageId', chatController.unpinMessage);
router.get('/chats/:chatId/invite', chatController.generateInviteCode);

// Rotas de canais
router.get('/channels', validatePagination, handleValidationErrors, channelController.getChannels);
router.get('/channels/public', channelController.getPublicChannels);
router.post('/channels', channelController.createChannel);
router.get('/channels/:channelId', channelController.getChannel);
router.put('/channels/:channelId', channelController.updateChannel);
router.delete('/channels/:channelId', channelController.deleteChannel);
router.post('/channels/:channelId/join', channelController.joinChannel);
router.delete('/channels/:channelId/leave', channelController.leaveChannel);
router.post('/channels/:channelId/members/:userId/promote', channelController.promoteToAdmin);
router.post('/channels/:channelId/members/:userId/moderator', channelController.promoteToModerator);
router.post('/channels/:channelId/messages', messageController.getChannelMessages);
router.post('/channels/:channelId/pin/:messageId', channelController.pinMessage);
router.delete('/channels/:channelId/pin/:messageId', channelController.unpinMessage);
router.get('/channels/:channelId/invite', channelController.generateInviteCode);

// Rotas de arquivos
router.get('/files', validatePagination, handleValidationErrors, fileController.getFiles);
router.post('/files/upload', fileController.uploadFile);
router.get('/files/:fileId', fileController.getFile);
router.put('/files/:fileId', fileController.updateFile);
router.delete('/files/:fileId', fileController.deleteFile);
router.get('/files/:fileId/download', fileController.downloadFile);
router.post('/files/:fileId/share', fileController.shareFile);
router.get('/files/search', fileController.searchFiles);

// Rotas de notificações
router.get('/notifications', validatePagination, handleValidationErrors, notificationController.getNotifications);
router.get('/notifications/unread', notificationController.getUnreadNotifications);
router.post('/notifications/:notificationId/read', notificationController.markAsRead);
router.post('/notifications/read-all', notificationController.markAllAsRead);
router.delete('/notifications/:notificationId', notificationController.deleteNotification);
router.delete('/notifications', notificationController.deleteAllNotifications);

// Rotas de busca global
router.get('/search', (req, res) => {
  const { q, type, limit = 20, page = 1 } = req.query;
  
  if (!q) {
    return res.status(400).json({
      success: false,
      message: 'Termo de busca é obrigatório'
    });
  }

  // Implementar busca global baseada no tipo
  switch (type) {
    case 'users':
      return userController.searchUsers(req, res);
    case 'messages':
      return messageController.searchMessages(req, res);
    case 'chats':
      return chatController.searchChats(req, res);
    case 'channels':
      return channelController.searchChannels(req, res);
    case 'files':
      return fileController.searchFiles(req, res);
    case 'all':
    default:
      // Busca em todos os tipos
      return Promise.all([
        userController.searchUsers(req, res),
        messageController.searchMessages(req, res),
        chatController.searchChats(req, res),
        channelController.searchChannels(req, res),
        fileController.searchFiles(req, res)
      ]).then(results => {
        res.json({
          success: true,
          data: {
            users: results[0]?.data?.users || [],
            messages: results[1]?.data?.messages || [],
            chats: results[2]?.data?.chats || [],
            channels: results[3]?.data?.channels || [],
            files: results[4]?.data?.files || []
          }
        });
      });
  }
});

// Rota de estatísticas
router.get('/stats', (req, res) => {
  // Implementar estatísticas gerais
  res.json({
    success: true,
    data: {
      totalUsers: 0,
      onlineUsers: 0,
      totalMessages: 0,
      totalChats: 0,
      totalChannels: 0,
      totalFiles: 0
    }
  });
});

// Rota de saúde da API
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API funcionando normalmente',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development'
  });
});

// Rota de informações da API
router.get('/info', (req, res) => {
  res.json({
    success: true,
    data: {
      name: 'Mensageria API',
      version: '1.0.0',
      description: 'API para sistema de mensageria em tempo real',
      author: 'Your Name',
      license: 'MIT',
      endpoints: {
        auth: '/auth',
        users: '/api/users',
        messages: '/api/messages',
        chats: '/api/chats',
        channels: '/api/channels',
        files: '/api/files',
        notifications: '/api/notifications',
        search: '/api/search'
      },
      features: [
        'Autenticação JWT',
        'Mensagens em tempo real',
        'Chats individuais e em grupo',
        'Canais públicos e privados',
        'Upload de arquivos',
        'Notificações',
        'Busca global',
        'WebSocket para comunicação em tempo real'
      ]
    }
  });
});

module.exports = router; 