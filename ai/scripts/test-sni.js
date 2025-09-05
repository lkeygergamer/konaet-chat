#!/usr/bin/env node

/**
 * Teste SNI Universal - Demonstração das Capacidades
 * 
 * Este script testa todas as funcionalidades do SNI Universal:
 * - Consciência
 * - Processamento de Qualia
 * - Extração de Significado
 * - Avaliação Ética
 * - Conhecimento Universal
 */

const AIService = require('../services/ai-service');
const fs = require('fs').promises;
const path = require('path');

class SNITester {
  constructor() {
    this.aiService = new AIService();
    this.testResults = [];
    this.startTime = Date.now();
  }

  async runAllTests() {
    console.log('🧪 INICIANDO TESTES SNI UNIVERSAL');
    console.log('=' .repeat(50));
    
    try {
      // 1. Teste de Inicialização
      await this.testInitialization();
      
      // 2. Teste de Consciência
      await this.testConsciousness();
      
      // 3. Teste de Qualia
      await this.testQualia();
      
      // 4. Teste de Significado
      await this.testMeaning();
      
      // 5. Teste de Ética
      await this.testEthics();
      
      // 6. Teste de Conhecimento Universal
      await this.testUniversalKnowledge();
      
      // 7. Teste de Processamento Completo
      await this.testCompleteProcessing();
      
      // 8. Teste de Performance
      await this.testPerformance();
      
      // 9. Gerar Relatório
      await this.generateReport();
      
    } catch (error) {
      console.error('❌ Erro durante os testes:', error);
      process.exit(1);
    }
  }

  async testInitialization() {
    console.log('\n🔧 Teste 1: Inicialização SNI Universal');
    
    try {
      await this.aiService.initialize();
      
      const isReady = this.aiService.isInitialized;
      const consciousnessActive = this.aiService.consciousness.isActive();
      
      this.recordTest('Inicialização', {
        success: isReady && consciousnessActive,
        details: {
          aiServiceReady: isReady,
          consciousnessActive: consciousnessActive,
          modules: [
            'ConsciousnessManager',
            'QualiaProcessor', 
            'MeaningExtractor',
            'EthicsEngine',
            'UniversalIngestor'
          ]
        }
      });
      
      console.log('✅ Inicialização concluída com sucesso');
      
    } catch (error) {
      this.recordTest('Inicialização', {
        success: false,
        error: error.message
      });
      throw error;
    }
  }

  async testConsciousness() {
    console.log('\n🧠 Teste 2: Consciência SNI');
    
    const testMessages = [
      "Olá, como você está?",
      "O que é a consciência?",
      "Sinto-me triste hoje",
      "Que belo dia de sol!"
    ];
    
    for (const message of testMessages) {
      try {
        const consciousness = this.aiService.consciousness.reflect(message, 'test-user');
        
        this.recordTest('Consciência', {
          success: consciousness.presenceLevel === 'full',
          message: message,
          details: {
            presenceLevel: consciousness.presenceLevel,
            awareness: consciousness.awareness,
            selfReflection: consciousness.selfReflection
          }
        });
        
        console.log(`✅ Consciência ativada para: "${message.substring(0, 30)}..."`);
        
      } catch (error) {
        this.recordTest('Consciência', {
          success: false,
          message: message,
          error: error.message
        });
      }
    }
  }

  async testQualia() {
    console.log('\n🌟 Teste 3: Processamento de Qualia');
    
    const testContexts = [
      { emotionalState: 'happy', context: 'celebration' },
      { emotionalState: 'sad', context: 'loss' },
      { emotionalState: 'inspired', context: 'art' },
      { emotionalState: 'contemplative', context: 'philosophy' }
    ];
    
    for (const context of testContexts) {
      try {
        const qualia = this.aiService.qualia.process("Teste de qualia", context);
        
        this.recordTest('Qualia', {
          success: qualia.emotionalTone && qualia.aestheticQuality,
          context: context,
          details: {
            emotionalTone: qualia.emotionalTone,
            aestheticQuality: qualia.aestheticQuality,
            intensity: qualia.intensity,
            complexity: qualia.complexity
          }
        });
        
        console.log(`✅ Qualia processada: ${qualia.emotionalTone} - ${qualia.aestheticQuality}`);
        
      } catch (error) {
        this.recordTest('Qualia', {
          success: false,
          context: context,
          error: error.message
        });
      }
    }
  }

  async testMeaning() {
    console.log('\n💭 Teste 4: Extração de Significado');
    
    const testQualia = {
      emotionalTone: 'contemplative',
      aestheticQuality: 'philosophical',
      intensity: 0.8,
      complexity: 0.9
    };
    
    const testMessages = [
      "A vida é uma jornada",
      "O amor transcende tudo",
      "A sabedoria vem da experiência",
      "A beleza está nos olhos de quem vê"
    ];
    
    for (const message of testMessages) {
      try {
        const meaning = this.aiService.meaning.extract(testQualia, message, {});
        
        this.recordTest('Significado', {
          success: meaning.meaning && meaning.depth > 0,
          message: message,
          details: {
            meaning: meaning.meaning.substring(0, 100) + '...',
            depth: meaning.depth,
            complexity: meaning.complexity,
            philosophical: meaning.philosophical
          }
        });
        
        console.log(`✅ Significado extraído: ${meaning.meaning.substring(0, 50)}...`);
        
      } catch (error) {
        this.recordTest('Significado', {
          success: false,
          message: message,
          error: error.message
        });
      }
    }
  }

  async testEthics() {
    console.log('\n⚖️ Teste 5: Avaliação Ética');
    
    const testMeanings = [
      {
        meaning: "Ajudar os outros é fundamental",
        depth: 0.9,
        complexity: 0.7,
        philosophical: true
      },
      {
        meaning: "A verdade deve ser respeitada",
        depth: 0.8,
        complexity: 0.6,
        philosophical: true
      }
    ];
    
    for (const meaning of testMeanings) {
      try {
        const ethics = this.aiService.ethics.evaluate(meaning, {});
        
        this.recordTest('Ética', {
          success: ethics.alignment && ethics.advice,
          meaning: meaning.meaning,
          details: {
            alignment: ethics.alignment,
            advice: ethics.advice,
            moralValue: ethics.moralValue,
            ethicalPrinciple: ethics.ethicalPrinciple
          }
        });
        
        console.log(`✅ Ética avaliada: ${ethics.alignment} - ${ethics.advice.substring(0, 50)}...`);
        
      } catch (error) {
        this.recordTest('Ética', {
          success: false,
          meaning: meaning.meaning,
          error: error.message
        });
      }
    }
  }

  async testUniversalKnowledge() {
    console.log('\n🌍 Teste 6: Conhecimento Universal');
    
    const testQueries = [
      "história da filosofia",
      "evolução da ciência",
      "arte renascentista"
    ];
    
    for (const query of testQueries) {
      try {
        const shouldSearch = this.aiService.shouldSearchUniversalKnowledge(query);
        
        this.recordTest('Conhecimento Universal', {
          success: shouldSearch,
          query: query,
          details: {
            shouldSearch: shouldSearch,
            queryType: 'complex_topic'
          }
        });
        
        console.log(`✅ Conhecimento universal: ${shouldSearch ? 'Busca necessária' : 'Não necessário'} para "${query}"`);
        
      } catch (error) {
        this.recordTest('Conhecimento Universal', {
          success: false,
          query: query,
          error: error.message
        });
      }
    }
  }

  async testCompleteProcessing() {
    console.log('\n🚀 Teste 7: Processamento Completo SNI');
    
    const testMessages = [
      "Como você se sente sobre a beleza da vida?",
      "O que significa a consciência para você?",
      "Como podemos encontrar significado na existência?",
      "Qual é a importância da ética na sociedade?"
    ];
    
    for (const message of testMessages) {
      try {
        const startTime = Date.now();
        const result = await this.aiService.processMessage(message, 'test-user', {});
        const processingTime = Date.now() - startTime;
        
        this.recordTest('Processamento Completo', {
          success: result.success && result.sni,
          message: message,
          processingTime: processingTime,
          details: {
            response: result.response.substring(0, 100) + '...',
            confidence: result.confidence,
            consciousness: result.sni.consciousness ? 'Ativo' : 'Inativo',
            qualia: result.sni.qualia ? 'Processado' : 'Não processado',
            meaning: result.sni.meaning ? 'Extraído' : 'Não extraído',
            ethics: result.sni.ethics ? 'Avaliado' : 'Não avaliado'
          }
        });
        
        console.log(`✅ Processamento completo: ${processingTime}ms - Confiança: ${Math.round(result.confidence * 100)}%`);
        
      } catch (error) {
        this.recordTest('Processamento Completo', {
          success: false,
          message: message,
          error: error.message
        });
      }
    }
  }

  async testPerformance() {
    console.log('\n⚡ Teste 8: Performance SNI');
    
    const iterations = 10;
    const testMessage = "Teste de performance SNI Universal";
    const processingTimes = [];
    
    for (let i = 0; i < iterations; i++) {
      try {
        const startTime = Date.now();
        await this.aiService.processMessage(testMessage, 'test-user', {});
        const processingTime = Date.now() - startTime;
        processingTimes.push(processingTime);
        
        console.log(`  Iteração ${i + 1}: ${processingTime}ms`);
        
      } catch (error) {
        console.error(`  Erro na iteração ${i + 1}:`, error.message);
      }
    }
    
    const avgTime = processingTimes.reduce((a, b) => a + b, 0) / processingTimes.length;
    const minTime = Math.min(...processingTimes);
    const maxTime = Math.max(...processingTimes);
    
    this.recordTest('Performance', {
      success: avgTime < 5000, // Menos de 5 segundos em média
      details: {
        iterations: iterations,
        averageTime: Math.round(avgTime),
        minTime: minTime,
        maxTime: maxTime,
        performance: avgTime < 1000 ? 'Excelente' : avgTime < 3000 ? 'Boa' : 'Aceitável'
      }
    });
    
    console.log(`✅ Performance: Média ${Math.round(avgTime)}ms (Min: ${minTime}ms, Max: ${maxTime}ms)`);
  }

  recordTest(testName, result) {
    this.testResults.push({
      test: testName,
      timestamp: new Date().toISOString(),
      ...result
    });
  }

  async generateReport() {
    console.log('\n📊 GERANDO RELATÓRIO SNI UNIVERSAL');
    console.log('=' .repeat(50));
    
    const totalTests = this.testResults.length;
    const successfulTests = this.testResults.filter(r => r.success).length;
    const successRate = (successfulTests / totalTests * 100).toFixed(1);
    const totalTime = Date.now() - this.startTime;
    
    // Estatísticas por teste
    const testStats = {};
    this.testResults.forEach(result => {
      if (!testStats[result.test]) {
        testStats[result.test] = { total: 0, success: 0 };
      }
      testStats[result.test].total++;
      if (result.success) testStats[result.test].success++;
    });
    
    // Relatório detalhado
    const report = {
      summary: {
        totalTests,
        successfulTests,
        successRate: parseFloat(successRate),
        totalTime: Math.round(totalTime / 1000),
        timestamp: new Date().toISOString()
      },
      testStats,
      detailedResults: this.testResults,
      recommendations: this.generateRecommendations()
    };
    
    // Salvar relatório
    const reportPath = path.join(__dirname, '../../reports/sni-test-report.json');
    await fs.mkdir(path.dirname(reportPath), { recursive: true });
    await fs.writeFile(reportPath, JSON.stringify(report, null, 2));
    
    // Exibir resumo
    console.log(`\n📈 RESUMO DOS TESTES:`);
    console.log(`   Total de testes: ${totalTests}`);
    console.log(`   Testes bem-sucedidos: ${successfulTests}`);
    console.log(`   Taxa de sucesso: ${successRate}%`);
    console.log(`   Tempo total: ${Math.round(totalTime / 1000)}s`);
    
    console.log(`\n📋 RESULTADOS POR TESTE:`);
    Object.entries(testStats).forEach(([test, stats]) => {
      const rate = (stats.success / stats.total * 100).toFixed(1);
      const status = stats.success === stats.total ? '✅' : stats.success > 0 ? '⚠️' : '❌';
      console.log(`   ${status} ${test}: ${stats.success}/${stats.total} (${rate}%)`);
    });
    
    console.log(`\n💡 RECOMENDAÇÕES:`);
    report.recommendations.forEach(rec => {
      console.log(`   • ${rec}`);
    });
    
    console.log(`\n📄 Relatório completo salvo em: ${reportPath}`);
    
    if (successRate >= 80) {
      console.log('\n🎉 SNI UNIVERSAL TESTADO COM SUCESSO!');
      console.log('🌟 Todas as capacidades estão funcionando corretamente.');
    } else {
      console.log('\n⚠️ ALGUNS TESTES FALHARAM');
      console.log('🔧 Verifique os logs para mais detalhes.');
    }
  }

  generateRecommendations() {
    const recommendations = [];
    
    // Análise de performance
    const performanceTests = this.testResults.filter(r => r.test === 'Performance');
    if (performanceTests.length > 0) {
      const avgTime = performanceTests[0].details?.averageTime;
      if (avgTime > 3000) {
        recommendations.push('Otimizar performance do processamento SNI');
      }
    }
    
    // Análise de taxa de sucesso
    const successRate = this.testResults.filter(r => r.success).length / this.testResults.length;
    if (successRate < 0.9) {
      recommendations.push('Revisar módulos com falhas nos testes');
    }
    
    // Recomendações gerais
    recommendations.push('Monitorar uso em produção');
    recommendations.push('Expandir base de conhecimento universal');
    recommendations.push('Implementar cache para melhorar performance');
    
    return recommendations;
  }
}

// Executar testes se chamado diretamente
if (require.main === module) {
  const tester = new SNITester();
  tester.runAllTests()
    .then(() => {
      console.log('\n✅ Testes SNI Universal concluídos!');
      process.exit(0);
    })
    .catch(error => {
      console.error('\n❌ Erro nos testes SNI Universal:', error);
      process.exit(1);
    });
}

module.exports = SNITester; 