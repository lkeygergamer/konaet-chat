const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema({
  name: {
    type: String,
    required: function() {
      return this.type === 'group';
    },
    trim: true,
    maxlength: [100, 'Nome do chat deve ter no máximo 100 caracteres']
  },
  type: {
    type: String,
    enum: ['private', 'group'],
    required: true
  },
  // Para chats privados
  participants: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    role: {
      type: String,
      enum: ['member', 'admin', 'moderator'],
      default: 'member'
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    lastRead: {
      type: Date,
      default: Date.now
    },
    isActive: {
      type: Boolean,
      default: true
    }
  }],
  // Para chats em grupo
  admins: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  moderators: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  // Configurações do chat
  description: {
    type: String,
    maxlength: [500, 'Descrição deve ter no máximo 500 caracteres'],
    default: ''
  },
  avatar: {
    type: String,
    default: '/img/default-group-avatar.png'
  },
  // Configurações de privacidade
  isPrivate: {
    type: Boolean,
    default: false
  },
  // Configurações de mensagens
  allowMessages: {
    type: Boolean,
    default: true
  },
  allowFiles: {
    type: Boolean,
    default: true
  },
  allowVoiceMessages: {
    type: Boolean,
    default: true
  },
  // Configurações de notificação
  notifications: {
    enabled: {
      type: Boolean,
      default: true
    },
    mentionOnly: {
      type: Boolean,
      default: false
    }
  },
  // Última mensagem
  lastMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  },
  lastMessageAt: {
    type: Date
  },
  // Configurações de arquivo
  pinnedMessages: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  }],
  // Configurações de convite
  inviteCode: {
    type: String,
    unique: true,
    sparse: true
  },
  inviteExpiresAt: {
    type: Date
  },
  // Configurações de limpeza automática
  autoDeleteMessages: {
    enabled: {
      type: Boolean,
      default: false
    },
    afterDays: {
      type: Number,
      default: 30
    }
  },
  // Configurações de backup
  backupEnabled: {
    type: Boolean,
    default: false
  },
  lastBackupAt: {
    type: Date
  },
  // Configurações de criptografia
  encryption: {
    enabled: {
      type: Boolean,
      default: false
    },
    algorithm: {
      type: String,
      default: 'AES-256'
    }
  },
  // Configurações de arquivo
  maxFileSize: {
    type: Number,
    default: 10 * 1024 * 1024 // 10MB
  },
  allowedFileTypes: [String],
  // Configurações de chamadas
  allowCalls: {
    type: Boolean,
    default: true
  },
  maxCallParticipants: {
    type: Number,
    default: 10
  },
  // Configurações de busca
  searchEnabled: {
    type: Boolean,
    default: true
  },
  // Configurações de histórico
  messageHistory: {
    enabled: {
      type: Boolean,
      default: true
    },
    retentionDays: {
      type: Number,
      default: 365
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Índices para melhor performance
chatSchema.index({ type: 1 });
chatSchema.index({ 'participants.user': 1 });
chatSchema.index({ lastMessageAt: -1 });
chatSchema.index({ inviteCode: 1 });

// Virtual para número de participantes
chatSchema.virtual('participantCount').get(function() {
  return this.participants.filter(p => p.isActive).length;
});

// Virtual para verificar se é um chat privado
chatSchema.virtual('isPrivateChat').get(function() {
  return this.type === 'private';
});

// Virtual para verificar se é um grupo
chatSchema.virtual('isGroup').get(function() {
  return this.type === 'group';
});

// Virtual para obter participantes ativos
chatSchema.virtual('activeParticipants').get(function() {
  return this.participants.filter(p => p.isActive);
});

// Middleware para gerar código de convite
chatSchema.pre('save', function(next) {
  if (this.isModified('type') && this.type === 'group' && !this.inviteCode) {
    this.inviteCode = generateInviteCode();
    this.inviteExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 dias
  }
  next();
});

// Função para gerar código de convite
function generateInviteCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

// Método para adicionar participante
chatSchema.methods.addParticipant = function(userId, role = 'member') {
  const existingParticipant = this.participants.find(p => p.user.equals(userId));
  
  if (!existingParticipant) {
    this.participants.push({
      user: userId,
      role,
      joinedAt: new Date(),
      lastRead: new Date(),
      isActive: true
    });
  } else if (!existingParticipant.isActive) {
    existingParticipant.isActive = true;
    existingParticipant.joinedAt = new Date();
  }
  
  return this.save();
};

// Método para remover participante
chatSchema.methods.removeParticipant = function(userId) {
  const participant = this.participants.find(p => p.user.equals(userId));
  
  if (participant) {
    participant.isActive = false;
  }
  
  // Remover de admins e moderators
  this.admins = this.admins.filter(id => !id.equals(userId));
  this.moderators = this.moderators.filter(id => !id.equals(userId));
  
  return this.save();
};

// Método para promover a admin
chatSchema.methods.promoteToAdmin = function(userId) {
  const participant = this.participants.find(p => p.user.equals(userId));
  
  if (participant) {
    participant.role = 'admin';
    if (!this.admins.includes(userId)) {
      this.admins.push(userId);
    }
  }
  
  return this.save();
};

// Método para promover a moderador
chatSchema.methods.promoteToModerator = function(userId) {
  const participant = this.participants.find(p => p.user.equals(userId));
  
  if (participant) {
    participant.role = 'moderator';
    if (!this.moderators.includes(userId)) {
      this.moderators.push(userId);
    }
  }
  
  return this.save();
};

// Método para atualizar última leitura
chatSchema.methods.updateLastRead = function(userId) {
  const participant = this.participants.find(p => p.user.equals(userId));
  
  if (participant) {
    participant.lastRead = new Date();
  }
  
  return this.save();
};

// Método para fixar mensagem
chatSchema.methods.pinMessage = function(messageId) {
  if (!this.pinnedMessages.includes(messageId)) {
    this.pinnedMessages.push(messageId);
  }
  return this.save();
};

// Método para desfixar mensagem
chatSchema.methods.unpinMessage = function(messageId) {
  this.pinnedMessages = this.pinnedMessages.filter(id => !id.equals(messageId));
  return this.save();
};

// Método para gerar novo código de convite
chatSchema.methods.generateNewInviteCode = function() {
  this.inviteCode = generateInviteCode();
  this.inviteExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  return this.save();
};

// Método para verificar se convite é válido
chatSchema.methods.isInviteValid = function() {
  if (!this.inviteCode || !this.inviteExpiresAt) return false;
  return new Date() < this.inviteExpiresAt;
};

// Método estático para buscar chats de um usuário
chatSchema.statics.findByUser = function(userId) {
  return this.find({
    'participants.user': userId,
    'participants.isActive': true
  })
    .populate('participants.user', 'username avatar firstName lastName status lastSeen')
    .populate('lastMessage')
    .populate('admins', 'username avatar')
    .populate('moderators', 'username avatar')
    .sort({ lastMessageAt: -1 });
};

// Método estático para buscar chat privado entre dois usuários
chatSchema.statics.findPrivateChat = function(user1Id, user2Id) {
  return this.findOne({
    type: 'private',
    'participants.user': { $all: [user1Id, user2Id] },
    'participants.isActive': true
  })
    .populate('participants.user', 'username avatar firstName lastName status lastSeen')
    .populate('lastMessage');
};

// Método estático para buscar por código de convite
chatSchema.statics.findByInviteCode = function(inviteCode) {
  return this.findOne({
    inviteCode,
    inviteExpiresAt: { $gt: new Date() }
  })
    .populate('participants.user', 'username avatar firstName lastName')
    .populate('admins', 'username avatar');
};

module.exports = mongoose.model('Chat', chatSchema); 