const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Configurando MongoDB Local para Konaet Chat...\n');

// Verificar se o MongoDB está instalado
function checkMongoDB() {
  try {
    execSync('mongod --version', { stdio: 'pipe' });
    console.log('✅ MongoDB já está instalado');
    return true;
  } catch (error) {
    console.log('❌ MongoDB não encontrado');
    return false;
  }
}

// Instruções de instalação do MongoDB
function showInstallInstructions() {
  console.log('\n📋 INSTRUÇÕES DE INSTALAÇÃO DO MONGODB:\n');
  
  console.log('1️⃣  WINDOWS:');
  console.log('   - Baixe o MongoDB Community Server em: https://www.mongodb.com/try/download/community');
  console.log('   - Execute o instalador e siga as instruções');
  console.log('   - Adicione o MongoDB ao PATH do sistema');
  console.log('   - Crie a pasta: C:\\data\\db');
  
  console.log('\n2️⃣  MAC (com Homebrew):');
  console.log('   brew tap mongodb/brew');
  console.log('   brew install mongodb-community');
  console.log('   brew services start mongodb/brew/mongodb-community');
  
  console.log('\n3️⃣  UBUNTU/DEBIAN:');
  console.log('   sudo apt update');
  console.log('   sudo apt install mongodb');
  console.log('   sudo systemctl start mongodb');
  console.log('   sudo systemctl enable mongodb');
  
  console.log('\n4️⃣  DOCKER (Alternativa):');
  console.log('   docker run -d --name mongodb -p 27017:27017 mongo:latest');
}

// Criar diretórios necessários
function createDirectories() {
  const dirs = [
    './data/db',
    './logs',
    './config/mongodb'
  ];
  
  dirs.forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
      console.log(`✅ Criado diretório: ${dir}`);
    }
  });
}

// Criar arquivo de configuração do MongoDB
function createMongoConfig() {
  const configPath = './config/mongodb/mongod.conf';
  const config = `# Configuração do MongoDB para Konaet Chat
systemLog:
  destination: file
  path: ./logs/mongod.log
  logAppend: true

storage:
  dbPath: ./data/db
  journal:
    enabled: true

net:
  port: 27017
  bindIp: 127.0.0.1

security:
  authorization: disabled

operationProfiling:
  slowOpThresholdMs: 100
  mode: slowOp

setParameter:
  enableLocalhostAuthBypass: true
`;

  fs.writeFileSync(configPath, config);
  console.log('✅ Arquivo de configuração criado: config/mongodb/mongod.conf');
}

// Inicializar o banco de dados
function initializeDatabase() {
  console.log('\n🗄️  Inicializando banco de dados...');
  
  try {
    // Criar usuário admin (opcional)
    const adminScript = `
use admin
db.createUser({
  user: "admin",
  pwd: "admin123",
  roles: ["userAdminAnyDatabase", "dbAdminAnyDatabase", "readWriteAnyDatabase"]
})
`;

    const dbScript = `
use mensageria
db.createUser({
  user: "konaet_user",
  pwd: "konaet_pass",
  roles: ["readWrite"]
})

// Criar coleções iniciais
db.createCollection("users")
db.createCollection("messages")
db.createCollection("channels")
db.createCollection("chats")
db.createCollection("files")
db.createCollection("notifications")

// Criar índices básicos
db.users.createIndex({ "email": 1 }, { unique: true })
db.users.createIndex({ "username": 1 }, { unique: true })
db.messages.createIndex({ "chatId": 1 })
db.messages.createIndex({ "createdAt": -1 })
db.channels.createIndex({ "name": 1 })
db.chats.createIndex({ "participants": 1 })

print("✅ Banco de dados inicializado com sucesso!")
`;

    fs.writeFileSync('./config/mongodb/init-db.js', adminScript + dbScript);
    console.log('✅ Script de inicialização criado');
    
  } catch (error) {
    console.error('❌ Erro ao criar script de inicialização:', error);
  }
}

// Criar script de inicialização do MongoDB
function createStartScript() {
  const startScript = `@echo off
echo Iniciando MongoDB para Konaet Chat...
echo.

REM Verificar se o MongoDB já está rodando
netstat -an | find "27017" > nul
if %errorlevel% equ 0 (
    echo MongoDB já está rodando na porta 27017
    goto :end
)

REM Iniciar MongoDB com configuração personalizada
echo Iniciando MongoDB...
mongod --config ./config/mongodb/mongod.conf

:end
pause
`;

  const startScriptUnix = `#!/bin/bash
echo "🚀 Iniciando MongoDB para Konaet Chat..."

# Verificar se o MongoDB já está rodando
if pgrep -x "mongod" > /dev/null; then
    echo "✅ MongoDB já está rodando"
    exit 0
fi

# Iniciar MongoDB com configuração personalizada
echo "📡 Iniciando MongoDB..."
mongod --config ./config/mongodb/mongod.conf
`;

  fs.writeFileSync('./scripts/start-mongodb.bat', startScript);
  fs.writeFileSync('./scripts/start-mongodb.sh', startScriptUnix);
  
  // Tornar o script Unix executável
  try {
    execSync('chmod +x ./scripts/start-mongodb.sh');
  } catch (error) {
    // Ignorar erro no Windows
  }
  
  console.log('✅ Scripts de inicialização criados');
}

// Criar arquivo .env com configurações do MongoDB
function createEnvFile() {
  const envContent = `# Configurações do Servidor
PORT=3000
NODE_ENV=development

# Configurações do Banco de Dados
MONGODB_URI=mongodb://localhost:27017/mensageria
MONGODB_URI_PROD=mongodb://localhost:27017/mensageria_prod

# Configurações de Autenticação
JWT_SECRET=sua_chave_secreta_muito_segura_aqui_${Date.now()}
JWT_EXPIRES_IN=7d
SESSION_SECRET=outra_chave_secreta_para_sessao_${Date.now()}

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

# Configurações do MongoDB Local
MONGODB_DATA_PATH=./data/db
MONGODB_LOG_PATH=./logs/mongod.log
MONGODB_CONFIG_PATH=./config/mongodb/mongod.conf
`;

  if (!fs.existsSync('.env')) {
    fs.writeFileSync('.env', envContent);
    console.log('✅ Arquivo .env criado com configurações do MongoDB');
  } else {
    console.log('⚠️  Arquivo .env já existe, não foi sobrescrito');
  }
}

// Função principal
function main() {
  console.log('🔧 Configurando MongoDB Local...\n');
  
  // Verificar MongoDB
  const mongoInstalled = checkMongoDB();
  
  if (!mongoInstalled) {
    showInstallInstructions();
    console.log('\n⚠️  Instale o MongoDB primeiro e execute este script novamente');
    return;
  }
  
  // Criar diretórios
  createDirectories();
  
  // Criar configuração
  createMongoConfig();
  
  // Inicializar banco
  initializeDatabase();
  
  // Criar scripts
  createStartScript();
  
  // Criar .env
  createEnvFile();
  
  console.log('\n🎉 CONFIGURAÇÃO CONCLUÍDA!\n');
  console.log('📋 PRÓXIMOS PASSOS:');
  console.log('1. Execute: npm install (se ainda não fez)');
  console.log('2. Inicie o MongoDB:');
  console.log('   - Windows: scripts\\start-mongodb.bat');
  console.log('   - Linux/Mac: ./scripts/start-mongodb.sh');
  console.log('3. Inicie a aplicação: npm start');
  console.log('4. Acesse: http://localhost:3000');
  
  console.log('\n📊 MONITORAMENTO:');
  console.log('- Logs do MongoDB: ./logs/mongod.log');
  console.log('- Dados do banco: ./data/db');
  console.log('- Configuração: ./config/mongodb/mongod.conf');
  
  console.log('\n🔗 CONEXÕES:');
  console.log('- MongoDB: mongodb://localhost:27017/mensageria');
  console.log('- MongoDB Compass: mongodb://localhost:27017');
}

// Executar se chamado diretamente
if (require.main === module) {
  main();
}

module.exports = {
  checkMongoDB,
  createDirectories,
  createMongoConfig,
  initializeDatabase,
  createStartScript,
  createEnvFile
}; 