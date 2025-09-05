const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middlewares/auth');
const {
  validateRegister,
  validateLogin,
  validateForgotPassword,
  validateResetPassword,
  validateChangePassword,
  handleValidationErrors
} = require('../middlewares/validation');

// Rota de registro
router.post('/register', validateRegister, handleValidationErrors, authController.register);

// Rota de login
router.post('/login', validateLogin, handleValidationErrors, authController.login);

// Rota de logout
router.post('/logout', authenticate, authController.logout);

// Rota de renovação de token
router.post('/refresh', authController.refreshToken);

// Rota de verificação de autenticação
router.get('/verify', authenticate, authController.verifyAuth);

// Rota de esqueci minha senha
router.post('/forgot-password', validateForgotPassword, handleValidationErrors, authController.forgotPassword);

// Rota de redefinição de senha
router.post('/reset-password', validateResetPassword, handleValidationErrors, authController.resetPassword);

// Rota de alteração de senha
router.post('/change-password', authenticate, validateChangePassword, handleValidationErrors, authController.changePassword);

// Rota de logout de todos os dispositivos
router.post('/logout-all', authenticate, authController.logoutAllDevices);

// Rota para listar sessões ativas
router.get('/sessions', authenticate, authController.getActiveSessions);

// Rota para revogar sessão específica
router.delete('/sessions/:token', authenticate, authController.revokeSession);

module.exports = router; 