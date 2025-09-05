const LocalAIProcessor = require('../ai/services/local-ai-processor');

class TranslationController {
  constructor() {
    this.localAI = new LocalAIProcessor();
    this.initialize();
  }

  async initialize() {
    try {
      await this.localAI.initialize();
      console.log('✅ Translation Controller inicializado');
    } catch (error) {
      console.error('❌ Erro ao inicializar Translation Controller:', error);
    }
  }

  async translate(req, res) {
    try {
      const { text, sourceLang = 'auto', targetLang, options = {} } = req.body;
      
      if (!text) {
        return res.status(400).json({ 
          error: 'text é obrigatório',
          example: {
            text: "Hello world",
            sourceLang: "en",
            targetLang: "pt",
            options: { preserveFormatting: true }
          }
        });
      }

      if (!targetLang) {
        return res.status(400).json({ 
          error: 'targetLang é obrigatório',
          supportedLanguages: this.getSupportedLanguages()
        });
      }

      console.log(`🌐 Traduzindo: "${text}" de ${sourceLang} para ${targetLang}`);
      
      const startTime = Date.now();
      const result = await this.localAI.translate(text, sourceLang, targetLang);
      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        originalText: text,
        translatedText: result.translatedText,
        sourceLanguage: result.sourceLanguage,
        targetLanguage: result.targetLanguage,
        confidence: result.confidence,
        processingTime,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro na tradução:', error);
      res.status(500).json({ 
        error: 'Erro interno na tradução',
        details: error.message,
        api: 'local'
      });
    }
  }

  async batchTranslate(req, res) {
    try {
      const { texts, sourceLang = 'auto', targetLang, options = {} } = req.body;
      
      if (!Array.isArray(texts) || texts.length === 0) {
        return res.status(400).json({ error: 'texts deve ser um array não vazio' });
      }

      if (!targetLang) {
        return res.status(400).json({ error: 'targetLang é obrigatório' });
      }

      console.log(`🌐 Traduzindo ${texts.length} textos para ${targetLang}`);
      
      const startTime = Date.now();
      const results = [];

      for (const text of texts) {
        try {
          const result = await this.localAI.translate(text, sourceLang, targetLang);
          results.push({
            originalText: text,
            translatedText: result.translatedText,
            confidence: result.confidence,
            success: true
          });
        } catch (error) {
          results.push({
            originalText: text,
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
        successfulTranslations: results.filter(r => r.success).length,
        processingTime,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro na tradução em lote:', error);
      res.status(500).json({ 
        error: 'Erro interno na tradução em lote',
        details: error.message
      });
    }
  }

  async detectLanguage(req, res) {
    try {
      const { text } = req.body;
      
      if (!text) {
        return res.status(400).json({ error: 'text é obrigatório' });
      }

      console.log(`🔍 Detectando idioma: "${text}"`);
      
      const startTime = Date.now();
      const detectedLang = await this.localAI.detectLanguage(text);
      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        text,
        detectedLanguage: detectedLang,
        processingTime,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro na detecção de idioma:', error);
      res.status(500).json({ 
        error: 'Erro interno na detecção de idioma',
        details: error.message
      });
    }
  }

  getSupportedLanguages(req, res) {
    const languages = {
      'pt': 'Português',
      'en': 'Inglês',
      'es': 'Espanhol',
      'fr': 'Francês',
      'de': 'Alemão',
      'it': 'Italiano',
      'ru': 'Russo',
      'zh': 'Chinês',
      'ja': 'Japonês',
      'ko': 'Coreano',
      'ar': 'Árabe',
      'hi': 'Hindi',
      'bn': 'Bengali',
      'th': 'Tailandês',
      'vi': 'Vietnamita',
      'tr': 'Turco',
      'nl': 'Holandês',
      'pl': 'Polonês',
      'sv': 'Sueco',
      'da': 'Dinamarquês',
      'no': 'Norueguês',
      'fi': 'Finlandês',
      'cs': 'Tcheco',
      'sk': 'Eslovaco',
      'hu': 'Húngaro',
      'ro': 'Romeno',
      'bg': 'Búlgaro',
      'hr': 'Croata',
      'sr': 'Sérvio',
      'sl': 'Esloveno',
      'et': 'Estoniano',
      'lv': 'Letão',
      'lt': 'Lituano',
      'mt': 'Maltês',
      'ga': 'Irlandês',
      'cy': 'Galês',
      'eu': 'Basco',
      'ca': 'Catalão',
      'gl': 'Galego',
      'is': 'Islandês',
      'mk': 'Macedônio',
      'sq': 'Albanês',
      'bs': 'Bósnio',
      'me': 'Montenegrino',
      'el': 'Grego',
      'he': 'Hebraico',
      'fa': 'Persa',
      'ur': 'Urdu',
      'ta': 'Tâmil',
      'te': 'Telugu',
      'kn': 'Canarês',
      'ml': 'Malaiala',
      'gu': 'Gujarati',
      'pa': 'Punjabi',
      'or': 'Oriya',
      'as': 'Assamês',
      'ne': 'Nepali',
      'si': 'Cingalês',
      'my': 'Birmanês',
      'km': 'Khmer',
      'lo': 'Laosiano',
      'mn': 'Mongol',
      'ka': 'Georgiano',
      'hy': 'Armênio',
      'az': 'Azerbaijano',
      'kk': 'Cazaque',
      'ky': 'Quirguiz',
      'uz': 'Uzbeque',
      'tg': 'Tajique',
      'tk': 'Turcomeno',
      'af': 'Africâner',
      'zu': 'Zulu',
      'xh': 'Xhosa',
      'sw': 'Suaíli',
      'am': 'Amárico',
      'ha': 'Hauçá',
      'yo': 'Iorubá',
      'ig': 'Ibo',
      'sn': 'Chona',
      'st': 'Soto do Sul',
      'so': 'Somali',
      'om': 'Oromo',
      'ti': 'Tigrínia',
      'ar': 'Árabe',
      'he': 'Hebraico',
      'fa': 'Persa',
      'ur': 'Urdu',
      'ps': 'Pashto',
      'sd': 'Sindi',
      'ku': 'Curdo',
      'ckb': 'Curdo Central',
      'yi': 'Iídiche'
    };

    res.json({
      success: true,
      languages,
      totalLanguages: Object.keys(languages).length,
      api: 'local',
      timestamp: new Date().toISOString()
    });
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

const translationController = new TranslationController();

module.exports = translationController; 