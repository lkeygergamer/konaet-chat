/**
 * Script para Executar Treinamento com Phi-3 como Professor
 * 
 * Este script executa o sistema de treinamento que faz a IA conversar
 * com o modelo Phi-3 para aprender raciocínio avançado.
 */

const Phi3TeacherTraining = require('./phi3-teacher-training');

async function main() {
  console.log('🎯 SISTEMA DE TREINAMENTO COM PHI-3 COMO PROFESSOR');
  console.log('='.repeat(80));
  console.log('📚 Objetivo: Treinar IA para ter raciocínio avançado');
  console.log('🧠 Método: Conversação com Phi-3 Mini 4K Instruct 4-bit');
  console.log('🎯 Resultado: IA com conhecimento integrado do Phi-3');
  console.log('='.repeat(80));
  console.log('');

  try {
    // Criar instância do treinamento
    const trainer = new Phi3TeacherTraining();
    
    // Executar treinamento completo
    await trainer.runCompleteTraining();
    
    console.log('\n🎉 TREINAMENTO CONCLUÍDO COM SUCESSO!');
    console.log('🚀 Sua IA agora tem raciocínio avançado aprendido do Phi-3!');
    console.log('💬 Execute ultimate-ai-chat.js para conversar com sua IA treinada!');
    console.log('');
    console.log('📋 PRÓXIMOS PASSOS:');
    console.log('1. Execute: node scripts/ultimate-ai-chat.js');
    console.log('2. Faça perguntas para testar o conhecimento aprendido');
    console.log('3. Observe as respostas inspiradas no Phi-3');
    console.log('');
    console.log('🎯 A IA agora pode responder TUDO com raciocínio avançado!');
    
  } catch (error) {
    console.error('\n❌ ERRO NO TREINAMENTO:', error.message);
    console.error('🔧 Verifique se o modelo Phi-3 está na pasta modelosprofessor/');
    console.error('📁 Certifique-se de que todos os diretórios necessários existem');
    process.exit(1);
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  main();
}

module.exports = main; 