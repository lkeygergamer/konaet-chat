const LocalAIProcessor = require('../ai/services/local-ai-processor');

class NLPController {
  constructor() {
    this.localAI = new LocalAIProcessor();
    this.initialize();
  }

  async initialize() {
    try {
      await this.localAI.initialize();
      console.log('✅ NLP Controller inicializado');
    } catch (error) {
      console.error('❌ Erro ao inicializar NLP Controller:', error);
    }
  }

  async analyze(req, res) {
    try {
      const { text, language = 'auto', analysis = 'all' } = req.body;
      
      if (!text) {
        return res.status(400).json({ 
          error: 'text é obrigatório',
          example: {
            text: "Estou muito feliz hoje!",
            language: "pt",
            analysis: "all" // ou "sentiment", "entities", "topics", "keywords"
          }
        });
      }

      console.log(`🧠 Analisando texto: "${text.substring(0, 50)}..." (idioma: ${language})`);
      
      const startTime = Date.now();
      const result = await this.localAI.processNLP(text, language);
      const processingTime = Date.now() - startTime;

      // Filtrar análise baseado no parâmetro
      let response = {
        success: true,
        text,
        language: result.language,
        wordCount: result.wordCount,
        characterCount: result.characterCount,
        processingTime,
        api: 'local',
        timestamp: new Date().toISOString()
      };

      if (analysis === 'all' || analysis === 'sentiment') {
        response.sentiment = result.sentiment;
      }

      if (analysis === 'all' || analysis === 'entities') {
        response.entities = result.entities;
      }

      if (analysis === 'all' || analysis === 'topics') {
        response.topics = result.topics;
      }

      if (analysis === 'all' || analysis === 'tokens') {
        response.tokens = result.tokens;
      }

      res.json(response);

    } catch (error) {
      console.error('❌ Erro na análise NLP:', error);
      res.status(500).json({ 
        error: 'Erro interno na análise NLP',
        details: error.message,
        api: 'local'
      });
    }
  }

  async analyzeSentiment(req, res) {
    try {
      const { text, language = 'auto' } = req.body;
      
      if (!text) {
        return res.status(400).json({ error: 'text é obrigatório' });
      }

      console.log(`😊 Analisando sentimento: "${text.substring(0, 50)}..."`);
      
      const startTime = Date.now();
      const result = await this.localAI.processNLP(text, language);
      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        text,
        sentiment: result.sentiment,
        language: result.language,
        processingTime,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro na análise de sentimento:', error);
      res.status(500).json({ 
        error: 'Erro interno na análise de sentimento',
        details: error.message
      });
    }
  }

  async extractEntities(req, res) {
    try {
      const { text, language = 'auto' } = req.body;
      
      if (!text) {
        return res.status(400).json({ error: 'text é obrigatório' });
      }

      console.log(`🏷️ Extraindo entidades: "${text.substring(0, 50)}..."`);
      
      const startTime = Date.now();
      const result = await this.localAI.processNLP(text, language);
      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        text,
        entities: result.entities,
        language: result.language,
        processingTime,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro na extração de entidades:', error);
      res.status(500).json({ 
        error: 'Erro interno na extração de entidades',
        details: error.message
      });
    }
  }

  async extractTopics(req, res) {
    try {
      const { text, language = 'auto' } = req.body;
      
      if (!text) {
        return res.status(400).json({ error: 'text é obrigatório' });
      }

      console.log(`📋 Extraindo tópicos: "${text.substring(0, 50)}..."`);
      
      const startTime = Date.now();
      const result = await this.localAI.processNLP(text, language);
      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        text,
        topics: result.topics,
        language: result.language,
        processingTime,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro na extração de tópicos:', error);
      res.status(500).json({ 
        error: 'Erro interno na extração de tópicos',
        details: error.message
      });
    }
  }

  async tokenize(req, res) {
    try {
      const { text, language = 'auto' } = req.body;
      
      if (!text) {
        return res.status(400).json({ error: 'text é obrigatório' });
      }

      console.log(`🔤 Tokenizando: "${text.substring(0, 50)}..."`);
      
      const startTime = Date.now();
      const result = await this.localAI.processNLP(text, language);
      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        text,
        tokens: result.tokens,
        wordCount: result.wordCount,
        language: result.language,
        processingTime,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro na tokenização:', error);
      res.status(500).json({ 
        error: 'Erro interno na tokenização',
        details: error.message
      });
    }
  }

  async batchAnalyze(req, res) {
    try {
      const { texts, language = 'auto', analysis = 'all' } = req.body;
      
      if (!Array.isArray(texts) || texts.length === 0) {
        return res.status(400).json({ error: 'texts deve ser um array não vazio' });
      }

      console.log(`🧠 Analisando ${texts.length} textos em lote`);
      
      const startTime = Date.now();
      const results = [];

      for (const text of texts) {
        try {
          const result = await this.localAI.processNLP(text, language);
          
          let analysisResult = {
            text,
            language: result.language,
            wordCount: result.wordCount,
            characterCount: result.characterCount,
            success: true
          };

          if (analysis === 'all' || analysis === 'sentiment') {
            analysisResult.sentiment = result.sentiment;
          }

          if (analysis === 'all' || analysis === 'entities') {
            analysisResult.entities = result.entities;
          }

          if (analysis === 'all' || analysis === 'topics') {
            analysisResult.topics = result.topics;
          }

          if (analysis === 'all' || analysis === 'tokens') {
            analysisResult.tokens = result.tokens;
          }

          results.push(analysisResult);
        } catch (error) {
          results.push({
            text,
            error: error.message,
            success: false
          });
        }
      }

      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        results,
        totalTexts: texts.length,
        successfulAnalyses: results.filter(r => r.success).length,
        processingTime,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro na análise em lote:', error);
      res.status(500).json({ 
        error: 'Erro interno na análise em lote',
        details: error.message
      });
    }
  }

  async getStats(req, res) {
    try {
      const stats = this.localAI.getStats();
      res.json({
        success: true,
        stats,
        api: 'local',
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ 
        error: 'Erro ao obter estatísticas',
        details: error.message
      });
    }
  }
}

const nlpController = new NLPController();

module.exports = nlpController; 