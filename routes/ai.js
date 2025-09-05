const express = require('express');
const router = express.Router();
const AIController = require('../ai/controllers/ai-controller');
const { authenticate } = require('../middlewares/auth');

// Instanciar controlador
const aiController = new AIController();

// Inicializar IA quando o servidor iniciar
aiController.initialize().catch(console.error);

// Middleware para todas as rotas
router.use(aiController.logRequest.bind(aiController));

// ===== ROTAS PÚBLICAS =====

// Health check da IA
router.get('/health', aiController.healthCheck.bind(aiController));

// Status da IA
router.get('/status', aiController.getAIStatus.bind(aiController));

// ===== ROTAS AUTENTICADAS =====

// Processar mensagem do chat
router.post('/chat', authenticate, aiController.processMessage.bind(aiController));

// Obter conversas do usuário
router.get('/conversations/:userId', authenticate, aiController.getUserConversations.bind(aiController));

// Obter contexto do usuário
router.get('/context/:userId', authenticate, aiController.getUserContext.bind(aiController));

// Obter métricas da IA
router.get('/metrics', authenticate, aiController.getMetrics.bind(aiController));

// ===== ROTAS ADMIN =====

// Aprender novo conceito
router.post('/learn', authenticate, aiController.learnConcept.bind(aiController));

// Treinar modelo
router.post('/train', authenticate, aiController.trainModel.bind(aiController));

// Configurar IA
router.post('/configure', authenticate, aiController.configureAI.bind(aiController));

// Backup da IA
router.post('/backup', authenticate, aiController.backupAI.bind(aiController));

// Restaurar IA
router.post('/restore', authenticate, aiController.restoreAI.bind(aiController));

// Limpar dados da IA
router.delete('/clear', authenticate, aiController.clearAIData.bind(aiController));

// Rotas de Linguagem Universal
router.post('/translate', authenticate, aiController.translateMessage.bind(aiController));
router.post('/detect-language', authenticate, aiController.detectLanguage.bind(aiController));
router.post('/analyze-sentiment', authenticate, aiController.analyzeSentiment.bind(aiController));

// Rotas de Voz
router.post('/synthesize-speech', authenticate, aiController.synthesizeSpeech.bind(aiController));
router.post('/recognize-speech', authenticate, aiController.recognizeSpeech.bind(aiController));
router.post('/process-multimodal', authenticate, aiController.processMultimodal.bind(aiController));

// Rotas de Informações
router.get('/supported-languages', authenticate, aiController.getSupportedLanguages.bind(aiController));
router.get('/language-stats', authenticate, aiController.getLanguageStats.bind(aiController));

// Rotas de Knowledge e IA Local Avançada
router.post('/knowledge/creativity', authenticate, aiController.generateCreativeIdea.bind(aiController));
router.post('/knowledge/analogy', authenticate, aiController.getAnalogy.bind(aiController));
router.post('/knowledge/explanation', authenticate, aiController.explainConcept.bind(aiController));
router.post('/knowledge/applications', authenticate, aiController.suggestApplications.bind(aiController));

// ===== ROTAS DE DESENVOLVIMENTO =====

// Teste de processamento (apenas em desenvolvimento)
if (process.env.NODE_ENV === 'development') {
  router.post('/test', (req, res) => {
    const { message } = req.body;
    
    if (!message) {
      return res.status(400).json({
        error: 'Mensagem obrigatória',
        message: 'O campo message é obrigatório'
      });
    }
    
    // Simular processamento
    setTimeout(() => {
      res.json({
        success: true,
        data: {
          response: `Resposta de teste para: "${message}"`,
          analysis: {
            intent: 'test',
            sentiment: 'neutral',
            complexity: 'simple'
          },
          confidence: 0.9,
          processingTime: 100,
          knowledgeDomains: ['test'],
          suggestions: ['Teste concluído com sucesso!'],
          metadata: {
            model: 'test-ai',
            version: '1.0.0',
            timestamp: new Date().toISOString()
          }
        }
      });
    }, 100);
  });
}

// ===== ROTAS DE DOCUMENTAÇÃO =====

// Documentação da API da IA
router.get('/docs', (req, res) => {
  res.json({
    name: 'Konaet AI API',
    version: '1.0.0',
    description: 'API completa para IA integrada ao sistema de chat',
    endpoints: {
      'GET /ai/health': 'Verificar saúde da IA',
      'GET /ai/status': 'Obter status da IA',
      'POST /ai/chat': 'Processar mensagem do chat',
      'GET /ai/conversations/:userId': 'Obter conversas do usuário',
      'GET /ai/context/:userId': 'Obter contexto do usuário',
      'GET /ai/metrics': 'Obter métricas da IA',
      'POST /ai/learn': 'Aprender novo conceito',
      'POST /ai/train': 'Treinar modelo',
      'POST /ai/configure': 'Configurar IA',
      'POST /ai/backup': 'Backup da IA',
      'POST /ai/restore': 'Restaurar IA',
      'DELETE /ai/clear': 'Limpar dados da IA',
      'POST /ai/translate': 'Traduzir mensagem',
      'POST /ai/detect-language': 'Detectar idioma da mensagem',
      'POST /ai/analyze-sentiment': 'Analisar sentimento da mensagem',
      'POST /ai/synthesize-speech': 'Sintetizar fala a partir de texto',
      'POST /ai/recognize-speech': 'Reconhecer fala e traduzir para texto',
      'POST /ai/process-multimodal': 'Processar múltiplos modos de entrada',
      'GET /ai/supported-languages': 'Obter idiomas suportados',
      'GET /ai/language-stats': 'Obter estatísticas de idioma',
      'POST /ai/knowledge/creativity': 'Gerar ideia criativa',
      'POST /ai/knowledge/analogy': 'Obter analogia',
      'POST /ai/knowledge/explanation': 'Explicar conceito',
      'POST /ai/knowledge/applications': 'Sugerir aplicações'
    },
    authentication: {
      required: 'Para a maioria dos endpoints',
      method: 'JWT Token no header Authorization'
    },
    examples: {
      'Processar mensagem': {
        method: 'POST',
        url: '/ai/chat',
        headers: {
          'Authorization': 'Bearer <token>',
          'Content-Type': 'application/json'
        },
        body: {
          message: 'Como funciona a programação?',
          userId: 'user123',
          context: {
            previousTopic: 'tecnologia'
          }
        }
      },
      'Aprender conceito': {
        method: 'POST',
        url: '/ai/learn',
        headers: {
          'Authorization': 'Bearer <token>',
          'Content-Type': 'application/json'
        },
        body: {
          domain: 'programming',
          concept: 'async/await',
          definition: 'Sintaxe para trabalhar com operações assíncronas',
          examples: [
            'async function getData() { return await fetch(url); }'
          ]
        }
      }
    }
  });
});

// ===== MIDDLEWARE DE ERRO =====

// Tratamento de erros específicos da IA
router.use((error, req, res, next) => {
  console.error('❌ Erro na rota da IA:', error);
  
  if (error.name === 'AIInitializationError') {
    return res.status(503).json({
      error: 'IA não inicializada',
      message: 'A IA ainda está sendo inicializada. Tente novamente em alguns instantes.',
      retryAfter: 30
    });
  }
  
  if (error.name === 'AITrainingError') {
    return res.status(500).json({
      error: 'Erro no treinamento',
      message: 'Ocorreu um erro durante o treinamento da IA.',
      details: error.message
    });
  }
  
  if (error.name === 'AIProcessingError') {
    return res.status(500).json({
      error: 'Erro no processamento',
      message: 'Ocorreu um erro ao processar sua mensagem.',
      details: error.message
    });
  }
  
  // Erro genérico
  res.status(500).json({
    error: 'Erro interno da IA',
    message: 'Ocorreu um erro inesperado na IA.',
    details: process.env.NODE_ENV === 'development' ? error.message : 'Erro interno'
  });
});

module.exports = router; 