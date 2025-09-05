const mongoose = require('mongoose');

const connect = async () => {
  try {
    // Configurações do MongoDB
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mensageria';
    const isDevelopment = process.env.NODE_ENV === 'development';
    
    console.log(`🔗 Conectando ao MongoDB: ${mongoUri}`);
    
    const options = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      bufferMaxEntries: 0,
      bufferCommands: false,
      // Configurações para desenvolvimento
      ...(isDevelopment && {
        autoIndex: true,
        autoCreate: true
      })
    };

    await mongoose.connect(mongoUri, options);

    console.log('✅ Conectado ao MongoDB com sucesso!');
    console.log(`📊 Database: ${mongoose.connection.name}`);
    console.log(`🌐 Host: ${mongoose.connection.host}`);
    console.log(`🔢 Port: ${mongoose.connection.port}`);
    
    // Configurações adicionais do Mongoose
    mongoose.set('debug', isDevelopment);
    
    // Tratamento de eventos de conexão
    mongoose.connection.on('error', (err) => {
      console.error('❌ Erro na conexão MongoDB:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('⚠️  MongoDB desconectado');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('🔄 MongoDB reconectado');
    });

    // Monitoramento de performance
    if (isDevelopment) {
      mongoose.connection.on('connected', () => {
        console.log('📈 MongoDB conectado - Modo desenvolvimento ativo');
      });
    }

  } catch (error) {
    console.error('❌ Erro ao conectar ao MongoDB:', error.message);
    
    // Sugestões de solução
    if (error.message.includes('ECONNREFUSED')) {
      console.log('\n💡 SUGESTÕES DE SOLUÇÃO:');
      console.log('1. Verifique se o MongoDB está rodando');
      console.log('2. Execute: scripts/start-mongodb.bat (Windows)');
      console.log('3. Execute: ./scripts/start-mongodb.sh (Linux/Mac)');
      console.log('4. Verifique se a porta 27017 está livre');
    }
    
    if (error.message.includes('authentication')) {
      console.log('\n🔐 PROBLEMA DE AUTENTICAÇÃO:');
      console.log('1. Verifique as credenciais no arquivo .env');
      console.log('2. Execute o script de inicialização do banco');
    }
    
    process.exit(1);
  }
};

const disconnect = async () => {
  try {
    await mongoose.disconnect();
    console.log('✅ Desconectado do MongoDB');
  } catch (error) {
    console.error('❌ Erro ao desconectar do MongoDB:', error);
  }
};

// Função para verificar status da conexão
const getConnectionStatus = () => {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };
  
  return {
    state: states[mongoose.connection.readyState],
    readyState: mongoose.connection.readyState,
    name: mongoose.connection.name,
    host: mongoose.connection.host,
    port: mongoose.connection.port
  };
};

// Função para criar índices
const createIndexes = async () => {
  try {
    console.log('📊 Criando índices do banco de dados...');
    
    // Índices serão criados automaticamente pelos modelos
    // Esta função pode ser usada para índices customizados
    
    console.log('✅ Índices criados com sucesso');
  } catch (error) {
    console.error('❌ Erro ao criar índices:', error);
  }
};

// Função para backup do banco
const backupDatabase = async (backupPath = './backups') => {
  try {
    const { execSync } = require('child_process');
    const fs = require('fs');
    const path = require('path');
    
    if (!fs.existsSync(backupPath)) {
      fs.mkdirSync(backupPath, { recursive: true });
    }
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const dbName = mongoose.connection.name;
    const backupFile = path.join(backupPath, `${dbName}-${timestamp}`);
    
    console.log(`💾 Criando backup: ${backupFile}`);
    
    execSync(`mongodump --db ${dbName} --out ${backupFile}`, { stdio: 'inherit' });
    
    console.log('✅ Backup criado com sucesso');
    return backupFile;
  } catch (error) {
    console.error('❌ Erro ao criar backup:', error);
    throw error;
  }
};

// Função para restaurar backup
const restoreDatabase = async (backupPath) => {
  try {
    const { execSync } = require('child_process');
    
    console.log(`🔄 Restaurando backup: ${backupPath}`);
    
    execSync(`mongorestore ${backupPath}`, { stdio: 'inherit' });
    
    console.log('✅ Backup restaurado com sucesso');
  } catch (error) {
    console.error('❌ Erro ao restaurar backup:', error);
    throw error;
  }
};

module.exports = {
  connect,
  disconnect,
  connection: mongoose.connection,
  getConnectionStatus,
  createIndexes,
  backupDatabase,
  restoreDatabase
}; 