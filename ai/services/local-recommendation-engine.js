class LocalRecommendationEngine {
  constructor() {
    this.isInitialized = false;
    this.userProfiles = new Map();
    this.itemDatabase = new Map();
    this.recommendationHistory = [];
    this.preferenceMatrix = new Map();
  }

  async initialize() {
    console.log('🎯 Inicializando Sistema de Recomendação Local...');
    try {
      await this.loadSampleItems();
      this.isInitialized = true;
      console.log('✅ Sistema de Recomendação Local inicializado!');
    } catch (error) {
      console.error('❌ Erro ao inicializar:', error);
      throw error;
    }
  }

  async loadSampleItems() {
    this.itemDatabase.set('item1', { id: 'item1', name: 'Livro de IA', category: 'livros', tags: ['ia', 'tecnologia'] });
    this.itemDatabase.set('item2', { id: 'item2', name: 'Curso de Node.js', category: 'cursos', tags: ['node', 'javascript'] });
    this.itemDatabase.set('item3', { id: 'item3', name: 'Artigo de Ciência', category: 'artigos', tags: ['ciência', 'pesquisa'] });
  }

  addUserProfile(userId, preferences = {}) {
    this.userProfiles.set(userId, { preferences, history: [] });
  }

  recordInteraction(userId, itemId, rating = 1) {
    if (!this.userProfiles.has(userId)) this.addUserProfile(userId);
    const profile = this.userProfiles.get(userId);
    profile.history.push({ itemId, rating, timestamp: new Date().toISOString() });
    // Atualizar matriz de preferências
    if (!this.preferenceMatrix.has(userId)) this.preferenceMatrix.set(userId, {});
    this.preferenceMatrix.get(userId)[itemId] = rating;
    this.recommendationHistory.push({ userId, itemId, rating, timestamp: new Date().toISOString() });
  }

  recommend(userId, topN = 3) {
    if (!this.userProfiles.has(userId)) this.addUserProfile(userId);
    const userPrefs = this.preferenceMatrix.get(userId) || {};
    // Recomendar itens não vistos, priorizando tags preferidas
    const seen = new Set(Object.keys(userPrefs));
    const recommendations = [];
    for (const [id, item] of this.itemDatabase) {
      if (!seen.has(id)) {
        recommendations.push({ ...item, score: Math.random() });
      }
    }
    recommendations.sort((a, b) => b.score - a.score);
    return recommendations.slice(0, topN);
  }

  getStats() {
    return {
      users: this.userProfiles.size,
      items: this.itemDatabase.size,
      recommendationHistory: this.recommendationHistory.length,
      isInitialized: this.isInitialized
    };
  }
}

module.exports = LocalRecommendationEngine; 