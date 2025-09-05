const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: function() {
      return this.type === 'text' || this.type === 'location';
    },
    maxlength: [5000, 'Mensagem muito longa']
  },
  type: {
    type: String,
    enum: ['text', 'image', 'video', 'audio', 'file', 'location', 'sticker', 'system'],
    default: 'text'
  },
  // Para mensagens de arquivo/mídia
  file: {
    url: String,
    filename: String,
    size: Number,
    mimeType: String,
    duration: Number, // Para áudio/vídeo
    thumbnail: String // Para vídeos
  },
  // Para mensagens de localização
  location: {
    latitude: Number,
    longitude: Number,
    address: String
  },
  // Para mensagens de resposta
  replyTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  },
  // Para mensagens editadas
  edited: {
    type: Boolean,
    default: false
  },
  editedAt: {
    type: Date
  },
  // Para mensagens deletadas
  deleted: {
    type: Boolean,
    default: false
  },
  deletedAt: {
    type: Date
  },
  // Para mensagens de sistema
  systemType: {
    type: String,
    enum: ['user_joined', 'user_left', 'user_kicked', 'user_banned', 'chat_created', 'chat_updated'],
    required: function() {
      return this.type === 'system';
    }
  },
  // Para mensagens em canais
  channel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Channel'
  },
  // Para mensagens em chats
  chat: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Chat'
  },
  // Para mensagens privadas
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  // Status da mensagem
  status: {
    type: String,
    enum: ['sent', 'delivered', 'read'],
    default: 'sent'
  },
  // Quem leu a mensagem
  readBy: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    readAt: {
      type: Date,
      default: Date.now
    }
  }],
  // Reações à mensagem
  reactions: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    emoji: {
      type: String,
      required: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  // Menções na mensagem
  mentions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  // Hashtags na mensagem
  hashtags: [String],
  // Configurações de privacidade
  isPrivate: {
    type: Boolean,
    default: false
  },
  // Para mensagens programadas
  scheduledFor: {
    type: Date
  },
  // Para mensagens que expiram
  expiresAt: {
    type: Date
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Índices para melhor performance
messageSchema.index({ sender: 1, createdAt: -1 });
messageSchema.index({ chat: 1, createdAt: -1 });
messageSchema.index({ channel: 1, createdAt: -1 });
messageSchema.index({ recipient: 1, createdAt: -1 });
messageSchema.index({ 'readBy.user': 1 });
messageSchema.index({ mentions: 1 });
messageSchema.index({ hashtags: 1 });
messageSchema.index({ scheduledFor: 1 });
messageSchema.index({ expiresAt: 1 });

// Virtual para verificar se a mensagem expirou
messageSchema.virtual('isExpired').get(function() {
  if (!this.expiresAt) return false;
  return new Date() > this.expiresAt;
});

// Virtual para verificar se a mensagem está programada
messageSchema.virtual('isScheduled').get(function() {
  if (!this.scheduledFor) return false;
  return new Date() < this.scheduledFor;
});

// Virtual para obter o contexto da mensagem (chat ou canal)
messageSchema.virtual('context').get(function() {
  return this.chat || this.channel;
});

// Middleware para processar menções
messageSchema.pre('save', function(next) {
  if (this.isModified('content') && this.type === 'text') {
    // Extrair menções (@username)
    const mentionRegex = /@(\w+)/g;
    const mentions = [];
    let match;
    
    while ((match = mentionRegex.exec(this.content)) !== null) {
      mentions.push(match[1]);
    }
    
    this.mentions = mentions;
    
    // Extrair hashtags (#tag)
    const hashtagRegex = /#(\w+)/g;
    const hashtags = [];
    
    while ((match = hashtagRegex.exec(this.content)) !== null) {
      hashtags.push(match[1]);
    }
    
    this.hashtags = hashtags;
  }
  next();
});

// Método para marcar como lida
messageSchema.methods.markAsRead = function(userId) {
  const existingRead = this.readBy.find(read => read.user.equals(userId));
  
  if (!existingRead) {
    this.readBy.push({ user: userId });
    this.status = 'read';
  }
  
  return this.save();
};

// Método para adicionar reação
messageSchema.methods.addReaction = function(userId, emoji) {
  // Remover reação existente do usuário
  this.reactions = this.reactions.filter(reaction => !reaction.user.equals(userId));
  
  // Adicionar nova reação
  this.reactions.push({ user: userId, emoji });
  
  return this.save();
};

// Método para remover reação
messageSchema.methods.removeReaction = function(userId) {
  this.reactions = this.reactions.filter(reaction => !reaction.user.equals(userId));
  return this.save();
};

// Método para editar mensagem
messageSchema.methods.edit = function(newContent) {
  this.content = newContent;
  this.edited = true;
  this.editedAt = new Date();
  return this.save();
};

// Método para deletar mensagem
messageSchema.methods.delete = function() {
  this.deleted = true;
  this.deletedAt = new Date();
  this.content = '';
  this.file = null;
  return this.save();
};

// Método estático para buscar mensagens de um chat
messageSchema.statics.findByChat = function(chatId, options = {}) {
  const { limit = 50, skip = 0, before } = options;
  
  let query = { chat: chatId, deleted: false };
  
  if (before) {
    query.createdAt = { $lt: before };
  }
  
  return this.find(query)
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(skip)
    .populate('sender', 'username avatar firstName lastName')
    .populate('replyTo')
    .populate('mentions', 'username avatar')
    .populate('readBy.user', 'username avatar');
};

// Método estático para buscar mensagens de um canal
messageSchema.statics.findByChannel = function(channelId, options = {}) {
  const { limit = 50, skip = 0, before } = options;
  
  let query = { channel: channelId, deleted: false };
  
  if (before) {
    query.createdAt = { $lt: before };
  }
  
  return this.find(query)
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(skip)
    .populate('sender', 'username avatar firstName lastName')
    .populate('replyTo')
    .populate('mentions', 'username avatar')
    .populate('readBy.user', 'username avatar');
};

// Método estático para buscar mensagens privadas
messageSchema.statics.findPrivateMessages = function(user1Id, user2Id, options = {}) {
  const { limit = 50, skip = 0, before } = options;
  
  let query = {
    $or: [
      { sender: user1Id, recipient: user2Id },
      { sender: user2Id, recipient: user1Id }
    ],
    deleted: false
  };
  
  if (before) {
    query.createdAt = { $lt: before };
  }
  
  return this.find(query)
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(skip)
    .populate('sender', 'username avatar firstName lastName')
    .populate('recipient', 'username avatar firstName lastName')
    .populate('replyTo');
};

// Método estático para buscar mensagens por hashtag
messageSchema.statics.findByHashtag = function(hashtag, options = {}) {
  const { limit = 50, skip = 0 } = options;
  
  return this.find({
    hashtags: hashtag,
    deleted: false
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(skip)
    .populate('sender', 'username avatar firstName lastName')
    .populate('chat', 'name')
    .populate('channel', 'name');
};

module.exports = mongoose.model('Message', messageSchema); 