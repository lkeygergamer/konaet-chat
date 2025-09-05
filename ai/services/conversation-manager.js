const fs = require('fs').promises;
const path = require('path');

class AIConversationManager {
  constructor() {
    this.conversations = new Map();
    this.contexts = new Map();
    this.sessions = new Map();
    this.dataPath = path.join(__dirname, '../data/conversations');
  }

  async initialize() {
    console.log('💬 Inicializando Gerenciador de Conversas...');
    
    try {
      // Criar diretório de dados
      await fs.mkdir(this.dataPath, { recursive: true });
      
      // Carregar conversas salvas
      await this.loadSavedConversations();
      
      console.log('✅ Gerenciador de Conversas inicializado!');
      
    } catch (error) {
      console.error('❌ Erro ao inicializar gerenciador de conversas:', error);
      throw error;
    }
  }

  // Atualizar conversa
  async updateConversation(userId, message, response, context) {
    try {
      // Obter conversa existente ou criar nova
      if (!this.conversations.has(userId)) {
        this.conversations.set(userId, []);
      }
      
      const userConversations = this.conversations.get(userId);
      
      // Adicionar nova interação
      const interaction = {
        id: this.generateId(),
        message,
        response,
        context,
        timestamp: new Date().toISOString(),
        metadata: {
          messageLength: message.length,
          responseLength: response.response ? response.response.length : 0,
          confidence: response.confidence || 0,
          domains: response.knowledge_domains || []
        }
      };
      
      userConversations.push(interaction);
      
      // Manter apenas últimas 100 conversas por usuário
      if (userConversations.length > 100) {
        userConversations.splice(0, userConversations.length - 100);
      }
      
      // Atualizar contexto
      await this.updateContext(userId, interaction);
      
      // Salvar conversa
      await this.saveConversation(userId);
      
      return interaction;
      
    } catch (error) {
      console.error('❌ Erro ao atualizar conversa:', error);
      throw error;
    }
  }

  // Obter contexto da conversa
  async getContext(userId) {
    try {
      const userConversations = this.conversations.get(userId) || [];
      const userContext = this.contexts.get(userId) || {};
      
      // Analisar conversas recentes
      const recentConversations = userConversations.slice(-5);
      
      // Extrair tópicos principais
      const topics = this.extractTopics(recentConversations);
      
      // Extrair padrões de comunicação
      const patterns = this.extractPatterns(recentConversations);
      
      // Calcular sentimento geral
      const sentiment = this.calculateSentiment(recentConversations);
      
      return {
        ...userContext,
        topics,
        patterns,
        sentiment,
        conversationCount: userConversations.length,
        lastInteraction: userConversations.length > 0 ? 
          userConversations[userConversations.length - 1].timestamp : null
      };
      
    } catch (error) {
      console.error('❌ Erro ao obter contexto:', error);
      return {};
    }
  }

  // Obter histórico recente
  async getRecentHistory(userId, limit = 10) {
    try {
      const userConversations = this.conversations.get(userId) || [];
      return userConversations.slice(-limit);
      
    } catch (error) {
      console.error('❌ Erro ao obter histórico:', error);
      return [];
    }
  }

  // Obter conversa completa
  async getFullConversation(userId) {
    try {
      return this.conversations.get(userId) || [];
      
    } catch (error) {
      console.error('❌ Erro ao obter conversa completa:', error);
      return [];
    }
  }

  // Atualizar contexto
  async updateContext(userId, interaction) {
    try {
      const currentContext = this.contexts.get(userId) || {};
      
      // Atualizar tópico atual
      const currentTopic = this.extractTopic(interaction.message);
      if (currentTopic) {
        currentContext.currentTopic = currentTopic;
        currentContext.topicStartTime = interaction.timestamp;
      }
      
      // Atualizar preferências do usuário
      const preferences = this.extractPreferences(interaction);
      if (preferences) {
        currentContext.preferences = {
          ...currentContext.preferences,
          ...preferences
        };
      }
      
      // Atualizar padrões de comunicação
      const communicationPattern = this.analyzeCommunicationPattern(interaction);
      if (communicationPattern) {
        currentContext.communicationPatterns = [
          ...(currentContext.communicationPatterns || []),
          communicationPattern
        ].slice(-10); // Manter apenas últimos 10 padrões
      }
      
      this.contexts.set(userId, currentContext);
      
    } catch (error) {
      console.error('❌ Erro ao atualizar contexto:', error);
    }
  }

  // Extrair tópicos
  extractTopics(conversations) {
    const topics = new Map();
    
    for (const conversation of conversations) {
      const topic = this.extractTopic(conversation.message);
      if (topic) {
        topics.set(topic, (topics.get(topic) || 0) + 1);
      }
    }
    
    // Retornar tópicos mais frequentes
    return Array.from(topics.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([topic, count]) => ({ topic, count }));
  }

  // Extrair tópico de uma mensagem
  extractTopic(message) {
    const topicKeywords = {
      'programming': ['código', 'programa', 'função', 'variável', 'api', 'database'],
      'mathematics': ['cálculo', 'equação', 'número', 'matemática', 'álgebra'],
      'science': ['ciência', 'experimento', 'pesquisa', 'teoria'],
      'technology': ['tecnologia', 'computador', 'internet', 'software'],
      'business': ['negócio', 'empresa', 'mercado', 'venda', 'marketing']
    };
    
    const lowerMessage = message.toLowerCase();
    
    for (const [topic, keywords] of Object.entries(topicKeywords)) {
      if (keywords.some(keyword => lowerMessage.includes(keyword))) {
        return topic;
      }
    }
    
    return 'general';
  }

  // Extrair padrões
  extractPatterns(conversations) {
    const patterns = {
      questionFrequency: 0,
      statementFrequency: 0,
      requestFrequency: 0,
      averageMessageLength: 0,
      responseTime: []
    };
    
    let totalLength = 0;
    
    for (const conversation of conversations) {
      // Contar tipos de mensagem
      if (conversation.message.includes('?')) {
        patterns.questionFrequency++;
      } else if (conversation.message.includes('.')) {
        patterns.statementFrequency++;
      } else {
        patterns.requestFrequency++;
      }
      
      totalLength += conversation.message.length;
    }
    
    patterns.averageMessageLength = totalLength / conversations.length;
    
    return patterns;
  }

  // Calcular sentimento
  calculateSentiment(conversations) {
    const positiveWords = ['bom', 'ótimo', 'excelente', 'legal', 'gosto', 'adoro', 'obrigado'];
    const negativeWords = ['ruim', 'péssimo', 'horrível', 'odeio', 'não gosto', 'problema'];
    
    let positiveCount = 0;
    let negativeCount = 0;
    let totalCount = 0;
    
    for (const conversation of conversations) {
      const lowerMessage = conversation.message.toLowerCase();
      
      for (const word of positiveWords) {
        if (lowerMessage.includes(word)) positiveCount++;
      }
      
      for (const word of negativeWords) {
        if (lowerMessage.includes(word)) negativeCount++;
      }
      
      totalCount++;
    }
    
    if (totalCount === 0) return 'neutral';
    
    const positiveRatio = positiveCount / totalCount;
    const negativeRatio = negativeCount / totalCount;
    
    if (positiveRatio > negativeRatio) return 'positive';
    if (negativeRatio > positiveRatio) return 'negative';
    return 'neutral';
  }

  // Extrair preferências
  extractPreferences(interaction) {
    const preferences = {};
    
    // Detectar preferência de linguagem
    if (interaction.message.includes('em inglês') || interaction.message.includes('in english')) {
      preferences.language = 'english';
    } else if (interaction.message.includes('em português')) {
      preferences.language = 'portuguese';
    }
    
    // Detectar preferência de complexidade
    if (interaction.message.includes('simples') || interaction.message.includes('básico')) {
      preferences.complexity = 'simple';
    } else if (interaction.message.includes('avançado') || interaction.message.includes('complexo')) {
      preferences.complexity = 'advanced';
    }
    
    // Detectar preferência de estilo
    if (interaction.message.includes('formal') || interaction.message.includes('profissional')) {
      preferences.style = 'formal';
    } else if (interaction.message.includes('informal') || interaction.message.includes('amigável')) {
      preferences.style = 'friendly';
    }
    
    return Object.keys(preferences).length > 0 ? preferences : null;
  }

  // Analisar padrão de comunicação
  analyzeCommunicationPattern(interaction) {
    const pattern = {
      timestamp: interaction.timestamp,
      messageType: this.getMessageType(interaction.message),
      complexity: this.getComplexity(interaction.message),
      sentiment: this.getSentiment(interaction.message),
      responseTime: interaction.metadata?.responseTime || 0
    };
    
    return pattern;
  }

  // Obter tipo de mensagem
  getMessageType(message) {
    if (message.includes('?')) return 'question';
    if (message.includes('!')) return 'exclamation';
    if (message.includes('.')) return 'statement';
    return 'fragment';
  }

  // Obter complexidade
  getComplexity(message) {
    const words = message.split(' ');
    const avgWordLength = words.reduce((sum, word) => sum + word.length, 0) / words.length;
    
    if (words.length < 5 && avgWordLength < 4) return 'simple';
    if (words.length < 10 && avgWordLength < 6) return 'medium';
    return 'complex';
  }

  // Obter sentimento
  getSentiment(message) {
    const positiveWords = ['bom', 'ótimo', 'excelente', 'legal', 'gosto', 'adoro'];
    const negativeWords = ['ruim', 'péssimo', 'horrível', 'odeio', 'não gosto'];
    
    const lowerMessage = message.toLowerCase();
    
    let positiveCount = 0;
    let negativeCount = 0;
    
    for (const word of positiveWords) {
      if (lowerMessage.includes(word)) positiveCount++;
    }
    
    for (const word of negativeWords) {
      if (lowerMessage.includes(word)) negativeCount++;
    }
    
    if (positiveCount > negativeCount) return 'positive';
    if (negativeCount > positiveCount) return 'negative';
    return 'neutral';
  }

  // Salvar conversa
  async saveConversation(userId) {
    try {
      const userConversations = this.conversations.get(userId) || [];
      const filePath = path.join(this.dataPath, `${userId}.json`);
      
      await fs.writeFile(filePath, JSON.stringify(userConversations, null, 2));
      
    } catch (error) {
      console.error('❌ Erro ao salvar conversa:', error);
    }
  }

  // Carregar conversas salvas
  async loadSavedConversations() {
    try {
      const files = await fs.readdir(this.dataPath);
      
      for (const file of files) {
        if (file.endsWith('.json')) {
          const userId = file.replace('.json', '');
          const filePath = path.join(this.dataPath, file);
          
          const content = await fs.readFile(filePath, 'utf8');
          const conversations = JSON.parse(content);
          
          this.conversations.set(userId, conversations);
        }
      }
      
      console.log(`📚 Carregadas ${this.conversations.size} conversas salvas`);
      
    } catch (error) {
      console.error('❌ Erro ao carregar conversas:', error);
    }
  }

  // Gerar ID único
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // Obter estatísticas
  async getStats() {
    const stats = {
      totalUsers: this.conversations.size,
      totalConversations: 0,
      averageConversationsPerUser: 0,
      activeUsers: 0,
      topTopics: new Map()
    };
    
    let totalConversations = 0;
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    
    for (const [userId, conversations] of this.conversations) {
      totalConversations += conversations.length;
      
      // Contar usuários ativos (últimas 24h)
      const lastInteraction = conversations.length > 0 ? 
        new Date(conversations[conversations.length - 1].timestamp) : null;
      
      if (lastInteraction && lastInteraction > oneDayAgo) {
        stats.activeUsers++;
      }
      
      // Contar tópicos
      for (const conversation of conversations) {
        const topic = this.extractTopic(conversation.message);
        stats.topTopics.set(topic, (stats.topTopics.get(topic) || 0) + 1);
      }
    }
    
    stats.totalConversations = totalConversations;
    stats.averageConversationsPerUser = stats.totalUsers > 0 ? 
      totalConversations / stats.totalUsers : 0;
    
    // Converter topTopics para array
    stats.topTopics = Array.from(stats.topTopics.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);
    
    return stats;
  }

  // Backup
  async backup() {
    try {
      const backupPath = path.join(this.dataPath, '../backup');
      await fs.mkdir(backupPath, { recursive: true });
      
      for (const [userId, conversations] of this.conversations) {
        const backupFile = path.join(backupPath, `${userId}.json`);
        await fs.writeFile(backupFile, JSON.stringify(conversations, null, 2));
      }
      
      console.log('✅ Backup de conversas realizado');
      
    } catch (error) {
      console.error('❌ Erro no backup:', error);
      throw error;
    }
  }

  // Restaurar
  async restore(backupPath) {
    try {
      const conversationsBackupPath = path.join(backupPath, 'conversations');
      
      if (await fs.access(conversationsBackupPath).then(() => true).catch(() => false)) {
        const files = await fs.readdir(conversationsBackupPath);
        
        for (const file of files) {
          if (file.endsWith('.json')) {
            const userId = file.replace('.json', '');
            const filePath = path.join(conversationsBackupPath, file);
            
            const content = await fs.readFile(filePath, 'utf8');
            const conversations = JSON.parse(content);
            
            this.conversations.set(userId, conversations);
          }
        }
        
        console.log('✅ Conversas restauradas');
      }
      
    } catch (error) {
      console.error('❌ Erro na restauração:', error);
      throw error;
    }
  }

  // Configurar
  async configure(config) {
    if (config.maxConversationsPerUser) {
      this.maxConversationsPerUser = config.maxConversationsPerUser;
    }
    
    if (config.dataPath) {
      this.dataPath = config.dataPath;
    }
  }

  // Limpar todas as conversas
  async clearAll() {
    this.conversations.clear();
    this.contexts.clear();
    this.sessions.clear();
    
    // Limpar arquivos
    try {
      const files = await fs.readdir(this.dataPath);
      for (const file of files) {
        if (file.endsWith('.json')) {
          await fs.unlink(path.join(this.dataPath, file));
        }
      }
    } catch (error) {
      console.error('❌ Erro ao limpar arquivos:', error);
    }
  }
}

module.exports = AIConversationManager; 