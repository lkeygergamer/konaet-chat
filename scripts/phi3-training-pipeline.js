/**
 * Phi-3 Training Pipeline - Pipeline Completo de Treinamento
 * 
 * Sistema completo para treinar nosso modelo baseado na arquitetura do Phi-3 Mini
 */

const tf = require('@tensorflow/tfjs-node');
const fs = require('fs').promises;
const path = require('path');
const natural = require('natural');
const crypto = require('crypto');

class Phi3TrainingPipeline {
  constructor() {
    this.config = {
      modelName: 'konaet-phi3-enhanced',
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
        epochs: 50,
        warmupSteps: 1000,
        maxGradNorm: 1.0,
        weightDecay: 0.01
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
    this.vocabulary = {};
  }

  async initialize() {
    console.log('🚀 Inicializando pipeline de treinamento Phi-3...');
    
    // Carregar dados extraídos
    await this.loadExtractedData();
    
    // Criar tokenizer avançado
    await this.createAdvancedTokenizer();
    
    // Criar modelo baseado no Phi-3
    this.model = this.createPhi3Model();
    
    // Preparar dados de treinamento
    await this.prepareTrainingData();
    
    console.log('✅ Pipeline inicializado');
  }

  async loadExtractedData() {
    const dataDir = path.join(__dirname, '../data/phi3-analysis');
    
    try {
      const architecture = JSON.parse(
        await fs.readFile(path.join(dataDir, 'architecture.json'), 'utf8')
      );
      const vocabulary = JSON.parse(
        await fs.readFile(path.join(dataDir, 'vocabulary.json'), 'utf8')
      );
      const trainingData = JSON.parse(
        await fs.readFile(path.join(dataDir, 'training-data.json'), 'utf8')
      );
      const knowledge = JSON.parse(
        await fs.readFile(path.join(dataDir, 'knowledge.json'), 'utf8')
      );

      this.config.architecture = { ...this.config.architecture, ...architecture };
      this.vocabulary = vocabulary;
      this.trainingData = trainingData;
      this.knowledge = knowledge;
      
      console.log('📊 Dados extraídos carregados');
    } catch (error) {
      console.log('⚠️ Usando configuração padrão - dados extraídos não encontrados');
    }
  }

  async createAdvancedTokenizer() {
    console.log('🔤 Criando tokenizer avançado...');
    
    this.tokenizer = {
      vocab: this.vocabulary.vocab || this.generateVocabulary(),
      specialTokens: {
        pad: '<pad>',
        bos: '<s>',
        eos: '</s>',
        unk: '<unk>',
        mask: '<mask>',
        sep: '<sep>',
        cls: '<cls>'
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
        // Tokenização simples baseada em palavras e subpalavras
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
        // Implementação simples de subword tokenization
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
            // Adicionar caractere por caractere
            tokens.push(remaining[0]);
            remaining = remaining.substring(1);
          }
        }
        
        return tokens;
      }
    };
    
    console.log('✅ Tokenizer criado');
  }

  generateVocabulary() {
    const vocab = {};
    
    // Tokens especiais
    vocab['<pad>'] = 0;
    vocab['<s>'] = 1;
    vocab['</s>'] = 2;
    vocab['<unk>'] = 3;
    vocab['<mask>'] = 4;
    vocab['<sep>'] = 5;
    vocab['<cls>'] = 6;

    // Caracteres básicos
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,!?;:()[]{}\'"`~@#$%^&*+-=<>/\\|_';
    chars.split('').forEach((char, index) => {
      vocab[char] = index + 7;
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
      vocab[word] = chars.length + 7 + index;
    });

    return vocab;
  }

  createPhi3Model() {
    console.log('🧠 Criando modelo baseado no Phi-3...');
    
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
    
    console.log('✅ Modelo criado');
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

  async prepareTrainingData() {
    console.log('📝 Preparando dados de treinamento...');
    
    const processedData = [];
    
    for (const item of this.trainingData) {
      const inputIds = this.tokenizer.encode(item.input);
      const outputIds = this.tokenizer.encode(item.output);
      
      processedData.push({
        input: inputIds,
        output: outputIds,
        domain: item.domain || 'general'
      });
    }
    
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

  async train() {
    console.log('🎯 Iniciando treinamento...');
    
    // Compilar modelo
    this.model.compile({
      optimizer: tf.train.adam(this.config.training.learningRate),
      loss: 'categoricalCrossentropy',
      metrics: ['accuracy']
    });
    
    // Callbacks
    const callbacks = [
      tf.callbacks.earlyStopping({ 
        patience: 5, 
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
    
    console.log('✅ Treinamento concluído');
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
    console.log('📊 Avaliando modelo...');
    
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
    console.log('💾 Salvando modelo...');
    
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
    
    console.log(`✅ Modelo salvo em: ${modelDir}`);
  }

  async generateText(prompt, maxLength = 100) {
    console.log('🤖 Gerando texto...');
    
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
    console.log(`Texto gerado: ${generatedText}`);
    
    return generatedText;
  }

  async runCompletePipeline() {
    console.log('🚀 Executando pipeline completo de treinamento...\n');
    
    try {
      await this.initialize();
      await this.train();
      await this.evaluate();
      await this.saveModel();
      
      // Teste de geração
      const testPrompts = [
        "Explique o que é inteligência artificial",
        "Como calcular a derivada de uma função",
        "O que é fotossíntese",
        "Escreva um código em Python para calcular o fatorial"
      ];
      
      console.log('\n🧪 Testando geração de texto...');
      for (const prompt of testPrompts) {
        console.log(`\nPrompt: ${prompt}`);
        await this.generateText(prompt, 50);
      }
      
      console.log('\n🎉 Pipeline completo executado com sucesso!');
      
    } catch (error) {
      console.error('❌ Erro durante o pipeline:', error);
      throw error;
    }
  }
}

// Executar pipeline se chamado diretamente
if (require.main === module) {
  const pipeline = new Phi3TrainingPipeline();
  pipeline.runCompletePipeline()
    .then(() => {
      console.log('✅ Pipeline concluído');
    })
    .catch(error => {
      console.error('Falha no pipeline:', error);
      process.exit(1);
    });
}

module.exports = Phi3TrainingPipeline; 