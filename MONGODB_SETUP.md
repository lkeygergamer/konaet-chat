# 🗄️ Guia de Instalação do MongoDB - Windows

Este guia te ajudará a instalar e configurar o MongoDB local para o projeto Konaet Chat.

## 📋 Pré-requisitos

- Windows 10/11
- Acesso de administrador
- Conexão com internet

## 🚀 Instalação do MongoDB

### Opção 1: Instalação Manual (Recomendada)

1. **Baixe o MongoDB Community Server**
   - Acesse: https://www.mongodb.com/try/download/community
   - Selecione:
     - Version: 7.0 ou superior
     - Platform: Windows
     - Package: msi
   - Clique em "Download"

2. **Execute o instalador**
   - Execute o arquivo .msi baixado
   - Clique em "Next"
   - Aceite os termos de licença
   - Escolha "Complete" installation
   - **IMPORTANTE**: Marque "Install MongoDB as a Service"
   - Clique em "Install"

3. **Configure o PATH**
   - Abra o Painel de Controle
   - Sistema e Segurança > Sistema
   - Configurações avançadas do sistema
   - Variáveis de Ambiente
   - Em "Variáveis do Sistema", encontre "Path"
   - Clique em "Editar"
   - Adicione: `C:\Program Files\MongoDB\Server\7.0\bin`
   - Clique OK em todas as janelas

4. **Crie o diretório de dados**
   ```cmd
   mkdir C:\data\db
   ```

### Opção 2: Instalação via Chocolatey

Se você tem o Chocolatey instalado:

```cmd
choco install mongodb
```

### Opção 3: Docker (Alternativa)

Se você tem o Docker instalado:

```cmd
docker run -d --name mongodb -p 27017:27017 mongo:latest
```

## ✅ Verificação da Instalação

1. **Abra o PowerShell como Administrador**

2. **Verifique se o MongoDB está instalado**
   ```cmd
   mongod --version
   ```

3. **Verifique se o serviço está rodando**
   ```cmd
   net start MongoDB
   ```

4. **Teste a conexão**
   ```cmd
   mongo
   # ou
   mongosh
   ```

## 🔧 Configuração do Projeto

Após instalar o MongoDB:

1. **Execute o script de configuração**
   ```cmd
   npm run setup-mongodb
   ```

2. **Inicie o MongoDB (se não estiver como serviço)**
   ```cmd
   npm run start-mongodb
   ```

3. **Verifique o status**
   ```cmd
   npm run db-status
   ```

## 🛠️ Comandos Úteis

### Gerenciamento do Serviço
```cmd
# Iniciar serviço
net start MongoDB

# Parar serviço
net stop MongoDB

# Verificar status
sc query MongoDB
```

### Conexão com o Banco
```cmd
# Conectar ao MongoDB
mongo
# ou
mongosh

# Conectar a um banco específico
mongo mensageria
```

### Backup e Restore
```cmd
# Backup
mongodump --db mensageria --out ./backups

# Restore
mongorestore ./backups/mensageria
```

## 🔍 Solução de Problemas

### Erro: "mongod is not recognized"
- **Solução**: Adicione o MongoDB ao PATH do sistema
- **Verificação**: `echo %PATH%` deve conter o caminho do MongoDB

### Erro: "Port 27017 is already in use"
- **Solução**: Pare outros serviços usando a porta
- **Comando**: `netstat -ano | findstr :27017`

### Erro: "Permission denied"
- **Solução**: Execute como administrador
- **Verificação**: Verifique permissões da pasta C:\data\db

### Erro: "Service not found"
- **Solução**: Reinstale o MongoDB como serviço
- **Comando**: `sc delete MongoDB` e reinstale

## 📊 Monitoramento

### Logs do MongoDB
- **Localização**: `C:\Program Files\MongoDB\Server\7.0\log\mongod.log`
- **Visualização**: `type "C:\Program Files\MongoDB\Server\7.0\log\mongod.log"`

### Status do Serviço
```cmd
# Verificar status
sc query MongoDB

# Verificar se está rodando
netstat -an | findstr :27017
```

## 🔐 Segurança

### Configuração Básica
1. **Crie um usuário admin**
   ```javascript
   use admin
   db.createUser({
     user: "admin",
     pwd: "senha_segura",
     roles: ["userAdminAnyDatabase"]
   })
   ```

2. **Habilite autenticação**
   - Edite o arquivo de configuração
   - Adicione: `security.authorization: enabled`

### Firewall
- **Porta**: 27017
- **Protocolo**: TCP
- **Ação**: Permitir para aplicações locais

## 📚 Recursos Adicionais

### MongoDB Compass (Interface Gráfica)
- **Download**: https://www.mongodb.com/try/download/compass
- **Conexão**: `mongodb://localhost:27017`

### Documentação Oficial
- **MongoDB Manual**: https://docs.mongodb.com/manual/
- **MongoDB University**: https://university.mongodb.com/

### Comunidade
- **Stack Overflow**: https://stackoverflow.com/questions/tagged/mongodb
- **MongoDB Forums**: https://developer.mongodb.com/community/forums/

## ✅ Checklist de Instalação

- [ ] MongoDB instalado
- [ ] PATH configurado
- [ ] Diretório de dados criado
- [ ] Serviço iniciado
- [ ] Conexão testada
- [ ] Script de configuração executado
- [ ] Status verificado
- [ ] Backup testado

## 🎉 Próximos Passos

Após a instalação:

1. **Configure o projeto**
   ```cmd
   npm run setup-mongodb
   ```

2. **Inicie a aplicação**
   ```cmd
   npm start
   ```

3. **Acesse**: http://localhost:3000

4. **Teste as funcionalidades**

---

**🎯 MongoDB configurado com sucesso!** 

Agora você tem um banco de dados local completo para o Konaet Chat! 🚀 