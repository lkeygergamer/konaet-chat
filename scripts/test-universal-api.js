/**
 * Teste Completo da API Universal Local
 * 
 * Este script testa todos os endpoints da API única local
 */

const axios = require('axios');

const API_BASE_URL = 'http://localhost:3000';

class UniversalAPITester {
  constructor() {
    this.results = {
      total: 0,
      passed: 0,
      failed: 0,
      details: []
    };
  }

  async testEndpoint(name, method, endpoint, data = null, expectedStatus = 200) {
    try {
      console.log(`🧪 Testando: ${name}`);
      
      const startTime = Date.now();
      let response;
      
      if (method === 'GET') {
        response = await axios.get(`${API_BASE_URL}${endpoint}`);
      } else if (method === 'POST') {
        response = await axios.post(`${API_BASE_URL}${endpoint}`, data);
      }
      
      const processingTime = Date.now() - startTime;
      
      if (response.status === expectedStatus) {
        console.log(`✅ ${name}: PASSED (${processingTime}ms)`);
        this.results.passed++;
        this.results.details.push({
          name,
          status: 'PASSED',
          processingTime,
          response: response.data
        });
      } else {
        console.log(`❌ ${name}: FAILED - Status ${response.status}, expected ${expectedStatus}`);
        this.results.failed++;
        this.results.details.push({
          name,
          status: 'FAILED',
          expectedStatus,
          actualStatus: response.status,
          response: response.data
        });
      }
      
    } catch (error) {
      console.log(`❌ ${name}: FAILED - ${error.message}`);
      this.results.failed++;
      this.results.details.push({
        name,
        status: 'FAILED',
        error: error.message
      });
    }
    
    this.results.total++;
  }

  async runAllTests() {
    console.log('🚀 Iniciando testes da API Universal Local');
    console.log('=' .repeat(60));
    
    // Teste de Health Check
    await this.testEndpoint(
      'Health Check',
      'GET',
      '/api/health'
    );
    
    // Testes de Tradução
    await this.testEndpoint(
      'Tradução EN -> PT',
      'POST',
      '/api/translate',
      {
        text: 'Hello world',
        sourceLang: 'en',
        targetLang: 'pt'
      }
    );
    
    await this.testEndpoint(
      'Tradução PT -> EN',
      'POST',
      '/api/translate',
      {
        text: 'Olá mundo',
        sourceLang: 'pt',
        targetLang: 'en'
      }
    );
    
    await this.testEndpoint(
      'Detecção de Idioma',
      'POST',
      '/api/translate',
      {
        text: 'Bonjour le monde',
        targetLang: 'pt'
      }
    );
    
    // Testes de Voz (simulados)
    await this.testEndpoint(
      'Síntese de Voz',
      'POST',
      '/api/text-to-speech',
      {
        text: 'Olá, como você está?',
        language: 'pt'
      }
    );
    
    // Testes de NLP
    await this.testEndpoint(
      'Análise NLP Completa',
      'POST',
      '/api/nlp',
      {
        text: 'Estou muito feliz hoje!',
        language: 'pt',
        analysis: 'all'
      }
    );
    
    await this.testEndpoint(
      'Análise de Sentimento',
      'POST',
      '/api/nlp',
      {
        text: 'Este produto é incrível!',
        language: 'pt',
        analysis: 'sentiment'
      }
    );
    
    await this.testEndpoint(
      'Extração de Entidades',
      'POST',
      '/api/nlp',
      {
        text: 'João Silva trabalha na Microsoft em São Paulo.',
        language: 'pt',
        analysis: 'entities'
      }
    );
    
    // Testes de Conhecimento
    await this.testEndpoint(
      'Busca de Conhecimento',
      'POST',
      '/api/knowledge/search',
      {
        query: 'inteligência artificial',
        limit: 5
      }
    );
    
    await this.testEndpoint(
      'Busca por Fonte Específica',
      'POST',
      '/api/knowledge/search',
      {
        query: 'machine learning',
        sources: ['wikipedia', 'arxiv'],
        limit: 3
      }
    );
    
    // Testes de Cálculo
    await this.testEndpoint(
      'Cálculo Básico',
      'POST',
      '/api/calc',
      {
        expression: '2 + 2 * 3'
      }
    );
    
    await this.testEndpoint(
      'Cálculo com Variáveis',
      'POST',
      '/api/calc',
      {
        expression: 'x^2 + y^2',
        variables: { x: 3, y: 4 }
      }
    );
    
    await this.testEndpoint(
      'Derivada',
      'POST',
      '/api/calc',
      {
        expression: 'x^2 + 3*x + 1',
        variable: 'x'
      }
    );
    
    await this.testEndpoint(
      'Integral',
      'POST',
      '/api/calc',
      {
        expression: 'x^2',
        variable: 'x',
        lowerBound: 0,
        upperBound: 1
      }
    );
    
    await this.testEndpoint(
      'Operação Matricial',
      'POST',
      '/api/calc',
      {
        operation: 'multiply',
        matrix1: [[1, 2], [3, 4]],
        matrix2: [[5, 6], [7, 8]]
      }
    );
    
    await this.testEndpoint(
      'Estatísticas',
      'POST',
      '/api/calc',
      {
        data: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        operation: 'all'
      }
    );
    
    // Testes de Imagem (simulados)
    await this.testEndpoint(
      'Classificação de Imagem',
      'POST',
      '/api/image/classify',
      {
        imageBase64: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
        model: 'default'
      }
    );
    
    await this.testEndpoint(
      'Detecção de Objetos',
      'POST',
      '/api/image/classify',
      {
        imageBase64: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
        model: 'yolo'
      }
    );
    
    // Testes de Endpoints Informativos
    await this.testEndpoint(
      'Idiomas Suportados - Tradução',
      'GET',
      '/api/translate/languages'
    );
    
    await this.testEndpoint(
      'Vozes Disponíveis',
      'GET',
      '/api/speech/voices'
    );
    
    await this.testEndpoint(
      'Fontes de Conhecimento',
      'GET',
      '/api/knowledge/sources'
    );
    
    await this.testEndpoint(
      'Operações Matemáticas Suportadas',
      'GET',
      '/api/calc/operations'
    );
    
    await this.testEndpoint(
      'Idiomas Suportados - OCR',
      'GET',
      '/api/image/languages'
    );
    
    await this.testEndpoint(
      'Modelos de Imagem Disponíveis',
      'GET',
      '/api/image/models'
    );
    
    // Testes de Estatísticas
    await this.testEndpoint(
      'Estatísticas de Tradução',
      'GET',
      '/api/translate/stats'
    );
    
    await this.testEndpoint(
      'Estatísticas de Voz',
      'GET',
      '/api/speech/stats'
    );
    
    await this.testEndpoint(
      'Estatísticas de NLP',
      'GET',
      '/api/nlp/stats'
    );
    
    await this.testEndpoint(
      'Estatísticas de Conhecimento',
      'GET',
      '/api/knowledge/stats'
    );
    
    this.printResults();
  }

  printResults() {
    console.log('\n' + '=' .repeat(60));
    console.log('📊 RESULTADOS DOS TESTES');
    console.log('=' .repeat(60));
    
    console.log(`Total de testes: ${this.results.total}`);
    console.log(`✅ Passou: ${this.results.passed}`);
    console.log(`❌ Falhou: ${this.results.failed}`);
    console.log(`📈 Taxa de sucesso: ${((this.results.passed / this.results.total) * 100).toFixed(1)}%`);
    
    if (this.results.failed > 0) {
      console.log('\n❌ TESTES QUE FALHARAM:');
      this.results.details
        .filter(test => test.status === 'FAILED')
        .forEach(test => {
          console.log(`  - ${test.name}: ${test.error || `Status ${test.actualStatus} (esperado ${test.expectedStatus})`}`);
        });
    }
    
    console.log('\n✅ TESTES QUE PASSARAM:');
    this.results.details
      .filter(test => test.status === 'PASSED')
      .forEach(test => {
        console.log(`  - ${test.name} (${test.processingTime}ms)`);
      });
    
    console.log('\n🎉 Resumo:');
    if (this.results.failed === 0) {
      console.log('🎊 TODOS OS TESTES PASSARAM! Sua API Universal está funcionando perfeitamente!');
    } else {
      console.log(`⚠️  ${this.results.failed} teste(s) falharam. Verifique os detalhes acima.`);
    }
    
    console.log('\n🚀 Próximos passos:');
    console.log('1. Configure suas APIs reais (opcional)');
    console.log('2. Implemente modelos de classificação de imagem');
    console.log('3. Expanda a base de conhecimento');
    console.log('4. Otimize performance dos modelos locais');
    console.log('5. Deploy em produção!');
  }
}

// Executar testes se chamado diretamente
if (require.main === module) {
  const tester = new UniversalAPITester();
  tester.runAllTests().catch(console.error);
}

module.exports = UniversalAPITester; 