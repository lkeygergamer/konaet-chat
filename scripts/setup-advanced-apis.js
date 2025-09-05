#!/usr/bin/env node

const fs = require('fs').promises;
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

async function setupAdvancedAPIs() {
  console.log('🚀 Configurando APIs Externas Avançadas para IA Universal');
  console.log('=' .repeat(60));
  
  const envPath = path.join(process.cwd(), '.env');
  let envContent = '';
  
  try {
    envContent = await fs.readFile(envPath, 'utf8');
  } catch (error) {
    console.log('📝 Criando arquivo .env...');
  }
  
  const apiKeys = {};
  
  console.log('\n🔑 Configuração de APIs de IA Avançada:');
  console.log('-' .repeat(40));
  
  // OpenAI
  apiKeys.OPENAI_API_KEY = await question('OpenAI API Key (opcional): ') || 'your_openai_api_key_here';
  
  // Anthropic
  apiKeys.ANTHROPIC_API_KEY = await question('Anthropic Claude API Key (opcional): ') || 'your_anthropic_api_key_here';
  
  console.log('\n🌐 APIs de Conhecimento:');
  console.log('-' .repeat(40));
  
  // Wolfram Alpha
  apiKeys.WOLFRAM_APP_ID = await question('Wolfram Alpha App ID (opcional): ') || 'your_wolfram_app_id_here';
  
  // News API
  apiKeys.NEWS_API_KEY = await question('News API Key (opcional): ') || 'your_news_api_key_here';
  
  // GitHub
  apiKeys.GITHUB_TOKEN = await question('GitHub Token (opcional): ') || 'your_github_token_here';
  
  console.log('\n📊 APIs de Dados:');
  console.log('-' .repeat(40));
  
  // Alpha Vantage
  apiKeys.ALPHA_VANTAGE_KEY = await question('Alpha Vantage Key (dados financeiros, opcional): ') || 'your_alpha_vantage_key_here';
  
  // OpenWeatherMap
  apiKeys.OPENWEATHER_API_KEY = await question('OpenWeatherMap API Key (opcional): ') || 'your_openweather_key_here';
  
  console.log('\n🎨 APIs Criativas:');
  console.log('-' .repeat(40));
  
  // Replicate
  apiKeys.REPLICATE_API_TOKEN = await question('Replicate API Token (IA criativa, opcional): ') || 'your_replicate_token_here';
  
  // Hugging Face
  apiKeys.HUGGINGFACE_API_KEY = await question('Hugging Face API Key (opcional): ') || 'your_huggingface_key_here';
  
  console.log('\n☁️ APIs de Cloud:');
  console.log('-' .repeat(40));
  
  // Google AI
  apiKeys.GOOGLE_AI_API_KEY = await question('Google AI API Key (opcional): ') || 'your_google_ai_key_here';
  
  // Azure
  apiKeys.AZURE_COGNITIVE_KEY = await question('Azure Cognitive Services Key (opcional): ') || 'your_azure_key_here';
  apiKeys.AZURE_COGNITIVE_ENDPOINT = await question('Azure Cognitive Services Endpoint (opcional): ') || 'your_azure_endpoint_here';
  
  // AWS
  apiKeys.AWS_ACCESS_KEY_ID = await question('AWS Access Key ID (opcional): ') || 'your_aws_access_key_here';
  apiKeys.AWS_SECRET_ACCESS_KEY = await question('AWS Secret Access Key (opcional): ') || 'your_aws_secret_key_here';
  apiKeys.AWS_REGION = await question('AWS Region (padrão: us-east-1): ') || 'us-east-1';
  
  console.log('\n🔬 APIs Científicas:');
  console.log('-' .repeat(40));
  
  // NASA
  apiKeys.NASA_API_KEY = await question('NASA API Key (opcional): ') || 'your_nasa_api_key_here';
  
  // WHO
  apiKeys.WHO_API_KEY = await question('WHO API Key (opcional): ') || 'your_who_api_key_here';
  
  // UNESCO
  apiKeys.UNESCO_API_KEY = await question('UNESCO API Key (opcional): ') || 'your_unesco_api_key_here';
  
  // CERN
  apiKeys.CERN_API_KEY = await question('CERN API Key (opcional): ') || 'your_cern_api_key_here';
  
  console.log('\n⚙️ Configurações Avançadas:');
  console.log('-' .repeat(40));
  
  const useExternalAPIs = await question('Usar APIs externas? (y/n, padrão: y): ') || 'y';
  const useAdvancedAI = await question('Usar IA avançada? (y/n, padrão: y): ') || 'y';
  const enableMonitoring = await question('Habilitar monitoramento de APIs? (y/n, padrão: y): ') || 'y';
  
  // Construir novo conteúdo do .env
  const newEnvContent = `# Configurações do Servidor
PORT=3000
NODE_ENV=development

# Configurações do Banco de Dados
MONGODB_URI=mongodb://localhost:27017/mensageria
MONGODB_URI_PROD=mongodb://localhost:27017/mensageria_prod

# Configurações de Autenticação
JWT_SECRET=sua_chave_secreta_muito_segura_aqui
JWT_EXPIRES_IN=7d
SESSION_SECRET=outra_chave_secreta_para_sessao

# Configurações de Upload
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./public/uploads

# Configurações de Email (opcional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=seu_email@gmail.com
SMTP_PASS=sua_senha_de_app

# Configurações de Segurança
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=100

# ===== APIs EXTERNAS AVANÇADAS =====

# OpenAI
OPENAI_API_KEY=${apiKeys.OPENAI_API_KEY}

# Anthropic Claude
ANTHROPIC_API_KEY=${apiKeys.ANTHROPIC_API_KEY}

# Wolfram Alpha
WOLFRAM_APP_ID=${apiKeys.WOLFRAM_APP_ID}

# News API
NEWS_API_KEY=${apiKeys.NEWS_API_KEY}

# GitHub
GITHUB_TOKEN=${apiKeys.GITHUB_TOKEN}

# Alpha Vantage (Dados Financeiros)
ALPHA_VANTAGE_KEY=${apiKeys.ALPHA_VANTAGE_KEY}

# Replicate (IA Criativa)
REPLICATE_API_TOKEN=${apiKeys.REPLICATE_API_TOKEN}

# Hugging Face
HUGGINGFACE_API_KEY=${apiKeys.HUGGINGFACE_API_KEY}

# OpenWeatherMap
OPENWEATHER_API_KEY=${apiKeys.OPENWEATHER_API_KEY}

# Google AI
GOOGLE_AI_API_KEY=${apiKeys.GOOGLE_AI_API_KEY}

# Azure Cognitive Services
AZURE_COGNITIVE_KEY=${apiKeys.AZURE_COGNITIVE_KEY}
AZURE_COGNITIVE_ENDPOINT=${apiKeys.AZURE_COGNITIVE_ENDPOINT}

# AWS Services
AWS_ACCESS_KEY_ID=${apiKeys.AWS_ACCESS_KEY_ID}
AWS_SECRET_ACCESS_KEY=${apiKeys.AWS_SECRET_ACCESS_KEY}
AWS_REGION=${apiKeys.AWS_REGION}

# NASA API
NASA_API_KEY=${apiKeys.NASA_API_KEY}

# WHO API
WHO_API_KEY=${apiKeys.WHO_API_KEY}

# UNESCO API
UNESCO_API_KEY=${apiKeys.UNESCO_API_KEY}

# CERN API
CERN_API_KEY=${apiKeys.CERN_API_KEY}

# ===== CONFIGURAÇÕES AVANÇADAS =====

# Modo de Operação
USE_LOCAL_MODE=false
USE_EXTERNAL_APIS=${useExternalAPIs === 'y' ? 'true' : 'false'}
USE_ADVANCED_AI=${useAdvancedAI === 'y' ? 'true' : 'false'}

# Cache Settings
CACHE_TTL=3600
AI_CACHE_TTL=7200
SCIENCE_CACHE_TTL=86400
NEWS_CACHE_TTL=1800

# Rate Limiting
API_RATE_LIMIT=100
API_RATE_WINDOW=900000

# Monitoring
ENABLE_API_MONITORING=${enableMonitoring === 'y' ? 'true' : 'false'}
API_MONITORING_INTERVAL=300000
`;

  // Salvar arquivo .env
  await fs.writeFile(envPath, newEnvContent);
  
  console.log('\n✅ Configuração concluída!');
  console.log('📁 Arquivo .env atualizado com todas as APIs');
  
  // Mostrar próximos passos
  console.log('\n🚀 Próximos passos:');
  console.log('1. Edite o arquivo .env e adicione suas chaves de API reais');
  console.log('2. Execute: npm install');
  console.log('3. Execute: npm start');
  console.log('4. Teste sua IA avançada!');
  
  console.log('\n📚 APIs configuradas:');
  console.log('• OpenAI GPT-4 - IA conversacional avançada');
  console.log('• Anthropic Claude - Raciocínio complexo');
  console.log('• Wolfram Alpha - Cálculos matemáticos');
  console.log('• News API - Notícias em tempo real');
  console.log('• GitHub API - Código e projetos');
  console.log('• Alpha Vantage - Dados financeiros');
  console.log('• Replicate - Geração de imagens');
  console.log('• Hugging Face - Modelos de IA');
  console.log('• NASA API - Dados espaciais');
  console.log('• E muito mais...');
  
  rl.close();
}

// Executar se chamado diretamente
if (require.main === module) {
  setupAdvancedAPIs().catch(console.error);
}

module.exports = setupAdvancedAPIs; 