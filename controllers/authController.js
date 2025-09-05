const User = require('../models/User');
const { generateToken, verifyToken, hashPassword, comparePassword, generateRefreshToken } = require('../config/auth');
const { validationResult } = require('express-validator');

// Registro de usuário
const register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { username, email, password, firstName, lastName } = req.body;

    // Verificar se usuário já existe
    const existingUser = await User.findByUsernameOrEmail(username);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Usuário ou email já existe'
      });
    }

    // Criar novo usuário
    const user = new User({
      username,
      email,
      password,
      firstName,
      lastName
    });

    await user.save();

    // Gerar tokens
    const token = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    // Adicionar refresh token ao usuário
    await user.addRefreshToken(refreshToken, req.headers['user-agent'] || 'unknown', req.ip);

    // Retornar resposta
    res.status(201).json({
      success: true,
      message: 'Usuário registrado com sucesso',
      data: {
        user: {
          _id: user._id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          avatar: user.avatar,
          isVerified: user.isVerified
        },
        token,
        refreshToken
      }
    });

  } catch (error) {
    console.error('Erro no registro:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Login de usuário
const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { identifier, password } = req.body;

    // Buscar usuário por username ou email
    const user = await User.findByUsernameOrEmail(identifier);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Credenciais inválidas'
      });
    }

    // Verificar se usuário está ativo
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Conta desativada'
      });
    }

    // Verificar senha
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Credenciais inválidas'
      });
    }

    // Atualizar último acesso
    await user.updateLastSeen();

    // Gerar tokens
    const token = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    // Adicionar refresh token ao usuário
    await user.addRefreshToken(refreshToken, req.headers['user-agent'] || 'unknown', req.ip);

    // Limpar tokens expirados
    await user.cleanExpiredTokens();

    // Retornar resposta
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
        token,
        refreshToken
      }
    });

  } catch (error) {
    console.error('Erro no login:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Logout
const logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    const userId = req.user._id;

    if (refreshToken) {
      // Remover refresh token específico
      await User.findByIdAndUpdate(userId, {
        $pull: { refreshTokens: { token: refreshToken } }
      });
    } else {
      // Remover todos os refresh tokens do usuário
      await User.findByIdAndUpdate(userId, {
        $set: { refreshTokens: [] }
      });
    }

    res.json({
      success: true,
      message: 'Logout realizado com sucesso'
    });

  } catch (error) {
    console.error('Erro no logout:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Renovar token
const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token é obrigatório'
      });
    }

    // Verificar refresh token
    const decoded = verifyToken(refreshToken);
    if (decoded.type !== 'refresh') {
      return res.status(401).json({
        success: false,
        message: 'Refresh token inválido'
      });
    }

    // Buscar usuário
    const user = await User.findById(decoded.userId);
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Usuário não encontrado ou inativo'
      });
    }

    // Verificar se refresh token existe no usuário
    const tokenExists = user.refreshTokens.some(rt => rt.token === refreshToken);
    if (!tokenExists) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token inválido'
      });
    }

    // Gerar novos tokens
    const newToken = generateToken(user._id);
    const newRefreshToken = generateRefreshToken(user._id);

    // Remover refresh token antigo e adicionar novo
    await user.removeRefreshToken(refreshToken);
    await user.addRefreshToken(newRefreshToken, req.headers['user-agent'] || 'unknown', req.ip);

    res.json({
      success: true,
      message: 'Token renovado com sucesso',
      data: {
        token: newToken,
        refreshToken: newRefreshToken
      }
    });

  } catch (error) {
    console.error('Erro na renovação do token:', error);
    res.status(401).json({
      success: false,
      message: 'Refresh token inválido'
    });
  }
};

// Verificar token
const verifyAuth = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password -refreshTokens');
    
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Usuário não encontrado ou inativo'
      });
    }

    res.json({
      success: true,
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
          lastSeen: user.lastSeen,
          theme: user.theme,
          language: user.language
        }
      }
    });

  } catch (error) {
    console.error('Erro na verificação de autenticação:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Esqueci minha senha
const forgotPassword = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { email } = req.body;

    // Buscar usuário
    const user = await User.findOne({ email });
    if (!user) {
      // Por segurança, não revelar se o email existe ou não
      return res.json({
        success: true,
        message: 'Se o email existir, você receberá instruções para redefinir sua senha'
      });
    }

    // Gerar token temporário
    const resetToken = generateToken(user._id, '1h');

    // TODO: Enviar email com link de redefinição
    // Por enquanto, apenas retornar o token (em produção, enviar por email)
    res.json({
      success: true,
      message: 'Token de redefinição gerado',
      data: {
        resetToken,
        expiresIn: '1h'
      }
    });

  } catch (error) {
    console.error('Erro no forgot password:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Redefinir senha
const resetPassword = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { token, newPassword } = req.body;

    // Verificar token
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Token inválido'
      });
    }

    // Atualizar senha
    user.password = newPassword;
    await user.save();

    // Remover todos os refresh tokens (forçar logout em todos os dispositivos)
    user.refreshTokens = [];
    await user.save();

    res.json({
      success: true,
      message: 'Senha redefinida com sucesso'
    });

  } catch (error) {
    console.error('Erro no reset password:', error);
    res.status(400).json({
      success: false,
      message: 'Token inválido ou expirado'
    });
  }
};

// Alterar senha
const changePassword = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { currentPassword, newPassword } = req.body;
    const userId = req.user._id;

    // Buscar usuário
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }

    // Verificar senha atual
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Senha atual incorreta'
      });
    }

    // Atualizar senha
    user.password = newPassword;
    await user.save();

    // Remover todos os refresh tokens (forçar logout em todos os dispositivos)
    user.refreshTokens = [];
    await user.save();

    res.json({
      success: true,
      message: 'Senha alterada com sucesso'
    });

  } catch (error) {
    console.error('Erro na alteração de senha:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Logout de todos os dispositivos
const logoutAllDevices = async (req, res) => {
  try {
    const userId = req.user._id;

    // Remover todos os refresh tokens
    await User.findByIdAndUpdate(userId, {
      $set: { refreshTokens: [] }
    });

    res.json({
      success: true,
      message: 'Logout realizado em todos os dispositivos'
    });

  } catch (error) {
    console.error('Erro no logout de todos os dispositivos:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Listar sessões ativas
const getActiveSessions = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId).select('refreshTokens');

    const sessions = user.refreshTokens.map(rt => ({
      device: rt.device,
      ip: rt.ip,
      expiresAt: rt.expiresAt,
      isCurrent: rt.token === req.headers.authorization?.replace('Bearer ', '')
    }));

    res.json({
      success: true,
      data: {
        sessions
      }
    });

  } catch (error) {
    console.error('Erro ao buscar sessões ativas:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Revogar sessão específica
const revokeSession = async (req, res) => {
  try {
    const { token } = req.body;
    const userId = req.user._id;

    await User.findByIdAndUpdate(userId, {
      $pull: { refreshTokens: { token } }
    });

    res.json({
      success: true,
      message: 'Sessão revogada com sucesso'
    });

  } catch (error) {
    console.error('Erro ao revogar sessão:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

module.exports = {
  register,
  login,
  logout,
  refreshToken,
  verifyAuth,
  forgotPassword,
  resetPassword,
  changePassword,
  logoutAllDevices,
  getActiveSessions,
  revokeSession
}; 