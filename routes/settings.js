const express = require('express');
const router = express.Router();
const { authenticate } = require('../middlewares/auth');
const settingsController = require('../controllers/settingsController');

// Aplicar autenticação em todas as rotas
router.use(authenticate);

// Obter configurações do usuário
router.get('/', settingsController.getUserSettings);

// Atualizar perfil
router.put('/profile', settingsController.updateProfile);

// Atualizar senha
router.put('/password', settingsController.updatePassword);

// Atualizar configurações de notificações
router.put('/notifications', settingsController.updateNotifications);

// Atualizar configurações de privacidade
router.put('/privacy', settingsController.updatePrivacy);

// Atualizar configurações de aparência
router.put('/appearance', settingsController.updateAppearance);

// Atualizar configurações avançadas
router.put('/advanced', settingsController.updateAdvanced);

// Upload de avatar
router.post('/avatar', settingsController.uploadAvatar);

// Excluir conta
router.delete('/account', settingsController.deleteAccount);

// Exportar configurações
router.get('/export', settingsController.exportSettings);

// Importar configurações
router.post('/import', settingsController.importSettings);

module.exports = router; 