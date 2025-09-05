const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Sistema de autenticação simples em memória
const users = [];
const JWT_SECRET = process.env.JWT_SECRET || 'sua_chave_secreta_muito_segura_aqui_123456789';

// Middlewares de segurança e performance
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://cdnjs.cloudflare.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "https://cdnjs.cloudflare.com"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "ws:", "wss:"]
    }
  }
}));
app.use(compression());
app.use(morgan('combined'));

// Configuração de CORS
app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? false : true,
  credentials: true
}));

// Configuração de sessão
app.use(session({
  secret: process.env.SESSION_SECRET || 'fallback_secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 1 dia
  }
}));

// Middlewares de parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(bodyParser.json({ limit: '50mb' }));

// Configuração de views
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Servir arquivos estáticos
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// Middleware para verificar autenticação
app.use((req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '') || req.session.token;
  
  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = users.find(u => u._id === decoded.userId);
      if (user) {
        req.user = user;
        req.session.user = user;
      }
    } catch (error) {
      // Token inválido, continuar sem usuário
    }
  }
  
  next();
});

// Rotas de autenticação simplificadas
app.post('/auth/register', async (req, res) => {
  try {
    const { username, email, password, firstName, lastName } = req.body;
    
    // Validações básicas
    if (!username || !email || !password || !firstName || !lastName) {
      return res.status(400).json({
        success: false,
        message: 'Todos os campos são obrigatórios'
      });
    }
    
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'A senha deve ter pelo menos 6 caracteres'
      });
    }
    
    // Verificar se usuário já existe
    const existingUser = users.find(u => u.username === username || u.email === email);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Usuário ou email já existe'
      });
    }
    
    // Criar novo usuário
    const hashedPassword = await bcrypt.hash(password, 12);
    const newUser = {
      _id: Date.now().toString(),
      username,
      email,
      password: hashedPassword,
      firstName,
      lastName,
      avatar: '/images/default-avatar.png',
      isVerified: true,
      isActive: true,
      status: 'online',
      lastSeen: new Date(),
      createdAt: new Date()
    };
    
    users.push(newUser);
    
    // Gerar token
    const token = jwt.sign({ userId: newUser._id }, JWT_SECRET, { expiresIn: '7d' });
    
    res.status(201).json({
      success: true,
      message: 'Usuário registrado com sucesso',
      data: {
        user: {
          _id: newUser._id,
          username: newUser.username,
          email: newUser.email,
          firstName: newUser.firstName,
          lastName: newUser.lastName,
          avatar: newUser.avatar,
          isVerified: newUser.isVerified
        },
        token
      }
    });
    
  } catch (error) {
    console.error('Erro no registro:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

app.post('/auth/login', async (req, res) => {
  try {
    const { identifier, password } = req.body;
    
    console.log('Tentativa de login:', { identifier, password: '***' });
    
    // Validações básicas
    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email/usuário e senha são obrigatórios'
      });
    }
    
    // Buscar usuário
    const user = users.find(u => u.username === identifier || u.email === identifier);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Credenciais inválidas'
      });
    }
    
    // Verificar senha
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Credenciais inválidas'
      });
    }
    
    // Atualizar último acesso
    user.lastSeen = new Date();
    user.status = 'online';
    
    // Gerar token
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    
    // Definir cookie de sessão
    req.session.token = token;
    req.session.user = {
      _id: user._id,
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      avatar: user.avatar,
      isVerified: user.isVerified,
      status: user.status,
      lastSeen: user.lastSeen
    };
    
    res.json({
      success: true,
      message: 'Login realizado com sucesso',
      data: {
        user: {
          _id: user._id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          avatar: user.avatar,
          isVerified: user.isVerified,
          status: user.status,
          lastSeen: user.lastSeen
        },
        token
      }
    });
    
  } catch (error) {
    console.error('Erro no login:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// Rota de logout
app.post('/auth/logout', (req, res) => {
  try {
    // Limpar a sessão
    req.session.destroy((err) => {
      if (err) {
        console.error('Erro ao destruir sessão:', err);
        return res.status(500).json({
          success: false,
          message: 'Erro ao fazer logout'
        });
      }
      
      res.json({
        success: true,
        message: 'Logout realizado com sucesso'
      });
    });
  } catch (error) {
    console.error('Erro no logout:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// Rota principal
app.get('/', (req, res) => {
  res.render('pages/index', {
    title: 'Mensageria - Chat em Tempo Real',
    user: req.user || req.session.user || null,
    bodyClass: 'home-page'
  });
});

// Rota de login
app.get('/auth/login', (req, res) => {
  res.render('pages/login', {
    title: 'Login - Mensageria',
    user: null,
    bodyClass: 'auth-page'
  });
});

// Rota de registro
app.get('/auth/register', (req, res) => {
  res.render('pages/register', {
    title: 'Registro - Mensageria',
    user: null,
    bodyClass: 'auth-page'
  });
});

// Rota de configurações
app.get('/settings', (req, res) => {
  // Verificar se o usuário está autenticado
  if (!req.user && !req.session.user) {
    return res.redirect('/auth/login');
  }
  
  res.render('pages/settings', {
    title: 'Configurações - Mensageria',
    user: req.user || req.session.user,
    bodyClass: 'settings-page'
  });
});

// Rota para página offline
app.get('/offline', (req, res) => {
  res.render('errors/offline', { 
    title: 'Offline',
    bodyClass: 'offline-page'
  });
});

// Tratamento de rotas não encontradas
app.use('*', (req, res) => {
  res.status(404).render('errors/404', { 
    title: 'Página não encontrada',
    user: req.user || req.session.user || null,
    bodyClass: 'error-page'
  });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📱 Acesse: http://localhost:${PORT}`);
  console.log(`🔧 Ambiente: ${process.env.NODE_ENV || 'development'}`);
  console.log(`💾 Modo: Autenticação em memória (sem MongoDB)`);
  console.log(`🔐 Sistema de autenticação funcionando!`);
});

// Tratamento de erros não capturados
process.on('unhandledRejection', (err) => {
  console.error('Erro não tratado:', err);
  server.close(() => {
    process.exit(1);
  });
});

process.on('uncaughtException', (err) => {
  console.error('Exceção não capturada:', err);
  server.close(() => {
    process.exit(1);
  });
});

module.exports = { app, server, io }; 