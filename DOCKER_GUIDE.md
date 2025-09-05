# 🐳 Docker Próprio - Konaet Chat

Guia completo para configurar e usar o Docker próprio do projeto Konaet Chat.

## 🚀 Visão Geral

O Docker próprio inclui:
- ✅ **Aplicação Node.js** - Konaet Chat
- ✅ **MongoDB** - Banco de dados
- ✅ **Redis** - Cache e sessões
- ✅ **Nginx** - Proxy reverso com SSL
- ✅ **Mongo Express** - Interface gráfica do MongoDB
- ✅ **Backup automático** - Sistema de backup

## 📋 Pré-requisitos

- Docker Desktop (Windows/Mac) ou Docker Engine (Linux)
- Docker Compose
- 4GB RAM disponível
- 10GB espaço em disco

## 🔧 Configuração Rápida

### 1. Configurar Docker Próprio
```bash
npm run setup-docker
```

### 2. Iniciar Aplicação
```bash
# Windows
scripts/start-docker.bat

# Linux/Mac
./scripts/start-docker.sh
```

### 3. Acessar Aplicação
- **Aplicação**: https://localhost
- **Mongo Express**: http://localhost:8081
- **MongoDB**: mongodb://localhost:27017
- **Redis**: localhost:6379

## 🏗️ Arquitetura Docker

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Nginx (443)   │    │  Mongo Express  │    │     Redis       │
│   (Proxy/SSL)   │    │   (8081)        │    │    (6379)       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │  Konaet Chat    │
                    │   (3000)        │
                    └─────────────────┘
                                 │
                    ┌─────────────────┐
                    │    MongoDB      │
                    │   (27017)       │
                    └─────────────────┘
```

## 📁 Estrutura de Arquivos

```
konaet-chat/
├── Dockerfile                    # Imagem da aplicação
├── docker-compose.yml            # Orquestração dos serviços
├── .dockerignore                 # Arquivos ignorados no build
├── .env.docker                   # Variáveis de ambiente
├── docker/
│   └── nginx/
│       ├── nginx.conf            # Configuração do Nginx
│       └── ssl/                  # Certificados SSL
│           ├── cert.pem
│           └── key.pem
└── scripts/
    ├── docker-setup.js           # Configuração Docker
    ├── start-docker.bat          # Iniciar (Windows)
    ├── start-docker.sh           # Iniciar (Linux/Mac)
    ├── stop-docker.bat           # Parar
    ├── restart-docker.bat        # Reiniciar
    ├── docker-logs.bat           # Ver logs
    ├── docker-status.bat         # Status
    ├── docker-backup.bat         # Backup
    └── docker-shell.bat          # Shell do container
```

## 🛠️ Comandos Disponíveis

### NPM Scripts
```bash
# Configuração
npm run setup-docker              # Configurar Docker próprio

# Gerenciamento
npm run docker:build              # Construir imagens
npm run docker:up                 # Iniciar containers
npm run docker:down               # Parar containers
npm run docker:logs               # Ver logs
npm run docker:status             # Status dos containers
npm run docker:restart            # Reiniciar containers
npm run docker:clean              # Limpar tudo
```

### Scripts Diretos
```bash
# Windows
scripts/start-docker.bat          # Iniciar
scripts/stop-docker.bat           # Parar
scripts/restart-docker.bat        # Reiniciar
scripts/docker-logs.bat           # Logs
scripts/docker-status.bat         # Status
scripts/docker-backup.bat         # Backup
scripts/docker-shell.bat          # Shell

# Linux/Mac
./scripts/start-docker.sh         # Iniciar
./scripts/stop-docker.sh          # Parar
./scripts/restart-docker.sh       # Reiniciar
./scripts/docker-logs.sh          # Logs
./scripts/docker-status.sh        # Status
./scripts/docker-backup.sh        # Backup
./scripts/docker-shell.sh         # Shell
```

### Docker Compose Direto
```bash
# Construir e iniciar
docker-compose up --build -d

# Ver logs
docker-compose logs -f

# Parar
docker-compose down

# Status
docker-compose ps

# Reiniciar
docker-compose restart

# Limpar tudo
docker-compose down -v --remove-orphans
```

## 🔐 Segurança

### SSL/HTTPS
- ✅ Certificados SSL auto-assinados
- ✅ Redirecionamento HTTP → HTTPS
- ✅ Headers de segurança configurados

### Rate Limiting
- ✅ API: 10 requests/segundo
- ✅ Login/Registro: 5 requests/minuto
- ✅ Proteção contra ataques

### Headers de Segurança
- ✅ X-Frame-Options: DENY
- ✅ X-Content-Type-Options: nosniff
- ✅ X-XSS-Protection: 1; mode=block
- ✅ Strict-Transport-Security

## 📊 Monitoramento

### Health Checks
- ✅ Aplicação: `/health`
- ✅ MongoDB: `ping`
- ✅ Redis: `ping`
- ✅ Nginx: Configurado

### Logs
```bash
# Todos os serviços
docker-compose logs -f

# Aplicação específica
docker-compose logs -f konaet-chat

# MongoDB
docker-compose logs -f mongodb

# Nginx
docker-compose logs -f nginx
```

### Métricas
- **Porta 3000**: Aplicação
- **Porta 27017**: MongoDB
- **Porta 6379**: Redis
- **Porta 8081**: Mongo Express
- **Porta 80/443**: Nginx

## 💾 Volumes e Dados

### Volumes Persistentes
```bash
# Dados do MongoDB
mongodb_data

# Logs
mongodb_logs
konaet_logs

# Uploads
konaet_uploads

# Backups
konaet_backups

# Redis
redis_data
```

### Backup
```bash
# Backup manual
scripts/docker-backup.bat

# Backup automático
docker-compose exec mongodb mongodump --db mensageria --out /backups/$(date +%Y%m%d_%H%M%S)
```

## 🔧 Configuração Avançada

### Variáveis de Ambiente (.env.docker)
```env
# Servidor
NODE_ENV=production
PORT=3000

# MongoDB
MONGODB_URI=mongodb://mongodb:27017/mensageria

# Autenticação
JWT_SECRET=sua_chave_secreta
JWT_EXPIRES_IN=7d
SESSION_SECRET=outra_chave_secreta

# Upload
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./public/uploads

# Redis
REDIS_URL=redis://redis:6379

# Nginx
NGINX_PORT=80
NGINX_SSL_PORT=443
```

### Personalizar Nginx
Edite `docker/nginx/nginx.conf` para:
- Adicionar domínios
- Configurar SSL
- Ajustar rate limiting
- Adicionar cache

### Personalizar MongoDB
Edite `docker-compose.yml` para:
- Configurar autenticação
- Ajustar recursos
- Adicionar replicação

## 🚀 Deploy em Produção

### 1. Preparar Ambiente
```bash
# Configurar variáveis de produção
cp .env.docker .env.production
# Editar .env.production

# Configurar SSL real
# Substituir certificados em docker/nginx/ssl/
```

### 2. Deploy
```bash
# Construir e iniciar
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# Verificar status
docker-compose ps

# Monitorar logs
docker-compose logs -f
```

### 3. Backup Automático
```bash
# Cron job para backup diário
0 2 * * * docker-compose exec mongodb mongodump --db mensageria --out /backups/$(date +%Y%m%d)
```

## 🔍 Solução de Problemas

### Container não inicia
```bash
# Ver logs
docker-compose logs konaet-chat

# Verificar recursos
docker stats

# Reiniciar
docker-compose restart konaet-chat
```

### MongoDB não conecta
```bash
# Verificar MongoDB
docker-compose logs mongodb

# Testar conexão
docker-compose exec mongodb mongosh --eval "db.runCommand('ping')"

# Reiniciar MongoDB
docker-compose restart mongodb
```

### SSL não funciona
```bash
# Verificar certificados
ls -la docker/nginx/ssl/

# Regenerar certificados
npm run setup-docker

# Ver logs do Nginx
docker-compose logs nginx
```

### Porta ocupada
```bash
# Verificar portas
netstat -tulpn | grep :3000
netstat -tulpn | grep :27017

# Parar outros serviços
sudo systemctl stop mongod
sudo systemctl stop nginx
```

## 📈 Performance

### Otimizações
- ✅ Multi-stage build no Dockerfile
- ✅ Gzip compression no Nginx
- ✅ Keep-alive connections
- ✅ Redis para cache
- ✅ Volumes otimizados

### Recursos Recomendados
- **CPU**: 2 cores
- **RAM**: 4GB
- **Disco**: 20GB
- **Rede**: 100Mbps

### Monitoramento
```bash
# Recursos dos containers
docker stats

# Logs em tempo real
docker-compose logs -f --tail=100

# Métricas do sistema
docker system df
```

## 🔄 Atualizações

### Atualizar Aplicação
```bash
# Parar containers
docker-compose down

# Reconstruir
docker-compose build --no-cache

# Iniciar
docker-compose up -d
```

### Atualizar Dependências
```bash
# Reconstruir com novas dependências
docker-compose build --no-cache konaet-chat

# Reiniciar
docker-compose up -d konaet-chat
```

## 🎯 Benefícios do Docker Próprio

### Para Desenvolvimento
- ✅ Ambiente isolado
- ✅ Configuração automática
- ✅ Fácil reset
- ✅ Múltiplas versões

### Para Produção
- ✅ Deploy consistente
- ✅ Escalabilidade
- ✅ Backup automático
- ✅ Monitoramento

### Para Equipe
- ✅ Ambiente padronizado
- ✅ Documentação clara
- ✅ Scripts automatizados
- ✅ Fácil onboarding

## 📚 Recursos Adicionais

### Documentação
- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose](https://docs.docker.com/compose/)
- [Nginx Documentation](https://nginx.org/en/docs/)
- [MongoDB Docker](https://hub.docker.com/_/mongo)

### Ferramentas
- [Docker Desktop](https://www.docker.com/products/docker-desktop)
- [Portainer](https://www.portainer.io/) - Interface gráfica
- [Docker Compose UI](https://github.com/francescou/docker-compose-ui)

---

**🎉 Docker próprio configurado com sucesso!**

Agora você tem um ambiente completo e isolado para o Konaet Chat! 🚀 