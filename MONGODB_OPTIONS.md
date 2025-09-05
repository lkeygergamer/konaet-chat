# 🗄️ Opções de MongoDB para Konaet Chat

Este guia apresenta todas as opções disponíveis para configurar o MongoDB no projeto Konaet Chat.

## 📋 Opções Disponíveis

### 1. 🐳 MongoDB via Docker (Recomendado)

**Vantagens:**
- ✅ Instalação mais simples
- ✅ Isolamento completo
- ✅ Interface gráfica incluída (Mongo Express)
- ✅ Configuração automática
- ✅ Fácil remoção

**Como usar:**
```bash
# Configurar MongoDB via Docker
npm run setup-docker-mongodb

# Iniciar
scripts/start-docker-mongo.bat

# Parar
scripts/stop-docker-mongo.bat

# Ver logs
scripts/docker-mongo-logs.bat
```

**Acessos:**
- MongoDB: `mongodb://localhost:27017`
- Mongo Express: `http://localhost:8081` (admin/admin123)

### 2. 💻 MongoDB Local (Tradicional)

**Vantagens:**
- ✅ Performance nativa
- ✅ Controle total
- ✅ Sem dependências externas
- ✅ Backup/restore nativo

**Como usar:**
```bash
# Instalar MongoDB primeiro (ver MONGODB_SETUP.md)
# Configurar
npm run setup-mongodb

# Iniciar
npm run start-mongodb

# Verificar status
npm run db-status
```

**Acessos:**
- MongoDB: `mongodb://localhost:27017`
- MongoDB Compass: `mongodb://localhost:27017`

### 3. ☁️ MongoDB Atlas (Cloud)

**Vantagens:**
- ✅ Sem instalação local
- ✅ Backup automático
- ✅ Escalabilidade
- ✅ Monitoramento avançado

**Como usar:**
1. Crie conta em: https://www.mongodb.com/atlas
2. Crie um cluster gratuito
3. Obtenha a string de conexão
4. Configure no arquivo `.env`:
   ```env
   MONGODB_URI=mongodb+srv://usuario:senha@cluster.mongodb.net/mensageria
   ```

## 🔧 Comparação das Opções

| Aspecto | Docker | Local | Atlas |
|---------|--------|-------|-------|
| **Instalação** | ⭐⭐⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Performance** | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ |
| **Controle** | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐ |
| **Backup** | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Custo** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ |
| **Escalabilidade** | ⭐⭐ | ⭐⭐ | ⭐⭐⭐⭐⭐ |

## 🚀 Configuração Rápida

### Para Desenvolvimento (Recomendado)
```bash
# Opção 1: Docker (Mais fácil)
npm run setup-docker-mongodb

# Opção 2: Local (Mais controle)
npm run setup-mongodb
```

### Para Produção
```bash
# Use MongoDB Atlas ou MongoDB local em servidor
# Configure variáveis de ambiente apropriadas
```

## 📊 Monitoramento

### Docker
```bash
# Status dos containers
docker ps

# Logs do MongoDB
docker logs mongodb

# Interface web
http://localhost:8081
```

### Local
```bash
# Status do serviço
sc query MongoDB

# Logs
type "C:\Program Files\MongoDB\Server\7.0\log\mongod.log"

# Interface
mongodb://localhost:27017
```

### Atlas
- Dashboard web em https://cloud.mongodb.com
- Métricas em tempo real
- Alertas configuráveis

## 💾 Backup e Restore

### Docker
```bash
# Backup
docker exec mongodb mongodump --db mensageria --out /backup

# Restore
docker exec mongodb mongorestore /backup/mensageria
```

### Local
```bash
# Backup
npm run backup-db

# Restore
npm run restore-db ./backups/mensageria-2024-01-01T10-00-00-000Z
```

### Atlas
- Backup automático configurável
- Restore via interface web
- Point-in-time recovery

## 🔐 Segurança

### Docker
- Container isolado
- Volumes persistentes
- Rede interna

### Local
- Autenticação configurável
- Firewall local
- Controle total de acesso

### Atlas
- Autenticação obrigatória
- Criptografia em trânsito
- IP whitelist
- Auditoria completa

## 🛠️ Scripts Disponíveis

| Comando | Descrição | Docker | Local |
|---------|-----------|--------|-------|
| `npm run setup-mongodb` | Configurar MongoDB local | ❌ | ✅ |
| `npm run setup-docker-mongodb` | Configurar MongoDB Docker | ✅ | ❌ |
| `npm run start-mongodb` | Iniciar MongoDB local | ❌ | ✅ |
| `npm run db-status` | Verificar status | ✅ | ✅ |
| `npm run backup-db` | Criar backup | ✅ | ✅ |
| `npm run restore-db` | Restaurar backup | ✅ | ✅ |

## 📁 Estrutura de Arquivos

### Docker
```
konaet-chat/
├── docker-compose.yml          # Configuração Docker
├── scripts/
│   ├── start-docker-mongo.bat  # Iniciar Docker
│   ├── stop-docker-mongo.bat   # Parar Docker
│   └── docker-mongo-logs.bat   # Ver logs
└── config/mongodb/
    └── init-db.js              # Inicialização do banco
```

### Local
```
konaet-chat/
├── data/db/                    # Dados do MongoDB
├── logs/                       # Logs do MongoDB
├── config/mongodb/
│   ├── mongod.conf             # Configuração
│   └── init-db.js              # Inicialização
├── backups/                    # Backups
└── scripts/
    ├── start-mongodb.bat       # Iniciar MongoDB
    └── setup-mongodb.js        # Configuração
```

## 🎯 Recomendações

### Para Desenvolvedores
- **Docker**: Para desenvolvimento rápido
- **Local**: Para controle total e performance

### Para Produção
- **Atlas**: Para aplicações em produção
- **Local**: Para servidores dedicados

### Para Aprendizado
- **Local**: Para entender melhor o MongoDB
- **Docker**: Para experimentar sem instalar

## 🔍 Solução de Problemas

### Problemas Comuns

#### Docker
```bash
# Container não inicia
docker logs mongodb

# Porta ocupada
netstat -ano | findstr :27017

# Volume corrompido
docker volume rm mongodb_data
```

#### Local
```bash
# Serviço não inicia
sc query MongoDB

# Permissões
icacls "C:\data\db" /grant Everyone:F

# PATH não configurado
echo %PATH%
```

#### Atlas
- Verificar string de conexão
- Verificar IP whitelist
- Verificar credenciais

## 📚 Recursos Adicionais

### Documentação
- [MongoDB Manual](https://docs.mongodb.com/manual/)
- [Docker MongoDB](https://hub.docker.com/_/mongo)
- [MongoDB Atlas](https://docs.atlas.mongodb.com/)

### Ferramentas
- [MongoDB Compass](https://www.mongodb.com/try/download/compass)
- [Mongo Express](https://github.com/mongo-express/mongo-express)
- [Studio 3T](https://studio3t.com/)

### Comunidade
- [MongoDB Forums](https://developer.mongodb.com/community/forums/)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/mongodb)

---

**🎯 Escolha a opção que melhor se adapta às suas necessidades!**

Para começar rapidamente, recomendamos o **Docker** para desenvolvimento e **Atlas** para produção. 