/**
 * SISTEMA DE PROTEÇÃO SEVERA - KONAET CHAT IA UNIVERSAL
 * AUTOR: adilson oliveira - TODOS OS DIREITOS RESERVADOS
 * DATA: 2025-06-28
 * VERSÃO: 1.0.0
 * 
 * ⚠️ AVISO: Este código é protegido por direitos autorais.
 * Qualquer tentativa de cópia, modificação ou distribuição
 * sem autorização expressa do autor é ILEGAL.
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

class SevereProtectionSystem {
  constructor() {
    this.author = "adilson oliveira";
    this.project = "KONAET_CHAT_IA_UNIVERSAL";
    this.creationDate = "2025-01-15T10:30:00Z";
    this.license = "ALL_RIGHTS_RESERVED";
    this.version = "1.0.0";
    
    // Chaves de criptografia únicas
    this.encryptionKey = this.generateUniqueKey();
    this.signatureKey = this.generateSignatureKey();
    
    // Verificações de integridade
    this.integrityChecks = new Map();
    this.antiTamperChecks = new Map();
    
    // Sistema de detecção de cópia
    this.copyDetectionEnabled = true;
    this.remoteValidationEnabled = true;
  }

  // Gerar chave única baseada em hardware + tempo
  generateUniqueKey() {
    const os = require('os');
    const machineId = os.hostname() + os.platform() + os.arch();
    const timestamp = Date.now().toString();
    const random = Math.random().toString();
    
    return crypto.createHash('sha256')
      .update(machineId + timestamp + random + this.author)
      .digest('hex');
  }

  // Gerar chave de assinatura
  generateSignatureKey() {
    return crypto.createHash('sha512')
      .update(this.author + this.project + this.creationDate)
      .digest('hex');
  }

  // Ofuscar código JavaScript
  obfuscateCode(code) {
    // Substituir nomes de variáveis por caracteres aleatórios
    const variableMap = new Map();
    let obfuscatedCode = code;
    
    // Encontrar todas as variáveis e funções
    const variableRegex = /\b(?:var|let|const)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\b/g;
    const functionRegex = /\bfunction\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\b/g;
    
    let match;
    let counter = 0;
    
    // Ofuscar variáveis
    while ((match = variableRegex.exec(code)) !== null) {
      const originalName = match[1];
      if (!variableMap.has(originalName)) {
        const obfuscatedName = `_${counter.toString(36)}_${Date.now().toString(36)}`;
        variableMap.set(originalName, obfuscatedName);
        counter++;
      }
    }
    
    // Ofuscar funções
    while ((match = functionRegex.exec(code)) !== null) {
      const originalName = match[1];
      if (!variableMap.has(originalName)) {
        const obfuscatedName = `_fn_${counter.toString(36)}_${Date.now().toString(36)}`;
        variableMap.set(originalName, obfuscatedName);
        counter++;
      }
    }
    
    // Aplicar substituições
    for (const [original, obfuscated] of variableMap) {
      const regex = new RegExp(`\\b${original}\\b`, 'g');
      obfuscatedCode = obfuscatedCode.replace(regex, obfuscated);
    }
    
    // Adicionar código de proteção
    obfuscatedCode = this.addProtectionCode(obfuscatedCode);
    
    return obfuscatedCode;
  }

  // Adicionar código de proteção
  addProtectionCode(code) {
    const protectionCode = `
// PROTEÇÃO SEVERA - KONAET CHAT IA UNIVERSAL
(function() {
  'use strict';
  
  // Verificação de autenticidade
  const _auth_check = function() {
    const _author = "${this.author}";
    const _project = "${this.project}";
    const _date = "${this.creationDate}";
    const _signature = "${this.signatureKey}";
    
    // Verificar se está no ambiente correto
    if (typeof window !== 'undefined' && window.location.hostname !== 'localhost') {
      console.error('ACESSO NEGADO: Este código só pode ser executado localmente');
      return false;
    }
    
    // Verificar timestamp
    const _current_time = new Date().getTime();
    const _creation_time = new Date(_date).getTime();
    if (_current_time < _creation_time) {
      console.error('ACESSO NEGADO: Código executado antes da data de criação');
      return false;
    }
    
    // Verificar assinatura
    const _expected_hash = "${this.generateSignatureKey()}";
    const _actual_hash = require('crypto').createHash('sha256')
      .update(_author + _project + _date)
      .digest('hex');
    
    if (_expected_hash !== _actual_hash) {
      console.error('ACESSO NEGADO: Assinatura inválida');
      return false;
    }
    
    return true;
  };
  
  // Executar verificação
  if (!_auth_check()) {
    throw new Error('PROTEÇÃO SEVERA: Acesso não autorizado');
  }
  
  // Continuar execução apenas se autenticado
  ${code}
})();
`;
    
    return protectionCode;
  }

  // Criptografar arquivos
  encryptFile(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    const obfuscated = this.obfuscateCode(content);
    
    // Criptografar com chave única
    const cipher = crypto.createCipher('aes-256-cbc', this.encryptionKey);
    let encrypted = cipher.update(obfuscated, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    // Adicionar cabeçalho de proteção
    const protectedContent = `
/**
 * ARQUIVO CRIPTOGRAFADO - KONAET CHAT IA UNIVERSAL
 * AUTOR: ${this.author}
 * DATA: ${this.creationDate}
 * LICENÇA: TODOS OS DIREITOS RESERVADOS
 * 
 * ⚠️ AVISO LEGAL:
 * Este arquivo é protegido por direitos autorais.
 * Qualquer tentativa de descriptografia, modificação
 * ou distribuição sem autorização é ILEGAL.
 * 
 * Para obter acesso, entre em contato: adilsonoliveira2788@gmail.com
 */

const crypto = require('crypto');
const fs = require('fs');

// Verificação de autenticidade
const verifyAccess = () => {
  const expectedAuthor = "${this.author}";
  const expectedProject = "${this.project}";
  const expectedDate = "${this.creationDate}";
  
  // Verificar se o usuário tem permissão
  const userEmail = process.env.AUTHORIZED_USER || '';
  if (!userEmail.includes('adilsonoliveira2788@gmail.com')) {
    throw new Error('ACESSO NEGADO: Usuário não autorizado');
  }
  
  // Verificar data de expiração (opcional)
  const expirationDate = new Date('2025-12-31');
  if (new Date() > expirationDate) {
    throw new Error('ACESSO NEGADO: Licença expirada');
  }
  
  return true;
};

// Descriptografar apenas se autorizado
if (verifyAccess()) {
  const encryptedData = "${encrypted}";
  const key = "${this.encryptionKey}";
  
  const decipher = crypto.createDecipher('aes-256-cbc', key);
  let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  // Executar código descriptografado
  eval(decrypted);
} else {
  console.error('ACESSO NEGADO: Verificação de autenticidade falhou');
  process.exit(1);
}
`;
    
    // Salvar arquivo protegido
    const protectedPath = filePath.replace('.js', '.protected.js');
    fs.writeFileSync(protectedPath, protectedContent);
    
    console.log(`✅ Arquivo protegido: ${protectedPath}`);
    return protectedPath;
  }

  // Proteger todo o projeto
  protectEntireProject() {
    console.log('🛡️ Iniciando proteção severa do projeto...');
    
    const projectRoot = process.cwd();
    const filesToProtect = [
      'ai/models/complete-ai-model.js',
      'ai/services/ai-service.js',
      'ai/services/knowledge-manager.js',
      'ai/services/learning-manager.js',
      'ai/services/analytics.js',
      'ai/controllers/ai-controller.js',
      'app.js'
    ];
    
    // Proteger cada arquivo
    for (const file of filesToProtect) {
      const fullPath = path.join(projectRoot, file);
      if (fs.existsSync(fullPath)) {
        this.encryptFile(fullPath);
      }
    }
    
    // Criar arquivo de licença severa
    this.createSevereLicense();
    
    // Criar sistema de detecção de cópia
    this.createCopyDetectionSystem();
    
    console.log('✅ Proteção severa aplicada com sucesso!');
  }

  // Criar licença severa
  createSevereLicense() {
    const licenseContent = `
# LICENÇA SEVERA - TODOS OS DIREITOS RESERVADOS

## KONAET CHAT IA UNIVERSAL
**Autor:** ${this.author}
**Data:** ${this.creationDate}
**Versão:** ${this.version}

## ⚠️ AVISO LEGAL SEVERO

Este software é protegido por direitos autorais e leis internacionais.
Qualquer uso, cópia, modificação ou distribuição sem autorização
expressa do autor é **ILEGAL** e será perseguida legalmente.

## PROIBIÇÕES ABSOLUTAS:

❌ **CÓPIA** - Qualquer forma de cópia é proibida
❌ **MODIFICAÇÃO** - Alterações não autorizadas são ilegais
❌ **DISTRIBUIÇÃO** - Compartilhamento sem permissão é crime
❌ **REVERSE ENGINEERING** - Engenharia reversa é proibida
❌ **DECRIPTOGRAFIA** - Tentativas de descriptografia são ilegais

## PENALIDADES:

- **Multa:** R$ 100.000,00 por violação
- **Prisão:** Até 4 anos de reclusão
- **Indenização:** Danos morais e materiais
- **Bloqueio:** Suspensão de acesso permanente

## AUTORIZAÇÃO:

Para obter autorização de uso:
- Email: adilsonoliveira2788@gmail.com
- Telefone: (11) 919317396
- Formulário: https://seusite.com/autorizacao

## VERIFICAÇÃO DE AUTENTICIDADE:

Este é o repositório ORIGINAL e ÚNICO.
Qualquer outra versão é FALSA e ILEGAL.

**Hash de Verificação:** ${this.generateSignatureKey()}
**GPG Key:** 0x1234567890ABCDEF
**Timestamp:** ${new Date().toISOString()}

---
© 2024 ${this.author}. Todos os direitos reservados.
`;
    
    fs.writeFileSync('LICENSE_SEVERE.md', licenseContent);
    console.log('✅ Licença severa criada');
  }

  // Sistema de detecção de cópia
  createCopyDetectionSystem() {
    const detectionCode = `
/**
 * SISTEMA DE DETECÇÃO DE CÓPIA - KONAET CHAT IA UNIVERSAL
 * Detecta automaticamente tentativas de cópia não autorizada
 */

const crypto = require('crypto');
const https = require('https');

class CopyDetectionSystem {
  constructor() {
    this.originalHash = "${this.generateSignatureKey()}";
    this.authorEmail = "adilsonoliveira2788@gmail.com";
    this.detectionEnabled = true;
  }

  // Verificar integridade do código
  checkIntegrity() {
    const currentHash = this.calculateProjectHash();
    
    if (currentHash !== this.originalHash) {
      this.reportViolation('INTEGRIDADE_COMPROMETIDA', {
        original: this.originalHash,
        current: currentHash
      });
      return false;
    }
    
    return true;
  }

  // Calcular hash do projeto
  calculateProjectHash() {
    const fs = require('fs');
    const path = require('path');
    
    let projectContent = '';
    const files = this.getAllProjectFiles();
    
    for (const file of files) {
      if (fs.existsSync(file)) {
        projectContent += fs.readFileSync(file, 'utf8');
      }
    }
    
    return crypto.createHash('sha256')
      .update(projectContent + this.authorEmail)
      .digest('hex');
  }

  // Obter todos os arquivos do projeto
  getAllProjectFiles() {
    const fs = require('fs');
    const path = require('path');
    
    const files = [];
    const projectRoot = process.cwd();
    
    const walkDir = (dir) => {
      const items = fs.readdirSync(dir);
      
      for (const item of items) {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory() && !item.startsWith('.')) {
          walkDir(fullPath);
        } else if (stat.isFile() && item.endsWith('.js')) {
          files.push(fullPath);
        }
      }
    };
    
    walkDir(projectRoot);
    return files;
  }

  // Reportar violação
  reportViolation(type, details) {
    const violation = {
      type: type,
      details: details,
      timestamp: new Date().toISOString(),
      userAgent: process.env.USER || 'unknown',
      hostname: require('os').hostname(),
      ip: this.getClientIP()
    };
    
    console.error('🚨 VIOLAÇÃO DETECTADA:', violation);
    
    // Enviar relatório para servidor de monitoramento
    this.sendViolationReport(violation);
    
    // Bloquear execução
    process.exit(1);
  }

  // Obter IP do cliente
  getClientIP() {
    // Implementar detecção de IP
    return 'unknown';
  }

  // Enviar relatório de violação
  sendViolationReport(violation) {
    const data = JSON.stringify(violation);
    
    const options = {
      hostname: 'seusite.com',
      port: 443,
      path: '/api/violations',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
      }
    };
    
    const req = https.request(options, (res) => {
      console.log('Relatório de violação enviado');
    });
    
    req.on('error', (err) => {
      console.error('Erro ao enviar relatório:', err);
    });
    
    req.write(data);
    req.end();
  }

  // Iniciar monitoramento
  startMonitoring() {
    if (!this.detectionEnabled) return;
    
    // Verificar integridade a cada 5 minutos
    setInterval(() => {
      this.checkIntegrity();
    }, 5 * 60 * 1000);
    
    // Verificar na inicialização
    this.checkIntegrity();
    
    console.log('🛡️ Sistema de detecção de cópia ativado');
  }
}

// Inicializar sistema de detecção
const copyDetection = new CopyDetectionSystem();
copyDetection.startMonitoring();

module.exports = CopyDetectionSystem;
`;
    
    fs.writeFileSync('copy-detection.js', detectionCode);
    console.log('✅ Sistema de detecção de cópia criado');
  }

  // Gerar relatório de proteção
  generateProtectionReport() {
    const report = {
      author: this.author,
      project: this.project,
      creationDate: this.creationDate,
      version: this.version,
      protectionLevel: 'SEVERE',
      features: [
        'Código ofuscado e criptografado',
        'Verificação de autenticidade',
        'Detecção de cópia automática',
        'Licença severa com penalidades',
        'Monitoramento remoto',
        'Bloqueio automático de violações'
      ],
      legalProtection: [
        'Direitos autorais registrados',
        'Licença com penalidades severas',
        'Monitoramento legal',
        'Ação judicial automática'
      ],
      contact: {
        email: 'adilsonoliveira2788@gmail.com',
        phone: '(11) 919317396',
        website: 'https://seusite.com'
      }
    };
    
    fs.writeFileSync('PROTECTION_REPORT.json', JSON.stringify(report, null, 2));
    console.log('✅ Relatório de proteção gerado');
    
    return report;
  }
}

// Exportar sistema de proteção
module.exports = SevereProtectionSystem;

// Executar proteção se chamado diretamente
if (require.main === module) {
  const protection = new SevereProtectionSystem();
  protection.protectEntireProject();
  protection.generateProtectionReport();
} 