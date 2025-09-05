/**
 * Script para Executar Extração Real do Conhecimento do Phi-3
 * 
 * Este script REALMENTE executa o modelo Phi-3 GGUF e extrai todo o conhecimento
 */

const RealPhi3Extractor = require('./real-phi3-extractor');

async function main() {
  console.log('🎯 EXTRAÇÃO REAL DO CONHECIMENTO DO PHI-3');
  console.log('='.repeat(60));
  console.log('📚 Objetivo: Extrair TODO o conhecimento real do Phi-3');
  console.log('🧠 Método: Execução real do modelo GGUF');
  console.log('💾 Resultado: Conhecimento salvo para uso no ultimate-ai-chat.js');
  console.log('='.repeat(60));
  console.log('');
  
  try {
    const extractor = new RealPhi3Extractor();
    
    console.log('🚀 Iniciando extração real...');
    console.log('⏳ Isso pode levar alguns minutos...');
    console.log('');
    
    await extractor.runCompleteExtraction();
    
    console.log('');
    console.log('🎉 EXTRAÇÃO REAL CONCLUÍDA COM SUCESSO!');
    console.log('='.repeat(60));
    console.log('✅ Conhecimento real do Phi-3 extraído e salvo');
    console.log('🔗 Integrado com ultimate-ai-chat.js');
    console.log('💬 Execute: node scripts/ultimate-ai-chat.js para usar');
    console.log('='.repeat(60));
    
  } catch (error) {
    console.error('❌ Erro na extração real:', error);
    console.log('');
    console.log('🔧 SOLUÇÕES POSSÍVEIS:');
    console.log('1. Verifique se o modelo Phi-3 existe em modelosprofessor/');
    console.log('2. Instale llama.cpp ou ollama');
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