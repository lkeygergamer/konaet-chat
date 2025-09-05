const axios = require('axios');
const NodeCache = require('node-cache');
const cron = require('node-cron');
const fs = require('fs').promises;
const path = require('path');

// APIs de IA Avançada
const OpenAI = require('openai');
const Anthropic = require('anthropic');

// APIs de Conhecimento
const WolframAlpha = require('wolfram-alpha');
const Wikipedia = require('wikipedia');
const Arxiv = require('arxiv');
const GitHub = require('github');

// APIs de Dados
const NewsAPI = require('newsapi');
const AlphaVantage = require('alpha-vantage');

// APIs de Processamento
const Replicate = require('replicate');
const { HfInference } = require('@huggingface/inference');

class UniversalAPIManager {
  constructor() {
    this.cache = new NodeCache({ stdTTL: 3600 }); // 1 hora
    this.apiStats = new Map();
    this.fallbackChain = [];
    this.isInitialized = false;
    
    // Configurar APIs
    this.setupAPIs();
    
    // Configurar cache inteligente
    this.setupCache();
    
    // Configurar monitoramento
    this.setupMonitoring();
  }

  async initialize() {
    console.log('🌐 Inicializando Universal API Manager...');
    
    try {
      // Testar conectividade das APIs
      await this.testAPIConnectivity();
      
      // Configurar fallback chain
      this.setupFallbackChain();
      
      // Iniciar monitoramento
      this.startMonitoring();
      
      this.isInitialized = true;
      console.log('✅ Universal API Manager inicializado!');
      console.log(`🌍 ${this.getActiveAPICount()} APIs ativas`);
      
    } catch (error) {
      console.error('❌ Erro ao inicializar Universal API Manager:', error);
      throw error;
    }
  }

  setupAPIs() {
    // OpenAI
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });

    // Anthropic Claude
    this.anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY
    });

    // Wolfram Alpha
    this.wolfram = WolframAlpha.createClient(process.env.WOLFRAM_APP_ID);

    // Wikipedia
    this.wikipedia = Wikipedia;

    // ArXiv
    this.arxiv = Arxiv;

    // GitHub
    this.github = new GitHub({
      token: process.env.GITHUB_TOKEN
    });

    // News API
    this.newsapi = new NewsAPI(process.env.NEWS_API_KEY);

    // Alpha Vantage
    this.alphavantage = AlphaVantage({ key: process.env.ALPHA_VANTAGE_KEY });

    // Replicate
    this.replicate = new Replicate({
      auth: process.env.REPLICATE_API_TOKEN
    });

    // Hugging Face
    this.huggingface = new HfInference(process.env.HUGGINGFACE_API_KEY);
  }

  setupCache() {
    // Cache inteligente com TTL variável
    this.cache.on('expired', (key, value) => {
      console.log(`🗑️ Cache expirado: ${key}`);
    });

    // Cache de respostas de IA
    this.aiCache = new NodeCache({ stdTTL: 7200 }); // 2 horas
    
    // Cache de dados científicos
    this.scienceCache = new NodeCache({ stdTTL: 86400 }); // 24 horas
    
    // Cache de notícias
    this.newsCache = new NodeCache({ stdTTL: 1800 }); // 30 minutos
  }

  setupFallbackChain() {
    this.fallbackChain = [
      { name: 'local', priority: 1 },
      { name: 'openai', priority: 2 },
      { name: 'anthropic', priority: 3 },
      { name: 'wolfram', priority: 4 },
      { name: 'wikipedia', priority: 5 },
      { name: 'arxiv', priority: 6 },
      { name: 'github', priority: 7 }
    ];
  }

  async testAPIConnectivity() {
    console.log('🔗 Testando conectividade das APIs...');
    
    const tests = [
      { name: 'OpenAI', test: () => this.openai.models.list() },
      { name: 'Anthropic', test: () => this.anthropic.messages.create({ model: 'claude-3-sonnet-20240229', max_tokens: 1, messages: [{ role: 'user', content: 'test' }] }) },
      { name: 'Wolfram', test: () => this.wolfram.query('2+2') },
      { name: 'News API', test: () => this.newsapi.v2.topHeadlines({ country: 'us', pageSize: 1 }) },
      { name: 'GitHub', test: () => this.github.rest.users.getAuthenticated() }
    ];

    for (const test of tests) {
      try {
        await test.test();
        console.log(`✅ ${test.name}: Conectado`);
        this.apiStats.set(test.name, { status: 'active', lastTest: Date.now() });
      } catch (error) {
        console.warn(`⚠️ ${test.name}: ${error.message}`);
        this.apiStats.set(test.name, { status: 'inactive', lastTest: Date.now(), error: error.message });
      }
    }
  }

  async processAdvancedQuery(query, context = {}) {
    if (!this.isInitialized) {
      throw new Error('Universal API Manager não inicializado');
    }

    console.log(`🧠 Processando query avançada: "${query.substring(0, 50)}..."`);
    
    const startTime = Date.now();
    const queryId = this.generateQueryId();
    
    try {
      // 1. Análise da query
      const analysis = await this.analyzeQuery(query, context);
      
      // 2. Seleção da melhor API
      const selectedAPI = await this.selectBestAPI(analysis);
      
      // 3. Processamento com fallback
      const result = await this.processWithFallback(query, analysis, selectedAPI);
      
      // 4. Enriquecimento com dados adicionais
      const enrichedResult = await this.enrichResult(result, analysis);
      
      // 5. Cache do resultado
      this.cacheResult(queryId, enrichedResult);
      
      // 6. Atualizar estatísticas
      this.updateStats(selectedAPI.name, Date.now() - startTime);
      
      return {
        success: true,
        query,
        result: enrichedResult,
        api: selectedAPI.name,
        processingTime: Date.now() - startTime,
        confidence: enrichedResult.confidence || 0.9,
        sources: enrichedResult.sources || [],
        metadata: {
          queryId,
          timestamp: new Date().toISOString(),
          analysis,
          cacheHit: false
        }
      };
      
    } catch (error) {
      console.error('❌ Erro no processamento avançado:', error);
      return {
        success: false,
        error: error.message,
        fallback: await this.getFallbackResponse(query)
      };
    }
  }

  async analyzeQuery(query, context) {
    const analysis = {
      type: 'general',
      complexity: 'medium',
      domains: [],
      requiresRealTime: false,
      requiresVisual: false,
      requiresMath: false,
      requiresCode: false,
      requiresNews: false
    };

    // Detectar tipo de query
    if (query.toLowerCase().includes('calcular') || query.toLowerCase().includes('math') || query.toLowerCase().includes('equation')) {
      analysis.type = 'mathematical';
      analysis.requiresMath = true;
    }
    
    if (query.toLowerCase().includes('código') || query.toLowerCase().includes('program') || query.toLowerCase().includes('github')) {
      analysis.type = 'programming';
      analysis.requiresCode = true;
    }
    
    if (query.toLowerCase().includes('notícia') || query.toLowerCase().includes('news') || query.toLowerCase().includes('atual')) {
      analysis.type = 'news';
      analysis.requiresNews = true;
      analysis.requiresRealTime = true;
    }
    
    if (query.toLowerCase().includes('imagem') || query.toLowerCase().includes('gerar') || query.toLowerCase().includes('criar')) {
      analysis.type = 'creative';
      analysis.requiresVisual = true;
    }

    // Detectar domínios
    const domains = ['science', 'technology', 'history', 'philosophy', 'art', 'medicine', 'economics'];
    analysis.domains = domains.filter(domain => 
      query.toLowerCase().includes(domain)
    );

    // Detectar complexidade
    const wordCount = query.split(' ').length;
    if (wordCount > 50) analysis.complexity = 'high';
    else if (wordCount > 20) analysis.complexity = 'medium';
    else analysis.complexity = 'low';

    return analysis;
  }

  async selectBestAPI(analysis) {
    // Seleção inteligente baseada na análise
    if (analysis.requiresMath) {
      return { name: 'wolfram', priority: 1 };
    }
    
    if (analysis.requiresCode) {
      return { name: 'github', priority: 1 };
    }
    
    if (analysis.requiresNews) {
      return { name: 'newsapi', priority: 1 };
    }
    
    if (analysis.requiresVisual) {
      return { name: 'replicate', priority: 1 };
    }
    
    if (analysis.complexity === 'high') {
      return { name: 'anthropic', priority: 1 };
    }
    
    if (analysis.domains.includes('science')) {
      return { name: 'arxiv', priority: 1 };
    }
    
    // Fallback para OpenAI
    return { name: 'openai', priority: 2 };
  }

  async processWithFallback(query, analysis, selectedAPI) {
    const apis = [selectedAPI, ...this.fallbackChain.filter(api => api.name !== selectedAPI.name)];
    
    for (const api of apis) {
      try {
        console.log(`🔄 Tentando API: ${api.name}`);
        
        switch (api.name) {
          case 'openai':
            return await this.processWithOpenAI(query, analysis);
          case 'anthropic':
            return await this.processWithAnthropic(query, analysis);
          case 'wolfram':
            return await this.processWithWolfram(query, analysis);
          case 'wikipedia':
            return await this.processWithWikipedia(query, analysis);
          case 'arxiv':
            return await this.processWithArxiv(query, analysis);
          case 'github':
            return await this.processWithGitHub(query, analysis);
          case 'newsapi':
            return await this.processWithNewsAPI(query, analysis);
          case 'local':
            return await this.processWithLocal(query, analysis);
          default:
            continue;
        }
      } catch (error) {
        console.warn(`⚠️ API ${api.name} falhou:`, error.message);
        continue;
      }
    }
    
    throw new Error('Todas as APIs falharam');
  }

  async processWithOpenAI(query, analysis) {
    const response = await this.openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `Você é uma IA avançada especializada em ${analysis.domains.join(', ')}. Forneça respostas detalhadas e precisas.`
        },
        {
          role: 'user',
          content: query
        }
      ],
      max_tokens: 2000,
      temperature: 0.7
    });

    return {
      text: response.choices[0].message.content,
      confidence: 0.9,
      sources: ['OpenAI GPT-4'],
      api: 'openai'
    };
  }

  async processWithAnthropic(query, analysis) {
    const response = await this.anthropic.messages.create({
      model: 'claude-3-sonnet-20240229',
      max_tokens: 2000,
      messages: [
        {
          role: 'user',
          content: query
        }
      ]
    });

    return {
      text: response.content[0].text,
      confidence: 0.95,
      sources: ['Anthropic Claude'],
      api: 'anthropic'
    };
  }

  async processWithWolfram(query, analysis) {
    const result = await this.wolfram.query(query);
    
    return {
      text: result.pods.map(pod => `${pod.title}: ${pod.subpods[0].plaintext}`).join('\n'),
      confidence: 0.98,
      sources: ['Wolfram Alpha'],
      api: 'wolfram',
      rawData: result
    };
  }

  async processWithWikipedia(query, analysis) {
    const search = await this.wikipedia.search(query, { limit: 3 });
    const articles = await Promise.all(
      search.results.map(async (result) => {
        const page = await this.wikipedia.page(result.title);
        const summary = await page.summary();
        return { title: result.title, summary: summary.extract };
      })
    );

    return {
      text: articles.map(article => `${article.title}:\n${article.summary}`).join('\n\n'),
      confidence: 0.85,
      sources: articles.map(a => `Wikipedia: ${a.title}`),
      api: 'wikipedia'
    };
  }

  async processWithArxiv(query, analysis) {
    const search = await this.arxiv.search({
      search_query: query,
      max_results: 5
    });

    const papers = search.entries.map(entry => ({
      title: entry.title,
      authors: entry.authors.map(a => a.name).join(', '),
      summary: entry.summary,
      published: entry.published
    }));

    return {
      text: papers.map(paper => `${paper.title}\nAutores: ${paper.authors}\n${paper.summary}`).join('\n\n'),
      confidence: 0.9,
      sources: papers.map(p => `arXiv: ${p.title}`),
      api: 'arxiv'
    };
  }

  async processWithGitHub(query, analysis) {
    const search = await this.github.rest.search.repos({
      q: query,
      sort: 'stars',
      order: 'desc',
      per_page: 5
    });

    const repos = search.data.items.map(repo => ({
      name: repo.full_name,
      description: repo.description,
      stars: repo.stargazers_count,
      language: repo.language,
      url: repo.html_url
    }));

    return {
      text: repos.map(repo => `${repo.name} (${repo.language})\n${repo.description}\n⭐ ${repo.stars} stars`).join('\n\n'),
      confidence: 0.8,
      sources: repos.map(r => `GitHub: ${r.name}`),
      api: 'github'
    };
  }

  async processWithNewsAPI(query, analysis) {
    const news = await this.newsapi.v2.everything({
      q: query,
      language: 'en',
      sortBy: 'relevancy',
      pageSize: 5
    });

    const articles = news.articles.map(article => ({
      title: article.title,
      description: article.description,
      url: article.url,
      publishedAt: article.publishedAt
    }));

    return {
      text: articles.map(article => `${article.title}\n${article.description}\n${article.publishedAt}`).join('\n\n'),
      confidence: 0.85,
      sources: articles.map(a => `News: ${a.title}`),
      api: 'newsapi'
    };
  }

  async processWithLocal(query, analysis) {
    // Processamento local como fallback
    return {
      text: `Resposta local para: ${query}`,
      confidence: 0.6,
      sources: ['Local AI'],
      api: 'local'
    };
  }

  async enrichResult(result, analysis) {
    // Enriquecer com dados adicionais baseado na análise
    const enriched = { ...result };
    
    if (analysis.requiresRealTime) {
      enriched.realTimeData = await this.getRealTimeData(analysis);
    }
    
    if (analysis.domains.includes('science')) {
      enriched.scientificContext = await this.getScientificContext(analysis);
    }
    
    if (analysis.requiresMath) {
      enriched.mathematicalContext = await this.getMathematicalContext(analysis);
    }
    
    return enriched;
  }

  async getRealTimeData(analysis) {
    // Obter dados em tempo real (clima, notícias, etc.)
    return {
      timestamp: new Date().toISOString(),
      weather: await this.getWeatherData(),
      news: await this.getLatestNews()
    };
  }

  async getScientificContext(analysis) {
    // Contexto científico adicional
    return {
      recentPapers: await this.getRecentPapers(analysis.domains),
      scientificNews: await this.getScientificNews()
    };
  }

  async getMathematicalContext(analysis) {
    // Contexto matemático adicional
    return {
      formulas: await this.getRelevantFormulas(),
      examples: await this.getMathematicalExamples()
    };
  }

  async getWeatherData() {
    try {
      const response = await axios.get(`http://api.openweathermap.org/data/2.5/weather?q=London&appid=${process.env.OPENWEATHER_API_KEY}`);
      return response.data;
    } catch (error) {
      return null;
    }
  }

  async getLatestNews() {
    try {
      const news = await this.newsapi.v2.topHeadlines({
        country: 'us',
        pageSize: 3
      });
      return news.articles;
    } catch (error) {
      return [];
    }
  }

  async getRecentPapers(domains) {
    try {
      const search = await this.arxiv.search({
        search_query: domains.join(' OR '),
        max_results: 3,
        sortBy: 'submittedDate',
        sortOrder: 'descending'
      });
      return search.entries;
    } catch (error) {
      return [];
    }
  }

  async getScientificNews() {
    try {
      const news = await this.newsapi.v2.everything({
        q: 'science OR research OR discovery',
        language: 'en',
        sortBy: 'publishedAt',
        pageSize: 3
      });
      return news.articles;
    } catch (error) {
      return [];
    }
  }

  async getRelevantFormulas() {
    // Retornar fórmulas relevantes
    return [
      'E = mc²',
      'F = ma',
      'a² + b² = c²'
    ];
  }

  async getMathematicalExamples() {
    // Retornar exemplos matemáticos
    return [
      'Exemplo 1: Resolução de equação quadrática',
      'Exemplo 2: Cálculo de derivada',
      'Exemplo 3: Integração por partes'
    ];
  }

  cacheResult(queryId, result) {
    this.cache.set(queryId, result);
  }

  updateStats(apiName, processingTime) {
    const stats = this.apiStats.get(apiName) || { calls: 0, totalTime: 0 };
    stats.calls++;
    stats.totalTime += processingTime;
    stats.averageTime = stats.totalTime / stats.calls;
    stats.lastUsed = Date.now();
    this.apiStats.set(apiName, stats);
  }

  generateQueryId() {
    return `query_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  getActiveAPICount() {
    return Array.from(this.apiStats.values()).filter(stat => stat.status === 'active').length;
  }

  startMonitoring() {
    // Monitoramento a cada 5 minutos
    cron.schedule('*/5 * * * *', () => {
      this.testAPIConnectivity();
    });
  }

  async getFallbackResponse(query) {
    return {
      text: `Desculpe, não consegui processar sua pergunta: "${query}". Tente reformular ou perguntar algo diferente.`,
      confidence: 0.3,
      sources: ['Fallback System']
    };
  }

  getStats() {
    return {
      activeAPIs: this.getActiveAPICount(),
      totalAPIs: this.apiStats.size,
      cacheSize: this.cache.size,
      apiStats: Object.fromEntries(this.apiStats)
    };
  }
}

module.exports = UniversalAPIManager; 