class LocalMathEngine {
  constructor() {
    this.isInitialized = false;
  }

  async initialize() {
    console.log('🧮 Inicializando Local Math Engine...');
    this.isInitialized = true;
    console.log('✅ Local Math Engine inicializado!');
  }

  async calculate(expression) {
    try {
      const result = this.evaluateExpression(expression);
      return {
        expression,
        result,
        success: true
      };
    } catch (error) {
      return {
        expression,
        error: error.message,
        success: false
      };
    }
  }

  evaluateExpression(expression) {
    const cleanExpression = expression.replace(/[^0-9+\-*/().]/g, '');
    
    if (!/^[0-9+\-*/().\s]+$/.test(cleanExpression)) {
      throw new Error('Expressão inválida');
    }
    
    return eval(cleanExpression);
  }

  getStats() {
    return {
      initialized: this.isInitialized,
      type: 'math-engine'
    };
  }
}

module.exports = LocalMathEngine; 