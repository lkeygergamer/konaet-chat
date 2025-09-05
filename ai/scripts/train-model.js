#!/usr/bin/env node

const AIService = require('../services/ai-service');
const AIKnowledgeManager = require('../services/knowledge-manager');
const AILearningManager = require('../services/learning-manager');
const path = require('path');
const fs = require('fs').promises;

class AITrainer {
  constructor() {
    this.aiService = new AIService();
    this.knowledgeManager = new AIKnowledgeManager();
    this.learningManager = new AILearningManager();
  }

  async train() {
    console.log('🎯 Iniciando Treinamento Universal da IA...');
    console.log('=' .repeat(60));
    
    try {
      // Inicializar serviços
      await this.initializeServices();
      
      // Carregar dados de treinamento universais
      await this.loadUniversalTrainingData();
      
      // Treinar modelo com dados expandidos
      await this.trainWithExpandedData();
      
      // Validar treinamento
      await this.validateTraining();
      
      // Salvar modelo treinado
      await this.saveTrainedModel();
      
      console.log('=' .repeat(60));
      console.log('✅ Treinamento Universal concluído com sucesso!');
      console.log('🧠 A IA agora tem conhecimento expandido!');
      console.log('📊 Para ver estatísticas: npm run ai-stats');
      
    } catch (error) {
      console.error('❌ Erro no treinamento:', error);
      process.exit(1);
    }
  }

  async initializeServices() {
    console.log('🔧 Inicializando serviços...');
    
    await this.aiService.initialize();
    await this.knowledgeManager.initialize();
    await this.learningManager.initialize();
    
    console.log('✅ Serviços inicializados');
  }

  async loadUniversalTrainingData() {
    console.log('📚 Carregando dados de treinamento universais...');
    
    // Dados de treinamento expandidos
    const universalTrainingData = [
      // Matemática Avançada
      {
        input: "Explique cálculo diferencial",
        output: "Cálculo diferencial é o estudo de taxas de variação e inclinação de curvas. A derivada de uma função f(x) é f'(x) = lim(h→0) [f(x+h) - f(x)]/h. É fundamental para física, engenharia e economia.",
        domain: "mathematics",
        confidence: 0.95
      },
      {
        input: "O que é álgebra linear?",
        output: "Álgebra linear estuda vetores, espaços vetoriais e transformações lineares. Inclui matrizes, determinantes, autovalores e autovetores. É essencial para computação gráfica, machine learning e física quântica.",
        domain: "mathematics",
        confidence: 0.90
      },
      {
        input: "Explique teoria dos números",
        output: "Teoria dos números estuda propriedades dos números inteiros. Inclui números primos, congruências, equações diofantinas e o teorema fundamental da aritmética. É a base da criptografia moderna.",
        domain: "mathematics",
        confidence: 0.85
      },
      
      // Física Avançada
      {
        input: "O que é mecânica quântica?",
        output: "Mecânica quântica descreve o comportamento da matéria em escala atômica. Inclui princípio da incerteza, superposição quântica e entrelaçamento. Revolucionou nossa compreensão da realidade.",
        domain: "physics",
        confidence: 0.90
      },
      {
        input: "Explique relatividade geral",
        output: "Relatividade geral de Einstein descreve gravidade como curvatura do espaço-tempo causada por massa e energia. Prediz buracos negros, ondas gravitacionais e expansão do universo.",
        domain: "physics",
        confidence: 0.85
      },
      {
        input: "O que é termodinâmica?",
        output: "Termodinâmica estuda energia, calor e trabalho. As quatro leis fundamentais governam processos físicos e químicos. É essencial para motores, refrigeradores e processos industriais.",
        domain: "physics",
        confidence: 0.90
      },
      
      // Programação Avançada
      {
        input: "O que é programação funcional?",
        output: "Programação funcional usa funções puras, imutabilidade e composição. Evita efeitos colaterais e estado mutável. Linguagens como Haskell, Clojure e Erlang são funcionais.",
        domain: "programming",
        confidence: 0.90
      },
      {
        input: "Explique machine learning",
        output: "Machine learning é um subcampo da IA que permite computadores aprenderem sem programação explícita. Inclui algoritmos supervisionados, não supervisionados e por reforço.",
        domain: "programming",
        confidence: 0.95
      },
      {
        input: "O que é computação distribuída?",
        output: "Computação distribuída usa múltiplos computadores para resolver problemas. Inclui sistemas distribuídos, computação em nuvem e processamento paralelo. É essencial para escalabilidade.",
        domain: "programming",
        confidence: 0.85
      },
      
      // Biologia Avançada
      {
        input: "O que é genética molecular?",
        output: "Genética molecular estuda estrutura e função dos genes no nível molecular. Inclui replicação do DNA, transcrição, tradução e regulação gênica. É fundamental para medicina e biotecnologia.",
        domain: "biology",
        confidence: 0.90
      },
      {
        input: "Explique evolução molecular",
        output: "Evolução molecular estuda mudanças genéticas ao longo do tempo. Usa sequenciamento de DNA para reconstruir árvores filogenéticas e entender história evolutiva das espécies.",
        domain: "biology",
        confidence: 0.85
      },
      {
        input: "O que é neurociência?",
        output: "Neurociência estuda o sistema nervoso, incluindo cérebro, medula espinhal e neurônios. Investiga cognição, comportamento, memória e consciência. É crucial para entender a mente humana.",
        domain: "biology",
        confidence: 0.90
      },
      
      // Química Avançada
      {
        input: "O que é química orgânica?",
        output: "Química orgânica estuda compostos contendo carbono. Inclui hidrocarbonetos, álcoois, ácidos carboxílicos e polímeros. É fundamental para farmacêuticos, plásticos e combustíveis.",
        domain: "chemistry",
        confidence: 0.90
      },
      {
        input: "Explique química quântica",
        output: "Química quântica aplica mecânica quântica a sistemas químicos. Calcula propriedades moleculares, energias de ligação e reatividade. É essencial para design de novos materiais.",
        domain: "chemistry",
        confidence: 0.85
      },
      
      // História Avançada
      {
        input: "O que foi a Revolução Científica?",
        output: "A Revolução Científica (séculos XVI-XVIII) transformou a compreensão do universo. Copérnico, Galileu, Newton e outros estabeleceram o método científico e leis naturais.",
        domain: "history",
        confidence: 0.90
      },
      {
        input: "Explique a Guerra Fria",
        output: "A Guerra Fria (1947-1991) foi conflito geopolítico entre EUA e URSS. Caracterizada por corrida armamentista, espionagem e competição tecnológica. Moldou a política mundial por décadas.",
        domain: "history",
        confidence: 0.85
      },
      
      // Filosofia Avançada
      {
        input: "O que é epistemologia?",
        output: "Epistemologia estuda a natureza do conhecimento, crença e justificação. Investiga como sabemos o que sabemos e quais são os limites do conhecimento humano.",
        domain: "philosophy",
        confidence: 0.90
      },
      {
        input: "Explique ética utilitarista",
        output: "Utilitarismo defende que a ação correta maximiza felicidade geral. Jeremy Bentham e John Stuart Mill são principais proponentes. Foca em consequências, não intenções.",
        domain: "philosophy",
        confidence: 0.85
      },
      
      // Literatura Avançada
      {
        input: "O que é modernismo literário?",
        output: "Modernismo literário (século XX) rompeu com tradições narrativas. Joyce, Woolf, Proust experimentaram com fluxo de consciência, tempo não-linear e fragmentação narrativa.",
        domain: "literature",
        confidence: 0.85
      },
      
      // Arte Avançada
      {
        input: "O que é arte conceitual?",
        output: "Arte conceitual prioriza ideias sobre objetos físicos. Duchamp, Kosuth e outros desafiaram definições tradicionais de arte. O conceito é mais importante que a execução.",
        domain: "art",
        confidence: 0.85
      },
      
      // Tecnologia Avançada
      {
        input: "O que é computação quântica?",
        output: "Computação quântica usa fenômenos quânticos para processamento. Qubits podem estar em superposição, permitindo cálculos paralelos massivos. Promete revolucionar criptografia e simulações.",
        domain: "technology",
        confidence: 0.90
      },
      {
        input: "Explique blockchain",
        output: "Blockchain é livro-razão distribuído e imutável. Usa criptografia para garantir segurança. Bitcoin foi primeira aplicação. Permite contratos inteligentes e descentralização.",
        domain: "technology",
        confidence: 0.85
      },
      
      // Economia Avançada
      {
        input: "O que é macroeconomia?",
        output: "Macroeconomia estuda economia como um todo. Analisa PIB, inflação, desemprego, política monetária e fiscal. Keynes, Friedman e outros desenvolveram teorias macroeconômicas.",
        domain: "economics",
        confidence: 0.90
      },
      {
        input: "Explique teoria dos jogos",
        output: "Teoria dos jogos modela interações estratégicas entre agentes. Nash, von Neumann desenvolveram conceitos de equilíbrio. Aplicada em economia, biologia, política e IA.",
        domain: "economics",
        confidence: 0.85
      },
      
      // Psicologia Avançada
      {
        input: "O que é psicologia cognitiva?",
        output: "Psicologia cognitiva estuda processos mentais como percepção, memória, linguagem e raciocínio. Investiga como processamos informações e tomamos decisões.",
        domain: "psychology",
        confidence: 0.90
      },
      {
        input: "Explique neuropsicologia",
        output: "Neuropsicologia relaciona comportamento e cognição com função cerebral. Estuda lesões cerebrais, distúrbios neurológicos e desenvolvimento cognitivo.",
        domain: "psychology",
        confidence: 0.85
      },
      
      // Geografia Avançada
      {
        input: "O que é geografia física?",
        output: "Geografia física estuda processos naturais da Terra. Inclui geomorfologia, climatologia, hidrologia e biogeografia. Investiga formação de paisagens e mudanças ambientais.",
        domain: "geography",
        confidence: 0.90
      },
      {
        input: "Explique mudanças climáticas",
        output: "Mudanças climáticas são alterações no clima global causadas por atividades humanas. Aumento de CO2, derretimento de geleiras e eventos extremos são evidências.",
        domain: "geography",
        confidence: 0.85
      },
      
      // Astronomia Avançada
      {
        input: "O que é cosmologia?",
        output: "Cosmologia estuda origem, evolução e destino do universo. Big Bang, expansão cósmica, matéria escura e energia escura são temas centrais.",
        domain: "astronomy",
        confidence: 0.90
      },
      {
        input: "Explique exoplanetas",
        output: "Exoplanetas são planetas fora do sistema solar. Descobertos por métodos como trânsito e velocidade radial. Milhares já identificados, alguns potencialmente habitáveis.",
        domain: "astronomy",
        confidence: 0.85
      },
      
      // Medicina Avançada
      {
        input: "O que é imunologia?",
        output: "Imunologia estuda sistema imunológico e defesa contra patógenos. Inclui anticorpos, células T, vacinas e doenças autoimunes. Crucial para medicina moderna.",
        domain: "medicine",
        confidence: 0.90
      },
      {
        input: "Explique genômica",
        output: "Genômica estuda genomas completos de organismos. Sequenciamento de DNA, análise de genes e variações genéticas. Revolucionou medicina personalizada.",
        domain: "medicine",
        confidence: 0.85
      },
      
      // Engenharia Avançada
      {
        input: "O que é engenharia de materiais?",
        output: "Engenharia de materiais desenvolve novos materiais com propriedades específicas. Inclui polímeros, cerâmicas, metais e compósitos. Essencial para inovação tecnológica.",
        domain: "engineering",
        confidence: 0.90
      },
      {
        input: "Explique robótica",
        output: "Robótica combina mecânica, eletrônica e computação para criar máquinas autônomas. Inclui sensores, atuadores, controle e inteligência artificial.",
        domain: "engineering",
        confidence: 0.85
      },
      
      // Linguística Avançada
      {
        input: "O que é linguística computacional?",
        output: "Linguística computacional aplica computação ao estudo da linguagem. Inclui processamento de linguagem natural, tradução automática e análise de texto.",
        domain: "linguistics",
        confidence: 0.90
      },
      {
        input: "Explique fonética",
        output: "Fonética estuda sons da fala humana. Analisa produção, transmissão e percepção de sons. Fundamental para linguística e tecnologia de fala.",
        domain: "linguistics",
        confidence: 0.85
      },
      
      // Direito Avançado
      {
        input: "O que é direito constitucional?",
        output: "Direito constitucional estuda constituições e organização do Estado. Inclui separação de poderes, direitos fundamentais e controle de constitucionalidade.",
        domain: "law",
        confidence: 0.90
      },
      {
        input: "Explique direito internacional",
        output: "Direito internacional regula relações entre Estados. Inclui tratados, organizações internacionais e resolução de conflitos. Essencial para paz global.",
        domain: "law",
        confidence: 0.85
      },
      
      // Música Avançada
      {
        input: "O que é teoria musical?",
        output: "Teoria musical estuda elementos da música: harmonia, melodia, ritmo, forma. Inclui escalas, acordes, progressões e análise musical.",
        domain: "music",
        confidence: 0.90
      },
      {
        input: "Explique composição musical",
        output: "Composição musical é criação de obras musicais. Inclui estrutura, orquestração, desenvolvimento temático e expressão artística.",
        domain: "music",
        confidence: 0.85
      },
      
      // Arquitetura Avançada
      {
        input: "O que é arquitetura sustentável?",
        output: "Arquitetura sustentável prioriza eficiência energética e impacto ambiental. Usa materiais renováveis, energia solar e design bioclimático.",
        domain: "architecture",
        confidence: 0.90
      },
      {
        input: "Explique urbanismo",
        output: "Urbanismo planeja desenvolvimento de cidades. Considera transporte, habitação, espaços públicos e qualidade de vida urbana.",
        domain: "architecture",
        confidence: 0.85
      }
    ];
    
    // Adicionar dados ao gerenciador de aprendizado
    for (const data of universalTrainingData) {
      await this.learningManager.addTrainingExample(
        data.input,
        data.output,
        data.domain,
        data.confidence
      );
    }
    
    console.log(`✅ Dados universais carregados: ${universalTrainingData.length} exemplos`);
  }

  async trainWithExpandedData() {
    console.log('🎓 Treinando modelo com dados expandidos...');
    
    try {
      // Obter dados de treinamento
      const trainingData = await this.learningManager.getTrainingData();
      
      console.log(`📚 Treinando com ${trainingData.length} exemplos...`);
      
      // Preparar dados para treinamento
      const preparedData = this.prepareTrainingData(trainingData);
      
      // Treinar modelo
      await this.aiService.trainModel(preparedData);
      
      console.log('✅ Modelo treinado com sucesso');
      
    } catch (error) {
      console.error('❌ Erro no treinamento:', error);
      throw error;
    }
  }

  prepareTrainingData(rawData) {
    const preparedData = {
      inputs: [],
      outputs: [],
      labels: []
    };
    
    for (const item of rawData) {
      // Tokenizar input
      const inputTokens = this.tokenizeText(item.input);
      const inputIds = inputTokens.map(token => this.getTokenId(token));
      
      // Padding
      while (inputIds.length < 100) {
        inputIds.push(0);
      }
      
      preparedData.inputs.push(inputIds.slice(0, 100));
      preparedData.outputs.push(item.output);
      preparedData.labels.push(item.domain || 'general');
    }
    
    return preparedData;
  }

  tokenizeText(text) {
    // Tokenização simples
    return text.toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(token => token.length > 0);
  }

  getTokenId(token) {
    // Mapeamento simples de tokens para IDs
    const tokenMap = new Map();
    let nextId = 1;
    
    if (!tokenMap.has(token)) {
      tokenMap.set(token, nextId++);
    }
    
    return tokenMap.get(token) || 0;
  }

  async validateTraining() {
    console.log('🔍 Validando treinamento...');
    
    // Testes de validação
    const testCases = [
      {
        input: "O que é inteligência artificial?",
        expectedDomain: "technology"
      },
      {
        input: "Explique o teorema de Pitágoras",
        expectedDomain: "mathematics"
      },
      {
        input: "Como funciona a fotossíntese?",
        expectedDomain: "biology"
      }
    ];
    
    let correctPredictions = 0;
    
    for (const testCase of testCases) {
      try {
        const response = await this.aiService.processMessage(
          testCase.input,
          'test-user'
        );
        
        const predictedDomain = response.knowledgeDomains?.[0];
        
        if (predictedDomain === testCase.expectedDomain) {
          correctPredictions++;
        }
        
        console.log(`✅ Teste: "${testCase.input}" → ${predictedDomain} (esperado: ${testCase.expectedDomain})`);
        
      } catch (error) {
        console.log(`❌ Teste falhou: ${testCase.input}`);
      }
    }
    
    const accuracy = correctPredictions / testCases.length;
    console.log(`📊 Acurácia dos testes: ${(accuracy * 100).toFixed(1)}%`);
    
    if (accuracy < 0.7) {
      console.warn('⚠️ Acurácia baixa, considere mais treinamento');
    }
  }

  async saveTrainedModel() {
    console.log('💾 Salvando modelo treinado...');
    
    try {
      // Salvar modelo
      await this.aiService.model.saveModel();
      
      // Salvar base de conhecimento
      await this.aiService.model.saveKnowledgeBase();
      
      // Backup completo
      await this.aiService.backup();
      
      console.log('✅ Modelo e conhecimento salvos');
      
    } catch (error) {
      console.error('❌ Erro ao salvar modelo:', error);
      throw error;
    }
  }
}

// Executar treinamento
async function main() {
  const trainer = new AITrainer();
  await trainer.train();
}

// Executar se chamado diretamente
if (require.main === module) {
  main().catch(console.error);
}

module.exports = AITrainer; 