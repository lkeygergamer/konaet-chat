const { create, all } = require('mathjs');

class CalcController {
  constructor() {
    // Criar instância local do mathjs
    this.math = create(all);
    this.initialize();
  }

  initialize() {
    try {
      // Configurar mathjs local para suportar mais operações
      this.math.config({
        number: 'BigNumber',
        precision: 20
      });
      console.log('✅ Calc Controller inicializado');
    } catch (error) {
      console.error('❌ Erro ao inicializar Calc Controller:', error);
    }
  }

  async calculate(req, res) {
    try {
      const { expression, variables = {}, options = {} } = req.body;
      
      if (!expression) {
        return res.status(400).json({ 
          error: 'expression é obrigatória',
          example: {
            expression: "2 + 2 * 3",
            variables: { x: 5, y: 10 },
            options: { precision: 10 }
          }
        });
      }

      console.log(`🧮 Calculando: "${expression}"`);
      
      const startTime = Date.now();
      
      // Configurar precisão se especificada
      if (options.precision) {
        this.math.config({ precision: options.precision });
      }

      // Avaliar expressão com variáveis
      const result = this.math.evaluate(expression, variables);
      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        expression,
        variables,
        result: result.toString(),
        resultType: typeof result,
        processingTime,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro no cálculo:', error);
      res.status(400).json({ 
        error: 'Erro na expressão matemática',
        details: error.message,
        api: 'local'
      });
    }
  }

  async solveEquation(req, res) {
    try {
      const { equation, variable = 'x' } = req.body;
      
      if (!equation) {
        return res.status(400).json({ 
          error: 'equation é obrigatória',
          example: {
            equation: "x^2 + 2*x + 1 = 0",
            variable: "x"
          }
        });
      }

      console.log(`🔢 Resolvendo equação: "${equation}"`);
      
      const startTime = Date.now();
      
      // Converter equação para formato que mathjs entende
      const formattedEquation = equation.replace('=', '-');
      const solutions = this.math.solve(formattedEquation, variable);
      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        equation,
        variable,
        solutions: Array.isArray(solutions) ? solutions : [solutions],
        totalSolutions: Array.isArray(solutions) ? solutions.length : 1,
        processingTime,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro na resolução da equação:', error);
      res.status(400).json({ 
        error: 'Erro na resolução da equação',
        details: error.message,
        api: 'local'
      });
    }
  }

  async derivative(req, res) {
    try {
      const { expression, variable = 'x' } = req.body;
      
      if (!expression) {
        return res.status(400).json({ 
          error: 'expression é obrigatória',
          example: {
            expression: "x^2 + 3*x + 1",
            variable: "x"
          }
        });
      }

      console.log(`📈 Calculando derivada: "${expression}" em relação a ${variable}`);
      
      const startTime = Date.now();
      const derivative = this.math.derivative(expression, variable);
      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        expression,
        variable,
        derivative: derivative.toString(),
        processingTime,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro no cálculo da derivada:', error);
      res.status(400).json({ 
        error: 'Erro no cálculo da derivada',
        details: error.message,
        api: 'local'
      });
    }
  }

  async integral(req, res) {
    try {
      const { expression, variable = 'x', lowerBound, upperBound } = req.body;
      
      if (!expression) {
        return res.status(400).json({ 
          error: 'expression é obrigatória',
          example: {
            expression: "x^2",
            variable: "x",
            lowerBound: 0,
            upperBound: 1
          }
        });
      }

      console.log(`📊 Calculando integral: "${expression}"`);
      
      const startTime = Date.now();
      
      let integral;
      if (lowerBound !== undefined && upperBound !== undefined) {
        // Integral definida
        integral = this.math.integrate(expression, variable, lowerBound, upperBound);
      } else {
        // Integral indefinida
        integral = this.math.integrate(expression, variable);
      }
      
      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        expression,
        variable,
        integral: integral.toString(),
        isDefinite: lowerBound !== undefined && upperBound !== undefined,
        bounds: lowerBound !== undefined && upperBound !== undefined ? 
          { lower: lowerBound, upper: upperBound } : null,
        processingTime,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro no cálculo da integral:', error);
      res.status(400).json({ 
        error: 'Erro no cálculo da integral',
        details: error.message,
        api: 'local'
      });
    }
  }

  async matrixOperations(req, res) {
    try {
      const { operation, matrix1, matrix2, options = {} } = req.body;
      
      if (!operation || !matrix1) {
        return res.status(400).json({ 
          error: 'operation e matrix1 são obrigatórios',
          example: {
            operation: "multiply",
            matrix1: [[1, 2], [3, 4]],
            matrix2: [[5, 6], [7, 8]],
            options: { precision: 10 }
          }
        });
      }

      console.log(`📐 Operação matricial: ${operation}`);
      
      const startTime = Date.now();
      
      let result;
      switch (operation) {
        case 'multiply':
          if (!matrix2) {
            return res.status(400).json({ error: 'matrix2 é obrigatória para multiplicação' });
          }
          result = this.math.multiply(matrix1, matrix2);
          break;
        case 'add':
          if (!matrix2) {
            return res.status(400).json({ error: 'matrix2 é obrigatória para adição' });
          }
          result = this.math.add(matrix1, matrix2);
          break;
        case 'subtract':
          if (!matrix2) {
            return res.status(400).json({ error: 'matrix2 é obrigatória para subtração' });
          }
          result = this.math.subtract(matrix1, matrix2);
          break;
        case 'inverse':
          result = this.math.inv(matrix1);
          break;
        case 'determinant':
          result = this.math.det(matrix1);
          break;
        case 'transpose':
          result = this.math.transpose(matrix1);
          break;
        case 'eigenvalues':
          result = this.math.eigs(matrix1);
          break;
        default:
          return res.status(400).json({ 
            error: 'Operação não suportada',
            supportedOperations: ['multiply', 'add', 'subtract', 'inverse', 'determinant', 'transpose', 'eigenvalues']
          });
      }
      
      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        operation,
        matrix1,
        matrix2: matrix2 || null,
        result: Array.isArray(result) ? result : result.toString(),
        processingTime,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro na operação matricial:', error);
      res.status(400).json({ 
        error: 'Erro na operação matricial',
        details: error.message,
        api: 'local'
      });
    }
  }

  async statistics(req, res) {
    try {
      const { data, operation } = req.body;
      
      if (!data || !Array.isArray(data)) {
        return res.status(400).json({ 
          error: 'data deve ser um array',
          example: {
            data: [1, 2, 3, 4, 5],
            operation: "all" // ou "mean", "median", "mode", "std", "variance"
          }
        });
      }

      console.log(`📊 Estatísticas: ${operation || 'all'} em ${data.length} valores`);
      
      const startTime = Date.now();
      
      let result = {};
      
      if (!operation || operation === 'all' || operation === 'mean') {
        result.mean = this.math.mean(data);
      }
      
      if (!operation || operation === 'all' || operation === 'median') {
        result.median = this.math.median(data);
      }
      
      if (!operation || operation === 'all' || operation === 'mode') {
        result.mode = this.math.mode(data);
      }
      
      if (!operation || operation === 'all' || operation === 'std') {
        result.standardDeviation = this.math.std(data);
      }
      
      if (!operation || operation === 'all' || operation === 'variance') {
        result.variance = this.math.var(data);
      }
      
      if (!operation || operation === 'all' || operation === 'min') {
        result.min = this.math.min(data);
      }
      
      if (!operation || operation === 'all' || operation === 'max') {
        result.max = this.math.max(data);
      }
      
      if (!operation || operation === 'all' || operation === 'sum') {
        result.sum = this.math.sum(data);
      }
      
      const processingTime = Date.now() - startTime;

      res.json({
        success: true,
        data,
        operation: operation || 'all',
        statistics: result,
        count: data.length,
        processingTime,
        api: 'local',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('❌ Erro no cálculo estatístico:', error);
      res.status(400).json({ 
        error: 'Erro no cálculo estatístico',
        details: error.message,
        api: 'local'
      });
    }
  }

  async getSupportedOperations(req, res) {
    const operations = {
      basic: ['add', 'subtract', 'multiply', 'divide', 'power', 'sqrt', 'log', 'exp'],
      trigonometric: ['sin', 'cos', 'tan', 'asin', 'acos', 'atan'],
      equations: ['solve', 'derivative', 'integral'],
      matrix: ['multiply', 'add', 'subtract', 'inverse', 'determinant', 'transpose', 'eigenvalues'],
      statistics: ['mean', 'median', 'mode', 'std', 'variance', 'min', 'max', 'sum'],
      constants: ['pi', 'e', 'i', 'infinity', 'NaN']
    };

    res.json({
      success: true,
      operations,
      api: 'local',
      timestamp: new Date().toISOString()
    });
  }
}

const calcController = new CalcController();

module.exports = calcController; 