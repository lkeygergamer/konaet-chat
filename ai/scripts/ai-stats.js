#!/usr/bin/env node

const AIService = require('../services/ai-service');
const AIKnowledgeManager = require('../services/knowledge-manager');
const AILearningManager = require('../services/learning-manager');
const AIAnalytics = require('../services/analytics');

class AIStats {
  constructor() {
    this.aiService = new AIService();
    this.knowledgeManager = new AIKnowledgeManager();
    this.learningManager = new AILearningManager();
    this.analytics = new AIAnalytics();
  }

  async showStats() {
    console.log('📊 Estatísticas da IA Universal');
    console.log('=' .repeat(60));
    
    try {
      // Inicializar serviços
      await this.initializeServices();
      
      // Coletar estatísticas
      const stats = await this.collectStats();
      
      // Exibir estatísticas
      this.displayStats(stats);
      
    } catch (error) {
      console.error('❌ Erro ao coletar estatísticas:', error);
      process.exit(1);
    }
  }

  async initializeServices() {
    console.log('🔧 Inicializando serviços...');
    
    await this.aiService.initialize();
    await this.knowledgeManager.initialize();
    await this.learningManager.initialize();
    await this.analytics.initialize();
    
    console.log('✅ Serviços inicializados\n');
  }

  async collectStats() {
    const stats = {
      model: await this.aiService.model.getStats(),
      knowledge: await this.knowledgeManager.getStats(),
      learning: await this.learningManager.getStats(),
      analytics: await this.analytics.getStats()
    };
    
    return stats;
  }

  displayStats(stats) {
    // Estatísticas do Modelo
    console.log('🧠 MODELO DE IA');
    console.log('─' .repeat(40));
    console.log(`📈 Total de parâmetros: ${stats.model.totalParameters?.toLocaleString() || 'N/A'}`);
    console.log(`🎯 Acurácia: ${(stats.model.accuracy * 100).toFixed(1)}%`);
    console.log(`⚡ Velocidade de processamento: ${stats.model.processingSpeed || 'N/A'} ms`);
    console.log(`💾 Tamanho do modelo: ${this.formatBytes(stats.model.modelSize || 0)}`);
    console.log(`🔄 Versão: ${stats.model.version || '1.0.0'}`);
    console.log();
    
    // Estatísticas do Conhecimento
    console.log('📚 BASE DE CONHECIMENTO');
    console.log('─' .repeat(40));
    console.log(`🌍 Total de domínios: ${stats.knowledge.totalDomains}`);
    console.log(`📖 Total de conceitos: ${stats.knowledge.totalConcepts.toLocaleString()}`);
    console.log(`🕸️ Tamanho do grafo: ${stats.knowledge.knowledgeGraphSize.toLocaleString()}`);
    console.log(`🔗 Sinônimos indexados: ${stats.knowledge.synonymsCount.toLocaleString()}`);
    console.log(`📂 Categorias: ${stats.knowledge.categoriesCount}`);
    console.log(`🌐 Fontes externas: ${stats.knowledge.externalSourcesCount}`);
    console.log();
    
    // Domínios de conhecimento
    console.log('📂 DOMÍNIOS DE CONHECIMENTO');
    console.log('─' .repeat(40));
    const topDomains = stats.knowledge.domains
      .sort((a, b) => b.concepts - a.concepts)
      .slice(0, 10);
    
    for (const domain of topDomains) {
      console.log(`  ${domain.name}: ${domain.concepts.toLocaleString()} conceitos`);
    }
    console.log();
    
    // Estatísticas de Aprendizado
    console.log('🎓 SISTEMA DE APRENDIZADO');
    console.log('─' .repeat(40));
    console.log(`📚 Exemplos de treinamento: ${stats.learning.totalTrainingExamples.toLocaleString()}`);
    console.log(`🔄 Padrões de aprendizado: ${stats.learning.learningPatterns}`);
    console.log(`⚡ Aprendizado contínuo: ${stats.learning.continuousLearning ? '✅ Ativo' : '❌ Inativo'}`);
    console.log(`📈 Eficiência de aprendizado: ${(stats.learning.learningEfficiency * 100).toFixed(1)}%`);
    console.log();
    
    // Domínios de treinamento
    console.log('📊 DADOS DE TREINAMENTO POR DOMÍNIO');
    console.log('─' .repeat(40));
    const domainStats = stats.learning.domains;
    const sortedDomains = Object.entries(domainStats)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10);
    
    for (const [domain, count] of sortedDomains) {
      console.log(`  ${domain}: ${count.toLocaleString()} exemplos`);
    }
    console.log();
    
    // Estatísticas de Analytics
    console.log('📊 ANALYTICS E PERFORMANCE');
    console.log('─' .repeat(40));
    console.log(`👥 Usuários únicos: ${stats.analytics.metrics.usage.totalUsers.toLocaleString()}`);
    console.log(`📨 Total de requisições: ${stats.analytics.metrics.performance.totalRequests.toLocaleString()}`);
    console.log(`⚡ Tempo médio de resposta: ${stats.analytics.metrics.performance.averageResponseTime.toFixed(0)}ms`);
    console.log(`✅ Taxa de sucesso: ${(stats.analytics.metrics.performance.successRate * 100).toFixed(1)}%`);
    console.log(`🎯 Confiança média: ${(stats.analytics.metrics.quality.averageConfidence * 100).toFixed(1)}%`);
    console.log(`😊 Satisfação do usuário: ${(stats.analytics.metrics.quality.userSatisfaction * 100).toFixed(1)}%`);
    console.log(`🚨 Alertas ativos: ${stats.analytics.alerts.active}`);
    console.log();
    
    // Eventos recentes
    console.log('📈 EVENTOS RECENTES');
    console.log('─' .repeat(40));
    console.log(`📊 Total de eventos: ${stats.analytics.events.total.toLocaleString()}`);
    console.log(`🕒 Eventos recentes: ${stats.analytics.events.recent.toLocaleString()}`);
    console.log();
    
    // Resumo geral
    console.log('🎯 RESUMO GERAL');
    console.log('─' .repeat(40));
    const totalKnowledge = stats.knowledge.totalConcepts + stats.knowledge.knowledgeGraphSize;
    const learningEfficiency = stats.learning.learningEfficiency;
    const userSatisfaction = stats.analytics.metrics.quality.userSatisfaction;
    
    console.log(`🧠 Conhecimento total: ${totalKnowledge.toLocaleString()} itens`);
    console.log(`📚 Capacidade de aprendizado: ${(learningEfficiency * 100).toFixed(1)}%`);
    console.log(`😊 Qualidade geral: ${(userSatisfaction * 100).toFixed(1)}%`);
    console.log(`⚡ Performance: ${this.getPerformanceRating(stats.analytics.metrics.performance.averageResponseTime)}`);
    console.log(`🌍 Cobertura de domínios: ${this.getCoverageRating(stats.knowledge.totalDomains)}`);
    console.log();
    
    // Recomendações
    this.showRecommendations(stats);
  }

  formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  getPerformanceRating(responseTime) {
    if (responseTime < 500) return '🚀 Excelente';
    if (responseTime < 1000) return '⚡ Boa';
    if (responseTime < 2000) return '⚠️ Regular';
    return '🐌 Lenta';
  }

  getCoverageRating(domains) {
    if (domains >= 50) return '🌍 Universal';
    if (domains >= 30) return '📚 Abrangente';
    if (domains >= 15) return '📖 Boa';
    if (domains >= 5) return '📝 Básica';
    return '📝 Limitada';
  }

  showRecommendations(stats) {
    console.log('💡 RECOMENDAÇÕES');
    console.log('─' .repeat(40));
    
    const recommendations = [];
    
    // Verificar performance
    if (stats.analytics.metrics.performance.averageResponseTime > 2000) {
      recommendations.push('⚡ Otimizar processamento para reduzir tempo de resposta');
    }
    
    // Verificar confiança
    if (stats.analytics.metrics.quality.averageConfidence < 0.7) {
      recommendations.push('📚 Expandir base de conhecimento para aumentar confiança');
    }
    
    // Verificar domínios
    if (stats.knowledge.totalDomains < 20) {
      recommendations.push('🌍 Adicionar mais domínios de conhecimento');
    }
    
    // Verificar treinamento
    if (stats.learning.totalTrainingExamples < 1000) {
      recommendations.push('🎓 Adicionar mais exemplos de treinamento');
    }
    
    // Verificar satisfação
    if (stats.analytics.metrics.quality.userSatisfaction < 0.8) {
      recommendations.push('😊 Melhorar qualidade das respostas para aumentar satisfação');
    }
    
    if (recommendations.length === 0) {
      console.log('✅ A IA está funcionando muito bem!');
    } else {
      for (const recommendation of recommendations) {
        console.log(`• ${recommendation}`);
      }
    }
    
    console.log();
    console.log('🛠️ COMANDOS ÚTEIS');
    console.log('─' .repeat(40));
    console.log('npm run ai-train    - Treinar IA com novos dados');
    console.log('npm run ai-backup   - Fazer backup da IA');
    console.log('npm run ai-restore  - Restaurar backup da IA');
    console.log('npm run ai-clear    - Limpar dados da IA');
    console.log();
  }
}

// Executar estatísticas
async function main() {
  const stats = new AIStats();
  await stats.showStats();
}

// Executar se chamado diretamente
if (require.main === module) {
  main().catch(console.error);
}

module.exports = AIStats; 