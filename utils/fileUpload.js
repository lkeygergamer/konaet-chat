const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const sharp = require('sharp');
const ffmpeg = require('fluent-ffmpeg');
const { generateChecksum, encryptFile } = require('./encryption');

// Configurações de armazenamento
const createStorage = (destination) => {
  return multer.diskStorage({
    destination: (req, file, cb) => {
      // Criar diretório se não existir
      if (!fs.existsSync(destination)) {
        fs.mkdirSync(destination, { recursive: true });
      }
      cb(null, destination);
    },
    filename: (req, file, cb) => {
      // Gerar nome único para o arquivo
      const uniqueName = `${uuidv4()}-${Date.now()}${path.extname(file.originalname)}`;
      cb(null, uniqueName);
    }
  });
};

// Filtro de arquivos
const createFileFilter = (allowedTypes, maxSize) => {
  return (req, file, cb) => {
    // Verificar tipo de arquivo
    if (allowedTypes && !allowedTypes.includes(file.mimetype)) {
      return cb(new Error(`Tipo de arquivo não permitido: ${file.mimetype}`), false);
    }

    // Verificar tamanho do arquivo
    if (maxSize && file.size > maxSize) {
      return cb(new Error(`Arquivo muito grande. Tamanho máximo: ${maxSize / (1024 * 1024)}MB`), false);
    }

    cb(null, true);
  };
};

// Configuração do multer
const createUpload = (options = {}) => {
  const {
    destination = './public/uploads',
    allowedTypes = null,
    maxSize = 10 * 1024 * 1024, // 10MB padrão
    maxFiles = 1
  } = options;

  return multer({
    storage: createStorage(destination),
    fileFilter: createFileFilter(allowedTypes, maxSize),
    limits: {
      fileSize: maxSize,
      files: maxFiles
    }
  });
};

// Tipos de arquivo permitidos
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/ogg', 'video/avi'];
const ALLOWED_AUDIO_TYPES = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp3'];
const ALLOWED_DOCUMENT_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
];

// Configurações específicas por tipo
const UPLOAD_CONFIGS = {
  avatar: {
    destination: './public/uploads/avatars',
    allowedTypes: ALLOWED_IMAGE_TYPES,
    maxSize: 5 * 1024 * 1024, // 5MB
    maxFiles: 1
  },
  chat: {
    destination: './public/uploads/chat',
    allowedTypes: [...ALLOWED_IMAGE_TYPES, ...ALLOWED_VIDEO_TYPES, ...ALLOWED_AUDIO_TYPES, ...ALLOWED_DOCUMENT_TYPES],
    maxSize: 50 * 1024 * 1024, // 50MB
    maxFiles: 10
  },
  channel: {
    destination: './public/uploads/channels',
    allowedTypes: [...ALLOWED_IMAGE_TYPES, ...ALLOWED_VIDEO_TYPES, ...ALLOWED_AUDIO_TYPES, ...ALLOWED_DOCUMENT_TYPES],
    maxSize: 100 * 1024 * 1024, // 100MB
    maxFiles: 20
  },
  documents: {
    destination: './public/uploads/documents',
    allowedTypes: ALLOWED_DOCUMENT_TYPES,
    maxSize: 20 * 1024 * 1024, // 20MB
    maxFiles: 5
  }
};

// Função para processar imagem
const processImage = async (filePath, options = {}) => {
  const {
    width,
    height,
    quality = 80,
    format = 'jpeg',
    createThumbnail = true,
    thumbnailSize = 200
  } = options;

  try {
    let image = sharp(filePath);

    // Redimensionar se especificado
    if (width || height) {
      image = image.resize(width, height, {
        fit: 'inside',
        withoutEnlargement: true
      });
    }

    // Definir qualidade
    if (format === 'jpeg') {
      image = image.jpeg({ quality });
    } else if (format === 'png') {
      image = image.png({ quality });
    } else if (format === 'webp') {
      image = image.webp({ quality });
    }

    // Processar imagem principal
    const processedPath = filePath.replace(/\.[^/.]+$/, `_processed.${format}`);
    await image.toFile(processedPath);

    // Criar thumbnail se solicitado
    let thumbnailPath = null;
    if (createThumbnail) {
      const thumbnail = sharp(filePath)
        .resize(thumbnailSize, thumbnailSize, {
          fit: 'cover',
          position: 'center'
        })
        .jpeg({ quality: 70 });

      thumbnailPath = filePath.replace(/\.[^/.]+$/, `_thumb.${format}`);
      await thumbnail.toFile(thumbnailPath);
    }

    return {
      processedPath,
      thumbnailPath,
      format,
      quality
    };
  } catch (error) {
    throw new Error(`Erro no processamento de imagem: ${error.message}`);
  }
};

// Função para processar vídeo
const processVideo = async (filePath, options = {}) => {
  const {
    createThumbnail = true,
    thumbnailTime = '00:00:01',
    compress = false,
    quality = 'medium'
  } = options;

  try {
    const results = {};

    // Criar thumbnail
    if (createThumbnail) {
      const thumbnailPath = filePath.replace(/\.[^/.]+$/, '_thumb.jpg');
      
      await new Promise((resolve, reject) => {
        ffmpeg(filePath)
          .screenshots({
            timestamps: [thumbnailTime],
            filename: path.basename(thumbnailPath),
            folder: path.dirname(thumbnailPath),
            size: '320x240'
          })
          .on('end', () => {
            results.thumbnailPath = thumbnailPath;
            resolve();
          })
          .on('error', reject);
      });
    }

    // Comprimir vídeo se solicitado
    if (compress) {
      const compressedPath = filePath.replace(/\.[^/.]+$/, '_compressed.mp4');
      
      await new Promise((resolve, reject) => {
        let command = ffmpeg(filePath);
        
        if (quality === 'low') {
          command = command.videoCodec('libx264').audioCodec('aac').outputOptions(['-crf 28']);
        } else if (quality === 'medium') {
          command = command.videoCodec('libx264').audioCodec('aac').outputOptions(['-crf 23']);
        } else {
          command = command.videoCodec('libx264').audioCodec('aac').outputOptions(['-crf 18']);
        }

        command
          .output(compressedPath)
          .on('end', () => {
            results.compressedPath = compressedPath;
            resolve();
          })
          .on('error', reject)
          .run();
      });
    }

    return results;
  } catch (error) {
    throw new Error(`Erro no processamento de vídeo: ${error.message}`);
  }
};

// Função para processar áudio
const processAudio = async (filePath, options = {}) => {
  const {
    compress = false,
    quality = 'medium',
    format = 'mp3'
  } = options;

  try {
    const results = {};

    if (compress) {
      const compressedPath = filePath.replace(/\.[^/.]+$/, `_compressed.${format}`);
      
      await new Promise((resolve, reject) => {
        let command = ffmpeg(filePath);
        
        if (format === 'mp3') {
          if (quality === 'low') {
            command = command.audioCodec('libmp3lame').audioBitrate(64);
          } else if (quality === 'medium') {
            command = command.audioCodec('libmp3lame').audioBitrate(128);
          } else {
            command = command.audioCodec('libmp3lame').audioBitrate(192);
          }
        }

        command
          .output(compressedPath)
          .on('end', () => {
            results.compressedPath = compressedPath;
            resolve();
          })
          .on('error', reject)
          .run();
      });
    }

    return results;
  } catch (error) {
    throw new Error(`Erro no processamento de áudio: ${error.message}`);
  }
};

// Função para obter metadados do arquivo
const getFileMetadata = async (filePath) => {
  try {
    const stats = fs.statSync(filePath);
    const ext = path.extname(filePath).toLowerCase();
    const metadata = {
      size: stats.size,
      created: stats.birthtime,
      modified: stats.mtime,
      extension: ext
    };

    // Metadados específicos por tipo
    if (['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext)) {
      const image = sharp(filePath);
      const imageMetadata = await image.metadata();
      metadata.width = imageMetadata.width;
      metadata.height = imageMetadata.height;
      metadata.format = imageMetadata.format;
    } else if (['.mp4', '.webm', '.ogg', '.avi'].includes(ext)) {
      // Usar ffprobe para metadados de vídeo
      await new Promise((resolve, reject) => {
        ffmpeg.ffprobe(filePath, (err, metadata) => {
          if (err) {
            reject(err);
          } else {
            const videoStream = metadata.streams.find(s => s.codec_type === 'video');
            const audioStream = metadata.streams.find(s => s.codec_type === 'audio');
            
            if (videoStream) {
              metadata.width = videoStream.width;
              metadata.height = videoStream.height;
              metadata.duration = metadata.format.duration;
              metadata.videoCodec = videoStream.codec_name;
            }
            
            if (audioStream) {
              metadata.audioCodec = audioStream.codec_name;
            }
            
            resolve();
          }
        });
      });
    }

    return metadata;
  } catch (error) {
    throw new Error(`Erro ao obter metadados: ${error.message}`);
  }
};

// Função para criptografar arquivo
const encryptUploadedFile = async (filePath, key) => {
  try {
    const fileBuffer = fs.readFileSync(filePath);
    const encrypted = encryptFile(fileBuffer, key);
    
    const encryptedPath = filePath + '.encrypted';
    fs.writeFileSync(encryptedPath, encrypted.encrypted);
    
    return {
      encryptedPath,
      iv: encrypted.iv,
      tag: encrypted.tag
    };
  } catch (error) {
    throw new Error(`Erro na criptografia do arquivo: ${error.message}`);
  }
};

// Função para verificar integridade do arquivo
const verifyFileIntegrity = (filePath, expectedChecksum) => {
  try {
    const fileBuffer = fs.readFileSync(filePath);
    const actualChecksum = generateChecksum(fileBuffer);
    return actualChecksum === expectedChecksum;
  } catch (error) {
    throw new Error(`Erro na verificação de integridade: ${error.message}`);
  }
};

// Função para limpar arquivos temporários
const cleanupTempFiles = (filePaths) => {
  filePaths.forEach(filePath => {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (error) {
      console.error(`Erro ao deletar arquivo temporário ${filePath}:`, error);
    }
  });
};

// Função para mover arquivo
const moveFile = (sourcePath, destinationPath) => {
  try {
    // Criar diretório de destino se não existir
    const destDir = path.dirname(destinationPath);
    if (!fs.existsSync(destDir)) {
      fs.mkdirSync(destDir, { recursive: true });
    }

    fs.renameSync(sourcePath, destinationPath);
    return destinationPath;
  } catch (error) {
    throw new Error(`Erro ao mover arquivo: ${error.message}`);
  }
};

// Função para copiar arquivo
const copyFile = (sourcePath, destinationPath) => {
  try {
    // Criar diretório de destino se não existir
    const destDir = path.dirname(destinationPath);
    if (!fs.existsSync(destDir)) {
      fs.mkdirSync(destDir, { recursive: true });
    }

    fs.copyFileSync(sourcePath, destinationPath);
    return destinationPath;
  } catch (error) {
    throw new Error(`Erro ao copiar arquivo: ${error.message}`);
  }
};

// Função para obter URL pública do arquivo
const getPublicUrl = (filePath, baseUrl = 'http://localhost:3000') => {
  const relativePath = filePath.replace('./public', '');
  return `${baseUrl}${relativePath}`;
};

// Função para formatar tamanho do arquivo
const formatFileSize = (bytes) => {
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  if (bytes === 0) return '0 Bytes';
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
};

// Função para obter tipo MIME baseado na extensão
const getMimeType = (filename) => {
  const ext = path.extname(filename).toLowerCase();
  const mimeTypes = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.ogg': 'video/ogg',
    '.avi': 'video/avi',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.pdf': 'application/pdf',
    '.doc': 'application/msword',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    '.txt': 'text/plain'
  };
  return mimeTypes[ext] || 'application/octet-stream';
};

// Middlewares de upload pré-configurados
const uploadMiddlewares = {
  avatar: createUpload(UPLOAD_CONFIGS.avatar).single('avatar'),
  chat: createUpload(UPLOAD_CONFIGS.chat).array('files', 10),
  channel: createUpload(UPLOAD_CONFIGS.channel).array('files', 20),
  documents: createUpload(UPLOAD_CONFIGS.documents).array('documents', 5)
};

module.exports = {
  // Configurações
  UPLOAD_CONFIGS,
  ALLOWED_IMAGE_TYPES,
  ALLOWED_VIDEO_TYPES,
  ALLOWED_AUDIO_TYPES,
  ALLOWED_DOCUMENT_TYPES,
  
  // Funções de criação
  createStorage,
  createFileFilter,
  createUpload,
  
  // Funções de processamento
  processImage,
  processVideo,
  processAudio,
  
  // Funções de metadados
  getFileMetadata,
  
  // Funções de segurança
  encryptUploadedFile,
  verifyFileIntegrity,
  
  // Funções de manipulação
  cleanupTempFiles,
  moveFile,
  copyFile,
  
  // Funções utilitárias
  getPublicUrl,
  formatFileSize,
  getMimeType,
  
  // Middlewares pré-configurados
  uploadMiddlewares
}; 