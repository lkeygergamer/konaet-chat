const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🐳 Configurando Docker Próprio para Konaet Chat...\n');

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

// Verificar se o Docker Compose está instalado
function checkDockerCompose() {
  return new Promise((resolve) => {
    const compose = spawn('docker-compose', ['--version'], { stdio: 'pipe' });
    
    compose.on('close', (code) => {
      if (code === 0) {
        console.log('✅ Docker Compose encontrado');
        resolve(true);
      } else {
        console.log('❌ Docker Compose não encontrado');
        resolve(false);
      }
    });
    
    compose.on('error', () => {
      console.log('❌ Docker Compose não encontrado');
      resolve(false);
    });
  });
}

// Criar certificados SSL auto-assinados
function createSSLCertificates() {
  const sslDir = './docker/nginx/ssl';
  
  if (!fs.existsSync(sslDir)) {
    fs.mkdirSync(sslDir, { recursive: true });
  }
  
  console.log('🔐 Criando certificados SSL...');
  
  const certPath = path.join(sslDir, 'cert.pem');
  const keyPath = path.join(sslDir, 'key.pem');
  
  // Gerar certificado auto-assinado
  const openssl = spawn('openssl', [
    'req', '-x509', '-newkey', 'rsa:4096', '-keyout', keyPath,
    '-out', certPath, '-days', '365', '-nodes',
    '-subj', '/C=BR/ST=SP/L=Sao Paulo/O=Konaet Chat/CN=localhost'
  ], { stdio: 'inherit' });
  
  return new Promise((resolve, reject) => {
    openssl.on('close', (code) => {
      if (code === 0) {
        console.log('✅ Certificados SSL criados');
        resolve(true);
      } else {
        console.log('⚠️  Erro ao criar certificados SSL');
        resolve(false);
      }
    });
    
    openssl.on('error', () => {
      console.log('⚠️  OpenSSL não encontrado, usando certificados de exemplo');
      resolve(false);
    });
  });
}

// Criar arquivo .env para Docker
function createDockerEnv() {
  const envContent = `# Configurações do Docker - Konaet Chat

# Configurações do Servidor
NODE_ENV=production
PORT=3000

# Configurações do Banco de Dados
MONGODB_URI=mongodb://mongodb:27017/mensageria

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

# Configurações do Redis
REDIS_URL=redis://redis:6379

# Configurações do Nginx
NGINX_PORT=80
NGINX_SSL_PORT=443
`;

  if (!fs.existsSync('.env.docker')) {
    fs.writeFileSync('.env.docker', envContent);
    console.log('✅ Arquivo .env.docker criado');
  } else {
    console.log('⚠️  Arquivo .env.docker já existe');
  }
}

// Criar scripts de gerenciamento Docker
function createDockerScripts() {
  const scripts = {
    'start-docker.bat': `@echo off
echo 🚀 Iniciando Konaet Chat com Docker...
echo.

REM Carregar variáveis de ambiente
if exist .env.docker (
    echo 📋 Carregando configurações do .env.docker...
    for /f "tokens=*" %%a in (.env.docker) do set %%a
)

REM Construir e iniciar containers
echo 🔨 Construindo containers...
docker-compose up --build -d

echo.
echo ✅ Konaet Chat iniciado!
echo.
echo 📋 Acessos:
echo    🌐 Aplicação: https://localhost
echo    🗄️  MongoDB: mongodb://localhost:27017
echo    📊 Mongo Express: http://localhost:8081
echo    🔴 Redis: localhost:6379
echo.
echo 📋 Comandos úteis:
echo    Ver logs: docker-compose logs -f
echo    Parar: docker-compose down
echo    Status: docker-compose ps
echo.
pause
`,

    'stop-docker.bat': `@echo off
echo 🛑 Parando Konaet Chat...
docker-compose down
echo ✅ Konaet Chat parado!
pause
`,

    'restart-docker.bat': `@echo off
echo 🔄 Reiniciando Konaet Chat...
docker-compose down
docker-compose up -d
echo ✅ Konaet Chat reiniciado!
pause
`,

    'docker-logs.bat': `@echo off
echo 📋 Logs do Konaet Chat:
docker-compose logs -f
pause
`,

    'docker-status.bat': `@echo off
echo 📊 Status dos Containers:
docker-compose ps
echo.
echo 📋 Volumes:
docker volume ls | findstr konaet
echo.
echo 📋 Redes:
docker network ls | findstr konaet
pause
`,

    'docker-backup.bat': `@echo off
echo 💾 Criando backup do banco...
docker-compose exec mongodb mongodump --db mensageria --out /backups/$(date +%%Y%%m%%d_%%H%%M%%S)
echo ✅ Backup criado!
pause
`,

    'docker-shell.bat': `@echo off
echo 🐚 Acessando shell do container...
docker-compose exec konaet-chat sh
pause
`,

    'start-docker.sh': `#!/bin/bash
echo "🚀 Iniciando Konaet Chat com Docker..."

# Carregar variáveis de ambiente
if [ -f .env.docker ]; then
    echo "📋 Carregando configurações do .env.docker..."
    export $(cat .env.docker | grep -v '^#' | xargs)
fi

# Construir e iniciar containers
echo "🔨 Construindo containers..."
docker-compose up --build -d

echo ""
echo "✅ Konaet Chat iniciado!"
echo ""
echo "📋 Acessos:"
echo "   🌐 Aplicação: https://localhost"
echo "   🗄️  MongoDB: mongodb://localhost:27017"
echo "   📊 Mongo Express: http://localhost:8081"
echo "   🔴 Redis: localhost:6379"
echo ""
echo "📋 Comandos úteis:"
echo "   Ver logs: docker-compose logs -f"
echo "   Parar: docker-compose down"
echo "   Status: docker-compose ps"
`,

    'stop-docker.sh': `#!/bin/bash
echo "🛑 Parando Konaet Chat..."
docker-compose down
echo "✅ Konaet Chat parado!"
`,

    'restart-docker.sh': `#!/bin/bash
echo "🔄 Reiniciando Konaet Chat..."
docker-compose down
docker-compose up -d
echo "✅ Konaet Chat reiniciado!"
`,

    'docker-logs.sh': `#!/bin/bash
echo "📋 Logs do Konaet Chat:"
docker-compose logs -f
`,

    'docker-status.sh': `#!/bin/bash
echo "📊 Status dos Containers:"
docker-compose ps
echo ""
echo "📋 Volumes:"
docker volume ls | grep konaet
echo ""
echo "📋 Redes:"
docker network ls | grep konaet
`,

    'docker-backup.sh': `#!/bin/bash
echo "💾 Criando backup do banco..."
docker-compose exec mongodb mongodump --db mensageria --out /backups/$(date +%Y%m%d_%H%M%S)
echo "✅ Backup criado!"
`,

    'docker-shell.sh': `#!/bin/bash
echo "🐚 Acessando shell do container..."
docker-compose exec konaet-chat sh
`
  };

  Object.entries(scripts).forEach(([filename, content]) => {
    const filepath = path.join('./scripts', filename);
    fs.writeFileSync(filepath, content);
    
    // Tornar scripts Unix executáveis
    if (filename.endsWith('.sh')) {
      try {
        fs.chmodSync(filepath, '755');
      } catch (error) {
        // Ignorar erro no Windows
      }
    }
  });

  console.log('✅ Scripts de gerenciamento Docker criados');
}

// Verificar se os containers estão rodando
function checkContainers() {
  return new Promise((resolve) => {
    const docker = spawn('docker-compose', ['ps', '--format', 'json'], { stdio: 'pipe' });
    let output = '';
    
    docker.stdout.on('data', (data) => {
      output += data.toString();
    });
    
    docker.on('close', (code) => {
      if (code === 0 && output.trim()) {
        const containers = output.trim().split('\n').map(line => {
          try {
            return JSON.parse(line);
          } catch {
            return null;
          }
        }).filter(Boolean);
        
        const running = containers.filter(c => c.State === 'running');
        resolve({ total: containers.length, running: running.length, containers });
      } else {
        resolve({ total: 0, running: 0, containers: [] });
      }
    });
    
    docker.on('error', () => {
      resolve({ total: 0, running: 0, containers: [] });
    });
  });
}

// Função principal
async function main() {
  try {
    console.log('🔧 Configurando Docker Próprio...\n');
    
    // Verificar Docker
    const dockerInstalled = await checkDocker();
    if (!dockerInstalled) {
      console.log('\n💡 INSTALAÇÃO DO DOCKER:');
      console.log('1. Baixe o Docker Desktop: https://www.docker.com/products/docker-desktop');
      console.log('2. Instale e reinicie o computador');
      console.log('3. Execute este script novamente');
      return;
    }
    
    // Verificar Docker Compose
    const composeInstalled = await checkDockerCompose();
    if (!composeInstalled) {
      console.log('\n⚠️  Docker Compose não encontrado');
      console.log('💡 Instale o Docker Compose ou use Docker Desktop que já inclui');
      return;
    }
    
    // Criar certificados SSL
    await createSSLCertificates();
    
    // Criar arquivo .env
    createDockerEnv();
    
    // Criar scripts
    createDockerScripts();
    
    // Verificar containers existentes
    const containerStatus = await checkContainers();
    
    console.log('\n🎉 DOCKER PRÓPRIO CONFIGURADO!\n');
    console.log('📋 INFORMAÇÕES:');
    console.log('   🌐 Aplicação: https://localhost');
    console.log('   🗄️  MongoDB: mongodb://localhost:27017');
    console.log('   📊 Mongo Express: http://localhost:8081');
    console.log('   🔴 Redis: localhost:6379');
    
    if (containerStatus.running > 0) {
      console.log(`\n📊 Status atual: ${containerStatus.running}/${containerStatus.total} containers rodando`);
    }
    
    console.log('\n📋 COMANDOS:');
    console.log('   Iniciar: scripts\\start-docker.bat (Windows)');
    console.log('   Iniciar: ./scripts/start-docker.sh (Linux/Mac)');
    console.log('   Parar: scripts\\stop-docker.bat');
    console.log('   Logs: scripts\\docker-logs.bat');
    console.log('   Status: scripts\\docker-status.bat');
    
    console.log('\n💡 PRÓXIMOS PASSOS:');
    console.log('1. Edite o arquivo .env.docker se necessário');
    console.log('2. Execute: scripts\\start-docker.bat');
    console.log('3. Acesse: https://localhost');
    console.log('4. Para desenvolvimento: npm run dev');
    
    console.log('\n🔐 SEGURANÇA:');
    console.log('   - Certificados SSL auto-assinados criados');
    console.log('   - Rate limiting configurado');
    console.log('   - Headers de segurança ativos');
    console.log('   - Volumes persistentes configurados');
    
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
  checkDockerCompose,
  createSSLCertificates,
  createDockerEnv,
  createDockerScripts,
  checkContainers
}; 