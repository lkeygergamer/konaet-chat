const fs = require('fs').promises;
const path = require('path');

class AIAnalytics {
  constructor() {
    this.metrics = new Map();
    this.events = [];
    this.performance = new Map();
    this.alerts = [];
    this.dataPath = path.join(__dirname, '../data/analytics');
    this.isInitialized = false;
  }

  async initialize() {
    console.log('📊 Inicializando Sistema de Analytics da IA...');
    
    try {
      // Criar diretórios
      await this.createDirectories();
      
      // Carregar métricas existentes
      await this.loadMetrics();
      
      // Configurar alertas
      await this.setupAlerts();
      
      // Inicializar métricas base
      await this.initializeBaseMetrics();
      
      this.isInitialized = true;
      console.log('✅ Sistema de Analytics da IA inicializado!');
      
    } catch (error) {
      console.error('❌ Erro ao inicializar analytics:', error);
      throw error;
    }
  }

  async createDirectories() {
    const directories = [
      this.dataPath,
      path.join(this.dataPath, 'metrics'),
      path.join(this.dataPath, 'events'),
      path.join(this.dataPath, 'performance'),
      path.join(this.dataPath, 'alerts'),
      path.join(this.dataPath, 'reports')
    ];
    
    for (const dir of directories) {
      await fs.mkdir(dir, { recursive: true });
    }
  }

  async loadMetrics() {
    const metricsPath = path.join(this.dataPath, 'metrics');
    
    try {
      const files = await fs.readdir(metricsPath);
      
      for (const file of files) {
        if (file.endsWith('.json')) {
          const filePath = path.join(metricsPath, file);
          const content = await fs.readFile(filePath, 'utf8');
          const data = JSON.parse(content);
          
          const metricName = file.replace('.json', '');
          this.metrics.set(metricName, data);
        }
      }
      
      console.log(`📈 Métricas carregadas: ${this.metrics.size} categorias`);
      
    } catch (error) {
      console.log('⚠️ Métricas não encontradas, criando base inicial...');
      await this.initializeBaseMetrics();
    }
  }

  async initializeBaseMetrics() {
    // Métricas de performance
    this.metrics.set('performance', {
      averageResponseTime: 0,
      totalRequests: 0,
      successRate: 1.0,
      errorRate: 0.0,
      peakResponseTime: 0,
      minResponseTime: Infinity,
      lastUpdated: new Date().toISOString()
    });
    
    // Métricas de uso
    this.metrics.set('usage', {
      totalUsers: 0,
      activeUsers: 0,
      requestsPerHour: 0,
      requestsPerDay: 0,
      peakUsage: 0,
      averageSessionLength: 0,
      lastUpdated: new Date().toISOString()
    });
    
    // Métricas de qualidade
    this.metrics.set('quality', {
      averageConfidence: 0.8,
      lowConfidenceResponses: 0,
      highConfidenceResponses: 0,
      userSatisfaction: 0.9,
      feedbackScore: 0.0,
      lastUpdated: new Date().toISOString()
    });
    
    // Métricas de conhecimento
    this.metrics.set('knowledge', {
      totalConcepts: 0,
      totalDomains: 0,
      conceptsPerDomain: {},
      learningRate: 0.0,
      knowledgeGrowth: 0.0,
      lastUpdated: new Date().toISOString()
    });
    
    // Métricas de aprendizado
    this.metrics.set('learning', {
      totalTrainingExamples: 0,
      learningPatterns: 0,
      continuousLearning: true,
      learningEfficiency: 0.0,
      lastUpdated: new Date().toISOString()
    });
    
    await this.saveMetrics();
  }

  async setupAlerts() {
    // Configurar alertas automáticos
    this.alerts = [
      {
        name: 'high_response_time',
        condition: (metrics) => metrics.performance.averageResponseTime > 2000,
        message: 'Tempo de resposta muito alto',
        severity: 'warning'
      },
      {
        name: 'low_confidence',
        condition: (metrics) => metrics.quality.averageConfidence < 0.5,
        message: 'Confiança da IA muito baixa',
        severity: 'critical'
      },
      {
        name: 'high_error_rate',
        condition: (metrics) => metrics.performance.errorRate > 0.1,
        message: 'Taxa de erro muito alta',
        severity: 'critical'
      },
      {
        name: 'low_user_satisfaction',
        condition: (metrics) => metrics.quality.userSatisfaction < 0.7,
        message: 'Satisfação do usuário baixa',
        severity: 'warning'
      },
      {
        name: 'memory_usage_high',
        condition: (metrics) => metrics.usage.totalUsers > 1000,
        message: 'Uso de memória muito alto',
        severity: 'warning'
      }
    ];
    
    console.log(`🚨 Alertas configurados: ${this.alerts.length} regras`);
  }

  async recordProcessing(userId, message, response, processingTime, context) {
    if (!this.isInitialized) return;
    
    try {
      // Registrar evento
      const event = {
        type: 'message_processing',
        userId,
        message: message.substring(0, 100), // Limitar tamanho
        responseLength: response.response ? response.response.length : 0,
        processingTime,
        confidence: response.confidence || 0,
        domains: response.knowledgeDomains || [],
        success: response.success !== false,
        timestamp: new Date().toISOString(),
        context: {
          intent: context.analysis?.intent,
          sentiment: context.analysis?.sentiment,
          complexity: context.analysis?.complexity
        }
      };
      
      this.events.push(event);
      
      // Atualizar métricas
      await this.updateMetrics(event);
      
      // Verificar alertas
      await this.checkAlerts();
      
      // Limpar eventos antigos (manter apenas últimos 1000)
      if (this.events.length > 1000) {
        this.events = this.events.slice(-1000);
      }
      
    } catch (error) {
      console.error('❌ Erro ao registrar processamento:', error);
    }
  }

  async updateMetrics(event) {
    // Atualizar métricas de performance
    const performance = this.metrics.get('performance');
    performance.totalRequests++;
    performance.averageResponseTime = 
      (performance.averageResponseTime * (performance.totalRequests - 1) + event.processingTime) / 
      performance.totalRequests;
    
    if (event.processingTime > performance.peakResponseTime) {
      performance.peakResponseTime = event.processingTime;
    }
    
    if (event.processingTime < performance.minResponseTime) {
      performance.minResponseTime = event.processingTime;
    }
    
    if (event.success) {
      performance.successRate = 
        (performance.successRate * (performance.totalRequests - 1) + 1) / 
        performance.totalRequests;
    } else {
      performance.errorRate = 
        (performance.errorRate * (performance.totalRequests - 1) + 1) / 
        performance.totalRequests;
    }
    
    performance.lastUpdated = new Date().toISOString();
    
    // Atualizar métricas de qualidade
    const quality = this.metrics.get('quality');
    quality.averageConfidence = 
      (quality.averageConfidence * (performance.totalRequests - 1) + event.confidence) / 
      performance.totalRequests;
    
    if (event.confidence < 0.5) {
      quality.lowConfidenceResponses++;
    } else {
      quality.highConfidenceResponses++;
    }
    
    quality.lastUpdated = new Date().toISOString();
    
    // Atualizar métricas de uso
    const usage = this.metrics.get('usage');
    if (!usage.users) usage.users = new Set();
    usage.users.add(event.userId);
    usage.totalUsers = usage.users.size;
    
    // Calcular requests por hora
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const recentRequests = this.events.filter(e => 
      new Date(e.timestamp) > oneHourAgo
    ).length;
    
    usage.requestsPerHour = recentRequests;
    
    if (recentRequests > usage.peakUsage) {
      usage.peakUsage = recentRequests;
    }
    
    usage.lastUpdated = new Date().toISOString();
    
    // Salvar métricas atualizadas
    await this.saveMetrics();
  }

  async checkAlerts() {
    const currentMetrics = this.getCurrentMetrics();
    
    for (const alert of this.alerts) {
      if (alert.condition(currentMetrics)) {
        await this.triggerAlert(alert, currentMetrics);
      }
    }
  }

  async triggerAlert(alert, metrics) {
    const alertEvent = {
      alert: alert.name,
      message: alert.message,
      severity: alert.severity,
      metrics: metrics,
      timestamp: new Date().toISOString()
    };
    
    // Salvar alerta
    const alertsPath = path.join(this.dataPath, 'alerts', 'active-alerts.json');
    
    try {
      let alerts = [];
      
      if (await fs.access(alertsPath).then(() => true).catch(() => false)) {
        const content = await fs.readFile(alertsPath, 'utf8');
        alerts = JSON.parse(content);
      }
      
      alerts.push(alertEvent);
      
      await fs.writeFile(alertsPath, JSON.stringify(alerts, null, 2));
      
      console.log(`🚨 Alerta: ${alert.message} (${alert.severity})`);
      
    } catch (error) {
      console.error('❌ Erro ao salvar alerta:', error);
    }
  }

  getCurrentMetrics() {
    const metrics = {};
    
    for (const [name, data] of this.metrics) {
      metrics[name] = data;
    }
    
    return metrics;
  }

  async saveMetrics() {
    const metricsPath = path.join(this.dataPath, 'metrics');
    
    for (const [name, data] of this.metrics) {
      const filePath = path.join(metricsPath, `${name}.json`);
      await fs.writeFile(filePath, JSON.stringify(data, null, 2));
    }
  }

  async getStats() {
    const stats = {
      metrics: this.getCurrentMetrics(),
      events: {
        total: this.events.length,
        recent: this.events.slice(-100).length
      },
      alerts: {
        total: this.alerts.length,
        active: 0
      },
      performance: {
        averageResponseTime: this.metrics.get('performance')?.averageResponseTime || 0,
        successRate: this.metrics.get('performance')?.successRate || 0,
        totalRequests: this.metrics.get('performance')?.totalRequests || 0
      }
    };
    
    // Contar alertas ativos
    const alertsPath = path.join(this.dataPath, 'alerts', 'active-alerts.json');
    try {
      if (await fs.access(alertsPath).then(() => true).catch(() => false)) {
        const content = await fs.readFile(alertsPath, 'utf8');
        const alerts = JSON.parse(content);
        stats.alerts.active = alerts.length;
      }
    } catch (error) {
      // Ignorar erro se arquivo não existir
    }
    
    return stats;
  }

  async generateReport(startDate = null, endDate = null) {
    const report = {
      period: {
        start: startDate || new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        end: endDate || new Date().toISOString()
      },
      summary: {},
      details: {},
      recommendations: []
    };
    
    // Filtrar eventos pelo período
    const filteredEvents = this.events.filter(event => {
      const eventDate = new Date(event.timestamp);
      const start = startDate ? new Date(startDate) : new Date(Date.now() - 24 * 60 * 60 * 1000);
      const end = endDate ? new Date(endDate) : new Date();
      
      return eventDate >= start && eventDate <= end;
    });
    
    // Resumo
    report.summary = {
      totalRequests: filteredEvents.length,
      averageResponseTime: this.calculateAverage(filteredEvents, 'processingTime'),
      averageConfidence: this.calculateAverage(filteredEvents, 'confidence'),
      successRate: filteredEvents.filter(e => e.success).length / filteredEvents.length,
      uniqueUsers: new Set(filteredEvents.map(e => e.userId)).size
    };
    
    // Detalhes por domínio
    const domainStats = {};
    for (const event of filteredEvents) {
      for (const domain of event.domains) {
        if (!domainStats[domain]) {
          domainStats[domain] = { count: 0, totalConfidence: 0 };
        }
        domainStats[domain].count++;
        domainStats[domain].totalConfidence += event.confidence;
      }
    }
    
    for (const [domain, stats] of Object.entries(domainStats)) {
      domainStats[domain].averageConfidence = stats.totalConfidence / stats.count;
    }
    
    report.details.domains = domainStats;
    
    // Recomendações
    if (report.summary.averageResponseTime > 2000) {
      report.recommendations.push('Otimizar processamento para reduzir tempo de resposta');
    }
    
    if (report.summary.averageConfidence < 0.7) {
      report.recommendations.push('Melhorar base de conhecimento para aumentar confiança');
    }
    
    if (report.summary.successRate < 0.9) {
      report.recommendations.push('Investigar e corrigir erros de processamento');
    }
    
    return report;
  }

  calculateAverage(events, field) {
    if (events.length === 0) return 0;
    
    const sum = events.reduce((acc, event) => acc + (event[field] || 0), 0);
    return sum / events.length;
  }

  async recordUserFeedback(userId, messageId, rating, feedback) {
    const feedbackEvent = {
      type: 'user_feedback',
      userId,
      messageId,
      rating, // 1-5
      feedback,
      timestamp: new Date().toISOString()
    };
    
    this.events.push(feedbackEvent);
    
    // Atualizar métricas de qualidade
    const quality = this.metrics.get('quality');
    quality.userSatisfaction = 
      (quality.userSatisfaction * (quality.feedbackScore || 0) + rating) / 
      ((quality.feedbackScore || 0) + 1);
    quality.feedbackScore = (quality.feedbackScore || 0) + 1;
    quality.lastUpdated = new Date().toISOString();
    
    await this.saveMetrics();
  }

  async recordLearningEvent(eventType, data) {
    const learningEvent = {
      type: 'learning_event',
      eventType,
      data,
      timestamp: new Date().toISOString()
    };
    
    this.events.push(learningEvent);
    
    // Atualizar métricas de aprendizado
    const learning = this.metrics.get('learning');
    learning.learningEfficiency = this.calculateLearningEfficiency();
    learning.lastUpdated = new Date().toISOString();
    
    await this.saveMetrics();
  }

  calculateLearningEfficiency() {
    const learningEvents = this.events.filter(e => e.type === 'learning_event');
    const recentEvents = learningEvents.filter(e => 
      new Date(e.timestamp) > new Date(Date.now() - 24 * 60 * 60 * 1000)
    );
    
    return recentEvents.length / 24; // Eventos por hora
  }

  async backup() {
    const backupPath = path.join(this.dataPath, '../backup/analytics');
    await fs.mkdir(backupPath, { recursive: true });
    
    // Backup das métricas
    const metricsBackupPath = path.join(backupPath, 'metrics.json');
    const metricsData = Object.fromEntries(this.metrics);
    await fs.writeFile(metricsBackupPath, JSON.stringify(metricsData, null, 2));
    
    // Backup dos eventos
    const eventsBackupPath = path.join(backupPath, 'events.json');
    await fs.writeFile(eventsBackupPath, JSON.stringify(this.events, null, 2));
    
    console.log('✅ Backup do analytics realizado');
  }

  async restore(backupPath) {
    const analyticsBackupPath = path.join(backupPath, 'analytics');
    
    if (await fs.access(analyticsBackupPath).then(() => true).catch(() => false)) {
      // Restaurar métricas
      const metricsBackupPath = path.join(analyticsBackupPath, 'metrics.json');
      if (await fs.access(metricsBackupPath).then(() => true).catch(() => false)) {
        const content = await fs.readFile(metricsBackupPath, 'utf8');
        const metricsData = JSON.parse(content);
        this.metrics = new Map(Object.entries(metricsData));
      }
      
      // Restaurar eventos
      const eventsBackupPath = path.join(analyticsBackupPath, 'events.json');
      if (await fs.access(eventsBackupPath).then(() => true).catch(() => false)) {
        const content = await fs.readFile(eventsBackupPath, 'utf8');
        this.events = JSON.parse(content);
      }
      
      console.log('✅ Analytics restaurado');
    }
  }

  async clearOldData(daysToKeep = 30) {
    const cutoffDate = new Date(Date.now() - daysToKeep * 24 * 60 * 60 * 1000);
    
    // Limpar eventos antigos
    this.events = this.events.filter(event => 
      new Date(event.timestamp) > cutoffDate
    );
    
    // Limpar alertas antigos
    const alertsPath = path.join(this.dataPath, 'alerts', 'active-alerts.json');
    try {
      if (await fs.access(alertsPath).then(() => true).catch(() => false)) {
        const content = await fs.readFile(alertsPath, 'utf8');
        const alerts = JSON.parse(content);
        const recentAlerts = alerts.filter(alert => 
          new Date(alert.timestamp) > cutoffDate
        );
        await fs.writeFile(alertsPath, JSON.stringify(recentAlerts, null, 2));
      }
    } catch (error) {
      // Ignorar erro se arquivo não existir
    }
    
    console.log(`🧹 Dados antigos limpos (mantidos últimos ${daysToKeep} dias)`);
  }
}

module.exports = AIAnalytics; 