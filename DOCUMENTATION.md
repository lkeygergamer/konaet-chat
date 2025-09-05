# 📚 Documentação Completa - Sistema de Mensageria

## 📋 Índice

1. [Visão Geral](#visão-geral)
2. [Arquitetura do Sistema](#arquitetura-do-sistema)
3. [Instalação e Configuração](#instalação-e-configuração)
4. [Estrutura do Projeto](#estrutura-do-projeto)
5. [API Reference](#api-reference)
6. [Funcionalidades](#funcionalidades)
7. [Segurança](#segurança)
8. [Deploy](#deploy)
9. [Troubleshooting](#troubleshooting)
10. [Contribuição](#contribuição)

---

## 🎯 Visão Geral

### Descrição
O **Sistema de Mensageria** é uma aplicação web completa para comunicação em tempo real, desenvolvida em Node.js com Express, Socket.IO e EJS. O sistema oferece funcionalidades avançadas de chat, incluindo mensagens privadas, canais públicos/privados, upload de arquivos, notificações e configurações personalizáveis.

### Características Principais
- ✅ **Chat em Tempo Real** com WebSocket
- ✅ **Autenticação JWT** segura
- ✅ **Mensagens Privadas e em Grupo**
- ✅ **Canais Públicos e Privados**
- ✅ **Upload de Arquivos** com preview
- ✅ **Sistema de Notificações**
- ✅ **Configurações Personalizáveis**
- ✅ **Interface Responsiva**
- ✅ **Sistema de Busca Global**
- ✅ **Moderação de Conteúdo**

### Tecnologias Utilizadas

#### Backend
- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web
- **Socket.IO** - Comunicação em tempo real
- **JWT** - Autenticação
- **bcryptjs** - Criptografia de senhas
- **Multer** - Upload de arquivos
- **Sharp** - Processamento de imagens

#### Frontend
- **EJS** - Template engine
- **CSS3** - Estilização moderna
- **JavaScript ES6+** - Interatividade
- **Font Awesome** - Ícones
- **Inter Font** - Tipografia

#### Banco de Dados
- **MongoDB** (configurado, mas usando memória temporariamente)
- **Mongoose** - ODM para MongoDB

---

## 🏗️ Arquitetura do Sistema

### Diagrama de Arquitetura
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   (EJS/JS/CSS)  │◄──►│   (Express.js)  │◄──►│   (MongoDB)     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │
         │              ┌─────────────────┐
         └──────────────►│   Socket.IO     │
                        │   (Real-time)   │
                        └─────────────────┘
```

### Padrão MVC
O projeto segue o padrão **Model-View-Controller**:

- **Models**: Definem a estrutura dos dados
- **Views**: Templates EJS para renderização
- **Controllers**: Lógica de negócio
- **Routes**: Definição de endpoints
- **Middlewares**: Validação e autenticação

---

## ⚙️ Instalação e Configuração

### Pré-requisitos
- Node.js (v16 ou superior)
- npm ou yarn
- MongoDB (opcional, sistema funciona em memória)

### Passos de Instalação

1. **Clone o repositório**
```bash
git clone <repository-url>
cd konaet-chat
```

2. **Instale as dependências**
```bash
npm install
```

3. **Configure as variáveis de ambiente**
```bash
cp env.example .env
```

4. **Edite o arquivo .env**
```env
# Configurações do Servidor
PORT=3000
NODE_ENV=development

# JWT
JWT_SECRET=sua_chave_secreta_muito_segura_aqui_123456789

# Sessão
SESSION_SECRET=fallback_secret

# MongoDB (opcional)
MONGODB_URI=mongodb://localhost:27017/mensageria

# Upload
UPLOAD_PATH=./public/uploads
MAX_FILE_SIZE=10485760

# Email (opcional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=seu_email@gmail.com
SMTP_PASS=sua_senha_de_app
```

5. **Inicie o servidor**
```bash
# Desenvolvimento
npm run dev

# Produção
npm start
```

6. **Acesse a aplicação**
```
http://localhost:3000
```

### Scripts Disponíveis
```bash
npm start      # Inicia o servidor em produção
npm run dev    # Inicia o servidor em desenvolvimento (nodemon)
npm test       # Executa os testes
```

---

## 📁 Estrutura do Projeto

```
konaet-chat/
├── 📁 config/                 # Configurações do sistema
│   ├── auth.js               # Configurações de autenticação
│   ├── database.js           # Configurações do banco de dados
│   ├── socket.js             # Configurações do Socket.IO
│   └── storage.js            # Configurações de armazenamento
│
├── 📁 controllers/           # Lógica de negócio
│   ├── authController.js     # Autenticação e autorização
│   ├── userController.js     # Gerenciamento de usuários
│   ├── chatController.js     # Gerenciamento de chats
│   ├── channelController.js  # Gerenciamento de canais
│   ├── messageController.js  # Gerenciamento de mensagens
│   ├── fileController.js     # Upload e gerenciamento de arquivos
│   ├── notificationController.js # Sistema de notificações
│   └── settingsController.js # Configurações do usuário
│
├── 📁 middlewares/           # Middlewares personalizados
│   ├── auth.js              # Middleware de autenticação
│   ├── errorHandler.js      # Tratamento de erros
│   └── validation.js        # Validação de dados
│
├── 📁 models/               # Modelos de dados (Mongoose)
│   ├── User.js             # Modelo de usuário
│   ├── Chat.js             # Modelo de chat
│   ├── Channel.js          # Modelo de canal
│   ├── Message.js          # Modelo de mensagem
│   ├── File.js             # Modelo de arquivo
│   └── Notification.js     # Modelo de notificação
│
├── 📁 routes/              # Definição de rotas
│   ├── api.js             # Rotas da API principal
│   ├── auth.js            # Rotas de autenticação
│   ├── user.js            # Rotas de usuário
│   ├── chat.js            # Rotas de chat
│   ├── channel.js         # Rotas de canal
│   └── settings.js        # Rotas de configurações
│
├── 📁 utils/              # Utilitários
│   ├── encryption.js      # Funções de criptografia
│   └── fileUpload.js      # Utilitários de upload
│
├── 📁 views/              # Templates EJS
│   ├── 📁 layouts/        # Layouts base
│   │   ├── main.ejs      # Layout principal
│   │   └── auth.ejs      # Layout de autenticação
│   ├── 📁 pages/         # Páginas
│   │   ├── index.ejs     # Página principal
│   │   ├── login.ejs     # Página de login
│   │   ├── register.ejs  # Página de registro
│   │   └── settings.ejs  # Página de configurações
│   └── 📁 errors/        # Páginas de erro
│       ├── 404.ejs       # Página não encontrada
│       └── offline.ejs   # Página offline
│
├── 📁 public/             # Arquivos estáticos
│   ├── 📁 css/           # Estilos CSS
│   │   ├── main.css      # Estilos principais
│   │   ├── components.css # Estilos de componentes
│   │   ├── responsive.css # Estilos responsivos
│   │   └── settings.css  # Estilos de configurações
│   ├── 📁 js/            # Scripts JavaScript
│   │   ├── app.js        # Script principal
│   │   ├── api.js        # Funções da API
│   │   ├── socket.js     # Configuração Socket.IO
│   │   ├── components.js # Componentes reutilizáveis
│   │   ├── utils.js      # Utilitários frontend
│   │   └── settings.js   # Scripts de configurações
│   ├── 📁 images/        # Imagens
│   └── 📁 uploads/       # Arquivos enviados
│       └── 📁 avatars/   # Avatares dos usuários
│
├── app.js                # Arquivo principal da aplicação
├── package.json          # Dependências e scripts
├── env.example           # Exemplo de variáveis de ambiente
└── README.md            # Documentação básica
```

---

## 🔌 API Reference

### Base URL
```
http://localhost:3000/api
```

### Autenticação
Todas as rotas protegidas requerem o header:
```
Authorization: Bearer <token>
```

### Endpoints Principais

#### 🔐 Autenticação
```http
POST /auth/register
POST /auth/login
POST /auth/logout
GET  /auth/auto-login
```

#### 👥 Usuários
```http
GET    /users                    # Listar usuários
GET    /users/online            # Usuários online
GET    /users/search            # Buscar usuários
GET    /users/:userId           # Obter usuário específico
PUT    /users/profile           # Atualizar perfil
POST   /users/:userId/contact   # Adicionar contato
DELETE /users/:userId/contact   # Remover contato
POST   /users/:userId/block     # Bloquear usuário
DELETE /users/:userId/block     # Desbloquear usuário
```

#### 💬 Mensagens
```http
GET    /messages                    # Listar mensagens
GET    /messages/:messageId         # Obter mensagem específica
POST   /messages                    # Enviar mensagem
PUT    /messages/:messageId         # Editar mensagem
DELETE /messages/:messageId         # Excluir mensagem
POST   /messages/:messageId/reactions # Adicionar reação
DELETE /messages/:messageId/reactions # Remover reação
GET    /messages/search             # Buscar mensagens
```

#### 🗨️ Chats
```http
GET    /chats                           # Listar chats
POST   /chats                           # Criar chat
GET    /chats/:chatId                   # Obter chat específico
PUT    /chats/:chatId                   # Atualizar chat
DELETE /chats/:chatId                   # Excluir chat
POST   /chats/:chatId/participants      # Adicionar participante
DELETE /chats/:chatId/participants/:userId # Remover participante
POST   /chats/:chatId/promote/:userId   # Promover a admin
POST   /chats/:chatId/messages          # Mensagens do chat
POST   /chats/:chatId/pin/:messageId    # Fixar mensagem
DELETE /chats/:chatId/pin/:messageId    # Desfixar mensagem
GET    /chats/:chatId/invite            # Gerar código de convite
```

#### 📢 Canais
```http
GET    /channels                           # Listar canais
GET    /channels/public                    # Canais públicos
POST   /channels                           # Criar canal
GET    /channels/:channelId                # Obter canal específico
PUT    /channels/:channelId                # Atualizar canal
DELETE /channels/:channelId                # Excluir canal
POST   /channels/:channelId/join           # Entrar no canal
DELETE /channels/:channelId/leave          # Sair do canal
POST   /channels/:channelId/members/:userId/promote # Promover a admin
POST   /channels/:channelId/members/:userId/moderator # Promover a moderador
POST   /channels/:channelId/messages       # Mensagens do canal
POST   /channels/:channelId/pin/:messageId # Fixar mensagem
DELETE /channels/:channelId/pin/:messageId # Desfixar mensagem
GET    /channels/:channelId/invite         # Gerar código de convite
```

#### 📁 Arquivos
```http
GET    /files                    # Listar arquivos
POST   /files/upload             # Upload de arquivo
GET    /files/:fileId            # Obter arquivo específico
PUT    /files/:fileId            # Atualizar arquivo
DELETE /files/:fileId            # Excluir arquivo
GET    /files/:fileId/download   # Download de arquivo
POST   /files/:fileId/share      # Compartilhar arquivo
GET    /files/search             # Buscar arquivos
```

#### 🔔 Notificações
```http
GET    /notifications                    # Listar notificações
GET    /notifications/unread            # Notificações não lidas
POST   /notifications/:notificationId/read # Marcar como lida
POST   /notifications/read-all          # Marcar todas como lidas
DELETE /notifications/:notificationId   # Excluir notificação
DELETE /notifications                   # Excluir todas as notificações
```

#### ⚙️ Configurações
```http
GET    /settings                 # Obter configurações
PUT    /settings/profile         # Atualizar perfil
PUT    /settings/password        # Alterar senha
PUT    /settings/notifications   # Configurar notificações
PUT    /settings/privacy         # Configurar privacidade
PUT    /settings/appearance      # Configurar aparência
PUT    /settings/advanced        # Configurações avançadas
POST   /settings/avatar          # Upload de avatar
DELETE /settings/account         # Excluir conta
GET    /settings/export          # Exportar configurações
POST   /settings/import          # Importar configurações
```

#### 🔍 Busca Global
```http
GET /search?q=termo&type=all&limit=20&page=1
```

### Exemplos de Uso

#### Criar um novo chat
```javascript
const response = await fetch('/api/chats', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    name: 'Meu Chat',
    type: 'group',
    participants: ['userId1', 'userId2']
  })
});
```

#### Enviar uma mensagem
```javascript
const response = await fetch('/api/messages', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    content: 'Olá, mundo!',
    chatId: 'chatId123',
    type: 'text'
  })
});
```

---

## 🚀 Funcionalidades

### 1. Sistema de Autenticação
- **Registro** com validação de dados
- **Login** com email/username
- **JWT** para sessões seguras
- **Logout** com limpeza de sessão
- **Auto-login** para testes

### 2. Chat em Tempo Real
- **WebSocket** com Socket.IO
- **Mensagens instantâneas**
- **Indicador de digitação**
- **Status online/offline**
- **Último acesso**

### 3. Tipos de Conversa

#### Chat Privado
- Conversas 1-1
- Histórico completo
- Status de leitura
- Reações às mensagens

#### Chat em Grupo
- Múltiplos participantes
- Administradores
- Códigos de convite
- Moderação de conteúdo

#### Canais
- Públicos e privados
- Categorias
- Sistema de moderação
- Mensagens fixadas

### 4. Sistema de Arquivos
- **Upload** de múltiplos tipos
- **Preview** de imagens
- **Compressão** automática
- **Validação** de tamanho/tipo
- **Compartilhamento** seguro

### 5. Notificações
- **Push notifications**
- **Sons personalizáveis**
- **Configurações granulares**
- **Histórico de notificações**

### 6. Configurações Avançadas
- **Perfil personalizável**
- **Privacidade configurável**
- **Aparência customizável**
- **Export/Import** de configurações

### 7. Busca Global
- **Mensagens**
- **Usuários**
- **Canais**
- **Arquivos**
- **Filtros avançados**

---

## 🔒 Segurança

### Autenticação
- **JWT** com expiração
- **bcrypt** para senhas
- **Rate limiting**
- **Validação de entrada**

### Autorização
- **Middleware de autenticação**
- **Verificação de permissões**
- **Controle de acesso por recurso**

### Proteção de Dados
- **Sanitização** de entrada
- **Validação** de tipos
- **Escape** de HTML
- **CORS** configurado

### Upload de Arquivos
- **Validação** de tipos
- **Limite** de tamanho
- **Scanning** de vírus (opcional)
- **Armazenamento** seguro

---

## 🌐 Deploy

### Ambiente de Desenvolvimento
```bash
npm run dev
```

### Ambiente de Produção

#### 1. Preparação
```bash
npm install --production
NODE_ENV=production npm start
```

#### 2. Variáveis de Ambiente
```env
NODE_ENV=production
PORT=3000
JWT_SECRET=chave_super_secreta_producao
MONGODB_URI=mongodb://localhost:27017/mensageria_prod
```

#### 3. Process Manager (PM2)
```bash
npm install -g pm2
pm2 start app.js --name "mensageria"
pm2 startup
pm2 save
```

#### 4. Nginx (Reverso Proxy)
```nginx
server {
    listen 80;
    server_name seu-dominio.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

#### 5. SSL/HTTPS (Let's Encrypt)
```bash
sudo certbot --nginx -d seu-dominio.com
```

---

## 🐛 Troubleshooting

### Problemas Comuns

#### 1. Porta já em uso
```bash
# Encontrar processo
lsof -i :3000

# Matar processo
kill -9 <PID>
```

#### 2. Erro de módulo não encontrado
```bash
# Reinstalar dependências
rm -rf node_modules package-lock.json
npm install
```

#### 3. Problemas de Socket.IO
```javascript
// Verificar conexão
socket.on('connect', () => {
  console.log('Conectado ao servidor');
});

socket.on('connect_error', (error) => {
  console.error('Erro de conexão:', error);
});
```

#### 4. Upload de arquivos falhando
```bash
# Verificar permissões
chmod 755 public/uploads
chmod 755 public/uploads/avatars
```

#### 5. Problemas de autenticação
```javascript
// Verificar token
const token = localStorage.getItem('token');
if (!token) {
  window.location.href = '/auth/login';
}
```

### Logs de Debug
```bash
# Habilitar logs detalhados
DEBUG=* npm start

# Logs específicos
DEBUG=socket.io* npm start
```

---

## 🤝 Contribuição

### Como Contribuir

1. **Fork** o projeto
2. **Clone** seu fork
3. **Crie** uma branch para sua feature
4. **Desenvolva** sua funcionalidade
5. **Teste** suas mudanças
6. **Commit** com mensagem descritiva
7. **Push** para sua branch
8. **Abra** um Pull Request

### Padrões de Código

#### JavaScript
- **ES6+** syntax
- **Async/await** para promises
- **Arrow functions** quando apropriado
- **Destructuring** para objetos/arrays

#### CSS
- **BEM** methodology
- **CSS Variables** para temas
- **Mobile-first** approach
- **Flexbox/Grid** para layout

#### EJS Templates
- **Semantic HTML**
- **Accessibility** (ARIA labels)
- **SEO** friendly
- **Clean** structure

### Testes
```bash
# Executar testes
npm test

# Cobertura de testes
npm run test:coverage
```

---

## 📊 Monitoramento

### Métricas Importantes
- **Usuários ativos**
- **Mensagens por minuto**
- **Tempo de resposta da API**
- **Uso de memória/CPU**
- **Erros por hora**

### Ferramentas Recomendadas
- **PM2** - Process manager
- **New Relic** - APM
- **Sentry** - Error tracking
- **LogRocket** - Session replay

---

## 📈 Roadmap

### Versão 1.1
- [ ] **Video/Audio calls**
- [ ] **End-to-end encryption**
- [ ] **Bots e integrações**
- [ ] **Analytics avançado**

### Versão 1.2
- [ ] **Mobile app** (React Native)
- [ ] **Push notifications** nativas
- [ ] **Offline mode**
- [ ] **Sync multi-device**

### Versão 2.0
- [ ] **Microservices** architecture
- [ ] **Real-time analytics**
- [ ] **AI-powered features**
- [ ] **Enterprise features**

---

## 📞 Suporte

### Canais de Suporte
- **Issues** no GitHub
- **Documentação** completa
- **Exemplos** de código
- **Comunidade** ativa

### Recursos Adicionais
- **API Documentation** (Swagger)
- **Video tutorials**
- **FAQ** detalhado
- **Best practices**

---

## 📄 Licença

Este projeto está licenciado sob a **MIT License** - veja o arquivo [LICENSE](LICENSE) para detalhes.

---

## 👨‍💻 Autores

- **Desenvolvedor Principal** - [Seu Nome](mailto:seu-email@exemplo.com)
- **Contribuidores** - Veja [CONTRIBUTORS.md](CONTRIBUTORS.md)

---

## 🙏 Agradecimentos

- **Socket.IO** pela comunicação em tempo real
- **Express.js** pelo framework web robusto
- **MongoDB** pelo banco de dados flexível
- **Comunidade open source** por todas as contribuições

---

*Última atualização: Junho 2025*
*Versão da documentação: 1.0.0* 