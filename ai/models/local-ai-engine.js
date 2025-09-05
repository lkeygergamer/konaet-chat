const tf = require('@tensorflow/tfjs');
const natural = require('natural');
const fs = require('fs').promises;
const path = require('path');

class LocalAIEngine {
  constructor() {
    this.model = null;
    this.tokenizer = new natural.WordTokenizer();
    this.tfidf = new natural.TfIdf();
    this.classifier = new natural.BayesClassifier();
    this.isInitialized = false;
    
    // Vocabulário expandido
    this.vocabulary = new Set();
    this.wordVectors = new Map();
    this.contextMemory = new Map();
    
    // Configurações
    this.maxSequenceLength = 512;
    this.embeddingDimension = 256;
    this.hiddenLayers = [512, 256, 128];
    this.dropoutRate = 0.3;
    
    // Base de conhecimento
    this.knowledgeBase = new Map();
    this.conversationHistory = [];
    this.responsePatterns = new Map();
  }

  async initialize() {
    console.log('🧠 Inicializando Motor de IA Local...');
    
    try {
      // Carregar base de conhecimento
      await this.loadKnowledgeBase();
      
      // Construir vocabulário
      await this.buildVocabulary();
      
      // Criar modelo neural
      await this.createModel();
      
      // Treinar classificador
      await this.trainClassifier();
      
      // Carregar padrões de resposta
      await this.loadResponsePatterns();
      
      this.isInitialized = true;
      console.log('✅ Motor de IA Local inicializado!');
      
    } catch (error) {
      console.error('❌ Erro ao inicializar Motor de IA Local:', error);
      throw error;
    }
  }

  async loadKnowledgeBase() {
    console.log('📚 Carregando base de conhecimento...');
    
    // Conhecimento geral
    this.knowledgeBase.set('general', {
      greetings: ['olá', 'oi', 'bom dia', 'boa tarde', 'boa noite', 'hello', 'hi'],
      farewells: ['tchau', 'adeus', 'até logo', 'goodbye', 'bye'],
      thanks: ['obrigado', 'obrigada', 'valeu', 'thanks', 'thank you'],
      questions: ['como', 'quando', 'onde', 'quem', 'o que', 'por que', 'how', 'when', 'where', 'who', 'what', 'why']
    });

    // Conhecimento científico
    this.knowledgeBase.set('science', {
      physics: {
        'leis de newton': 'As três leis de Newton são: 1) Inércia, 2) Força = massa × aceleração, 3) Ação e reação',
        'gravidade': 'A gravidade é uma força fundamental que atrai objetos com massa',
        'energia': 'Energia é a capacidade de realizar trabalho ou causar mudanças',
        'e=mc²': 'A famosa equação de Einstein relaciona energia (E) com massa (m) e velocidade da luz (c)'
      },
      chemistry: {
        'elementos': 'Os elementos químicos são substâncias que não podem ser decompostas',
        'moléculas': 'Moléculas são grupos de átomos ligados quimicamente',
        'reações': 'Reações químicas transformam substâncias em outras'
      },
      biology: {
        'células': 'Células são as unidades básicas da vida',
        'dna': 'DNA contém as instruções genéticas para o desenvolvimento',
        'evolução': 'Evolução é o processo de mudança ao longo do tempo'
      }
    });

    // Conhecimento matemático
    this.knowledgeBase.set('mathematics', {
      algebra: {
        'equação': 'Uma equação é uma igualdade matemática com variáveis',
        'polinômio': 'Polinômio é uma expressão com termos algébricos',
        'fatoração': 'Fatoração é decompor em fatores'
      },
      geometry: {
        'triângulo': 'Triângulo tem 3 lados e soma dos ângulos = 180°',
        'círculo': 'Círculo é o conjunto de pontos equidistantes do centro',
        'área': 'Área é a medida da superfície de uma figura'
      },
      calculus: {
        'derivada': 'Derivada mede a taxa de variação instantânea',
        'integral': 'Integral calcula a área sob uma curva',
        'limite': 'Limite é o valor que uma função se aproxima'
      }
    });

    // Conhecimento histórico
    this.knowledgeBase.set('history', {
      ancient: {
        'egito': 'Civilização antiga conhecida pelas pirâmides e faraós',
        'grécia': 'Berço da democracia e filosofia ocidental',
        'roma': 'Império que dominou grande parte da Europa'
      },
      modern: {
        'renascimento': 'Período de renovação cultural e científica',
        'revolução industrial': 'Mudança de produção artesanal para industrial',
        'guerras mundiais': 'Conflitos globais do século XX'
      }
    });

    // Conhecimento tecnológico
    this.knowledgeBase.set('technology', {
      programming: {
        'javascript': 'Linguagem de programação para web e aplicações',
        'python': 'Linguagem versátil para ciência de dados e IA',
        'java': 'Linguagem orientada a objetos e multiplataforma',
        'algoritmo': 'Sequência de passos para resolver um problema'
      },
      ai: {
        'machine learning': 'Aprendizado automático de padrões em dados',
        'neural networks': 'Redes neurais simulam o cérebro humano',
        'deep learning': 'Aprendizado profundo com múltiplas camadas'
      }
    });

    console.log('✅ Base de conhecimento carregada!');
  }

  async buildVocabulary() {
    console.log('📖 Construindo vocabulário...');
    
    // Adicionar palavras comuns
    const commonWords = [
      'eu', 'você', 'ele', 'ela', 'nós', 'eles', 'elas',
      'é', 'são', 'está', 'estão', 'ser', 'estar', 'ter', 'haver',
      'fazer', 'dizer', 'ver', 'saber', 'querer', 'poder', 'dever',
      'o', 'a', 'os', 'as', 'um', 'uma', 'uns', 'umas',
      'de', 'em', 'para', 'por', 'com', 'sem', 'sob', 'sobre',
      'e', 'ou', 'mas', 'porém', 'contudo', 'entretanto',
      'que', 'qual', 'quem', 'onde', 'quando', 'como', 'por que'
    ];

    commonWords.forEach(word => this.vocabulary.add(word.toLowerCase()));

    // Adicionar palavras da base de conhecimento
    for (const [domain, knowledge] of this.knowledgeBase) {
      if (typeof knowledge === 'object') {
        this.extractWordsFromObject(knowledge);
      }
    }

    console.log(`✅ Vocabulário construído com ${this.vocabulary.size} palavras`);
  }

  extractWordsFromObject(obj, prefix = '') {
    for (const [key, value] of Object.entries(obj)) {
      const fullKey = prefix ? `${prefix} ${key}` : key;
      
      if (typeof value === 'string') {
        const words = this.tokenizer.tokenize(value.toLowerCase());
        words.forEach(word => this.vocabulary.add(word));
      } else if (typeof value === 'object') {
        this.extractWordsFromObject(value, fullKey);
      }
    }
  }

  async createModel() {
    console.log('🤖 Criando modelo neural...');
    
    this.model = tf.sequential();
    
    // Camada de entrada
    this.model.add(tf.layers.embedding({
      inputDim: this.vocabulary.size + 1, // +1 para token desconhecido
      outputDim: this.embeddingDimension,
      inputLength: this.maxSequenceLength,
      maskZero: true
    }));
    
    // Camadas LSTM bidirecionais
    this.model.add(tf.layers.bidirectional({
      layer: tf.layers.lstm({
        units: this.hiddenLayers[0],
        returnSequences: true,
        dropout: this.dropoutRate
      })
    }));
    
    this.model.add(tf.layers.bidirectional({
      layer: tf.layers.lstm({
        units: this.hiddenLayers[1],
        returnSequences: false,
        dropout: this.dropoutRate
      })
    }));
    
    // Camadas densas
    this.hiddenLayers.slice(1).forEach(units => {
      this.model.add(tf.layers.dense({
        units,
        activation: 'relu',
        dropout: this.dropoutRate
      }));
    });
    
    // Camada de saída
    this.model.add(tf.layers.dense({
      units: this.vocabulary.size,
      activation: 'softmax'
    }));
    
    // Compilar modelo
    this.model.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'categoricalCrossentropy',
      metrics: ['accuracy']
    });
    
    console.log('✅ Modelo neural criado!');
  }

  async trainClassifier() {
    console.log('🎓 Treinando classificador...');
    
    // Exemplos de treinamento
    const trainingData = [
      { text: 'olá', category: 'greeting' },
      { text: 'oi', category: 'greeting' },
      { text: 'bom dia', category: 'greeting' },
      { text: 'boa tarde', category: 'greeting' },
      { text: 'boa noite', category: 'greeting' },
      { text: 'tchau', category: 'farewell' },
      { text: 'adeus', category: 'farewell' },
      { text: 'até logo', category: 'farewell' },
      { text: 'obrigado', category: 'thanks' },
      { text: 'obrigada', category: 'thanks' },
      { text: 'valeu', category: 'thanks' },
      { text: 'como você está?', category: 'question' },
      { text: 'o que é isso?', category: 'question' },
      { text: 'quando isso aconteceu?', category: 'question' },
      { text: 'onde você mora?', category: 'question' },
      { text: 'quem é você?', category: 'question' },
      { text: 'por que isso acontece?', category: 'question' },
      { text: 'explique a gravidade', category: 'science' },
      { text: 'o que é energia?', category: 'science' },
      { text: 'como funciona a evolução?', category: 'science' },
      { text: 'resolva esta equação', category: 'mathematics' },
      { text: 'calcule a área', category: 'mathematics' },
      { text: 'o que é uma derivada?', category: 'mathematics' },
      { text: 'conte sobre o Egito antigo', category: 'history' },
      { text: 'o que foi a revolução industrial?', category: 'history' },
      { text: 'explique JavaScript', category: 'technology' },
      { text: 'o que é machine learning?', category: 'technology' }
    ];
    
    // Treinar classificador
    trainingData.forEach(item => {
      this.classifier.addDocument(item.text.toLowerCase(), item.category);
    });
    
    this.classifier.train();
    console.log('✅ Classificador treinado!');
  }

  async loadResponsePatterns() {
    console.log('📝 Carregando padrões de resposta...');
    
    this.responsePatterns.set('greeting', [
      'Olá! Como posso ajudá-lo hoje?',
      'Oi! É um prazer conversar com você!',
      'Bom dia! Como você está?',
      'Boa tarde! Em que posso ser útil?',
      'Boa noite! Como posso ajudá-lo?'
    ]);
    
    this.responsePatterns.set('farewell', [
      'Até logo! Foi um prazer conversar com você!',
      'Tchau! Volte sempre!',
      'Adeus! Tenha um ótimo dia!',
      'Até a próxima! Espero ter ajudado!'
    ]);
    
    this.responsePatterns.set('thanks', [
      'De nada! Fico feliz em ajudar!',
      'Por nada! É um prazer!',
      'Disponha! Estou aqui para isso!',
      'Que bom que pude ajudar!'
    ]);
    
    this.responsePatterns.set('question', [
      'Essa é uma ótima pergunta! Deixe-me pensar...',
      'Interessante! Vou analisar isso...',
      'Boa pergunta! Deixe-me explicar...',
      'Vou tentar responder da melhor forma possível...'
    ]);
    
    this.responsePatterns.set('science', [
      'Na ciência, isso é muito interessante!',
      'Do ponto de vista científico...',
      'Baseado no conhecimento científico...',
      'Segundo as leis da ciência...'
    ]);
    
    this.responsePatterns.set('mathematics', [
      'Matematicamente falando...',
      'Vamos resolver isso passo a passo...',
      'Na matemática, isso funciona assim...',
      'Deixe-me calcular isso para você...'
    ]);
    
    this.responsePatterns.set('history', [
      'Historicamente, isso aconteceu assim...',
      'Ao longo da história...',
      'No contexto histórico...',
      'Baseado nos registros históricos...'
    ]);
    
    this.responsePatterns.set('technology', [
      'Na tecnologia, isso funciona assim...',
      'Do ponto de vista tecnológico...',
      'Na área da tecnologia...',
      'Com base na tecnologia atual...'
    ]);
    
    console.log('✅ Padrões de resposta carregados!');
  }

  async processQuery(query, context = {}) {
    if (!this.isInitialized) {
      throw new Error('Motor de IA Local não inicializado');
    }

    console.log(`🧠 Processando query: "${query}"`);
    
    try {
      // 1. Pré-processamento
      const processedQuery = this.preprocessQuery(query);
      
      // 2. Classificação
      const category = this.classifyQuery(processedQuery);
      
      // 3. Busca de conhecimento
      const knowledge = this.searchKnowledge(processedQuery, category);
      
      // 4. Geração de resposta
      const response = await this.generateResponse(processedQuery, category, knowledge, context);
      
      // 5. Pós-processamento
      const finalResponse = this.postprocessResponse(response, context);
      
      // 6. Atualizar histórico
      this.updateConversationHistory(query, finalResponse);
      
      return {
        text: finalResponse,
        confidence: this.calculateConfidence(category, knowledge),
        category,
        knowledge: knowledge ? 'encontrado' : 'não encontrado',
        processingTime: Date.now(),
        model: 'LocalAIEngine'
      };
      
    } catch (error) {
      console.error('❌ Erro no processamento:', error);
      return {
        text: 'Desculpe, tive um problema técnico. Pode reformular sua pergunta?',
        confidence: 0.1,
        category: 'error',
        error: error.message
      };
    }
  }

  preprocessQuery(query) {
    // Normalizar texto
    let processed = query.toLowerCase().trim();
    
    // Remover pontuação excessiva
    processed = processed.replace(/[^\w\s]/g, ' ');
    
    // Remover espaços extras
    processed = processed.replace(/\s+/g, ' ');
    
    // Tokenizar
    const tokens = this.tokenizer.tokenize(processed);
    
    return {
      original: query,
      normalized: processed,
      tokens,
      length: tokens.length
    };
  }

  classifyQuery(processedQuery) {
    const classification = this.classifier.classify(processedQuery.normalized);
    
    // Análise adicional baseada em palavras-chave
    const keywords = {
      greeting: ['olá', 'oi', 'bom dia', 'boa tarde', 'boa noite', 'hello', 'hi'],
      farewell: ['tchau', 'adeus', 'até logo', 'goodbye', 'bye'],
      thanks: ['obrigado', 'obrigada', 'valeu', 'thanks', 'thank you'],
      question: ['como', 'quando', 'onde', 'quem', 'o que', 'por que', 'explique', 'conte'],
      science: ['ciência', 'física', 'química', 'biologia', 'gravidade', 'energia', 'evolução'],
      mathematics: ['matemática', 'calcular', 'equação', 'área', 'derivada', 'integral'],
      history: ['história', 'histórico', 'antigo', 'passado', 'egito', 'grécia', 'roma'],
      technology: ['tecnologia', 'programação', 'javascript', 'python', 'algoritmo', 'ia']
    };
    
    for (const [category, words] of Object.entries(keywords)) {
      if (words.some(word => processedQuery.normalized.includes(word))) {
        return category;
      }
    }
    
    return classification || 'general';
  }

  searchKnowledge(processedQuery, category) {
    // Buscar na base de conhecimento específica
    const domainKnowledge = this.knowledgeBase.get(category);
    if (!domainKnowledge) return null;
    
    // Buscar por correspondências
    for (const [key, value] of Object.entries(domainKnowledge)) {
      if (typeof value === 'string') {
        if (processedQuery.tokens.some(token => key.includes(token))) {
          return { key, value, source: category };
        }
      } else if (typeof value === 'object') {
        const subResult = this.searchInSubdomain(value, processedQuery);
        if (subResult) {
          return { ...subResult, source: category };
        }
      }
    }
    
    return null;
  }

  searchInSubdomain(subdomain, processedQuery) {
    for (const [key, value] of Object.entries(subdomain)) {
      if (typeof value === 'string') {
        if (processedQuery.tokens.some(token => key.includes(token) || value.includes(token))) {
          return { key, value };
        }
      }
    }
    return null;
  }

  async generateResponse(processedQuery, category, knowledge, context) {
    // Se temos conhecimento específico, usar ele
    if (knowledge) {
      return this.generateKnowledgeBasedResponse(knowledge, category);
    }
    
    // Se é uma categoria conhecida, usar padrões
    if (this.responsePatterns.has(category)) {
      const patterns = this.responsePatterns.get(category);
      const randomPattern = patterns[Math.floor(Math.random() * patterns.length)];
      return randomPattern;
    }
    
    // Gerar resposta genérica
    return this.generateGenericResponse(processedQuery, category);
  }

  generateKnowledgeBasedResponse(knowledge, category) {
    const patterns = this.responsePatterns.get(category) || ['Interessante!'];
    const pattern = patterns[Math.floor(Math.random() * patterns.length)];
    
    return `${pattern} ${knowledge.value}`;
  }

  generateGenericResponse(processedQuery, category) {
    const responses = [
      'Essa é uma pergunta interessante! Deixe-me pensar sobre isso...',
      'Vou tentar ajudar você com isso...',
      'Essa é uma boa questão! Deixe-me analisar...',
      'Interessante! Vou tentar responder da melhor forma possível...'
    ];
    
    return responses[Math.floor(Math.random() * responses.length)];
  }

  postprocessResponse(response, context) {
    // Personalizar resposta baseada no contexto
    if (context.userName) {
      response = response.replace(/você/g, context.userName);
    }
    
    // Adicionar emojis baseados no tom
    if (response.includes('prazer') || response.includes('feliz')) {
      response += ' 😊';
    } else if (response.includes('interessante') || response.includes('interessante')) {
      response += ' 🤔';
    } else if (response.includes('ajudar')) {
      response += ' 💪';
    }
    
    return response;
  }

  updateConversationHistory(query, response) {
    this.conversationHistory.push({
      query,
      response,
      timestamp: new Date().toISOString()
    });
    
    // Manter apenas as últimas 100 conversas
    if (this.conversationHistory.length > 100) {
      this.conversationHistory = this.conversationHistory.slice(-100);
    }
  }

  calculateConfidence(category, knowledge) {
    let confidence = 0.5; // Base
    
    // Aumentar confiança se temos conhecimento específico
    if (knowledge) {
      confidence += 0.3;
    }
    
    // Aumentar confiança para categorias bem definidas
    if (['greeting', 'farewell', 'thanks'].includes(category)) {
      confidence += 0.2;
    }
    
    return Math.min(confidence, 1.0);
  }

  getStats() {
    return {
      vocabularySize: this.vocabulary.size,
      knowledgeDomains: this.knowledgeBase.size,
      conversationHistory: this.conversationHistory.length,
      responsePatterns: this.responsePatterns.size,
      isInitialized: this.isInitialized
    };
  }
}

module.exports = LocalAIEngine; 