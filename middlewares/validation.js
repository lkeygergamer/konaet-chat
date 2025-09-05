const { body, param, query, validationResult } = require('express-validator');

// Validações para autenticação
const validateRegister = [
  body('username')
    .isLength({ min: 3, max: 30 })
    .withMessage('Nome de usuário deve ter entre 3 e 30 caracteres')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Nome de usuário pode conter apenas letras, números e underscore')
    .trim(),
  
  body('email')
    .isEmail()
    .withMessage('Email inválido')
    .normalizeEmail(),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Senha deve ter pelo menos 6 caracteres')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Senha deve conter pelo menos uma letra maiúscula, uma minúscula e um número'),
  
  body('firstName')
    .isLength({ min: 2, max: 50 })
    .withMessage('Nome deve ter entre 2 e 50 caracteres')
    .trim(),
  
  body('lastName')
    .isLength({ min: 2, max: 50 })
    .withMessage('Sobrenome deve ter entre 2 e 50 caracteres')
    .trim()
];

const validateLogin = [
  body('identifier')
    .notEmpty()
    .withMessage('Username ou email é obrigatório')
    .trim(),
  
  body('password')
    .notEmpty()
    .withMessage('Senha é obrigatória')
];

const validateForgotPassword = [
  body('email')
    .isEmail()
    .withMessage('Email inválido')
    .normalizeEmail()
];

const validateResetPassword = [
  body('token')
    .notEmpty()
    .withMessage('Token é obrigatório'),
  
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('Nova senha deve ter pelo menos 6 caracteres')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Senha deve conter pelo menos uma letra maiúscula, uma minúscula e um número')
];

const validateChangePassword = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Senha atual é obrigatória'),
  
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('Nova senha deve ter pelo menos 6 caracteres')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Senha deve conter pelo menos uma letra maiúscula, uma minúscula e um número')
];

// Validações para usuários
const validateUpdateProfile = [
  body('firstName')
    .optional()
    .isLength({ min: 2, max: 50 })
    .withMessage('Nome deve ter entre 2 e 50 caracteres')
    .trim(),
  
  body('lastName')
    .optional()
    .isLength({ min: 2, max: 50 })
    .withMessage('Sobrenome deve ter entre 2 e 50 caracteres')
    .trim(),
  
  body('bio')
    .optional()
    .isLength({ max: 200 })
    .withMessage('Bio deve ter no máximo 200 caracteres')
    .trim(),
  
  body('status')
    .optional()
    .isIn(['online', 'offline', 'away', 'busy', 'invisible'])
    .withMessage('Status inválido'),
  
  body('theme')
    .optional()
    .isIn(['light', 'dark', 'auto'])
    .withMessage('Tema inválido'),
  
  body('language')
    .optional()
    .isIn(['pt-BR', 'en-US', 'es-ES'])
    .withMessage('Idioma inválido')
];

const validateUserId = [
  param('userId')
    .isMongoId()
    .withMessage('ID de usuário inválido')
];

// Validações para mensagens
const validateSendMessage = [
  body('content')
    .notEmpty()
    .withMessage('Conteúdo da mensagem é obrigatório')
    .isLength({ max: 5000 })
    .withMessage('Mensagem muito longa'),
  
  body('type')
    .optional()
    .isIn(['text', 'image', 'video', 'audio', 'file', 'location', 'sticker'])
    .withMessage('Tipo de mensagem inválido'),
  
  body('chatId')
    .optional()
    .isMongoId()
    .withMessage('ID do chat inválido'),
  
  body('channelId')
    .optional()
    .isMongoId()
    .withMessage('ID do canal inválido'),
  
  body('replyTo')
    .optional()
    .isMongoId()
    .withMessage('ID da mensagem de resposta inválido')
];

const validateMessageId = [
  param('messageId')
    .isMongoId()
    .withMessage('ID da mensagem inválido')
];

// Validações para chats
const validateCreateChat = [
  body('name')
    .optional()
    .isLength({ min: 3, max: 100 })
    .withMessage('Nome do chat deve ter entre 3 e 100 caracteres')
    .trim(),
  
  body('type')
    .isIn(['private', 'group'])
    .withMessage('Tipo de chat inválido'),
  
  body('participants')
    .isArray({ min: 1 })
    .withMessage('Pelo menos um participante é necessário'),
  
  body('participants.*')
    .isMongoId()
    .withMessage('ID de participante inválido'),
  
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Descrição deve ter no máximo 500 caracteres')
    .trim()
];

const validateChatId = [
  param('chatId')
    .isMongoId()
    .withMessage('ID do chat inválido')
];

// Validações para canais
const validateCreateChannel = [
  body('name')
    .isLength({ min: 3, max: 100 })
    .withMessage('Nome do canal deve ter entre 3 e 100 caracteres')
    .matches(/^[a-zA-Z0-9_\-\s]+$/)
    .withMessage('Nome do canal pode conter apenas letras, números, underscore, hífen e espaços')
    .trim(),
  
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Descrição deve ter no máximo 500 caracteres')
    .trim(),
  
  body('category')
    .optional()
    .isIn(['general', 'tech', 'sports', 'music', 'gaming', 'news', 'education', 'business'])
    .withMessage('Categoria inválida'),
  
  body('accessLevel')
    .optional()
    .isIn(['public', 'private', 'restricted'])
    .withMessage('Nível de acesso inválido'),
  
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags devem ser um array'),
  
  body('tags.*')
    .optional()
    .isLength({ min: 2, max: 20 })
    .withMessage('Cada tag deve ter entre 2 e 20 caracteres')
];

const validateChannelId = [
  param('channelId')
    .isMongoId()
    .withMessage('ID do canal inválido')
];

// Validações para arquivos
const validateFileUpload = [
  body('context')
    .optional()
    .isIn(['message', 'profile', 'channel', 'chat', 'standalone'])
    .withMessage('Contexto inválido'),
  
  body('accessControl')
    .optional()
    .isIn(['public', 'private', 'shared'])
    .withMessage('Controle de acesso inválido'),
  
  body('allowedUsers')
    .optional()
    .isArray()
    .withMessage('Usuários permitidos devem ser um array'),
  
  body('allowedUsers.*')
    .optional()
    .isMongoId()
    .withMessage('ID de usuário permitido inválido'),
  
  body('expiresAt')
    .optional()
    .isISO8601()
    .withMessage('Data de expiração inválida')
];

const validateFileId = [
  param('fileId')
    .isMongoId()
    .withMessage('ID do arquivo inválido')
];

// Validações para notificações
const validateCreateNotification = [
  body('type')
    .isIn([
      'message', 'mention', 'reaction', 'friend_request', 'friend_accepted',
      'group_invite', 'channel_invite', 'call_missed', 'call_ended',
      'file_shared', 'message_reply', 'system_alert', 'security_alert',
      'backup_complete', 'maintenance', 'update_available'
    ])
    .withMessage('Tipo de notificação inválido'),
  
  body('title')
    .isLength({ min: 1, max: 100 })
    .withMessage('Título deve ter entre 1 e 100 caracteres')
    .trim(),
  
  body('message')
    .isLength({ min: 1, max: 500 })
    .withMessage('Mensagem deve ter entre 1 e 500 caracteres')
    .trim(),
  
  body('recipient')
    .isMongoId()
    .withMessage('ID do destinatário inválido'),
  
  body('priority')
    .optional()
    .isIn(['low', 'normal', 'high', 'urgent'])
    .withMessage('Prioridade inválida'),
  
  body('category')
    .optional()
    .isIn(['social', 'communication', 'system', 'security', 'media'])
    .withMessage('Categoria inválida'),
  
  body('location')
    .optional()
    .isIn(['in_app', 'email', 'push', 'sms', 'all'])
    .withMessage('Localização inválida')
];

// Validações para busca
const validateSearch = [
  query('q')
    .notEmpty()
    .withMessage('Termo de busca é obrigatório')
    .isLength({ min: 2, max: 100 })
    .withMessage('Termo de busca deve ter entre 2 e 100 caracteres')
    .trim(),
  
  query('type')
    .optional()
    .isIn(['users', 'messages', 'chats', 'channels', 'files', 'all'])
    .withMessage('Tipo de busca inválido'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limite deve ser um número entre 1 e 100'),
  
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Página deve ser um número maior que 0')
];

// Validações para paginação
const validatePagination = [
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limite deve ser um número entre 1 e 100'),
  
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Página deve ser um número maior que 0'),
  
  query('sort')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Ordenação deve ser asc ou desc'),
  
  query('sortBy')
    .optional()
    .isString()
    .withMessage('Campo de ordenação deve ser uma string')
];

// Validações para filtros
const validateFilters = [
  query('status')
    .optional()
    .isIn(['online', 'offline', 'away', 'busy', 'invisible'])
    .withMessage('Status inválido'),
  
  query('type')
    .optional()
    .isString()
    .withMessage('Tipo deve ser uma string'),
  
  query('category')
    .optional()
    .isString()
    .withMessage('Categoria deve ser uma string'),
  
  query('dateFrom')
    .optional()
    .isISO8601()
    .withMessage('Data inicial inválida'),
  
  query('dateTo')
    .optional()
    .isISO8601()
    .withMessage('Data final inválida')
];

// Middleware para processar erros de validação
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Dados inválidos',
      errors: errors.array().map(error => ({
        field: error.path,
        message: error.msg,
        value: error.value
      }))
    });
  }
  next();
};

// Validação customizada para verificar se pelo menos um dos campos está presente
const validateAtLeastOne = (fields) => {
  return (req, res, next) => {
    const hasAtLeastOne = fields.some(field => {
      const value = req.body[field] || req.params[field] || req.query[field];
      return value !== undefined && value !== null && value !== '';
    });

    if (!hasAtLeastOne) {
      return res.status(400).json({
        success: false,
        message: `Pelo menos um dos campos é obrigatório: ${fields.join(', ')}`
      });
    }

    next();
  };
};

// Validação customizada para verificar se campos são únicos
const validateUnique = (model, field, excludeId = null) => {
  return async (req, res, next) => {
    try {
      const value = req.body[field];
      if (!value) return next();

      const query = { [field]: value };
      if (excludeId) {
        query._id = { $ne: excludeId };
      }

      const existing = await model.findOne(query);
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `${field} já existe`
        });
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

module.exports = {
  // Validações de autenticação
  validateRegister,
  validateLogin,
  validateForgotPassword,
  validateResetPassword,
  validateChangePassword,
  
  // Validações de usuário
  validateUpdateProfile,
  validateUserId,
  
  // Validações de mensagem
  validateSendMessage,
  validateMessageId,
  
  // Validações de chat
  validateCreateChat,
  validateChatId,
  
  // Validações de canal
  validateCreateChannel,
  validateChannelId,
  
  // Validações de arquivo
  validateFileUpload,
  validateFileId,
  
  // Validações de notificação
  validateCreateNotification,
  
  // Validações gerais
  validateSearch,
  validatePagination,
  validateFilters,
  
  // Middlewares
  handleValidationErrors,
  validateAtLeastOne,
  validateUnique
}; 