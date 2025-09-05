/**
 * Script para Executar Extração Simplificada do Conhecimento do Phi-3
 * 
 * Este script usa Ollama para extrair conhecimento real do Phi-3
 */

const SimplePhi3Extractor = require('./simple-phi3-extractor');

async function main() {
  console.log('🎯 EXTRAÇÃO SIMPLIFICADA DO CONHECIMENTO DO PHI-3');
  console.log('='.repeat(60));
  console.log('📚 Objetivo: Extrair TODO o conhecimento real do Phi-3');
  console.log('🧠 Método: Ollama + Phi-3');
  console.log('💾 Resultado: Conhecimento salvo para uso no ultimate-ai-chat.js');
  console.log('='.repeat(60));
  console.log('');
  
  try {
    const extractor = new SimplePhi3Extractor();
    
    console.log('🚀 Iniciando extração simplificada...');
    console.log('⏳ Isso pode levar alguns minutos...');
    console.log('');
    
    await extractor.runCompleteExtraction();
    
    console.log('');
    console.log('🎉 EXTRAÇÃO SIMPLIFICADA CONCLUÍDA COM SUCESSO!');
    console.log('='.repeat(60));
    console.log('✅ Conhecimento real do Phi-3 extraído e salvo');
    console.log('🔗 Integrado com ultimate-ai-chat.js');
    console.log('💬 Execute: node scripts/ultimate-ai-chat.js para usar');
    console.log('='.repeat(60));
    
  } catch (error) {
    console.error('❌ Erro na extração simplificada:', error);
    console.log('');
    console.log('🔧 SOLUÇÕES POSSÍVEIS:');
    console.log('1. Instale Ollama: https://ollama.ai/download');
    console.log('2. Verifique se tem conexão com internet');
    console.log('3. Verifique se tem permissões de escrita');
    console.log('4. Tente executar como administrador');
    process.exit(1);
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  main();
}

module.exports = main; 