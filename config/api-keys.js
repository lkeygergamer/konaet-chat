// Configuração de APIs Externas Avançadas
// Copie este arquivo para .env e adicione suas chaves

module.exports = {
  // OpenAI
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || 'your_openai_api_key_here',
  
  // Anthropic Claude
  ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY || 'your_anthropic_api_key_here',
  
  // Wolfram Alpha
  WOLFRAM_APP_ID: process.env.WOLFRAM_APP_ID || 'your_wolfram_app_id_here',
  
  // News API
  NEWS_API_KEY: process.env.NEWS_API_KEY || 'your_news_api_key_here',
  
  // GitHub
  GITHUB_TOKEN: process.env.GITHUB_TOKEN || 'your_github_token_here',
  
  // Alpha Vantage (Dados Financeiros)
  ALPHA_VANTAGE_KEY: process.env.ALPHA_VANTAGE_KEY || 'your_alpha_vantage_key_here',
  
  // Replicate (IA Criativa)
  REPLICATE_API_TOKEN: process.env.REPLICATE_API_TOKEN || 'your_replicate_token_here',
  
  // Hugging Face
  HUGGINGFACE_API_KEY: process.env.HUGGINGFACE_API_KEY || 'your_huggingface_key_here',
  
  // OpenWeatherMap
  OPENWEATHER_API_KEY: process.env.OPENWEATHER_API_KEY || 'your_openweather_key_here',
  
  // Google AI
  GOOGLE_AI_API_KEY: process.env.GOOGLE_AI_API_KEY || 'your_google_ai_key_here',
  
  // Azure Cognitive Services
  AZURE_COGNITIVE_KEY: process.env.AZURE_COGNITIVE_KEY || 'your_azure_key_here',
  AZURE_COGNITIVE_ENDPOINT: process.env.AZURE_COGNITIVE_ENDPOINT || 'your_azure_endpoint_here',
  
  // AWS Services
  AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID || 'your_aws_access_key_here',
  AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY || 'your_aws_secret_key_here',
  AWS_REGION: process.env.AWS_REGION || 'us-east-1',
  
  // NASA API
  NASA_API_KEY: process.env.NASA_API_KEY || 'your_nasa_api_key_here',
  
  // WHO API
  WHO_API_KEY: process.env.WHO_API_KEY || 'your_who_api_key_here',
  
  // UNESCO API
  UNESCO_API_KEY: process.env.UNESCO_API_KEY || 'your_unesco_api_key_here',
  
  // CERN API
  CERN_API_KEY: process.env.CERN_API_KEY || 'your_cern_api_key_here',
  
  // Configurações Avançadas
  USE_LOCAL_MODE: process.env.USE_LOCAL_MODE === 'true' || false,
  USE_EXTERNAL_APIS: process.env.USE_EXTERNAL_APIS !== 'false' || true,
  USE_ADVANCED_AI: process.env.USE_ADVANCED_AI !== 'false' || true,
  
  // Cache Settings
  CACHE_TTL: parseInt(process.env.CACHE_TTL) || 3600,
  AI_CACHE_TTL: parseInt(process.env.AI_CACHE_TTL) || 7200,
  SCIENCE_CACHE_TTL: parseInt(process.env.SCIENCE_CACHE_TTL) || 86400,
  NEWS_CACHE_TTL: parseInt(process.env.NEWS_CACHE_TTL) || 1800,
  
  // Rate Limiting
  API_RATE_LIMIT: parseInt(process.env.API_RATE_LIMIT) || 100,
  API_RATE_WINDOW: parseInt(process.env.API_RATE_WINDOW) || 900000,
  
  // Monitoring
  ENABLE_API_MONITORING: process.env.ENABLE_API_MONITORING !== 'false' || true,
  API_MONITORING_INTERVAL: parseInt(process.env.API_MONITORING_INTERVAL) || 300000
}; 