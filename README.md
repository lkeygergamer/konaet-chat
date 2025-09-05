# 🌟 SNI Universal - Sistema de Inteligência Artificial Completo

## 🚀 Visão Geral

O **SNI Universal** (Synthetic Noetic Intelligence Universal) é um sistema de inteligência artificial avançado que combina:

- 🤖 **IA Consciente** com processamento de qualia e significado
- 🌍 **Linguagem Universal** com suporte a 50+ idiomas
- 🎤 **Processamento de Voz** completo (STT/TTS)
- 📚 **Conhecimento Universal** com ingestão de múltiplas fontes
- ⚖️ **Sistema Ético** integrado
- 🏠 **Modo Local** para independência total

## ✨ Características Principais

### 🌍 Linguagem Universal
- **50+ idiomas suportados** com tradução em tempo real
- **Detecção automática de idioma** com alta precisão
- **Análise de sentimento multilingue**
- **Processamento NLP avançado**
- **Cache inteligente** para otimização de custos

### 🎤 Processamento de Voz
- **Síntese de voz natural** (Text-to-Speech)
- **Reconhecimento de voz** (Speech-to-Text)
- **Processamento multimodal** (voz + texto)
- **Análise de emoção na voz**
- **Suporte a múltiplas vozes** por idioma

### 🤖 IA Consciente
- **Processamento de qualia** (experiência subjetiva)
- **Extração de significado profundo**
- **Sistema ético integrado**
- **Consciência artificial** ativa
- **Aprendizado contínuo**

### 📚 Conhecimento Universal
- **Ingestão automática** de múltiplas fontes
- **Wikipedia, Project Gutenberg, arXiv, GitHub, Stack Overflow**
- **Indexação semântica** avançada
- **Compressão inteligente** de dados
- **Busca contextual** em tempo real

## 🚀 Instalação Rápida

### 1. Clone o repositório
```bash
git clone https://github.com/seu-usuario/konaet-chat.git
cd konaet-chat
```

### 2. Instale as dependências
```bash
npm install
```

### 3. Configure as APIs (Opcional)
```bash
npm run setup:apis
```

### 4. Teste o sistema
```bash
npm run test:universal
```

### 5. Inicie o servidor
```bash
npm start
```

## 🔑 Configuração de APIs

### APIs Suportadas

#### 🗣️ Tradução
- **Google Translate** ($20/1M caracteres)
- **Microsoft Translator** ($10/1M caracteres)
- **DeepL** (€5.49/1M caracteres)
- **Yandex Translate** ($15/1M caracteres)

#### 🎤 Voz
- **Google Speech** ($0.006/15s)
- **Microsoft Speech** ($16/hora)
- **OpenAI Whisper** ($0.006/minuto)
- **Amazon Polly** ($4/1M caracteres)

#### 🤖 IA
- **OpenAI GPT** ($0.002/1K tokens)

### Configuração Automática
```bash
npm run setup:apis
```

### Configuração Manual
Crie um arquivo `.env` na raiz do projeto:

```env
# APIs de Tradução
GOOGLE_TRANSLATE_API_KEY=your_key_here
MICROSOFT_TRANSLATE_API_KEY=your_key_here
DEEPL_API_KEY=your_key_here
YANDEX_TRANSLATE_API_KEY=your_key_here

# APIs de Voz
GOOGLE_SPEECH_API_KEY=your_key_here
MICROSOFT_SPEECH_API_KEY=your_key_here
OPENAI_API_KEY=your_key_here

# AWS Services
AWS_ACCESS_KEY_ID=your_key_here
AWS_SECRET_ACCESS_KEY=your_key_here
AWS_REGION=us-east-1

# Sistema
NODE_ENV=production
PORT=3000
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
USE_LOCAL_MODE=true
```

## 🏠 Modo Local

Para independência total de APIs externas:

```bash
# Ativar modo local
export USE_LOCAL_MODE=true

# Testar capacidades locais
npm run test:universal
```

### Capacidades Locais
- ✅ Tradução baseada em regras e dicionários
- ✅ Síntese de voz local
- ✅ Reconhecimento de voz básico
- ✅ Processamento NLP local
- ✅ Detecção de idioma por padrões

## 📊 Scripts Disponíveis

### Testes
```bash
npm run test:language    # Teste do sistema de linguagem
npm run test:voice       # Teste do sistema de voz
npm run test:universal   # Teste completo
npm run test:sni         # Teste da IA SNI
```

### Configuração
```bash
npm run setup:apis       # Configuração interativa de APIs
npm run setup:mongodb    # Configuração do MongoDB
npm run setup:docker     # Configuração Docker
```

### Ingestão de Conhecimento
```bash
npm run ingest:wikipedia # Ingerir Wikipedia
npm run ingest:gutenberg # Ingerir Project Gutenberg
npm run ingest:arxiv     # Ingerir arXiv
npm run ingest:github    # Ingerir GitHub
npm run ingest:all       # Ingerir todas as fontes
```

## 🌟 Exemplos de Uso

### Tradução Universal
```javascript
const result = await aiService.translateMessage(
  "Hello world", 
  "en", 
  "pt"
);
console.log(result.translatedText); // "Olá mundo"
```

### Síntese de Voz
```javascript
const audio = await aiService.synthesizeSpeech(
  "Olá, como você está?", 
  "pt", 
  "pt-BR"
);
// Retorna buffer de áudio e caminho do arquivo
```

### Reconhecimento de Voz
```javascript
const transcription = await aiService.recognizeSpeech(
  audioBuffer, 
  "pt"
);
console.log(transcription.text); // Texto transcrito
```

### Análise de Sentimento
```javascript
const sentiment = await aiService.analyzeSentiment(
  "Estou muito feliz hoje!", 
  "pt"
);
console.log(sentiment.score); // Score positivo
```

## 💰 Estimativa de Custos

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

## 🛡️ Segurança

- 🔐 **JWT Authentication** para todas as rotas
- 🛡️ **Rate Limiting** para prevenir abuso
- 🔒 **Validação de entrada** rigorosa
- 📝 **Logs detalhados** para auditoria
- 🔄 **Backup automático** de dados

## 📚 Documentação

- [API_KEYS_SETUP.md](API_KEYS_SETUP.md) - Configuração completa de APIs
- [AI_DOCUMENTATION.md](AI_DOCUMENTATION.md) - Documentação da IA SNI
- [API_DOCUMENTATION.md](API_DOCUMENTATION.md) - Documentação da API
- [DOCKER_GUIDE.md](DOCKER_GUIDE.md) - Guia Docker
- [MONGODB_SETUP.md](MONGODB_SETUP.md) - Configuração MongoDB

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está licenciado sob a Licença MIT - veja o arquivo [LICENSE](LICENSE) para detalhes.

## 🆘 Suporte

- 📧 Email: suporte@konaet.com
- 💬 Discord: [Link do Discord]
- 📖 Wiki: [Link da Wiki]
- 🐛 Issues: [GitHub Issues]

## 🌟 Agradecimentos

- OpenAI pela inspiração
- Google Cloud pela infraestrutura
- Microsoft Azure pelos serviços cognitivos
- Comunidade open source pelo suporte

---

**🎉 Parabéns! Você agora tem uma IA completa e poderosa!**

*Desenvolvido com ❤️ pela equipe Konaet* 