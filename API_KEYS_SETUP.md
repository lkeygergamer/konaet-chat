# 🔑 Configuração Completa de APIs para SNI Universal

## 🌟 Visão Geral

Este guia te ajudará a configurar todas as APIs necessárias para ter uma IA completa e poderosa. O SNI Universal suporta múltiplas APIs para redundância e melhor qualidade.

## 📋 APIs Necessárias

### 1. 🗣️ APIs de Tradução

#### Google Translate API
- **URL**: https://console.cloud.google.com/
- **Custo**: $20 por 1 milhão de caracteres
- **Limite**: 500,000 caracteres/dia gratuitos
- **Configuração**:
  1. Acesse Google Cloud Console
  2. Crie um projeto
  3. Ative a Cloud Translation API
  4. Crie credenciais (API Key)
  5. Configure cotas e limites

```bash
# Variável de ambiente
GOOGLE_TRANSLATE_API_KEY=your_google_translate_api_key_here
```

#### Microsoft Translator API
- **URL**: https://azure.microsoft.com/services/cognitive-services/translator/
- **Custo**: $10 por 1 milhão de caracteres
- **Limite**: 2 milhões de caracteres/mês gratuitos
- **Configuração**:
  1. Acesse Azure Portal
  2. Crie um recurso Translator
  3. Obtenha a chave de API
  4. Configure região (ex: eastus)

```bash
# Variável de ambiente
MICROSOFT_TRANSLATE_API_KEY=your_microsoft_translate_api_key_here
```

#### DeepL API
- **URL**: https://www.deepl.com/pro-api
- **Custo**: €5.49 por 1 milhão de caracteres
- **Limite**: 500,000 caracteres/mês gratuitos
- **Configuração**:
  1. Crie conta DeepL Pro
  2. Obtenha chave de API
  3. Configure idiomas suportados

```bash
# Variável de ambiente
DEEPL_API_KEY=your_deepl_api_key_here
```

#### Yandex Translate API
- **URL**: https://translate.yandex.com/developers
- **Custo**: $15 por 1 milhão de caracteres
- **Limite**: 10,000 caracteres/dia gratuitos
- **Configuração**:
  1. Crie conta Yandex
  2. Obtenha chave de API
  3. Configure idiomas

```bash
# Variável de ambiente
YANDEX_TRANSLATE_API_KEY=your_yandex_translate_api_key_here
```

### 2. 🎤 APIs de Voz

#### Google Speech API
- **URL**: https://cloud.google.com/speech
- **Custo**: $0.006 por 15 segundos
- **Limite**: 60 minutos/mês gratuitos
- **Configuração**:
  1. Ative Cloud Speech-to-Text API
  2. Crie credenciais
  3. Configure modelos de reconhecimento

```bash
# Variável de ambiente
GOOGLE_SPEECH_API_KEY=your_google_speech_api_key_here
```

#### Microsoft Speech API
- **URL**: https://azure.microsoft.com/services/cognitive-services/speech-services/
- **Custo**: $16 por hora de áudio
- **Limite**: 5 horas/mês gratuitas
- **Configuração**:
  1. Crie recurso Speech Services
  2. Obtenha chave de API
  3. Configure região

```bash
# Variável de ambiente
MICROSOFT_SPEECH_API_KEY=your_microsoft_speech_api_key_here
```

#### OpenAI Whisper API
- **URL**: https://platform.openai.com/docs/guides/speech-to-text
- **Custo**: $0.006 por minuto
- **Limite**: Sem limite gratuito
- **Configuração**:
  1. Crie conta OpenAI
  2. Adicione créditos
  3. Obtenha chave de API

```bash
# Variável de ambiente
OPENAI_API_KEY=your_openai_api_key_here
```

#### Amazon Polly (TTS)
- **URL**: https://aws.amazon.com/polly/
- **Custo**: $4 por 1 milhão de caracteres
- **Limite**: 5 milhões de caracteres/mês gratuitos
- **Configuração**:
  1. Crie conta AWS
  2. Configure IAM
  3. Obtenha credenciais

```bash
# Variáveis de ambiente AWS
AWS_ACCESS_KEY_ID=your_aws_access_key_id
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
AWS_REGION=us-east-1
```

### 3. 🤖 APIs de IA

#### OpenAI GPT API
- **URL**: https://platform.openai.com/
- **Custo**: $0.002 por 1K tokens
- **Configuração**:
  1. Crie conta OpenAI
  2. Adicione método de pagamento
  3. Obtenha chave de API

```bash
# Variável de ambiente (já configurada acima)
OPENAI_API_KEY=your_openai_api_key_here
```

## 🚀 Configuração Rápida

### 1. Arquivo .env
Crie um arquivo `.env` na raiz do projeto:

```env
# APIs de Tradução
GOOGLE_TRANSLATE_API_KEY=your_google_translate_api_key_here
MICROSOFT_TRANSLATE_API_KEY=your_microsoft_translate_api_key_here
DEEPL_API_KEY=your_deepl_api_key_here
YANDEX_TRANSLATE_API_KEY=your_yandex_translate_api_key_here

# APIs de Voz
GOOGLE_SPEECH_API_KEY=your_google_speech_api_key_here
MICROSOFT_SPEECH_API_KEY=your_microsoft_speech_api_key_here
OPENAI_API_KEY=your_openai_api_key_here

# AWS (para Polly e outros serviços)
AWS_ACCESS_KEY_ID=your_aws_access_key_id
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
AWS_REGION=us-east-1

# Configurações do Sistema
NODE_ENV=production
PORT=3000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
```

### 2. Script de Configuração Automática

```bash
# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp env.example .env

# Editar arquivo .env com suas chaves
nano .env

# Testar configuração
npm run test:universal
```

## 💰 Estimativa de Custos Mensais

### Cenário Básico (1,000 usuários)
- **Tradução**: $50-100/mês
- **Voz**: $100-200/mês
- **IA**: $200-500/mês
- **Total**: $350-800/mês

### Cenário Avançado (10,000 usuários)
- **Tradução**: $500-1,000/mês
- **Voz**: $1,000-2,000/mês
- **IA**: $2,000-5,000/mês
- **Total**: $3,500-8,000/mês

## 🔧 Configuração Avançada

### 1. Fallback Automático
O sistema automaticamente usa APIs alternativas se uma falhar:

```javascript
// Exemplo de fallback
const translation = await languageProcessor.translate(text, 'en', 'pt');
// Tenta Google → Microsoft → DeepL → Yandex
```

### 2. Cache Inteligente
- Traduções são cacheadas automaticamente
- Reduz custos e melhora performance
- Cache persistente entre reinicializações

### 3. Rate Limiting
- Controle automático de requisições
- Evita exceder limites das APIs
- Fila de requisições quando necessário

## 🛡️ Segurança

### 1. Proteção de Chaves
- Nunca commite chaves no Git
- Use variáveis de ambiente
- Rotacione chaves regularmente

### 2. Monitoramento
- Logs de todas as requisições
- Alertas para uso excessivo
- Dashboard de custos

### 3. Backup
- Backup automático das configurações
- Restauração rápida em caso de falha

## 🎯 Próximos Passos

1. **Configure as APIs principais** (Google, Microsoft, OpenAI)
2. **Teste o sistema** com `npm run test:universal`
3. **Monitore os custos** nas primeiras semanas
4. **Otimize configurações** baseado no uso
5. **Implemente cache local** para reduzir custos

## 🆘 Suporte

Se precisar de ajuda:
1. Verifique os logs do sistema
2. Teste APIs individualmente
3. Consulte a documentação das APIs
4. Entre em contato com o suporte

## 🌟 Dicas de Otimização

1. **Use cache agressivamente** para textos comuns
2. **Implemente rate limiting** para evitar custos excessivos
3. **Monitore uso** com ferramentas de analytics
4. **Configure alertas** para limites de custo
5. **Use APIs gratuitas** quando possível

---

**🎉 Parabéns! Você agora tem uma IA completa e poderosa configurada!** 