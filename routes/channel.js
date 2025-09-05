const express = require('express');
const router = express.Router();
const channelController = require('../controllers/channelController');
const messageController = require('../controllers/messageController');
const { authenticate } = require('../middlewares/auth');
const { validateChannelId, validatePagination, handleValidationErrors } = require('../middlewares/validation');

// Middleware de autenticação para todas as rotas de canal
router.use(authenticate);

// Rotas de canal
router.get('/', validatePagination, handleValidationErrors, channelController.getChannels);
router.get('/public', validatePagination, handleValidationErrors, channelController.getPublicChannels);
// router.get('/categories', channelController.getCategories);
// router.get('/categories/:category', validatePagination, handleValidationErrors, channelController.getChannelsByCategory);
router.post('/', channelController.createChannel);
router.get('/:channelId', validateChannelId, handleValidationErrors, channelController.getChannel);
router.put('/:channelId', validateChannelId, handleValidationErrors, channelController.updateChannel);
router.delete('/:channelId', validateChannelId, handleValidationErrors, channelController.deleteChannel);

// Rotas de membros
// router.get('/:channelId/members', validateChannelId, validatePagination, handleValidationErrors, channelController.getMembers);
router.post('/:channelId/join', validateChannelId, handleValidationErrors, channelController.joinChannel);
router.delete('/:channelId/leave', validateChannelId, handleValidationErrors, channelController.leaveChannel);
router.post('/:channelId/members/:userId/promote', validateChannelId, handleValidationErrors, channelController.promoteToAdmin);
router.post('/:channelId/members/:userId/moderator', validateChannelId, handleValidationErrors, channelController.promoteToModerator);
router.delete('/:channelId/members/:userId', validateChannelId, handleValidationErrors, channelController.removeMember);

// Rotas de mensagens
router.get('/:channelId/messages', validateChannelId, validatePagination, handleValidationErrors, messageController.getChannelMessages);
router.post('/:channelId/messages', validateChannelId, handleValidationErrors, messageController.sendMessage);
router.get('/:channelId/messages/:messageId', validateChannelId, handleValidationErrors, messageController.getMessage);
router.put('/:channelId/messages/:messageId', validateChannelId, handleValidationErrors, messageController.editMessage);
router.delete('/:channelId/messages/:messageId', validateChannelId, handleValidationErrors, messageController.deleteMessage);

// Rotas de mensagens fixadas
// router.get('/:channelId/pinned', validateChannelId, handleValidationErrors, channelController.getPinnedMessages);
router.post('/:channelId/pin/:messageId', validateChannelId, handleValidationErrors, channelController.pinMessage);
router.delete('/:channelId/pin/:messageId', validateChannelId, handleValidationErrors, channelController.unpinMessage);

// Rotas de convites
router.get('/:channelId/invite', validateChannelId, handleValidationErrors, channelController.generateInviteCode);
// router.post('/join/:inviteCode', channelController.joinByInviteCode);

// Rotas de configurações
// router.get('/:channelId/settings', validateChannelId, handleValidationErrors, channelController.getSettings);
// router.put('/:channelId/settings', validateChannelId, handleValidationErrors, channelController.updateSettings);

// Rotas de moderação
// router.get('/:channelId/moderation', validateChannelId, handleValidationErrors, channelController.getModerationSettings);
// router.put('/:channelId/moderation', validateChannelId, handleValidationErrors, channelController.updateModerationSettings);
// router.post('/:channelId/moderate/:messageId', validateChannelId, handleValidationErrors, channelController.moderateMessage);
// router.post('/:channelId/ban/:userId', validateChannelId, handleValidationErrors, channelController.banUser);
// router.delete('/:channelId/ban/:userId', validateChannelId, handleValidationErrors, channelController.unbanUser);

// Rotas de arquivos
// router.get('/:channelId/files', validateChannelId, validatePagination, handleValidationErrors, channelController.getFiles);
// router.post('/:channelId/files/upload', validateChannelId, handleValidationErrors, channelController.uploadFile);

// Rotas de busca
// router.get('/:channelId/search', validateChannelId, handleValidationErrors, channelController.searchMessages);

// Rotas de estatísticas
// router.get('/:channelId/stats', validateChannelId, handleValidationErrors, channelController.getStats);
// router.get('/:channelId/analytics', validateChannelId, handleValidationErrors, channelController.getAnalytics);

// Rotas de backup
// router.post('/:channelId/backup', validateChannelId, handleValidationErrors, channelController.createBackup);
// router.get('/:channelId/backup', validateChannelId, handleValidationErrors, channelController.getBackups);
// router.get('/:channelId/backup/:backupId', validateChannelId, handleValidationErrors, channelController.getBackup);
// router.delete('/:channelId/backup/:backupId', validateChannelId, handleValidationErrors, channelController.deleteBackup);

// Rotas de limpeza
// router.post('/:channelId/cleanup', validateChannelId, handleValidationErrors, channelController.cleanupMessages);

// Rotas de tags
// router.get('/:channelId/tags', validateChannelId, handleValidationErrors, channelController.getTags);
// router.post('/:channelId/tags', validateChannelId, handleValidationErrors, channelController.addTag);
// router.delete('/:channelId/tags/:tag', validateChannelId, handleValidationErrors, channelController.removeTag);

module.exports = router; 