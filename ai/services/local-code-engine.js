const fs = require('fs').promises;
const path = require('path');
const natural = require('natural');

class LocalCodeEngine {
  constructor() {
    this.isInitialized = false;
    
    // Configurações
    this.maxCodeLength = 1000;
    this.supportedLanguages = new Set();
    
    // Base de dados de código
    this.codeDatabase = new Map();
    this.snippetDatabase = new Map();
    this.patternDatabase = new Map();
    
    // Processadores
    this.tokenizer = new natural.WordTokenizer();
    this.classifier = new natural.BayesClassifier();
    
    // Histórico de gerações
    this.generationHistory = [];
    
    // Cache de código
    this.codeCache = new Map();
    
    // Configurações de linguagens
    this.languageConfigs = new Map();
  }

  async initialize() {
    console.log('💻 Inicializando Sistema de Código Local...');
    
    try {
      // Carregar configurações de linguagens
      await this.loadLanguageConfigs();
      
      // Carregar base de dados de código
      await this.loadCodeDatabase();
      
      // Carregar snippets
      await this.loadSnippetDatabase();
      
      // Carregar padrões
      await this.loadPatternDatabase();
      
      // Treinar classificador
      await this.trainClassifier();
      
      // Configurar processadores
      this.setupProcessors();
      
      this.isInitialized = true;
      console.log('✅ Sistema de Código Local inicializado!');
      
    } catch (error) {
      console.error('❌ Erro ao inicializar Sistema de Código Local:', error);
      throw error;
    }
  }

  async loadLanguageConfigs() {
    console.log('⚙️ Carregando configurações de linguagens...');
    
    // JavaScript
    this.languageConfigs.set('javascript', {
      name: 'JavaScript',
      extension: '.js',
      keywords: ['function', 'const', 'let', 'var', 'if', 'else', 'for', 'while', 'return', 'class', 'import', 'export'],
      syntax: {
        function: 'function name(params) { }',
        class: 'class Name { }',
        if: 'if (condition) { }',
        for: 'for (let i = 0; i < array.length; i++) { }',
        arrow: '(params) => { }'
      },
      templates: {
        function: 'function ${name}(${params}) {\n  ${body}\n}',
        class: 'class ${name} {\n  constructor(${params}) {\n    ${body}\n  }\n}',
        async: 'async function ${name}(${params}) {\n  ${body}\n}'
      }
    });

    // Python
    this.languageConfigs.set('python', {
      name: 'Python',
      extension: '.py',
      keywords: ['def', 'class', 'if', 'else', 'for', 'while', 'return', 'import', 'from', 'try', 'except'],
      syntax: {
        function: 'def name(params):',
        class: 'class Name:',
        if: 'if condition:',
        for: 'for item in items:',
        lambda: 'lambda params: expression'
      },
      templates: {
        function: 'def ${name}(${params}):\n  ${body}',
        class: 'class ${name}:\n  def __init__(self, ${params}):\n    ${body}',
        async: 'async def ${name}(${params}):\n  ${body}'
      }
    });

    // Java
    this.languageConfigs.set('java', {
      name: 'Java',
      extension: '.java',
      keywords: ['public', 'private', 'class', 'interface', 'void', 'int', 'String', 'if', 'else', 'for', 'while'],
      syntax: {
        class: 'public class Name { }',
        method: 'public void name(params) { }',
        if: 'if (condition) { }',
        for: 'for (int i = 0; i < array.length; i++) { }'
      },
      templates: {
        class: 'public class ${name} {\n  ${body}\n}',
        method: 'public ${returnType} ${name}(${params}) {\n  ${body}\n}',
        main: 'public static void main(String[] args) {\n  ${body}\n}'
      }
    });

    // C++
    this.languageConfigs.set('cpp', {
      name: 'C++',
      extension: '.cpp',
      keywords: ['int', 'void', 'class', 'public', 'private', 'if', 'else', 'for', 'while', 'return', 'include'],
      syntax: {
        function: 'returnType name(params) { }',
        class: 'class Name { }',
        if: 'if (condition) { }',
        for: 'for (int i = 0; i < n; i++) { }'
      },
      templates: {
        function: '${returnType} ${name}(${params}) {\n  ${body}\n}',
        class: 'class ${name} {\n  ${body}\n};',
        main: 'int main() {\n  ${body}\n  return 0;\n}'
      }
    });

    // HTML
    this.languageConfigs.set('html', {
      name: 'HTML',
      extension: '.html',
      keywords: ['html', 'head', 'body', 'div', 'span', 'p', 'h1', 'h2', 'h3', 'ul', 'li', 'a', 'img'],
      syntax: {
        tag: '<tag>content</tag>',
        selfClosing: '<tag />',
        withAttributes: '<tag attribute="value">content</tag>'
      },
      templates: {
        basic: '<!DOCTYPE html>\n<html>\n<head>\n  <title>${title}</title>\n</head>\n<body>\n  ${body}\n</body>\n</html>',
        div: '<div class="${class}">\n  ${content}\n</div>',
        form: '<form action="${action}" method="${method}">\n  ${fields}\n</form>'
      }
    });

    // CSS
    this.languageConfigs.set('css', {
      name: 'CSS',
      extension: '.css',
      keywords: ['color', 'background', 'margin', 'padding', 'border', 'font', 'display', 'position', 'width', 'height'],
      syntax: {
        rule: 'selector { property: value; }',
        class: '.class { }',
        id: '#id { }'
      },
      templates: {
        rule: '${selector} {\n  ${properties}\n}',
        responsive: '@media (max-width: ${width}) {\n  ${rules}\n}'
      }
    });

    console.log('✅ Configurações de linguagens carregadas!');
  }

  async loadCodeDatabase() {
    console.log('📚 Carregando base de dados de código...');
    
    // JavaScript
    this.codeDatabase.set('js_001', {
      id: 'js_001',
      title: 'Função para Calcular Fatorial',
      language: 'javascript',
      code: `function factorial(n) {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}`,
      description: 'Função recursiva para calcular o fatorial de um número',
      tags: ['recursion', 'math', 'function'],
      category: 'algorithm',
      complexity: 'medium'
    });

    this.codeDatabase.set('js_002', {
      id: 'js_002',
      title: 'Classe para Gerenciar Lista de Tarefas',
      language: 'javascript',
      code: `class TodoList {
  constructor() {
    this.tasks = [];
  }
  
  addTask(task) {
    this.tasks.push({ id: Date.now(), text: task, completed: false });
  }
  
  removeTask(id) {
    this.tasks = this.tasks.filter(task => task.id !== id);
  }
  
  toggleTask(id) {
    const task = this.tasks.find(task => task.id === id);
    if (task) task.completed = !task.completed;
  }
}`,
      description: 'Classe para gerenciar uma lista de tarefas com operações básicas',
      tags: ['class', 'array', 'management'],
      category: 'data-structure',
      complexity: 'medium'
    });

    // Python
    this.codeDatabase.set('py_001', {
      id: 'py_001',
      title: 'Função para Verificar Número Primo',
      language: 'python',
      code: `def is_prime(n):
    if n < 2:
        return False
    for i in range(2, int(n ** 0.5) + 1):
        if n % i == 0:
            return False
    return True`,
      description: 'Função para verificar se um número é primo',
      tags: ['math', 'prime', 'function'],
      category: 'algorithm',
      complexity: 'medium'
    });

    this.codeDatabase.set('py_002', {
      id: 'py_002',
      title: 'Classe para Gerenciar Banco de Dados Simples',
      language: 'python',
      code: `class SimpleDatabase:
    def __init__(self):
        self.data = {}
    
    def insert(self, key, value):
        self.data[key] = value
    
    def get(self, key):
        return self.data.get(key)
    
    def delete(self, key):
        if key in self.data:
            del self.data[key]
    
    def list_all(self):
        return list(self.data.items())`,
      description: 'Classe para gerenciar um banco de dados simples em memória',
      tags: ['class', 'database', 'dictionary'],
      category: 'data-structure',
      complexity: 'easy'
    });

    // Java
    this.codeDatabase.set('java_001', {
      id: 'java_001',
      title: 'Classe para Calcular Área de Figuras',
      language: 'java',
      code: `public class AreaCalculator {
    public static double calculateCircleArea(double radius) {
        return Math.PI * radius * radius;
    }
    
    public static double calculateRectangleArea(double width, double height) {
        return width * height;
    }
    
    public static double calculateTriangleArea(double base, double height) {
        return 0.5 * base * height;
    }
}`,
      description: 'Classe com métodos para calcular áreas de figuras geométricas',
      tags: ['math', 'geometry', 'static-methods'],
      category: 'utility',
      complexity: 'easy'
    });

    // HTML
    this.codeDatabase.set('html_001', {
      id: 'html_001',
      title: 'Template de Página HTML Básica',
      language: 'html',
      code: `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Minha Página</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <header>
        <h1>Título Principal</h1>
        <nav>
            <ul>
                <li><a href="#home">Home</a></li>
                <li><a href="#about">Sobre</a></li>
                <li><a href="#contact">Contato</a></li>
            </ul>
        </nav>
    </header>
    
    <main>
        <section id="content">
            <h2>Conteúdo Principal</h2>
            <p>Este é o conteúdo da página.</p>
        </section>
    </main>
    
    <footer>
        <p>&copy; 2024 Minha Empresa</p>
    </footer>
</body>
</html>`,
      description: 'Template básico de página HTML com estrutura semântica',
      tags: ['template', 'semantic', 'structure'],
      category: 'template',
      complexity: 'easy'
    });

    // CSS
    this.codeDatabase.set('css_001', {
      id: 'css_001',
      title: 'Estilos CSS Responsivos',
      language: 'css',
      code: `/* Reset básico */
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: Arial, sans-serif;
    line-height: 1.6;
    color: #333;
}

.container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 20px;
}

/* Responsividade */
@media (max-width: 768px) {
    .container {
        padding: 0 10px;
    }
    
    h1 {
        font-size: 24px;
    }
    
    h2 {
        font-size: 20px;
    }
}`,
      description: 'Estilos CSS básicos com responsividade',
      tags: ['responsive', 'layout', 'mobile'],
      category: 'styling',
      complexity: 'medium'
    });

    console.log('✅ Base de dados de código carregada!');
  }

  async loadSnippetDatabase() {
    console.log('📝 Carregando snippets de código...');
    
    // Snippets JavaScript
    this.snippetDatabase.set('js_async_function', {
      language: 'javascript',
      name: 'Função Assíncrona',
      code: 'async function ${name}(${params}) {\n  try {\n    ${body}\n  } catch (error) {\n    console.error(error);\n  }\n}',
      description: 'Template para função assíncrona com tratamento de erro'
    });

    this.snippetDatabase.set('js_fetch_api', {
      language: 'javascript',
      name: 'Fetch API',
      code: 'fetch(\'${url}\')\n  .then(response => response.json())\n  .then(data => {\n    ${handleData}\n  })\n  .catch(error => {\n    console.error(error);\n  });',
      description: 'Template para requisição HTTP usando Fetch API'
    });

    this.snippetDatabase.set('js_array_methods', {
      language: 'javascript',
      name: 'Métodos de Array',
      code: 'const ${result} = ${array}.${method}(${callback});',
      description: 'Template para métodos de array (map, filter, reduce, etc.)'
    });

    // Snippets Python
    this.snippetDatabase.set('py_list_comprehension', {
      language: 'python',
      name: 'List Comprehension',
      code: '[${expression} for ${item} in ${iterable} if ${condition}]',
      description: 'Template para list comprehension'
    });

    this.snippetDatabase.set('py_context_manager', {
      language: 'python',
      name: 'Context Manager',
      code: 'with ${resource} as ${variable}:\n    ${body}',
      description: 'Template para context manager (with statement)'
    });

    this.snippetDatabase.set('py_decorator', {
      language: 'python',
      name: 'Decorator',
      code: 'def ${decorator_name}(func):\n    def wrapper(*args, **kwargs):\n        ${before}\n        result = func(*args, **kwargs)\n        ${after}\n        return result\n    return wrapper',
      description: 'Template para criar um decorator'
    });

    // Snippets HTML
    this.snippetDatabase.set('html_form', {
      language: 'html',
      name: 'Formulário',
      code: '<form action="${action}" method="${method}">\n  <label for="${id}">${label}</label>\n  <input type="${type}" id="${id}" name="${name}" required>\n  <button type="submit">${buttonText}</button>\n</form>',
      description: 'Template para formulário HTML'
    });

    this.snippetDatabase.set('html_table', {
      language: 'html',
      name: 'Tabela',
      code: '<table>\n  <thead>\n    <tr>\n      <th>${header1}</th>\n      <th>${header2}</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td>${data1}</td>\n      <td>${data2}</td>\n    </tr>\n  </tbody>\n</table>',
      description: 'Template para tabela HTML'
    });

    console.log('✅ Snippets carregados!');
  }

  async loadPatternDatabase() {
    console.log('🔧 Carregando padrões de código...');
    
    // Padrões de Design
    this.patternDatabase.set('singleton', {
      name: 'Singleton Pattern',
      description: 'Padrão para garantir uma única instância de uma classe',
      languages: ['javascript', 'python', 'java'],
      template: {
        javascript: `class ${className} {
  constructor() {
    if (${className}.instance) {
      return ${className}.instance;
    }
    ${className}.instance = this;
  }
}`,
        python: `class ${className}:\n    _instance = None\n    \n    def __new__(cls):\n        if cls._instance is None:\n            cls._instance = super().__new__(cls)\n        return cls._instance`
      }
    });

    this.patternDatabase.set('factory', {
      name: 'Factory Pattern',
      description: 'Padrão para criar objetos sem especificar a classe exata',
      languages: ['javascript', 'python', 'java'],
      template: {
        javascript: `class ${FactoryName} {
  static create${Type}(type) {
    switch(type) {
      case '${type1}':
        return new ${Type1}();
      case '${type2}':
        return new ${Type2}();
      default:
        throw new Error('Unknown type');
    }
  }
}`,
        python: `class ${FactoryName}:\n    @staticmethod\n    def create_${type}(type_name):\n        if type_name == '${type1}':\n            return ${Type1}()\n        elif type_name == '${type2}':\n            return ${Type2}()\n        else:\n            raise ValueError('Unknown type')`
      }
    });

    this.patternDatabase.set('observer', {
      name: 'Observer Pattern',
      description: 'Padrão para notificar objetos sobre mudanças',
      languages: ['javascript', 'python'],
      template: {
        javascript: `class ${Subject} {
  constructor() {
    this.observers = [];
  }
  
  addObserver(observer) {
    this.observers.push(observer);
  }
  
  notify(data) {
    this.observers.forEach(observer => observer.update(data));
  }
}`,
        python: `class ${Subject}:\n    def __init__(self):\n        self._observers = []\n    \n    def add_observer(self, observer):\n        self._observers.append(observer)\n    \n    def notify(self, data):\n        for observer in self._observers:\n            observer.update(data)`
      }
    });

    console.log('✅ Padrões carregados!');
  }

  async trainClassifier() {
    console.log('🎓 Treinando classificador...');
    
    // Treinar com exemplos de cada categoria
    const trainingData = [
      { text: 'função para calcular', category: 'algorithm' },
      { text: 'classe para gerenciar', category: 'data-structure' },
      { text: 'template html página', category: 'template' },
      { text: 'estilos css responsivo', category: 'styling' },
      { text: 'utilitário helper', category: 'utility' },
      { text: 'padrão design singleton', category: 'pattern' },
      { text: 'api rest endpoint', category: 'api' },
      { text: 'teste unitário', category: 'testing' }
    ];
    
    trainingData.forEach(item => {
      this.classifier.addDocument(item.text.toLowerCase(), item.category);
    });
    
    this.classifier.train();
    console.log('✅ Classificador treinado!');
  }

  setupProcessors() {
    console.log('⚙️ Configurando processadores...');
    
    // Processador de análise de código
    this.codeAnalyzer = {
      analyze: (code, language) => {
        const analysis = {
          language: language,
          lines: code.split('\n').length,
          complexity: this.calculateComplexity(code),
          quality: this.assessQuality(code, language),
          suggestions: this.generateSuggestions(code, language)
        };
        return analysis;
      }
    };

    // Processador de debugging
    this.debugProcessor = {
      analyze: (code, language) => {
        const issues = [];
        
        // Verificar sintaxe básica
        const syntaxIssues = this.checkSyntax(code, language);
        issues.push(...syntaxIssues);
        
        // Verificar boas práticas
        const practiceIssues = this.checkBestPractices(code, language);
        issues.push(...practiceIssues);
        
        // Verificar performance
        const performanceIssues = this.checkPerformance(code, language);
        issues.push(...performanceIssues);
        
        return issues;
      }
    };

    console.log('✅ Processadores configurados!');
  }

  async generateCode(prompt, language, options = {}) {
    if (!this.isInitialized) {
      throw new Error('Sistema de Código Local não inicializado');
    }

    console.log(`💻 Gerando código: "${prompt}" em ${language}`);
    
    try {
      // 1. Analisar prompt
      const analysis = this.analyzePrompt(prompt, language);
      
      // 2. Buscar código similar
      const similarCode = await this.findSimilarCode(prompt, language, analysis);
      
      // 3. Gerar código
      const generatedCode = await this.generateCodeFromPrompt(prompt, language, analysis, similarCode);
      
      // 4. Analisar qualidade
      const codeAnalysis = this.codeAnalyzer.analyze(generatedCode, language);
      
      // 5. Debugging
      const debugIssues = this.debugProcessor.analyze(generatedCode, language);
      
      // 6. Formatar resultado
      const result = {
        prompt: prompt,
        language: language,
        code: generatedCode,
        analysis: codeAnalysis,
        debugIssues: debugIssues,
        suggestions: this.generateSuggestions(generatedCode, language),
        confidence: this.calculateConfidence(analysis, similarCode),
        processingTime: Date.now()
      };

      this.recordGeneration(result);
      return result;

    } catch (error) {
      console.error('❌ Erro na geração de código:', error);
      return {
        prompt: prompt,
        language: language,
        error: error.message,
        code: this.generateFallbackCode(prompt, language)
      };
    }
  }

  analyzePrompt(prompt, language) {
    const analysis = {
      original: prompt,
      language: language,
      category: this.classifier.classify(prompt.toLowerCase()),
      intent: this.detectIntent(prompt),
      complexity: this.detectComplexity(prompt),
      keywords: this.extractKeywords(prompt)
    };

    return analysis;
  }

  async findSimilarCode(prompt, language, analysis) {
    const similarCode = [];
    
    // Buscar na base de dados
    for (const [id, codeItem] of this.codeDatabase) {
      if (codeItem.language === language) {
        const similarity = this.calculateSimilarity(prompt, codeItem);
        if (similarity > 0.3) {
          similarCode.push({
            ...codeItem,
            similarity: similarity
          });
        }
      }
    }
    
    // Ordenar por similaridade
    similarCode.sort((a, b) => b.similarity - a.similarity);
    
    return similarCode.slice(0, 3); // Retornar os 3 mais similares
  }

  async generateCodeFromPrompt(prompt, language, analysis, similarCode) {
    const config = this.languageConfigs.get(language);
    if (!config) {
      throw new Error(`Linguagem não suportada: ${language}`);
    }

    // Se temos código similar, usar como base
    if (similarCode.length > 0) {
      return this.adaptSimilarCode(similarCode[0], prompt, analysis);
    }

    // Gerar código baseado no intent
    switch (analysis.intent) {
      case 'function':
        return this.generateFunction(prompt, language, config);
      case 'class':
        return this.generateClass(prompt, language, config);
      case 'template':
        return this.generateTemplate(prompt, language, config);
      case 'snippet':
        return this.generateSnippet(prompt, language);
      default:
        return this.generateGenericCode(prompt, language, config);
    }
  }

  generateFunction(prompt, language, config) {
    const functionName = this.extractFunctionName(prompt);
    const params = this.extractParameters(prompt);
    const body = this.generateFunctionBody(prompt, language);
    
    const template = config.templates.function;
    return template
      .replace('${name}', functionName)
      .replace('${params}', params)
      .replace('${body}', body);
  }

  generateClass(prompt, language, config) {
    const className = this.extractClassName(prompt);
    const properties = this.extractClassProperties(prompt);
    const methods = this.generateClassMethods(prompt, language);
    
    const template = config.templates.class;
    return template
      .replace('${name}', className)
      .replace('${body}', this.generateClassBody(properties, methods, language));
  }

  generateTemplate(prompt, language, config) {
    if (language === 'html') {
      return this.generateHTMLTemplate(prompt);
    } else if (language === 'css') {
      return this.generateCSSTemplate(prompt);
    }
    
    return this.generateGenericTemplate(prompt, language, config);
  }

  generateSnippet(prompt, language) {
    // Buscar snippet apropriado
    for (const [id, snippet] of this.snippetDatabase) {
      if (snippet.language === language && 
          this.matchesSnippet(prompt, snippet)) {
        return this.fillSnippetTemplate(snippet, prompt);
      }
    }
    
    return this.generateGenericSnippet(prompt, language);
  }

  adaptSimilarCode(similarCode, prompt, analysis) {
    let adaptedCode = similarCode.code;
    
    // Adaptar baseado no prompt
    const promptKeywords = analysis.keywords;
    const codeKeywords = similarCode.tags;
    
    // Substituir nomes e variáveis
    adaptedCode = this.adaptVariableNames(adaptedCode, prompt);
    
    // Adaptar funcionalidade
    adaptedCode = this.adaptFunctionality(adaptedCode, prompt, analysis);
    
    return adaptedCode;
  }

  calculateSimilarity(prompt, codeItem) {
    const promptWords = this.tokenizer.tokenize(prompt.toLowerCase());
    const codeWords = this.tokenizer.tokenize(
      `${codeItem.title} ${codeItem.description} ${codeItem.tags.join(' ')}`.toLowerCase()
    );
    
    const commonWords = promptWords.filter(word => 
      codeWords.includes(word)
    ).length;
    
    return commonWords / Math.max(promptWords.length, codeWords.length);
  }

  detectIntent(prompt) {
    const intents = {
      function: ['função', 'function', 'método', 'method', 'calcular', 'calculate'],
      class: ['classe', 'class', 'objeto', 'object', 'estrutura', 'structure'],
      template: ['template', 'página', 'page', 'formulário', 'form'],
      snippet: ['snippet', 'código', 'code', 'exemplo', 'example']
    };
    
    for (const [intent, keywords] of Object.entries(intents)) {
      if (keywords.some(keyword => prompt.toLowerCase().includes(keyword))) {
        return intent;
      }
    }
    
    return 'generic';
  }

  detectComplexity(prompt) {
    const wordCount = prompt.split(/\s+/).length;
    const hasComplexTerms = prompt.toLowerCase().includes('algoritmo') || 
                           prompt.toLowerCase().includes('padrão') ||
                           prompt.toLowerCase().includes('otimização');
    
    if (wordCount > 10 || hasComplexTerms) return 'complex';
    if (wordCount > 5) return 'medium';
    return 'simple';
  }

  extractKeywords(prompt) {
    const stopWords = ['para', 'com', 'uma', 'um', 'o', 'a', 'os', 'as', 'e', 'ou', 'mas', 'que', 'de', 'em'];
    const words = this.tokenizer.tokenize(prompt.toLowerCase());
    return words.filter(word => 
      word.length > 2 && !stopWords.includes(word)
    );
  }

  extractFunctionName(prompt) {
    // Extrair nome da função do prompt
    const functionPatterns = [
      /função\s+(\w+)/i,
      /function\s+(\w+)/i,
      /método\s+(\w+)/i,
      /method\s+(\w+)/i
    ];
    
    for (const pattern of functionPatterns) {
      const match = prompt.match(pattern);
      if (match) return match[1];
    }
    
    return 'processData';
  }

  extractClassName(prompt) {
    // Extrair nome da classe do prompt
    const classPatterns = [
      /classe\s+(\w+)/i,
      /class\s+(\w+)/i
    ];
    
    for (const pattern of classPatterns) {
      const match = prompt.match(pattern);
      if (match) return match[1];
    }
    
    return 'DataManager';
  }

  extractParameters(prompt) {
    // Extrair parâmetros do prompt
    const paramPatterns = [
      /parâmetros?\s*:\s*([^,]+)/i,
      /parameters?\s*:\s*([^,]+)/i
    ];
    
    for (const pattern of paramPatterns) {
      const match = prompt.match(pattern);
      if (match) return match[1];
    }
    
    return 'data';
  }

  generateFunctionBody(prompt, language) {
    // Gerar corpo da função baseado no prompt
    if (prompt.toLowerCase().includes('calcular') || prompt.toLowerCase().includes('calculate')) {
      return 'return data;';
    } else if (prompt.toLowerCase().includes('processar') || prompt.toLowerCase().includes('process')) {
      return '// Processar dados\nreturn processedData;';
    } else {
      return '// Implementar lógica aqui';
    }
  }

  extractClassProperties(prompt) {
    // Extrair propriedades da classe do prompt
    const properties = [];
    
    if (prompt.toLowerCase().includes('nome')) properties.push('name');
    if (prompt.toLowerCase().includes('idade')) properties.push('age');
    if (prompt.toLowerCase().includes('email')) properties.push('email');
    if (prompt.toLowerCase().includes('data')) properties.push('data');
    
    return properties.length > 0 ? properties : ['data'];
  }

  generateClassMethods(prompt, language) {
    // Gerar métodos da classe baseado no prompt
    const methods = [];
    
    if (prompt.toLowerCase().includes('adicionar') || prompt.toLowerCase().includes('add')) {
      methods.push('add');
    }
    if (prompt.toLowerCase().includes('remover') || prompt.toLowerCase().includes('remove')) {
      methods.push('remove');
    }
    if (prompt.toLowerCase().includes('buscar') || prompt.toLowerCase().includes('search')) {
      methods.push('search');
    }
    
    return methods.length > 0 ? methods : ['process'];
  }

  generateClassBody(properties, methods, language) {
    let body = '';
    
    // Adicionar propriedades
    for (const prop of properties) {
      body += `  this.${prop} = null;\n`;
    }
    
    body += '\n';
    
    // Adicionar métodos
    for (const method of methods) {
      body += `  ${method}() {\n    // Implementar ${method}\n  }\n\n`;
    }
    
    return body.trim();
  }

  generateHTMLTemplate(prompt) {
    if (prompt.toLowerCase().includes('formulário') || prompt.toLowerCase().includes('form')) {
      return this.snippetDatabase.get('html_form').code;
    } else if (prompt.toLowerCase().includes('tabela') || prompt.toLowerCase().includes('table')) {
      return this.snippetDatabase.get('html_table').code;
    } else {
      return this.snippetDatabase.get('html_001').code;
    }
  }

  generateCSSTemplate(prompt) {
    if (prompt.toLowerCase().includes('responsivo') || prompt.toLowerCase().includes('responsive')) {
      return this.snippetDatabase.get('css_001').code;
    } else {
      return '/* Estilos CSS */\nbody {\n  font-family: Arial, sans-serif;\n}';
    }
  }

  generateGenericTemplate(prompt, language, config) {
    const template = config.templates.basic || config.templates.rule;
    return template.replace('${content}', '// Conteúdo aqui');
  }

  matchesSnippet(prompt, snippet) {
    const promptWords = this.tokenizer.tokenize(prompt.toLowerCase());
    const snippetWords = this.tokenizer.tokenize(snippet.name.toLowerCase());
    
    return promptWords.some(word => snippetWords.includes(word));
  }

  fillSnippetTemplate(snippet, prompt) {
    let code = snippet.code;
    
    // Substituir placeholders
    const placeholders = code.match(/\$\{([^}]+)\}/g) || [];
    
    for (const placeholder of placeholders) {
      const key = placeholder.slice(2, -1);
      const value = this.extractValueFromPrompt(prompt, key);
      code = code.replace(placeholder, value);
    }
    
    return code;
  }

  extractValueFromPrompt(prompt, key) {
    // Extrair valor do prompt baseado na chave
    const patterns = {
      name: /(\w+)/,
      url: /(https?:\/\/[^\s]+)/,
      type: /(text|email|password|number)/,
      label: /(label|nome|email)/,
      buttonText: /(enviar|submit|salvar|save)/
    };
    
    const pattern = patterns[key];
    if (pattern) {
      const match = prompt.match(pattern);
      return match ? match[1] : key;
    }
    
    return key;
  }

  generateGenericSnippet(prompt, language) {
    const config = this.languageConfigs.get(language);
    if (!config) return '// Código aqui';
    
    return `// ${prompt}\n// Implementar funcionalidade aqui`;
  }

  adaptVariableNames(code, prompt) {
    // Adaptar nomes de variáveis baseado no prompt
    const promptWords = this.extractKeywords(prompt);
    
    if (promptWords.length > 0) {
      const newName = promptWords[0];
      code = code.replace(/function\s+\w+/, `function ${newName}`);
      code = code.replace(/class\s+\w+/, `class ${newName}`);
    }
    
    return code;
  }

  adaptFunctionality(code, prompt, analysis) {
    // Adaptar funcionalidade baseado no prompt
    if (prompt.toLowerCase().includes('async') || prompt.toLowerCase().includes('assíncrono')) {
      code = code.replace(/function\s+(\w+)/, 'async function $1');
    }
    
    return code;
  }

  calculateComplexity(code) {
    const lines = code.split('\n').length;
    const functions = (code.match(/function/g) || []).length;
    const classes = (code.match(/class/g) || []).length;
    const loops = (code.match(/for|while/g) || []).length;
    
    let complexity = 1;
    if (lines > 50) complexity += 1;
    if (functions > 3) complexity += 1;
    if (classes > 1) complexity += 1;
    if (loops > 2) complexity += 1;
    
    return complexity;
  }

  assessQuality(code, language) {
    const quality = {
      readability: this.assessReadability(code),
      maintainability: this.assessMaintainability(code),
      performance: this.assessPerformance(code, language),
      security: this.assessSecurity(code, language)
    };
    
    quality.overall = Object.values(quality).reduce((a, b) => a + b, 0) / 4;
    return quality;
  }

  assessReadability(code) {
    const lines = code.split('\n');
    const avgLineLength = lines.reduce((sum, line) => sum + line.length, 0) / lines.length;
    const hasComments = code.includes('//') || code.includes('/*');
    const hasSpacing = code.includes('\n\n');
    
    let score = 0.5;
    if (avgLineLength < 80) score += 0.2;
    if (hasComments) score += 0.2;
    if (hasSpacing) score += 0.1;
    
    return Math.min(score, 1.0);
  }

  assessMaintainability(code) {
    const functions = (code.match(/function/g) || []).length;
    const classes = (code.match(/class/g) || []).length;
    const lines = code.split('\n').length;
    
    let score = 0.5;
    if (functions <= 5) score += 0.2;
    if (classes <= 2) score += 0.2;
    if (lines <= 100) score += 0.1;
    
    return Math.min(score, 1.0);
  }

  assessPerformance(code, language) {
    // Análise básica de performance
    const hasLoops = /for|while/.test(code);
    const hasRecursion = /function.*function/.test(code);
    
    let score = 0.8;
    if (hasLoops) score -= 0.1;
    if (hasRecursion) score -= 0.2;
    
    return Math.max(score, 0.0);
  }

  assessSecurity(code, language) {
    // Análise básica de segurança
    const hasUserInput = /input|user|form/.test(code);
    const hasValidation = /validate|check|verify/.test(code);
    
    let score = 0.7;
    if (hasUserInput && !hasValidation) score -= 0.3;
    if (hasValidation) score += 0.2;
    
    return Math.max(score, 0.0);
  }

  checkSyntax(code, language) {
    const issues = [];
    
    // Verificações básicas de sintaxe
    const unclosedBraces = (code.match(/\{/g) || []).length - (code.match(/\}/g) || []).length;
    const unclosedParens = (code.match(/\(/g) || []).length - (code.match(/\)/g) || []).length;
    
    if (unclosedBraces !== 0) {
      issues.push({
        type: 'syntax',
        severity: 'error',
        message: 'Chaves não balanceadas',
        line: -1
      });
    }
    
    if (unclosedParens !== 0) {
      issues.push({
        type: 'syntax',
        severity: 'error',
        message: 'Parênteses não balanceados',
        line: -1
      });
    }
    
    return issues;
  }

  checkBestPractices(code, language) {
    const issues = [];
    
    // Verificar variáveis não utilizadas
    const varPattern = /var\s+(\w+)/g;
    let match;
    while ((match = varPattern.exec(code)) !== null) {
      const varName = match[1];
      if (!code.includes(varName, match.index + match[0].length)) {
        issues.push({
          type: 'practice',
          severity: 'warning',
          message: `Variável '${varName}' pode não estar sendo utilizada`,
          line: -1
        });
      }
    }
    
    return issues;
  }

  checkPerformance(code, language) {
    const issues = [];
    
    // Verificar loops aninhados
    const nestedLoops = (code.match(/for.*\{[\s\S]*for/g) || []).length;
    if (nestedLoops > 0) {
      issues.push({
        type: 'performance',
        severity: 'warning',
        message: 'Loops aninhados podem impactar a performance',
        line: -1
      });
    }
    
    return issues;
  }

  generateSuggestions(code, language) {
    const suggestions = [];
    
    // Sugestões baseadas na análise
    if (code.length > 500) {
      suggestions.push('Considere dividir o código em funções menores');
    }
    
    if (!code.includes('//') && !code.includes('/*')) {
      suggestions.push('Adicione comentários para melhorar a legibilidade');
    }
    
    if (language === 'javascript' && code.includes('var ')) {
      suggestions.push('Use const ou let em vez de var');
    }
    
    return suggestions;
  }

  calculateConfidence(analysis, similarCode) {
    let confidence = 0.5;
    
    if (similarCode.length > 0) {
      confidence += 0.3;
    }
    
    if (analysis.intent !== 'generic') {
      confidence += 0.2;
    }
    
    return Math.min(confidence, 1.0);
  }

  generateFallbackCode(prompt, language) {
    const config = this.languageConfigs.get(language);
    if (!config) return '// Código não pôde ser gerado';
    
    return `// ${prompt}\n// Implementação básica\nfunction process() {\n  // Adicione sua lógica aqui\n}`;
  }

  recordGeneration(result) {
    this.generationHistory.push({
      prompt: result.prompt,
      language: result.language,
      timestamp: new Date().toISOString()
    });
    
    // Manter apenas as últimas 100 gerações
    if (this.generationHistory.length > 100) {
      this.generationHistory = this.generationHistory.slice(-100);
    }
  }

  getStats() {
    return {
      supportedLanguages: this.languageConfigs.size,
      codeDatabase: this.codeDatabase.size,
      snippetDatabase: this.snippetDatabase.size,
      patternDatabase: this.patternDatabase.size,
      generationHistory: this.generationHistory.length,
      isInitialized: this.isInitialized
    };
  }
}

module.exports = LocalCodeEngine; 