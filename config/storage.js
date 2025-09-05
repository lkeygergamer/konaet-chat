const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

// Configuração do armazenamento
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = process.env.UPLOAD_PATH || './public/uploads';
    
    // Criar diretório se não existir
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    
    // Criar subdiretórios por tipo de arquivo
    const fileType = getFileType(file.mimetype);
    const typePath = path.join(uploadPath, fileType);
    
    if (!fs.existsSync(typePath)) {
      fs.mkdirSync(typePath, { recursive: true });
    }
    
    cb(null, typePath);
  },
  filename: (req, file, cb) => {
    // Gerar nome único para o arquivo
    const uniqueName = `${uuidv4()}-${Date.now()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

// Filtro de arquivos
const fileFilter = (req, file, cb) => {
  const allowedTypes = {
    'image': ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    'video': ['video/mp4', 'video/webm', 'video/ogg'],
    'audio': ['audio/mpeg', 'audio/wav', 'audio/ogg'],
    'document': ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain']
  };

  const maxFileSize = parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024; // 10MB padrão

  // Verificar tamanho do arquivo
  if (file.size > maxFileSize) {
    return cb(new Error(`Arquivo muito grande. Tamanho máximo: ${maxFileSize / (1024 * 1024)}MB`), false);
  }

  // Verificar tipo do arquivo
  const isValidType = Object.values(allowedTypes).flat().includes(file.mimetype);
  if (!isValidType) {
    return cb(new Error('Tipo de arquivo não permitido'), false);
  }

  cb(null, true);
};

// Configuração do multer
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024,
    files: 10 // Máximo 10 arquivos por upload
  }
});

// Função para determinar o tipo de arquivo
const getFileType = (mimetype) => {
  if (mimetype.startsWith('image/')) return 'images';
  if (mimetype.startsWith('video/')) return 'videos';
  if (mimetype.startsWith('audio/')) return 'audios';
  if (mimetype.startsWith('application/') || mimetype.startsWith('text/')) return 'documents';
  return 'others';
};

// Função para deletar arquivo
const deleteFile = (filePath) => {
  return new Promise((resolve, reject) => {
    fs.unlink(filePath, (err) => {
      if (err) {
        reject(err);
      } else {
        resolve(true);
      }
    });
  });
};

// Função para obter URL pública do arquivo
const getPublicUrl = (filePath) => {
  const relativePath = filePath.replace('./public', '');
  return `${process.env.BASE_URL || 'http://localhost:3000'}${relativePath}`;
};

// Middleware para upload de avatar
const uploadAvatar = upload.single('avatar');

// Middleware para upload de arquivos de chat
const uploadChatFiles = upload.array('files', 10);

// Middleware para upload de documentos
const uploadDocuments = upload.array('documents', 5);

module.exports = {
  upload,
  uploadAvatar,
  uploadChatFiles,
  uploadDocuments,
  deleteFile,
  getPublicUrl,
  getFileType
}; 