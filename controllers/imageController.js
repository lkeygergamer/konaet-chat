const Tesseract = require('tesseract.js');
const fs = require('fs').promises;
const path = require('path');

class ImageController {
  constructor() {
    this.initialize();
  }

  initialize() {
    try {
      console.log('✅ Image Controller inicializado');
    } catch (error) {
      console.error('❌ Erro ao inicializar Image Controller:', error);
    }
  }

  async ocr(req, res) {
    try {
      const { imageBase64, language = 'por', options = {} } = req.body;
      
      if (!imageBase64) {
        return res.status(400).json({ 
          error: 'imageBase64 é obrigatório',
          example: {
            imageBase64: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...",
            language: "por",
            options: {
              psm: 6,
              oem: 3
            }
          }
        });
      }

      console.log(`🔍 OCR: Processando imagem (idioma: ${language})`);
      
      const startTime = Date.now();
      
      // Converter base64 para buffer
      const buffer = Buffer.from(imageBase64.replace(/^data:image\/[a-z]+;base64,/, ''), 'base64');
      
      // Configurar opções do Tesseract
      const tesseractOptions = {
        logger: m => console.log(m),
        ...options
      };
      
      const { data } = await Tesseract.recognize(buffer, language, tesseractOptions);
      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        text: data.text,
        confidence: data.confidence,
        language,
        words: data.words,
        lines: data.lines,
        paragraphs: data.paragraphs,
        blocks: data.blocks,
        processingTime,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro no OCR:', error);
      res.status(500).json({ 
        error: 'Erro interno no OCR',
        details: error.message,
        api: 'local'
      });
    }
  }

  async ocrFromFile(req, res) {
    try {
      const { filePath, language = 'por', options = {} } = req.body;
      
      if (!filePath) {
        return res.status(400).json({ error: 'filePath é obrigatório' });
      }

      console.log(`🔍 OCR: Processando arquivo ${filePath} (idioma: ${language})`);
      
      const startTime = Date.now();
      
      // Verificar se arquivo existe
      const fullPath = path.resolve(filePath);
      try {
        await fs.access(fullPath);
      } catch (error) {
        return res.status(404).json({ error: 'Arquivo não encontrado' });
      }
      
      const { data } = await Tesseract.recognize(fullPath, language, options);
      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        filePath,
        text: data.text,
        confidence: data.confidence,
        language,
        words: data.words,
        lines: data.lines,
        paragraphs: data.paragraphs,
        blocks: data.blocks,
        processingTime,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro no OCR de arquivo:', error);
      res.status(500).json({ 
        error: 'Erro interno no OCR de arquivo',
        details: error.message
      });
    }
  }

  async classify(req, res) {
    try {
      const { imageBase64, model = 'default', options = {} } = req.body;
      
      if (!imageBase64) {
        return res.status(400).json({ 
          error: 'imageBase64 é obrigatório',
          example: {
            imageBase64: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...",
            model: "default",
            options: {
              topK: 5,
              threshold: 0.5
            }
          }
        });
      }

      console.log(`🏷️ Classificando imagem (modelo: ${model})`);
      
      const startTime = Date.now();
      
      // Placeholder para classificação de imagem
      // Em produção, integrar com TensorFlow.js, ONNX, ou similar
      const mockClassifications = [
        { label: 'cat', confidence: 0.95 },
        { label: 'animal', confidence: 0.98 },
        { label: 'mammal', confidence: 0.92 },
        { label: 'pet', confidence: 0.87 },
        { label: 'feline', confidence: 0.89 }
      ];
      
      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        model,
        classifications: mockClassifications,
        topClassification: mockClassifications[0],
        processingTime,
        api: 'local',
        note: 'Classificação simulada - implementar modelo real',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro na classificação:', error);
      res.status(500).json({ 
        error: 'Erro interno na classificação',
        details: error.message,
        api: 'local'
      });
    }
  }

  async detectObjects(req, res) {
    try {
      const { imageBase64, model = 'default', options = {} } = req.body;
      
      if (!imageBase64) {
        return res.status(400).json({ error: 'imageBase64 é obrigatório' });
      }

      console.log(`🎯 Detectando objetos (modelo: ${model})`);
      
      const startTime = Date.now();
      
      // Placeholder para detecção de objetos
      // Em produção, integrar com YOLO, TensorFlow.js, ou similar
      const mockDetections = [
        {
          label: 'person',
          confidence: 0.92,
          bbox: { x: 100, y: 50, width: 200, height: 400 }
        },
        {
          label: 'car',
          confidence: 0.88,
          bbox: { x: 300, y: 200, width: 150, height: 100 }
        }
      ];
      
      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        model,
        detections: mockDetections,
        totalDetections: mockDetections.length,
        processingTime,
        api: 'local',
        note: 'Detecção simulada - implementar modelo real',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro na detecção de objetos:', error);
      res.status(500).json({ 
        error: 'Erro interno na detecção de objetos',
        details: error.message
      });
    }
  }

  async extractTextRegions(req, res) {
    try {
      const { imageBase64, language = 'por', options = {} } = req.body;
      
      if (!imageBase64) {
        return res.status(400).json({ error: 'imageBase64 é obrigatório' });
      }

      console.log(`📝 Extraindo regiões de texto (idioma: ${language})`);
      
      const startTime = Date.now();
      
      const buffer = Buffer.from(imageBase64.replace(/^data:image\/[a-z]+;base64,/, ''), 'base64');
      
      const { data } = await Tesseract.recognize(buffer, language, {
        ...options,
        rectangle: options.regions || null
      });
      
      const processingTime = Date.now() - startTime;

      // Extrair regiões de texto com coordenadas
      const textRegions = data.words.map(word => ({
        text: word.text,
        confidence: word.confidence,
        bbox: {
          x: word.bbox.x0,
          y: word.bbox.y0,
          width: word.bbox.x1 - word.bbox.x0,
          height: word.bbox.y1 - word.bbox.y0
        }
      }));

      res.json({
        success: true,
        language,
        textRegions,
        totalRegions: textRegions.length,
        processingTime,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro na extração de regiões de texto:', error);
      res.status(500).json({ 
        error: 'Erro interno na extração de regiões de texto',
        details: error.message
      });
    }
  }

  async getSupportedLanguages(req, res) {
    const languages = {
      'por': 'Português',
      'eng': 'Inglês',
      'spa': 'Espanhol',
      'fra': 'Francês',
      'deu': 'Alemão',
      'ita': 'Italiano',
      'rus': 'Russo',
      'chi_sim': 'Chinês Simplificado',
      'chi_tra': 'Chinês Tradicional',
      'jpn': 'Japonês',
      'kor': 'Coreano',
      'ara': 'Árabe',
      'hin': 'Hindi',
      'ben': 'Bengali',
      'tha': 'Tailandês',
      'vie': 'Vietnamita',
      'tur': 'Turco',
      'nld': 'Holandês',
      'pol': 'Polonês',
      'swe': 'Sueco',
      'dan': 'Dinamarquês',
      'nor': 'Norueguês',
      'fin': 'Finlandês',
      'ces': 'Tcheco',
      'slk': 'Eslovaco',
      'hun': 'Húngaro',
      'ron': 'Romeno',
      'bul': 'Búlgaro',
      'hrv': 'Croata',
      'srp': 'Sérvio',
      'slv': 'Esloveno',
      'est': 'Estoniano',
      'lav': 'Letão',
      'lit': 'Lituano',
      'mlt': 'Maltês',
      'gle': 'Irlandês',
      'cym': 'Galês',
      'eus': 'Basco',
      'cat': 'Catalão',
      'glg': 'Galego',
      'isl': 'Islandês',
      'mkd': 'Macedônio',
      'sqi': 'Albanês',
      'bos': 'Bósnio',
      'cnr': 'Montenegrino',
      'ell': 'Grego',
      'heb': 'Hebraico',
      'fas': 'Persa',
      'urd': 'Urdu',
      'tam': 'Tâmil',
      'tel': 'Telugu',
      'kan': 'Canarês',
      'mal': 'Malaiala',
      'guj': 'Gujarati',
      'pan': 'Punjabi',
      'ori': 'Oriya',
      'asm': 'Assamês',
      'nep': 'Nepali',
      'sin': 'Cingalês',
      'mya': 'Birmanês',
      'khm': 'Khmer',
      'lao': 'Laosiano',
      'mon': 'Mongol',
      'kat': 'Georgiano',
      'hye': 'Armênio',
      'aze': 'Azerbaijano',
      'kaz': 'Cazaque',
      'kir': 'Quirguiz',
      'uzb': 'Uzbeque',
      'tgk': 'Tajique',
      'tuk': 'Turcomeno',
      'afr': 'Africâner',
      'zul': 'Zulu',
      'xho': 'Xhosa',
      'swa': 'Suaíli',
      'amh': 'Amárico',
      'hau': 'Hauçá',
      'yor': 'Iorubá',
      'ibo': 'Ibo',
      'sna': 'Chona',
      'sot': 'Soto do Sul',
      'som': 'Somali',
      'orm': 'Oromo',
      'tir': 'Tigrínia'
    };

    res.json({
      success: true,
      languages,
      totalLanguages: Object.keys(languages).length,
      api: 'local',
      timestamp: new Date().toISOString()
    });
  }

  async getAvailableModels(req, res) {
    const models = {
      'ocr': {
        'tesseract': {
          name: 'Tesseract OCR',
          description: 'OCR open source do Google',
          supportedLanguages: 100,
          accuracy: 'High'
        }
      },
      'classification': {
        'tensorflow': {
          name: 'TensorFlow.js',
          description: 'Modelo de classificação de imagem',
          supportedClasses: 1000,
          accuracy: 'High',
          status: 'Not implemented'
        },
        'onnx': {
          name: 'ONNX Runtime',
          description: 'Modelo ONNX para classificação',
          supportedClasses: 1000,
          accuracy: 'High',
          status: 'Not implemented'
        }
      },
      'object-detection': {
        'yolo': {
          name: 'YOLO',
          description: 'You Only Look Once - Detecção de objetos',
          supportedClasses: 80,
          accuracy: 'High',
          status: 'Not implemented'
        }
      }
    };

    res.json({
      success: true,
      models,
      api: 'local',
      timestamp: new Date().toISOString()
    });
  }
}

const imageController = new ImageController();

module.exports = imageController; 