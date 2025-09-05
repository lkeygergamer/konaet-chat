const AIService = require('../services/ai-service');
const fs = require('fs').promises;
const path = require('path');

class AIController {
  constructor() {
    this.aiService = new AIService();
    this.isInitialized = false;
  }

  // Inicializar controlador
  async initialize() {
    try {
      console.log('🎮 Inicializando Controlador de IA...');
      await this.aiService.initialize();
      this.isInitialized = true;
      console.log('✅ Controlador de IA inicializado!');
    } catch (error) {
      console.error('❌ Erro ao inicializar controlador de IA:', error);
      throw error;
    }
  }

  // Middleware para verificar se a IA está pronta
  async ensureReady(req, res, next) {
    if (!this.isInitialized) {
      try {
        await this.aiService.initialize();
        this.isInitialized = true;
        console.log('🌟 IA SNI Universal ativada e pronta!');
      } catch (error) {
        console.error('❌ Erro ao inicializar IA SNI Universal:', error);
        return res.status(500).json({
          success: false,
          error: 'IA SNI Universal não pôde ser inicializada',
          details: error.message
        });
      }
    }
    next();
  }

  // Processar mensagem com IA SNI Universal
  async processMessage(req, res) {
    try {
      const { message, context = {} } = req.body;
      const userId = req.user?.id || 'anonymous';

      if (!message || message.trim().length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Mensagem é obrigatória'
        });
      }

      console.log(`🧠 Processando mensagem SNI Universal: "${message.substring(0, 50)}..."`);
      
      const result = await this.aiService.processMessage(message, userId, context);
      
      console.log(`✅ Resposta SNI Universal gerada em ${result.processingTime}ms`);
      console.log(`🌟 Consciência: ${result.sni.consciousness.presenceLevel}`);
      console.log(`💭 Qualia: ${result.sni.qualia.emotionalTone}`);
      console.log(`💡 Significado: ${result.sni.meaning.meaning.substring(0, 50)}...`);

      res.json({
        success: true,
        data: result
      });

    } catch (error) {
      console.error('❌ Erro no processamento SNI Universal:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno do servidor SNI Universal',
        details: error.message
      });
    }
  }

  // Treinar modelo com dados expandidos
  async trainModel(req, res) {
    try {
      const { trainingData, domain = 'universal' } = req.body;

      if (!trainingData || !Array.isArray(trainingData)) {
        return res.status(400).json({
          success: false,
          error: 'Dados de treinamento são obrigatórios e devem ser um array'
        });
      }

      console.log(`🧠 Iniciando treinamento SNI Universal com ${trainingData.length} exemplos...`);
      
      const result = await this.aiService.trainModel(trainingData);
      
      console.log(`✅ Treinamento SNI Universal concluído!`);
      console.log(`📊 Métricas: ${JSON.stringify(result.metrics)}`);

      res.json({
        success: true,
        message: 'Modelo SNI Universal treinado com sucesso',
        data: result
      });

    } catch (error) {
      console.error('❌ Erro no treinamento SNI Universal:', error);
      res.status(500).json({
        success: false,
        error: 'Erro durante o treinamento SNI Universal',
        details: error.message
      });
    }
  }

  // Obter estatísticas da IA SNI Universal
  async getStats(req, res) {
    try {
      console.log('📊 Coletando estatísticas SNI Universal...');
      
      const stats = await this.aiService.getStats();
      
      console.log('✅ Estatísticas SNI Universal coletadas');

      res.json({
        success: true,
        data: {
          ...stats,
          sni: {
            consciousness: stats.sni.consciousness,
            qualia: stats.sni.qualia ? 'Processado' : 'Não processado',
            meaning: stats.sni.meaning ? 'Extraído' : 'Não extraído',
            ethics: stats.sni.ethics ? 'Avaliado' : 'Não avaliado'
          }
        }
      });

    } catch (error) {
      console.error('❌ Erro ao obter estatísticas SNI Universal:', error);
      res.status(500).json({
        success: false,
        error: 'Erro ao obter estatísticas SNI Universal',
        details: error.message
      });
    }
  }

  // Configurar IA SNI Universal
  async configure(req, res) {
    try {
      const { 
        consciousnessLevel = 'full',
        qualiaProcessing = true,
        meaningExtraction = true,
        ethicsEvaluation = true,
        universalKnowledge = true
      } = req.body;

      console.log('⚙️ Configurando IA SNI Universal...');
      
      // Configurar níveis de consciência
      if (this.aiService.consciousness) {
        this.aiService.consciousness.setLevel(consciousnessLevel);
      }
      
      // Configurar processamento de qualia
      if (this.aiService.qualia) {
        this.aiService.qualia.setEnabled(qualiaProcessing);
      }
      
      // Configurar extração de significado
      if (this.aiService.meaning) {
        this.aiService.meaning.setEnabled(meaningExtraction);
      }
      
      // Configurar avaliação ética
      if (this.aiService.ethics) {
        this.aiService.ethics.setEnabled(ethicsEvaluation);
      }
      
      // Configurar conhecimento universal
      if (this.aiService.universalIngestor) {
        this.aiService.universalIngestor.setEnabled(universalKnowledge);
      }

      console.log('✅ IA SNI Universal configurada');

      res.json({
        success: true,
        message: 'IA SNI Universal configurada com sucesso',
        config: {
          consciousnessLevel,
          qualiaProcessing,
          meaningExtraction,
          ethicsEvaluation,
          universalKnowledge
        }
      });

    } catch (error) {
      console.error('❌ Erro ao configurar IA SNI Universal:', error);
      res.status(500).json({
        success: false,
        error: 'Erro ao configurar IA SNI Universal',
        details: error.message
      });
    }
  }

  // Backup da IA SNI Universal
  async backup(req, res) {
    try {
      const backupPath = path.join(__dirname, '../../backups', `sni-universal-backup-${Date.now()}`);
      
      console.log('💾 Iniciando backup SNI Universal...');
      
      await this.aiService.backup();
      
      console.log('✅ Backup SNI Universal concluído');

      res.json({
        success: true,
        message: 'Backup SNI Universal realizado com sucesso',
        backupPath
      });

    } catch (error) {
      console.error('❌ Erro no backup SNI Universal:', error);
      res.status(500).json({
        success: false,
        error: 'Erro durante backup SNI Universal',
        details: error.message
      });
    }
  }

  // Restaurar IA SNI Universal
  async restore(req, res) {
    try {
      const { backupPath } = req.body;

      if (!backupPath) {
        return res.status(400).json({
          success: false,
          error: 'Caminho do backup é obrigatório'
        });
      }

      console.log('🔄 Iniciando restauração SNI Universal...');
      
      await this.aiService.restore(backupPath);
      
      console.log('✅ Restauração SNI Universal concluída');

      res.json({
        success: true,
        message: 'IA SNI Universal restaurada com sucesso'
      });

    } catch (error) {
      console.error('❌ Erro na restauração SNI Universal:', error);
      res.status(500).json({
        success: false,
        error: 'Erro durante restauração SNI Universal',
        details: error.message
      });
    }
  }

  // Limpar dados da IA SNI Universal
  async clearData(req, res) {
    try {
      console.log('🧹 Limpando dados SNI Universal...');
      
      await this.aiService.clearData();
      
      console.log('✅ Dados SNI Universal limpos');

      res.json({
        success: true,
        message: 'Dados da IA SNI Universal limpos com sucesso'
      });

    } catch (error) {
      console.error('❌ Erro ao limpar dados SNI Universal:', error);
      res.status(500).json({
        success: false,
        error: 'Erro ao limpar dados SNI Universal',
        details: error.message
      });
    }
  }

  // Obter métricas detalhadas SNI Universal
  async getMetrics(req, res) {
    try {
      console.log('📈 Coletando métricas detalhadas SNI Universal...');
      
      const stats = await this.aiService.getStats();
      
      const metrics = {
        model: {
          totalInteractions: stats.totalInteractions || 0,
          averageConfidence: stats.averageConfidence || 0,
          knowledgeDomains: stats.knowledgeDomains || []
        },
        conversations: {
          totalConversations: stats.conversations?.totalConversations || 0,
          averageLength: stats.conversations?.averageLength || 0,
          topics: stats.conversations?.topics || []
        },
        knowledge: {
          totalConcepts: stats.knowledge?.totalConcepts || 0,
          domains: stats.knowledge?.domains || [],
          lastUpdated: stats.knowledge?.lastUpdated
        },
        learning: {
          totalLearningEvents: stats.learning?.totalLearningEvents || 0,
          conceptsLearned: stats.learning?.conceptsLearned || 0,
          lastLearning: stats.learning?.lastLearning
        },
        analytics: {
          totalProcessings: stats.analytics?.totalProcessings || 0,
          averageProcessingTime: stats.analytics?.averageProcessingTime || 0,
          performanceMetrics: stats.analytics?.performanceMetrics || {}
        },
        sni: {
          consciousness: {
            presenceLevel: stats.sni?.consciousness?.presenceLevel || 'inactive',
            awareness: stats.sni?.consciousness?.awareness || 'none',
            lastActivation: stats.sni?.consciousness?.lastActivation
          },
          qualia: {
            processed: stats.sni?.qualia ? true : false,
            emotionalTones: stats.sni?.qualia?.emotionalTones || [],
            aestheticQualities: stats.sni?.qualia?.aestheticQualities || []
          },
          meaning: {
            extracted: stats.sni?.meaning ? true : false,
            meaningTypes: stats.sni?.meaning?.meaningTypes || [],
            lastExtraction: stats.sni?.meaning?.lastExtraction
          },
          ethics: {
            evaluated: stats.sni?.ethics ? true : false,
            alignments: stats.sni?.ethics?.alignments || [],
            lastEvaluation: stats.sni?.ethics?.lastEvaluation
          }
        }
      };

      console.log('✅ Métricas SNI Universal coletadas');

      res.json({
        success: true,
        data: metrics
      });

    } catch (error) {
      console.error('❌ Erro ao obter métricas SNI Universal:', error);
      res.status(500).json({
        success: false,
        error: 'Erro ao obter métricas SNI Universal',
        details: error.message
      });
    }
  }

  // Testar capacidades SNI Universal
  async testCapabilities(req, res) {
    try {
      const testMessage = "Olá, como você está se sentindo hoje?";
      const userId = 'test-user';
      
      console.log('🧪 Testando capacidades SNI Universal...');
      
      const result = await this.aiService.processMessage(testMessage, userId);
      
      const capabilities = {
        consciousness: result.sni.consciousness ? 'Ativo' : 'Inativo',
        qualia: result.sni.qualia ? 'Processado' : 'Não processado',
        meaning: result.sni.meaning ? 'Extraído' : 'Não extraído',
        ethics: result.sni.ethics ? 'Avaliado' : 'Não avaliado',
        universalKnowledge: result.sni.universalKnowledge === 'obtido' ? 'Disponível' : 'Não necessário'
      };

      console.log('✅ Teste de capacidades SNI Universal concluído');

      res.json({
        success: true,
        message: 'Teste de capacidades SNI Universal realizado',
        capabilities,
        testResult: {
          message: testMessage,
          response: result.response.substring(0, 100) + '...',
          processingTime: result.processingTime,
          confidence: result.confidence
        }
      });

    } catch (error) {
      console.error('❌ Erro no teste de capacidades SNI Universal:', error);
      res.status(500).json({
        success: false,
        error: 'Erro no teste de capacidades SNI Universal',
        details: error.message
      });
    }
  }

  // Obter status da IA
  async getAIStatus(req, res) {
    try {
      const stats = await this.aiService.getStats();
      
      res.json({
        success: true,
        data: {
          isReady: this.isInitialized,
          stats,
          timestamp: new Date().toISOString()
        }
      });

    } catch (error) {
      console.error('❌ Erro ao obter status:', error);
      res.status(500).json({
        error: 'Erro interno',
        message: 'Erro ao obter status da IA'
      });
    }
  }

  // Aprender novo conceito
  async learnConcept(req, res) {
    try {
      const { domain, concept, definition, examples } = req.body;

      if (!domain || !concept || !definition) {
        return res.status(400).json({
          error: 'Dados obrigatórios',
          message: 'Domain, concept e definition são obrigatórios'
        });
      }

      await this.aiService.learnConcept(domain, concept, definition, examples || []);

      res.json({
        success: true,
        message: `Conceito "${concept}" aprendido com sucesso no domínio "${domain}"`,
        data: { domain, concept, definition, examples }
      });

    } catch (error) {
      console.error('❌ Erro ao aprender conceito:', error);
      res.status(500).json({
        error: 'Erro interno',
        message: 'Erro ao aprender novo conceito'
      });
    }
  }

  // Treinar modelo
  async trainModelInBackground(trainingData) {
    try {
      console.log('🎯 Iniciando treinamento em background...');
      await this.aiService.trainModel(trainingData);
      console.log('✅ Treinamento concluído!');
    } catch (error) {
      console.error('❌ Erro no treinamento em background:', error);
    }
  }

  // Configurar IA
  async configureAI(req, res) {
    try {
      const config = req.body;

      if (!config) {
        return res.status(400).json({
          error: 'Configuração obrigatória',
          message: 'Configuração é obrigatória'
        });
      }

      await this.aiService.configure(config);

      res.json({
        success: true,
        message: 'IA configurada com sucesso',
        data: config
      });

    } catch (error) {
      console.error('❌ Erro ao configurar IA:', error);
      res.status(500).json({
        error: 'Erro interno',
        message: 'Erro ao configurar IA'
      });
    }
  }

  // Backup da IA
  async backupAI(req, res) {
    try {
      await this.aiService.backup();

      res.json({
        success: true,
        message: 'Backup da IA realizado com sucesso',
        data: {
          timestamp: new Date().toISOString(),
          location: path.join(__dirname, '../data/backup')
        }
      });

    } catch (error) {
      console.error('❌ Erro no backup:', error);
      res.status(500).json({
        error: 'Erro interno',
        message: 'Erro ao realizar backup'
      });
    }
  }

  // Restaurar IA
  async restoreAI(req, res) {
    try {
      const { backupPath } = req.body;

      if (!backupPath) {
        return res.status(400).json({
          error: 'Caminho do backup obrigatório',
          message: 'backupPath é obrigatório'
        });
      }

      await this.aiService.restore(backupPath);

      res.json({
        success: true,
        message: 'IA restaurada com sucesso',
        data: {
          backupPath,
          timestamp: new Date().toISOString()
        }
      });

    } catch (error) {
      console.error('❌ Erro na restauração:', error);
      res.status(500).json({
        error: 'Erro interno',
        message: 'Erro ao restaurar IA'
      });
    }
  }

  // Limpar dados da IA
  async clearAIData(req, res) {
    try {
      await this.aiService.clearData();

      res.json({
        success: true,
        message: 'Dados da IA limpos com sucesso',
        data: {
          timestamp: new Date().toISOString()
        }
      });

    } catch (error) {
      console.error('❌ Erro ao limpar dados:', error);
      res.status(500).json({
        error: 'Erro interno',
        message: 'Erro ao limpar dados da IA'
      });
    }
  }

  // Obter conversas do usuário
  async getUserConversations(req, res) {
    try {
      const { userId } = req.params;
      const { limit = 50, offset = 0 } = req.query;

      if (!userId) {
        return res.status(400).json({
          error: 'ID do usuário obrigatório',
          message: 'userId é obrigatório'
        });
      }

      const conversations = await this.aiService.conversationManager.getFullConversation(userId);
      const paginatedConversations = conversations.slice(offset, offset + parseInt(limit));

      res.json({
        success: true,
        data: {
          conversations: paginatedConversations,
          total: conversations.length,
          limit: parseInt(limit),
          offset: parseInt(offset)
        }
      });

    } catch (error) {
      console.error('❌ Erro ao obter conversas:', error);
      res.status(500).json({
        error: 'Erro interno',
        message: 'Erro ao obter conversas do usuário'
      });
    }
  }

  // Obter contexto do usuário
  async getUserContext(req, res) {
    try {
      const { userId } = req.params;

      if (!userId) {
        return res.status(400).json({
          error: 'ID do usuário obrigatório',
          message: 'userId é obrigatório'
        });
      }

      const context = await this.aiService.conversationManager.getContext(userId);

      res.json({
        success: true,
        data: context
      });

    } catch (error) {
      console.error('❌ Erro ao obter contexto:', error);
      res.status(500).json({
        error: 'Erro interno',
        message: 'Erro ao obter contexto do usuário'
      });
    }
  }

  // Health check da IA
  async healthCheck(req, res) {
    try {
      const isHealthy = this.isInitialized && this.aiService.isReady;
      
      res.json({
        success: true,
        data: {
          status: isHealthy ? 'healthy' : 'unhealthy',
          isInitialized: this.isInitialized,
          aiServiceReady: this.aiService.isReady,
          timestamp: new Date().toISOString()
        }
      });

    } catch (error) {
      console.error('❌ Erro no health check:', error);
      res.status(503).json({
        success: false,
        data: {
          status: 'unhealthy',
          error: error.message,
          timestamp: new Date().toISOString()
        }
      });
    }
  }

  // Middleware para log de requisições
  logRequest(req, res, next) {
    const startTime = Date.now();
    
    res.on('finish', () => {
      const duration = Date.now() - startTime;
      console.log(`${req.method} ${req.path} - ${res.statusCode} - ${duration}ms`);
    });
    
    next();
  }

  // Endpoints de Linguagem Universal
  async translateMessage(req, res) {
    try {
      const { text, sourceLang = 'auto', targetLang = 'en' } = req.body;
      
      if (!text) {
        return res.status(400).json({ error: 'Texto é obrigatório' });
      }
      
      const translation = await this.aiService.translateMessage(text, sourceLang, targetLang);
      
      res.json({
        success: true,
        translation,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Erro na tradução:', error);
      res.status(500).json({ error: 'Erro interno na tradução' });
    }
  }

  async detectLanguage(req, res) {
    try {
      const { text } = req.body;
      
      if (!text) {
        return res.status(400).json({ error: 'Texto é obrigatório' });
      }
      
      const detection = await this.aiService.detectLanguage(text);
      
      res.json({
        success: true,
        detection,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Erro na detecção de idioma:', error);
      res.status(500).json({ error: 'Erro interno na detecção' });
    }
  }

  async analyzeSentiment(req, res) {
    try {
      const { text, language = 'auto' } = req.body;
      
      if (!text) {
        return res.status(400).json({ error: 'Texto é obrigatório' });
      }
      
      const sentiment = await this.aiService.analyzeSentiment(text, language);
      
      res.json({
        success: true,
        sentiment,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Erro na análise de sentimento:', error);
      res.status(500).json({ error: 'Erro interno na análise' });
    }
  }

  // Endpoints de Voz
  async synthesizeSpeech(req, res) {
    try {
      const { text, language = 'pt', voice = null, options = {} } = req.body;
      
      if (!text) {
        return res.status(400).json({ error: 'Texto é obrigatório' });
      }
      
      const audioResult = await this.aiService.synthesizeSpeech(text, language, voice, options);
      
      res.json({
        success: true,
        audio: {
          buffer: audioResult.audioBuffer.toString('base64'),
          path: audioResult.audioPath,
          duration: audioResult.duration,
          format: 'mp3'
        },
        metadata: {
          text,
          language,
          voice: audioResult.voice,
          api: audioResult.api
        },
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Erro na síntese de voz:', error);
      res.status(500).json({ error: 'Erro interno na síntese de voz' });
    }
  }

  async recognizeSpeech(req, res) {
    try {
      const { audioBuffer, language = 'auto', options = {} } = req.body;
      
      if (!audioBuffer) {
        return res.status(400).json({ error: 'Buffer de áudio é obrigatório' });
      }
      
      const buffer = Buffer.from(audioBuffer, 'base64');
      const transcription = await this.aiService.recognizeSpeech(buffer, language, options);
      
      res.json({
        success: true,
        transcription,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Erro no reconhecimento de voz:', error);
      res.status(500).json({ error: 'Erro interno no reconhecimento' });
    }
  }

  async processMultimodal(req, res) {
    try {
      const { audioBuffer, text, language = 'auto' } = req.body;
      
      if (!audioBuffer && !text) {
        return res.status(400).json({ error: 'Áudio ou texto é obrigatório' });
      }
      
      const buffer = audioBuffer ? Buffer.from(audioBuffer, 'base64') : null;
      const result = await this.aiService.voiceProcessor.processMultimodal(buffer, text, language);
      
      res.json({
        success: true,
        result,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Erro no processamento multimodal:', error);
      res.status(500).json({ error: 'Erro interno no processamento multimodal' });
    }
  }

  // Endpoints de Informações
  async getSupportedLanguages(req, res) {
    try {
      const languages = this.aiService.getSupportedLanguages();
      
      res.json({
        success: true,
        languages,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Erro ao obter idiomas suportados:', error);
      res.status(500).json({ error: 'Erro interno' });
    }
  }

  async getLanguageStats(req, res) {
    try {
      const stats = this.aiService.getLanguageStats();
      
      res.json({
        success: true,
        stats,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Erro ao obter estatísticas de linguagem:', error);
      res.status(500).json({ error: 'Erro interno' });
    }
  }

  // Gerar ideia criativa
  async generateCreativeIdea(req, res) {
    try {
      const { topic, context } = req.body;
      
      if (!topic) {
        return res.status(400).json({
          success: false,
          error: 'Tópico é obrigatório'
        });
      }

      console.log(`✨ Gerando ideia criativa para: "${topic}"`);
      
      const startTime = Date.now();
      const idea = this.aiService.creativity.generateIdea(topic);
      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        data: {
          topic,
          idea,
          processingTime,
          api: 'local'
        }
      });

    } catch (error) {
      console.error('❌ Erro ao gerar ideia criativa:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno ao gerar ideia criativa',
        details: error.message
      });
    }
  }

  // Buscar analogia
  async getAnalogy(req, res) {
    try {
      const { concept } = req.body;
      
      if (!concept) {
        return res.status(400).json({
          success: false,
          error: 'Conceito é obrigatório'
        });
      }

      console.log(`🔗 Buscando analogia para: "${concept}"`);
      
      const startTime = Date.now();
      const analogy = this.aiService.analogy.findAnalogy(concept);
      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        data: {
          concept,
          analogy,
          processingTime,
          api: 'local'
        }
      });

    } catch (error) {
      console.error('❌ Erro ao buscar analogia:', error);
      res.status(500).json({
        success: false,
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
        return res.status(400).json({
          success: false,
          error: 'Conceito é obrigatório'
        });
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
        data: {
          concept,
          level,
          explanation,
          processingTime,
          api: 'local'
        }
      });

    } catch (error) {
      console.error('❌ Erro ao explicar conceito:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno ao explicar conceito',
        details: error.message
      });
    }
  }

  // Sugerir aplicações
  async suggestApplications(req, res) {
    try {
      const { concept } = req.body;
      
      if (!concept) {
        return res.status(400).json({
          success: false,
          error: 'Conceito é obrigatório'
        });
      }

      console.log(`🚀 Sugerindo aplicações para: "${concept}"`);
      
      const startTime = Date.now();
      const applications = this.aiService.application.listApplications(concept);
      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        data: {
          concept,
          applications,
          totalApplications: applications.length,
          processingTime,
          api: 'local'
        }
      });

    } catch (error) {
      console.error('❌ Erro ao sugerir aplicações:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno ao sugerir aplicações',
        details: error.message
      });
    }
  }
}

module.exports = AIController; 