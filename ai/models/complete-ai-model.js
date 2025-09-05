const tf = require('@tensorflow/tfjs');
const natural = require('natural');
const fs = require('fs').promises;
const path = require('path');

class CompleteAIModel {
  constructor() {
    this.model = null;
    this.tokenizer = new natural.WordTokenizer();
    this.knowledgeBase = new Map();
    this.context = new Map();
    this.memory = new Map();
    this.skills = new Map();
    this.isInitialized = false;
  }

  // Inicializar IA completa
  async initialize() {
    console.log('🧠 Inicializando IA Completa Konaet...');
    
    try {
      // Carregar modelo treinado
      await this.loadTrainedModel();
      
      // Carregar base de conhecimento
      await this.loadKnowledgeBase();
      
      // Carregar habilidades
      await this.loadSkills();
      
      // Inicializar memória
      await this.initializeMemory();
      
      this.isInitialized = true;
      console.log('✅ IA Completa inicializada com sucesso!');
      
    } catch (error) {
      console.error('❌ Erro ao inicializar IA:', error);
      throw error;
    }
  }

  // Carregar modelo treinado
  async loadTrainedModel() {
    try {
      const modelPath = path.join(__dirname, '../trained-models/complete-ai-model.json');
      this.model = await tf.loadLayersModel(`file://${modelPath}`);
      console.log('✅ Modelo treinado carregado');
    } catch (error) {
      console.log('⚠️ Modelo não encontrado, criando novo...');
      await this.createNewModel();
    }
  }

  // Criar novo modelo
  async createNewModel() {
    const vocabSize = 10000;
    const embeddingDim = 256;
    const lstmUnits = 512;

    this.model = tf.sequential({
      layers: [
        // Camada de entrada
        tf.layers.embedding({
          inputDim: vocabSize,
          outputDim: embeddingDim,
          inputLength: 100
        }),
        
        // Camadas LSTM bidirecionais
        tf.layers.bidirectional({
          layer: tf.layers.lstm({
            units: lstmUnits,
            returnSequences: true
          })
        }),
        
        tf.layers.bidirectional({
          layer: tf.layers.lstm({
            units: lstmUnits
          })
        }),
        
        // Camadas densas
        tf.layers.dense({
          units: 1024,
          activation: 'relu'
        }),
        
        tf.layers.dropout(0.3),
        
        tf.layers.dense({
          units: 512,
          activation: 'relu'
        }),
        
        tf.layers.dropout(0.3),
        
        // Camada de saída
        tf.layers.dense({
          units: vocabSize,
          activation: 'softmax'
        })
      ]
    });

    // Compilar modelo
    this.model.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'categoricalCrossentropy',
      metrics: ['accuracy']
    });

    console.log('✅ Novo modelo criado');
  }

  // Carregar base de conhecimento
  async loadKnowledgeBase() {
    const knowledgePath = path.join(__dirname, '../knowledge');
    
    try {
      const domains = await fs.readdir(knowledgePath);
      
      for (const domain of domains) {
        const domainPath = path.join(knowledgePath, domain);
        const stat = await fs.stat(domainPath);
        
        if (stat.isDirectory()) {
          const knowledge = await this.loadDomainKnowledge(domainPath);
          this.knowledgeBase.set(domain, knowledge);
          console.log(`📚 Conhecimento carregado: ${domain}`);
        }
      }
    } catch (error) {
      console.log('⚠️ Base de conhecimento não encontrada, criando...');
      await this.createKnowledgeBase();
    }
  }

  // Carregar conhecimento de um domínio
  async loadDomainKnowledge(domainPath) {
    const knowledge = {
      concepts: new Map(),
      rules: new Map(),
      examples: new Map(),
      patterns: new Map()
    };

    try {
      const files = await fs.readdir(domainPath);
      
      for (const file of files) {
        if (file.endsWith('.json')) {
          const filePath = path.join(domainPath, file);
          const content = await fs.readFile(filePath, 'utf8');
          const data = JSON.parse(content);
          
          const category = file.replace('.json', '');
          knowledge[category] = new Map(Object.entries(data));
        }
      }
    } catch (error) {
      console.log(`⚠️ Erro ao carregar domínio ${domainPath}:`, error);
    }

    return knowledge;
  }

  // Criar base de conhecimento
  async createKnowledgeBase() {
    const knowledgePath = path.join(__dirname, '../knowledge');
    await fs.mkdir(knowledgePath, { recursive: true });

    // Criar domínios de conhecimento
    const domains = [
      'programming',
      'mathematics',
      'science',
      'languages',
      'logic',
      'creativity',
      'technology',
      'business',
      'arts',
      'philosophy'
    ];

    for (const domain of domains) {
      await this.createDomainKnowledge(domain);
    }
  }

  // Criar conhecimento de um domínio
  async createDomainKnowledge(domain) {
    const domainPath = path.join(__dirname, '../knowledge', domain);
    await fs.mkdir(domainPath, { recursive: true });

    // Criar arquivos de conhecimento base
    const knowledgeFiles = {
      'concepts.json': this.getDomainConcepts(domain),
      'rules.json': this.getDomainRules(domain),
      'examples.json': this.getDomainExamples(domain),
      'patterns.json': this.getDomainPatterns(domain)
    };

    for (const [filename, content] of Object.entries(knowledgeFiles)) {
      const filePath = path.join(domainPath, filename);
      await fs.writeFile(filePath, JSON.stringify(content, null, 2));
    }
  }

  // Obter conceitos de um domínio
  getDomainConcepts(domain) {
    const concepts = {
      programming: {
        'variable': 'Container para armazenar dados',
        'function': 'Bloco de código reutilizável',
        'class': 'Template para criar objetos',
        'algorithm': 'Sequência de passos para resolver problema',
        'data_structure': 'Forma organizada de armazenar dados'
      },
      mathematics: {
        'algebra': 'Ramo da matemática que usa símbolos',
        'calculus': 'Estudo de mudanças contínuas',
        'geometry': 'Estudo de formas e espaços',
        'statistics': 'Coleta e análise de dados',
        'probability': 'Medida de incerteza'
      },
      science: {
        'physics': 'Estudo da matéria e energia',
        'chemistry': 'Estudo das substâncias',
        'biology': 'Estudo da vida',
        'astronomy': 'Estudo do universo',
        'geology': 'Estudo da Terra'
      }
    };

    return concepts[domain] || {};
  }

  // Obter regras de um domínio
  getDomainRules(domain) {
    const rules = {
      programming: {
        'naming': 'Use nomes descritivos para variáveis e funções',
        'structure': 'Organize código em funções e classes',
        'documentation': 'Comente seu código',
        'testing': 'Teste seu código antes de usar',
        'optimization': 'Otimize apenas quando necessário'
      },
      mathematics: {
        'order_of_operations': 'Respeite a ordem: parênteses, potências, multiplicação/divisão, adição/subtração',
        'properties': 'Use propriedades comutativa, associativa e distributiva',
        'equations': 'Mantenha igualdade ao manipular equações',
        'functions': 'Verifique domínio e imagem de funções'
      }
    };

    return rules[domain] || {};
  }

  // Obter exemplos de um domínio
  getDomainExamples(domain) {
    const examples = {
      programming: {
        'hello_world': {
          'javascript': 'console.log("Hello, World!");',
          'python': 'print("Hello, World!")',
          'java': 'System.out.println("Hello, World!");'
        },
        'function': {
          'javascript': 'function add(a, b) { return a + b; }',
          'python': 'def add(a, b): return a + b',
          'java': 'public int add(int a, int b) { return a + b; }'
        }
      }
    };

    return examples[domain] || {};
  }

  // Obter padrões de um domínio
  getDomainPatterns(domain) {
    const patterns = {
      programming: {
        'singleton': 'Garantir uma única instância de uma classe',
        'factory': 'Criar objetos sem especificar classe exata',
        'observer': 'Notificar mudanças para dependentes',
        'strategy': 'Definir família de algoritmos intercambiáveis'
      }
    };

    return patterns[domain] || {};
  }

  // Carregar habilidades
  async loadSkills() {
    const skills = {
      'programming': {
        'languages': ['JavaScript', 'Python', 'Java', 'C++', 'Go', 'Rust'],
        'frameworks': ['React', 'Node.js', 'Express', 'Django', 'Flask'],
        'databases': ['MongoDB', 'PostgreSQL', 'MySQL', 'Redis'],
        'tools': ['Git', 'Docker', 'VS Code', 'IntelliJ']
      },
      'mathematics': {
        'algebra': ['Linear', 'Abstract', 'Boolean'],
        'calculus': ['Differential', 'Integral', 'Multivariable'],
        'statistics': ['Descriptive', 'Inferential', 'Bayesian'],
        'geometry': ['Euclidean', 'Analytic', 'Differential']
      },
      'languages': {
        'natural': ['Portuguese', 'English', 'Spanish', 'French'],
        'programming': ['JavaScript', 'Python', 'SQL', 'HTML/CSS'],
        'formal': ['Logic', 'Mathematics', 'Music']
      },
      'creativity': {
        'problem_solving': ['Analytical', 'Creative', 'Systematic'],
        'design': ['UI/UX', 'Graphic', 'Architecture'],
        'writing': ['Technical', 'Creative', 'Academic']
      }
    };

    for (const [category, skillSet] of Object.entries(skills)) {
      this.skills.set(category, skillSet);
    }

    console.log('✅ Habilidades carregadas');
  }

  // Inicializar memória
  async initializeMemory() {
    this.memory.set('conversations', new Map());
    this.memory.set('learned_concepts', new Map());
    this.memory.set('user_preferences', new Map());
    this.memory.set('context_history', []);
    
    console.log('✅ Memória inicializada');
  }

  // Processar mensagem
  async processMessage(message, userId = 'default') {
    if (!this.isInitialized) {
      throw new Error('IA não foi inicializada');
    }

    try {
      // Análise da mensagem
      const analysis = await this.analyzeMessage(message);
      
      // Construir contexto
      const context = await this.buildContext(analysis, userId);
      
      // Gerar resposta
      const response = await this.generateResponse(context);
      
      // Atualizar memória
      await this.updateMemory(userId, message, response, context);
      
      return {
        response: response,
        analysis: analysis,
        confidence: context.confidence,
        knowledge_domains: context.domains
      };
      
    } catch (error) {
      console.error('❌ Erro ao processar mensagem:', error);
      return {
        response: 'Desculpe, tive um problema ao processar sua mensagem. Pode tentar novamente?',
        error: error.message
      };
    }
  }

  // Analisar mensagem
  async analyzeMessage(message) {
    const tokens = this.tokenizer.tokenize(message.toLowerCase());
    
    return {
      tokens: tokens,
      intent: await this.detectIntent(tokens),
      entities: await this.extractEntities(tokens),
      sentiment: await this.analyzeSentiment(tokens),
      language: await this.detectLanguage(message),
      complexity: await this.assessComplexity(tokens),
      domains: await this.identifyDomains(tokens)
    };
  }

  // Detectar intenção
  async detectIntent(tokens) {
    const intents = {
      'question': ['como', 'o que', 'quando', 'onde', 'quem', 'por que', 'qual'],
      'request': ['pode', 'poderia', 'gostaria', 'preciso', 'quero'],
      'statement': ['é', 'são', 'está', 'estão', 'tenho', 'fiz'],
      'command': ['faça', 'execute', 'crie', 'mostre', 'explique']
    };

    for (const [intent, keywords] of Object.entries(intents)) {
      if (keywords.some(keyword => tokens.includes(keyword))) {
        return intent;
      }
    }

    return 'conversation';
  }

  // Extrair entidades
  async extractEntities(tokens) {
    const entities = [];
    
    // Detectar linguagens de programação
    const programmingLanguages = ['javascript', 'python', 'java', 'c++', 'go', 'rust'];
    for (const token of tokens) {
      if (programmingLanguages.includes(token)) {
        entities.push({ type: 'programming_language', value: token });
      }
    }

    // Detectar conceitos técnicos
    const technicalConcepts = ['api', 'database', 'framework', 'algorithm', 'function'];
    for (const token of tokens) {
      if (technicalConcepts.includes(token)) {
        entities.push({ type: 'technical_concept', value: token });
      }
    }

    return entities;
  }

  // Analisar sentimento
  async analyzeSentiment(tokens) {
    const positiveWords = ['bom', 'ótimo', 'excelente', 'legal', 'gosto', 'adoro'];
    const negativeWords = ['ruim', 'péssimo', 'horrível', 'odeio', 'não gosto'];
    
    let score = 0;
    
    for (const token of tokens) {
      if (positiveWords.includes(token)) score += 1;
      if (negativeWords.includes(token)) score -= 1;
    }
    
    if (score > 0) return 'positive';
    if (score < 0) return 'negative';
    return 'neutral';
  }

  // Detectar idioma
  async detectLanguage(message) {
    const portugueseWords = ['como', 'que', 'para', 'com', 'não', 'sim'];
    const englishWords = ['how', 'what', 'for', 'with', 'no', 'yes'];
    
    let ptScore = 0;
    let enScore = 0;
    
    for (const word of portugueseWords) {
      if (message.toLowerCase().includes(word)) ptScore++;
    }
    
    for (const word of englishWords) {
      if (message.toLowerCase().includes(word)) enScore++;
    }
    
    return ptScore > enScore ? 'portuguese' : 'english';
  }

  // Avaliar complexidade
  async assessComplexity(tokens) {
    const wordCount = tokens.length;
    const avgWordLength = tokens.reduce((sum, token) => sum + token.length, 0) / wordCount;
    
    if (wordCount < 5 && avgWordLength < 4) return 'simple';
    if (wordCount < 10 && avgWordLength < 6) return 'medium';
    return 'complex';
  }

  // Identificar domínios
  async identifyDomains(tokens) {
    const domains = [];
    
    // Programação
    const programmingKeywords = ['código', 'programa', 'função', 'variável', 'api', 'database'];
    if (tokens.some(token => programmingKeywords.includes(token))) {
      domains.push('programming');
    }
    
    // Matemática
    const mathKeywords = ['cálculo', 'equação', 'número', 'matemática', 'álgebra'];
    if (tokens.some(token => mathKeywords.includes(token))) {
      domains.push('mathematics');
    }
    
    // Ciência
    const scienceKeywords = ['ciência', 'experimento', 'pesquisa', 'teoria'];
    if (tokens.some(token => scienceKeywords.includes(token))) {
      domains.push('science');
    }
    
    return domains.length > 0 ? domains : ['general'];
  }

  // Construir contexto
  async buildContext(analysis, userId) {
    const userMemory = this.memory.get('conversations').get(userId) || [];
    const userPreferences = this.memory.get('user_preferences').get(userId) || {};
    
    return {
      analysis: analysis,
      user_memory: userMemory.slice(-5), // Últimas 5 conversas
      user_preferences: userPreferences,
      knowledge_domains: analysis.domains,
      confidence: this.calculateConfidence(analysis),
      timestamp: new Date().toISOString()
    };
  }

  // Calcular confiança
  calculateConfidence(analysis) {
    let confidence = 0.5; // Base
    
    // Aumentar confiança baseado na clareza da intenção
    if (analysis.intent !== 'conversation') confidence += 0.2;
    
    // Aumentar confiança baseado na identificação de domínios
    if (analysis.domains.length > 0) confidence += 0.2;
    
    // Aumentar confiança baseado na complexidade adequada
    if (analysis.complexity === 'medium') confidence += 0.1;
    
    return Math.min(confidence, 1.0);
  }

  // Gerar resposta
  async generateResponse(context) {
    const { analysis, knowledge_domains, confidence } = context;
    
    // Buscar resposta na base de conhecimento
    const knowledgeResponse = await this.getKnowledgeResponse(analysis, knowledge_domains);
    
    if (knowledgeResponse && confidence > 0.7) {
      return knowledgeResponse;
    }
    
    // Gerar resposta usando o modelo
    const modelResponse = await this.generateModelResponse(analysis);
    
    return modelResponse || this.getFallbackResponse(analysis);
  }

  // Obter resposta da base de conhecimento
  async getKnowledgeResponse(analysis, domains) {
    for (const domain of domains) {
      const domainKnowledge = this.knowledgeBase.get(domain);
      if (domainKnowledge) {
        // Buscar em conceitos
        for (const [concept, definition] of domainKnowledge.concepts) {
          if (analysis.tokens.includes(concept)) {
            return `Sobre ${concept}: ${definition}`;
          }
        }
        
        // Buscar em exemplos
        for (const [example, code] of domainKnowledge.examples) {
          if (analysis.tokens.includes(example)) {
            return `Exemplo de ${example}: ${JSON.stringify(code)}`;
          }
        }
      }
    }
    
    return null;
  }

  // Gerar resposta do modelo
  async generateModelResponse(analysis) {
    try {
      // Preparar input para o modelo
      const input = this.prepareModelInput(analysis);
      
      // Fazer predição
      const prediction = await this.model.predict(input);
      
      // Decodificar resposta
      const response = this.decodeModelResponse(prediction);
      
      return response;
    } catch (error) {
      console.error('Erro ao gerar resposta do modelo:', error);
      return null;
    }
  }

  // Preparar input do modelo
  prepareModelInput(analysis) {
    // Converter tokens para números (simplificado)
    const tokenIds = analysis.tokens.map(token => 
      token.charCodeAt(0) % 1000 // Simplificação para exemplo
    );
    
    // Padding para tamanho fixo
    while (tokenIds.length < 100) {
      tokenIds.push(0);
    }
    
    return tf.tensor2d([tokenIds.slice(0, 100)]);
  }

  // Decodificar resposta do modelo
  decodeModelResponse(prediction) {
    // Simplificado - em implementação real seria mais complexo
    const responseTemplates = [
      "Entendo sua pergunta sobre {topic}. Deixe-me explicar...",
      "Interessante! Sobre {topic}, posso te ajudar com...",
      "Ótima pergunta! {topic} é um assunto fascinante...",
      "Vou te explicar sobre {topic} de forma clara...",
      "Sobre {topic}, aqui está o que você precisa saber..."
    ];
    
    const randomTemplate = responseTemplates[Math.floor(Math.random() * responseTemplates.length)];
    const topic = this.getMainTopic();
    
    return randomTemplate.replace('{topic}', topic);
  }

  // Obter tópico principal
  getMainTopic() {
    const topics = ['programação', 'tecnologia', 'matemática', 'ciência', 'criatividade'];
    return topics[Math.floor(Math.random() * topics.length)];
  }

  // Obter resposta de fallback
  getFallbackResponse(analysis) {
    const fallbacks = {
      'question': 'Essa é uma pergunta interessante! Pode reformular para eu entender melhor?',
      'request': 'Gostaria de te ajudar com isso. Pode dar mais detalhes?',
      'statement': 'Interessante! O que mais você gostaria de saber sobre isso?',
      'command': 'Vou tentar ajudar com isso. Pode especificar melhor o que precisa?',
      'conversation': 'Continue! Estou aqui para conversar e ajudar.'
    };
    
    return fallbacks[analysis.intent] || fallbacks['conversation'];
  }

  // Atualizar memória
  async updateMemory(userId, message, response, context) {
    // Atualizar conversas
    const conversations = this.memory.get('conversations');
    if (!conversations.has(userId)) {
      conversations.set(userId, []);
    }
    
    const userConversations = conversations.get(userId);
    userConversations.push({
      message,
      response,
      context,
      timestamp: new Date().toISOString()
    });
    
    // Manter apenas últimas 50 conversas
    if (userConversations.length > 50) {
      userConversations.splice(0, userConversations.length - 50);
    }
    
    // Atualizar histórico de contexto
    const contextHistory = this.memory.get('context_history');
    contextHistory.push({
      userId,
      context,
      timestamp: new Date().toISOString()
    });
    
    // Manter apenas últimos 100 contextos
    if (contextHistory.length > 100) {
      contextHistory.splice(0, contextHistory.length - 100);
    }
  }

  // Aprender novo conceito
  async learnConcept(domain, concept, definition, examples = []) {
    if (!this.knowledgeBase.has(domain)) {
      this.knowledgeBase.set(domain, {
        concepts: new Map(),
        rules: new Map(),
        examples: new Map(),
        patterns: new Map()
      });
    }
    
    const domainKnowledge = this.knowledgeBase.get(domain);
    domainKnowledge.concepts.set(concept, definition);
    
    if (examples.length > 0) {
      domainKnowledge.examples.set(concept, examples);
    }
    
    console.log(`🧠 Novo conceito aprendido: ${concept} em ${domain}`);
  }

  // Salvar modelo treinado
  async saveModel() {
    const modelPath = path.join(__dirname, '../trained-models');
    await fs.mkdir(modelPath, { recursive: true });
    
    await this.model.save(`file://${modelPath}/complete-ai-model`);
    console.log('✅ Modelo salvo com sucesso');
  }

  // Salvar base de conhecimento
  async saveKnowledgeBase() {
    const knowledgePath = path.join(__dirname, '../knowledge');
    
    for (const [domain, knowledge] of this.knowledgeBase) {
      const domainPath = path.join(knowledgePath, domain);
      await fs.mkdir(domainPath, { recursive: true });
      
      for (const [category, data] of Object.entries(knowledge)) {
        const filePath = path.join(domainPath, `${category}.json`);
        const jsonData = Object.fromEntries(data);
        await fs.writeFile(filePath, JSON.stringify(jsonData, null, 2));
      }
    }
    
    console.log('✅ Base de conhecimento salva');
  }

  // Obter estatísticas da IA
  getStats() {
    return {
      isInitialized: this.isInitialized,
      knowledgeDomains: Array.from(this.knowledgeBase.keys()),
      skills: Array.from(this.skills.keys()),
      memorySize: {
        conversations: this.memory.get('conversations').size,
        contextHistory: this.memory.get('context_history').length
      },
      modelInfo: this.model ? {
        layers: this.model.layers.length,
        trainableParams: this.model.countParams()
      } : null
    };
  }
}

module.exports = CompleteAIModel; 