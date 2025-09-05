const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Iniciando MongoDB Local para Konaet Chat...\n');

// Verificar se o MongoDB já está rodando
function checkIfRunning() {
  return new Promise((resolve) => {
    const netstat = spawn('netstat', ['-an'], { stdio: 'pipe' });
    let output = '';
    
    netstat.stdout.on('data', (data) => {
      output += data.toString();
    });
    
    netstat.on('close', () => {
      const isRunning = output.includes(':27017');
      resolve(isRunning);
    });
    
    netstat.on('error', () => {
      resolve(false);
    });
  });
}

// Iniciar MongoDB
function startMongoDB() {
  const configPath = path.join(__dirname, '../config/mongodb/mongod.conf');
  
  if (!fs.existsSync(configPath)) {
    console.log('❌ Arquivo de configuração não encontrado');
    console.log('💡 Execute primeiro: npm run setup-mongodb');
    return;
  }
  
  console.log('📡 Iniciando MongoDB...');
  console.log(`📁 Config: ${configPath}`);
  console.log('⏳ Aguarde...\n');
  
  const mongod = spawn('mongod', ['--config', configPath], {
    stdio: 'inherit',
    shell: true
  });
  
  mongod.on('error', (error) => {
    console.error('❌ Erro ao iniciar MongoDB:', error.message);
    console.log('\n💡 Verifique se o MongoDB está instalado:');
    console.log('   - Windows: https://www.mongodb.com/try/download/community');
    console.log('   - Mac: brew install mongodb-community');
    console.log('   - Linux: sudo apt install mongodb');
  });
  
  mongod.on('close', (code) => {
    if (code !== 0) {
      console.log(`\n⚠️  MongoDB encerrado com código: ${code}`);
    }
  });
  
  // Tratamento de interrupção
  process.on('SIGINT', () => {
    console.log('\n🛑 Encerrando MongoDB...');
    mongod.kill('SIGINT');
    process.exit(0);
  });
  
  process.on('SIGTERM', () => {
    console.log('\n🛑 Encerrando MongoDB...');
    mongod.kill('SIGTERM');
    process.exit(0);
  });
}

// Função principal
async function main() {
  try {
    const isRunning = await checkIfRunning();
    
    if (isRunning) {
      console.log('✅ MongoDB já está rodando na porta 27017');
      console.log('🔗 Conexão: mongodb://localhost:27017');
      return;
    }
    
    startMongoDB();
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  main();
}

module.exports = {
  checkIfRunning,
  startMongoDB
}; 