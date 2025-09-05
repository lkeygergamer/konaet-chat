#!/bin/bash
# Script de Deploy do Modelo Konaet Phi-3 Enhanced

echo "🚀 Iniciando deploy do modelo..."

# Verificar dependências
node --version
npm --version

# Instalar dependências
npm install

# Carregar modelo
echo "📦 Carregando modelo..."
node -e "
const Phi3TrainingPipeline = require('./scripts/phi3-training-pipeline');
const pipeline = new Phi3TrainingPipeline();
pipeline.initialize().then(() => {
  console.log('✅ Modelo carregado com sucesso');
  console.log('🌐 Servidor pronto para receber requisições');
});
"

echo "✅ Deploy concluído!"
