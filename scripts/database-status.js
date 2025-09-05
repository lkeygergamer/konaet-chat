const mongoose = require('mongoose');
const { getConnectionStatus } = require('../config/database');

console.log('📊 Verificando Status do Banco de Dados...\n');

async function checkDatabaseStatus() {
  try {
    // Verificar se o MongoDB está rodando
    console.log('🔍 Verificando conexão com MongoDB...');
    
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mensageria';
    
    // Tentar conectar
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 3000,
      socketTimeoutMS: 3000
    });
    
    // Obter status da conexão
    const status = getConnectionStatus();
    
    console.log('✅ MongoDB está rodando!');
    console.log(`📊 Status: ${status.state}`);
    console.log(`🗄️  Database: ${status.name}`);
    console.log(`🌐 Host: ${status.host}`);
    console.log(`🔢 Port: ${status.port}`);
    
    // Verificar coleções
    console.log('\n📋 Verificando coleções...');
    const collections = await mongoose.connection.db.listCollections().toArray();
    
    if (collections.length > 0) {
      console.log('✅ Coleções encontradas:');
      collections.forEach(collection => {
        console.log(`   - ${collection.name}`);
      });
    } else {
      console.log('⚠️  Nenhuma coleção encontrada');
    }
    
    // Verificar estatísticas do banco
    console.log('\n📈 Estatísticas do banco:');
    const stats = await mongoose.connection.db.stats();
    
    console.log(`   📊 Tamanho: ${(stats.dataSize / 1024 / 1024).toFixed(2)} MB`);
    console.log(`   📁 Coleções: ${stats.collections}`);
    console.log(`   📄 Documentos: ${stats.objects}`);
    console.log(`   💾 Índices: ${stats.indexes}`);
    
    // Verificar modelos específicos
    console.log('\n🔍 Verificando modelos específicos...');
    
    const models = ['User', 'Message', 'Chat', 'Channel', 'File', 'Notification'];
    
    for (const modelName of models) {
      try {
        const count = await mongoose.model(modelName).countDocuments();
        console.log(`   ✅ ${modelName}: ${count} documentos`);
      } catch (error) {
        console.log(`   ❌ ${modelName}: Erro ao verificar`);
      }
    }
    
    // Verificar índices
    console.log('\n🔍 Verificando índices...');
    
    for (const modelName of models) {
      try {
        const indexes = await mongoose.model(modelName).collection.indexes();
        console.log(`   📊 ${modelName}: ${indexes.length} índices`);
      } catch (error) {
        console.log(`   ❌ ${modelName}: Erro ao verificar índices`);
      }
    }
    
    await mongoose.disconnect();
    console.log('\n✅ Verificação concluída!');
    
  } catch (error) {
    console.error('❌ Erro ao verificar banco de dados:', error.message);
    
    if (error.message.includes('ECONNREFUSED')) {
      console.log('\n💡 SUGESTÕES:');
      console.log('1. Verifique se o MongoDB está rodando');
      console.log('2. Execute: npm run start-mongodb');
      console.log('3. Verifique se a porta 27017 está livre');
    }
    
    process.exit(1);
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  checkDatabaseStatus();
}

module.exports = {
  checkDatabaseStatus
}; 