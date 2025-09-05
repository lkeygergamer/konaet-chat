const fs = require('fs').promises;
const path = require('path');
const axios = require('axios');
const natural = require('natural');
const tf = require('@tensorflow/tfjs');

class AILearningManager {
  constructor() {
    this.trainingData = [];
    this.learningPatterns = new Map();
    this.feedbackSystem = new Map();
    this.continuousLearning = true;
    this.dataPath = path.join(__dirname, '../data/learning');
    this.isInitialized = false;
  }

  async initialize() {
    console.log('🎓 Inicializando Gerenciador de Aprendizado Universal...');
    
    try {
      // Criar diretórios
      await this.createDirectories();
      
      // Carregar dados de treinamento existentes
      await this.loadTrainingData();
      
      // Configurar aprendizado contínuo
      await this.setupContinuousLearning();
      
      // Inicializar sistema de feedback
      await this.initializeFeedbackSystem();
      
      this.isInitialized = true;
      console.log('✅ Gerenciador de Aprendizado Universal inicializado!');
      
    } catch (error) {
      console.error('❌ Erro ao inicializar gerenciador de aprendizado:', error);
      throw error;
    }
  }

  async createDirectories() {
    const directories = [
      this.dataPath,
      path.join(this.dataPath, 'training'),
      path.join(this.dataPath, 'feedback'),
      path.join(this.dataPath, 'patterns'),
      path.join(this.dataPath, 'external'),
      path.join(this.dataPath, 'models')
    ];
    
    for (const dir of directories) {
      await fs.mkdir(dir, { recursive: true });
    }
  }

  async loadTrainingData() {
    const trainingPath = path.join(this.dataPath, 'training');
    
    try {
      const files = await fs.readdir(trainingPath);
      
      for (const file of files) {
        if (file.endsWith('.json')) {
          const filePath = path.join(trainingPath, file);
          const content = await fs.readFile(filePath, 'utf8');
          const data = JSON.parse(content);
          
          this.trainingData.push(...data);
        }
      }
      
      console.log(`📚 Dados de treinamento carregados: ${this.trainingData.length} exemplos`);
      
    } catch (error) {
      console.log('⚠️ Dados de treinamento não encontrados, criando dados universais...');
      await this.createUniversalTrainingData();
    }
  }

  async createUniversalTrainingData() {
    console.log('🌍 Criando dados de treinamento universais...');
    
    const universalData = [
      // Matemática
      {
        input: "O que é álgebra?",
        output: "Álgebra é um ramo da matemática que usa símbolos e letras para representar números e quantidades. Permite resolver equações e modelar situações do mundo real.",
        domain: "mathematics",
        confidence: 0.95
      },
      {
        input: "Como resolver uma equação quadrática?",
        output: "Para resolver ax² + bx + c = 0, use a fórmula: x = (-b ± √(b² - 4ac)) / 2a. Primeiro calcule o discriminante (b² - 4ac), depois aplique a fórmula.",
        domain: "mathematics",
        confidence: 0.90
      },
      {
        input: "Explique o teorema de Pitágoras",
        output: "O teorema de Pitágoras afirma que em um triângulo retângulo, o quadrado da hipotenusa é igual à soma dos quadrados dos catetos: a² + b² = c².",
        domain: "mathematics",
        confidence: 0.95
      },
      
      // Física
      {
        input: "O que é força?",
        output: "Força é uma interação que pode alterar o movimento de um objeto, causar deformação ou mudar a direção do movimento. É medida em Newtons (N).",
        domain: "physics",
        confidence: 0.90
      },
      {
        input: "Explique as leis de Newton",
        output: "1ª Lei: Um objeto permanece em repouso ou movimento uniforme a menos que uma força atue sobre ele. 2ª Lei: F = ma. 3ª Lei: Para toda ação há uma reação igual e oposta.",
        domain: "physics",
        confidence: 0.95
      },
      {
        input: "O que é energia?",
        output: "Energia é a capacidade de realizar trabalho. Pode ser cinética (movimento), potencial (posição), térmica, elétrica, nuclear, etc. A energia total é conservada.",
        domain: "physics",
        confidence: 0.90
      },
      
      // Programação
      {
        input: "O que é uma variável?",
        output: "Uma variável é um container para armazenar dados em memória. Tem um nome, tipo e valor. Exemplo: let nome = 'João'; const idade = 25;",
        domain: "programming",
        confidence: 0.95
      },
      {
        input: "Como funciona uma função?",
        output: "Uma função é um bloco de código reutilizável que executa uma tarefa específica. Recebe parâmetros, processa e retorna um resultado.",
        domain: "programming",
        confidence: 0.90
      },
      {
        input: "Explique o que é uma API",
        output: "API (Application Programming Interface) é uma interface que permite que diferentes sistemas se comuniquem. Define como solicitar e receber dados.",
        domain: "programming",
        confidence: 0.85
      },
      
      // Biologia
      {
        input: "O que é DNA?",
        output: "DNA (ácido desoxirribonucleico) é a molécula que carrega a informação genética. É uma dupla hélice formada por nucleotídeos (A, T, C, G).",
        domain: "biology",
        confidence: 0.95
      },
      {
        input: "Como funciona a evolução?",
        output: "A evolução é o processo de mudança nas características das espécies ao longo do tempo. Ocorre por seleção natural, mutações e adaptação ao ambiente.",
        domain: "biology",
        confidence: 0.90
      },
      
      // Química
      {
        input: "O que é uma molécula?",
        output: "Uma molécula é a menor unidade de uma substância que mantém suas propriedades químicas. É formada por átomos ligados por ligações químicas.",
        domain: "chemistry",
        confidence: 0.90
      },
      {
        input: "Explique a tabela periódica",
        output: "A tabela periódica organiza os elementos químicos por número atômico e propriedades. Elementos na mesma coluna têm propriedades similares.",
        domain: "chemistry",
        confidence: 0.85
      },
      
      // História
      {
        input: "Quem foi Albert Einstein?",
        output: "Albert Einstein foi um físico teórico que desenvolveu a teoria da relatividade. Recebeu o Nobel de Física em 1921. Sua equação E=mc² revolucionou a física.",
        domain: "history",
        confidence: 0.95
      },
      {
        input: "O que foi a Revolução Industrial?",
        output: "A Revolução Industrial foi um período de grandes mudanças tecnológicas e sociais (1760-1840). Marcou a transição de métodos manuais para máquinas.",
        domain: "history",
        confidence: 0.90
      },
      
      // Filosofia
      {
        input: "O que é filosofia?",
        output: "Filosofia é o estudo de questões fundamentais sobre existência, conhecimento, valores, razão, mente e linguagem. Busca compreender a natureza da realidade.",
        domain: "philosophy",
        confidence: 0.85
      },
      {
        input: "Quem foi Sócrates?",
        output: "Sócrates foi um filósofo grego clássico, considerado o pai da filosofia ocidental. Desenvolveu o método socrático de questionamento.",
        domain: "philosophy",
        confidence: 0.90
      },
      
      // Literatura
      {
        input: "O que é um romance?",
        output: "Um romance é uma obra de ficção em prosa, geralmente longa, que narra uma história com personagens e enredo desenvolvidos.",
        domain: "literature",
        confidence: 0.90
      },
      {
        input: "Quem foi Shakespeare?",
        output: "William Shakespeare foi um dramaturgo e poeta inglês, considerado o maior escritor da língua inglesa. Escreveu peças como Hamlet, Romeu e Julieta.",
        domain: "literature",
        confidence: 0.95
      },
      
      // Arte
      {
        input: "O que é arte?",
        output: "Arte é a expressão criativa da imaginação humana. Inclui pintura, escultura, música, literatura, dança, teatro, cinema e outras formas de expressão.",
        domain: "art",
        confidence: 0.85
      },
      {
        input: "Quem foi Leonardo da Vinci?",
        output: "Leonardo da Vinci foi um polímata italiano: pintor, escultor, arquiteto, cientista, inventor. Pintou a Mona Lisa e criou projetos inovadores.",
        domain: "art",
        confidence: 0.95
      },
      
      // Tecnologia
      {
        input: "O que é inteligência artificial?",
        output: "Inteligência artificial é a simulação de inteligência humana em máquinas. Inclui machine learning, processamento de linguagem natural e robótica.",
        domain: "technology",
        confidence: 0.90
      },
      {
        input: "Como funciona a internet?",
        output: "A internet é uma rede global de computadores conectados. Usa protocolos como TCP/IP para transmitir dados entre dispositivos.",
        domain: "technology",
        confidence: 0.85
      },
      
      // Economia
      {
        input: "O que é oferta e demanda?",
        output: "Oferta é a quantidade de um produto disponível. Demanda é a quantidade que as pessoas querem comprar. O preço se ajusta para equilibrar os dois.",
        domain: "economics",
        confidence: 0.90
      },
      {
        input: "O que é inflação?",
        output: "Inflação é o aumento geral dos preços de bens e serviços ao longo do tempo. Reduz o poder de compra da moeda.",
        domain: "economics",
        confidence: 0.85
      },
      
      // Psicologia
      {
        input: "O que é comportamento?",
        output: "Comportamento são as ações e reações observáveis de um organismo. É influenciado por fatores biológicos, psicológicos e ambientais.",
        domain: "psychology",
        confidence: 0.85
      },
      {
        input: "O que é memória?",
        output: "Memória é a capacidade de armazenar, reter e recuperar informações. Inclui memória de curto prazo, longo prazo e de trabalho.",
        domain: "psychology",
        confidence: 0.90
      },
      
      // Geografia
      {
        input: "O que é clima?",
        output: "Clima é o padrão médio de condições atmosféricas em uma região ao longo de muitos anos. Diferente do tempo, que é o estado atual.",
        domain: "geography",
        confidence: 0.90
      },
      {
        input: "O que são placas tectônicas?",
        output: "Placas tectônicas são grandes blocos da crosta terrestre que se movem sobre o manto. Seus movimentos causam terremotos e vulcões.",
        domain: "geography",
        confidence: 0.85
      },
      
      // Astronomia
      {
        input: "O que é uma galáxia?",
        output: "Uma galáxia é um sistema de estrelas, gás e poeira mantidos juntos pela gravidade. Nossa galáxia é a Via Láctea.",
        domain: "astronomy",
        confidence: 0.90
      },
      {
        input: "O que é um planeta?",
        output: "Um planeta é um corpo celeste que orbita uma estrela, tem massa suficiente para ser esférico e limpou sua órbita de outros objetos.",
        domain: "astronomy",
        confidence: 0.85
      }
    ];
    
    this.trainingData = universalData;
    await this.saveTrainingData();
    
    console.log(`✅ Dados universais criados: ${this.trainingData.length} exemplos`);
  }

  async saveTrainingData() {
    const trainingPath = path.join(this.dataPath, 'training');
    
    // Salvar por domínio
    const dataByDomain = {};
    
    for (const item of this.trainingData) {
      if (!dataByDomain[item.domain]) {
        dataByDomain[item.domain] = [];
      }
      dataByDomain[item.domain].push(item);
    }
    
    for (const [domain, data] of Object.entries(dataByDomain)) {
      const filePath = path.join(trainingPath, `${domain}.json`);
      await fs.writeFile(filePath, JSON.stringify(data, null, 2));
    }
  }

  async setupContinuousLearning() {
    console.log('🔄 Configurando aprendizado contínuo...');
    
    // Configurar aprendizado automático
    this.continuousLearning = true;
    
    // Padrões de aprendizado
    this.learningPatterns.set('concept_learning', {
      pattern: /(o que é|explique|defina|como funciona)\s+(.+)/i,
      action: 'learn_concept',
      confidence: 0.8
    });
    
    this.learningPatterns.set('example_learning', {
      pattern: /(exemplo|mostre|demonstre)\s+(.+)/i,
      action: 'learn_example',
      confidence: 0.7
    });
    
    this.learningPatterns.set('comparison_learning', {
      pattern: /(diferença|compare|versus)\s+(.+)\s+(e|com)\s+(.+)/i,
      action: 'learn_comparison',
      confidence: 0.6
    });
    
    console.log('✅ Aprendizado contínuo configurado');
  }

  async initializeFeedbackSystem() {
    console.log('📊 Inicializando sistema de feedback...');
    
    // Sistema de feedback para melhorar respostas
    this.feedbackSystem.set('positive', {
      weight: 1.1,
      threshold: 0.7
    });
    
    this.feedbackSystem.set('negative', {
      weight: 0.9,
      threshold: 0.3
    });
    
    this.feedbackSystem.set('neutral', {
      weight: 1.0,
      threshold: 0.5
    });
    
    console.log('✅ Sistema de feedback inicializado');
  }

  async learnFromInteraction(message, response, context) {
    if (!this.continuousLearning) return;
    
    try {
      // Analisar interação para aprendizado
      const learningOpportunity = this.analyzeLearningOpportunity(message, response, context);
      
      if (learningOpportunity) {
        await this.processLearningOpportunity(learningOpportunity);
      }
      
      // Aprender padrões de conversa
      await this.learnConversationPatterns(message, response, context);
      
      // Aprender preferências do usuário
      await this.learnUserPreferences(context);
      
    } catch (error) {
      console.error('❌ Erro no aprendizado da interação:', error);
    }
  }

  analyzeLearningOpportunity(message, response, context) {
    const opportunities = [];
    
    // Verificar se a resposta foi bem-sucedida
    if (response.confidence > 0.8) {
      opportunities.push({
        type: 'successful_response',
        data: { message, response, context },
        priority: 'high'
      });
    }
    
    // Verificar se há conceitos novos
    const newConcepts = this.extractNewConcepts(message, response);
    if (newConcepts.length > 0) {
      opportunities.push({
        type: 'new_concepts',
        data: { concepts: newConcepts, context },
        priority: 'medium'
      });
    }
    
    // Verificar padrões de pergunta
    for (const [patternName, pattern] of this.learningPatterns) {
      const match = message.match(pattern.pattern);
      if (match) {
        opportunities.push({
          type: pattern.action,
          data: { match, message, response, context },
          priority: 'medium'
        });
      }
    }
    
    return opportunities.length > 0 ? opportunities : null;
  }

  extractNewConcepts(message, response) {
    const concepts = [];
    
    // Extrair conceitos da mensagem
    const messageWords = message.toLowerCase().split(/\s+/);
    const responseWords = response.response.toLowerCase().split(/\s+/);
    
    // Identificar palavras que podem ser conceitos
    const potentialConcepts = messageWords.filter(word => 
      word.length > 3 && 
      !['como', 'qual', 'quem', 'onde', 'quando', 'porque', 'para', 'com', 'sem', 'sobre'].includes(word)
    );
    
    for (const concept of potentialConcepts) {
      if (!this.isKnownConcept(concept)) {
        concepts.push({
          term: concept,
          context: message,
          confidence: 0.5
        });
      }
    }
    
    return concepts;
  }

  isKnownConcept(concept) {
    // Verificar se o conceito já é conhecido
    // Implementação simplificada
    const knownConcepts = [
      'programação', 'matemática', 'física', 'química', 'biologia',
      'história', 'geografia', 'filosofia', 'arte', 'música',
      'tecnologia', 'economia', 'psicologia', 'sociologia', 'astronomia'
    ];
    
    return knownConcepts.some(known => 
      known.toLowerCase().includes(concept) || 
      concept.includes(known.toLowerCase())
    );
  }

  async processLearningOpportunity(opportunities) {
    for (const opportunity of opportunities) {
      switch (opportunity.type) {
        case 'successful_response':
          await this.learnSuccessfulResponse(opportunity.data);
          break;
        case 'new_concepts':
          await this.learnNewConcepts(opportunity.data);
          break;
        case 'learn_concept':
          await this.learnConceptPattern(opportunity.data);
          break;
        case 'learn_example':
          await this.learnExamplePattern(opportunity.data);
          break;
        case 'learn_comparison':
          await this.learnComparisonPattern(opportunity.data);
          break;
      }
    }
  }

  async learnSuccessfulResponse(data) {
    const { message, response, context } = data;
    
    // Adicionar ao conjunto de treinamento
    const trainingExample = {
      input: message,
      output: response.response,
      domain: response.knowledgeDomains?.[0] || 'general',
      confidence: response.confidence,
      context: context,
      timestamp: new Date().toISOString()
    };
    
    this.trainingData.push(trainingExample);
    
    // Salvar dados atualizados
    await this.saveTrainingData();
    
    console.log('🧠 Aprendido de resposta bem-sucedida');
  }

  async learnNewConcepts(data) {
    const { concepts, context } = data;
    
    for (const concept of concepts) {
      // Adicionar conceito à base de conhecimento
      // Em implementação real, buscaria definição em fontes externas
      console.log(`🔍 Novo conceito identificado: ${concept.term}`);
    }
  }

  async learnConceptPattern(data) {
    const { match, message, response } = data;
    
    // Aprender padrão de pergunta sobre conceitos
    const pattern = {
      type: 'concept_question',
      template: message,
      response: response.response,
      confidence: response.confidence,
      timestamp: new Date().toISOString()
    };
    
    // Salvar padrão
    await this.saveLearningPattern('concept_patterns', pattern);
  }

  async learnExamplePattern(data) {
    const { match, message, response } = data;
    
    // Aprender padrão de pergunta sobre exemplos
    const pattern = {
      type: 'example_question',
      template: message,
      response: response.response,
      confidence: response.confidence,
      timestamp: new Date().toISOString()
    };
    
    // Salvar padrão
    await this.saveLearningPattern('example_patterns', pattern);
  }

  async learnComparisonPattern(data) {
    const { match, message, response } = data;
    
    // Aprender padrão de comparação
    const pattern = {
      type: 'comparison_question',
      template: message,
      response: response.response,
      confidence: response.confidence,
      timestamp: new Date().toISOString()
    };
    
    // Salvar padrão
    await this.saveLearningPattern('comparison_patterns', pattern);
  }

  async saveLearningPattern(category, pattern) {
    const patternsPath = path.join(this.dataPath, 'patterns', `${category}.json`);
    
    try {
      let patterns = [];
      
      if (await fs.access(patternsPath).then(() => true).catch(() => false)) {
        const content = await fs.readFile(patternsPath, 'utf8');
        patterns = JSON.parse(content);
      }
      
      patterns.push(pattern);
      
      await fs.writeFile(patternsPath, JSON.stringify(patterns, null, 2));
      
    } catch (error) {
      console.error('❌ Erro ao salvar padrão:', error);
    }
  }

  async learnConversationPatterns(message, response, context) {
    // Aprender padrões de conversa
    const pattern = {
      userMessage: message,
      aiResponse: response.response,
      context: context,
      timestamp: new Date().toISOString()
    };
    
    await this.saveLearningPattern('conversation_patterns', pattern);
  }

  async learnUserPreferences(context) {
    // Aprender preferências do usuário
    if (context.userId) {
      const preferences = {
        userId: context.userId,
        topics: context.analysis?.domains || [],
        complexity: context.analysis?.complexity || 'medium',
        language: context.analysis?.language || 'portuguese',
        timestamp: new Date().toISOString()
      };
      
      await this.saveLearningPattern('user_preferences', preferences);
    }
  }

  async getTrainingData(domain = null, limit = 100) {
    if (domain) {
      return this.trainingData
        .filter(item => item.domain === domain)
        .slice(0, limit);
    }
    
    return this.trainingData.slice(0, limit);
  }

  async addTrainingExample(input, output, domain = 'general', confidence = 0.8) {
    const example = {
      input,
      output,
      domain,
      confidence,
      timestamp: new Date().toISOString()
    };
    
    this.trainingData.push(example);
    await this.saveTrainingData();
    
    console.log(`📚 Exemplo de treinamento adicionado: ${domain}`);
  }

  async getStats() {
    const stats = {
      totalTrainingExamples: this.trainingData.length,
      learningPatterns: this.learningPatterns.size,
      continuousLearning: this.continuousLearning,
      domains: {}
    };
    
    // Contar exemplos por domínio
    for (const item of this.trainingData) {
      if (!stats.domains[item.domain]) {
        stats.domains[item.domain] = 0;
      }
      stats.domains[item.domain]++;
    }
    
    return stats;
  }

  async backup() {
    const backupPath = path.join(this.dataPath, '../backup/learning');
    await fs.mkdir(backupPath, { recursive: true });
    
    // Backup dos dados de treinamento
    const trainingBackupPath = path.join(backupPath, 'training-data.json');
    await fs.writeFile(trainingBackupPath, JSON.stringify(this.trainingData, null, 2));
    
    // Backup dos padrões
    const patternsBackupPath = path.join(backupPath, 'learning-patterns.json');
    const patternsData = Object.fromEntries(this.learningPatterns);
    await fs.writeFile(patternsBackupPath, JSON.stringify(patternsData, null, 2));
    
    console.log('✅ Backup do aprendizado realizado');
  }

  async restore(backupPath) {
    const learningBackupPath = path.join(backupPath, 'learning');
    
    if (await fs.access(learningBackupPath).then(() => true).catch(() => false)) {
      // Restaurar dados de treinamento
      const trainingBackupPath = path.join(learningBackupPath, 'training-data.json');
      if (await fs.access(trainingBackupPath).then(() => true).catch(() => false)) {
        const content = await fs.readFile(trainingBackupPath, 'utf8');
        this.trainingData = JSON.parse(content);
      }
      
      // Restaurar padrões
      const patternsBackupPath = path.join(learningBackupPath, 'learning-patterns.json');
      if (await fs.access(patternsBackupPath).then(() => true).catch(() => false)) {
        const content = await fs.readFile(patternsBackupPath, 'utf8');
        const patternsData = JSON.parse(content);
        this.learningPatterns = new Map(Object.entries(patternsData));
      }
      
      console.log('✅ Aprendizado restaurado');
    }
  }
}

module.exports = AILearningManager; 