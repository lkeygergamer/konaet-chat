const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🐳 Configurando MongoDB via Docker...\n');

// Verificar se o Docker está instalado
function checkDocker() {
  return new Promise((resolve) => {
    const docker = spawn('docker', ['--version'], { stdio: 'pipe' });
    
    docker.on('close', (code) => {
      if (code === 0) {
        console.log('✅ Docker encontrado');
        resolve(true);
      } else {
        console.log('❌ Docker não encontrado');
        resolve(false);
      }
    });
    
    docker.on('error', () => {
      console.log('❌ Docker não encontrado');
      resolve(false);
    });
  });
}

// Verificar se o container MongoDB está rodando
function checkMongoContainer() {
  return new Promise((resolve) => {
    const docker = spawn('docker', ['ps', '--filter', 'name=mongodb', '--format', '{{.Names}}'], { stdio: 'pipe' });
    let output = '';
    
    docker.stdout.on('data', (data) => {
      output += data.toString();
    });
    
    docker.on('close', () => {
      const isRunning = output.trim() === 'mongodb';
      resolve(isRunning);
    });
    
    docker.on('error', () => {
      resolve(false);
    });
  });
}

// Criar container MongoDB
function createMongoContainer() {
  return new Promise((resolve, reject) => {
    console.log('📦 Criando container MongoDB...');
    
    const docker = spawn('docker', [
      'run',
      '-d',
      '--name', 'mongodb',
      '-p', '27017:27017',
      '-v', 'mongodb_data:/data/db',
      '--restart', 'unless-stopped',
      'mongo:latest'
    ], { stdio: 'inherit' });
    
    docker.on('close', (code) => {
      if (code === 0) {
        console.log('✅ Container MongoDB criado com sucesso');
        resolve(true);
      } else {
        console.log('❌ Erro ao criar container');
        reject(new Error('Falha ao criar container'));
      }
    });
    
    docker.on('error', (error) => {
      console.error('❌ Erro:', error.message);
      reject(error);
    });
  });
}

// Iniciar container MongoDB
function startMongoContainer() {
  return new Promise((resolve, reject) => {
    console.log('🚀 Iniciando container MongoDB...');
    
    const docker = spawn('docker', ['start', 'mongodb'], { stdio: 'inherit' });
    
    docker.on('close', (code) => {
      if (code === 0) {
        console.log('✅ Container MongoDB iniciado');
        resolve(true);
      } else {
        console.log('❌ Erro ao iniciar container');
        reject(new Error('Falha ao iniciar container'));
      }
    });
    
    docker.on('error', (error) => {
      console.error('❌ Erro:', error.message);
      reject(error);
    });
  });
}

// Aguardar MongoDB estar pronto
function waitForMongo() {
  return new Promise((resolve) => {
    console.log('⏳ Aguardando MongoDB estar pronto...');
    
    let attempts = 0;
    const maxAttempts = 30;
    
    const checkConnection = () => {
      attempts++;
      
      const mongo = spawn('docker', ['exec', 'mongodb', 'mongosh', '--eval', 'db.runCommand("ping")'], { stdio: 'pipe' });
      
      mongo.on('close', (code) => {
        if (code === 0) {
          console.log('✅ MongoDB está pronto!');
          resolve(true);
        } else if (attempts < maxAttempts) {
          console.log(`⏳ Tentativa ${attempts}/${maxAttempts}...`);
          setTimeout(checkConnection, 2000);
        } else {
          console.log('⚠️  Timeout aguardando MongoDB');
          resolve(false);
        }
      });
      
      mongo.on('error', () => {
        if (attempts < maxAttempts) {
          setTimeout(checkConnection, 2000);
        } else {
          resolve(false);
        }
      });
    };
    
    setTimeout(checkConnection, 2000);
  });
}

// Criar arquivo docker-compose.yml
function createDockerCompose() {
  const composeContent = `version: '3.8'

services:
  mongodb:
    image: mongo:latest
    container_name: mongodb
    restart: unless-stopped
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db
      - ./config/mongodb/init-db.js:/docker-entrypoint-initdb.d/init-db.js:ro
    environment:
      - MONGO_INITDB_DATABASE=mensageria
    networks:
      - konaet-network

  mongo-express:
    image: mongo-express:latest
    container_name: mongo-express
    restart: unless-stopped
    ports:
      - "8081:8081"
    environment:
      - ME_CONFIG_MONGODB_SERVER=mongodb
      - ME_CONFIG_MONGODB_PORT=27017
      - ME_CONFIG_BASICAUTH_USERNAME=admin
      - ME_CONFIG_BASICAUTH_PASSWORD=admin123
    depends_on:
      - mongodb
    networks:
      - konaet-network

volumes:
  mongodb_data:

networks:
  konaet-network:
    driver: bridge
`;

  fs.writeFileSync('./docker-compose.yml', composeContent);
  console.log('✅ Arquivo docker-compose.yml criado');
}

// Criar script de gerenciamento Docker
function createDockerScripts() {
  const startScript = `@echo off
echo Iniciando MongoDB via Docker...
docker-compose up -d
echo.
echo MongoDB iniciado em: mongodb://localhost:27017
echo Mongo Express em: http://localhost:8081
echo.
pause
`;

  const stopScript = `@echo off
echo Parando MongoDB via Docker...
docker-compose down
echo.
echo MongoDB parado.
pause
`;

  const logsScript = `@echo off
echo Logs do MongoDB:
docker-compose logs -f mongodb
pause
`;

  fs.writeFileSync('./scripts/start-docker-mongo.bat', startScript);
  fs.writeFileSync('./scripts/stop-docker-mongo.bat', stopScript);
  fs.writeFileSync('./scripts/docker-mongo-logs.bat', logsScript);
  
  console.log('✅ Scripts de gerenciamento Docker criados');
}

// Função principal
async function main() {
  try {
    // Verificar Docker
    const dockerInstalled = await checkDocker();
    
    if (!dockerInstalled) {
      console.log('\n💡 INSTALAÇÃO DO DOCKER:');
      console.log('1. Baixe o Docker Desktop: https://www.docker.com/products/docker-desktop');
      console.log('2. Instale e reinicie o computador');
      console.log('3. Execute este script novamente');
      return;
    }
    
    // Verificar container
    const containerRunning = await checkMongoContainer();
    
    if (containerRunning) {
      console.log('✅ Container MongoDB já está rodando');
    } else {
      // Criar e iniciar container
      await createMongoContainer();
      await startMongoContainer();
    }
    
    // Aguardar MongoDB estar pronto
    await waitForMongo();
    
    // Criar arquivos de configuração
    createDockerCompose();
    createDockerScripts();
    
    console.log('\n🎉 MONGODB VIA DOCKER CONFIGURADO!\n');
    console.log('📋 INFORMAÇÕES:');
    console.log('   🔗 MongoDB: mongodb://localhost:27017');
    console.log('   🌐 Mongo Express: http://localhost:8081');
    console.log('   👤 Usuário: admin');
    console.log('   🔑 Senha: admin123');
    
    console.log('\n📋 COMANDOS:');
    console.log('   Iniciar: scripts\\start-docker-mongo.bat');
    console.log('   Parar: scripts\\stop-docker-mongo.bat');
    console.log('   Logs: scripts\\docker-mongo-logs.bat');
    console.log('   Status: docker ps');
    
    console.log('\n💡 PRÓXIMOS PASSOS:');
    console.log('1. Execute: npm run db-status');
    console.log('2. Inicie a aplicação: npm start');
    console.log('3. Acesse: http://localhost:3000');
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  main();
}

module.exports = {
  checkDocker,
  checkMongoContainer,
  createMongoContainer,
  startMongoContainer,
  waitForMongo
}; 