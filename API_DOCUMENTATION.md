# 🔌 API Documentation - Sistema de Mensageria

## 📋 Índice

1. [Visão Geral](#visão-geral)
2. [Autenticação](#autenticação)
3. [Endpoints](#endpoints)
4. [Modelos de Dados](#modelos-de-dados)
5. [Códigos de Resposta](#códigos-de-resposta)
6. [Exemplos Práticos](#exemplos-práticos)
7. [WebSocket Events](#websocket-events)
8. [Rate Limiting](#rate-limiting)
9. [Erros Comuns](#erros-comuns)

---

## 🎯 Visão Geral

### Base URL
```
http://localhost:3000/api
```

### Formato de Resposta
Todas as respostas seguem o formato padrão:
```json
{
  "success": true,
  "message": "Operação realizada com sucesso",
  "data": {
    // Dados da resposta
  },
  "timestamp": "2025-06-28T18:30:00.000Z"
}
```

### Headers Obrigatórios
```http
Content-Type: application/json
Authorization: Bearer <jwt_token>
```

---

## 🔐 Autenticação

### Registro de Usuário
```http
POST /auth/register
```

**Body:**
```json
{
  "username": "usuario123",
  "email": "usuario@exemplo.com",
  "password": "senha123456",
  "firstName": "João",
  "lastName": "Silva"
}
```

**Resposta:**
```json
{
  "success": true,
  "message": "Usuário registrado com sucesso",
  "data": {
    "user": {
      "_id": "64f8a1b2c3d4e5f6a7b8c9d0",
      "username": "usuario123",
      "email": "usuario@exemplo.com",
      "firstName": "João",
      "lastName": "Silva",
      "avatar": "/images/default-avatar.png",
      "isVerified": true
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Login
```http
POST /auth/login
```

**Body:**
```json
{
  "identifier": "usuario123",
  "password": "senha123456"
}
```

**Resposta:**
```json
{
  "success": true,
  "message": "Login realizado com sucesso",
  "data": {
    "user": {
      "_id": "64f8a1b2c3d4e5f6a7b8c9d0",
      "username": "usuario123",
      "email": "usuario@exemplo.com",
      "firstName": "João",
      "lastName": "Silva",
      "avatar": "/images/default-avatar.png",
      "status": "online",
      "lastSeen": "2025-06-28T18:30:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Logout
```http
POST /auth/logout
```

**Resposta:**
```json
{
  "success": true,
  "message": "Logout realizado com sucesso"
}
```

---

## 🔌 Endpoints

### 👥 Usuários

#### Listar Usuários
```http
GET /users?page=1&limit=20&search=joao
```

**Query Parameters:**
- `page` (number): Página atual (padrão: 1)
- `limit` (number): Itens por página (padrão: 20, máximo: 100)
- `search` (string): Termo de busca
- `status` (string): Filtrar por status (online, offline, away)

**Resposta:**
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "_id": "64f8a1b2c3d4e5f6a7b8c9d0",
        "username": "joao123",
        "firstName": "João",
        "lastName": "Silva",
        "avatar": "/uploads/avatars/avatar1.jpg",
        "status": "online",
        "lastSeen": "2025-06-28T18:30:00.000Z",
        "isOnline": true
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "pages": 8
    }
  }
}
```

#### Obter Usuário Específico
```http
GET /users/64f8a1b2c3d4e5f6a7b8c9d0
```

**Resposta:**
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "64f8a1b2c3d4e5f6a7b8c9d0",
      "username": "joao123",
      "email": "joao@exemplo.com",
      "firstName": "João",
      "lastName": "Silva",
      "avatar": "/uploads/avatars/avatar1.jpg",
      "bio": "Desenvolvedor web apaixonado por tecnologia",
      "status": "online",
      "lastSeen": "2025-06-28T18:30:00.000Z",
      "isVerified": true,
      "createdAt": "2025-06-01T10:00:00.000Z",
      "contacts": ["64f8a1b2c3d4e5f6a7b8c9d1"],
      "blockedUsers": []
    }
  }
}
```

#### Atualizar Perfil
```http
PUT /users/profile
```

**Body:**
```json
{
  "firstName": "João Pedro",
  "lastName": "Silva Santos",
  "bio": "Desenvolvedor full-stack com 5 anos de experiência",
  "status": "away"
}
```

#### Adicionar Contato
```http
POST /users/64f8a1b2c3d4e5f6a7b8c9d0/contact
```

#### Bloquear Usuário
```http
POST /users/64f8a1b2c3d4e5f6a7b8c9d0/block
```

### 💬 Mensagens

#### Enviar Mensagem
```http
POST /messages
```

**Body:**
```json
{
  "content": "Olá! Como você está?",
  "chatId": "64f8a1b2c3d4e5f6a7b8c9d1",
  "type": "text",
  "replyTo": "64f8a1b2c3d4e5f6a7b8c9d2"
}
```

**Tipos de Mensagem:**
- `text` - Texto simples
- `image` - Imagem
- `file` - Arquivo
- `audio` - Áudio
- `video` - Vídeo
- `location` - Localização

**Resposta:**
```json
{
  "success": true,
  "data": {
    "message": {
      "_id": "64f8a1b2c3d4e5f6a7b8c9d3",
      "content": "Olá! Como você está?",
      "type": "text",
      "sender": {
        "_id": "64f8a1b2c3d4e5f6a7b8c9d0",
        "username": "joao123",
        "avatar": "/uploads/avatars/avatar1.jpg"
      },
      "chatId": "64f8a1b2c3d4e5f6a7b8c9d1",
      "replyTo": {
        "_id": "64f8a1b2c3d4e5f6a7b8c9d2",
        "content": "Oi!",
        "sender": {
          "_id": "64f8a1b2c3d4e5f6a7b8c9d4",
          "username": "maria123"
        }
      },
      "reactions": [],
      "isEdited": false,
      "createdAt": "2025-06-28T18:30:00.000Z",
      "updatedAt": "2025-06-28T18:30:00.000Z"
    }
  }
}
```

#### Editar Mensagem
```http
PUT /messages/64f8a1b2c3d4e5f6a7b8c9d3
```

**Body:**
```json
{
  "content": "Olá! Como você está hoje?"
}
```

#### Excluir Mensagem
```http
DELETE /messages/64f8a1b2c3d4e5f6a7b8c9d3
```

#### Adicionar Reação
```http
POST /messages/64f8a1b2c3d4e5f6a7b8c9d3/reactions
```

**Body:**
```json
{
  "emoji": "👍"
}
```

#### Buscar Mensagens
```http
GET /messages/search?q=olá&chatId=64f8a1b2c3d4e5f6a7b8c9d1&page=1&limit=20
```

### 🗨️ Chats

#### Criar Chat
```http
POST /chats
```

**Body:**
```json
{
  "name": "Projeto Mensageria",
  "type": "group",
  "participants": ["64f8a1b2c3d4e5f6a7b8c9d0", "64f8a1b2c3d4e5f6a7b8c9d1"],
  "description": "Chat para discussão do projeto de mensageria"
}
```

**Tipos de Chat:**
- `private` - Chat privado (1-1)
- `group` - Chat em grupo

**Resposta:**
```json
{
  "success": true,
  "data": {
    "chat": {
      "_id": "64f8a1b2c3d4e5f6a7b8c9d1",
      "name": "Projeto Mensageria",
      "type": "group",
      "description": "Chat para discussão do projeto de mensageria",
      "avatar": "/uploads/chats/chat1.jpg",
      "participants": [
        {
          "_id": "64f8a1b2c3d4e5f6a7b8c9d0",
          "username": "joao123",
          "avatar": "/uploads/avatars/avatar1.jpg",
          "role": "admin"
        }
      ],
      "admins": ["64f8a1b2c3d4e5f6a7b8c9d0"],
      "pinnedMessages": [],
      "lastMessage": {
        "_id": "64f8a1b2c3d4e5f6a7b8c9d3",
        "content": "Olá! Como você está?",
        "sender": "64f8a1b2c3d4e5f6a7b8c9d0",
        "createdAt": "2025-06-28T18:30:00.000Z"
      },
      "unreadCount": 0,
      "createdAt": "2025-06-28T18:00:00.000Z",
      "updatedAt": "2025-06-28T18:30:00.000Z"
    }
  }
}
```

#### Listar Chats
```http
GET /chats?page=1&limit=20&type=all
```

**Query Parameters:**
- `type` (string): Filtrar por tipo (private, group, all)
- `search` (string): Buscar por nome

#### Obter Mensagens do Chat
```http
POST /chats/64f8a1b2c3d4e5f6a7b8c9d1/messages
```

**Body:**
```json
{
  "page": 1,
  "limit": 50,
  "before": "2025-06-28T18:30:00.000Z"
}
```

#### Adicionar Participante
```http
POST /chats/64f8a1b2c3d4e5f6a7b8c9d1/participants
```

**Body:**
```json
{
  "userId": "64f8a1b2c3d4e5f6a7b8c9d2"
}
```

#### Promover a Admin
```http
POST /chats/64f8a1b2c3d4e5f6a7b8c9d1/promote/64f8a1b2c3d4e5f6a7b8c9d2
```

#### Gerar Código de Convite
```http
GET /chats/64f8a1b2c3d4e5f6a7b8c9d1/invite
```

**Resposta:**
```json
{
  "success": true,
  "data": {
    "inviteCode": "ABC123DEF456",
    "expiresAt": "2025-07-05T18:00:00.000Z",
    "maxUses": 10,
    "usedCount": 0
  }
}
```

### 📢 Canais

#### Criar Canal
```http
POST /channels
```

**Body:**
```json
{
  "name": "tecnologia",
  "description": "Discussões sobre tecnologia e programação",
  "isPrivate": false,
  "category": "tech",
  "rules": "Seja respeitoso e mantenha o foco no tema"
}
```

**Resposta:**
```json
{
  "success": true,
  "data": {
    "channel": {
      "_id": "64f8a1b2c3d4e5f6a7b8c9d2",
      "name": "tecnologia",
      "description": "Discussões sobre tecnologia e programação",
      "isPrivate": false,
      "category": "tech",
      "avatar": "/uploads/channels/tech.jpg",
      "memberCount": 1,
      "messageCount": 0,
      "createdBy": "64f8a1b2c3d4e5f6a7b8c9d0",
      "moderators": ["64f8a1b2c3d4e5f6a7b8c9d0"],
      "rules": "Seja respeitoso e mantenha o foco no tema",
      "createdAt": "2025-06-28T18:00:00.000Z"
    }
  }
}
```

#### Entrar no Canal
```http
POST /channels/64f8a1b2c3d4e5f6a7b8c9d2/join
```

#### Listar Canais Públicos
```http
GET /channels/public?page=1&limit=20&category=tech
```

### 📁 Arquivos

#### Upload de Arquivo
```http
POST /files/upload
```

**Headers:**
```http
Content-Type: multipart/form-data
```

**Body (FormData):**
- `file`: Arquivo a ser enviado
- `chatId`: ID do chat (opcional)
- `channelId`: ID do canal (opcional)
- `description`: Descrição do arquivo (opcional)

**Resposta:**
```json
{
  "success": true,
  "data": {
    "file": {
      "_id": "64f8a1b2c3d4e5f6a7b8c9d4",
      "originalName": "documento.pdf",
      "filename": "64f8a1b2c3d4e5f6a7b8c9d4.pdf",
      "mimeType": "application/pdf",
      "size": 1024000,
      "url": "/uploads/files/64f8a1b2c3d4e5f6a7b8c9d4.pdf",
      "thumbnail": "/uploads/thumbnails/64f8a1b2c3d4e5f6a7b8c9d4.jpg",
      "uploadedBy": "64f8a1b2c3d4e5f6a7b8c9d0",
      "chatId": "64f8a1b2c3d4e5f6a7b8c9d1",
      "description": "Documento importante",
      "createdAt": "2025-06-28T18:30:00.000Z"
    }
  }
}
```

#### Download de Arquivo
```http
GET /files/64f8a1b2c3d4e5f6a7b8c9d4/download
```

### 🔔 Notificações

#### Listar Notificações
```http
GET /notifications?page=1&limit=20&unreadOnly=false
```

**Resposta:**
```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "_id": "64f8a1b2c3d4e5f6a7b8c9d5",
        "type": "message",
        "title": "Nova mensagem",
        "message": "João enviou uma mensagem no chat Projeto Mensageria",
        "data": {
          "chatId": "64f8a1b2c3d4e5f6a7b8c9d1",
          "messageId": "64f8a1b2c3d4e5f6a7b8c9d3",
          "senderId": "64f8a1b2c3d4e5f6a7b8c9d0"
        },
        "isRead": false,
        "createdAt": "2025-06-28T18:30:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 45,
      "pages": 3
    }
  }
}
```

#### Marcar como Lida
```http
POST /notifications/64f8a1b2c3d4e5f6a7b8c9d5/read
```

#### Marcar Todas como Lidas
```http
POST /notifications/read-all
```

### ⚙️ Configurações

#### Obter Configurações
```http
GET /settings
```

**Resposta:**
```json
{
  "success": true,
  "data": {
    "profile": {
      "firstName": "João",
      "lastName": "Silva",
      "username": "joao123",
      "email": "joao@exemplo.com",
      "avatar": "/uploads/avatars/avatar1.jpg",
      "bio": "Desenvolvedor web",
      "status": "online"
    },
    "notifications": {
      "messages": true,
      "mentions": true,
      "friendRequests": true,
      "sound": true,
      "desktop": true,
      "soundType": "default"
    },
    "privacy": {
      "profileVisibility": "public",
      "onlineStatus": "everyone",
      "showLastSeen": true,
      "allowFriendRequests": true,
      "showTypingIndicator": true
    },
    "appearance": {
      "theme": "light",
      "fontSize": "medium",
      "accentColor": "#6366f1",
      "compactMode": false,
      "showAvatars": true
    },
    "advanced": {
      "language": "pt-BR",
      "timezone": "America/Sao_Paulo",
      "debugMode": false,
      "analytics": true
    }
  }
}
```

#### Atualizar Perfil
```http
PUT /settings/profile
```

**Body:**
```json
{
  "firstName": "João Pedro",
  "lastName": "Silva Santos",
  "bio": "Desenvolvedor full-stack",
  "status": "away"
}
```

#### Alterar Senha
```http
PUT /settings/password
```

**Body:**
```json
{
  "currentPassword": "senha123456",
  "newPassword": "novaSenha789"
}
```

#### Upload de Avatar
```http
POST /settings/avatar
```

**Headers:**
```http
Content-Type: multipart/form-data
```

**Body (FormData):**
- `avatar`: Imagem do avatar

### 🔍 Busca Global

#### Buscar em Tudo
```http
GET /search?q=tecnologia&type=all&limit=20&page=1
```

**Query Parameters:**
- `q` (string): Termo de busca (obrigatório)
- `type` (string): Tipo de busca (users, messages, chats, channels, files, all)
- `limit` (number): Limite de resultados (padrão: 20)
- `page` (number): Página (padrão: 1)

**Resposta:**
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "_id": "64f8a1b2c3d4e5f6a7b8c9d0",
        "username": "tech_user",
        "firstName": "João",
        "lastName": "Silva",
        "avatar": "/uploads/avatars/avatar1.jpg"
      }
    ],
    "messages": [
      {
        "_id": "64f8a1b2c3d4e5f6a7b8c9d3",
        "content": "Discussão sobre tecnologia",
        "sender": {
          "_id": "64f8a1b2c3d4e5f6a7b8c9d0",
          "username": "joao123"
        },
        "chatId": "64f8a1b2c3d4e5f6a7b8c9d1"
      }
    ],
    "chats": [
      {
        "_id": "64f8a1b2c3d4e5f6a7b8c9d1",
        "name": "Tecnologia e Inovação",
        "type": "group"
      }
    ],
    "channels": [
      {
        "_id": "64f8a1b2c3d4e5f6a7b8c9d2",
        "name": "tecnologia",
        "description": "Discussões sobre tecnologia"
      }
    ],
    "files": [
      {
        "_id": "64f8a1b2c3d4e5f6a7b8c9d4",
        "originalName": "tech_document.pdf",
        "description": "Documento sobre tecnologia"
      }
    ]
  }
}
```

---

## 📊 Modelos de Dados

### User
```json
{
  "_id": "ObjectId",
  "username": "string",
  "email": "string",
  "password": "string (hashed)",
  "firstName": "string",
  "lastName": "string",
  "avatar": "string (URL)",
  "bio": "string",
  "status": "string (online|offline|away|busy)",
  "lastSeen": "Date",
  "isVerified": "boolean",
  "isActive": "boolean",
  "contacts": ["ObjectId"],
  "blockedUsers": ["ObjectId"],
  "notifications": {
    "messages": "boolean",
    "mentions": "boolean",
    "friendRequests": "boolean",
    "sound": "boolean",
    "desktop": "boolean",
    "soundType": "string"
  },
  "privacy": {
    "profileVisibility": "string (public|friends|private)",
    "onlineStatus": "string (everyone|friends|nobody)",
    "showLastSeen": "boolean",
    "allowFriendRequests": "boolean",
    "showTypingIndicator": "boolean"
  },
  "appearance": {
    "theme": "string (light|dark|auto)",
    "fontSize": "string (small|medium|large)",
    "accentColor": "string (hex)",
    "compactMode": "boolean",
    "showAvatars": "boolean"
  },
  "advanced": {
    "language": "string",
    "timezone": "string",
    "debugMode": "boolean",
    "analytics": "boolean"
  },
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

### Chat
```json
{
  "_id": "ObjectId",
  "name": "string",
  "type": "string (private|group)",
  "description": "string",
  "avatar": "string (URL)",
  "participants": [
    {
      "_id": "ObjectId",
      "username": "string",
      "avatar": "string",
      "role": "string (member|admin|moderator)",
      "joinedAt": "Date"
    }
  ],
  "admins": ["ObjectId"],
  "moderators": ["ObjectId"],
  "pinnedMessages": ["ObjectId"],
  "lastMessage": {
    "_id": "ObjectId",
    "content": "string",
    "sender": "ObjectId",
    "createdAt": "Date"
  },
  "unreadCount": "number",
  "isActive": "boolean",
  "createdBy": "ObjectId",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

### Message
```json
{
  "_id": "ObjectId",
  "content": "string",
  "type": "string (text|image|file|audio|video|location)",
  "sender": {
    "_id": "ObjectId",
    "username": "string",
    "avatar": "string"
  },
  "chatId": "ObjectId",
  "channelId": "ObjectId",
  "replyTo": {
    "_id": "ObjectId",
    "content": "string",
    "sender": {
      "_id": "ObjectId",
      "username": "string"
    }
  },
  "file": {
    "_id": "ObjectId",
    "url": "string",
    "thumbnail": "string",
    "size": "number",
    "mimeType": "string"
  },
  "location": {
    "latitude": "number",
    "longitude": "number",
    "address": "string"
  },
  "reactions": [
    {
      "emoji": "string",
      "users": ["ObjectId"],
      "count": "number"
    }
  ],
  "isEdited": "boolean",
  "editedAt": "Date",
  "isDeleted": "boolean",
  "deletedAt": "Date",
  "readBy": [
    {
      "userId": "ObjectId",
      "readAt": "Date"
    }
  ],
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

### Channel
```json
{
  "_id": "ObjectId",
  "name": "string",
  "description": "string",
  "isPrivate": "boolean",
  "category": "string",
  "avatar": "string (URL)",
  "banner": "string (URL)",
  "memberCount": "number",
  "messageCount": "number",
  "createdBy": "ObjectId",
  "moderators": ["ObjectId"],
  "rules": "string",
  "inviteCode": "string",
  "inviteExpiresAt": "Date",
  "maxMembers": "number",
  "isActive": "boolean",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

### File
```json
{
  "_id": "ObjectId",
  "originalName": "string",
  "filename": "string",
  "mimeType": "string",
  "size": "number",
  "url": "string",
  "thumbnail": "string",
  "uploadedBy": "ObjectId",
  "chatId": "ObjectId",
  "channelId": "ObjectId",
  "description": "string",
  "isPublic": "boolean",
  "downloadCount": "number",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

### Notification
```json
{
  "_id": "ObjectId",
  "type": "string (message|mention|friendRequest|channelInvite|system)",
  "title": "string",
  "message": "string",
  "data": "object",
  "recipient": "ObjectId",
  "sender": "ObjectId",
  "isRead": "boolean",
  "readAt": "Date",
  "createdAt": "Date"
}
```

---

## 📋 Códigos de Resposta

### Sucesso
- `200` - OK (Operação realizada com sucesso)
- `201` - Created (Recurso criado com sucesso)

### Erro do Cliente
- `400` - Bad Request (Dados inválidos)
- `401` - Unauthorized (Não autenticado)
- `403` - Forbidden (Sem permissão)
- `404` - Not Found (Recurso não encontrado)
- `409` - Conflict (Conflito de dados)
- `422` - Unprocessable Entity (Validação falhou)

### Erro do Servidor
- `500` - Internal Server Error (Erro interno)
- `502` - Bad Gateway (Erro de gateway)
- `503` - Service Unavailable (Serviço indisponível)

### Exemplo de Erro
```json
{
  "success": false,
  "message": "Usuário não encontrado",
  "error": {
    "code": "USER_NOT_FOUND",
    "details": "O usuário com ID 64f8a1b2c3d4e5f6a7b8c9d0 não foi encontrado"
  },
  "timestamp": "2025-06-28T18:30:00.000Z"
}
```

---

## 🔌 WebSocket Events

### Conexão
```javascript
const socket = io('http://localhost:3000', {
  auth: {
    token: 'jwt_token_here'
  }
});
```

### Eventos do Cliente → Servidor

#### Join Chat
```javascript
socket.emit('join_chat', {
  chatId: '64f8a1b2c3d4e5f6a7b8c9d1'
});
```

#### Leave Chat
```javascript
socket.emit('leave_chat', {
  chatId: '64f8a1b2c3d4e5f6a7b8c9d1'
});
```

#### Send Message
```javascript
socket.emit('send_message', {
  content: 'Olá!',
  chatId: '64f8a1b2c3d4e5f6a7b8c9d1',
  type: 'text'
});
```

#### Typing
```javascript
socket.emit('typing', {
  chatId: '64f8a1b2c3d4e5f6a7b8c9d1',
  isTyping: true
});
```

#### Read Messages
```javascript
socket.emit('read_messages', {
  chatId: '64f8a1b2c3d4e5f6a7b8c9d1',
  messageIds: ['64f8a1b2c3d4e5f6a7b8c9d3']
});
```

### Eventos do Servidor → Cliente

#### New Message
```javascript
socket.on('new_message', (data) => {
  console.log('Nova mensagem:', data);
  // data: { message, chatId }
});
```

#### User Joined
```javascript
socket.on('user_joined', (data) => {
  console.log('Usuário entrou:', data);
  // data: { user, chatId }
});
```

#### User Left
```javascript
socket.on('user_left', (data) => {
  console.log('Usuário saiu:', data);
  // data: { user, chatId }
});
```

#### Typing
```javascript
socket.on('user_typing', (data) => {
  console.log('Usuário digitando:', data);
  // data: { user, chatId, isTyping }
});
```

#### Message Read
```javascript
socket.on('message_read', (data) => {
  console.log('Mensagem lida:', data);
  // data: { user, messageIds, chatId }
});
```

#### User Status
```javascript
socket.on('user_status', (data) => {
  console.log('Status do usuário:', data);
  // data: { userId, status, lastSeen }
});
```

#### Notification
```javascript
socket.on('notification', (data) => {
  console.log('Nova notificação:', data);
  // data: { notification }
});
```

---

## ⚡ Rate Limiting

### Limites por Endpoint
- **Autenticação**: 5 tentativas por 15 minutos
- **Upload**: 10 arquivos por hora
- **Mensagens**: 100 mensagens por minuto
- **Busca**: 30 buscas por minuto
- **API Geral**: 1000 requests por hora

### Headers de Rate Limiting
```http
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1640995200
```

### Exemplo de Resposta de Rate Limit
```json
{
  "success": false,
  "message": "Rate limit exceeded",
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "retryAfter": 3600
  }
}
```

---

## 🐛 Erros Comuns

### 1. Token Inválido
```json
{
  "success": false,
  "message": "Token inválido ou expirado",
  "error": {
    "code": "INVALID_TOKEN"
  }
}
```

**Solução:** Fazer login novamente para obter um novo token.

### 2. Usuário Não Encontrado
```json
{
  "success": false,
  "message": "Usuário não encontrado",
  "error": {
    "code": "USER_NOT_FOUND"
  }
}
```

**Solução:** Verificar se o ID do usuário está correto.

### 3. Sem Permissão
```json
{
  "success": false,
  "message": "Sem permissão para realizar esta ação",
  "error": {
    "code": "INSUFFICIENT_PERMISSIONS"
  }
}
```

**Solução:** Verificar se o usuário tem as permissões necessárias.

### 4. Arquivo Muito Grande
```json
{
  "success": false,
  "message": "Arquivo excede o tamanho máximo permitido",
  "error": {
    "code": "FILE_TOO_LARGE",
    "maxSize": 10485760
  }
}
```

**Solução:** Reduzir o tamanho do arquivo ou usar compressão.

### 5. Chat Cheio
```json
{
  "success": false,
  "message": "Chat atingiu o limite máximo de participantes",
  "error": {
    "code": "CHAT_FULL",
    "maxParticipants": 100
  }
}
```

**Solução:** Remover participantes ou criar um novo chat.

---

## 📚 Exemplos Práticos

### JavaScript (Fetch API)
```javascript
class MensageriaAPI {
  constructor(baseURL = 'http://localhost:3000/api') {
    this.baseURL = baseURL;
    this.token = localStorage.getItem('token');
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
        ...options.headers
      },
      ...options
    };

    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Erro na requisição');
    }

    return data;
  }

  // Autenticação
  async login(identifier, password) {
    const data = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password })
    });
    
    this.token = data.data.token;
    localStorage.setItem('token', this.token);
    return data;
  }

  // Usuários
  async getUsers(page = 1, limit = 20) {
    return this.request(`/users?page=${page}&limit=${limit}`);
  }

  async getUser(userId) {
    return this.request(`/users/${userId}`);
  }

  // Chats
  async createChat(chatData) {
    return this.request('/chats', {
      method: 'POST',
      body: JSON.stringify(chatData)
    });
  }

  async getChatMessages(chatId, page = 1, limit = 50) {
    return this.request(`/chats/${chatId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ page, limit })
    });
  }

  // Mensagens
  async sendMessage(messageData) {
    return this.request('/messages', {
      method: 'POST',
      body: JSON.stringify(messageData)
    });
  }

  // Upload
  async uploadFile(file, chatId) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('chatId', chatId);

    return this.request('/files/upload', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.token}`
      },
      body: formData
    });
  }
}

// Uso
const api = new MensageriaAPI();

// Login
await api.login('usuario123', 'senha123456');

// Criar chat
const chat = await api.createChat({
  name: 'Meu Chat',
  type: 'group',
  participants: ['64f8a1b2c3d4e5f6a7b8c9d0']
});

// Enviar mensagem
await api.sendMessage({
  content: 'Olá!',
  chatId: chat.data.chat._id,
  type: 'text'
});
```

### Python (requests)
```python
import requests
import json

class MensageriaAPI:
    def __init__(self, base_url='http://localhost:3000/api'):
        self.base_url = base_url
        self.token = None
        self.session = requests.Session()

    def request(self, endpoint, method='GET', data=None, files=None):
        url = f"{self.base_url}{endpoint}"
        headers = {
            'Content-Type': 'application/json'
        }
        
        if self.token:
            headers['Authorization'] = f'Bearer {self.token}'

        response = self.session.request(
            method=method,
            url=url,
            headers=headers,
            json=data,
            files=files
        )

        response.raise_for_status()
        return response.json()

    def login(self, identifier, password):
        data = self.request('/auth/login', 'POST', {
            'identifier': identifier,
            'password': password
        })
        
        self.token = data['data']['token']
        return data

    def get_users(self, page=1, limit=20):
        return self.request(f'/users?page={page}&limit={limit}')

    def send_message(self, content, chat_id, message_type='text'):
        return self.request('/messages', 'POST', {
            'content': content,
            'chatId': chat_id,
            'type': message_type
        })

# Uso
api = MensageriaAPI()
api.login('usuario123', 'senha123456')
users = api.get_users()
```

### cURL
```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"identifier":"usuario123","password":"senha123456"}'

# Enviar mensagem
curl -X POST http://localhost:3000/api/messages \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"content":"Olá!","chatId":"64f8a1b2c3d4e5f6a7b8c9d1","type":"text"}'

# Upload de arquivo
curl -X POST http://localhost:3000/api/files/upload \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@documento.pdf" \
  -F "chatId=64f8a1b2c3d4e5f6a7b8c9d1"
```

---

*Esta documentação está sempre sendo atualizada. Para dúvidas ou sugestões, abra uma issue no repositório.* 