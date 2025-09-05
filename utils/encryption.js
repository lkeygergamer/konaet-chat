const crypto = require('crypto');

// Configurações de criptografia
const ALGORITHM = 'aes-256-gcm';
const KEY_LENGTH = 32; // 256 bits
const IV_LENGTH = 16; // 128 bits
const TAG_LENGTH = 16; // 128 bits
const SALT_LENGTH = 64; // 512 bits

// Função para gerar chave derivada de senha
const deriveKey = (password, salt, iterations = 100000) => {
  return crypto.pbkdf2Sync(password, salt, iterations, KEY_LENGTH, 'sha512');
};

// Função para gerar salt aleatório
const generateSalt = () => {
  return crypto.randomBytes(SALT_LENGTH);
};

// Função para gerar IV aleatório
const generateIV = () => {
  return crypto.randomBytes(IV_LENGTH);
};

// Função para criptografar texto
const encrypt = (text, key, options = {}) => {
  try {
    const iv = options.iv || generateIV();
    const cipher = crypto.createCipher(ALGORITHM, key);
    cipher.setAAD(Buffer.from(options.aad || ''));
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const tag = cipher.getAuthTag();
    
    return {
      encrypted,
      iv: iv.toString('hex'),
      tag: tag.toString('hex'),
      salt: options.salt ? options.salt.toString('hex') : null
    };
  } catch (error) {
    throw new Error(`Erro na criptografia: ${error.message}`);
  }
};

// Função para descriptografar texto
const decrypt = (encryptedData, key, options = {}) => {
  try {
    const decipher = crypto.createDecipher(ALGORITHM, key);
    decipher.setAuthTag(Buffer.from(encryptedData.tag, 'hex'));
    decipher.setAAD(Buffer.from(options.aad || ''));
    
    let decrypted = decipher.update(encryptedData.encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (error) {
    throw new Error(`Erro na descriptografia: ${error.message}`);
  }
};

// Função para criptografar com senha
const encryptWithPassword = (text, password, options = {}) => {
  const salt = options.salt || generateSalt();
  const key = deriveKey(password, salt, options.iterations);
  
  return encrypt(text, key, { ...options, salt });
};

// Função para descriptografar com senha
const decryptWithPassword = (encryptedData, password, options = {}) => {
  const salt = Buffer.from(encryptedData.salt, 'hex');
  const key = deriveKey(password, salt, options.iterations);
  
  return decrypt(encryptedData, key, options);
};

// Função para gerar par de chaves RSA
const generateKeyPair = (options = {}) => {
  const { modulusLength = 2048, publicKeyEncoding, privateKeyEncoding } = options;
  
  return crypto.generateKeyPairSync('rsa', {
    modulusLength,
    publicKeyEncoding: publicKeyEncoding || {
      type: 'spki',
      format: 'pem'
    },
    privateKeyEncoding: privateKeyEncoding || {
      type: 'pkcs8',
      format: 'pem',
      cipher: 'aes-256-cbc',
      passphrase: options.passphrase
    }
  });
};

// Função para criptografar com chave pública RSA
const encryptWithPublicKey = (text, publicKey) => {
  try {
    const encrypted = crypto.publicEncrypt(publicKey, Buffer.from(text, 'utf8'));
    return encrypted.toString('base64');
  } catch (error) {
    throw new Error(`Erro na criptografia RSA: ${error.message}`);
  }
};

// Função para descriptografar com chave privada RSA
const decryptWithPrivateKey = (encryptedText, privateKey, passphrase = null) => {
  try {
    const options = passphrase ? { passphrase } : {};
    const decrypted = crypto.privateDecrypt(privateKey, options, Buffer.from(encryptedText, 'base64'));
    return decrypted.toString('utf8');
  } catch (error) {
    throw new Error(`Erro na descriptografia RSA: ${error.message}`);
  }
};

// Função para assinar dados
const sign = (data, privateKey, passphrase = null) => {
  try {
    const signer = crypto.createSign('SHA256');
    signer.update(data);
    const options = passphrase ? { passphrase } : {};
    const signature = signer.sign(privateKey, options);
    return signature.toString('base64');
  } catch (error) {
    throw new Error(`Erro na assinatura: ${error.message}`);
  }
};

// Função para verificar assinatura
const verify = (data, signature, publicKey) => {
  try {
    const verifier = crypto.createVerify('SHA256');
    verifier.update(data);
    return verifier.verify(publicKey, signature, 'base64');
  } catch (error) {
    throw new Error(`Erro na verificação: ${error.message}`);
  }
};

// Função para gerar hash seguro
const hash = (data, algorithm = 'sha256', salt = null) => {
  try {
    const hash = crypto.createHash(algorithm);
    if (salt) {
      hash.update(salt);
    }
    hash.update(data);
    return hash.digest('hex');
  } catch (error) {
    throw new Error(`Erro no hash: ${error.message}`);
  }
};

// Função para gerar hash HMAC
const hmac = (data, key, algorithm = 'sha256') => {
  try {
    const hmac = crypto.createHmac(algorithm, key);
    hmac.update(data);
    return hmac.digest('hex');
  } catch (error) {
    throw new Error(`Erro no HMAC: ${error.message}`);
  }
};

// Função para gerar token seguro
const generateSecureToken = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

// Função para gerar UUID v4
const generateUUID = () => {
  return crypto.randomUUID();
};

// Função para criptografar arquivo
const encryptFile = (fileBuffer, key, options = {}) => {
  try {
    const iv = options.iv || generateIV();
    const cipher = crypto.createCipher(ALGORITHM, key);
    cipher.setAAD(Buffer.from(options.aad || ''));
    
    const encrypted = Buffer.concat([
      cipher.update(fileBuffer),
      cipher.final()
    ]);
    
    const tag = cipher.getAuthTag();
    
    return {
      encrypted,
      iv: iv.toString('hex'),
      tag: tag.toString('hex')
    };
  } catch (error) {
    throw new Error(`Erro na criptografia de arquivo: ${error.message}`);
  }
};

// Função para descriptografar arquivo
const decryptFile = (encryptedData, key, options = {}) => {
  try {
    const decipher = crypto.createDecipher(ALGORITHM, key);
    decipher.setAuthTag(Buffer.from(encryptedData.tag, 'hex'));
    decipher.setAAD(Buffer.from(options.aad || ''));
    
    const decrypted = Buffer.concat([
      decipher.update(encryptedData.encrypted),
      decipher.final()
    ]);
    
    return decrypted;
  } catch (error) {
    throw new Error(`Erro na descriptografia de arquivo: ${error.message}`);
  }
};

// Função para criptografar objeto JSON
const encryptObject = (obj, key, options = {}) => {
  const jsonString = JSON.stringify(obj);
  return encrypt(jsonString, key, options);
};

// Função para descriptografar objeto JSON
const decryptObject = (encryptedData, key, options = {}) => {
  const jsonString = decrypt(encryptedData, key, options);
  return JSON.parse(jsonString);
};

// Função para verificar integridade de dados
const verifyIntegrity = (data, expectedHash, algorithm = 'sha256') => {
  const actualHash = hash(data, algorithm);
  return actualHash === expectedHash;
};

// Função para gerar checksum
const generateChecksum = (data, algorithm = 'md5') => {
  return hash(data, algorithm);
};

// Função para criptografar mensagem de chat
const encryptChatMessage = (message, sharedKey, options = {}) => {
  const messageData = {
    content: message.content,
    timestamp: message.timestamp || new Date().toISOString(),
    sender: message.sender,
    type: message.type || 'text',
    metadata: message.metadata || {}
  };
  
  return encryptObject(messageData, sharedKey, {
    ...options,
    aad: `chat_${message.chatId || 'private'}`
  });
};

// Função para descriptografar mensagem de chat
const decryptChatMessage = (encryptedMessage, sharedKey, chatId = 'private') => {
  return decryptObject(encryptedMessage, sharedKey, {
    aad: `chat_${chatId}`
  });
};

// Função para gerar chave compartilhada
const generateSharedKey = (user1PrivateKey, user2PublicKey, passphrase = null) => {
  try {
    // Gerar chave temporária
    const tempKey = crypto.randomBytes(32);
    
    // Criptografar com chave pública do usuário 2
    const encryptedTempKey = encryptWithPublicKey(tempKey.toString('base64'), user2PublicKey);
    
    // Assinar com chave privada do usuário 1
    const signature = sign(encryptedTempKey, user1PrivateKey, passphrase);
    
    return {
      sharedKey: tempKey.toString('hex'),
      encryptedKey: encryptedTempKey,
      signature
    };
  } catch (error) {
    throw new Error(`Erro na geração de chave compartilhada: ${error.message}`);
  }
};

// Função para verificar e extrair chave compartilhada
const extractSharedKey = (encryptedKey, signature, user1PublicKey, user2PrivateKey, passphrase = null) => {
  try {
    // Verificar assinatura
    if (!verify(encryptedKey, signature, user1PublicKey)) {
      throw new Error('Assinatura inválida');
    }
    
    // Descriptografar chave temporária
    const tempKeyBase64 = decryptWithPrivateKey(encryptedKey, user2PrivateKey, passphrase);
    const tempKey = Buffer.from(tempKeyBase64, 'base64');
    
    return tempKey.toString('hex');
  } catch (error) {
    throw new Error(`Erro na extração de chave compartilhada: ${error.message}`);
  }
};

module.exports = {
  // Funções básicas de criptografia
  encrypt,
  decrypt,
  encryptWithPassword,
  decryptWithPassword,
  
  // Funções RSA
  generateKeyPair,
  encryptWithPublicKey,
  decryptWithPrivateKey,
  
  // Funções de assinatura
  sign,
  verify,
  
  // Funções de hash
  hash,
  hmac,
  
  // Funções de geração
  generateSalt,
  generateIV,
  generateSecureToken,
  generateUUID,
  
  // Funções de arquivo
  encryptFile,
  decryptFile,
  
  // Funções de objeto
  encryptObject,
  decryptObject,
  
  // Funções de integridade
  verifyIntegrity,
  generateChecksum,
  
  // Funções específicas de chat
  encryptChatMessage,
  decryptChatMessage,
  generateSharedKey,
  extractSharedKey,
  
  // Constantes
  ALGORITHM,
  KEY_LENGTH,
  IV_LENGTH,
  TAG_LENGTH,
  SALT_LENGTH
}; 