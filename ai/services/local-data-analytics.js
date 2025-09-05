const math = require('mathjs');
const fs = require('fs').promises;

class LocalDataAnalytics {
  constructor() {
    this.isInitialized = false;
    this.datasets = new Map();
    this.analysisHistory = [];
    this.visualizations = [];
    this.mlModels = new Map();
  }

  async initialize() {
    console.log('📊 Inicializando Sistema de Análise de Dados Local...');
    try {
      await this.loadSampleDatasets();
      this.isInitialized = true;
      console.log('✅ Sistema de Análise de Dados Local inicializado!');
    } catch (error) {
      console.error('❌ Erro ao inicializar:', error);
      throw error;
    }
  }

  async loadSampleDatasets() {
    this.datasets.set('exemplo', [5, 10, 15, 20, 25, 30]);
  }

  analyze(datasetName, operations = ['mean', 'median', 'std', 'min', 'max']) {
    if (!this.isInitialized) throw new Error('Não inicializado');
    const data = this.datasets.get(datasetName);
    if (!data) throw new Error('Dataset não encontrado');
    const result = {};
    if (operations.includes('mean')) result.mean = math.mean(data);
    if (operations.includes('median')) result.median = math.median(data);
    if (operations.includes('std')) result.std = math.std(data);
    if (operations.includes('min')) result.min = math.min(data);
    if (operations.includes('max')) result.max = math.max(data);
    this.analysisHistory.push({ datasetName, result, timestamp: new Date().toISOString() });
    return result;
  }

  visualize(datasetName, type = 'histogram') {
    if (!this.isInitialized) throw new Error('Não inicializado');
    const data = this.datasets.get(datasetName);
    if (!data) throw new Error('Dataset não encontrado');
    // Simulação de visualização (retorna dados para plotagem)
    if (type === 'histogram') {
      const bins = 5;
      const min = math.min(data);
      const max = math.max(data);
      const binSize = (max - min) / bins;
      const histogram = Array(bins).fill(0);
      data.forEach(val => {
        const idx = Math.min(Math.floor((val - min) / binSize), bins - 1);
        histogram[idx]++;
      });
      this.visualizations.push({ datasetName, type, histogram });
      return histogram;
    }
    return null;
  }

  trainSimpleModel(datasetName, target) {
    if (!this.isInitialized) throw new Error('Não inicializado');
    const data = this.datasets.get(datasetName);
    if (!data) throw new Error('Dataset não encontrado');
    // Simulação de modelo de média
    const mean = math.mean(data);
    this.mlModels.set(datasetName, { type: 'mean-predictor', mean });
    return { model: 'mean-predictor', mean };
  }

  predict(datasetName, input) {
    const model = this.mlModels.get(datasetName);
    if (!model) throw new Error('Modelo não treinado');
    if (model.type === 'mean-predictor') return model.mean;
    return null;
  }

  getStats() {
    return {
      datasets: this.datasets.size,
      analysisHistory: this.analysisHistory.length,
      visualizations: this.visualizations.length,
      mlModels: this.mlModels.size,
      isInitialized: this.isInitialized
    };
  }
}

module.exports = LocalDataAnalytics; 