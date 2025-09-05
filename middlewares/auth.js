const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware de autenticação
const authenticate = async (req, res, next) => {
  try {
    // Obter token do header Authorization
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Token de acesso não fornecido'
      });
    }

    const token = authHeader.substring(7); // Remover 'Bearer '

    // Verificar token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Verificar se é um token de acesso (não refresh token)
    if (decoded.type && decoded.type !== 'access') {
      return res.status(401).json({
        success: false,
        message: 'Tipo de token inválido'
      });
    }

    // Buscar usuário
    const user = await User.findById(decoded.userId).select('-password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }

    // Verificar se usuário está ativo
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Conta desativada'
      });
    }

    // Adicionar usuário ao request
    req.user = user;
    next();

  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Token inválido'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expirado'
      });
    }

    console.error('Erro na autenticação:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Middleware de autenticação opcional (não falha se não houver token)
const authenticateOptional = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(); // Continua sem usuário autenticado
    }

    const token = authHeader.substring(7);

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    if (decoded.type && decoded.type !== 'access') {
      return next(); // Continua sem usuário autenticado
    }

    const user = await User.findById(decoded.userId).select('-password');
    if (user && user.isActive) {
      req.user = user;
    }

    next();

  } catch (error) {
    // Em caso de erro, apenas continua sem usuário autenticado
    next();
  }
};

// Middleware para verificar permissões de admin
const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Autenticação necessária'
    });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Acesso negado. Permissão de administrador necessária'
    });
  }

  next();
};

// Middleware para verificar permissões de moderador ou admin
const requireModerator = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Autenticação necessária'
    });
  }

  if (!['admin', 'moderator'].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Acesso negado. Permissão de moderador necessária'
    });
  }

  next();
};

// Middleware para verificar se o usuário é o proprietário ou admin
const requireOwnerOrAdmin = (resourceOwnerId) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Autenticação necessária'
      });
    }

    const ownerId = typeof resourceOwnerId === 'function' 
      ? resourceOwnerId(req) 
      : resourceOwnerId;

    if (req.user.role === 'admin' || req.user._id.toString() === ownerId.toString()) {
      return next();
    }

    return res.status(403).json({
      success: false,
      message: 'Acesso negado. Você não tem permissão para esta ação'
    });
  };
};

// Middleware para verificar se usuários não estão bloqueados
const checkBlockedUsers = async (req, res, next) => {
  try {
    if (!req.user) {
      return next();
    }

    const { targetUserId } = req.params;
    if (!targetUserId) {
      return next();
    }

    // Verificar se o usuário atual bloqueou o alvo
    const isBlocked = req.user.isBlocked(targetUserId);
    if (isBlocked) {
      return res.status(403).json({
        success: false,
        message: 'Você bloqueou este usuário'
      });
    }

    // Verificar se o usuário alvo bloqueou o atual
    const targetUser = await User.findById(targetUserId);
    if (targetUser && targetUser.isBlocked(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Este usuário bloqueou você'
      });
    }

    next();

  } catch (error) {
    console.error('Erro ao verificar usuários bloqueados:', error);
    next();
  }
};

// Middleware para verificar configurações de privacidade
const checkPrivacySettings = async (req, res, next) => {
  try {
    if (!req.user) {
      return next();
    }

    const { targetUserId } = req.params;
    if (!targetUserId) {
      return next();
    }

    const targetUser = await User.findById(targetUserId);
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }

    // Verificar se são contatos
    const areContacts = req.user.contacts.includes(targetUserId) && 
                       targetUser.contacts.includes(req.user._id);

    // Verificar configurações de privacidade
    if (targetUser.privacy.allowMessagesFrom === 'contacts' && !areContacts) {
      return res.status(403).json({
        success: false,
        message: 'Este usuário só aceita mensagens de contatos'
      });
    }

    if (targetUser.privacy.allowMessagesFrom === 'none') {
      return res.status(403).json({
        success: false,
        message: 'Este usuário não aceita mensagens'
      });
    }

    next();

  } catch (error) {
    console.error('Erro ao verificar configurações de privacidade:', error);
    next();
  }
};

// Middleware para rate limiting por usuário
const rateLimitByUser = (maxRequests = 100, windowMs = 15 * 60 * 1000) => {
  const requests = new Map();

  return (req, res, next) => {
    if (!req.user) {
      return next();
    }

    const userId = req.user._id.toString();
    const now = Date.now();
    const windowStart = now - windowMs;

    // Limpar requisições antigas
    if (requests.has(userId)) {
      requests.set(userId, requests.get(userId).filter(time => time > windowStart));
    } else {
      requests.set(userId, []);
    }

    const userRequests = requests.get(userId);

    if (userRequests.length >= maxRequests) {
      return res.status(429).json({
        success: false,
        message: 'Muitas requisições. Tente novamente mais tarde.'
      });
    }

    userRequests.push(now);
    next();
  };
};

// Middleware para verificar se o usuário está online
const requireOnline = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Autenticação necessária'
    });
  }

  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
  if (req.user.lastSeen < fiveMinutesAgo || req.user.status === 'invisible') {
    return res.status(403).json({
      success: false,
      message: 'Você precisa estar online para esta ação'
    });
  }

  next();
};

module.exports = {
  authenticate,
  authenticateOptional,
  requireAdmin,
  requireModerator,
  requireOwnerOrAdmin,
  checkBlockedUsers,
  checkPrivacySettings,
  rateLimitByUser,
  requireOnline
}; 