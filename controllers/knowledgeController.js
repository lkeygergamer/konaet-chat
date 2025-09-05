const KnowledgeManager = require('../ai/services/knowledge-manager');
const AIService = require('../ai/services/ai-service');

class KnowledgeController {
  constructor() {
    this.knowledgeManager = new KnowledgeManager();
    this.aiService = new AIService();
    this.initialize();
  }

  async initialize() {
    try {
      await this.knowledgeManager.initialize();
      console.log('✅ Knowledge Controller inicializado');
    } catch (error) {
      console.error('❌ Erro ao inicializar Knowledge Controller:', error);
    }
  }

  async search(req, res) {
    try {
      const { query, limit = 10, sources = [], filters = {} } = req.body;
      
      if (!query) {
        return res.status(400).json({ 
          error: 'query é obrigatória',
          example: {
            query: "inteligência artificial",
            limit: 10,
            sources: ["wikipedia", "arxiv", "gutenberg"],
            filters: {
              language: "pt",
              dateRange: "2020-2024",
              category: "technology"
            }
          }
        });
      }

      console.log(`📚 Buscando conhecimento: "${query}"`);
      
      const startTime = Date.now();
      const results = await this.knowledgeManager.semanticSearch(query, {
        limit,
        sources,
        filters
      });
      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        query,
        results,
        totalResults: results.length,
        processingTime,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro na busca de conhecimento:', error);
      res.status(500).json({ 
        error: 'Erro interno na busca de conhecimento',
        details: error.message,
        api: 'local'
      });
    }
  }

  async searchBySource(req, res) {
    try {
      const { query, source, limit = 10 } = req.body;
      
      if (!query) {
        return res.status(400).json({ error: 'query é obrigatória' });
      }

      if (!source) {
        return res.status(400).json({ error: 'source é obrigatória' });
      }

      console.log(`📚 Buscando em ${source}: "${query}"`);
      
      const startTime = Date.now();
      const results = await this.knowledgeManager.searchBySource(query, source, limit);
      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        query,
        source,
        results,
        totalResults: results.length,
        processingTime,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro na busca por fonte:', error);
      res.status(500).json({ 
        error: 'Erro interno na busca por fonte',
        details: error.message
      });
    }
  }

  async getDocument(req, res) {
    try {
      const { documentId } = req.params;
      
      if (!documentId) {
        return res.status(400).json({ error: 'documentId é obrigatório' });
      }

      console.log(`📄 Obtendo documento: ${documentId}`);
      
      const startTime = Date.now();
      const document = await this.knowledgeManager.getDocument(documentId);
      const processingTime = Date.now() - startTime;

      if (!document) {
        return res.status(404).json({ error: 'Documento não encontrado' });
      }

      res.json({
        success: true,
        document,
        processingTime,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro ao obter documento:', error);
      res.status(500).json({ 
        error: 'Erro interno ao obter documento',
        details: error.message
      });
    }
  }

  async getRelatedDocuments(req, res) {
    try {
      const { documentId, limit = 5 } = req.params;
      
      if (!documentId) {
        return res.status(400).json({ error: 'documentId é obrigatório' });
      }

      console.log(`🔗 Obtendo documentos relacionados: ${documentId}`);
      
      const startTime = Date.now();
      const relatedDocs = await this.knowledgeManager.getRelatedDocuments(documentId, limit);
      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        documentId,
        relatedDocuments: relatedDocs,
        totalRelated: relatedDocs.length,
        processingTime,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro ao obter documentos relacionados:', error);
      res.status(500).json({ 
        error: 'Erro interno ao obter documentos relacionados',
        details: error.message
      });
    }
  }

  async getSources(req, res) {
    try {
      const sources = await this.knowledgeManager.getAvailableSources();
      
      res.json({
        success: true,
        sources,
        totalSources: sources.length,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro ao obter fontes:', error);
      res.status(500).json({ 
        error: 'Erro interno ao obter fontes',
        details: error.message
      });
    }
  }

  async getStats(req, res) {
    try {
      const stats = await this.knowledgeManager.getStats();
      
      res.json({
        success: true,
        stats,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro ao obter estatísticas:', error);
      res.status(500).json({ 
        error: 'Erro interno ao obter estatísticas',
        details: error.message
      });
    }
  }

  async ingestSource(req, res) {
    try {
      const { source, options = {} } = req.body;
      
      if (!source) {
        return res.status(400).json({ error: 'source é obrigatória' });
      }

      console.log(`📥 Iniciando ingestão da fonte: ${source}`);
      
      const startTime = Date.now();
      const result = await this.knowledgeManager.ingestSource(source, options);
      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        source,
        result,
        processingTime,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro na ingestão:', error);
      res.status(500).json({ 
        error: 'Erro interno na ingestão',
        details: error.message
      });
    }
  }

  async updateIndex(req, res) {
    try {
      console.log('🔄 Atualizando índice de conhecimento');
      
      const startTime = Date.now();
      const result = await this.knowledgeManager.updateIndex();
      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        result,
        processingTime,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro na atualização do índice:', error);
      res.status(500).json({ 
        error: 'Erro interno na atualização do índice',
        details: error.message
      });
    }
  }

  // Gerar ideia criativa baseada em conhecimento
  async generateCreativeIdea(req, res) {
    try {
      const { topic, context } = req.body;
      
      if (!topic) {
        return res.status(400).json({ error: 'topic é obrigatório' });
      }

      console.log(`✨ Gerando ideia criativa para: "${topic}"`);
      
      const startTime = Date.now();
      const idea = this.aiService.creativity.generateIdea(topic);
      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        topic,
        idea,
        processingTime,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro ao gerar ideia criativa:', error);
      res.status(500).json({ 
        error: 'Erro interno ao gerar ideia criativa',
        details: error.message
      });
    }
  }

  // Buscar analogia para conceito
  async getAnalogy(req, res) {
    try {
      const { concept } = req.body;
      
      if (!concept) {
        return res.status(400).json({ error: 'concept é obrigatório' });
      }

      console.log(`🔗 Buscando analogia para: "${concept}"`);
      
      const startTime = Date.now();
      const analogy = this.aiService.analogy.findAnalogy(concept);
      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        concept,
        analogy,
        processingTime,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro ao buscar analogia:', error);
      res.status(500).json({ 
        error: 'Erro interno ao buscar analogia',
        details: error.message
      });
    }
  }

  // Explicar conceito
  async explainConcept(req, res) {
    try {
      const { concept, level = 'normal' } = req.body;
      
      if (!concept) {
        return res.status(400).json({ error: 'concept é obrigatório' });
      }

      console.log(`💡 Explicando conceito: "${concept}" (nível: ${level})`);
      
      const startTime = Date.now();
      let explanation;
      
      if (level === 'simple') {
        explanation = this.aiService.explanation.explainSimple(concept);
      } else {
        explanation = this.aiService.explanation.explain(concept);
      }
      
      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        concept,
        level,
        explanation,
        processingTime,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro ao explicar conceito:', error);
      res.status(500).json({ 
        error: 'Erro interno ao explicar conceito',
        details: error.message
      });
    }
  }

  // Sugerir aplicações para conceito
  async suggestApplications(req, res) {
    try {
      const { concept } = req.body;
      
      if (!concept) {
        return res.status(400).json({ error: 'concept é obrigatório' });
      }

      console.log(`🚀 Sugerindo aplicações para: "${concept}"`);
      
      const startTime = Date.now();
      const applications = this.aiService.application.listApplications(concept);
      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        concept,
        applications,
        totalApplications: applications.length,
        processingTime,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro ao sugerir aplicações:', error);
      res.status(500).json({ 
        error: 'Erro interno ao sugerir aplicações',
        details: error.message
      });
    }
  }
}

const knowledgeController = new KnowledgeController();

module.exports = knowledgeController; 