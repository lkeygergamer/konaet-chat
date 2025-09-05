const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
  filename: {
    type: String,
    required: [true, 'Nome do arquivo é obrigatório'],
    trim: true
  },
  originalName: {
    type: String,
    required: [true, 'Nome original é obrigatório']
  },
  path: {
    type: String,
    required: [true, 'Caminho do arquivo é obrigatório']
  },
  url: {
    type: String,
    required: [true, 'URL do arquivo é obrigatória']
  },
  mimeType: {
    type: String,
    required: [true, 'Tipo MIME é obrigatório']
  },
  size: {
    type: Number,
    required: [true, 'Tamanho do arquivo é obrigatório']
  },
  type: {
    type: String,
    enum: ['image', 'video', 'audio', 'document', 'archive', 'other'],
    required: true
  },
  // Metadados específicos por tipo
  metadata: {
    // Para imagens
    width: Number,
    height: Number,
    // Para vídeos e áudios
    duration: Number,
    bitrate: Number,
    // Para documentos
    pages: Number,
    // Para todos
    encoding: String,
    compression: String
  },
  // Thumbnail para imagens e vídeos
  thumbnail: {
    path: String,
    url: String,
    width: Number,
    height: Number
  },
  // Configurações de privacidade
  isPublic: {
    type: Boolean,
    default: false
  },
  isEncrypted: {
    type: Boolean,
    default: false
  },
  // Permissões de acesso
  accessControl: {
    type: String,
    enum: ['public', 'private', 'shared'],
    default: 'private'
  },
  // Usuários que podem acessar
  allowedUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  // Usuário que fez upload
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Contexto do arquivo
  context: {
    type: String,
    enum: ['message', 'profile', 'channel', 'chat', 'standalone'],
    default: 'standalone'
  },
  // Referências para mensagens
  messages: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  }],
  // Referências para chats/canais
  chat: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Chat'
  },
  channel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Channel'
  },
  // Configurações de expiração
  expiresAt: {
    type: Date
  },
  // Configurações de download
  downloadCount: {
    type: Number,
    default: 0
  },
  lastDownloaded: {
    type: Date
  },
  // Configurações de segurança
  virusScanned: {
    type: Boolean,
    default: false
  },
  virusScanResult: {
    type: String,
    enum: ['clean', 'infected', 'error'],
    default: 'clean'
  },
  // Hash do arquivo para verificação de integridade
  hash: {
    type: String
  },
  // Configurações de backup
  backedUp: {
    type: Boolean,
    default: false
  },
  backupPath: {
    type: String
  },
  // Configurações de cache
  cached: {
    type: Boolean,
    default: false
  },
  cacheExpiresAt: {
    type: Date
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Índices para melhor performance
fileSchema.index({ uploadedBy: 1 });
fileSchema.index({ type: 1 });
fileSchema.index({ mimeType: 1 });
fileSchema.index({ createdAt: -1 });
fileSchema.index({ expiresAt: 1 });
fileSchema.index({ 'allowedUsers': 1 });
fileSchema.index({ hash: 1 });

// Virtual para verificar se o arquivo expirou
fileSchema.virtual('isExpired').get(function() {
  if (!this.expiresAt) return false;
  return new Date() > this.expiresAt;
});

// Virtual para verificar se o arquivo está em cache
fileSchema.virtual('isCached').get(function() {
  if (!this.cached || !this.cacheExpiresAt) return false;
  return new Date() < this.cacheExpiresAt;
});

// Virtual para tamanho formatado
fileSchema.virtual('formattedSize').get(function() {
  const bytes = this.size;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  if (bytes === 0) return '0 Bytes';
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
});

// Virtual para duração formatada (para vídeos/áudios)
fileSchema.virtual('formattedDuration').get(function() {
  if (!this.metadata.duration) return null;
  
  const seconds = Math.floor(this.metadata.duration);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  } else {
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }
});

// Middleware para determinar o tipo do arquivo
fileSchema.pre('save', function(next) {
  if (this.isModified('mimeType')) {
    this.type = getFileType(this.mimeType);
  }
  next();
});

// Função para determinar o tipo do arquivo
function getFileType(mimeType) {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType.startsWith('audio/')) return 'audio';
  if (mimeType.startsWith('application/pdf') || 
      mimeType.startsWith('application/msword') ||
      mimeType.startsWith('application/vnd.openxmlformats') ||
      mimeType.startsWith('text/')) return 'document';
  if (mimeType.startsWith('application/zip') ||
      mimeType.startsWith('application/x-rar') ||
      mimeType.startsWith('application/x-7z')) return 'archive';
  return 'other';
}

// Método para incrementar contador de downloads
fileSchema.methods.incrementDownload = function() {
  this.downloadCount += 1;
  this.lastDownloaded = new Date();
  return this.save();
};

// Método para adicionar usuário permitido
fileSchema.methods.addAllowedUser = function(userId) {
  if (!this.allowedUsers.includes(userId)) {
    this.allowedUsers.push(userId);
  }
  return this.save();
};

// Método para remover usuário permitido
fileSchema.methods.removeAllowedUser = function(userId) {
  this.allowedUsers = this.allowedUsers.filter(id => !id.equals(userId));
  return this.save();
};

// Método para verificar se usuário pode acessar
fileSchema.methods.canAccess = function(userId) {
  if (this.accessControl === 'public') return true;
  if (this.uploadedBy.equals(userId)) return true;
  if (this.accessControl === 'shared') {
    return this.allowedUsers.some(id => id.equals(userId));
  }
  return false;
};

// Método para marcar como verificado por vírus
fileSchema.methods.markAsScanned = function(result = 'clean') {
  this.virusScanned = true;
  this.virusScanResult = result;
  return this.save();
};

// Método para marcar como em cache
fileSchema.methods.markAsCached = function(expiresIn = 24 * 60 * 60 * 1000) { // 24 horas padrão
  this.cached = true;
  this.cacheExpiresAt = new Date(Date.now() + expiresIn);
  return this.save();
};

// Método para marcar como backup
fileSchema.methods.markAsBackedUp = function(backupPath) {
  this.backedUp = true;
  this.backupPath = backupPath;
  return this.save();
};

// Método estático para buscar arquivos de um usuário
fileSchema.statics.findByUser = function(userId, options = {}) {
  const { limit = 50, skip = 0, type } = options;
  
  let query = { uploadedBy: userId };
  if (type) {
    query.type = type;
  }
  
  return this.find(query)
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(skip)
    .populate('uploadedBy', 'username avatar');
};

// Método estático para buscar arquivos compartilhados com um usuário
fileSchema.statics.findSharedWithUser = function(userId, options = {}) {
  const { limit = 50, skip = 0 } = options;
  
  return this.find({
    $or: [
      { accessControl: 'public' },
      { allowedUsers: userId }
    ]
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(skip)
    .populate('uploadedBy', 'username avatar');
};

// Método estático para buscar arquivos por tipo
fileSchema.statics.findByType = function(type, options = {}) {
  const { limit = 50, skip = 0, publicOnly = false } = options;
  
  let query = { type };
  if (publicOnly) {
    query.accessControl = 'public';
  }
  
  return this.find(query)
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(skip)
    .populate('uploadedBy', 'username avatar');
};

// Método estático para buscar arquivos expirados
fileSchema.statics.findExpired = function() {
  return this.find({
    expiresAt: { $lt: new Date() }
  });
};

// Método estático para buscar arquivos não verificados por vírus
fileSchema.statics.findUnscanned = function() {
  return this.find({
    virusScanned: false
  });
};

module.exports = mongoose.model('File', fileSchema); 