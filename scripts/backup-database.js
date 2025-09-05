const { backupDatabase } = require('../config/database');
const fs = require('fs');
const path = require('path');

console.log('💾 Criando Backup do Banco de Dados...\n');

async function createBackup() {
  try {
    // Verificar se o diretório de backup existe
    const backupDir = './backups';
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
      console.log('✅ Diretório de backup criado');
    }
    
    // Criar backup
    const backupPath = await backupDatabase(backupDir);
    
    console.log('\n🎉 BACKUP CRIADO COM SUCESSO!');
    console.log(`📁 Local: ${backupPath}`);
    
    // Listar backups existentes
    console.log('\n📋 Backups disponíveis:');
    const backups = fs.readdirSync(backupDir)
      .filter(file => fs.statSync(path.join(backupDir, file)).isDirectory())
      .sort((a, b) => {
        const statA = fs.statSync(path.join(backupDir, a));
        const statB = fs.statSync(path.join(backupDir, b));
        return statB.mtime.getTime() - statA.mtime.getTime();
      });
    
    if (backups.length > 0) {
      backups.forEach((backup, index) => {
        const backupPath = path.join(backupDir, backup);
        const stats = fs.statSync(backupPath);
        const size = (fs.readdirSync(backupPath).length);
        console.log(`   ${index + 1}. ${backup} (${size} arquivos) - ${stats.mtime.toLocaleString()}`);
      });
    } else {
      console.log('   Nenhum backup encontrado');
    }
    
    console.log('\n💡 Para restaurar um backup:');
    console.log('   npm run restore-db <caminho-do-backup>');
    
  } catch (error) {
    console.error('❌ Erro ao criar backup:', error.message);
    
    if (error.message.includes('mongodump')) {
      console.log('\n💡 Verifique se o MongoDB está instalado e acessível');
      console.log('   - mongodump deve estar no PATH do sistema');
      console.log('   - MongoDB deve estar rodando');
    }
    
    process.exit(1);
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  createBackup();
}

module.exports = {
  createBackup
}; 