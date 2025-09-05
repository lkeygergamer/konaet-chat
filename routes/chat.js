const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
// const messageController = require('../controllers/messageController');
const { authenticate } = require('../middlewares/auth');
const { validateChatId, validatePagination, handleValidationErrors } = require('../middlewares/validation');

// Middleware de autenticação para todas as rotas de chat
router.use(authenticate);

// Rotas de chat
router.get('/', validatePagination, handleValidationErrors, chatController.getChats);
router.post('/', chatController.createChat);
router.get('/:chatId', validateChatId, handleValidationErrors, chatController.getChat);
router.put('/:chatId', validateChatId, handleValidationErrors, chatController.updateChat);
router.delete('/:chatId', validateChatId, handleValidationErrors, chatController.deleteChat);

// Rotas de participantes
// router.get('/:chatId/participants', validateChatId, handleValidationErrors, chatController.getParticipants);
router.post('/:chatId/participants', validateChatId, handleValidationErrors, chatController.addParticipant);
router.delete('/:chatId/participants/:userId', validateChatId, handleValidationErrors, chatController.removeParticipant);
router.post('/:chatId/participants/:userId/promote', validateChatId, handleValidationErrors, chatController.promoteToAdmin);
// router.post('/:chatId/participants/:userId/moderator', validateChatId, handleValidationErrors, chatController.promoteToModerator);

// Rotas de mensagens (comentadas para evitar erro)
// router.get('/:chatId/messages', validateChatId, validatePagination, handleValidationErrors, messageController.getChatMessages);
// router.post('/:chatId/messages', validateChatId, handleValidationErrors, messageController.sendMessage);
// router.get('/:chatId/messages/:messageId', validateChatId, handleValidationErrors, messageController.getMessage);
// router.put('/:chatId/messages/:messageId', validateChatId, handleValidationErrors, messageController.editMessage);
// router.delete('/:chatId/messages/:messageId', validateChatId, handleValidationErrors, messageController.deleteMessage);

// Rotas de mensagens fixadas
// router.get('/:chatId/pinned', validateChatId, handleValidationErrors, chatController.getPinnedMessages);
router.post('/:chatId/pin/:messageId', validateChatId, handleValidationErrors, chatController.pinMessage);
router.delete('/:chatId/pin/:messageId', validateChatId, handleValidationErrors, chatController.unpinMessage);

// Rotas de convites
router.get('/:chatId/invite', validateChatId, handleValidationErrors, chatController.generateInviteCode);
// router.post('/join/:inviteCode', chatController.joinByInviteCode);

// Rotas de configurações
// router.get('/:chatId/settings', validateChatId, handleValidationErrors, chatController.getSettings);
// router.put('/:chatId/settings', validateChatId, handleValidationErrors, chatController.updateSettings);

// Rotas de arquivos
// router.get('/:chatId/files', validateChatId, validatePagination, handleValidationErrors, chatController.getFiles);
// router.post('/:chatId/files/upload', validateChatId, handleValidationErrors, chatController.uploadFile);

// Rotas de busca
router.get('/:chatId/search', validateChatId, handleValidationErrors, chatController.searchChats);

// Rotas de estatísticas
// router.get('/:chatId/stats', validateChatId, handleValidationErrors, chatController.getStats);

// Rotas de backup
// router.post('/:chatId/backup', validateChatId, handleValidationErrors, chatController.createBackup);
// router.get('/:chatId/backup', validateChatId, handleValidationErrors, chatController.getBackups);
// router.get('/:chatId/backup/:backupId', validateChatId, handleValidationErrors, chatController.getBackup);
// router.delete('/:chatId/backup/:backupId', validateChatId, handleValidationErrors, chatController.deleteBackup);

// Rotas de limpeza
// router.post('/:chatId/cleanup', validateChatId, handleValidationErrors, chatController.cleanupMessages);

// Rotas de IA Local Avançada
// router.post('/ai/creativity', chatController.generateCreativeIdea);
// router.post('/ai/analogy', chatController.getAnalogy);
// router.post('/ai/explanation', chatController.explainConcept);
// router.post('/ai/application', chatController.suggestApplication);

module.exports = router; 