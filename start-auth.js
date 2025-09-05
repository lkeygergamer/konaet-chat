const express = require('express');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const session = require('express-session');

const app = express();
const PORT = 3000;

// Sistema de autenticação em memória
const users = [];
const JWT_SECRET = 'sua_chave_secreta_muito_segura_aqui_123456789';

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Configuração de sessão
app.use(session({
  secret: 'fallback_secret',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 }
}));

// Configuração de views
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware de autenticação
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
      // Token inválido
    }
  }
  next();
});

// Rotas de autenticação
app.post('/auth/register', async (req, res) => {
  try {
    const { username, email, password, firstName, lastName } = req.body;
    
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
    
    const existingUser = users.find(u => u.username === username || u.email === email);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Usuário ou email já existe'
      });
    }
    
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
    
    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email/usuário e senha são obrigatórios'
      });
    }
    
    const user = users.find(u => u.username === identifier || u.email === identifier);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Credenciais inválidas'
      });
    }
    
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Credenciais inválidas'
      });
    }
    
    user.lastSeen = new Date();
    user.status = 'online';
    
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    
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

app.post('/auth/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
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
});

// Rotas de páginas
app.get('/', (req, res) => {
  res.render('pages/index', {
    title: 'Mensageria - Chat em Tempo Real',
    user: req.user || req.session.user || null,
    bodyClass: 'home-page'
  });
});

app.get('/auth/login', (req, res) => {
  res.render('pages/login', {
    title: 'Login - Mensageria',
    user: null,
    bodyClass: 'auth-page'
  });
});

app.get('/auth/register', (req, res) => {
  res.render('pages/register', {
    title: 'Registro - Mensageria',
    user: null,
    bodyClass: 'auth-page'
  });
});

app.get('/settings', (req, res) => {
  if (!req.user && !req.session.user) {
    return res.redirect('/auth/login');
  }
  
  res.render('pages/settings', {
    title: 'Configurações - Mensageria',
    user: req.user || req.session.user,
    bodyClass: 'settings-page'
  });
});

// Rota 404
app.use('*', (req, res) => {
  res.status(404).render('errors/404', { 
    title: 'Página não encontrada',
    user: req.user || req.session.user || null,
    bodyClass: 'error-page'
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor de autenticação rodando na porta ${PORT}`);
  console.log(`📱 Acesse: http://localhost:${PORT}`);
  console.log(`🔐 Login: http://localhost:${PORT}/auth/login`);
  console.log(`📝 Registro: http://localhost:${PORT}/auth/register`);
  console.log(`💾 Modo: Autenticação em memória`);
}); 