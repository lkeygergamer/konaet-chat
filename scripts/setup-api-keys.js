/**
 * Script Interativo para Configuração de APIs
 * 
 * Este script ajuda a configurar todas as APIs necessárias para o SNI Universal
 */

const fs = require('fs').promises;
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

async function setupAPIKeys() {
  console.log('🔑 Configuração de APIs para SNI Universal');
  console.log('='.repeat(50));
  console.log('');
  
  const envVars = {};
  
  try {
    // APIs de Tradução
    console.log('🗣️  APIs de Tradução');
    console.log('-' .repeat(30));
    
    console.log('\n1. Google Translate API');
    console.log('   URL: https://console.cloud.google.com/');
    console.log('   Custo: $20 por 1M caracteres');
    console.log('   Limite gratuito: 500K caracteres/dia');
    
    const useGoogleTranslate = await question('\nUsar Google Translate API? (s/n): ');
    if (useGoogleTranslate.toLowerCase() === 's') {
      envVars.GOOGLE_TRANSLATE_API_KEY = await question('Digite sua Google Translate API Key: ');
    }
    
    console.log('\n2. Microsoft Translator API');
    console.log('   URL: https://azure.microsoft.com/services/cognitive-services/translator/');
    console.log('   Custo: $10 por 1M caracteres');
    console.log('   Limite gratuito: 2M caracteres/mês');
    
    const useMicrosoftTranslate = await question('\nUsar Microsoft Translator API? (s/n): ');
    if (useMicrosoftTranslate.toLowerCase() === 's') {
      envVars.MICROSOFT_TRANSLATE_API_KEY = await question('Digite sua Microsoft Translator API Key: ');
    }
    
    console.log('\n3. DeepL API');
    console.log('   URL: https://www.deepl.com/pro-api');
    console.log('   Custo: €5.49 por 1M caracteres');
    console.log('   Limite gratuito: 500K caracteres/mês');
    
    const useDeepL = await question('\nUsar DeepL API? (s/n): ');
    if (useDeepL.toLowerCase() === 's') {
      envVars.DEEPL_API_KEY = await question('Digite sua DeepL API Key: ');
    }
    
    console.log('\n4. Yandex Translate API');
    console.log('   URL: https://translate.yandex.com/developers');
    console.log('   Custo: $15 por 1M caracteres');
    console.log('   Limite gratuito: 10K caracteres/dia');
    
    const useYandex = await question('\nUsar Yandex Translate API? (s/n): ');
    if (useYandex.toLowerCase() === 's') {
      envVars.YANDEX_TRANSLATE_API_KEY = await question('Digite sua Yandex Translate API Key: ');
    }
    
    // APIs de Voz
    console.log('\n🎤 APIs de Voz');
    console.log('-' .repeat(30));
    
    console.log('\n1. Google Speech API');
    console.log('   URL: https://cloud.google.com/speech');
    console.log('   Custo: $0.006 por 15 segundos');
    console.log('   Limite gratuito: 60 minutos/mês');
    
    const useGoogleSpeech = await question('\nUsar Google Speech API? (s/n): ');
    if (useGoogleSpeech.toLowerCase() === 's') {
      envVars.GOOGLE_SPEECH_API_KEY = await question('Digite sua Google Speech API Key: ');
    }
    
    console.log('\n2. Microsoft Speech API');
    console.log('   URL: https://azure.microsoft.com/services/cognitive-services/speech-services/');
    console.log('   Custo: $16 por hora de áudio');
    console.log('   Limite gratuito: 5 horas/mês');
    
    const useMicrosoftSpeech = await question('\nUsar Microsoft Speech API? (s/n): ');
    if (useMicrosoftSpeech.toLowerCase() === 's') {
      envVars.MICROSOFT_SPEECH_API_KEY = await question('Digite sua Microsoft Speech API Key: ');
    }
    
    console.log('\n3. OpenAI API (Whisper + GPT)');
    console.log('   URL: https://platform.openai.com/');
    console.log('   Custo: $0.006 por minuto (Whisper) + $0.002 por 1K tokens (GPT)');
    console.log('   Limite gratuito: Sem limite gratuito');
    
    const useOpenAI = await question('\nUsar OpenAI API? (s/n): ');
    if (useOpenAI.toLowerCase() === 's') {
      envVars.OPENAI_API_KEY = await question('Digite sua OpenAI API Key: ');
    }
    
    // AWS (para Polly e outros serviços)
    console.log('\n☁️  AWS Services');
    console.log('-' .repeat(30));
    
    console.log('\nAmazon Polly (TTS)');
    console.log('   URL: https://aws.amazon.com/polly/');
    console.log('   Custo: $4 por 1M caracteres');
    console.log('   Limite gratuito: 5M caracteres/mês');
    
    const useAWS = await question('\nUsar AWS Services? (s/n): ');
    if (useAWS.toLowerCase() === 's') {
      envVars.AWS_ACCESS_KEY_ID = await question('Digite sua AWS Access Key ID: ');
      envVars.AWS_SECRET_ACCESS_KEY = await question('Digite sua AWS Secret Access Key: ');
      envVars.AWS_REGION = await question('Digite sua AWS Region (ex: us-east-1): ') || 'us-east-1';
    }
    
    // Configurações do Sistema
    console.log('\n⚙️  Configurações do Sistema');
    console.log('-' .repeat(30));
    
    envVars.NODE_ENV = await question('Ambiente (development/production): ') || 'development';
    envVars.PORT = await question('Porta do servidor: ') || '3000';
    
    const useMongoDB = await question('\nUsar MongoDB? (s/n): ');
    if (useMongoDB.toLowerCase() === 's') {
      envVars.MONGODB_URI = await question('Digite sua MongoDB URI: ');
    }
    
    envVars.JWT_SECRET = await question('Digite sua JWT Secret Key: ') || 'your-super-secret-jwt-key-change-this-in-production';
    
    // Modo Local
    console.log('\n🏠 Modo Local');
    console.log('-' .repeat(30));
    
    console.log('\nO SNI Universal também suporta processamento local sem APIs externas.');
    console.log('Isso é útil para desenvolvimento ou quando você quer independência total.');
    
    const useLocalMode = await question('\nAtivar modo local como fallback? (s/n): ');
    if (useLocalMode.toLowerCase() === 's') {
      envVars.USE_LOCAL_MODE = 'true';
      console.log('✅ Modo local ativado como fallback');
    }
    
    // Gerar arquivo .env
    console.log('\n📝 Gerando arquivo .env...');
    
    let envContent = '# SNI Universal - Configuração de APIs\n';
    envContent += '# Gerado automaticamente pelo script de configuração\n\n';
    
    // APIs de Tradução
    envContent += '# APIs de Tradução\n';
    if (envVars.GOOGLE_TRANSLATE_API_KEY) {
      envContent += `GOOGLE_TRANSLATE_API_KEY=${envVars.GOOGLE_TRANSLATE_API_KEY}\n`;
    }
    if (envVars.MICROSOFT_TRANSLATE_API_KEY) {
      envContent += `MICROSOFT_TRANSLATE_API_KEY=${envVars.MICROSOFT_TRANSLATE_API_KEY}\n`;
    }
    if (envVars.DEEPL_API_KEY) {
      envContent += `DEEPL_API_KEY=${envVars.DEEPL_API_KEY}\n`;
    }
    if (envVars.YANDEX_TRANSLATE_API_KEY) {
      envContent += `YANDEX_TRANSLATE_API_KEY=${envVars.YANDEX_TRANSLATE_API_KEY}\n`;
    }
    
    envContent += '\n# APIs de Voz\n';
    if (envVars.GOOGLE_SPEECH_API_KEY) {
      envContent += `GOOGLE_SPEECH_API_KEY=${envVars.GOOGLE_SPEECH_API_KEY}\n`;
    }
    if (envVars.MICROSOFT_SPEECH_API_KEY) {
      envContent += `MICROSOFT_SPEECH_API_KEY=${envVars.MICROSOFT_SPEECH_API_KEY}\n`;
    }
    if (envVars.OPENAI_API_KEY) {
      envContent += `OPENAI_API_KEY=${envVars.OPENAI_API_KEY}\n`;
    }
    
    envContent += '\n# AWS Services\n';
    if (envVars.AWS_ACCESS_KEY_ID) {
      envContent += `AWS_ACCESS_KEY_ID=${envVars.AWS_ACCESS_KEY_ID}\n`;
      envContent += `AWS_SECRET_ACCESS_KEY=${envVars.AWS_SECRET_ACCESS_KEY}\n`;
      envContent += `AWS_REGION=${envVars.AWS_REGION}\n`;
    }
    
    envContent += '\n# Configurações do Sistema\n';
    envContent += `NODE_ENV=${envVars.NODE_ENV}\n`;
    envContent += `PORT=${envVars.PORT}\n`;
    if (envVars.MONGODB_URI) {
      envContent += `MONGODB_URI=${envVars.MONGODB_URI}\n`;
    }
    envContent += `JWT_SECRET=${envVars.JWT_SECRET}\n`;
    
    if (envVars.USE_LOCAL_MODE) {
      envContent += '\n# Modo Local\n';
      envContent += `USE_LOCAL_MODE=${envVars.USE_LOCAL_MODE}\n`;
    }
    
    // Salvar arquivo .env
    await fs.writeFile('.env', envContent);
    
    console.log('✅ Arquivo .env criado com sucesso!');
    
    // Resumo da configuração
    console.log('\n📊 Resumo da Configuração');
    console.log('=' .repeat(50));
    
    const apisConfigured = Object.keys(envVars).filter(key => 
      key.includes('API_KEY') || key.includes('ACCESS_KEY')
    ).length;
    
    console.log(`🔑 APIs configuradas: ${apisConfigured}`);
    console.log(`🌐 Tradução: ${envVars.GOOGLE_TRANSLATE_API_KEY ? 'Google' : ''} ${envVars.MICROSOFT_TRANSLATE_API_KEY ? 'Microsoft' : ''} ${envVars.DEEPL_API_KEY ? 'DeepL' : ''} ${envVars.YANDEX_TRANSLATE_API_KEY ? 'Yandex' : ''}`);
    console.log(`🎤 Voz: ${envVars.GOOGLE_SPEECH_API_KEY ? 'Google' : ''} ${envVars.MICROSOFT_SPEECH_API_KEY ? 'Microsoft' : ''} ${envVars.OPENAI_API_KEY ? 'OpenAI' : ''}`);
    console.log(`☁️ AWS: ${envVars.AWS_ACCESS_KEY_ID ? 'Sim' : 'Não'}`);
    console.log(`🏠 Modo Local: ${envVars.USE_LOCAL_MODE ? 'Ativado' : 'Desativado'}`);
    
    // Próximos passos
    console.log('\n🎯 Próximos Passos');
    console.log('=' .repeat(50));
    console.log('1. Teste a configuração: npm run test:universal');
    console.log('2. Inicie o servidor: npm start');
    console.log('3. Monitore os custos nas primeiras semanas');
    console.log('4. Configure alertas para limites de uso');
    console.log('5. Consulte API_KEYS_SETUP.md para mais detalhes');
    
    // Estimativa de custos
    console.log('\n💰 Estimativa de Custos Mensais');
    console.log('=' .repeat(50));
    console.log('Cenário Básico (1,000 usuários): $350-800/mês');
    console.log('Cenário Avançado (10,000 usuários): $3,500-8,000/mês');
    console.log('💡 Dica: Use cache agressivamente para reduzir custos');
    
    console.log('\n🎉 Configuração concluída! Seu SNI Universal está pronto!');
    
  } catch (error) {
    console.error('❌ Erro durante a configuração:', error);
  } finally {
    rl.close();
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  setupAPIKeys();
}

module.exports = setupAPIKeys; 