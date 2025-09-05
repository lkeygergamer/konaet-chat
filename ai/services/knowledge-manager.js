const fs = require('fs').promises;
const path = require('path');
const axios = require('axios');
const natural = require('natural');
const tf = require('@tensorflow/tfjs');

class AIKnowledgeManager {
  constructor() {
    this.knowledgeBase = new Map();
    this.externalSources = new Map();
    this.knowledgeGraph = new Map();
    this.synonyms = new Map();
    this.categories = new Map();
    this.dataPath = path.join(__dirname, '../data/knowledge');
    this.isInitialized = false;
  }

  async initialize() {
    console.log('📚 Inicializando Gerenciador de Conhecimento Universal...');
    
    try {
      // Criar diretórios
      await this.createDirectories();
      
      // Carregar conhecimento local
      await this.loadLocalKnowledge();
      
      // Conectar fontes externas
      await this.connectExternalSources();
      
      // Construir grafo de conhecimento
      await this.buildKnowledgeGraph();
      
      // Indexar sinônimos e categorias
      await this.indexSynonymsAndCategories();
      
      this.isInitialized = true;
      console.log('✅ Gerenciador de Conhecimento Universal inicializado!');
      
    } catch (error) {
      console.error('❌ Erro ao inicializar gerenciador de conhecimento:', error);
      throw error;
    }
  }

  async createDirectories() {
    const directories = [
      this.dataPath,
      path.join(this.dataPath, 'external'),
      path.join(this.dataPath, 'cache'),
      path.join(this.dataPath, 'indexes'),
      path.join(this.dataPath, 'graphs')
    ];
    
    for (const dir of directories) {
      await fs.mkdir(dir, { recursive: true });
    }
  }

  async loadLocalKnowledge() {
    const knowledgePath = path.join(__dirname, '../knowledge');
    
    try {
      const domains = await fs.readdir(knowledgePath);
      
      for (const domain of domains) {
        const domainPath = path.join(knowledgePath, domain);
        const stat = await fs.stat(domainPath);
        
        if (stat.isDirectory()) {
          const knowledge = await this.loadDomainKnowledge(domainPath);
          this.knowledgeBase.set(domain, knowledge);
          console.log(`📖 Conhecimento carregado: ${domain}`);
        }
      }
    } catch (error) {
      console.log('⚠️ Base de conhecimento local não encontrada, criando...');
      await this.createUniversalKnowledgeBase();
    }
  }

  async createUniversalKnowledgeBase() {
    console.log('🌍 Criando Base de Conhecimento Universal...');
    
    // Domínios universais
    const universalDomains = [
      'mathematics', 'physics', 'chemistry', 'biology', 'astronomy',
      'geology', 'meteorology', 'oceanography', 'ecology', 'genetics',
      'medicine', 'pharmacology', 'psychology', 'sociology', 'anthropology',
      'history', 'geography', 'economics', 'politics', 'philosophy',
      'religion', 'literature', 'art', 'music', 'architecture',
      'engineering', 'technology', 'computer_science', 'programming',
      'languages', 'linguistics', 'education', 'business', 'finance',
      'law', 'criminal_justice', 'military', 'sports', 'entertainment',
      'food', 'fashion', 'travel', 'transportation', 'energy',
      'environment', 'sustainability', 'space', 'robotics', 'ai_ml'
    ];

    for (const domain of universalDomains) {
      await this.createDomainKnowledge(domain);
    }
  }

  async createDomainKnowledge(domain) {
    const domainPath = path.join(__dirname, '../knowledge', domain);
    await fs.mkdir(domainPath, { recursive: true });

    // Obter conhecimento universal do domínio
    const universalKnowledge = await this.getUniversalKnowledge(domain);
    
    const knowledgeFiles = {
      'concepts.json': universalKnowledge.concepts,
      'rules.json': universalKnowledge.rules,
      'examples.json': universalKnowledge.examples,
      'patterns.json': universalKnowledge.patterns,
      'facts.json': universalKnowledge.facts,
      'theories.json': universalKnowledge.theories,
      'discoveries.json': universalKnowledge.discoveries,
      'inventions.json': universalKnowledge.inventions,
      'people.json': universalKnowledge.people,
      'events.json': universalKnowledge.events
    };

    for (const [filename, content] of Object.entries(knowledgeFiles)) {
      const filePath = path.join(domainPath, filename);
      await fs.writeFile(filePath, JSON.stringify(content, null, 2));
    }
  }

  async getUniversalKnowledge(domain) {
    // Conhecimento universal por domínio
    const universalKnowledge = {
      mathematics: {
        concepts: {
          'algebra': 'Ramo da matemática que usa símbolos e letras para representar números e quantidades',
          'calculus': 'Estudo de mudanças contínuas e taxas de variação',
          'geometry': 'Estudo de formas, tamanhos, posições e dimensões',
          'statistics': 'Coleta, análise, interpretação e apresentação de dados',
          'probability': 'Medida de incerteza e chance de eventos ocorrerem',
          'trigonometry': 'Estudo das relações entre ângulos e lados de triângulos',
          'number_theory': 'Estudo das propriedades dos números inteiros',
          'topology': 'Estudo das propriedades que permanecem invariantes sob deformações contínuas',
          'linear_algebra': 'Estudo de vetores, espaços vetoriais e transformações lineares',
          'differential_equations': 'Equações que envolvem derivadas de funções'
        },
        rules: {
          'order_of_operations': 'Parênteses, Expoentes, Multiplicação/Divisão, Adição/Subtração',
          'commutative_property': 'a + b = b + a e a × b = b × a',
          'associative_property': '(a + b) + c = a + (b + c)',
          'distributive_property': 'a × (b + c) = a × b + a × c',
          'zero_property': 'a + 0 = a e a × 0 = 0',
          'identity_property': 'a × 1 = a'
        },
        examples: {
          'quadratic_equation': {
            'formula': 'ax² + bx + c = 0',
            'solution': 'x = (-b ± √(b² - 4ac)) / 2a',
            'example': 'x² - 5x + 6 = 0 → x = 2 ou x = 3'
          },
          'pythagorean_theorem': {
            'formula': 'a² + b² = c²',
            'description': 'Em um triângulo retângulo, o quadrado da hipotenusa é igual à soma dos quadrados dos catetos'
          }
        },
        facts: {
          'pi': '3.14159265359... - Razão entre circunferência e diâmetro',
          'e': '2.71828182846... - Base do logaritmo natural',
          'golden_ratio': '1.61803398875... - Proporção divina',
          'infinity': 'Conceito de algo sem fim ou limite'
        },
        theories: {
          'fermat_last_theorem': 'Para n > 2, não existem inteiros positivos a, b, c tais que aⁿ + bⁿ = cⁿ',
          'riemann_hypothesis': 'Todos os zeros não-triviais da função zeta têm parte real 1/2',
          'poincare_conjecture': 'Qualquer variedade fechada de dimensão 3 é homeomorfa à esfera 3D'
        },
        discoveries: {
          'zero': 'Sistema numérico indiano, século V',
          'negative_numbers': 'Matemáticos chineses, século II a.C.',
          'complex_numbers': 'Girolamo Cardano, século XVI',
          'calculus': 'Newton e Leibniz, século XVII'
        },
        inventions: {
          'abacus': 'Calculadora mecânica antiga',
          'slide_rule': 'Dispositivo analógico para cálculos',
          'calculator': 'Dispositivo eletrônico para cálculos',
          'computer': 'Máquina programável para processamento de dados'
        },
        people: {
          'euclid': 'Pai da geometria, Elementos',
          'archimedes': 'Princípio de Arquimedes, cálculo de π',
          'pythagoras': 'Teorema de Pitágoras',
          'newton': 'Cálculo, leis do movimento, gravitação',
          'euler': 'Número de Euler, fórmula de Euler',
          'gauss': 'Teoria dos números, distribuição normal',
          'riemann': 'Hipótese de Riemann, geometria riemanniana',
          'hilbert': 'Problemas de Hilbert, teoria dos invariantes',
          'turing': 'Máquina de Turing, teste de Turing',
          'nash': 'Teoria dos jogos, equilíbrio de Nash'
        },
        events: {
          'ancient_egypt': 'Desenvolvimento da geometria prática',
          'ancient_greece': 'Fundação da matemática formal',
          'islamic_golden_age': 'Preservação e expansão do conhecimento matemático',
          'renaissance': 'Renascimento da matemática na Europa',
          'scientific_revolution': 'Desenvolvimento do cálculo e análise',
          'modern_mathematics': 'Abstração e formalização rigorosa'
        }
      },
      physics: {
        concepts: {
          'force': 'Interação que pode alterar o movimento de um objeto',
          'energy': 'Capacidade de realizar trabalho',
          'matter': 'Tudo que ocupa espaço e tem massa',
          'gravity': 'Força de atração entre objetos com massa',
          'electromagnetism': 'Força entre partículas carregadas',
          'nuclear_force': 'Força que mantém prótons e nêutrons unidos',
          'wave': 'Oscilação que transporta energia',
          'particle': 'Objeto fundamental da matéria',
          'field': 'Região do espaço onde uma força atua',
          'quantum': 'Menor quantidade de energia possível'
        },
        rules: {
          'newton_laws': 'Três leis fundamentais do movimento',
          'conservation_energy': 'Energia não pode ser criada nem destruída',
          'conservation_momentum': 'Momento linear é conservado em sistemas isolados',
          'conservation_mass': 'Massa é conservada em reações químicas',
          'thermodynamics_laws': 'Quatro leis fundamentais da termodinâmica'
        },
        theories: {
          'relativity': 'Teoria de Einstein sobre espaço, tempo e gravidade',
          'quantum_mechanics': 'Teoria do comportamento da matéria em escala atômica',
          'standard_model': 'Teoria das partículas fundamentais e forças',
          'string_theory': 'Teoria que propõe que partículas são cordas vibrantes'
        }
      },
      computer_science: {
        concepts: {
          'algorithm': 'Sequência finita de instruções para resolver um problema',
          'data_structure': 'Forma organizada de armazenar e acessar dados',
          'programming': 'Processo de criar instruções para computadores',
          'artificial_intelligence': 'Simulação de inteligência humana em máquinas',
          'machine_learning': 'Algoritmos que aprendem com dados',
          'database': 'Sistema organizado para armazenar e recuperar dados',
          'network': 'Sistema de computadores interconectados',
          'operating_system': 'Software que gerencia recursos do computador',
          'compiler': 'Programa que traduz código fonte para código máquina',
          'encryption': 'Processo de codificar informações para segurança'
        },
        rules: {
          'moore_law': 'Número de transistores dobra a cada 2 anos',
          'amdahl_law': 'Limite teórico de melhoria com paralelização',
          'nielsen_law': 'Largura de banda de usuários cresce 50% ao ano',
          'metcalfe_law': 'Valor de uma rede cresce com o quadrado do número de usuários'
        }
      }
    };

    return universalKnowledge[domain] || {
      concepts: {},
      rules: {},
      examples: {},
      patterns: {},
      facts: {},
      theories: {},
      discoveries: {},
      inventions: {},
      people: {},
      events: {}
    };
  }

  async connectExternalSources() {
    console.log('🌐 Conectando fontes externas de conhecimento...');
    
    // APIs de conhecimento universal
    const externalSources = {
      'wikipedia': {
        baseUrl: 'https://en.wikipedia.org/api/rest_v1',
        enabled: true,
        rateLimit: 1000 // requests per hour
      },
      'wikidata': {
        baseUrl: 'https://www.wikidata.org/w/api.php',
        enabled: true,
        rateLimit: 1000
      },
      'openai': {
        baseUrl: 'https://api.openai.com/v1',
        enabled: false, // Desabilitado para manter independência
        rateLimit: 100
      },
      'wolfram_alpha': {
        baseUrl: 'https://api.wolframalpha.com/v1',
        enabled: false,
        rateLimit: 100
      },
      'arxiv': {
        baseUrl: 'http://export.arxiv.org/api',
        enabled: true,
        rateLimit: 500
      },
      'pubmed': {
        baseUrl: 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils',
        enabled: true,
        rateLimit: 300
      }
    };

    for (const [name, config] of Object.entries(externalSources)) {
      this.externalSources.set(name, config);
      console.log(`🔗 Fonte conectada: ${name}`);
    }
  }

  async buildKnowledgeGraph() {
    console.log('🕸️ Construindo grafo de conhecimento...');
    
    // Construir relações entre conceitos
    for (const [domain, knowledge] of this.knowledgeBase) {
      for (const [concept, definition] of knowledge.concepts) {
        // Extrair entidades relacionadas
        const relatedConcepts = this.extractRelatedConcepts(definition, domain);
        
        // Adicionar ao grafo
        this.knowledgeGraph.set(concept, {
          domain,
          definition,
          related: relatedConcepts,
          confidence: 1.0,
          lastUpdated: new Date().toISOString()
        });
      }
    }
    
    console.log(`✅ Grafo de conhecimento construído: ${this.knowledgeGraph.size} conceitos`);
  }

  extractRelatedConcepts(definition, domain) {
    const related = [];
    const words = definition.toLowerCase().split(/\s+/);
    
    // Buscar conceitos relacionados no mesmo domínio
    const domainKnowledge = this.knowledgeBase.get(domain);
    if (domainKnowledge) {
      for (const [concept, conceptDef] of domainKnowledge.concepts) {
        if (words.some(word => conceptDef.toLowerCase().includes(word))) {
          related.push({
            concept,
            domain,
            relationship: 'related',
            confidence: 0.8
          });
        }
      }
    }
    
    return related;
  }

  async indexSynonymsAndCategories() {
    console.log('📝 Indexando sinônimos e categorias...');
    
    // Sinônimos comuns
    const synonyms = {
      'computer': ['pc', 'machine', 'device', 'system'],
      'programming': ['coding', 'development', 'software engineering'],
      'mathematics': ['math', 'maths', 'mathematical science'],
      'physics': ['physical science', 'natural philosophy'],
      'chemistry': ['chemical science', 'molecular science'],
      'biology': ['life science', 'biological science'],
      'artificial_intelligence': ['ai', 'machine intelligence', 'computational intelligence'],
      'machine_learning': ['ml', 'statistical learning', 'predictive modeling'],
      'algorithm': ['procedure', 'method', 'process', 'technique'],
      'database': ['db', 'data store', 'information system']
    };
    
    for (const [term, syns] of Object.entries(synonyms)) {
      this.synonyms.set(term, syns);
      for (const syn of syns) {
        this.synonyms.set(syn, [term, ...syns.filter(s => s !== syn)]);
      }
    }
    
    // Categorias hierárquicas
    const categories = {
      'science': ['physics', 'chemistry', 'biology', 'mathematics', 'astronomy'],
      'technology': ['computer_science', 'engineering', 'robotics', 'ai_ml'],
      'humanities': ['philosophy', 'history', 'literature', 'art', 'music'],
      'social_sciences': ['psychology', 'sociology', 'economics', 'politics'],
      'applied_sciences': ['medicine', 'engineering', 'agriculture', 'architecture']
    };
    
    for (const [category, domains] of Object.entries(categories)) {
      this.categories.set(category, domains);
    }
    
    console.log('✅ Sinônimos e categorias indexados');
  }

  async searchKnowledge(query, domain = null, limit = 10) {
    if (!this.isInitialized) {
      throw new Error('Gerenciador de conhecimento não inicializado');
    }

    const results = [];
    const queryLower = query.toLowerCase();
    
    // Buscar no conhecimento local
    for (const [dom, knowledge] of this.knowledgeBase) {
      if (domain && dom !== domain) continue;
      
      for (const [concept, definition] of knowledge.concepts) {
        const score = this.calculateRelevanceScore(queryLower, concept, definition);
        
        if (score > 0.3) {
          results.push({
            concept,
            domain: dom,
            definition,
            score,
            source: 'local'
          });
        }
      }
    }
    
    // Buscar no grafo de conhecimento
    for (const [concept, node] of this.knowledgeGraph) {
      if (domain && node.domain !== domain) continue;
      
      const score = this.calculateRelevanceScore(queryLower, concept, node.definition);
      
      if (score > 0.3) {
        results.push({
          concept,
          domain: node.domain,
          definition: node.definition,
          score,
          source: 'graph',
          related: node.related
        });
      }
    }
    
    // Ordenar por relevância e limitar
    return results
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  calculateRelevanceScore(query, concept, definition) {
    let score = 0;
    
    // Busca exata
    if (concept.toLowerCase().includes(query)) {
      score += 1.0;
    }
    
    if (definition.toLowerCase().includes(query)) {
      score += 0.8;
    }
    
    // Busca por sinônimos
    const conceptSynonyms = this.synonyms.get(concept) || [];
    for (const syn of conceptSynonyms) {
      if (syn.toLowerCase().includes(query)) {
        score += 0.6;
        break;
      }
    }
    
    // Busca por palavras-chave
    const queryWords = query.split(/\s+/);
    const definitionWords = definition.toLowerCase().split(/\s+/);
    
    for (const word of queryWords) {
      if (definitionWords.includes(word)) {
        score += 0.3;
      }
    }
    
    return Math.min(score, 1.0);
  }

  async addConcept(domain, concept, definition, examples = [], metadata = {}) {
    if (!this.knowledgeBase.has(domain)) {
      this.knowledgeBase.set(domain, {
        concepts: new Map(),
        rules: new Map(),
        examples: new Map(),
        patterns: new Map(),
        facts: new Map(),
        theories: new Map(),
        discoveries: new Map(),
        inventions: new Map(),
        people: new Map(),
        events: new Map()
      });
    }
    
    const domainKnowledge = this.knowledgeBase.get(domain);
    domainKnowledge.concepts.set(concept, definition);
    
    if (examples.length > 0) {
      domainKnowledge.examples.set(concept, examples);
    }
    
    // Adicionar ao grafo de conhecimento
    const relatedConcepts = this.extractRelatedConcepts(definition, domain);
    this.knowledgeGraph.set(concept, {
      domain,
      definition,
      related: relatedConcepts,
      confidence: metadata.confidence || 0.8,
      lastUpdated: new Date().toISOString(),
      ...metadata
    });
    
    // Salvar no arquivo
    await this.saveDomainKnowledge(domain);
    
    console.log(`🧠 Novo conceito adicionado: ${concept} em ${domain}`);
  }

  async saveDomainKnowledge(domain) {
    const domainPath = path.join(__dirname, '../knowledge', domain);
    const domainKnowledge = this.knowledgeBase.get(domain);
    
    if (!domainKnowledge) return;
    
    const knowledgeFiles = {
      'concepts.json': Object.fromEntries(domainKnowledge.concepts),
      'rules.json': Object.fromEntries(domainKnowledge.rules),
      'examples.json': Object.fromEntries(domainKnowledge.examples),
      'patterns.json': Object.fromEntries(domainKnowledge.patterns),
      'facts.json': Object.fromEntries(domainKnowledge.facts),
      'theories.json': Object.fromEntries(domainKnowledge.theories),
      'discoveries.json': Object.fromEntries(domainKnowledge.discoveries),
      'inventions.json': Object.fromEntries(domainKnowledge.inventions),
      'people.json': Object.fromEntries(domainKnowledge.people),
      'events.json': Object.fromEntries(domainKnowledge.events)
    };
    
    for (const [filename, content] of Object.entries(knowledgeFiles)) {
      const filePath = path.join(domainPath, filename);
      await fs.writeFile(filePath, JSON.stringify(content, null, 2));
    }
  }

  async getStats() {
    const stats = {
      totalConcepts: 0,
      totalDomains: this.knowledgeBase.size,
      knowledgeGraphSize: this.knowledgeGraph.size,
      synonymsCount: this.synonyms.size,
      categoriesCount: this.categories.size,
      externalSourcesCount: this.externalSources.size,
      domains: []
    };
    
    for (const [domain, knowledge] of this.knowledgeBase) {
      const domainStats = {
        name: domain,
        concepts: knowledge.concepts.size,
        rules: knowledge.rules.size,
        examples: knowledge.examples.size,
        patterns: knowledge.patterns.size,
        facts: knowledge.facts.size,
        theories: knowledge.theories.size,
        discoveries: knowledge.discoveries.size,
        inventions: knowledge.inventions.size,
        people: knowledge.people.size,
        events: knowledge.events.size
      };
      
      stats.domains.push(domainStats);
      stats.totalConcepts += knowledge.concepts.size;
    }
    
    return stats;
  }

  async backup() {
    const backupPath = path.join(this.dataPath, '../backup/knowledge');
    await fs.mkdir(backupPath, { recursive: true });
    
    // Backup da base de conhecimento
    for (const [domain, knowledge] of this.knowledgeBase) {
      const domainBackupPath = path.join(backupPath, domain);
      await fs.mkdir(domainBackupPath, { recursive: true });
      
      await this.saveDomainKnowledge(domain);
    }
    
    // Backup do grafo de conhecimento
    const graphBackupPath = path.join(backupPath, 'knowledge-graph.json');
    const graphData = Object.fromEntries(this.knowledgeGraph);
    await fs.writeFile(graphBackupPath, JSON.stringify(graphData, null, 2));
    
    console.log('✅ Backup do conhecimento realizado');
  }

  async restore(backupPath) {
    const knowledgeBackupPath = path.join(backupPath, 'knowledge');
    
    if (await fs.access(knowledgeBackupPath).then(() => true).catch(() => false)) {
      const domains = await fs.readdir(knowledgeBackupPath);
      
      for (const domain of domains) {
        const domainPath = path.join(knowledgeBackupPath, domain);
        const stat = await fs.stat(domainPath);
        
        if (stat.isDirectory()) {
          const knowledge = await this.loadDomainKnowledge(domainPath);
          this.knowledgeBase.set(domain, knowledge);
        }
      }
      
      // Restaurar grafo de conhecimento
      const graphBackupPath = path.join(knowledgeBackupPath, 'knowledge-graph.json');
      if (await fs.access(graphBackupPath).then(() => true).catch(() => false)) {
        const graphData = await fs.readFile(graphBackupPath, 'utf8');
        const graph = JSON.parse(graphData);
        this.knowledgeGraph = new Map(Object.entries(graph));
      }
      
      console.log('✅ Conhecimento restaurado');
    }
  }
}

module.exports = AIKnowledgeManager; 