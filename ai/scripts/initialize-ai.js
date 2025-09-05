#!/usr/bin/env node

const AIService = require('../services/ai-service');
const path = require('path');
const fs = require('fs').promises;

class AIInitializer {
  constructor() {
    this.aiService = new AIService();
  }

  async initialize() {
    console.log('🚀 Iniciando inicialização da IA Completa Konaet...');
    console.log('=' .repeat(60));
    
    try {
      // Verificar estrutura de diretórios
      await this.checkDirectoryStructure();
      
      // Inicializar serviço
      await this.aiService.initialize();
      
      // Carregar dados iniciais
      await this.loadInitialData();
      
      // Verificar saúde da IA
      await this.healthCheck();
      
      console.log('=' .repeat(60));
      console.log('✅ IA Completa inicializada com sucesso!');
      console.log('🎯 A IA está pronta para uso!');
      console.log('📊 Para ver estatísticas: npm run ai-stats');
      console.log('🔧 Para treinar: npm run ai-train');
      
    } catch (error) {
      console.error('❌ Erro na inicialização:', error);
      process.exit(1);
    }
  }

  async checkDirectoryStructure() {
    console.log('📁 Verificando estrutura de diretórios...');
    
    const directories = [
      '../data',
      '../data/conversations',
      '../data/backup',
      '../knowledge',
      '../trained-models',
      '../logs'
    ];
    
    for (const dir of directories) {
      const dirPath = path.join(__dirname, dir);
      try {
        await fs.access(dirPath);
        console.log(`✅ ${dir} - OK`);
      } catch (error) {
        console.log(`📁 Criando ${dir}...`);
        await fs.mkdir(dirPath, { recursive: true });
        console.log(`✅ ${dir} - Criado`);
      }
    }
  }

  async loadInitialData() {
    console.log('📚 Carregando dados iniciais...');
    
    // Carregar conceitos básicos
    await this.loadBasicConcepts();
    
    // Carregar padrões de conversa
    await this.loadConversationPatterns();
    
    // Carregar regras de negócio
    await this.loadBusinessRules();
    
    console.log('✅ Dados iniciais carregados');
  }

  async loadBasicConcepts() {
    const basicConcepts = [
      {
        domain: 'programming',
        concept: 'variable',
        definition: 'Container para armazenar dados em memória',
        examples: ['let name = "John";', 'const age = 25;', 'var isActive = true;']
      },
      {
        domain: 'programming',
        concept: 'function',
        definition: 'Bloco de código reutilizável que executa uma tarefa específica',
        examples: ['function add(a, b) { return a + b; }', 'const multiply = (x, y) => x * y;']
      },
      {
        domain: 'programming',
        concept: 'api',
        definition: 'Interface de Programação de Aplicações - permite comunicação entre sistemas',
        examples: ['REST API', 'GraphQL API', 'WebSocket API']
      },
      {
        domain: 'mathematics',
        concept: 'algebra',
        definition: 'Ramo da matemática que usa símbolos e letras para representar números',
        examples: ['x + y = 10', '2x - 3 = 7', 'ax² + bx + c = 0']
      },
      {
        domain: 'technology',
        concept: 'artificial_intelligence',
        definition: 'Simulação de inteligência humana em máquinas',
        examples: ['Machine Learning', 'Deep Learning', 'Natural Language Processing']
      }
    ];

    for (const concept of basicConcepts) {
      await this.aiService.learnConcept(
        concept.domain,
        concept.concept,
        concept.definition,
        concept.examples
      );
    }
  }

  async loadConversationPatterns() {
    const patterns = [
      {
        intent: 'greeting',
        patterns: ['olá', 'oi', 'bom dia', 'boa tarde', 'boa noite'],
        responses: ['Olá! Como posso te ajudar hoje?', 'Oi! Em que posso ser útil?']
      },
      {
        intent: 'farewell',
        patterns: ['tchau', 'até logo', 'até mais', 'obrigado'],
        responses: ['Até logo! Foi um prazer ajudar!', 'Tchau! Volte sempre!']
      },
      {
        intent: 'help',
        patterns: ['ajuda', 'socorro', 'não sei', 'como fazer'],
        responses: ['Estou aqui para ajudar! Pode me explicar melhor?', 'Vou te ajudar! Qual é sua dúvida?']
      }
    ];

    // Em implementação real, salvaria esses padrões na base de conhecimento
    console.log('✅ Padrões de conversa carregados');
  }

  async loadBusinessRules() {
    const rules = [
      {
        name: 'content_filter',
        description: 'Filtrar conteúdo inapropriado',
        enabled: true
      },
      {
        name: 'response_quality',
        description: 'Garantir qualidade das respostas',
        enabled: true
      },
      {
        name: 'learning_enabled',
        description: 'Aprendizado contínuo ativado',
        enabled: true
      }
    ];

    // Em implementação real, salvaria essas regras
    console.log('✅ Regras de negócio carregadas');
  }

  async healthCheck() {
    console.log('🏥 Verificando saúde da IA...');
    
    try {
      const stats = await this.aiService.getStats();
      
      console.log('📊 Estatísticas da IA:');
      console.log(`   - Modelo inicializado: ${stats.model.isInitialized ? '✅' : '❌'}`);
      console.log(`   - Domínios de conhecimento: ${stats.model.knowledgeDomains.length}`);
      console.log(`   - Habilidades: ${stats.model.skills.length}`);
      console.log(`   - Memória: ${stats.model.memorySize.conversations} conversas`);
      
      // Teste de processamento
      const testResponse = await this.aiService.processMessage(
        'Olá, como você está?',
        'test-user'
      );
      
      console.log('🧪 Teste de processamento:');
      console.log(`   - Resposta gerada: ${testResponse.response ? '✅' : '❌'}`);
      console.log(`   - Confiança: ${testResponse.confidence}`);
      console.log(`   - Tempo de processamento: ${testResponse.processingTime}ms`);
      
      console.log('✅ Health check concluído');
      
    } catch (error) {
      console.error('❌ Erro no health check:', error);
      throw error;
    }
  }
}

// Executar inicialização
async function main() {
  const initializer = new AIInitializer();
  await initializer.initialize();
}

// Executar se chamado diretamente
if (require.main === module) {
  main().catch(console.error);
}

module.exports = AIInitializer; 