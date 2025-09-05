const Chat = require('../models/Chat');
const Message = require('../models/Message');
const User = require('../models/User');
const File = require('../models/File');
const { validateMessage, validateChat } = require('../middlewares/validation');
const { encryptMessage, decryptMessage } = require('../utils/encryption');
const { processFileUpload } = require('../utils/fileUpload');
// const AIService = require('../ai/services/ai-service');
// const aiService = new AIService();

class ChatController {
  // Criar novo chat
  async createChat(req, res) {
    try {
      const { name, type, participants, isPrivate, description } = req.body;
      const userId = req.user.id;

      // Validação
      const validation = validateChat(req.body);
      if (!validation.isValid) {
        return res.status(400).json({ error: validation.errors });
      }

      // Verificar se é chat privado
      if (type === 'private' && participants.length !== 1) {
        return res.status(400).json({ error: 'Chat privado deve ter exatamente 2 participantes' });
      }

      // Adicionar criador aos participantes
      const allParticipants = [...new Set([userId, ...participants])];

      // Verificar se chat privado já existe
      if (type === 'private') {
        const existingChat = await Chat.findOne({
          type: 'private',
          participants: { $all: allParticipants },
          $or: [
            { isDeleted: false },
            { isDeleted: { $exists: false } }
          ]
        });

        if (existingChat) {
          return res.status(200).json({ 
            message: 'Chat privado já existe',
            chat: existingChat 
          });
        }
      }

      // Criar chat
      const chat = new Chat({
        name: type === 'private' ? null : name,
        type,
        participants: allParticipants,
        createdBy: userId,
        isPrivate,
        description
      });

      await chat.save();

      // Popular informações dos participantes
      await chat.populate('participants', 'username email avatar status');

      res.status(201).json({
        message: 'Chat criado com sucesso',
        chat
      });
    } catch (error) {
      console.error('Erro ao criar chat:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Obter chats do usuário
  async getUserChats(req, res) {
    try {
      const userId = req.user.id;
      const { page = 1, limit = 20, type } = req.query;

      const query = {
        participants: userId,
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      };

      if (type) {
        query.type = type;
      }

      const chats = await Chat.find(query)
        .populate('participants', 'username email avatar status')
        .populate('lastMessage')
        .populate('createdBy', 'username')
        .sort({ updatedAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .exec();

      const total = await Chat.countDocuments(query);

      res.json({
        chats,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        total
      });
    } catch (error) {
      console.error('Erro ao buscar chats:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Obter chat específico
  async getChat(req, res) {
    try {
      const { chatId } = req.params;
      const userId = req.user.id;

      const chat = await Chat.findOne({
        _id: chatId,
        participants: userId,
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      })
      .populate('participants', 'username email avatar status')
      .populate('createdBy', 'username')
      .populate('admins', 'username');

      if (!chat) {
        return res.status(404).json({ error: 'Chat não encontrado' });
      }

      res.json({ chat });
    } catch (error) {
      console.error('Erro ao buscar chat:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Enviar mensagem
  async sendMessage(req, res) {
    try {
      const { chatId } = req.params;
      const { content, type = 'text', replyTo, mentions } = req.body;
      const userId = req.user.id;

      // Validação
      const validation = validateMessage(req.body);
      if (!validation.isValid) {
        return res.status(400).json({ error: validation.errors });
      }

      // Verificar se usuário é participante do chat
      const chat = await Chat.findOne({
        _id: chatId,
        participants: userId,
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      });

      if (!chat) {
        return res.status(404).json({ error: 'Chat não encontrado' });
      }

      // Processar arquivo se for upload
      let fileData = null;
      if (type === 'file' && req.file) {
        fileData = await processFileUpload(req.file, userId);
      }

      // Criptografar mensagem
      const encryptedContent = encryptMessage(content, chat.encryptionKey);

      // Criar mensagem
      const message = new Message({
        chat: chatId,
        sender: userId,
        content: encryptedContent,
        type,
        replyTo,
        mentions,
        file: fileData ? fileData._id : null,
        encryptionKey: chat.encryptionKey
      });

      await message.save();

      // Atualizar último mensagem do chat
      chat.lastMessage = message._id;
      chat.updatedAt = new Date();
      await chat.save();

      // Popular dados da mensagem
      await message.populate([
        { path: 'sender', select: 'username email avatar' },
        { path: 'replyTo', select: 'content sender' },
        { path: 'file', select: 'filename originalName size type url' }
      ]);

      // Emitir evento via Socket.IO
      req.app.get('io').to(chatId).emit('new_message', {
        message,
        chatId
      });

      res.status(201).json({
        message: 'Mensagem enviada com sucesso',
        data: message
      });
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Obter mensagens do chat
  async getChatMessages(req, res) {
    try {
      const { chatId } = req.params;
      const { page = 1, limit = 50, before } = req.query;
      const userId = req.user.id;

      // Verificar se usuário é participante do chat
      const chat = await Chat.findOne({
        _id: chatId,
        participants: userId,
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      });

      if (!chat) {
        return res.status(404).json({ error: 'Chat não encontrado' });
      }

      const query = {
        chat: chatId,
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      };

      if (before) {
        query.createdAt = { $lt: new Date(before) };
      }

      const messages = await Message.find(query)
        .populate('sender', 'username email avatar')
        .populate('replyTo', 'content sender')
        .populate('file', 'filename originalName size type url')
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .exec();

      // Descriptografar mensagens
      const decryptedMessages = messages.map(msg => {
        const decrypted = { ...msg.toObject() };
        if (msg.content) {
          decrypted.content = decryptMessage(msg.content, chat.encryptionKey);
        }
        return decrypted;
      });

      const total = await Message.countDocuments({ chat: chatId });

      res.json({
        messages: decryptedMessages.reverse(),
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        total
      });
    } catch (error) {
      console.error('Erro ao buscar mensagens:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Editar mensagem
  async editMessage(req, res) {
    try {
      const { messageId } = req.params;
      const { content } = req.body;
      const userId = req.user.id;

      const message = await Message.findById(messageId)
        .populate('chat', 'encryptionKey participants');

      if (!message) {
        return res.status(404).json({ error: 'Mensagem não encontrada' });
      }

      // Verificar se usuário é o autor da mensagem
      if (message.sender.toString() !== userId) {
        return res.status(403).json({ error: 'Não autorizado' });
      }

      // Verificar se mensagem pode ser editada (dentro do limite de tempo)
      const timeLimit = 15 * 60 * 1000; // 15 minutos
      if (Date.now() - message.createdAt.getTime() > timeLimit) {
        return res.status(400).json({ error: 'Mensagem não pode mais ser editada' });
      }

      // Criptografar novo conteúdo
      const encryptedContent = encryptMessage(content, message.chat.encryptionKey);

      message.content = encryptedContent;
      message.isEdited = true;
      message.editedAt = new Date();
      await message.save();

      // Emitir evento via Socket.IO
      req.app.get('io').to(message.chat._id.toString()).emit('message_edited', {
        messageId: message._id,
        content: decryptMessage(encryptedContent, message.chat.encryptionKey),
        editedAt: message.editedAt
      });

      res.json({
        message: 'Mensagem editada com sucesso',
        data: {
          id: message._id,
          content: decryptMessage(encryptedContent, message.chat.encryptionKey),
          editedAt: message.editedAt
        }
      });
    } catch (error) {
      console.error('Erro ao editar mensagem:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Deletar mensagem
  async deleteMessage(req, res) {
    try {
      const { messageId } = req.params;
      const userId = req.user.id;

      const message = await Message.findById(messageId)
        .populate('chat', 'participants admins');

      if (!message) {
        return res.status(404).json({ error: 'Mensagem não encontrada' });
      }

      // Verificar permissões
      const isAuthor = message.sender.toString() === userId;
      const isAdmin = message.chat.admins.some(admin => admin._id.toString() === userId);
      const isOwner = message.chat.createdBy.toString() === userId;

      if (!isAuthor && !isAdmin && !isOwner) {
        return res.status(403).json({ error: 'Não autorizado' });
      }

      // Soft delete
      message.isDeleted = true;
      message.deletedAt = new Date();
      message.deletedBy = userId;
      await message.save();

      // Emitir evento via Socket.IO
      req.app.get('io').to(message.chat._id.toString()).emit('message_deleted', {
        messageId: message._id
      });

      res.json({ message: 'Mensagem deletada com sucesso' });
    } catch (error) {
      console.error('Erro ao deletar mensagem:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Marcar mensagens como lidas
  async markAsRead(req, res) {
    try {
      const { chatId } = req.params;
      const userId = req.user.id;

      const result = await Message.updateMany(
        {
          chat: chatId,
          sender: { $ne: userId },
          readBy: { $ne: userId },
          $or: [
            { isDeleted: false },
            { isDeleted: { $exists: false } }
          ]
        },
        {
          $addToSet: { readBy: userId }
        }
      );

      // Emitir evento via Socket.IO
      req.app.get('io').to(chatId).emit('messages_read', {
        chatId,
        userId,
        count: result.modifiedCount
      });

      res.json({
        message: 'Mensagens marcadas como lidas',
        count: result.modifiedCount
      });
    } catch (error) {
      console.error('Erro ao marcar mensagens como lidas:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Sair do chat
  async leaveChat(req, res) {
    try {
      const { chatId } = req.params;
      const userId = req.user.id;

      const chat = await Chat.findById(chatId);

      if (!chat) {
        return res.status(404).json({ error: 'Chat não encontrado' });
      }

      // Verificar se usuário é participante
      if (!chat.participants.includes(userId)) {
        return res.status(400).json({ error: 'Usuário não é participante do chat' });
      }

      // Remover usuário dos participantes
      chat.participants = chat.participants.filter(p => p.toString() !== userId);
      chat.admins = chat.admins.filter(a => a.toString() !== userId);

      // Se for chat privado e não houver mais participantes, deletar
      if (chat.type === 'private' && chat.participants.length === 0) {
        chat.isDeleted = true;
        chat.deletedAt = new Date();
      }

      await chat.save();

      // Emitir evento via Socket.IO
      req.app.get('io').to(chatId).emit('user_left_chat', {
        chatId,
        userId
      });

      res.json({ message: 'Saiu do chat com sucesso' });
    } catch (error) {
      console.error('Erro ao sair do chat:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Obter chats do usuário
  async getChats(req, res) {
    try {
      const userId = req.user?.id;
      
      if (!userId) {
        return res.status(401).json({ 
          success: false, 
          message: 'Usuário não autenticado' 
        });
      }

      const { page = 1, limit = 20, type } = req.query;

      const query = {
        participants: userId,
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      };

      if (type) {
        query.type = type;
      }

      const chats = await Chat.find(query)
        .populate('participants', 'username email avatar status')
        .populate('lastMessage')
        .populate('createdBy', 'username')
        .sort({ updatedAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .exec();

      const total = await Chat.countDocuments(query);

      res.json({
        success: true,
        chats,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        total
      });
    } catch (error) {
      console.error('Erro ao buscar chats:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Erro interno do servidor' 
      });
    }
  }

  // Atualizar chat
  async updateChat(req, res) {
    try {
      const { chatId } = req.params;
      const { name, description, avatar } = req.body;
      const userId = req.user.id;

      const chat = await Chat.findOne({
        _id: chatId,
        participants: userId,
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      });

      if (!chat) {
        return res.status(404).json({ error: 'Chat não encontrado' });
      }

      // Verificar se usuário é admin ou criador
      const isAdmin = chat.admins.includes(userId);
      const isCreator = chat.createdBy.toString() === userId;

      if (!isAdmin && !isCreator) {
        return res.status(403).json({ error: 'Sem permissão para atualizar chat' });
      }

      if (name) chat.name = name;
      if (description !== undefined) chat.description = description;
      if (avatar) chat.avatar = avatar;

      await chat.save();

      res.json({
        message: 'Chat atualizado com sucesso',
        chat
      });
    } catch (error) {
      console.error('Erro ao atualizar chat:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Deletar chat
  async deleteChat(req, res) {
    try {
      const { chatId } = req.params;
      const userId = req.user.id;

      const chat = await Chat.findOne({
        _id: chatId,
        participants: userId,
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      });

      if (!chat) {
        return res.status(404).json({ error: 'Chat não encontrado' });
      }

      // Verificar se usuário é admin ou criador
      const isAdmin = chat.admins.includes(userId);
      const isCreator = chat.createdBy.toString() === userId;

      if (!isAdmin && !isCreator) {
        return res.status(403).json({ error: 'Sem permissão para deletar chat' });
      }

      // Soft delete
      chat.isDeleted = true;
      chat.deletedAt = new Date();
      await chat.save();

      res.json({ message: 'Chat deletado com sucesso' });
    } catch (error) {
      console.error('Erro ao deletar chat:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Adicionar participante
  async addParticipant(req, res) {
    try {
      const { chatId } = req.params;
      const { userId } = req.body;
      const currentUserId = req.user.id;

      const chat = await Chat.findOne({
        _id: chatId,
        participants: currentUserId,
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      });

      if (!chat) {
        return res.status(404).json({ error: 'Chat não encontrado' });
      }

      // Verificar se usuário é admin ou criador
      const isAdmin = chat.admins.includes(currentUserId);
      const isCreator = chat.createdBy.toString() === currentUserId;

      if (!isAdmin && !isCreator) {
        return res.status(403).json({ error: 'Sem permissão para adicionar participantes' });
      }

      if (chat.participants.includes(userId)) {
        return res.status(400).json({ error: 'Usuário já é participante' });
      }

      chat.participants.push(userId);
      await chat.save();

      res.json({ message: 'Participante adicionado com sucesso' });
    } catch (error) {
      console.error('Erro ao adicionar participante:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Remover participante
  async removeParticipant(req, res) {
    try {
      const { chatId, userId } = req.params;
      const currentUserId = req.user.id;

      const chat = await Chat.findOne({
        _id: chatId,
        participants: currentUserId,
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      });

      if (!chat) {
        return res.status(404).json({ error: 'Chat não encontrado' });
      }

      // Verificar se usuário é admin ou criador
      const isAdmin = chat.admins.includes(currentUserId);
      const isCreator = chat.createdBy.toString() === currentUserId;

      if (!isAdmin && !isCreator) {
        return res.status(403).json({ error: 'Sem permissão para remover participantes' });
      }

      if (!chat.participants.includes(userId)) {
        return res.status(400).json({ error: 'Usuário não é participante' });
      }

      chat.participants = chat.participants.filter(p => p.toString() !== userId);
      chat.admins = chat.admins.filter(a => a.toString() !== userId);

      await chat.save();

      res.json({ message: 'Participante removido com sucesso' });
    } catch (error) {
      console.error('Erro ao remover participante:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Promover a admin
  async promoteToAdmin(req, res) {
    try {
      const { chatId, userId } = req.params;
      const currentUserId = req.user.id;

      const chat = await Chat.findOne({
        _id: chatId,
        participants: currentUserId,
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      });

      if (!chat) {
        return res.status(404).json({ error: 'Chat não encontrado' });
      }

      // Verificar se usuário é admin ou criador
      const isAdmin = chat.admins.includes(currentUserId);
      const isCreator = chat.createdBy.toString() === currentUserId;

      if (!isAdmin && !isCreator) {
        return res.status(403).json({ error: 'Sem permissão para promover usuários' });
      }

      if (!chat.participants.includes(userId)) {
        return res.status(400).json({ error: 'Usuário não é participante' });
      }

      if (chat.admins.includes(userId)) {
        return res.status(400).json({ error: 'Usuário já é admin' });
      }

      chat.admins.push(userId);
      await chat.save();

      res.json({ message: 'Usuário promovido a admin com sucesso' });
    } catch (error) {
      console.error('Erro ao promover usuário:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Fixar mensagem
  async pinMessage(req, res) {
    try {
      const { chatId, messageId } = req.params;
      const userId = req.user.id;

      const chat = await Chat.findOne({
        _id: chatId,
        participants: userId,
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      });

      if (!chat) {
        return res.status(404).json({ error: 'Chat não encontrado' });
      }

      // Verificar se usuário é admin ou criador
      const isAdmin = chat.admins.includes(userId);
      const isCreator = chat.createdBy.toString() === userId;

      if (!isAdmin && !isCreator) {
        return res.status(403).json({ error: 'Sem permissão para fixar mensagens' });
      }

      if (chat.pinnedMessages.includes(messageId)) {
        return res.status(400).json({ error: 'Mensagem já está fixada' });
      }

      chat.pinnedMessages.push(messageId);
      await chat.save();

      res.json({ message: 'Mensagem fixada com sucesso' });
    } catch (error) {
      console.error('Erro ao fixar mensagem:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Desfixar mensagem
  async unpinMessage(req, res) {
    try {
      const { chatId, messageId } = req.params;
      const userId = req.user.id;

      const chat = await Chat.findOne({
        _id: chatId,
        participants: userId,
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      });

      if (!chat) {
        return res.status(404).json({ error: 'Chat não encontrado' });
      }

      // Verificar se usuário é admin ou criador
      const isAdmin = chat.admins.includes(userId);
      const isCreator = chat.createdBy.toString() === userId;

      if (!isAdmin && !isCreator) {
        return res.status(403).json({ error: 'Sem permissão para desfixar mensagens' });
      }

      if (!chat.pinnedMessages.includes(messageId)) {
        return res.status(400).json({ error: 'Mensagem não está fixada' });
      }

      chat.pinnedMessages = chat.pinnedMessages.filter(m => m.toString() !== messageId);
      await chat.save();

      res.json({ message: 'Mensagem desfixada com sucesso' });
    } catch (error) {
      console.error('Erro ao desfixar mensagem:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Gerar código de convite
  async generateInviteCode(req, res) {
    try {
      const { chatId } = req.params;
      const userId = req.user.id;

      const chat = await Chat.findOne({
        _id: chatId,
        participants: userId,
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      });

      if (!chat) {
        return res.status(404).json({ error: 'Chat não encontrado' });
      }

      // Verificar se usuário é admin ou criador
      const isAdmin = chat.admins.includes(userId);
      const isCreator = chat.createdBy.toString() === userId;

      if (!isAdmin && !isCreator) {
        return res.status(403).json({ error: 'Sem permissão para gerar convite' });
      }

      // Gerar código único
      const inviteCode = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      chat.inviteCode = inviteCode;
      chat.inviteExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 horas
      await chat.save();

      res.json({
        message: 'Código de convite gerado com sucesso',
        inviteCode,
        expiresAt: chat.inviteExpiresAt
      });
    } catch (error) {
      console.error('Erro ao gerar código de convite:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

  // Buscar chats
  async searchChats(req, res) {
    try {
      const { q, page = 1, limit = 20 } = req.query;
      const userId = req.user.id;

      if (!q) {
        return res.status(400).json({ error: 'Termo de busca é obrigatório' });
      }

      const searchRegex = new RegExp(q, 'i');

      const chats = await Chat.find({
        participants: userId,
        $or: [
          { name: searchRegex },
          { description: searchRegex }
        ],
        $or: [
          { isDeleted: false },
          { isDeleted: { $exists: false } }
        ]
      })
        .populate('participants', 'username email avatar status')
        .populate('lastMessage')
        .sort({ updatedAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit);

      res.json({ chats });
    } catch (error) {
      console.error('Erro ao buscar chats:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }
}

module.exports = new ChatController(); 