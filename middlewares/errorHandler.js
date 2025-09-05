// Middleware de tratamento de erros
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log do erro
  console.error('Erro:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    timestamp: new Date().toISOString()
  });

  // Erro de validação do Mongoose
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = {
      message: `Erro de validação: ${message}`,
      statusCode: 400
    };
  }

  // Erro de cast do Mongoose (ID inválido)
  if (err.name === 'CastError') {
    const message = 'Recurso não encontrado';
    error = {
      message,
      statusCode: 404
    };
  }

  // Erro de duplicação do Mongoose
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const message = `${field} já existe`;
    error = {
      message,
      statusCode: 400
    };
  }

  // Erro de JWT
  if (err.name === 'JsonWebTokenError') {
    const message = 'Token inválido';
    error = {
      message,
      statusCode: 401
    };
  }

  // Erro de JWT expirado
  if (err.name === 'TokenExpiredError') {
    const message = 'Token expirado';
    error = {
      message,
      statusCode: 401
    };
  }

  // Erro de sintaxe JSON
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    const message = 'JSON inválido';
    error = {
      message,
      statusCode: 400
    };
  }

  // Erro de limite de upload
  if (err.code === 'LIMIT_FILE_SIZE') {
    const message = 'Arquivo muito grande';
    error = {
      message,
      statusCode: 400
    };
  }

  // Erro de tipo de arquivo não permitido
  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    const message = 'Tipo de arquivo não permitido';
    error = {
      message,
      statusCode: 400
    };
  }

  // Erro de conexão com banco de dados
  if (err.name === 'MongoNetworkError' || err.name === 'MongoTimeoutError') {
    const message = 'Erro de conexão com o banco de dados';
    error = {
      message,
      statusCode: 503
    };
  }

  // Erro de operação não autorizada
  if (err.name === 'MongoError' && err.code === 13) {
    const message = 'Operação não autorizada';
    error = {
      message,
      statusCode: 403
    };
  }

  // Erro de timeout
  if (err.name === 'TimeoutError') {
    const message = 'Tempo limite excedido';
    error = {
      message,
      statusCode: 408
    };
  }

  // Erro de rate limiting
  if (err.status === 429) {
    const message = 'Muitas requisições. Tente novamente mais tarde.';
    error = {
      message,
      statusCode: 429
    };
  }

  // Erro de CORS
  if (err.message && err.message.includes('CORS')) {
    const message = 'Erro de CORS';
    error = {
      message,
      statusCode: 403
    };
  }

  // Erro de arquivo não encontrado
  if (err.code === 'ENOENT') {
    const message = 'Arquivo não encontrado';
    error = {
      message,
      statusCode: 404
    };
  }

  // Erro de permissão de arquivo
  if (err.code === 'EACCES') {
    const message = 'Permissão negada';
    error = {
      message,
      statusCode: 403
    };
  }

  // Erro de espaço em disco
  if (err.code === 'ENOSPC') {
    const message = 'Espaço em disco insuficiente';
    error = {
      message,
      statusCode: 507
    };
  }

  // Erro de memória
  if (err.name === 'RangeError' && err.message.includes('Maximum call stack size exceeded')) {
    const message = 'Erro de memória';
    error = {
      message,
      statusCode: 500
    };
  }

  // Erro de tipo
  if (err instanceof TypeError) {
    const message = 'Erro de tipo';
    error = {
      message,
      statusCode: 400
    };
  }

  // Erro de referência
  if (err instanceof ReferenceError) {
    const message = 'Erro de referência';
    error = {
      message,
      statusCode: 500
    };
  }

  // Erro de URI
  if (err instanceof URIError) {
    const message = 'URI inválida';
    error = {
      message,
      statusCode: 400
    };
  }

  // Erro de sintaxe
  if (err instanceof SyntaxError) {
    const message = 'Erro de sintaxe';
    error = {
      message,
      statusCode: 400
    };
  }

  // Erro de avaliação
  if (err instanceof EvalError) {
    const message = 'Erro de avaliação';
    error = {
      message,
      statusCode: 500
    };
  }

  // Erro de range
  if (err instanceof RangeError) {
    const message = 'Valor fora do intervalo permitido';
    error = {
      message,
      statusCode: 400
    };
  }

  // Definir status code padrão se não estiver definido
  const statusCode = error.statusCode || err.statusCode || 500;

  // Definir mensagem padrão se não estiver definida
  const message = error.message || err.message || 'Erro interno do servidor';

  // Resposta de erro
  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && {
      stack: err.stack,
      details: {
        name: err.name,
        code: err.code,
        url: req.url,
        method: req.method,
        timestamp: new Date().toISOString()
      }
    })
  });
};

// Middleware para capturar erros assíncronos
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Middleware para capturar erros não tratados
const unhandledErrorHandler = (err, req, res, next) => {
  console.error('Erro não tratado:', err);
  
  res.status(500).json({
    success: false,
    message: 'Erro interno do servidor',
    ...(process.env.NODE_ENV === 'development' && {
      error: err.message,
      stack: err.stack
    })
  });
};

// Middleware para capturar erros de rejeição de promessa
const unhandledRejectionHandler = (reason, promise) => {
  console.error('Rejeição de promessa não tratada:', {
    reason,
    promise,
    timestamp: new Date().toISOString()
  });
};

// Middleware para capturar erros de exceção não capturada
const uncaughtExceptionHandler = (err, origin) => {
  console.error('Exceção não capturada:', {
    error: err,
    origin,
    timestamp: new Date().toISOString()
  });
  
  // Em produção, você pode querer fazer log em um arquivo ou serviço externo
  process.exit(1);
};

// Middleware para capturar erros de timeout
const timeoutHandler = (timeout = 30000) => {
  return (req, res, next) => {
    const timer = setTimeout(() => {
      const error = new Error('Tempo limite excedido');
      error.statusCode = 408;
      next(error);
    }, timeout);

    res.on('finish', () => {
      clearTimeout(timer);
    });

    next();
  };
};

// Middleware para capturar erros de memória
const memoryErrorHandler = () => {
  return (req, res, next) => {
    const used = process.memoryUsage();
    const maxHeapSize = 1024 * 1024 * 1024; // 1GB
    
    if (used.heapUsed > maxHeapSize) {
      const error = new Error('Memória insuficiente');
      error.statusCode = 507;
      next(error);
    }
    
    next();
  };
};

// Middleware para capturar erros de validação de entrada
const inputValidationErrorHandler = (err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'JSON inválido'
    });
  }
  
  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      message: 'Payload muito grande'
    });
  }
  
  next(err);
};

// Middleware para capturar erros de CORS
const corsErrorHandler = (err, req, res, next) => {
  if (err.message && err.message.includes('CORS')) {
    return res.status(403).json({
      success: false,
      message: 'Erro de CORS'
    });
  }
  
  next(err);
};

// Middleware para capturar erros de rate limiting
const rateLimitErrorHandler = (err, req, res, next) => {
  if (err.status === 429) {
    return res.status(429).json({
      success: false,
      message: 'Muitas requisições. Tente novamente mais tarde.',
      retryAfter: err.headers?.['retry-after'] || 60
    });
  }
  
  next(err);
};

// Função para formatar erro para log
const formatErrorForLog = (err, req) => {
  return {
    message: err.message,
    stack: err.stack,
    name: err.name,
    code: err.code,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    userId: req.user?._id,
    timestamp: new Date().toISOString(),
    headers: req.headers,
    body: req.body,
    query: req.query,
    params: req.params
  };
};

// Função para enviar erro para serviço externo (exemplo)
const sendErrorToExternalService = async (errorData) => {
  try {
    // Aqui você pode implementar o envio para serviços como Sentry, LogRocket, etc.
    console.log('Enviando erro para serviço externo:', errorData);
    
    // Exemplo com fetch (se disponível)
    // await fetch('https://api.sentry.io/...', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(errorData)
    // });
  } catch (error) {
    console.error('Erro ao enviar para serviço externo:', error);
  }
};

module.exports = {
  errorHandler,
  asyncHandler,
  unhandledErrorHandler,
  unhandledRejectionHandler,
  uncaughtExceptionHandler,
  timeoutHandler,
  memoryErrorHandler,
  inputValidationErrorHandler,
  corsErrorHandler,
  rateLimitErrorHandler,
  formatErrorForLog,
  sendErrorToExternalService
}; 