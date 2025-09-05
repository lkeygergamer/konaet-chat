# 🛠️ Guia de Desenvolvimento - Sistema de Mensageria

## 📋 Índice

1. [Configuração do Ambiente](#configuração-do-ambiente)
2. [Estrutura do Código](#estrutura-do-código)
3. [Padrões de Desenvolvimento](#padrões-de-desenvolvimento)
4. [Testes](#testes)
5. [Debugging](#debugging)
6. [Performance](#performance)
7. [Segurança](#segurança)
8. [Deploy](#deploy)
9. [Troubleshooting](#troubleshooting)

---

## ⚙️ Configuração do Ambiente

### Pré-requisitos
- **Node.js** v16+ (recomendado v18 LTS)
- **npm** v8+ ou **yarn** v1.22+
- **Git** v2.30+
- **MongoDB** v5+ (opcional)
- **VS Code** (recomendado)

### Extensões VS Code Recomendadas
```json
{
  "recommendations": [
    "esbenp.prettier-vscode",
    "dbaeumer.vscode-eslint",
    "ms-vscode.vscode-typescript-next",
    "bradlc.vscode-tailwindcss",
    "formulahendry.auto-rename-tag",
    "christian-kohler.path-intellisense",
    "ms-vscode.vscode-json",
    "redhat.vscode-yaml"
  ]
}
```

### Configuração Inicial
```bash
# Clone o repositório
git clone <repository-url>
cd konaet-chat

# Instale as dependências
npm install

# Configure as variáveis de ambiente
cp env.example .env

# Inicie o servidor de desenvolvimento
npm run dev
```

### Scripts Disponíveis
```bash
npm start          # Inicia o servidor em produção
npm run dev        # Inicia o servidor com nodemon
npm test           # Executa os testes
npm run test:watch # Executa os testes em modo watch
npm run lint       # Executa o linter
npm run format     # Formata o código
npm run build      # Build para produção
```

---

## 🏗️ Estrutura do Código

### Organização de Arquivos

#### Controllers
```javascript
// controllers/userController.js
const User = require('../models/User');

class UserController {
  // Métodos públicos
  async getUsers(req, res) {
    try {
      // Lógica do controller
    } catch (error) {
      // Tratamento de erro
    }
  }

  // Métodos privados
  _validateUserData(data) {
    // Validação interna
  }
}

module.exports = new UserController();
```

#### Models
```javascript
// models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 30
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  // ... outros campos
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Índices
userSchema.index({ username: 1 });
userSchema.index({ email: 1 });
userSchema.index({ 'lastSeen': -1 });

// Métodos de instância
userSchema.methods.getFullName = function() {
  return `${this.firstName} ${this.lastName}`;
};

// Métodos estáticos
userSchema.statics.findByUsername = function(username) {
  return this.findOne({ username: new RegExp(username, 'i') });
};

// Middleware
userSchema.pre('save', async function(next) {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 12);
  }
  next();
});

module.exports = mongoose.model('User', userSchema);
```

#### Routes
```javascript
// routes/user.js
const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate, authorize } = require('../middlewares/auth');
const { validateUser } = require('../middlewares/validation');

// Rotas públicas
router.get('/users', userController.getUsers);
router.get('/users/:id', userController.getUser);

// Rotas protegidas
router.use(authenticate);
router.put('/users/profile', validateUser, userController.updateProfile);
router.delete('/users/:id', authorize('admin'), userController.deleteUser);

module.exports = router;
```

#### Middlewares
```javascript
// middlewares/auth.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token não fornecido'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Token inválido'
    });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Sem permissão para esta ação'
      });
    }
    next();
  };
};

module.exports = { authenticate, authorize };
```

---

## 📝 Padrões de Desenvolvimento

### Convenções de Nomenclatura

#### Arquivos e Diretórios
```bash
# Controllers
userController.js
chatController.js
messageController.js

# Models
User.js
Chat.js
Message.js

# Routes
user.js
chat.js
message.js

# Middlewares
auth.js
validation.js
errorHandler.js

# Utils
encryption.js
fileUpload.js
dateUtils.js
```

#### Variáveis e Funções
```javascript
// Variáveis
const userName = 'john_doe';
const isActive = true;
const userList = [];

// Funções
const getUserById = (id) => { /* ... */ };
const createNewUser = (userData) => { /* ... */ };
const validateUserInput = (input) => { /* ... */ };

// Classes
class UserController { /* ... */ }
class MessageService { /* ... */ }

// Constantes
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const SUPPORTED_FORMATS = ['jpg', 'png', 'pdf'];
```

#### CSS Classes (BEM)
```css
/* Block */
.chat-container { }
.user-profile { }

/* Element */
.chat-container__header { }
.user-profile__avatar { }

/* Modifier */
.chat-container--active { }
.user-profile--online { }
```

### Estrutura de Funções

#### Controllers
```javascript
async functionName(req, res) {
  try {
    // 1. Validação de entrada
    const { error } = validateInput(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }

    // 2. Lógica de negócio
    const result = await serviceFunction(req.body);

    // 3. Resposta de sucesso
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    // 4. Tratamento de erro
    console.error('Erro em functionName:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
}
```

#### Services
```javascript
class UserService {
  async createUser(userData) {
    // Validação
    this._validateUserData(userData);
    
    // Verificação de duplicação
    await this._checkDuplicateUser(userData);
    
    // Criação
    const user = await User.create(userData);
    
    // Pós-processamento
    await this._sendWelcomeEmail(user);
    
    return user;
  }

  _validateUserData(data) {
    // Validação interna
  }

  async _checkDuplicateUser(data) {
    // Verificação de duplicação
  }

  async _sendWelcomeEmail(user) {
    // Envio de email
  }
}
```

### Tratamento de Erros

#### Error Handler Global
```javascript
// middlewares/errorHandler.js
const errorHandler = (err, req, res, next) => {
  console.error('Erro:', err);

  // Erro de validação
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Dados inválidos',
      errors: Object.values(err.errors).map(e => e.message)
    });
  }

  // Erro de duplicação
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(409).json({
      success: false,
      message: `${field} já existe`
    });
  }

  // Erro JWT
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Token inválido'
    });
  }

  // Erro padrão
  res.status(500).json({
    success: false,
    message: 'Erro interno do servidor'
  });
};

module.exports = errorHandler;
```

#### Custom Errors
```javascript
// utils/errors.js
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

class ValidationError extends AppError {
  constructor(message) {
    super(message, 400);
  }
}

class NotFoundError extends AppError {
  constructor(resource) {
    super(`${resource} não encontrado`, 404);
  }
}

module.exports = { AppError, ValidationError, NotFoundError };
```

### Logging

#### Configuração do Logger
```javascript
// utils/logger.js
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'mensageria' },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}

module.exports = logger;
```

#### Uso do Logger
```javascript
const logger = require('../utils/logger');

// Log de informação
logger.info('Usuário logado', { userId: user._id, username: user.username });

// Log de erro
logger.error('Erro ao processar mensagem', { error: err.message, stack: err.stack });

// Log de warning
logger.warn('Tentativa de login falhou', { username, ip: req.ip });
```

---

## 🧪 Testes

### Configuração do Jest
```javascript
// jest.config.js
module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.js', '**/?(*.)+(spec|test).js'],
  collectCoverageFrom: [
    'controllers/**/*.js',
    'models/**/*.js',
    'utils/**/*.js',
    '!**/node_modules/**'
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  },
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js']
};
```

### Estrutura de Testes
```bash
tests/
├── unit/
│   ├── controllers/
│   ├── models/
│   └── utils/
├── integration/
│   ├── auth.test.js
│   ├── chat.test.js
│   └── user.test.js
├── e2e/
│   └── app.test.js
└── setup.js
```

### Exemplo de Teste Unitário
```javascript
// tests/unit/controllers/userController.test.js
const userController = require('../../../controllers/userController');
const User = require('../../../models/User');

// Mock do modelo
jest.mock('../../../models/User');

describe('UserController', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getUsers', () => {
    it('should return list of users', async () => {
      // Arrange
      const mockUsers = [
        { _id: '1', username: 'user1' },
        { _id: '2', username: 'user2' }
      ];
      
      User.find.mockResolvedValue(mockUsers);
      
      const req = { query: { page: 1, limit: 10 } };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      // Act
      await userController.getUsers(req, res);

      // Assert
      expect(User.find).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: { users: mockUsers }
      });
    });

    it('should handle errors', async () => {
      // Arrange
      const error = new Error('Database error');
      User.find.mockRejectedValue(error);
      
      const req = { query: {} };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      // Act
      await userController.getUsers(req, res);

      // Assert
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Erro interno do servidor'
      });
    });
  });
});
```

### Exemplo de Teste de Integração
```javascript
// tests/integration/auth.test.js
const request = require('supertest');
const app = require('../../app');
const User = require('../../models/User');

describe('Auth Endpoints', () => {
  beforeEach(async () => {
    await User.deleteMany({});
  });

  describe('POST /auth/register', () => {
    it('should register a new user', async () => {
      const userData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User'
      };

      const response = await request(app)
        .post('/auth/register')
        .send(userData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.username).toBe(userData.username);
      expect(response.body.data.token).toBeDefined();
    });

    it('should not register user with existing username', async () => {
      // Criar usuário existente
      await User.create({
        username: 'testuser',
        email: 'existing@example.com',
        password: 'password123'
      });

      const userData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      };

      const response = await request(app)
        .post('/auth/register')
        .send(userData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('já existe');
    });
  });
});
```

### Testes de Socket.IO
```javascript
// tests/integration/socket.test.js
const io = require('socket.io-client');
const { createServer } = require('http');
const { Server } = require('socket.io');

describe('Socket.IO', () => {
  let server, clientSocket;

  beforeAll((done) => {
    server = createServer();
    const ioServer = new Server(server);
    
    // Configurar handlers do socket
    ioServer.on('connection', (socket) => {
      socket.on('join_chat', (data) => {
        socket.join(data.chatId);
        socket.emit('joined_chat', { chatId: data.chatId });
      });
    });

    server.listen(() => {
      const port = server.address().port;
      clientSocket = io(`http://localhost:${port}`);
      clientSocket.on('connect', done);
    });
  });

  afterAll(() => {
    server.close();
    clientSocket.close();
  });

  it('should join chat room', (done) => {
    clientSocket.emit('join_chat', { chatId: 'room1' });
    
    clientSocket.on('joined_chat', (data) => {
      expect(data.chatId).toBe('room1');
      done();
    });
  });
});
```

---

## 🐛 Debugging

### Configuração do Debugger

#### VS Code Launch Configuration
```json
// .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug Server",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/app.js",
      "env": {
        "NODE_ENV": "development",
        "DEBUG": "*"
      },
      "console": "integratedTerminal",
      "restart": true,
      "protocol": "inspector"
    },
    {
      "name": "Debug Tests",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/node_modules/.bin/jest",
      "args": ["--runInBand", "--no-cache"],
      "console": "integratedTerminal",
      "protocol": "inspector"
    }
  ]
}
```

#### Debug com Console
```javascript
// Habilitar debug
DEBUG=* npm start

// Debug específico
DEBUG=socket.io*,express:* npm start
```

### Logs de Debug
```javascript
const debug = require('debug');

// Criar logger de debug
const debugUser = debug('app:user');
const debugChat = debug('app:chat');
const debugSocket = debug('app:socket');

// Usar nos controllers
async function createUser(req, res) {
  debugUser('Criando usuário:', req.body);
  
  try {
    const user = await User.create(req.body);
    debugUser('Usuário criado:', user._id);
    
    res.status(201).json({ success: true, data: user });
  } catch (error) {
    debugUser('Erro ao criar usuário:', error);
    res.status(500).json({ success: false, message: 'Erro interno' });
  }
}
```

### Debug de Socket.IO
```javascript
// Habilitar logs do Socket.IO
const io = require('socket.io')(server, {
  debug: true
});

// Log de eventos
io.on('connection', (socket) => {
  console.log('Cliente conectado:', socket.id);
  
  socket.onAny((eventName, ...args) => {
    console.log(`Evento ${eventName}:`, args);
  });
  
  socket.on('disconnect', () => {
    console.log('Cliente desconectado:', socket.id);
  });
});
```

### Debug de Performance
```javascript
// Middleware de performance
const performanceMiddleware = (req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.path} - ${duration}ms`);
    
    if (duration > 1000) {
      console.warn(`Requisição lenta: ${req.method} ${req.path} - ${duration}ms`);
    }
  });
  
  next();
};

app.use(performanceMiddleware);
```

---

## ⚡ Performance

### Otimizações de Banco de Dados

#### Índices
```javascript
// models/User.js
userSchema.index({ username: 1 });
userSchema.index({ email: 1 });
userSchema.index({ 'lastSeen': -1 });
userSchema.index({ status: 1, lastSeen: -1 });

// Compound indexes
userSchema.index({ username: 1, isActive: 1 });
userSchema.index({ email: 1, isVerified: 1 });
```

#### Queries Otimizadas
```javascript
// Evitar SELECT *
const users = await User.find({ isActive: true })
  .select('username firstName lastName avatar status lastSeen')
  .limit(20)
  .lean();

// Usar populate com select
const chat = await Chat.findById(chatId)
  .populate('participants', 'username avatar status')
  .populate('lastMessage', 'content sender createdAt')
  .lean();

// Paginação eficiente
const messages = await Message.find({ chatId })
  .sort({ createdAt: -1 })
  .skip((page - 1) * limit)
  .limit(limit)
  .populate('sender', 'username avatar')
  .lean();
```

### Cache
```javascript
// utils/cache.js
const NodeCache = require('node-cache');
const cache = new NodeCache({ stdTTL: 600 }); // 10 minutos

const cacheMiddleware = (duration = 600) => {
  return (req, res, next) => {
    const key = `__express__${req.originalUrl}`;
    const cachedResponse = cache.get(key);
    
    if (cachedResponse) {
      return res.json(cachedResponse);
    }
    
    res.sendResponse = res.json;
    res.json = (body) => {
      cache.set(key, body, duration);
      res.sendResponse(body);
    };
    
    next();
  };
};

module.exports = { cache, cacheMiddleware };
```

### Compressão
```javascript
const compression = require('compression');

// Comprimir todas as respostas
app.use(compression());

// Comprimir apenas respostas grandes
app.use(compression({
  threshold: 1024,
  level: 6
}));
```

### Rate Limiting
```javascript
const rateLimit = require('express-rate-limit');

// Rate limit geral
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // máximo 100 requests por IP
  message: {
    success: false,
    message: 'Muitas requisições, tente novamente mais tarde'
  }
});

// Rate limit para autenticação
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // máximo 5 tentativas de login
  message: {
    success: false,
    message: 'Muitas tentativas de login, tente novamente mais tarde'
  }
});

app.use('/api/auth', authLimiter);
app.use('/api', generalLimiter);
```

### Otimização de Imagens
```javascript
const sharp = require('sharp');

const optimizeImage = async (buffer, options = {}) => {
  const {
    width = 800,
    height = 600,
    quality = 80,
    format = 'jpeg'
  } = options;

  return sharp(buffer)
    .resize(width, height, { fit: 'inside', withoutEnlargement: true })
    .toFormat(format, { quality })
    .toBuffer();
};

// Middleware de upload
const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
}).single('image');

const processImage = async (req, res, next) => {
  if (!req.file) return next();
  
  try {
    const optimizedBuffer = await optimizeImage(req.file.buffer);
    req.file.buffer = optimizedBuffer;
    next();
  } catch (error) {
    next(error);
  }
};
```

---

## 🔒 Segurança

### Validação de Entrada
```javascript
const Joi = require('joi');

const userSchema = Joi.object({
  username: Joi.string()
    .alphanum()
    .min(3)
    .max(30)
    .required(),
  email: Joi.string()
    .email()
    .required(),
  password: Joi.string()
    .min(6)
    .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])'))
    .required()
    .messages({
      'string.pattern.base': 'Senha deve conter pelo menos uma letra maiúscula, uma minúscula e um número'
    })
});

const validateUser = (req, res, next) => {
  const { error } = userSchema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Dados inválidos',
      errors: error.details.map(detail => detail.message)
    });
  }
  
  next();
};
```

### Sanitização
```javascript
const xss = require('xss');

const sanitizeInput = (data) => {
  if (typeof data === 'string') {
    return xss(data);
  }
  
  if (typeof data === 'object') {
    const sanitized = {};
    for (const [key, value] of Object.entries(data)) {
      sanitized[key] = sanitizeInput(value);
    }
    return sanitized;
  }
  
  return data;
};

const sanitizeMiddleware = (req, res, next) => {
  req.body = sanitizeInput(req.body);
  req.query = sanitizeInput(req.query);
  req.params = sanitizeInput(req.params);
  next();
};
```

### Helmet (Headers de Segurança)
```javascript
const helmet = require('helmet');

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "ws:", "wss:"]
    }
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));
```

### CORS
```javascript
const cors = require('cors');

const corsOptions = {
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://seudominio.com'] 
    : ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));
```

### JWT Seguro
```javascript
const jwt = require('jsonwebtoken');

const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { 
      expiresIn: '7d',
      issuer: 'mensageria-app',
      audience: 'mensageria-users'
    }
  );
};

const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET, {
      issuer: 'mensageria-app',
      audience: 'mensageria-users'
    });
  } catch (error) {
    throw new Error('Token inválido');
  }
};
```

---

## 🚀 Deploy

### Docker
```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
```

```yaml
# docker-compose.yml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://mongo:27017/mensageria
    depends_on:
      - mongo
    volumes:
      - ./uploads:/app/public/uploads

  mongo:
    image: mongo:5
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

volumes:
  mongo_data:
```

### PM2
```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'mensageria',
    script: 'app.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'development'
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true,
    max_memory_restart: '1G',
    watch: false,
    ignore_watch: ['node_modules', 'logs'],
    autorestart: true,
    max_restarts: 10,
    min_uptime: '10s'
  }]
};
```

### Nginx
```nginx
# /etc/nginx/sites-available/mensageria
server {
    listen 80;
    server_name seu-dominio.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name seu-dominio.com;

    ssl_certificate /etc/letsencrypt/live/seu-dominio.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/seu-dominio.com/privkey.pem;

    # SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512;
    ssl_prefer_server_ciphers off;

    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;

    # Proxy to Node.js app
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 86400;
    }

    # Static files
    location /uploads {
        alias /app/public/uploads;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Health check
    location /health {
        access_log off;
        return 200 "healthy\n";
        add_header Content-Type text/plain;
    }
}
```

---

## 🔧 Troubleshooting

### Problemas Comuns

#### 1. Porta já em uso
```bash
# Encontrar processo
lsof -i :3000

# Matar processo
kill -9 <PID>

# Ou usar uma porta diferente
PORT=3001 npm start
```

#### 2. Problemas de memória
```bash
# Aumentar heap size
node --max-old-space-size=4096 app.js

# Monitorar uso de memória
node --inspect app.js
```

#### 3. Problemas de Socket.IO
```javascript
// Verificar conexão
socket.on('connect', () => {
  console.log('Conectado:', socket.id);
});

socket.on('connect_error', (error) => {
  console.error('Erro de conexão:', error);
});

// Reconexão automática
socket.on('disconnect', (reason) => {
  console.log('Desconectado:', reason);
  if (reason === 'io server disconnect') {
    socket.connect();
  }
});
```

#### 4. Problemas de upload
```bash
# Verificar permissões
chmod 755 public/uploads
chmod 755 public/uploads/avatars

# Verificar espaço em disco
df -h

# Verificar tamanho máximo de upload
ulimit -a
```

#### 5. Problemas de performance
```javascript
// Monitorar queries lentas
mongoose.set('debug', true);

// Verificar uso de memória
setInterval(() => {
  const used = process.memoryUsage();
  console.log({
    rss: `${Math.round(used.rss / 1024 / 1024 * 100) / 100} MB`,
    heapTotal: `${Math.round(used.heapTotal / 1024 / 1024 * 100) / 100} MB`,
    heapUsed: `${Math.round(used.heapUsed / 1024 / 1024 * 100) / 100} MB`
  });
}, 30000);
```

### Logs de Debug
```bash
# Habilitar todos os logs
DEBUG=* npm start

# Logs específicos
DEBUG=express:*,socket.io:* npm start

# Logs de erro
npm start 2>&1 | tee error.log
```

### Monitoramento
```javascript
// Health check endpoint
app.get('/health', (req, res) => {
  const health = {
    uptime: process.uptime(),
    timestamp: Date.now(),
    memory: process.memoryUsage(),
    cpu: process.cpuUsage()
  };
  
  res.json(health);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM recebido, fechando servidor...');
  server.close(() => {
    console.log('Servidor fechado');
    process.exit(0);
  });
});
```

---

*Este guia está sempre sendo atualizado. Para dúvidas ou sugestões, abra uma issue no repositório.* 