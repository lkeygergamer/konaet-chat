const mongoose = require('mongoose');

const channelSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nome do canal é obrigatório'],
    trim: true,
    maxlength: [100, 'Nome do canal deve ter no máximo 100 caracteres'],
    unique: true
  },
  description: {
    type: String,
    maxlength: [500, 'Descrição deve ter no máximo 500 caracteres'],
    default: ''
  },
  avatar: {
    type: String,
    default: '/img/default-channel-avatar.png'
  },
  // Configurações de privacidade
  isPrivate: {
    type: Boolean,
    default: false
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  // Configurações de acesso
  accessLevel: {
    type: String,
    enum: ['public', 'private', 'restricted'],
    default: 'public'
  },
  // Membros do canal
  members: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    role: {
      type: String,
      enum: ['member', 'moderator', 'admin', 'owner'],
      default: 'member'
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    isActive: {
      type: Boolean,
      default: true
    },
    permissions: {
      canPost: {
        type: Boolean,
        default: true
      },
      canModerate: {
        type: Boolean,
        default: false
      },
      canInvite: {
        type: Boolean,
        default: false
      },
      canDelete: {
        type: Boolean,
        default: false
      }
    }
  }],
  // Administradores do canal
  admins: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  moderators: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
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
  // Configurações de moderação
  moderation: {
    enabled: {
      type: Boolean,
      default: false
    },
    autoModeration: {
      type: Boolean,
      default: false
    },
    requireApproval: {
      type: Boolean,
      default: false
    },
    bannedWords: [String],
    maxMessageLength: {
      type: Number,
      default: 1000
    }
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
    },
    digest: {
      type: String,
      enum: ['none', 'daily', 'weekly'],
      default: 'none'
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
  // Configurações de categoria
  category: {
    type: String,
    default: 'general'
  },
  tags: [String],
  // Configurações de estatísticas
  stats: {
    messageCount: {
      type: Number,
      default: 0
    },
    memberCount: {
      type: Number,
      default: 0
    },
    viewCount: {
      type: Number,
      default: 0
    }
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
  // Configurações de arquivo
  maxFileSize: {
    type: Number,
    default: 10 * 1024 * 1024 // 10MB
  },
  allowedFileTypes: [String],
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
  },
  // Configurações de rastreamento
  tracking: {
    enabled: {
      type: Boolean,
      default: false
    },
    trackViews: {
      type: Boolean,
      default: false
    },
    trackEngagement: {
      type: Boolean,
      default: false
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Índices para melhor performance
channelSchema.index({ name: 1 });
channelSchema.index({ 'members.user': 1 });
channelSchema.index({ lastMessageAt: -1 });
channelSchema.index({ inviteCode: 1 });
channelSchema.index({ category: 1 });
channelSchema.index({ tags: 1 });
channelSchema.index({ accessLevel: 1 });

// Virtual para número de membros
channelSchema.virtual('memberCount').get(function() {
  return this.members.filter(m => m.isActive).length;
});

// Virtual para verificar se é público
channelSchema.virtual('isPublic').get(function() {
  return this.accessLevel === 'public';
});

// Virtual para obter membros ativos
channelSchema.virtual('activeMembers').get(function() {
  return this.members.filter(m => m.isActive);
});

// Middleware para gerar código de convite
channelSchema.pre('save', function(next) {
  if (this.isNew && !this.inviteCode) {
    this.inviteCode = generateInviteCode();
    this.inviteExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 dias
  }
  next();
});

// Função para gerar código de convite
function generateInviteCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

// Método para adicionar membro
channelSchema.methods.addMember = function(userId, role = 'member') {
  const existingMember = this.members.find(m => m.user.equals(userId));
  
  if (!existingMember) {
    this.members.push({
      user: userId,
      role,
      joinedAt: new Date(),
      isActive: true,
      permissions: getDefaultPermissions(role)
    });
    
    // Atualizar contadores
    this.stats.memberCount = this.members.filter(m => m.isActive).length;
  } else if (!existingMember.isActive) {
    existingMember.isActive = true;
    existingMember.joinedAt = new Date();
    this.stats.memberCount = this.members.filter(m => m.isActive).length;
  }
  
  return this.save();
};

// Método para remover membro
channelSchema.methods.removeMember = function(userId) {
  const member = this.members.find(m => m.user.equals(userId));
  
  if (member) {
    member.isActive = false;
    this.stats.memberCount = this.members.filter(m => m.isActive).length;
  }
  
  // Remover de admins e moderators
  this.admins = this.admins.filter(id => !id.equals(userId));
  this.moderators = this.moderators.filter(id => !id.equals(userId));
  
  return this.save();
};

// Método para promover a admin
channelSchema.methods.promoteToAdmin = function(userId) {
  const member = this.members.find(m => m.user.equals(userId));
  
  if (member) {
    member.role = 'admin';
    member.permissions = getDefaultPermissions('admin');
    if (!this.admins.includes(userId)) {
      this.admins.push(userId);
    }
  }
  
  return this.save();
};

// Método para promover a moderador
channelSchema.methods.promoteToModerator = function(userId) {
  const member = this.members.find(m => m.user.equals(userId));
  
  if (member) {
    member.role = 'moderator';
    member.permissions = getDefaultPermissions('moderator');
    if (!this.moderators.includes(userId)) {
      this.moderators.push(userId);
    }
  }
  
  return this.save();
};

// Método para fixar mensagem
channelSchema.methods.pinMessage = function(messageId) {
  if (!this.pinnedMessages.includes(messageId)) {
    this.pinnedMessages.push(messageId);
  }
  return this.save();
};

// Método para desfixar mensagem
channelSchema.methods.unpinMessage = function(messageId) {
  this.pinnedMessages = this.pinnedMessages.filter(id => !id.equals(messageId));
  return this.save();
};

// Método para gerar novo código de convite
channelSchema.methods.generateNewInviteCode = function() {
  this.inviteCode = generateInviteCode();
  this.inviteExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  return this.save();
};

// Método para verificar se convite é válido
channelSchema.methods.isInviteValid = function() {
  if (!this.inviteCode || !this.inviteExpiresAt) return false;
  return new Date() < this.inviteExpiresAt;
};

// Método para verificar permissões
channelSchema.methods.hasPermission = function(userId, permission) {
  const member = this.members.find(m => m.user.equals(userId) && m.isActive);
  if (!member) return false;
  
  if (member.role === 'owner') return true;
  if (member.role === 'admin') return true;
  
  return member.permissions[permission] || false;
};

// Função para obter permissões padrão
function getDefaultPermissions(role) {
  switch (role) {
    case 'owner':
      return {
        canPost: true,
        canModerate: true,
        canInvite: true,
        canDelete: true
      };
    case 'admin':
      return {
        canPost: true,
        canModerate: true,
        canInvite: true,
        canDelete: true
      };
    case 'moderator':
      return {
        canPost: true,
        canModerate: true,
        canInvite: false,
        canDelete: false
      };
    default:
      return {
        canPost: true,
        canModerate: false,
        canInvite: false,
        canDelete: false
      };
  }
}

// Método estático para buscar canais de um usuário
channelSchema.statics.findByUser = function(userId) {
  return this.find({
    'members.user': userId,
    'members.isActive': true
  })
    .populate('members.user', 'username avatar firstName lastName')
    .populate('lastMessage')
    .populate('admins', 'username avatar')
    .populate('moderators', 'username avatar')
    .populate('owner', 'username avatar')
    .sort({ lastMessageAt: -1 });
};

// Método estático para buscar canais públicos
channelSchema.statics.findPublic = function(options = {}) {
  const { limit = 20, skip = 0, category } = options;
  
  let query = { accessLevel: 'public' };
  if (category) {
    query.category = category;
  }
  
  return this.find(query)
    .populate('owner', 'username avatar')
    .sort({ 'stats.memberCount': -1 })
    .limit(limit)
    .skip(skip);
};

// Método estático para buscar por código de convite
channelSchema.statics.findByInviteCode = function(inviteCode) {
  return this.findOne({
    inviteCode,
    inviteExpiresAt: { $gt: new Date() }
  })
    .populate('members.user', 'username avatar firstName lastName')
    .populate('admins', 'username avatar')
    .populate('owner', 'username avatar');
};

// Método estático para buscar por categoria
channelSchema.statics.findByCategory = function(category, options = {}) {
  const { limit = 20, skip = 0 } = options;
  
  return this.find({ category, accessLevel: 'public' })
    .populate('owner', 'username avatar')
    .sort({ 'stats.memberCount': -1 })
    .limit(limit)
    .skip(skip);
};

module.exports = mongoose.model('Channel', channelSchema); 