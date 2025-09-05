/**
 * Persistent Memory - Sistema de Memória Persistente Avançada
 * 
 * Sistema completo de memória persistente:
 * - Memória de longo prazo
 * - Aprendizado contínuo
 * - Personalização baseada em histórico
 * - Contexto persistente
 * - Associações semânticas
 * - Memória episódica
 */

const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');

class PersistentMemory {
  constructor() {
    this.isEnabled = true;
    this.dataPath = path.join(process.cwd(), 'data/memory');
    this.cachePath = path.join(process.cwd(), 'data/local-cache/memory');
    
    // Tipos de memória
    this.memoryTypes = {
      episodic: {
        name: 'Memória Episódica',
        description: 'Lembranças de eventos e experiências específicas',
        maxEntries: 10000,
        retentionDays: 365
      },
      semantic: {
        name: 'Memória Semântica',
        description: 'Conhecimento factual e conceitual',
        maxEntries: 50000,
        retentionDays: 3650
      },
      procedural: {
        name: 'Memória Procedural',
        description: 'Habilidades e procedimentos aprendidos',
        maxEntries: 5000,
        retentionDays: 3650
      },
      working: {
        name: 'Memória de Trabalho',
        description: 'Informações temporárias em uso',
        maxEntries: 1000,
        retentionDays: 1
      },
      emotional: {
        name: 'Memória Emocional',
        description: 'Associações emocionais e sentimentos',
        maxEntries: 2000,
        retentionDays: 365
      },
      associative: {
        name: 'Memória Associativa',
        description: 'Conexões entre conceitos e ideias',
        maxEntries: 20000,
        retentionDays: 3650
      }
    };
    
    // Estruturas de memória
    this.memoryStores = new Map();
    this.associations = new Map();
    this.userProfiles = new Map();
    this.contextHistory = [];
    
    // Cache de memória
    this.memoryCache = new Map();
    this.maxCacheSize = 2000;
    
    // Estatísticas
    this.stats = {
      totalMemories: 0,
      totalAssociations: 0,
      totalUsers: 0,
      cacheHits: 0,
      cacheMisses: 0,
      averageResponseTime: 0,
      memoryTypesUsed: new Set(),
      learningEvents: 0
    };
    
    // Configurações
    this.config = {
      enableCompression: true,
      enableEncryption: false,
      enableBackup: true,
      maxContextHistory: 1000,
      learningRate: 0.1,
      forgettingRate: 0.001,
      associationStrength: 0.5
    };
  }

  async initialize() {
    console.log('🧠 Inicializando Persistent Memory...');
    
    try {
      // Criar diretórios
      await this.createDirectories();
      
      // Carregar memórias
      await this.loadMemories();
      
      // Carregar associações
      await this.loadAssociations();
      
      // Carregar perfis de usuário
      await this.loadUserProfiles();
      
      // Inicializar estruturas de memória
      this.initializeMemoryStores();
      
      console.log('✅ Persistent Memory inicializado!');
      console.log(`🧠 ${Object.keys(this.memoryTypes).length} tipos de memória`);
      console.log(`👥 ${this.userProfiles.size} perfis de usuário carregados`);
      
    } catch (error) {
      console.error('❌ Erro ao inicializar Persistent Memory:', error);
      throw error;
    }
  }

  async createDirectories() {
    const dirs = [
      this.dataPath,
      this.cachePath,
      path.join(this.dataPath, 'episodic'),
      path.join(this.dataPath, 'semantic'),
      path.join(this.dataPath, 'procedural'),
      path.join(this.dataPath, 'working'),
      path.join(this.dataPath, 'emotional'),
      path.join(this.dataPath, 'associative'),
      path.join(this.dataPath, 'users'),
      path.join(this.dataPath, 'associations'),
      path.join(this.cachePath, 'context'),
      path.join(this.cachePath, 'queries')
    ];
    
    for (const dir of dirs) {
      await fs.mkdir(dir, { recursive: true });
    }
  }

  async loadMemories() {
    console.log('📦 Carregando memórias...');
    
    for (const [type, config] of Object.entries(this.memoryTypes)) {
      try {
        const memoryFile = path.join(this.dataPath, type, 'memories.json');
        const memoryData = await fs.readFile(memoryFile, 'utf8');
        const memories = JSON.parse(memoryData);
        
        this.memoryStores.set(type, new Map(memories));
        console.log(`📦 ${type}: ${memories.length} memórias carregadas`);
        
      } catch (error) {
        console.log(`📦 ${type}: Iniciando novo armazenamento`);
        this.memoryStores.set(type, new Map());
      }
    }
  }

  async loadAssociations() {
    try {
      const associationsFile = path.join(this.dataPath, 'associations', 'associations.json');
      const associationsData = await fs.readFile(associationsFile, 'utf8');
      const associations = JSON.parse(associationsData);
      
      this.associations = new Map(associations);
      console.log(`🔗 ${associations.length} associações carregadas`);
      
    } catch (error) {
      console.log('🔗 Iniciando novo armazenamento de associações');
      this.associations = new Map();
    }
  }

  async loadUserProfiles() {
    try {
      const usersDir = path.join(this.dataPath, 'users');
      const userFiles = await fs.readdir(usersDir);
      
      for (const userFile of userFiles) {
        if (userFile.endsWith('.json')) {
          const userId = userFile.replace('.json', '');
          const userData = await fs.readFile(path.join(usersDir, userFile), 'utf8');
          const profile = JSON.parse(userData);
          
          this.userProfiles.set(userId, profile);
        }
      }
      
      console.log(`👥 ${this.userProfiles.size} perfis de usuário carregados`);
      
    } catch (error) {
      console.log('👥 Iniciando novo armazenamento de perfis');
    }
  }

  initializeMemoryStores() {
    // Inicializar estruturas de memória se não existirem
    for (const [type, config] of Object.entries(this.memoryTypes)) {
      if (!this.memoryStores.has(type)) {
        this.memoryStores.set(type, new Map());
      }
    }
  }

  // ARMAZENAMENTO DE MEMÓRIA
  async storeMemory(type, key, data, userId = 'default', options = {}) {
    try {
      if (!this.memoryTypes[type]) {
        throw new Error(`Tipo de memória não suportado: ${type}`);
      }
      
      const memoryStore = this.memoryStores.get(type);
      const timestamp = new Date().toISOString();
      
      const memory = {
        id: this.generateMemoryId(type, key),
        key,
        data,
        userId,
        type,
        timestamp,
        lastAccessed: timestamp,
        accessCount: 0,
        strength: options.strength || 1.0,
        emotional: options.emotional || 'neutral',
        tags: options.tags || [],
        associations: options.associations || [],
        context: options.context || {},
        metadata: {
          size: JSON.stringify(data).length,
          complexity: this.calculateComplexity(data),
          importance: options.importance || 'medium'
        }
      };
      
      // Armazenar na memória
      memoryStore.set(key, memory);
      
      // Criar associações
      await this.createAssociations(memory);
      
      // Atualizar perfil do usuário
      await this.updateUserProfile(userId, type, memory);
      
      // Limpar cache
      this.memoryCache.delete(this.generateCacheKey(type, key, userId));
      
      this.stats.totalMemories++;
      this.stats.memoryTypesUsed.add(type);
      
      console.log(`💾 Memória armazenada: ${type}/${key}`);
      
      return memory;
      
    } catch (error) {
      console.error('❌ Erro ao armazenar memória:', error);
      throw error;
    }
  }

  // RECUPERAÇÃO DE MEMÓRIA
  async retrieveMemory(type, key, userId = 'default', options = {}) {
    try {
      const startTime = Date.now();
      
      // Verificar cache
      const cacheKey = this.generateCacheKey(type, key, userId);
      if (this.memoryCache.has(cacheKey)) {
        this.stats.cacheHits++;
        return this.memoryCache.get(cacheKey);
      }
      
      this.stats.cacheMisses++;
      
      const memoryStore = this.memoryStores.get(type);
      if (!memoryStore || !memoryStore.has(key)) {
        return null;
      }
      
      const memory = memoryStore.get(key);
      
      // Atualizar estatísticas de acesso
      memory.lastAccessed = new Date().toISOString();
      memory.accessCount++;
      
      // Reforçar memória baseado no acesso
      memory.strength = Math.min(1.0, memory.strength + this.config.learningRate);
      
      // Buscar memórias associadas
      const associatedMemories = await this.getAssociatedMemories(memory, options);
      
      const result = {
        memory,
        associatedMemories,
        retrievalTime: Date.now() - startTime,
        strength: memory.strength,
        relevance: this.calculateRelevance(memory, options.context)
      };
      
      // Armazenar no cache
      this.memoryCache.set(cacheKey, result);
      this.cleanCache();
      
      return result;
      
    } catch (error) {
      console.error('❌ Erro ao recuperar memória:', error);
      throw error;
    }
  }

  // BUSCA SEMÂNTICA
  async searchMemories(query, userId = 'default', options = {}) {
    try {
      const startTime = Date.now();
      
      const results = [];
      const queryTokens = this.tokenize(query);
      
      // Buscar em todos os tipos de memória
      for (const [type, memoryStore] of this.memoryStores) {
        for (const [key, memory] of memoryStore) {
          if (memory.userId === userId || userId === 'default') {
            const relevance = this.calculateSemanticRelevance(memory, queryTokens);
            
            if (relevance > (options.threshold || 0.1)) {
              results.push({
                memory,
                relevance,
                type,
                key
              });
            }
          }
        }
      }
      
      // Ordenar por relevância
      results.sort((a, b) => b.relevance - a.relevance);
      
      // Limitar resultados
      const limitedResults = results.slice(0, options.maxResults || 20);
      
      const searchResult = {
        query,
        results: limitedResults,
        totalFound: results.length,
        searchTime: Date.now() - startTime,
        userId
      };
      
      return searchResult;
      
    } catch (error) {
      console.error('❌ Erro na busca de memórias:', error);
      throw error;
    }
  }

  // APRENDIZADO CONTÍNUO
  async learnFromInteraction(interaction, userId = 'default') {
    try {
      const { type, content, context, feedback, emotional } = interaction;
      
      // Extrair conhecimento da interação
      const knowledge = await this.extractKnowledge(content, context);
      
      // Armazenar como memória episódica
      await this.storeMemory('episodic', `interaction_${Date.now()}`, {
        type,
        content,
        context,
        feedback,
        knowledge
      }, userId, {
        emotional,
        importance: feedback > 0.5 ? 'high' : 'medium'
      });
      
      // Atualizar memória semântica
      for (const concept of knowledge.concepts) {
        await this.storeMemory('semantic', concept.key, concept.data, userId, {
          strength: concept.confidence,
          associations: concept.related
        });
      }
      
      // Criar associações
      await this.createInteractionAssociations(interaction, knowledge);
      
      this.stats.learningEvents++;
      
      console.log(`🎓 Aprendizado registrado: ${type}`);
      
      return knowledge;
      
    } catch (error) {
      console.error('❌ Erro no aprendizado:', error);
      throw error;
    }
  }

  // PERSONALIZAÇÃO
  async personalizeResponse(query, userId = 'default', options = {}) {
    try {
      // Buscar histórico do usuário
      const userProfile = this.userProfiles.get(userId) || this.createUserProfile(userId);
      
      // Buscar memórias relevantes
      const relevantMemories = await this.searchMemories(query, userId, {
        maxResults: 10,
        threshold: 0.3
      });
      
      // Analisar preferências
      const preferences = this.analyzeUserPreferences(userProfile, relevantMemories);
      
      // Adaptar resposta
      const personalizedResponse = {
        originalQuery: query,
        userProfile,
        relevantMemories: relevantMemories.results,
        preferences,
        adaptation: this.generateAdaptation(preferences, options),
        context: this.getUserContext(userId)
      };
      
      return personalizedResponse;
      
    } catch (error) {
      console.error('❌ Erro na personalização:', error);
      throw error;
    }
  }

  // CONTEXTO PERSISTENTE
  async updateContext(userId, context) {
    try {
      // Adicionar ao histórico de contexto
      this.contextHistory.push({
        userId,
        context,
        timestamp: new Date().toISOString()
      });
      
      // Manter apenas o histórico recente
      if (this.contextHistory.length > this.config.maxContextHistory) {
        this.contextHistory = this.contextHistory.slice(-this.config.maxContextHistory);
      }
      
      // Atualizar contexto do usuário
      const userProfile = this.userProfiles.get(userId);
      if (userProfile) {
        userProfile.currentContext = context;
        userProfile.lastContextUpdate = new Date().toISOString();
      }
      
      console.log(`🔄 Contexto atualizado para usuário: ${userId}`);
      
    } catch (error) {
      console.error('❌ Erro ao atualizar contexto:', error);
      throw error;
    }
  }

  // MÉTODOS AUXILIARES
  generateMemoryId(type, key) {
    return crypto.createHash('md5').update(`${type}_${key}_${Date.now()}`).digest('hex');
  }

  generateCacheKey(type, key, userId) {
    return crypto.createHash('md5').update(`${type}_${key}_${userId}`).digest('hex');
  }

  calculateComplexity(data) {
    const dataStr = JSON.stringify(data);
    return {
      size: dataStr.length,
      depth: this.calculateDepth(data),
      variety: this.calculateVariety(data)
    };
  }

  calculateDepth(obj, currentDepth = 0) {
    if (typeof obj !== 'object' || obj === null) return currentDepth;
    
    let maxDepth = currentDepth;
    for (const value of Object.values(obj)) {
      maxDepth = Math.max(maxDepth, this.calculateDepth(value, currentDepth + 1));
    }
    
    return maxDepth;
  }

  calculateVariety(obj) {
    if (typeof obj !== 'object' || obj === null) return 1;
    
    const types = new Set();
    for (const value of Object.values(obj)) {
      types.add(typeof value);
    }
    
    return types.size;
  }

  async createAssociations(memory) {
    const associations = [];
    
    // Criar associações baseadas em tags
    for (const tag of memory.tags) {
      associations.push({
        type: 'tag',
        target: tag,
        strength: 0.7
      });
    }
    
    // Criar associações baseadas em conteúdo
    const contentTokens = this.tokenize(JSON.stringify(memory.data));
    for (const token of contentTokens) {
      if (token.length > 3) {
        associations.push({
          type: 'content',
          target: token,
          strength: 0.5
        });
      }
    }
    
    // Armazenar associações
    const associationKey = `${memory.type}_${memory.id}`;
    this.associations.set(associationKey, associations);
    
    this.stats.totalAssociations += associations.length;
  }

  async getAssociatedMemories(memory, options) {
    const associationKey = `${memory.type}_${memory.id}`;
    const associations = this.associations.get(associationKey) || [];
    
    const associatedMemories = [];
    
    for (const association of associations) {
      if (association.strength > (options.minStrength || 0.3)) {
        // Buscar memórias associadas
        const related = await this.searchMemories(association.target, memory.userId, {
          maxResults: 5,
          threshold: association.strength
        });
        
        associatedMemories.push(...related.results);
      }
    }
    
    return associatedMemories.slice(0, options.maxAssociated || 10);
  }

  calculateRelevance(memory, context) {
    if (!context) return 0.5;
    
    let relevance = 0.5;
    
    // Verificar sobreposição de tags
    const contextTags = context.tags || [];
    const memoryTags = memory.tags || [];
    const tagOverlap = contextTags.filter(tag => memoryTags.includes(tag)).length;
    relevance += tagOverlap * 0.2;
    
    // Verificar similaridade temporal
    const timeDiff = Math.abs(new Date(memory.timestamp) - new Date(context.timestamp));
    const timeRelevance = Math.max(0, 1 - timeDiff / (24 * 60 * 60 * 1000)); // 24 horas
    relevance += timeRelevance * 0.3;
    
    return Math.min(1.0, relevance);
  }

  tokenize(text) {
    return text.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(token => token.length > 2);
  }

  calculateSemanticRelevance(memory, queryTokens) {
    const memoryTokens = this.tokenize(JSON.stringify(memory.data));
    const memoryText = this.tokenize(memory.key);
    
    const allMemoryTokens = [...memoryTokens, ...memoryText];
    
    let matches = 0;
    for (const queryToken of queryTokens) {
      if (allMemoryTokens.includes(queryToken)) {
        matches++;
      }
    }
    
    return matches / queryTokens.length;
  }

  async extractKnowledge(content, context) {
    // Simular extração de conhecimento
    const concepts = [];
    const tokens = this.tokenize(content);
    
    for (const token of tokens.slice(0, 10)) {
      if (token.length > 3) {
        concepts.push({
          key: token,
          data: { definition: `Conceito relacionado a ${token}`, examples: [] },
          confidence: Math.random() * 0.5 + 0.5,
          related: tokens.filter(t => t !== token).slice(0, 3)
        });
      }
    }
    
    return {
      concepts,
      topics: tokens.slice(0, 5),
      sentiment: this.analyzeSentiment(content),
      complexity: this.calculateComplexity(content)
    };
  }

  analyzeSentiment(text) {
    const positiveWords = ['bom', 'ótimo', 'excelente', 'positivo', 'sucesso'];
    const negativeWords = ['ruim', 'péssimo', 'negativo', 'falha', 'problema'];
    
    const words = this.tokenize(text);
    let positive = 0, negative = 0;
    
    words.forEach(word => {
      if (positiveWords.includes(word)) positive++;
      if (negativeWords.includes(word)) negative++;
    });
    
    if (positive > negative) return 'positive';
    if (negative > positive) return 'negative';
    return 'neutral';
  }

  async createInteractionAssociations(interaction, knowledge) {
    // Criar associações baseadas na interação
    const associations = [];
    
    for (const concept of knowledge.concepts) {
      associations.push({
        type: 'interaction',
        source: interaction.type,
        target: concept.key,
        strength: concept.confidence,
        timestamp: new Date().toISOString()
      });
    }
    
    // Armazenar associações
    const associationKey = `interaction_${Date.now()}`;
    this.associations.set(associationKey, associations);
  }

  createUserProfile(userId) {
    const profile = {
      id: userId,
      createdAt: new Date().toISOString(),
      lastActive: new Date().toISOString(),
      preferences: {
        language: 'pt',
        complexity: 'medium',
        topics: [],
        emotional: 'neutral'
      },
      statistics: {
        totalInteractions: 0,
        favoriteTopics: [],
        learningProgress: {}
      },
      currentContext: {},
      lastContextUpdate: new Date().toISOString()
    };
    
    this.userProfiles.set(userId, profile);
    this.stats.totalUsers++;
    
    return profile;
  }

  async updateUserProfile(userId, type, memory) {
    const profile = this.userProfiles.get(userId);
    if (!profile) return;
    
    profile.lastActive = new Date().toISOString();
    profile.statistics.totalInteractions++;
    
    // Atualizar tópicos favoritos
    const topics = memory.tags || [];
    for (const topic of topics) {
      if (!profile.preferences.topics.includes(topic)) {
        profile.preferences.topics.push(topic);
      }
    }
    
    // Atualizar progresso de aprendizado
    if (!profile.statistics.learningProgress[type]) {
      profile.statistics.learningProgress[type] = 0;
    }
    profile.statistics.learningProgress[type]++;
  }

  analyzeUserPreferences(profile, memories) {
    const preferences = {
      topics: new Map(),
      complexity: 'medium',
      emotional: 'neutral',
      patterns: []
    };
    
    // Analisar tópicos preferidos
    for (const memory of memories) {
      for (const tag of memory.memory.tags || []) {
        preferences.topics.set(tag, (preferences.topics.get(tag) || 0) + 1);
      }
    }
    
    // Determinar complexidade preferida
    const complexities = memories.map(m => m.memory.metadata.complexity.depth);
    preferences.complexity = complexities.length > 0 ? 
      (complexities.reduce((a, b) => a + b, 0) / complexities.length > 3 ? 'high' : 'low') : 'medium';
    
    // Determinar tom emocional
    const emotionals = memories.map(m => m.memory.emotional);
    const emotionalCounts = {};
    emotionals.forEach(e => emotionalCounts[e] = (emotionalCounts[e] || 0) + 1);
    preferences.emotional = Object.keys(emotionalCounts).reduce((a, b) => 
      emotionalCounts[a] > emotionalCounts[b] ? a : b, 'neutral');
    
    return preferences;
  }

  generateAdaptation(preferences, options) {
    return {
      complexity: preferences.complexity,
      emotional: preferences.emotional,
      topics: Array.from(preferences.topics.keys()).slice(0, 5),
      style: this.determineStyle(preferences),
      focus: this.determineFocus(preferences)
    };
  }

  determineStyle(preferences) {
    if (preferences.complexity === 'high') return 'detailed';
    if (preferences.complexity === 'low') return 'simple';
    return 'balanced';
  }

  determineFocus(preferences) {
    const topTopics = Array.from(preferences.topics.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([topic]) => topic);
    
    return topTopics;
  }

  getUserContext(userId) {
    const profile = this.userProfiles.get(userId);
    if (!profile) return {};
    
    return {
      currentContext: profile.currentContext,
      lastUpdate: profile.lastContextUpdate,
      recentInteractions: this.contextHistory
        .filter(ctx => ctx.userId === userId)
        .slice(-10)
    };
  }

  cleanCache() {
    if (this.memoryCache.size > this.maxCacheSize) {
      const entries = Array.from(this.memoryCache.entries());
      entries.sort((a, b) => a[1].memory.lastAccessed - b[1].memory.lastAccessed);
      
      const toDelete = entries.slice(0, this.memoryCache.size - this.maxCacheSize);
      for (const [key] of toDelete) {
        this.memoryCache.delete(key);
      }
    }
  }

  // MÉTODOS PÚBLICOS
  async saveMemories() {
    try {
      console.log('💾 Salvando memórias...');
      
      for (const [type, memoryStore] of this.memoryStores) {
        const memories = Array.from(memoryStore.entries());
        const memoryFile = path.join(this.dataPath, type, 'memories.json');
        await fs.writeFile(memoryFile, JSON.stringify(memories, null, 2));
      }
      
      // Salvar associações
      const associations = Array.from(this.associations.entries());
      const associationsFile = path.join(this.dataPath, 'associations', 'associations.json');
      await fs.writeFile(associationsFile, JSON.stringify(associations, null, 2));
      
      // Salvar perfis de usuário
      for (const [userId, profile] of this.userProfiles) {
        const userFile = path.join(this.dataPath, 'users', `${userId}.json`);
        await fs.writeFile(userFile, JSON.stringify(profile, null, 2));
      }
      
      console.log('✅ Memórias salvas com sucesso!');
      
    } catch (error) {
      console.error('❌ Erro ao salvar memórias:', error);
      throw error;
    }
  }

  getMemoryTypes() {
    return this.memoryTypes;
  }

  getStats() {
    return {
      ...this.stats,
      memoryTypesUsed: Array.from(this.stats.memoryTypesUsed),
      cacheSize: this.memoryCache.size,
      totalMemoryStores: this.memoryStores.size,
      totalAssociations: this.associations.size
    };
  }

  async clearCache() {
    this.memoryCache.clear();
    console.log('🗑️ Cache de memória limpo');
  }

  setEnabled(enabled) {
    this.isEnabled = enabled;
    console.log(`🧠 Persistent Memory ${enabled ? 'habilitado' : 'desabilitado'}`);
  }
}

module.exports = PersistentMemory; 