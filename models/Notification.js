const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: [
      'message', 'mention', 'reaction', 'friend_request', 'friend_accepted',
      'group_invite', 'channel_invite', 'call_missed', 'call_ended',
      'file_shared', 'message_reply', 'system_alert', 'security_alert',
      'backup_complete', 'maintenance', 'update_available'
    ],
    required: true
  },
  title: {
    type: String,
    required: [true, 'Título da notificação é obrigatório'],
    maxlength: [100, 'Título deve ter no máximo 100 caracteres']
  },
  message: {
    type: String,
    required: [true, 'Mensagem da notificação é obrigatória'],
    maxlength: [500, 'Mensagem deve ter no máximo 500 caracteres']
  },
  // Dados específicos da notificação
  data: {
    // Para mensagens
    messageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Message'
    },
    chatId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Chat'
    },
    channelId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Channel'
    },
    // Para usuários
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    // Para arquivos
    fileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'File'
    },
    // Para chamadas
    callId: String,
    callType: {
      type: String,
      enum: ['voice', 'video']
    },
    // Para convites
    inviteCode: String,
    // Para reações
    emoji: String,
    // Para menções
    mentionedIn: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Message'
    },
    // Para alertas de sistema
    severity: {
      type: String,
      enum: ['info', 'warning', 'error', 'success'],
      default: 'info'
    },
    // Para URLs de ação
    actionUrl: String,
    actionText: String
  },
  // Status da notificação
  read: {
    type: Boolean,
    default: false
  },
  readAt: {
    type: Date
  },
  // Configurações de entrega
  delivered: {
    type: Boolean,
    default: false
  },
  deliveredAt: {
    type: Date
  },
  // Configurações de prioridade
  priority: {
    type: String,
    enum: ['low', 'normal', 'high', 'urgent'],
    default: 'normal'
  },
  // Configurações de expiração
  expiresAt: {
    type: Date
  },
  // Configurações de agendamento
  scheduledFor: {
    type: Date
  },
  // Configurações de repetição
  repeat: {
    enabled: {
      type: Boolean,
      default: false
    },
    interval: {
      type: String,
      enum: ['hourly', 'daily', 'weekly', 'monthly'],
      default: 'daily'
    },
    maxRepeats: {
      type: Number,
      default: 0
    },
    repeatCount: {
      type: Number,
      default: 0
    }
  },
  // Configurações de agrupamento
  groupKey: {
    type: String
  },
  groupCount: {
    type: Number,
    default: 1
  },
  // Configurações de categorização
  category: {
    type: String,
    enum: ['social', 'communication', 'system', 'security', 'media'],
    default: 'communication'
  },
  // Configurações de tags
  tags: [String],
  // Configurações de localização
  location: {
    type: String,
    enum: ['in_app', 'email', 'push', 'sms', 'all'],
    default: 'in_app'
  },
  // Configurações de dispositivo
  device: {
    type: String
  },
  // Configurações de idioma
  language: {
    type: String,
    default: 'pt-BR'
  },
  // Configurações de template
  template: {
    type: String
  },
  templateData: {
    type: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Índices para melhor performance
notificationSchema.index({ recipient: 1, read: 1 });
notificationSchema.index({ recipient: 1, createdAt: -1 });
notificationSchema.index({ type: 1 });
notificationSchema.index({ priority: 1 });
notificationSchema.index({ expiresAt: 1 });
notificationSchema.index({ scheduledFor: 1 });
notificationSchema.index({ groupKey: 1 });
notificationSchema.index({ category: 1 });

// Virtual para verificar se a notificação expirou
notificationSchema.virtual('isExpired').get(function() {
  if (!this.expiresAt) return false;
  return new Date() > this.expiresAt;
});

// Virtual para verificar se a notificação está agendada
notificationSchema.virtual('isScheduled').get(function() {
  if (!this.scheduledFor) return false;
  return new Date() < this.scheduledFor;
});

// Virtual para verificar se a notificação pode ser repetida
notificationSchema.virtual('canRepeat').get(function() {
  if (!this.repeat.enabled) return false;
  if (this.repeat.maxRepeats > 0 && this.repeat.repeatCount >= this.repeat.maxRepeats) return false;
  return true;
});

// Virtual para obter ícone baseado no tipo
notificationSchema.virtual('icon').get(function() {
  const icons = {
    message: '💬',
    mention: '@',
    reaction: '👍',
    friend_request: '👥',
    friend_accepted: '✅',
    group_invite: '👥',
    channel_invite: '📢',
    call_missed: '📞',
    call_ended: '📞',
    file_shared: '📎',
    message_reply: '↩️',
    system_alert: '⚠️',
    security_alert: '🔒',
    backup_complete: '💾',
    maintenance: '🔧',
    update_available: '🔄'
  };
  return icons[this.type] || '📢';
});

// Middleware para definir prioridade baseada no tipo
notificationSchema.pre('save', function(next) {
  if (this.isNew) {
    // Definir prioridade baseada no tipo
    const priorityMap = {
      security_alert: 'urgent',
      call_missed: 'high',
      mention: 'high',
      friend_request: 'normal',
      message: 'normal',
      system_alert: 'normal',
      backup_complete: 'low',
      update_available: 'low'
    };
    
    this.priority = priorityMap[this.type] || 'normal';
    
    // Definir categoria baseada no tipo
    const categoryMap = {
      message: 'communication',
      mention: 'communication',
      reaction: 'social',
      friend_request: 'social',
      friend_accepted: 'social',
      group_invite: 'social',
      channel_invite: 'communication',
      call_missed: 'communication',
      call_ended: 'communication',
      file_shared: 'media',
      message_reply: 'communication',
      system_alert: 'system',
      security_alert: 'security',
      backup_complete: 'system',
      maintenance: 'system',
      update_available: 'system'
    };
    
    this.category = categoryMap[this.type] || 'communication';
  }
  next();
});

// Método para marcar como lida
notificationSchema.methods.markAsRead = function() {
  if (!this.read) {
    this.read = true;
    this.readAt = new Date();
  }
  return this.save();
};

// Método para marcar como entregue
notificationSchema.methods.markAsDelivered = function() {
  if (!this.delivered) {
    this.delivered = true;
    this.deliveredAt = new Date();
  }
  return this.save();
};

// Método para agrupar notificações similares
notificationSchema.methods.groupWith = function(otherNotification) {
  if (this.groupKey === otherNotification.groupKey) {
    this.groupCount += 1;
    this.message = `${this.groupCount} novas notificações`;
  }
  return this.save();
};

// Método para repetir notificação
notificationSchema.methods.repeatNotification = function() {
  if (this.canRepeat) {
    this.repeat.repeatCount += 1;
    
    // Calcular próxima data baseada no intervalo
    const now = new Date();
    let nextDate = new Date(now);
    
    switch (this.repeat.interval) {
      case 'hourly':
        nextDate.setHours(nextDate.getHours() + 1);
        break;
      case 'daily':
        nextDate.setDate(nextDate.getDate() + 1);
        break;
      case 'weekly':
        nextDate.setDate(nextDate.getDate() + 7);
        break;
      case 'monthly':
        nextDate.setMonth(nextDate.getMonth() + 1);
        break;
    }
    
    this.scheduledFor = nextDate;
  }
  return this.save();
};

// Método estático para buscar notificações não lidas
notificationSchema.statics.findUnread = function(userId, options = {}) {
  const { limit = 50, skip = 0 } = options;
  
  return this.find({
    recipient: userId,
    read: false
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(skip)
    .populate('data.senderId', 'username avatar')
    .populate('data.messageId')
    .populate('data.chatId', 'name')
    .populate('data.channelId', 'name');
};

// Método estático para buscar notificações por tipo
notificationSchema.statics.findByType = function(userId, type, options = {}) {
  const { limit = 50, skip = 0 } = options;
  
  return this.find({
    recipient: userId,
    type
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(skip)
    .populate('data.senderId', 'username avatar');
};

// Método estático para buscar notificações agendadas
notificationSchema.statics.findScheduled = function() {
  return this.find({
    scheduledFor: { $lte: new Date() },
    delivered: false
  });
};

// Método estático para buscar notificações expiradas
notificationSchema.statics.findExpired = function() {
  return this.find({
    expiresAt: { $lt: new Date() }
  });
};

// Método estático para marcar todas como lidas
notificationSchema.statics.markAllAsRead = function(userId) {
  return this.updateMany(
    { recipient: userId, read: false },
    { read: true, readAt: new Date() }
  );
};

// Método estático para deletar notificações antigas
notificationSchema.statics.deleteOld = function(days = 30) {
  const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return this.deleteMany({
    createdAt: { $lt: cutoffDate },
    read: true
  });
};

module.exports = mongoose.model('Notification', notificationSchema); 