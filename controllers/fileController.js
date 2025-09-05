const File = require('../models/File');
const User = require('../models/User');
const { processFileUpload } = require('../utils/fileUpload');
const fs = require('fs').promises;
const path = require('path');

class FileController {
  // Buscar arquivos (paginação)
  async getFiles(req, res) {
    try {
      const { page = 1, limit = 20 } = req.query;
      const userId = req.user.id;
      
      const files = await File.find({ 
        $or: [
          { uploadedBy: userId },
          { isPublic: true },
          { allowedUsers: userId }
        ]
      })
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .populate('uploadedBy', 'username avatar');
      
      const total = await File.countDocuments({
        $or: [
          { uploadedBy: userId },
          { isPublic: true },
          { allowedUsers: userId }
        ]
      });

      res.json({
        files,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        total
      });
    } catch (error) {
      console.error('Erro ao buscar arquivos:', error);
      res.status(500).json({ error: 'Erro ao buscar arquivos' });
    }
  }

  // Upload de arquivo
  async uploadFile(req, res) {
    try {
      const userId = req.user.id;
      
      if (!req.file) {
        return res.status(400).json({ error: 'Nenhum arquivo enviado' });
      }

      const fileData = await processFileUpload(req.file, userId);
      
      res.status(201).json({
        message: 'Arquivo enviado com sucesso',
        file: fileData
      });
    } catch (error) {
      console.error('Erro ao fazer upload:', error);
      res.status(500).json({ error: 'Erro ao fazer upload do arquivo' });
    }
  }

  // Buscar arquivo por ID
  async getFile(req, res) {
    try {
      const { fileId } = req.params;
      const userId = req.user.id;

      const file = await File.findOne({
        _id: fileId,
        $or: [
          { uploadedBy: userId },
          { isPublic: true },
          { allowedUsers: userId }
        ]
      }).populate('uploadedBy', 'username avatar');

      if (!file) {
        return res.status(404).json({ error: 'Arquivo não encontrado' });
      }

      res.json({ file });
    } catch (error) {
      console.error('Erro ao buscar arquivo:', error);
      res.status(500).json({ error: 'Erro ao buscar arquivo' });
    }
  }

  // Atualizar arquivo
  async updateFile(req, res) {
    try {
      const { fileId } = req.params;
      const { filename, isPublic, accessControl } = req.body;
      const userId = req.user.id;

      const file = await File.findOne({
        _id: fileId,
        uploadedBy: userId
      });

      if (!file) {
        return res.status(404).json({ error: 'Arquivo não encontrado' });
      }

      if (filename) file.filename = filename;
      if (isPublic !== undefined) file.isPublic = isPublic;
      if (accessControl) file.accessControl = accessControl;

      await file.save();

      res.json({
        message: 'Arquivo atualizado com sucesso',
        file
      });
    } catch (error) {
      console.error('Erro ao atualizar arquivo:', error);
      res.status(500).json({ error: 'Erro ao atualizar arquivo' });
    }
  }

  // Deletar arquivo
  async deleteFile(req, res) {
    try {
      const { fileId } = req.params;
      const userId = req.user.id;

      const file = await File.findOne({
        _id: fileId,
        uploadedBy: userId
      });

      if (!file) {
        return res.status(404).json({ error: 'Arquivo não encontrado' });
      }

      // Deletar arquivo físico
      try {
        await fs.unlink(file.path);
      } catch (err) {
        console.error('Erro ao deletar arquivo físico:', err);
      }

      await File.findByIdAndDelete(fileId);

      res.json({ message: 'Arquivo deletado com sucesso' });
    } catch (error) {
      console.error('Erro ao deletar arquivo:', error);
      res.status(500).json({ error: 'Erro ao deletar arquivo' });
    }
  }

  // Download de arquivo
  async downloadFile(req, res) {
    try {
      const { fileId } = req.params;
      const userId = req.user.id;

      const file = await File.findOne({
        _id: fileId,
        $or: [
          { uploadedBy: userId },
          { isPublic: true },
          { allowedUsers: userId }
        ]
      });

      if (!file) {
        return res.status(404).json({ error: 'Arquivo não encontrado' });
      }

      // Verificar se arquivo existe fisicamente
      try {
        await fs.access(file.path);
      } catch (err) {
        return res.status(404).json({ error: 'Arquivo não encontrado no servidor' });
      }

      // Atualizar contador de downloads
      file.downloadCount += 1;
      file.lastDownloaded = new Date();
      await file.save();

      res.download(file.path, file.originalName);
    } catch (error) {
      console.error('Erro ao fazer download:', error);
      res.status(500).json({ error: 'Erro ao fazer download do arquivo' });
    }
  }

  // Compartilhar arquivo
  async shareFile(req, res) {
    try {
      const { fileId } = req.params;
      const { userIds, accessControl } = req.body;
      const currentUserId = req.user.id;

      const file = await File.findOne({
        _id: fileId,
        uploadedBy: currentUserId
      });

      if (!file) {
        return res.status(404).json({ error: 'Arquivo não encontrado' });
      }

      if (userIds && Array.isArray(userIds)) {
        file.allowedUsers = [...new Set([...file.allowedUsers, ...userIds])];
      }

      if (accessControl) {
        file.accessControl = accessControl;
      }

      await file.save();

      res.json({
        message: 'Arquivo compartilhado com sucesso',
        file
      });
    } catch (error) {
      console.error('Erro ao compartilhar arquivo:', error);
      res.status(500).json({ error: 'Erro ao compartilhar arquivo' });
    }
  }

  // Buscar arquivos por texto
  async searchFiles(req, res) {
    try {
      const { q, type, limit = 20, page = 1 } = req.query;
      const userId = req.user.id;

      if (!q) {
        return res.status(400).json({ error: 'Termo de busca é obrigatório' });
      }

      const query = {
        $or: [
          { uploadedBy: userId },
          { isPublic: true },
          { allowedUsers: userId }
        ],
        $or: [
          { filename: { $regex: q, $options: 'i' } },
          { originalName: { $regex: q, $options: 'i' } }
        ]
      };

      if (type) {
        query.type = type;
      }

      const files = await File.find(query)
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .populate('uploadedBy', 'username avatar')
        .sort({ createdAt: -1 });

      res.json({ files });
    } catch (error) {
      console.error('Erro ao buscar arquivos:', error);
      res.status(500).json({ error: 'Erro ao buscar arquivos' });
    }
  }
}

module.exports = new FileController(); 