const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Nome de usuário é obrigatório'],
    unique: true,
    trim: true,
    minlength: [3, 'Nome de usuário deve ter pelo menos 3 caracteres'],
    maxlength: [30, 'Nome de usuário deve ter no máximo 30 caracteres'],
    match: [/^[a-zA-Z0-9_]+$/, 'Nome de usuário pode conter apenas letras, números e underscore']
  },
  email: {
    type: String,
    required: [true, 'Email é obrigatório'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Email inválido']
  },
  password: {
    type: String,
    required: [true, 'Senha é obrigatória'],
    minlength: [6, 'Senha deve ter pelo menos 6 caracteres']
  },
  firstName: {
    type: String,
    required: [true, 'Nome é obrigatório'],
    trim: true,
    maxlength: [50, 'Nome deve ter no máximo 50 caracteres']
  },
  lastName: {
    type: String,
    required: [true, 'Sobrenome é obrigatório'],
    trim: true,
    maxlength: [50, 'Sobrenome deve ter no máximo 50 caracteres']
  },
  avatar: {
    type: String,
    default: '/img/default-avatar.png'
  },
  bio: {
    type: String,
    maxlength: [200, 'Bio deve ter no máximo 200 caracteres'],
    default: ''
  },
  status: {
    type: String,
    enum: ['online', 'offline', 'away', 'busy', 'invisible'],
    default: 'offline'
  },
  lastSeen: {
    type: Date,
    default: Date.now
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  role: {
    type: String,
    enum: ['user', 'moderator', 'admin'],
    default: 'user'
  },
  // Configurações de privacidade
  privacy: {
    showStatus: {
      type: Boolean,
      default: true
    },
    showLastSeen: {
      type: Boolean,
      default: true
    },
    allowMessagesFrom: {
      type: String,
      enum: ['everyone', 'contacts', 'none'],
      default: 'everyone'
    },
    allowCallsFrom: {
      type: String,
      enum: ['everyone', 'contacts', 'none'],
      default: 'contacts'
    }
  },
  // Configurações de notificação
  notifications: {
    newMessage: {
      type: Boolean,
      default: true
    },
    newCall: {
      type: Boolean,
      default: true
    },
    mentions: {
      type: Boolean,
      default: true
    },
    email: {
      type: Boolean,
      default: true
    },
    push: {
      type: Boolean,
      default: true
    }
  },
  // Relacionamentos
  contacts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  blockedUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  chats: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Chat'
  }],
  channels: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Channel'
  }],
  // Tokens de autenticação
  refreshTokens: [{
    token: String,
    expiresAt: Date,
    device: String,
    ip: String
  }],
  // Configurações de tema
  theme: {
    type: String,
    enum: ['light', 'dark', 'auto'],
    default: 'auto'
  },
  language: {
    type: String,
    default: 'pt-BR'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Índices para melhor performance
userSchema.index({ username: 1 });
userSchema.index({ email: 1 });
userSchema.index({ status: 1 });
userSchema.index({ lastSeen: -1 });

// Virtual para nome completo
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual para status online
userSchema.virtual('isOnline').get(function() {
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
  return this.lastSeen > fiveMinutesAgo && this.status !== 'invisible';
});

// Middleware para hash da senha antes de salvar
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
    this.password = await bcrypt.hash(this.password, saltRounds);
    next();
  } catch (error) {
    next(error);
  }
});

// Método para comparar senhas
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Método para atualizar último acesso
userSchema.methods.updateLastSeen = function() {
  this.lastSeen = new Date();
  return this.save();
};

// Método para adicionar contato
userSchema.methods.addContact = function(userId) {
  if (!this.contacts.includes(userId)) {
    this.contacts.push(userId);
  }
  return this.save();
};

// Método para remover contato
userSchema.methods.removeContact = function(userId) {
  this.contacts = this.contacts.filter(id => !id.equals(userId));
  return this.save();
};

// Método para bloquear usuário
userSchema.methods.blockUser = function(userId) {
  if (!this.blockedUsers.includes(userId)) {
    this.blockedUsers.push(userId);
    // Remover da lista de contatos se estiver lá
    this.contacts = this.contacts.filter(id => !id.equals(userId));
  }
  return this.save();
};

// Método para desbloquear usuário
userSchema.methods.unblockUser = function(userId) {
  this.blockedUsers = this.blockedUsers.filter(id => !id.equals(userId));
  return this.save();
};

// Método para verificar se usuário está bloqueado
userSchema.methods.isBlocked = function(userId) {
  return this.blockedUsers.some(id => id.equals(userId));
};

// Método para adicionar token de refresh
userSchema.methods.addRefreshToken = function(token, device, ip) {
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 dias
  this.refreshTokens.push({ token, expiresAt, device, ip });
  return this.save();
};

// Método para remover token de refresh
userSchema.methods.removeRefreshToken = function(token) {
  this.refreshTokens = this.refreshTokens.filter(rt => rt.token !== token);
  return this.save();
};

// Método para limpar tokens expirados
userSchema.methods.cleanExpiredTokens = function() {
  this.refreshTokens = this.refreshTokens.filter(rt => rt.expiresAt > new Date());
  return this.save();
};

// Método estático para buscar usuários online
userSchema.statics.findOnline = function() {
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
  return this.find({
    lastSeen: { $gt: fiveMinutesAgo },
    status: { $ne: 'invisible' },
    isActive: true
  }).select('username avatar status lastSeen');
};

// Método estático para buscar por username ou email
userSchema.statics.findByUsernameOrEmail = function(identifier) {
  return this.findOne({
    $or: [
      { username: identifier },
      { email: identifier }
    ]
  });
};

module.exports = mongoose.model('User', userSchema); 