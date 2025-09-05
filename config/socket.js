const jwt = require('jsonwebtoken');
const User = require('../models/User');

let io;

const setup = (io) => {
  // Middleware de autenticação
  io.use((socket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return next(new Error('Token não fornecido'));
    }
    
    try {
      // Verificar token (simplificado para demo)
      socket.userId = 'user_' + Date.now();
      socket.user = {
        username: 'Usuário',
        avatar: '/images/default-avatar.png'
      };
      next();
    } catch (error) {
      next(new Error('Token inválido'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Usuário conectado: ${socket.user.username} (${socket.userId})`);

    // Adicionar usuário à sala de usuários online
    socket.join('online_users');
    socket.broadcast.to('online_users').emit('user_online', {
      userId: socket.userId,
      username: socket.user.username,
      avatar: socket.user.avatar
    });

    // Evento: Nova mensagem do usuário
    socket.on('send_message', async (data) => {
      try {
        const { message, conversationId } = data;
        
        console.log(`📨 Mensagem recebida: "${message.substring(0, 50)}..."`);
        
        // Emitir mensagem do usuário para todos no chat
        socket.broadcast.emit('user_message', {
          id: Date.now(),
          content: message,
          sender: {
            _id: socket.userId,
            username: socket.user.username,
            avatar: socket.user.avatar
          },
          timestamp: new Date(),
          conversationId
        });

        // Simular processamento da IA
        setTimeout(() => {
          const aiResponse = generateAIResponse(message);
          
          // Emitir resposta da IA
          io.emit('ai_response', {
            id: Date.now() + 1,
            content: aiResponse,
            sender: {
              _id: 'ai_konaet',
              username: 'Konaet AI',
              avatar: '/images/ai-avatar.png'
            },
            timestamp: new Date(),
            conversationId
          });
        }, 1000 + Math.random() * 2000);

        // Confirmar recebimento da mensagem
        socket.emit('message_sent', { 
          success: true, 
          messageId: Date.now() 
        });
        
      } catch (error) {
        socket.emit('message_error', { error: error.message });
      }
    });

    // Evento: Digitando
    socket.on('typing_start', (data) => {
      socket.broadcast.emit('user_typing', {
        userId: socket.userId,
        username: socket.user.username,
        isTyping: true
      });
    });

    socket.on('typing_stop', (data) => {
      socket.broadcast.emit('user_typing', {
        userId: socket.userId,
        username: socket.user.username,
        isTyping: false
      });
    });

    // Evento: Nova conversa
    socket.on('new_conversation', (data) => {
      console.log(`🆕 Nova conversa criada por ${socket.user.username}`);
      socket.emit('conversation_created', {
        id: Date.now(),
        title: 'Nova conversa',
        createdAt: new Date()
      });
    });

    // Evento: Selecionar conversa
    socket.on('select_conversation', (data) => {
      const { conversationId } = data;
      console.log(`📂 ${socket.user.username} selecionou conversa ${conversationId}`);
      socket.join(`conversation_${conversationId}`);
    });

    // Evento: Desconexão
    socket.on('disconnect', () => {
      console.log(`🔌 Usuário desconectado: ${socket.user.username} (${socket.userId})`);
      socket.broadcast.to('online_users').emit('user_offline', {
        userId: socket.userId,
        username: socket.user.username
      });
    });
  });
};

// Função para gerar resposta da IA
function generateAIResponse(message) {
  const responses = {
    'olá': 'Olá! Como posso ajudá-lo hoje?',
    'oi': 'Oi! Estou aqui para ajudar. O que você gostaria de saber?',
    'ajuda': 'Claro! Posso ajudá-lo com:\n• Explicações sobre qualquer assunto\n• Resolução de problemas\n• Análise de código\n• Criação de conteúdo\n• E muito mais!',
    'código': 'Posso ajudá-lo com programação! Que linguagem você está usando?',
    'javascript': 'JavaScript é uma linguagem de programação incrível! Posso ajudá-lo com:\n• ES6+ features\n• React, Vue, Angular\n• Node.js\n• Express\n• E muito mais!',
    'python': 'Python é excelente! Posso ajudá-lo com:\n• Django, Flask\n• Data Science\n• Machine Learning\n• Web Scraping\n• Automação',
    'matemática': 'Adoro matemática! Posso ajudá-lo com:\n• Álgebra\n• Cálculo\n• Geometria\n• Estatística\n• Análise matemática',
    'história': 'História é fascinante! Que período ou evento você gostaria de explorar?',
    'ciência': 'A ciência é incrível! Posso falar sobre:\n• Física\n• Química\n• Biologia\n• Astronomia\n• E muito mais!'
  };

  const lowerMessage = message.toLowerCase();
  for (const [keyword, response] of Object.entries(responses)) {
    if (lowerMessage.includes(keyword)) {
      return response;
    }
  }

  return `Interessante! "${message}" é um tópico que posso explorar com você. Posso ajudá-lo com:\n\n• **Explicações detalhadas** sobre qualquer assunto\n• **Análise crítica** de conceitos\n• **Exemplos práticos** e aplicações\n• **Conexões** com outros campos do conhecimento\n• **Perspectivas históricas** e atuais\n\nO que especificamente você gostaria de saber sobre isso?`;
}

const getIO = () => {
  if (!io) {
    throw new Error('Socket.IO não foi inicializado');
  }
  return io;
};

module.exports = {
  setup,
  getIO
}; 