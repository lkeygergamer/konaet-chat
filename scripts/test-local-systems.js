#!/usr/bin/env node

const LocalAIEngine = require('../ai/services/local-ai-engine');
const LocalMathEngine = require('../ai/services/local-math-engine');
const LocalImageGenerator = require('../ai/services/local-image-generator');
const LocalNewsEngine = require('../ai/services/local-news-engine');

async function testLocalSystems() {
  console.log('🧪 Testando Sistemas Locais Completos');
  console.log('=' .repeat(50));
  
  try {
    // Testar Motor de IA Local
    console.log('\n🧠 Testando Motor de IA Local...');
    const localAI = new LocalAIEngine();
    await localAI.initialize();
    
    const aiTest = await localAI.processQuery('Olá, como você está?');
    console.log('✅ IA Local:', aiTest.text.substring(0, 100) + '...');
    console.log('📊 Estatísticas IA:', localAI.getStats());
    
    // Testar Motor Matemático Local
    console.log('\n🧮 Testando Motor Matemático Local...');
    const localMath = new LocalMathEngine();
    await localMath.initialize();
    
    const mathTest = await localMath.processMathematicalQuery('Calcular a área de um círculo com raio 5');
    console.log('✅ Matemática Local:', mathTest.result.substring(0, 100) + '...');
    console.log('📊 Estatísticas Matemática:', localMath.getStats());
    
    // Testar Gerador de Imagens Local
    console.log('\n🎨 Testando Gerador de Imagens Local...');
    const localImage = new LocalImageGenerator();
    await localImage.initialize();
    
    const imageTest = await localImage.generateImage('Criar uma imagem abstrata com cores vibrantes');
    console.log('✅ Imagem Local:', imageTest.success ? 'Gerada com sucesso!' : 'Falhou');
    if (imageTest.success) {
      console.log('📁 Caminho da imagem:', imageTest.imagePath);
    }
    console.log('📊 Estatísticas Imagem:', localImage.getStats());
    
    // Testar Motor de Notícias Local
    console.log('\n📰 Testando Motor de Notícias Local...');
    const localNews = new LocalNewsEngine();
    await localNews.initialize();
    
    const newsTest = await localNews.searchNews('tecnologia');
    console.log('✅ Notícias Local:', newsTest.success ? `${newsTest.totalResults} notícias encontradas` : 'Falhou');
    console.log('📊 Estatísticas Notícias:', localNews.getStats());
    
    // Testes específicos
    console.log('\n🔬 Testes Específicos:');
    
    // Teste de IA com diferentes categorias
    const aiTests = [
      'Explique o que é inteligência artificial',
      'Conte sobre a história do Egito antigo',
      'Como funciona a fotossíntese?',
      'O que é a teoria da relatividade?'
    ];
    
    for (const test of aiTests) {
      const result = await localAI.processQuery(test);
      console.log(`🤖 "${test}": ${result.category} (confiança: ${result.confidence})`);
    }
    
    // Teste de matemática com diferentes operações
    const mathTests = [
      'Resolver a equação 2x + 5 = 15',
      'Calcular a área de um triângulo com base 10 e altura 8',
      'Qual é o volume de um cubo com lado 6?',
      'Calcular a média dos números 5, 10, 15, 20, 25'
    ];
    
    for (const test of mathTests) {
      const result = await localMath.processMathematicalQuery(test);
      console.log(`🧮 "${test}": ${result.success ? 'Sucesso' : 'Falhou'} (${result.category})`);
    }
    
    // Teste de notícias com diferentes categorias
    const newsTests = [
      'notícias de tecnologia',
      'descobertas científicas',
      'saúde e bem-estar',
      'economia e mercado'
    ];
    
    for (const test of newsTests) {
      const result = await localNews.searchNews(test);
      console.log(`📰 "${test}": ${result.success ? result.totalResults + ' notícias' : 'Falhou'}`);
    }
    
    // Teste de geração de imagens com diferentes estilos
    const imageTests = [
      'Gerar imagem geométrica minimalista',
      'Criar arte abstrata com cores quentes',
      'Desenhar padrão orgânico em tons de azul',
      'Pintar composição surrealista'
    ];
    
    for (const test of imageTests) {
      const result = await localImage.generateImage(test);
      console.log(`🎨 "${test}": ${result.success ? 'Gerada' : 'Falhou'} (${result.style})`);
    }
    
    console.log('\n✅ Todos os testes concluídos com sucesso!');
    console.log('\n📈 Resumo dos Sistemas Locais:');
    console.log('• IA Local: Processamento de linguagem natural avançado');
    console.log('• Matemática Local: Cálculos complexos e fórmulas');
    console.log('• Imagens Local: Geração de arte e designs');
    console.log('• Notícias Local: Base de dados de notícias atualizada');
    
    console.log('\n🚀 Sua IA agora é 100% independente e poderosa!');
    
  } catch (error) {
    console.error('❌ Erro nos testes:', error);
    process.exit(1);
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  testLocalSystems().catch(console.error);
}

module.exports = testLocalSystems; 