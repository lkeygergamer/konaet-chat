const AIService = require('../ai/services/ai-service');
const readline = require('readline');

class TerminalChat {
  constructor() {
    this.aiService = new AIService();
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    this.userId = 'terminal-user';
    this.conversationHistory = [];
  }

  async initialize() {
    console.log('🤖 Inicializando IA Local Konaet...');
    try {
      await this.aiService.initialize();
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

      // Processar mensagem normal
      await this.processMessage(input);
      this.askQuestion();
    });
  }

  async processMessage(message) {
    try {
      console.log('\n🧠 IA processando...');
      
      const startTime = Date.now();
      const result = await this.aiService.processMessage(message, {
        userId: this.userId,
        conversationHistory: this.conversationHistory
      });
      const processingTime = Date.now() - startTime;

      // Adicionar à história
      this.conversationHistory.push({
        user: message,
        ai: result.response,
        timestamp: new Date()
      });

      console.log(`\n🤖 IA Konaet: ${result.response}`);
      console.log(`⏱️  Tempo de processamento: ${processingTime}ms`);
      
      // Mostrar informações adicionais se disponíveis
      if (result.creativity) {
        console.log(`✨ Criatividade: ${result.creativity}`);
      }
      if (result.analogy) {
        console.log(`🔗 Analogia: ${result.analogy}`);
      }
      if (result.explanation) {
        console.log(`💡 Explicação: ${result.explanation}`);
      }
      if (result.application) {
        console.log(`🚀 Aplicação: ${result.application}`);
      }
      
      console.log('');

    } catch (error) {
      console.error('❌ Erro ao processar mensagem:', error.message);
      console.log('🤖 IA Konaet: Desculpe, tive um problema ao processar sua mensagem. Pode tentar novamente?\n');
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
    console.log('');
  }

  showStats() {
    console.log('\n📊 Estatísticas da IA Local:');
    console.log('Criatividade:', this.aiService.creativity.getStats());
    console.log('Analogias:', this.aiService.analogy.getStats());
    console.log('Explicações:', this.aiService.explanation.getStats());
    console.log('Aplicações:', this.aiService.application.getStats());
    console.log('Raciocínio:', this.aiService.reasoning.getStats());
    console.log('Ética:', this.aiService.ethics.getStats());
    console.log('Consciência:', this.aiService.consciousness.getStats());
    console.log(`Histórico de conversa: ${this.conversationHistory.length} mensagens\n`);
  }

  async testCreativity() {
    console.log('\n✨ Testando Motor de Criatividade...');
    const topic = 'tecnologia do futuro';
    const idea = this.aiService.creativity.generateIdea(topic);
    console.log(`Ideia criativa para "${topic}": ${idea}`);
    
    const variations = this.aiService.creativity.generateVariations(idea, 2);
    console.log('Variações:', variations.join('\n  '));
    
    const associations = this.aiService.creativity.associateFreely('inteligência artificial');
    console.log('Associações livres:', associations.join(', '));
    console.log('');
  }

  async testAnalogy() {
    console.log('\n🔗 Testando Motor de Analogias...');
    const concept = 'cérebro';
    const analogy = this.aiService.analogy.findAnalogy(concept);
    console.log(`Analogia para "${concept}":`, analogy ? JSON.stringify(analogy) : 'Não encontrada');
    
    const newAnalogy = this.aiService.analogy.createAnalogy('internet', 'sistema nervoso');
    console.log('Nova analogia criada:', JSON.stringify(newAnalogy));
    console.log('');
  }

  async testExplanation() {
    console.log('\n💡 Testando Motor de Explicações...');
    const concept = 'gravidade';
    const explanation = this.aiService.explanation.explain(concept);
    console.log(`Explicação de "${concept}": ${explanation}`);
    
    const simpleExplanation = this.aiService.explanation.explainSimple(concept);
    console.log(`Explicação simples: ${simpleExplanation}`);
    console.log('');
  }

  async testApplication() {
    console.log('\n🚀 Testando Motor de Aplicações...');
    const concept = 'inteligência artificial';
    const application = this.aiService.application.suggestApplication(concept);
    console.log(`Aplicação para "${concept}": ${application}`);
    
    const applications = this.aiService.application.listApplications(concept);
    console.log('Lista de aplicações:', applications.join(', '));
    console.log('');
  }
}

// Iniciar chat
async function main() {
  const chat = new TerminalChat();
  await chat.initialize();
  await chat.startChat();
}

main().catch(console.error); 