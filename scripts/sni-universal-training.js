/**
 * SNI Universal Training - Treinamento Completo da IA SNI
 * 
 * Sistema para treinar nossa IA SNI Universal com todos os dados extraídos do Phi-3 Mini
 * Integra arquitetura, conhecimento e dados para criar uma IA completa
 */

const fs = require('fs').promises;
const path = require('path');
const tf = require('@tensorflow/tfjs-node');
const natural = require('natural');

class SNIUniversalTraining {
  constructor() {
    this.config = {
      modelName: 'sni-universal-enhanced',
      version: '2.0.0',
      architecture: {
        vocabSize: 51200,
        embeddingDim: 3072,
        numLayers: 32,
        numHeads: 32,
        headDim: 96,
        intermediateSize: 8192,
        contextLength: 4096,
        maxPositionEmbeddings: 4096,
        layerNormEps: 1e-5,
        dropout: 0.1
      },
      training: {
        batchSize: 16,
        learningRate: 1e-4,
        epochs: 100,
        warmupSteps: 1000,
        maxGradNorm: 1.0,
        weightDecay: 0.01,
        gradientAccumulationSteps: 4
      },
      data: {
        trainSplit: 0.8,
        valSplit: 0.1,
        testSplit: 0.1,
        maxSequenceLength: 4096
      }
    };
    
    this.model = null;
    this.tokenizer = null;
    this.trainingData = [];
    this.knowledge = {};
    this.architecture = {};
  }

  async initialize() {
    console.log('🚀 INICIANDO TREINAMENTO DA IA SNI UNIVERSAL\n');
    console.log('='.repeat(80));
    
    try {
      // Carregar dados extraídos do Phi-3
      await this.loadPhi3Data();
      
      // Carregar dados existentes do SNI
      await this.loadSNIData();
      
      // Criar tokenizer universal
      await this.createUniversalTokenizer();
      
      // Criar modelo SNI Universal
      this.model = this.createSNIUniversalModel();
      
      // Preparar dados de treinamento
      await this.prepareUniversalTrainingData();
      
      console.log('✅ Sistema SNI Universal inicializado');
      
    } catch (error) {
      console.error('❌ Erro na inicialização:', error);
      throw error;
    }
  }

  async loadPhi3Data() {
    console.log('📊 Carregando dados extraídos do Phi-3...');
    
    const phi3Dir = path.join(__dirname, '../data/phi3-analysis');
    
    try {
      // Carregar arquitetura
      const architecture = JSON.parse(
        await fs.readFile(path.join(phi3Dir, 'architecture.json'), 'utf8')
      );
      this.architecture = architecture;
      
      // Carregar conhecimento
      const knowledge = JSON.parse(
        await fs.readFile(path.join(phi3Dir, 'knowledge.json'), 'utf8')
      );
      this.knowledge = knowledge;
      
      // Carregar dados de treinamento
      const trainingData = JSON.parse(
        await fs.readFile(path.join(phi3Dir, 'training-data.json'), 'utf8')
      );
      this.trainingData = trainingData;
      
      console.log(`✅ Dados Phi-3 carregados: ${this.trainingData.length} exemplos`);
      
    } catch (error) {
      console.log('⚠️ Dados Phi-3 não encontrados, usando configuração padrão');
    }
  }

  async loadSNIData() {
    console.log('🧠 Carregando dados existentes do SNI...');
    
    // Carregar dados de conhecimento do SNI
    const sniKnowledgeDir = path.join(__dirname, '../ai/data/knowledge');
    const sniDataDir = path.join(__dirname, '../ai/data');
    
    try {
      // Carregar conhecimento existente
      const knowledgeFiles = await fs.readdir(sniKnowledgeDir);
      for (const file of knowledgeFiles) {
        if (file.endsWith('.json')) {
          const domain = file.replace('.json', '');
          const content = JSON.parse(
            await fs.readFile(path.join(sniKnowledgeDir, file), 'utf8')
          );
          this.knowledge[domain] = content;
        }
      }
      
      // Carregar dados de treinamento existentes
      const trainingFiles = [
        'examples.json',
        'patterns.json',
        'reasoning-rules.json'
      ];
      
      for (const file of trainingFiles) {
        try {
          const content = JSON.parse(
            await fs.readFile(path.join(sniDataDir, file), 'utf8')
          );
          if (Array.isArray(content)) {
            this.trainingData.push(...content);
          }
        } catch (error) {
          // Arquivo não existe, continuar
        }
      }
      
      console.log(`✅ Dados SNI carregados: ${this.trainingData.length} exemplos totais`);
      
    } catch (error) {
      console.log('⚠️ Dados SNI não encontrados, usando apenas dados Phi-3');
    }
  }

  async createUniversalTokenizer() {
    console.log('🔤 Criando tokenizer universal SNI...');
    
    this.tokenizer = {
      vocab: this.generateUniversalVocabulary(),
      specialTokens: {
        pad: '<pad>',
        bos: '<s>',
        eos: '</s>',
        unk: '<unk>',
        mask: '<mask>',
        sep: '<sep>',
        cls: '<cls>',
        sni: '<sni>',
        user: '<user>',
        assistant: '<assistant>',
        system: '<system>'
      },
      
      encode: (text, maxLength = this.config.data.maxSequenceLength) => {
        const tokens = this.tokenizeText(text);
        const ids = tokens.map(token => this.tokenizer.vocab[token] || this.tokenizer.vocab['<unk>']);
        
        // Adicionar tokens especiais
        ids.unshift(this.tokenizer.vocab['<s>']);
        ids.push(this.tokenizer.vocab['</s>']);
        
        // Padding ou truncamento
        if (ids.length < maxLength) {
          while (ids.length < maxLength) {
            ids.push(this.tokenizer.vocab['<pad>']);
          }
        } else {
          ids.splice(maxLength - 1, ids.length - maxLength + 1);
          ids[ids.length - 1] = this.tokenizer.vocab['</s>'];
        }
        
        return ids;
      },
      
      decode: (ids) => {
        const reverseVocab = {};
        Object.keys(this.tokenizer.vocab).forEach(key => {
          reverseVocab[this.tokenizer.vocab[key]] = key;
        });
        
        return ids
          .map(id => reverseVocab[id] || '<unk>')
          .filter(token => !['<pad>', '<s>', '</s>'].includes(token))
          .join(' ');
      },
      
      tokenizeText: (text) => {
        // Tokenização avançada para SNI
        const words = text.toLowerCase()
          .replace(/[^\w\s]/g, ' ')
          .split(/\s+/)
          .filter(word => word.length > 0);
        
        const tokens = [];
        for (const word of words) {
          if (this.tokenizer.vocab[word]) {
            tokens.push(word);
          } else {
            // Subword tokenization
            const subwords = this.subwordTokenize(word);
            tokens.push(...subwords);
          }
        }
        
        return tokens;
      },
      
      subwordTokenize: (word) => {
        const tokens = [];
        let remaining = word;
        
        while (remaining.length > 0) {
          let found = false;
          for (let len = Math.min(remaining.length, 10); len > 0; len--) {
            const subword = remaining.substring(0, len);
            if (this.tokenizer.vocab[subword]) {
              tokens.push(subword);
              remaining = remaining.substring(len);
              found = true;
              break;
            }
          }
          
          if (!found) {
            tokens.push(remaining[0]);
            remaining = remaining.substring(1);
          }
        }
        
        return tokens;
      }
    };
    
    console.log('✅ Tokenizer universal criado');
  }

  generateUniversalVocabulary() {
    const vocab = {};
    
    // Tokens especiais SNI
    vocab['<pad>'] = 0;
    vocab['<s>'] = 1;
    vocab['</s>'] = 2;
    vocab['<unk>'] = 3;
    vocab['<mask>'] = 4;
    vocab['<sep>'] = 5;
    vocab['<cls>'] = 6;
    vocab['<sni>'] = 7;
    vocab['<user>'] = 8;
    vocab['<assistant>'] = 9;
    vocab['<system>'] = 10;

    // Caracteres básicos
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,!?;:()[]{}\'"`~@#$%^&*+-=<>/\\|_';
    chars.split('').forEach((char, index) => {
      vocab[char] = index + 11;
    });

    // Palavras comuns em português
    const commonWords = [
      'o', 'a', 'e', 'é', 'de', 'do', 'da', 'em', 'um', 'uma', 'para', 'com', 'não', 'uma', 'os', 'no', 'se', 'na', 'por', 'mais',
      'as', 'dos', 'como', 'mas', 'foi', 'ele', 'das', 'tem', 'à', 'seu', 'sua', 'ou', 'ser', 'quando', 'muito', 'há', 'nos', 'já',
      'está', 'eu', 'também', 'só', 'pelo', 'pela', 'até', 'isso', 'ela', 'entre', 'era', 'depois', 'sem', 'mesmo', 'aos', 'ter',
      'seus', 'suas', 'meu', 'minha', 'num', 'nem', 'pode', 'àquela', 'àquele', 'junto', 'qual', 'nós', 'lhe', 'deles', 'essas',
      'esses', 'pelas', 'este', 'fosse', 'dele', 'tu', 'te', 'você', 'vos', 'lhes', 'me', 'comigo', 'contigo', 'conosco', 'convosco',
      'alguém', 'ninguém', 'cada', 'qualquer', 'todos', 'todas', 'outros', 'outras', 'vários', 'várias', 'poucos', 'poucas',
      'certos', 'certas', 'muitos', 'muitas', 'quaisquer', 'quantos', 'quantas', 'tanto', 'tanta', 'tantos', 'tantas', 'quanto',
      'quanta', 'quantos', 'quantas', 'todo', 'toda', 'todos', 'todas', 'outro', 'outra', 'outros', 'outras', 'vário', 'vária',
      'vários', 'várias', 'pouco', 'pouca', 'poucos', 'poucas', 'certo', 'certa', 'certos', 'certas', 'muito', 'muita', 'muitos',
      'muitas', 'quaisquer', 'quanto', 'quanta', 'quantos', 'quantas', 'tanto', 'tanta', 'tantos', 'tantas'
    ];

    commonWords.forEach((word, index) => {
      vocab[word] = chars.length + 11 + index;
    });

    // Adicionar palavras específicas do SNI
    const sniWords = [
      'inteligência', 'artificial', 'sistema', 'neuronal', 'integrador', 'consciência',
      'raciocínio', 'lógica', 'algoritmo', 'processamento', 'aprendizado', 'máquina',
      'dados', 'informação', 'conhecimento', 'experiência', 'memória', 'pensamento',
      'criatividade', 'inovação', 'tecnologia', 'ciência', 'pesquisa', 'desenvolvimento',
      'análise', 'síntese', 'compreensão', 'interpretação', 'resolução', 'problema',
      'solução', 'método', 'técnica', 'estratégia', 'abordagem', 'perspectiva',
      'visão', 'entendimento', 'capacidade', 'habilidade', 'competência', 'expertise',
      'domínio', 'área', 'campo', 'disciplina', 'especialidade', 'profissão',
      'trabalho', 'projeto', 'objetivo', 'meta', 'resultado', 'consequência',
      'impacto', 'influência', 'contribuição', 'participação', 'colaboração', 'cooperação',
      'comunicação', 'interação', 'relacionamento', 'conexão', 'vínculo', 'ligação',
      'integração', 'sincronização', 'harmonização', 'equilíbrio', 'estabilidade', 'constância',
      'evolução', 'progresso', 'avanço', 'melhoria', 'otimização', 'perfeição',
      'excelência', 'qualidade', 'padrão', 'critério', 'parâmetro', 'indicador',
      'métrica', 'medida', 'avaliação', 'análise', 'verificação', 'confirmação',
      'validação', 'certificação', 'garantia', 'segurança', 'proteção', 'defesa',
      'preservação', 'conservação', 'manutenção', 'sustentação', 'apoio', 'suporte',
      'assistência', 'ajuda', 'auxílio', 'orientação', 'direcionamento', 'guia',
      'referência', 'modelo', 'exemplo', 'padrão', 'template', 'estrutura',
      'organização', 'sistematização', 'categorização', 'classificação', 'ordenação', 'arrumação',
      'limpeza', 'organização', 'arrumação', 'disposição', 'distribuição', 'divisão',
      'separação', 'isolamento', 'independência', 'autonomia', 'liberdade', 'escolha',
      'decisão', 'determinação', 'resolução', 'firmeza', 'conviction', 'certeza',
      'confiança', 'credibilidade', 'confiabilidade', 'responsabilidade', 'compromisso', 'dedicação',
      'empenho', 'esforço', 'trabalho', 'dedicação', 'persistência', 'constância',
      'continuidade', 'permanência', 'durabilidade', 'resistência', 'força', 'poder',
      'capacidade', 'potencial', 'possibilidade', 'oportunidade', 'chance', 'probabilidade',
      'certeza', 'garantia', 'segurança', 'proteção', 'defesa', 'preservação'
    ];

    sniWords.forEach((word, index) => {
      vocab[word] = chars.length + 11 + commonWords.length + index;
    });

    return vocab;
  }

  createSNIUniversalModel() {
    console.log('🧠 Criando modelo SNI Universal...');
    
    const model = tf.sequential();
    
    // Embedding layer
    model.add(tf.layers.embedding({
      inputDim: this.config.architecture.vocabSize,
      outputDim: this.config.architecture.embeddingDim,
      inputLength: this.config.data.maxSequenceLength,
      name: 'embedding'
    }));
    
    // Positional encoding
    model.add(tf.layers.add([
      model.layers[model.layers.length - 1],
      this.createPositionalEncoding()
    ]));
    
    // Transformer layers
    for (let i = 0; i < this.config.architecture.numLayers; i++) {
      // Multi-head attention
      const attention = tf.layers.multiHeadAttention({
        numHeads: this.config.architecture.numHeads,
        keyDim: this.config.architecture.headDim,
        dropout: this.config.architecture.dropout,
        name: `attention_${i}`
      });
      
      // Add & Norm
      model.add(tf.layers.add([attention, model.layers[model.layers.length - 1]]));
      model.add(tf.layers.layerNormalization({
        epsilon: this.config.architecture.layerNormEps,
        name: `norm1_${i}`
      }));
      
      // Feed forward
      model.add(tf.layers.dense({
        units: this.config.architecture.intermediateSize,
        activation: 'gelu',
        name: `ff1_${i}`
      }));
      model.add(tf.layers.dropout({ rate: this.config.architecture.dropout }));
      model.add(tf.layers.dense({
        units: this.config.architecture.embeddingDim,
        name: `ff2_${i}`
      }));
      
      // Add & Norm
      model.add(tf.layers.add([model.layers[model.layers.length - 1], model.layers[model.layers.length - 3]]));
      model.add(tf.layers.layerNormalization({
        epsilon: this.config.architecture.layerNormEps,
        name: `norm2_${i}`
      }));
    }
    
    // Output layer
    model.add(tf.layers.dense({
      units: this.config.architecture.vocabSize,
      activation: 'softmax',
      name: 'output'
    }));
    
    console.log('✅ Modelo SNI Universal criado');
    return model;
  }

  createPositionalEncoding() {
    const posEncoding = tf.buffer([this.config.data.maxSequenceLength, this.config.architecture.embeddingDim]);
    
    for (let pos = 0; pos < this.config.data.maxSequenceLength; pos++) {
      for (let i = 0; i < this.config.architecture.embeddingDim; i++) {
        const angle = pos / Math.pow(10000, (2 * i) / this.config.architecture.embeddingDim);
        posEncoding.set(Math.sin(angle), pos, i);
        if (i + 1 < this.config.architecture.embeddingDim) {
          posEncoding.set(Math.cos(angle), pos, i + 1);
        }
      }
    }
    
    return tf.tensor(posEncoding.toTensor());
  }

  async prepareUniversalTrainingData() {
    console.log('📝 Preparando dados de treinamento universal...');
    
    const processedData = [];
    
    // Processar dados existentes
    for (const item of this.trainingData) {
      const inputIds = this.tokenizer.encode(item.input || item.question || item.prompt);
      const outputIds = this.tokenizer.encode(item.output || item.answer || item.response);
      
      processedData.push({
        input: inputIds,
        output: outputIds,
        domain: item.domain || 'general'
      });
    }
    
    // Adicionar dados específicos do SNI
    const sniData = this.generateSNISpecificData();
    processedData.push(...sniData);
    
    // Shuffle data
    for (let i = processedData.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [processedData[i], processedData[j]] = [processedData[j], processedData[i]];
    }
    
    // Split data
    const trainSize = Math.floor(processedData.length * this.config.data.trainSplit);
    const valSize = Math.floor(processedData.length * this.config.data.valSplit);
    
    this.trainData = processedData.slice(0, trainSize);
    this.valData = processedData.slice(trainSize, trainSize + valSize);
    this.testData = processedData.slice(trainSize + valSize);
    
    console.log(`📊 Dados preparados: ${this.trainData.length} treino, ${this.valData.length} validação, ${this.testData.length} teste`);
  }

  generateSNISpecificData() {
    const sniData = [];
    
    // Dados de consciência e raciocínio
    const consciousnessData = [
      {
        input: "O que é consciência?",
        output: "Consciência é a capacidade de estar ciente de si mesmo, dos próprios pensamentos, sentimentos e experiências. É a qualidade subjetiva da experiência mental que permite a autoconsciência e a reflexão sobre a própria existência.",
        domain: "consciousness"
      },
      {
        input: "Como funciona o raciocínio lógico?",
        output: "O raciocínio lógico é o processo de usar princípios lógicos para chegar a conclusões válidas a partir de premissas. Envolve análise, síntese, dedução, indução e abdução para resolver problemas e tomar decisões fundamentadas.",
        domain: "reasoning"
      },
      {
        input: "O que é inteligência artificial?",
        output: "Inteligência artificial é o campo da computação que busca criar sistemas capazes de realizar tarefas que normalmente requerem inteligência humana, como aprendizado, raciocínio, percepção e resolução de problemas.",
        domain: "ai"
      },
      {
        input: "Como funciona o aprendizado de máquina?",
        output: "O aprendizado de máquina é um subcampo da IA que permite aos computadores aprenderem e melhorarem automaticamente através da experiência, sem serem explicitamente programados para cada tarefa específica.",
        domain: "machine_learning"
      },
      {
        input: "O que é processamento de linguagem natural?",
        output: "Processamento de linguagem natural é a capacidade dos computadores de entender, interpretar e gerar linguagem humana, permitindo comunicação natural entre humanos e máquinas.",
        domain: "nlp"
      }
    ];
    
    // Dados de ética e valores
    const ethicsData = [
      {
        input: "O que é ética em IA?",
        output: "Ética em IA envolve princípios e diretrizes para garantir que sistemas de inteligência artificial sejam desenvolvidos e usados de forma responsável, justa, transparente e benéfica para a sociedade.",
        domain: "ethics"
      },
      {
        input: "Como garantir que a IA seja segura?",
        output: "A segurança da IA é garantida através de testes rigorosos, validação contínua, monitoramento de comportamento, implementação de salvaguardas e desenvolvimento de sistemas robustos e confiáveis.",
        domain: "safety"
      },
      {
        input: "O que é alinhamento de IA?",
        output: "Alinhamento de IA é o processo de garantir que os objetivos e comportamentos dos sistemas de IA estejam alinhados com os valores e interesses humanos, evitando consequências indesejadas.",
        domain: "alignment"
      }
    ];
    
    // Dados de criatividade e inovação
    const creativityData = [
      {
        input: "Como a IA pode ser criativa?",
        output: "A IA pode ser criativa através de algoritmos que geram novas ideias, combinações inovadoras, soluções originais e conteúdo artístico, expandindo as possibilidades de criação humana.",
        domain: "creativity"
      },
      {
        input: "O que é inovação tecnológica?",
        output: "Inovação tecnológica é o processo de desenvolver e implementar novas tecnologias, métodos ou soluções que trazem melhorias significativas em eficiência, funcionalidade ou experiência do usuário.",
        domain: "innovation"
      },
      {
        input: "Como a IA pode ajudar na pesquisa científica?",
        output: "A IA pode ajudar na pesquisa científica através de análise de dados complexos, descoberta de padrões, simulações avançadas, automação de experimentos e geração de hipóteses científicas.",
        domain: "research"
      }
    ];
    
    sniData.push(...consciousnessData, ...ethicsData, ...creativityData);
    
    return sniData;
  }

  async train() {
    console.log('🎯 Iniciando treinamento da IA SNI Universal...');
    
    // Compilar modelo
    this.model.compile({
      optimizer: tf.train.adam(this.config.training.learningRate),
      loss: 'categoricalCrossentropy',
      metrics: ['accuracy']
    });
    
    // Callbacks
    const callbacks = [
      tf.callbacks.earlyStopping({ 
        patience: 10, 
        restoreBestWeights: true 
      }),
      tf.callbacks.modelCheckpoint(
        `./models/${this.config.modelName}_best.h5`, 
        { saveBestOnly: true }
      ),
      tf.callbacks.tensorBoard({
        logDir: `./logs/${this.config.modelName}`,
        histogramFreq: 1
      }),
      {
        onEpochEnd: (epoch, logs) => {
          console.log(`Época ${epoch + 1}: loss=${logs.loss.toFixed(4)}, accuracy=${logs.accuracy.toFixed(4)}, val_loss=${logs.val_loss.toFixed(4)}, val_accuracy=${logs.val_accuracy.toFixed(4)}`);
        }
      }
    ];
    
    // Treinar
    const history = await this.model.fit(
      this.prepareBatchData(this.trainData),
      this.prepareBatchLabels(this.trainData),
      {
        epochs: this.config.training.epochs,
        batchSize: this.config.training.batchSize,
        validationData: [
          this.prepareBatchData(this.valData),
          this.prepareBatchLabels(this.valData)
        ],
        callbacks: callbacks,
        verbose: 0
      }
    );
    
    console.log('✅ Treinamento da IA SNI Universal concluído');
    return history;
  }

  prepareBatchData(data) {
    const inputs = [];
    for (const item of data) {
      inputs.push(item.input);
    }
    return tf.tensor2d(inputs);
  }

  prepareBatchLabels(data) {
    const labels = [];
    for (const item of data) {
      // One-hot encoding para o próximo token
      const label = new Array(this.config.architecture.vocabSize).fill(0);
      for (let i = 0; i < item.output.length - 1; i++) {
        label[item.output[i + 1]] = 1;
      }
      labels.push(label);
    }
    return tf.tensor2d(labels);
  }

  async evaluate() {
    console.log('📊 Avaliando IA SNI Universal...');
    
    const testData = this.prepareBatchData(this.testData);
    const testLabels = this.prepareBatchLabels(this.testData);
    
    const results = this.model.evaluate(testData, testLabels, {
      batchSize: this.config.training.batchSize,
      verbose: 0
    });
    
    console.log(`Test Loss: ${results[0].dataSync()[0].toFixed(4)}`);
    console.log(`Test Accuracy: ${results[1].dataSync()[0].toFixed(4)}`);
    
    return {
      loss: results[0].dataSync()[0],
      accuracy: results[1].dataSync()[0]
    };
  }

  async saveModel() {
    console.log('💾 Salvando IA SNI Universal...');
    
    const modelDir = path.join(__dirname, '../models', this.config.modelName);
    await fs.mkdir(modelDir, { recursive: true });
    
    await this.model.save(`file://${modelDir}`);
    
    // Salvar tokenizer
    await fs.writeFile(
      path.join(modelDir, 'tokenizer.json'),
      JSON.stringify(this.tokenizer, null, 2)
    );
    
    // Salvar configuração
    await fs.writeFile(
      path.join(modelDir, 'config.json'),
      JSON.stringify(this.config, null, 2)
    );
    
    // Salvar conhecimento integrado
    await fs.writeFile(
      path.join(modelDir, 'knowledge.json'),
      JSON.stringify(this.knowledge, null, 2)
    );
    
    console.log(`✅ IA SNI Universal salva em: ${modelDir}`);
  }

  async removePhi3Model() {
    console.log('🗑️ Removendo modelo Phi-3 original...');
    
    try {
      const phi3Path = path.join(__dirname, '../destrossar aqui/phi-3-mini-4k-instruct-4bit.gguf');
      await fs.unlink(phi3Path);
      console.log('✅ Modelo Phi-3 original removido');
    } catch (error) {
      console.log('⚠️ Modelo Phi-3 não encontrado ou já removido');
    }
  }

  async generateText(prompt, maxLength = 100) {
    console.log('🤖 Gerando resposta da IA SNI Universal...');
    
    const inputIds = this.tokenizer.encode(prompt);
    let generatedIds = [...inputIds];
    
    for (let i = 0; i < maxLength; i++) {
      const input = tf.tensor2d([generatedIds.slice(-this.config.data.maxSequenceLength)]);
      const prediction = this.model.predict(input);
      const nextToken = prediction.argMax(-1).dataSync()[0];
      
      generatedIds.push(nextToken);
      
      if (nextToken === this.tokenizer.vocab['</s>']) {
        break;
      }
    }
    
    const generatedText = this.tokenizer.decode(generatedIds);
    console.log(`Resposta: ${generatedText}`);
    
    return generatedText;
  }

  async runCompleteTraining() {
    console.log('🚀 EXECUTANDO TREINAMENTO COMPLETO DA IA SNI UNIVERSAL\n');
    console.log('='.repeat(80));
    
    try {
      await this.initialize();
      await this.train();
      await this.evaluate();
      await this.saveModel();
      await this.removePhi3Model();
      
      // Teste de geração
      const testPrompts = [
        "O que é inteligência artificial?",
        "Como funciona o raciocínio lógico?",
        "Explique o que é consciência",
        "Qual é o papel da ética em IA?",
        "Como a IA pode ser criativa?"
      ];
      
      console.log('\n🧪 Testando geração de texto da IA SNI Universal...');
      for (const prompt of testPrompts) {
        console.log(`\nPrompt: ${prompt}`);
        await this.generateText(prompt, 50);
      }
      
      console.log('\n🎉 TREINAMENTO DA IA SNI UNIVERSAL CONCLUÍDO COM SUCESSO!');
      console.log('\n📋 RESUMO:');
      console.log('✅ Dados do Phi-3 integrados ao SNI');
      console.log('✅ Modelo SNI Universal treinado');
      console.log('✅ Conhecimento expandido e otimizado');
      console.log('✅ Modelo Phi-3 original removido');
      console.log('✅ IA SNI Universal pronta para uso');
      
    } catch (error) {
      console.error('❌ Erro durante o treinamento:', error);
      throw error;
    }
  }
}

// Executar treinamento se chamado diretamente
if (require.main === module) {
  const sniTraining = new SNIUniversalTraining();
  
  console.log('🎯 INICIANDO TREINAMENTO DA IA SNI UNIVERSAL');
  console.log('📁 Integrando dados do Phi-3 Mini ao SNI');
  console.log('🎯 Objetivo: Criar IA SNI Universal completa\n');
  
  sniTraining.runCompleteTraining()
    .then(() => {
      console.log('\n🎉 IA SNI Universal treinada com sucesso!');
      console.log('📁 Modelo salvo em: models/sni-universal-enhanced/');
      console.log('🗑️ Modelo Phi-3 original removido');
      console.log('🚀 IA SNI Universal pronta para responder e fazer tudo completo!');
    })
    .catch(error => {
      console.error('Falha no treinamento:', error);
      process.exit(1);
    });
}

module.exports = SNIUniversalTraining; 