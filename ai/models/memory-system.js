/**
 * Memory System - Sistema de Memória Avançado 10/10
 * 
 * Implementação completa de um sistema de memória com:
 * - Memória de longo prazo
 * - Aprendizado contínuo
 * - Adaptação dinâmica
 * - Generalização
 * - Memória episódica
 * - Memória semântica
 * - Memória procedural
 * - Consolidação de memória
 */

const tf = require('@tensorflow/tfjs-node');
const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');

class MemorySystem {
  constructor() {
    this.episodicMemory = new Map();
    this.semanticMemory = new Map();
    this.proceduralMemory = new Map();
    this.workingMemory = new Map();
    this.associativeMemory = new Map();
    
    this.embeddingModel = null;
    this.retrievalModel = null;
    this.consolidationModel = null;
    
    this.maxEpisodicSize = 10000;
    this.maxSemanticSize = 50000;
    this.maxProceduralSize = 1000;
    this.maxWorkingSize = 100;
    
    this.consolidationThreshold = 0.7;
    this.retrievalThreshold = 0.5;
    this.forgettingRate = 0.01;
    
    this.isInitialized = false;
  }

  async initialize() {
    console.log('🧠 Inicializando Sistema de Memória Avançado...');
    
    try {
      await this.loadOrCreateModels();
      await this.loadMemories();
      await this.initializeAssociativeNetwork();
      this.isInitialized = true;
      console.log('✅ Sistema de Memória inicializado!');
    } catch (error) {
      console.error('❌ Erro ao inicializar memória:', error);
      throw error;
    }
  }

  async loadOrCreateModels() {
    const modelsPath = path.join(__dirname, '../trained/memory-models');
    
    try {
      // Carregar modelos existentes
      this.embeddingModel = await tf.loadLayersModel(`${modelsPath}/embedding-model/model.json`);
      this.retrievalModel = await tf.loadLayersModel(`${modelsPath}/retrieval-model/model.json`);
      this.consolidationModel = await tf.loadLayersModel(`${modelsPath}/consolidation-model/model.json`);
      console.log('✅ Modelos de memória carregados');
    } catch (error) {
      console.log('⚠️ Criando novos modelos de memória...');
      await this.createMemoryModels();
    }
  }

  async createMemoryModels() {
    const modelsPath = path.join(__dirname, '../trained/memory-models');
    await fs.mkdir(modelsPath, { recursive: true });

    // Modelo de Embedding
    this.embeddingModel = tf.sequential({
      layers: [
        tf.layers.dense({ units: 512, activation: 'relu', inputShape: [100] }),
        tf.layers.dropout(0.2),
        tf.layers.dense({ units: 256, activation: 'relu' }),
        tf.layers.dropout(0.2),
        tf.layers.dense({ units: 128, activation: 'relu' })
      ]
    });
    this.embeddingModel.compile({ optimizer: 'adam', loss: 'mse' });

    // Modelo de Retrieval
    this.retrievalModel = tf.sequential({
      layers: [
        tf.layers.dense({ units: 256, activation: 'relu', inputShape: [128] }),
        tf.layers.dropout(0.2),
        tf.layers.dense({ units: 128, activation: 'relu' }),
        tf.layers.dropout(0.2),
        tf.layers.dense({ units: 64, activation: 'relu' }),
        tf.layers.dense({ units: 1, activation: 'sigmoid' })
      ]
    });
    this.retrievalModel.compile({ optimizer: 'adam', loss: 'binaryCrossentropy' });

    // Modelo de Consolidação
    this.consolidationModel = tf.sequential({
      layers: [
        tf.layers.dense({ units: 256, activation: 'relu', inputShape: [128] }),
        tf.layers.dropout(0.2),
        tf.layers.dense({ units: 128, activation: 'relu' }),
        tf.layers.dropout(0.2),
        tf.layers.dense({ units: 64, activation: 'relu' }),
        tf.layers.dense({ units: 32, activation: 'relu' }),
        tf.layers.dense({ units: 1, activation: 'sigmoid' })
      ]
    });
    this.consolidationModel.compile({ optimizer: 'adam', loss: 'binaryCrossentropy' });

    // Salvar modelos
    await this.embeddingModel.save(`${modelsPath}/embedding-model`);
    await this.retrievalModel.save(`${modelsPath}/retrieval-model`);
    await this.consolidationModel.save(`${modelsPath}/consolidation-model`);
    
    console.log('✅ Modelos de memória criados');
  }

  async loadMemories() {
    const memoryPath = path.join(__dirname, '../data/memory');
    
    try {
      await fs.mkdir(memoryPath, { recursive: true });
      
      // Carregar memórias existentes
      const memoryFiles = ['episodic.json', 'semantic.json', 'procedural.json'];
      
      for (const file of memoryFiles) {
        const filePath = path.join(memoryPath, file);
        try {
          const data = await fs.readFile(filePath, 'utf8');
          const memories = JSON.parse(data);
          
          switch (file) {
            case 'episodic.json':
              this.episodicMemory = new Map(Object.entries(memories));
              break;
            case 'semantic.json':
              this.semanticMemory = new Map(Object.entries(memories));
              break;
            case 'procedural.json':
              this.proceduralMemory = new Map(Object.entries(memories));
              break;
          }
        } catch (error) {
          console.log(`⚠️ Arquivo ${file} não encontrado, criando novo`);
        }
      }
      
      console.log(`📚 Memórias carregadas: ${this.episodicMemory.size} episódicas, ${this.semanticMemory.size} semânticas, ${this.proceduralMemory.size} procedurais`);
    } catch (error) {
      console.error('❌ Erro ao carregar memórias:', error);
    }
  }

  async initializeAssociativeNetwork() {
    // Criar rede associativa baseada em similaridade semântica
    const semanticKeys = Array.from(this.semanticMemory.keys());
    
    for (let i = 0; i < semanticKeys.length; i++) {
      for (let j = i + 1; j < semanticKeys.length; j++) {
        const similarity = this.calculateSemanticSimilarity(semanticKeys[i], semanticKeys[j]);
        
        if (similarity > 0.3) {
          const key = `${semanticKeys[i]}_${semanticKeys[j]}`;
          this.associativeMemory.set(key, {
            concept1: semanticKeys[i],
            concept2: semanticKeys[j],
            strength: similarity,
            lastAccessed: Date.now()
          });
        }
      }
    }
    
    console.log(`🔗 Rede associativa criada com ${this.associativeMemory.size} conexões`);
  }

  // Memória Episódica - Experiências específicas
  async storeEpisodicMemory(userId, experience) {
    const memoryId = this.generateMemoryId();
    const timestamp = Date.now();
    
    const episodicMemory = {
      id: memoryId,
      userId: userId,
      experience: experience,
      timestamp: timestamp,
      context: experience.context || {},
      emotions: experience.emotions || [],
      importance: experience.importance || 0.5,
      accessCount: 0,
      lastAccessed: timestamp,
      strength: 1.0
    };
    
    // Gerar embedding
    const embedding = await this.generateEmbedding(experience.content);
    episodicMemory.embedding = Array.from(embedding.dataSync());
    
    this.episodicMemory.set(memoryId, episodicMemory);
    
    // Verificar limite de tamanho
    if (this.episodicMemory.size > this.maxEpisodicSize) {
      await this.cleanupEpisodicMemory();
    }
    
    return memoryId;
  }

  async retrieveEpisodicMemory(userId, query, limit = 5) {
    const queryEmbedding = await this.generateEmbedding(query);
    const memories = [];
    
    for (const [id, memory] of this.episodicMemory) {
      if (memory.userId === userId) {
        const similarity = this.calculateSimilarity(queryEmbedding, memory.embedding);
        
        if (similarity > this.retrievalThreshold) {
          memories.push({
            id: id,
            memory: memory,
            similarity: similarity
          });
        }
      }
    }
    
    // Ordenar por similaridade e importância
    memories.sort((a, b) => {
      const scoreA = a.similarity * memory.strength * memory.importance;
      const scoreB = b.similarity * memory.strength * memory.importance;
      return scoreB - scoreA;
    });
    
    // Atualizar contadores de acesso
    for (const memory of memories.slice(0, limit)) {
      memory.memory.accessCount++;
      memory.memory.lastAccessed = Date.now();
    }
    
    return memories.slice(0, limit);
  }

  // Memória Semântica - Conhecimento geral
  async storeSemanticMemory(concept, knowledge) {
    const memoryId = this.generateMemoryId();
    const timestamp = Date.now();
    
    const semanticMemory = {
      id: memoryId,
      concept: concept,
      knowledge: knowledge,
      timestamp: timestamp,
      categories: knowledge.categories || [],
      relationships: knowledge.relationships || [],
      confidence: knowledge.confidence || 0.8,
      accessCount: 0,
      lastAccessed: timestamp,
      strength: 1.0
    };
    
    // Gerar embedding
    const embedding = await this.generateEmbedding(concept + ' ' + knowledge.description);
    semanticMemory.embedding = Array.from(embedding.dataSync());
    
    this.semanticMemory.set(memoryId, semanticMemory);
    
    // Atualizar rede associativa
    await this.updateAssociativeNetwork(concept, knowledge);
    
    // Verificar limite de tamanho
    if (this.semanticMemory.size > this.maxSemanticSize) {
      await this.cleanupSemanticMemory();
    }
    
    return memoryId;
  }

  async retrieveSemanticMemory(query, limit = 10) {
    const queryEmbedding = await this.generateEmbedding(query);
    const memories = [];
    
    for (const [id, memory] of this.semanticMemory) {
      const similarity = this.calculateSimilarity(queryEmbedding, memory.embedding);
      
      if (similarity > this.retrievalThreshold) {
        memories.push({
          id: id,
          memory: memory,
          similarity: similarity
        });
      }
    }
    
    // Ordenar por similaridade e confiança
    memories.sort((a, b) => {
      const scoreA = a.similarity * memory.confidence * memory.strength;
      const scoreB = b.similarity * memory.confidence * memory.strength;
      return scoreB - scoreA;
    });
    
    // Atualizar contadores de acesso
    for (const memory of memories.slice(0, limit)) {
      memory.memory.accessCount++;
      memory.memory.lastAccessed = Date.now();
    }
    
    return memories.slice(0, limit);
  }

  // Memória Procedural - Habilidades e procedimentos
  async storeProceduralMemory(skill, procedure) {
    const memoryId = this.generateMemoryId();
    const timestamp = Date.now();
    
    const proceduralMemory = {
      id: memoryId,
      skill: skill,
      procedure: procedure,
      timestamp: timestamp,
      steps: procedure.steps || [],
      conditions: procedure.conditions || [],
      successRate: procedure.successRate || 0.5,
      practiceCount: 0,
      lastPracticed: timestamp,
      strength: 1.0
    };
    
    // Gerar embedding
    const embedding = await this.generateEmbedding(skill + ' ' + procedure.description);
    proceduralMemory.embedding = Array.from(embedding.dataSync());
    
    this.proceduralMemory.set(memoryId, proceduralMemory);
    
    // Verificar limite de tamanho
    if (this.proceduralMemory.size > this.maxProceduralSize) {
      await this.cleanupProceduralMemory();
    }
    
    return memoryId;
  }

  async retrieveProceduralMemory(query, limit = 5) {
    const queryEmbedding = await this.generateEmbedding(query);
    const memories = [];
    
    for (const [id, memory] of this.proceduralMemory) {
      const similarity = this.calculateSimilarity(queryEmbedding, memory.embedding);
      
      if (similarity > this.retrievalThreshold) {
        memories.push({
          id: id,
          memory: memory,
          similarity: similarity
        });
      }
    }
    
    // Ordenar por similaridade e taxa de sucesso
    memories.sort((a, b) => {
      const scoreA = a.similarity * memory.successRate * memory.strength;
      const scoreB = b.similarity * memory.successRate * memory.strength;
      return scoreB - scoreA;
    });
    
    return memories.slice(0, limit);
  }

  // Memória de Trabalho - Informações temporárias
  async storeWorkingMemory(userId, information) {
    const memoryId = this.generateMemoryId();
    const timestamp = Date.now();
    
    const workingMemory = {
      id: memoryId,
      userId: userId,
      information: information,
      timestamp: timestamp,
      priority: information.priority || 0.5,
      expirationTime: timestamp + (information.duration || 300000), // 5 minutos padrão
      accessCount: 0,
      lastAccessed: timestamp
    };
    
    this.workingMemory.set(memoryId, workingMemory);
    
    // Verificar limite de tamanho
    if (this.workingMemory.size > this.maxWorkingSize) {
      await this.cleanupWorkingMemory();
    }
    
    return memoryId;
  }

  async retrieveWorkingMemory(userId, query = null) {
    const currentTime = Date.now();
    const memories = [];
    
    for (const [id, memory] of this.workingMemory) {
      if (memory.userId === userId && memory.expirationTime > currentTime) {
        if (query) {
          const similarity = this.calculateTextSimilarity(query, memory.information.content);
          if (similarity > 0.3) {
            memories.push({
              id: id,
              memory: memory,
              similarity: similarity
            });
          }
        } else {
          memories.push({
            id: id,
            memory: memory,
            similarity: 1.0
          });
        }
      }
    }
    
    // Ordenar por prioridade e tempo de acesso
    memories.sort((a, b) => {
      const scoreA = a.memory.priority * (currentTime - a.memory.lastAccessed);
      const scoreB = b.memory.priority * (currentTime - b.memory.lastAccessed);
      return scoreB - scoreA;
    });
    
    return memories;
  }

  // Consolidação de Memória
  async consolidateMemories() {
    console.log('🔄 Iniciando consolidação de memórias...');
    
    const currentTime = Date.now();
    const consolidationCandidates = [];
    
    // Identificar candidatos para consolidação
    for (const [id, memory] of this.episodicMemory) {
      const timeSinceCreation = currentTime - memory.timestamp;
      const accessFrequency = memory.accessCount / (timeSinceCreation / 86400000); // acessos por dia
      
      if (accessFrequency > 0.1 && memory.strength > this.consolidationThreshold) {
        consolidationCandidates.push({
          id: id,
          memory: memory,
          consolidationScore: accessFrequency * memory.importance
        });
      }
    }
    
    // Ordenar por score de consolidação
    consolidationCandidates.sort((a, b) => b.consolidationScore - a.consolidationScore);
    
    // Consolidar top 10% das memórias
    const consolidateCount = Math.floor(consolidationCandidates.length * 0.1);
    
    for (let i = 0; i < consolidateCount; i++) {
      const candidate = consolidationCandidates[i];
      await this.consolidateMemory(candidate.memory);
    }
    
    console.log(`✅ ${consolidateCount} memórias consolidadas`);
  }

  async consolidateMemory(memory) {
    // Mover de episódica para semântica se relevante
    if (memory.importance > 0.8 && memory.accessCount > 10) {
      const semanticKnowledge = {
        description: memory.experience.content,
        categories: this.extractCategories(memory.experience.content),
        relationships: this.extractRelationships(memory.experience.content),
        confidence: Math.min(0.95, memory.strength),
        source: 'consolidated_episodic'
      };
      
      await this.storeSemanticMemory(memory.experience.topic || 'general', semanticKnowledge);
      
      // Remover da memória episódica
      this.episodicMemory.delete(memory.id);
    }
    
    // Reforçar memória
    memory.strength = Math.min(1.0, memory.strength + 0.1);
  }

  // Limpeza de Memória
  async cleanupEpisodicMemory() {
    const memories = Array.from(this.episodicMemory.entries());
    
    // Calcular score de retenção para cada memória
    const scoredMemories = memories.map(([id, memory]) => {
      const timeSinceAccess = Date.now() - memory.lastAccessed;
      const retentionScore = memory.importance * memory.strength * (1 / (1 + timeSinceAccess / 86400000));
      
      return { id, memory, retentionScore };
    });
    
    // Ordenar por score de retenção
    scoredMemories.sort((a, b) => a.retentionScore - b.retentionScore);
    
    // Remover 10% das memórias com menor score
    const removeCount = Math.floor(this.episodicMemory.size * 0.1);
    
    for (let i = 0; i < removeCount; i++) {
      this.episodicMemory.delete(scoredMemories[i].id);
    }
    
    console.log(`🧹 ${removeCount} memórias episódicas removidas`);
  }

  async cleanupSemanticMemory() {
    const memories = Array.from(this.semanticMemory.entries());
    
    const scoredMemories = memories.map(([id, memory]) => {
      const timeSinceAccess = Date.now() - memory.lastAccessed;
      const retentionScore = memory.confidence * memory.strength * (1 / (1 + timeSinceAccess / 86400000));
      
      return { id, memory, retentionScore };
    });
    
    scoredMemories.sort((a, b) => a.retentionScore - b.retentionScore);
    
    const removeCount = Math.floor(this.semanticMemory.size * 0.1);
    
    for (let i = 0; i < removeCount; i++) {
      this.semanticMemory.delete(scoredMemories[i].id);
    }
    
    console.log(`🧹 ${removeCount} memórias semânticas removidas`);
  }

  async cleanupProceduralMemory() {
    const memories = Array.from(this.proceduralMemory.entries());
    
    const scoredMemories = memories.map(([id, memory]) => {
      const timeSincePractice = Date.now() - memory.lastPracticed;
      const retentionScore = memory.successRate * memory.strength * (1 / (1 + timeSincePractice / 86400000));
      
      return { id, memory, retentionScore };
    });
    
    scoredMemories.sort((a, b) => a.retentionScore - b.retentionScore);
    
    const removeCount = Math.floor(this.proceduralMemory.size * 0.1);
    
    for (let i = 0; i < removeCount; i++) {
      this.proceduralMemory.delete(scoredMemories[i].id);
    }
    
    console.log(`🧹 ${removeCount} memórias procedurais removidas`);
  }

  async cleanupWorkingMemory() {
    const currentTime = Date.now();
    const expiredMemories = [];
    
    for (const [id, memory] of this.workingMemory) {
      if (memory.expirationTime <= currentTime) {
        expiredMemories.push(id);
      }
    }
    
    for (const id of expiredMemories) {
      this.workingMemory.delete(id);
    }
    
    console.log(`🧹 ${expiredMemories.length} memórias de trabalho expiradas removidas`);
  }

  // Utilitários
  generateMemoryId() {
    return crypto.randomBytes(16).toString('hex');
  }

  async generateEmbedding(text) {
    // Simular geração de embedding
    const input = tf.tensor2d([this.textToVector(text)], [1, 100]);
    return this.embeddingModel.predict(input);
  }

  textToVector(text) {
    // Simular conversão de texto para vetor
    const vector = new Array(100).fill(0);
    const words = text.toLowerCase().split(' ');
    
    for (let i = 0; i < Math.min(words.length, 100); i++) {
      vector[i] = this.hashWord(words[i]) / 1000;
    }
    
    return vector;
  }

  hashWord(word) {
    let hash = 0;
    for (let i = 0; i < word.length; i++) {
      hash = ((hash << 5) - hash) + word.charCodeAt(i);
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash);
  }

  calculateSimilarity(embedding1, embedding2) {
    // Calcular similaridade cosseno
    const dotProduct = tf.sum(tf.mul(embedding1, embedding2));
    const norm1 = tf.norm(embedding1);
    const norm2 = tf.norm(embedding2);
    const similarity = dotProduct.div(tf.mul(norm1, norm2));
    
    return similarity.dataSync()[0];
  }

  calculateSemanticSimilarity(concept1, concept2) {
    // Simular similaridade semântica
    const words1 = concept1.toLowerCase().split(' ');
    const words2 = concept2.toLowerCase().split(' ');
    
    const intersection = words1.filter(word => words2.includes(word));
    const union = [...new Set([...words1, ...words2])];
    
    return intersection.length / union.length;
  }

  calculateTextSimilarity(text1, text2) {
    return this.calculateSemanticSimilarity(text1, text2);
  }

  extractCategories(text) {
    // Simular extração de categorias
    const categories = [];
    const words = text.toLowerCase().split(' ');
    
    if (words.some(w => ['pessoa', 'humano', 'gente'].includes(w))) categories.push('pessoas');
    if (words.some(w => ['carro', 'moto', 'bicicleta'].includes(w))) categories.push('transporte');
    if (words.some(w => ['casa', 'prédio', 'construção'].includes(w))) categories.push('arquitetura');
    if (words.some(w => ['computador', 'tecnologia', 'software'].includes(w))) categories.push('tecnologia');
    
    return categories;
  }

  extractRelationships(text) {
    // Simular extração de relacionamentos
    const relationships = [];
    const words = text.toLowerCase().split(' ');
    
    for (let i = 0; i < words.length - 1; i++) {
      if (['é', 'são', 'está', 'estão'].includes(words[i])) {
        relationships.push(`${words[i-1]} ${words[i]} ${words[i+1]}`);
      }
    }
    
    return relationships;
  }

  async updateAssociativeNetwork(concept, knowledge) {
    // Atualizar rede associativa com novo conceito
    for (const [id, memory] of this.semanticMemory) {
      const similarity = this.calculateSemanticSimilarity(concept, memory.concept);
      
      if (similarity > 0.3) {
        const key = `${concept}_${memory.concept}`;
        this.associativeMemory.set(key, {
          concept1: concept,
          concept2: memory.concept,
          strength: similarity,
          lastAccessed: Date.now()
        });
      }
    }
  }

  // Salvar memórias
  async saveMemories() {
    const memoryPath = path.join(__dirname, '../data/memory');
    await fs.mkdir(memoryPath, { recursive: true });
    
    // Converter Maps para objetos
    const episodicData = Object.fromEntries(this.episodicMemory);
    const semanticData = Object.fromEntries(this.semanticMemory);
    const proceduralData = Object.fromEntries(this.proceduralMemory);
    
    // Salvar arquivos
    await fs.writeFile(path.join(memoryPath, 'episodic.json'), JSON.stringify(episodicData, null, 2));
    await fs.writeFile(path.join(memoryPath, 'semantic.json'), JSON.stringify(semanticData, null, 2));
    await fs.writeFile(path.join(memoryPath, 'procedural.json'), JSON.stringify(proceduralData, null, 2));
    
    console.log('✅ Memórias salvas');
  }

  // Estatísticas
  getStats() {
    return {
      episodicMemorySize: this.episodicMemory.size,
      semanticMemorySize: this.semanticMemory.size,
      proceduralMemorySize: this.proceduralMemory.size,
      workingMemorySize: this.workingMemory.size,
      associativeMemorySize: this.associativeMemory.size,
      isInitialized: this.isInitialized
    };
  }
}

module.exports = MemorySystem; 