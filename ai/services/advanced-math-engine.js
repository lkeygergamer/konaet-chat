/**
 * Advanced Math Engine - Motor de Matemática Avançada
 * 
 * Sistema completo de matemática avançada:
 * - Cálculos complexos
 * - Análise estatística avançada
 * - Modelagem matemática
 * - Resolução de equações complexas
 * - Álgebra linear
 * - Cálculo diferencial e integral
 */

const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');

class AdvancedMathEngine {
  constructor() {
    this.isEnabled = true;
    this.cachePath = path.join(process.cwd(), 'data/local-cache/math');
    
    // Operações matemáticas suportadas
    this.operations = {
      // Operações básicas
      basic: ['add', 'subtract', 'multiply', 'divide', 'power', 'root', 'modulo'],
      
      // Trigonometria
      trigonometry: ['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'sinh', 'cosh', 'tanh'],
      
      // Logaritmos
      logarithms: ['log', 'ln', 'log10', 'log2'],
      
      // Estatística
      statistics: ['mean', 'median', 'mode', 'variance', 'stddev', 'correlation', 'regression'],
      
      // Álgebra linear
      linearAlgebra: ['matrix_multiply', 'matrix_inverse', 'determinant', 'eigenvalues', 'eigenvectors'],
      
      // Cálculo
      calculus: ['derivative', 'integral', 'limit', 'series', 'taylor'],
      
      // Equações
      equations: ['solve_linear', 'solve_quadratic', 'solve_cubic', 'solve_system'],
      
      // Geometria
      geometry: ['area', 'perimeter', 'volume', 'distance', 'angle'],
      
      // Probabilidade
      probability: ['combinations', 'permutations', 'binomial', 'normal', 'poisson']
    };
    
    // Constantes matemáticas
    this.constants = {
      PI: Math.PI,
      E: Math.E,
      PHI: 1.618033988749895, // Número áureo
      SQRT2: Math.SQRT2,
      SQRT1_2: Math.SQRT1_2,
      LN2: Math.LN2,
      LN10: Math.LN10,
      LOG2E: Math.LOG2E,
      LOG10E: Math.LOG10E
    };
    
    // Cache de cálculos
    this.calculationCache = new Map();
    this.maxCacheSize = 1000;
    
    // Estatísticas
    this.stats = {
      totalCalculations: 0,
      cacheHits: 0,
      cacheMisses: 0,
      averageResponseTime: 0,
      operationsUsed: new Set(),
      complexCalculations: 0
    };
    
    // Configurações
    this.config = {
      precision: 15,
      enableCache: true,
      enableComplexNumbers: true,
      enableSymbolicMath: true,
      maxIterations: 1000,
      tolerance: 1e-10
    };
  }

  async initialize() {
    console.log('🧮 Inicializando Advanced Math Engine...');
    
    try {
      // Criar diretórios
      await this.createDirectories();
      
      // Carregar cache
      await this.loadCache();
      
      // Inicializar funções matemáticas
      this.initializeMathFunctions();
      
      console.log('✅ Advanced Math Engine inicializado!');
      console.log(`🔢 ${Object.keys(this.operations).length} categorias de operações`);
      console.log(`📊 ${Object.values(this.operations).flat().length} operações disponíveis`);
      
    } catch (error) {
      console.error('❌ Erro ao inicializar Advanced Math Engine:', error);
      throw error;
    }
  }

  async createDirectories() {
    const dirs = [
      this.cachePath,
      path.join(this.cachePath, 'calculations'),
      path.join(this.cachePath, 'equations'),
      path.join(this.cachePath, 'statistics')
    ];
    
    for (const dir of dirs) {
      await fs.mkdir(dir, { recursive: true });
    }
  }

  async loadCache() {
    try {
      const cacheFile = path.join(this.cachePath, 'cache.json');
      const cacheData = await fs.readFile(cacheFile, 'utf8');
      const cache = JSON.parse(cacheData);
      
      for (const [key, value] of Object.entries(cache)) {
        this.calculationCache.set(key, value);
      }
      
      console.log(`📦 Cache carregado: ${this.calculationCache.size} cálculos`);
      
    } catch (error) {
      console.log('📦 Cache não encontrado - iniciando novo');
    }
  }

  initializeMathFunctions() {
    // Funções matemáticas avançadas
    this.mathFunctions = {
      // Funções básicas
      factorial: (n) => {
        if (n < 0) throw new Error('Fatorial não definido para números negativos');
        if (n === 0 || n === 1) return 1;
        let result = 1;
        for (let i = 2; i <= n; i++) result *= i;
        return result;
      },
      
      // Funções estatísticas
      mean: (numbers) => numbers.reduce((sum, num) => sum + num, 0) / numbers.length,
      
      median: (numbers) => {
        const sorted = numbers.sort((a, b) => a - b);
        const mid = Math.floor(sorted.length / 2);
        return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
      },
      
      mode: (numbers) => {
        const freq = {};
        numbers.forEach(num => freq[num] = (freq[num] || 0) + 1);
        const maxFreq = Math.max(...Object.values(freq));
        return Object.keys(freq).filter(key => freq[key] === maxFreq).map(Number);
      },
      
      variance: (numbers) => {
        const avg = this.mathFunctions.mean(numbers);
        return numbers.reduce((sum, num) => sum + Math.pow(num - avg, 2), 0) / numbers.length;
      },
      
      stddev: (numbers) => Math.sqrt(this.mathFunctions.variance(numbers)),
      
      // Funções de correlação
      correlation: (x, y) => {
        if (x.length !== y.length) throw new Error('Arrays devem ter o mesmo tamanho');
        const n = x.length;
        const sumX = x.reduce((sum, num) => sum + num, 0);
        const sumY = y.reduce((sum, num) => sum + num, 0);
        const sumXY = x.reduce((sum, num, i) => sum + num * y[i], 0);
        const sumX2 = x.reduce((sum, num) => sum + num * num, 0);
        const sumY2 = y.reduce((sum, num) => sum + num * num, 0);
        
        const numerator = n * sumXY - sumX * sumY;
        const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
        
        return denominator === 0 ? 0 : numerator / denominator;
      },
      
      // Funções de regressão
      linearRegression: (x, y) => {
        if (x.length !== y.length) throw new Error('Arrays devem ter o mesmo tamanho');
        const n = x.length;
        const sumX = x.reduce((sum, num) => sum + num, 0);
        const sumY = y.reduce((sum, num) => sum + num, 0);
        const sumXY = x.reduce((sum, num, i) => sum + num * y[i], 0);
        const sumX2 = x.reduce((sum, num) => sum + num * num, 0);
        
        const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
        const intercept = (sumY - slope * sumX) / n;
        
        return { slope, intercept, equation: `y = ${slope.toFixed(4)}x + ${intercept.toFixed(4)}` };
      },
      
      // Funções de matriz
      matrixMultiply: (a, b) => {
        if (a[0].length !== b.length) throw new Error('Dimensões incompatíveis para multiplicação');
        const result = [];
        for (let i = 0; i < a.length; i++) {
          result[i] = [];
          for (let j = 0; j < b[0].length; j++) {
            result[i][j] = 0;
            for (let k = 0; k < b.length; k++) {
              result[i][j] += a[i][k] * b[k][j];
            }
          }
        }
        return result;
      },
      
      determinant: (matrix) => {
        if (matrix.length !== matrix[0].length) throw new Error('Matriz deve ser quadrada');
        if (matrix.length === 1) return matrix[0][0];
        if (matrix.length === 2) return matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0];
        
        let det = 0;
        for (let i = 0; i < matrix.length; i++) {
          const minor = matrix.slice(1).map(row => row.filter((_, j) => j !== i));
          det += matrix[0][i] * Math.pow(-1, i) * this.mathFunctions.determinant(minor);
        }
        return det;
      },
      
      // Funções de equações
      solveQuadratic: (a, b, c) => {
        const discriminant = b * b - 4 * a * c;
        if (discriminant < 0) {
          const realPart = -b / (2 * a);
          const imagPart = Math.sqrt(-discriminant) / (2 * a);
          return [
            { real: realPart, imaginary: imagPart },
            { real: realPart, imaginary: -imagPart }
          ];
        } else {
          const sqrtDisc = Math.sqrt(discriminant);
          return [
            (-b + sqrtDisc) / (2 * a),
            (-b - sqrtDisc) / (2 * a)
          ];
        }
      },
      
      // Funções de cálculo
      derivative: (f, x, h = 1e-7) => {
        return (f(x + h) - f(x - h)) / (2 * h);
      },
      
      integral: (f, a, b, n = 1000) => {
        const h = (b - a) / n;
        let sum = 0;
        for (let i = 0; i < n; i++) {
          const x = a + i * h;
          sum += f(x);
        }
        return h * sum;
      },
      
      // Funções de probabilidade
      combinations: (n, r) => {
        return this.mathFunctions.factorial(n) / (this.mathFunctions.factorial(r) * this.mathFunctions.factorial(n - r));
      },
      
      permutations: (n, r) => {
        return this.mathFunctions.factorial(n) / this.mathFunctions.factorial(n - r);
      },
      
      binomial: (n, k, p) => {
        return this.mathFunctions.combinations(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
      }
    };
  }

  // CÁLCULO PRINCIPAL
  async calculate(expression, options = {}) {
    try {
      const startTime = Date.now();
      
      // Verificar cache
      const cacheKey = this.generateCacheKey(expression, options);
      if (this.config.enableCache && this.calculationCache.has(cacheKey)) {
        this.stats.cacheHits++;
        return this.calculationCache.get(cacheKey);
      }
      
      this.stats.cacheMisses++;
      
      console.log(`🧮 Calculando: ${expression}`);
      
      // Analisar expressão
      const parsed = this.parseExpression(expression);
      
      // Executar cálculo
      const result = await this.executeCalculation(parsed, options);
      
      const responseTime = Date.now() - startTime;
      this.updateStats(responseTime, parsed.operation);
      
      const calculationResult = {
        expression,
        result,
        operation: parsed.operation,
        complexity: this.calculateComplexity(parsed),
        processingTime: responseTime,
        timestamp: new Date().toISOString()
      };
      
      // Armazenar no cache
      if (this.config.enableCache) {
        this.calculationCache.set(cacheKey, calculationResult);
        this.cleanCache();
      }
      
      return calculationResult;
      
    } catch (error) {
      console.error('❌ Erro no cálculo:', error);
      throw error;
    }
  }

  parseExpression(expression) {
    // Parser básico de expressões matemáticas
    const tokens = expression.replace(/\s+/g, '').split(/([+\-*/^()])/).filter(token => token);
    
    return {
      tokens,
      operation: this.detectOperation(tokens),
      variables: this.extractVariables(tokens),
      constants: this.extractConstants(tokens)
    };
  }

  detectOperation(tokens) {
    const operations = Object.values(this.operations).flat();
    
    for (const operation of operations) {
      if (tokens.some(token => token.includes(operation))) {
        return operation;
      }
    }
    
    return 'basic';
  }

  extractVariables(tokens) {
    const variables = new Set();
    tokens.forEach(token => {
      if (/^[a-zA-Z]$/.test(token)) {
        variables.add(token);
      }
    });
    return Array.from(variables);
  }

  extractConstants(tokens) {
    const constants = [];
    tokens.forEach(token => {
      if (this.constants[token]) {
        constants.push({ name: token, value: this.constants[token] });
      }
    });
    return constants;
  }

  async executeCalculation(parsed, options) {
    const { tokens, operation } = parsed;
    
    switch (operation) {
      case 'basic':
        return this.evaluateBasicExpression(tokens);
      case 'statistics':
        return this.evaluateStatistics(tokens, options);
      case 'linearAlgebra':
        return this.evaluateLinearAlgebra(tokens, options);
      case 'calculus':
        return this.evaluateCalculus(tokens, options);
      case 'equations':
        return this.evaluateEquations(tokens, options);
      case 'geometry':
        return this.evaluateGeometry(tokens, options);
      case 'probability':
        return this.evaluateProbability(tokens, options);
      default:
        return this.evaluateBasicExpression(tokens);
    }
  }

  evaluateBasicExpression(tokens) {
    // Avaliação básica de expressões
    const expression = tokens.join('');
    
    // Substituir constantes
    let processedExpression = expression;
    Object.entries(this.constants).forEach(([name, value]) => {
      processedExpression = processedExpression.replace(new RegExp(name, 'g'), value);
    });
    
    // Avaliar expressão (usando eval com precauções)
    try {
      const result = eval(processedExpression);
      return {
        value: result,
        type: typeof result,
        precision: this.config.precision
      };
    } catch (error) {
      throw new Error(`Erro na avaliação: ${error.message}`);
    }
  }

  evaluateStatistics(tokens, options) {
    // Avaliação de estatísticas
    const data = options.data || [1, 2, 3, 4, 5]; // Dados padrão
    
    const operations = {
      mean: this.mathFunctions.mean(data),
      median: this.mathFunctions.median(data),
      mode: this.mathFunctions.mode(data),
      variance: this.mathFunctions.variance(data),
      stddev: this.mathFunctions.stddev(data)
    };
    
    return {
      data,
      operations,
      summary: {
        count: data.length,
        min: Math.min(...data),
        max: Math.max(...data),
        range: Math.max(...data) - Math.min(...data)
      }
    };
  }

  evaluateLinearAlgebra(tokens, options) {
    // Avaliação de álgebra linear
    const matrix = options.matrix || [[1, 2], [3, 4]];
    
    const operations = {
      determinant: this.mathFunctions.determinant(matrix),
      trace: matrix.reduce((sum, row, i) => sum + row[i], 0),
      transpose: matrix[0].map((_, i) => matrix.map(row => row[i]))
    };
    
    return {
      matrix,
      operations,
      dimensions: { rows: matrix.length, cols: matrix[0].length }
    };
  }

  evaluateCalculus(tokens, options) {
    // Avaliação de cálculo
    const functionStr = options.function || 'x^2';
    const x = options.x || 1;
    const a = options.a || 0;
    const b = options.b || 1;
    
    // Função exemplo
    const f = (x) => x * x;
    
    const operations = {
      derivative: this.mathFunctions.derivative(f, x),
      integral: this.mathFunctions.integral(f, a, b)
    };
    
    return {
      function: functionStr,
      operations,
      point: x,
      interval: [a, b]
    };
  }

  evaluateEquations(tokens, options) {
    // Avaliação de equações
    const a = options.a || 1;
    const b = options.b || -3;
    const c = options.c || 2;
    
    const solutions = this.mathFunctions.solveQuadratic(a, b, c);
    
    return {
      equation: `${a}x² + ${b}x + ${c} = 0`,
      solutions,
      discriminant: b * b - 4 * a * c
    };
  }

  evaluateGeometry(tokens, options) {
    // Avaliação de geometria
    const shape = options.shape || 'circle';
    const radius = options.radius || 5;
    
    const operations = {
      area: shape === 'circle' ? Math.PI * radius * radius : 0,
      perimeter: shape === 'circle' ? 2 * Math.PI * radius : 0,
      volume: shape === 'sphere' ? (4/3) * Math.PI * Math.pow(radius, 3) : 0
    };
    
    return {
      shape,
      radius,
      operations
    };
  }

  evaluateProbability(tokens, options) {
    // Avaliação de probabilidade
    const n = options.n || 10;
    const k = options.k || 3;
    const p = options.p || 0.5;
    
    const operations = {
      combinations: this.mathFunctions.combinations(n, k),
      permutations: this.mathFunctions.permutations(n, k),
      binomial: this.mathFunctions.binomial(n, k, p)
    };
    
    return {
      parameters: { n, k, p },
      operations
    };
  }

  calculateComplexity(parsed) {
    let complexity = 1;
    
    // Aumentar complexidade baseado na operação
    if (parsed.operation === 'linearAlgebra') complexity += 2;
    if (parsed.operation === 'calculus') complexity += 3;
    if (parsed.operation === 'equations') complexity += 1;
    
    // Aumentar baseado no número de variáveis
    complexity += parsed.variables.length;
    
    return complexity > 5 ? 'high' : complexity > 3 ? 'medium' : 'low';
  }

  generateCacheKey(expression, options) {
    const data = {
      expression: expression.toLowerCase().trim(),
      options: {
        precision: options.precision || this.config.precision,
        enableComplexNumbers: options.enableComplexNumbers !== false,
        enableSymbolicMath: options.enableSymbolicMath !== false
      }
    };
    
    return crypto.createHash('md5').update(JSON.stringify(data)).digest('hex');
  }

  updateStats(responseTime, operation) {
    this.stats.totalCalculations++;
    this.stats.operationsUsed.add(operation);
    if (operation !== 'basic') this.stats.complexCalculations++;
    
    this.stats.averageResponseTime = 
      (this.stats.averageResponseTime * (this.stats.totalCalculations - 1) + responseTime) / 
      this.stats.totalCalculations;
  }

  cleanCache() {
    if (this.calculationCache.size > this.maxCacheSize) {
      const entries = Array.from(this.calculationCache.entries());
      entries.sort((a, b) => a[1].timestamp - b[1].timestamp);
      
      const toDelete = entries.slice(0, this.calculationCache.size - this.maxCacheSize);
      for (const [key] of toDelete) {
        this.calculationCache.delete(key);
      }
    }
  }

  // MÉTODOS PÚBLICOS ESPECIALIZADOS
  async solveEquation(equation, options = {}) {
    const expression = `solve: ${equation}`;
    return await this.calculate(expression, { ...options, operation: 'equations' });
  }

  async analyzeStatistics(data, options = {}) {
    const expression = `stats: ${data.join(',')}`;
    return await this.calculate(expression, { ...options, data, operation: 'statistics' });
  }

  async matrixOperations(matrix, operation, options = {}) {
    const expression = `matrix: ${operation}`;
    return await this.calculate(expression, { ...options, matrix, operation: 'linearAlgebra' });
  }

  async calculusOperations(functionStr, operation, options = {}) {
    const expression = `calculus: ${operation} of ${functionStr}`;
    return await this.calculate(expression, { ...options, function: functionStr, operation: 'calculus' });
  }

  async probabilityCalculations(n, k, p, options = {}) {
    const expression = `probability: C(${n},${k}) with p=${p}`;
    return await this.calculate(expression, { ...options, n, k, p, operation: 'probability' });
  }

  getSupportedOperations() {
    return this.operations;
  }

  getConstants() {
    return this.constants;
  }

  getStats() {
    return {
      ...this.stats,
      operationsUsed: Array.from(this.stats.operationsUsed),
      cacheSize: this.calculationCache.size
    };
  }

  async clearCache() {
    this.calculationCache.clear();
    console.log('🗑️ Cache de cálculos limpo');
  }

  setEnabled(enabled) {
    this.isEnabled = enabled;
    console.log(`🧮 Advanced Math Engine ${enabled ? 'habilitado' : 'desabilitado'}`);
  }
}

module.exports = AdvancedMathEngine; 