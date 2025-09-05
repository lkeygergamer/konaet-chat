const readline = require('readline');

// Importar apenas os módulos que já existem
const CreativityEngine = require('../ai/models/creativity-engine');
const AnalogyEngine = require('../ai/models/analogy-engine');
const ExplanationEngine = require('../ai/models/explanation-engine');
const ApplicationEngine = require('../ai/models/application-engine');
const ReasoningEngine = require('../ai/models/reasoning-engine');
const EthicsEngine = require('../ai/services/ethics-engine');
const ConsciousnessManager = require('../ai/services/consciousness-manager');

class SimpleTerminalChat {
  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    this.userId = 'terminal-user';
    this.conversationHistory = [];
    
    // Inicializar módulos
    this.creativity = new CreativityEngine();
    this.analogy = new AnalogyEngine();
    this.explanation = new ExplanationEngine();
    this.application = new ApplicationEngine();
    this.reasoning = new ReasoningEngine();
    this.ethics = new EthicsEngine();
    this.consciousness = new ConsciousnessManager();
  }

  async initialize() {
    console.log('🤖 Inicializando IA Local Konaet (Versão Simplificada)...');
    try {
      await this.creativity.initialize();
      await this.analogy.initialize();
      await this.explanation.initialize();
      await this.application.initialize();
      await this.reasoning.initialize();
      await this.ethics.initialize();
      await this.consciousness.initialize();
      
      console.log('✅ IA Local inicializada com sucesso!');
      console.log('🎯 Sistema pronto para conversa.');
      console.log('💡 Digite "ajuda" para ver comandos disponíveis.');
      console.log('🚪 Digite "sair" para encerrar.\n');
    } catch (error) {
      console.error('❌ Erro ao inicializar IA:', error);
      process.exit(1);
    }
  }

  async startChat() {
    console.log('👋 Olá! Sou a IA Local Konaet. Como posso ajudá-lo hoje?\n');
    this.askQuestion();
  }

  askQuestion() {
    this.rl.question('🤔 Você: ', async (input) => {
      if (input.toLowerCase() === 'sair') {
        console.log('👋 Até logo! Obrigado por conversar comigo!');
        this.rl.close();
        return;
      }

      if (input.toLowerCase() === 'ajuda') {
        this.showHelp();
        this.askQuestion();
        return;
      }

      if (input.toLowerCase() === 'limpar') {
        this.conversationHistory = [];
        console.log('🧹 Histórico de conversa limpo!\n');
        this.askQuestion();
        return;
      }

      if (input.toLowerCase() === 'estatisticas') {
        this.showStats();
        this.askQuestion();
        return;
      }

      if (input.toLowerCase() === 'criatividade') {
        await this.testCreativity();
        this.askQuestion();
        return;
      }

      if (input.toLowerCase() === 'analogia') {
        await this.testAnalogy();
        this.askQuestion();
        return;
      }

      if (input.toLowerCase() === 'explicacao') {
        await this.testExplanation();
        this.askQuestion();
        return;
      }

      if (input.toLowerCase() === 'aplicacao') {
        await this.testApplication();
        this.askQuestion();
        return;
      }

      if (input.toLowerCase() === 'raciocinio') {
        await this.testReasoning();
        this.askQuestion();
        return;
      }

      if (input.toLowerCase() === 'etica') {
        await this.testEthics();
        this.askQuestion();
        return;
      }

      if (input.toLowerCase() === 'consciencia') {
        await this.testConsciousness();
        this.askQuestion();
        return;
      }

      // Processar mensagem normal
      await this.processMessage(input);
      this.askQuestion();
    });
  }

  async processMessage(message) {
    try {
      console.log('\n🧠 IA processando...');
      
      const startTime = Date.now();
      
      // Análise simples da mensagem
      const analysis = this.analyzeMessage(message);
      
      // Gerar resposta baseada na análise
      const response = this.generateResponse(message, analysis);
      
      const processingTime = Date.now() - startTime;

      // Adicionar à história
      this.conversationHistory.push({
        user: message,
        ai: response,
        timestamp: new Date()
      });

      console.log(`\n🤖 IA Konaet: ${response}`);
      console.log(`⏱️  Tempo de processamento: ${processingTime}ms`);
      console.log(`📊 Análise: ${analysis.type}`);
      
      console.log('');

    } catch (error) {
      console.error('❌ Erro ao processar mensagem:', error.message);
      console.log('🤖 IA Konaet: Desculpe, tive um problema ao processar sua mensagem. Pode tentar novamente?\n');
    }
  }

  analyzeMessage(message) {
    const lowerMessage = message.toLowerCase();

    // Cálculos matemáticos simples
    if (lowerMessage.match(/(\d+[\+\-\*\/]\d+|\d+\s*[\+\-\*\/]\s*\d+)/)) {
      return { type: 'calculo', expression: message };
    }

    // Poema, texto criativo, história, música, etc.
    if (lowerMessage.match(/(poema|poesia|história|conto|música|canção|crie|invente|escreva|imagine|criar|inventar|componha|verso|rima)/)) {
      return { type: 'criatividade', topic: this.extractTopic(message) };
    }

    // Explicação
    if (lowerMessage.match(/(explique|explique\s|o que é|defina|definição|como funciona|por que|para que|qual a razão|qual o motivo|me explique|me diga)/)) {
      return { type: 'explicação', concept: this.extractConcept(message) };
    }

    // Analogia
    if (lowerMessage.match(/(faça uma analogia|analogia|compare|é como|parecido com|similar a|analogia entre|analogia de)/)) {
      return { type: 'analogia', concept: this.extractConcept(message) };
    }

    // Aplicação
    if (lowerMessage.match(/(aplicação|para que serve|onde usar|como usar|utilidade|exemplo de uso|exemplo de aplicação|aplicações)/)) {
      return { type: 'aplicação', concept: this.extractConcept(message) };
    }

    // Raciocínio
    if (lowerMessage.match(/(raciocínio|deduza|induza|prova|argumente|justifique|demonstre|resolva|solucione|explique logicamente)/)) {
      return { type: 'raciocinio', premise: message };
    }

    // Ética
    if (lowerMessage.match(/(ética|é correto|é certo|é errado|moral|imoral|dilema ético|avalie eticamente|julgue)/)) {
      return { type: 'etica', situation: message };
    }

    // Consciência
    if (lowerMessage.match(/(consciência|você é consciente|autoavaliação|estado de consciência|você sente|você pensa|você percebe)/)) {
      return { type: 'consciencia', input: message };
    }

    // Pergunta simples
    if (lowerMessage.includes('?')) {
      return { type: 'explicação', concept: this.extractConcept(message) };
    }

    // Saudação
    if (lowerMessage.match(/(oi|olá|ola|bom dia|boa tarde|boa noite|hey|hello|hi)/)) {
      return { type: 'saudacao' };
    }

    // Agradecimento
    if (lowerMessage.match(/(obrigado|obrigada|valeu|agradecido|grato|grata|thank you|thanks)/)) {
      return { type: 'agradecimento' };
    }

    // Despedida
    if (lowerMessage.match(/(tchau|adeus|até logo|até mais|bye|goodbye|see you)/)) {
      return { type: 'despedida' };
    }

    // Caso geral
    return { type: 'geral', text: message };
  }

  extractConcept(message) {
    // Extração simples de conceito
    const words = message.split(' ');
    if (words.length > 2) {
      return words.slice(-2).join(' ');
    }
    return words[words.length - 1] || 'conceito';
  }

  extractTopic(message) {
    // Extração simples de tópico
    const words = message.split(' ');
    if (words.length > 3) {
      return words.slice(-3).join(' ');
    }
    return words.slice(-2).join(' ') || 'tópico';
  }

  generateResponse(message, analysis) {
    try {
      switch (analysis.type) {
        case 'calculo':
          try {
            const result = eval(analysis.expression);
            return `Resultado: ${analysis.expression} = ${result}`;
          } catch (error) {
            return `Não consegui calcular "${analysis.expression}". Verifique se a expressão está correta.`;
          }
        case 'explicação':
          return this.explanation.explain(analysis.concept);
        case 'criatividade':
          return this.creativity.generateIdea(analysis.topic);
        case 'analogia':
          const analogy = this.analogy.findAnalogy(analysis.concept);
          return analogy ? analogy.explanation : `Aqui vai uma analogia: ${analysis.concept} é como...`;
        case 'aplicação':
          return this.application.suggestApplication(analysis.concept);
        case 'raciocinio':
          return this.reasoning.deduce([analysis.premise]);
        case 'etica':
          return this.ethics.evaluateSituation(analysis.situation);
        case 'consciencia':
          return this.consciousness.selfEvaluate();
        case 'saudacao':
          return 'Olá! Como posso ajudar?';
        case 'agradecimento':
          return 'De nada! Sempre à disposição.';
        case 'despedida':
          return 'Até logo! Volte sempre.';
        default:
          // Tentar criatividade como fallback
          return this.creativity.generateIdea(analysis.text || message);
      }
    } catch (error) {
      console.error('Erro no generateResponse:', error.message);
      // Fallback para criatividade em caso de erro
      return this.creativity.generateIdea(message);
    }
  }

  showHelp() {
    console.log('\n📋 Comandos disponíveis:');
    console.log('  ajuda         - Mostrar esta ajuda');
    console.log('  sair          - Encerrar conversa');
    console.log('  limpar        - Limpar histórico de conversa');
    console.log('  estatisticas  - Mostrar estatísticas da IA');
    console.log('  criatividade  - Testar motor de criatividade');
    console.log('  analogia      - Testar motor de analogias');
    console.log('  explicacao    - Testar motor de explicações');
    console.log('  aplicacao     - Testar motor de aplicações');
    console.log('  raciocinio    - Testar motor de raciocínio');
    console.log('  etica         - Testar motor de ética');
    console.log('  consciencia   - Testar gerenciador de consciência');
    console.log('');
  }

  showStats() {
    console.log('\n📊 Estatísticas da IA Local:');
    console.log('Criatividade:', this.creativity.getStats());
    console.log('Analogias:', this.analogy.getStats());
    console.log('Explicações:', this.explanation.getStats());
    console.log('Aplicações:', this.application.getStats());
    console.log('Raciocínio:', this.reasoning.getStats());
    console.log('Ética:', this.ethics.getStats());
    console.log('Consciência:', this.consciousness.getStats());
    console.log(`Histórico de conversa: ${this.conversationHistory.length} mensagens\n`);
  }

  async testCreativity() {
    console.log('\n✨ Testando Motor de Criatividade...');
    const topic = 'tecnologia do futuro';
    const idea = this.creativity.generateIdea(topic);
    console.log(`Ideia criativa para "${topic}": ${idea}`);
    
    const variations = this.creativity.generateVariations(idea, 2);
    console.log('Variações:', variations.join('\n  '));
    
    const associations = this.creativity.associateFreely('inteligência artificial');
    console.log('Associações livres:', associations.join(', '));
    console.log('');
  }

  async testAnalogy() {
    console.log('\n🔗 Testando Motor de Analogias...');
    const concept = 'cérebro';
    const analogy = this.analogy.findAnalogy(concept);
    console.log(`Analogia para "${concept}":`, analogy ? JSON.stringify(analogy) : 'Não encontrada');
    
    const newAnalogy = this.analogy.createAnalogy('internet', 'sistema nervoso');
    console.log('Nova analogia criada:', JSON.stringify(newAnalogy));
    console.log('');
  }

  async testExplanation() {
    console.log('\n💡 Testando Motor de Explicações...');
    const concept = 'gravidade';
    const explanation = this.explanation.explain(concept);
    console.log(`Explicação de "${concept}": ${explanation}`);
    
    const simpleExplanation = this.explanation.explainSimple(concept);
    console.log(`Explicação simples: ${simpleExplanation}`);
    console.log('');
  }

  async testApplication() {
    console.log('\n🚀 Testando Motor de Aplicações...');
    const concept = 'inteligência artificial';
    const application = this.application.suggestApplication(concept);
    console.log(`Aplicação para "${concept}": ${application}`);
    
    const applications = this.application.listApplications(concept);
    console.log('Lista de aplicações:', applications.join(', '));
    console.log('');
  }

  async testReasoning() {
    console.log('\n🧩 Testando Motor de Raciocínio...');
    const deduction = this.reasoning.deduce(['A', 'A implica B']);
    console.log(`Dedução: ${deduction}`);
    
    const induction = this.reasoning.induce(['caso1', 'caso2', 'caso3']);
    console.log(`Indução: ${induction}`);
    console.log('');
  }

  async testEthics() {
    console.log('\n⚖️ Testando Motor de Ética...');
    const evaluation = this.ethics.evaluateSituation('Trem desgovernado');
    console.log(`Avaliação ética: ${evaluation}`);
    
    const decision = this.ethics.makeDecision('Dilema', ['Opção A', 'Opção B']);
    console.log(`Decisão ética: ${decision}`);
    console.log('');
  }

  async testConsciousness() {
    console.log('\n🧠 Testando Gerenciador de Consciência...');
    const state = this.consciousness.getState();
    console.log(`Estado de consciência: ${state}`);
    
    const selfEvaluation = this.consciousness.selfEvaluate();
    console.log(`Autoavaliação: ${JSON.stringify(selfEvaluation)}`);
    console.log('');
  }
}

// Iniciar chat
async function main() {
  const chat = new SimpleTerminalChat();
  await chat.initialize();
  await chat.startChat();
}

main().catch(console.error); 