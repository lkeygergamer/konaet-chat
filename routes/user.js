const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate } = require('../middlewares/auth');
const { validateUserId, validatePagination, handleValidationErrors } = require('../middlewares/validation');

// Middleware de autenticação para todas as rotas de usuário
router.use(authenticate);

// Rotas de perfil
router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);
// router.post('/profile/avatar', userController.uploadAvatar);
// router.delete('/profile/avatar', userController.removeAvatar);

// Rotas de configurações
// router.get('/settings', userController.getSettings);
// router.put('/settings', userController.updateSettings);
// router.get('/settings/privacy', userController.getPrivacySettings);
// router.put('/settings/privacy', userController.updatePrivacySettings);
// router.get('/settings/notifications', userController.getNotificationSettings);
// router.put('/settings/notifications', userController.updateNotificationSettings);
// router.get('/settings/appearance', userController.getAppearanceSettings);
// router.put('/settings/appearance', userController.updateAppearanceSettings);

// Rotas de contatos
// router.get('/contacts', validatePagination, handleValidationErrors, userController.getContacts);
router.post('/contacts/:userId', validateUserId, handleValidationErrors, userController.addContact);
router.delete('/contacts/:userId', validateUserId, handleValidationErrors, userController.removeContact);
// router.get('/contacts/search', userController.searchContacts);

// Rotas de usuários bloqueados
// router.get('/blocked', validatePagination, handleValidationErrors, userController.getBlockedUsers);
router.post('/block/:userId', validateUserId, handleValidationErrors, userController.blockUser);
router.delete('/block/:userId', validateUserId, handleValidationErrors, userController.unblockUser);

// Rotas de busca de usuários
router.get('/search', userController.searchUsers);
router.get('/online', userController.getOnlineUsers);
// router.get('/suggestions', userController.getUserSuggestions);

// Rotas de usuário específico
router.get('/:userId', validateUserId, handleValidationErrors, userController.getUser);
// router.get('/:userId/profile', validateUserId, handleValidationErrors, userController.getUserProfile);
// router.get('/:userId/status', validateUserId, handleValidationErrors, userController.getUserStatus);

// Rotas de arquivos do usuário
// router.get('/:userId/files', validateUserId, validatePagination, handleValidationErrors, userController.getUserFiles);
// router.get('/:userId/files/shared', validateUserId, validatePagination, handleValidationErrors, userController.getSharedFiles);

// Rotas de estatísticas do usuário
router.get('/:userId/stats', validateUserId, handleValidationErrors, userController.getUserStats);
// router.get('/:userId/activity', validateUserId, validatePagination, handleValidationErrors, userController.getUserActivity);

// Rotas de segurança
// router.get('/security/sessions', userController.getActiveSessions);
// router.delete('/security/sessions/:sessionId', userController.revokeSession);
// router.post('/security/sessions/revoke-all', userController.revokeAllSessions);
// router.get('/security/login-history', validatePagination, handleValidationErrors, userController.getLoginHistory);
// router.get('/security/security-log', validatePagination, handleValidationErrors, userController.getSecurityLog);

// Rotas de exportação de dados
// router.post('/export/data', userController.exportUserData);
// router.get('/export/status/:exportId', userController.getExportStatus);
// router.get('/export/download/:exportId', userController.downloadExport);

// Rotas de exclusão de conta
// router.post('/delete-account/request', userController.requestAccountDeletion);
// router.post('/delete-account/confirm', userController.confirmAccountDeletion);
// router.delete('/delete-account/cancel', userController.cancelAccountDeletion);

// Rotas de verificação
// router.post('/verify/email', userController.verifyEmail);
// router.post('/verify/phone', userController.verifyPhone);
// router.post('/verify/resend', userController.resendVerification);

// Rotas de backup
// router.post('/backup/create', userController.createBackup);
// router.get('/backup/list', validatePagination, handleValidationErrors, userController.getBackups);
// router.get('/backup/:backupId', userController.getBackup);
// router.delete('/backup/:backupId', userController.deleteBackup);
// router.post('/backup/:backupId/restore', userController.restoreBackup);

// Rotas de preferências
// router.get('/preferences', userController.getPreferences);
// router.put('/preferences', userController.updatePreferences);
// router.get('/preferences/language', userController.getLanguagePreferences);
// router.put('/preferences/language', userController.updateLanguagePreferences);
// router.get('/preferences/timezone', userController.getTimezonePreferences);
// router.put('/preferences/timezone', userController.updateTimezonePreferences);

// Rotas de integração
// router.get('/integrations', userController.getIntegrations);
// router.post('/integrations/:provider', userController.connectIntegration);
// router.delete('/integrations/:provider', userController.disconnectIntegration);
// router.get('/integrations/:provider/status', userController.getIntegrationStatus);

// Rotas de notificações do usuário
// router.get('/notifications', validatePagination, handleValidationErrors, userController.getUserNotifications);
// router.get('/notifications/unread', userController.getUnreadNotifications);
// router.post('/notifications/:notificationId/read', userController.markNotificationAsRead);
// router.post('/notifications/read-all', userController.markAllNotificationsAsRead);
// router.delete('/notifications/:notificationId', userController.deleteNotification);
// router.delete('/notifications', userController.deleteAllNotifications);

// Rotas de mensagens do usuário
// router.get('/messages', validatePagination, handleValidationErrors, userController.getUserMessages);
// router.get('/messages/sent', validatePagination, handleValidationErrors, userController.getSentMessages);
// router.get('/messages/received', validatePagination, handleValidationErrors, userController.getReceivedMessages);
// router.get('/messages/search', userController.searchUserMessages);

// Rotas de chats do usuário
// router.get('/chats', validatePagination, handleValidationErrors, userController.getUserChats);
// router.get('/chats/recent', userController.getRecentChats);
// router.get('/chats/unread', userController.getUnreadChats);

// Rotas de canais do usuário
// router.get('/channels', validatePagination, handleValidationErrors, userController.getUserChannels);
// router.get('/channels/owned', validatePagination, handleValidationErrors, userController.getOwnedChannels);
// router.get('/channels/moderated', validatePagination, handleValidationErrors, userController.getModeratedChannels);

module.exports = router; 