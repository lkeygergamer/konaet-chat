const { restoreDatabase } = require('../config/database');
const fs = require('fs');
const path = require('path');

console.log('🔄 Restaurando Backup do Banco de Dados...\n');

async function restoreBackup() {
  try {
    // Verificar argumentos
    const backupPath = process.argv[2];
    
    if (!backupPath) {
      console.log('❌ Caminho do backup não especificado');
      console.log('\n💡 Uso: npm run restore-db <caminho-do-backup>');
      console.log('\n📋 Backups disponíveis:');
      
      const backupDir = './backups';
      if (fs.existsSync(backupDir)) {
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
            console.log(`   ${index + 1}. ${backup} - ${stats.mtime.toLocaleString()}`);
          });
          
          console.log('\n💡 Exemplo: npm run restore-db ./backups/mensageria-2024-01-01T10-00-00-000Z');
        } else {
          console.log('   Nenhum backup encontrado');
        }
      } else {
        console.log('   Diretório de backup não encontrado');
      }
      
      process.exit(1);
    }
    
    // Verificar se o backup existe
    if (!fs.existsSync(backupPath)) {
      console.log(`❌ Backup não encontrado: ${backupPath}`);
      process.exit(1);
    }
    
    // Confirmar restauração
    console.log(`📁 Backup: ${backupPath}`);
    console.log('⚠️  ATENÇÃO: Esta operação irá sobrescrever o banco atual!');
    console.log('   Certifique-se de fazer backup antes de continuar.');
    
    // Em produção, você pode querer adicionar uma confirmação interativa aqui
    
    // Restaurar backup
    console.log('\n🔄 Iniciando restauração...');
    await restoreDatabase(backupPath);
    
    console.log('\n🎉 BACKUP RESTAURADO COM SUCESSO!');
    console.log('✅ O banco de dados foi restaurado');
    
    console.log('\n💡 Próximos passos:');
    console.log('1. Verifique se a aplicação está funcionando');
    console.log('2. Teste as funcionalidades principais');
    console.log('3. Verifique os dados restaurados');
    
  } catch (error) {
    console.error('❌ Erro ao restaurar backup:', error.message);
    
    if (error.message.includes('mongorestore')) {
      console.log('\n💡 Verifique se:');
      console.log('   - MongoDB está rodando');
      console.log('   - mongorestore está no PATH');
      console.log('   - O backup está no formato correto');
    }
    
    process.exit(1);
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  restoreBackup();
}

module.exports = {
  restoreBackup
}; 