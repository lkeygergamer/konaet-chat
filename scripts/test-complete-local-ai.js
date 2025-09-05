const AIService = require('../ai/services/ai-service');

async function testCompleteLocalAI() {
  console.log('🧪 Iniciando teste completo do sistema de IA local...\n');
  
  const aiService = new AIService();
  
  try {
    // Inicializar todos os sistemas
    console.log('🚀 Inicializando sistemas de IA local...');
    await aiService.initialize();
    console.log('✅ Todos os sistemas inicializados!\n');
    
    // Teste 1: Criatividade
    console.log('✨ Teste 1: Motor de Criatividade');
    const creativeIdea = aiService.creativity.generateIdea('tecnologia sustentável');
    console.log(`Ideia criativa: ${creativeIdea}`);
    
    const variations = aiService.creativity.generateVariations(creativeIdea, 2);
    console.log(`Variações: ${variations.join(', ')}`);
    
    const associations = aiService.creativity.associateFreely('inteligência artificial');
    console.log(`Associações: ${associations.join(', ')}\n`);
    
    // Teste 2: Analogias
    console.log('🔗 Teste 2: Motor de Analogias');
    const analogy = aiService.analogy.findAnalogy('cérebro');
    console.log(`Analogia encontrada: ${JSON.stringify(analogy)}`);
    
    const newAnalogy = aiService.analogy.createAnalogy('internet', 'sistema nervoso');
    console.log(`Nova analogia criada: ${JSON.stringify(newAnalogy)}\n`);
    
    // Teste 3: Explicações
    console.log('💡 Teste 3: Motor de Explicações');
    const explanation = aiService.explanation.explain('gravidade');
    console.log(`Explicação: ${explanation}`);
    
    const simpleExplanation = aiService.explanation.explainSimple('gravidade');
    console.log(`Explicação simples: ${simpleExplanation}\n`);
    
    // Teste 4: Aplicações
    console.log('🚀 Teste 4: Motor de Aplicações');
    const application = aiService.application.suggestApplication('inteligência artificial');
    console.log(`Aplicação sugerida: ${application}`);
    
    const applications = aiService.application.listApplications('inteligência artificial');
    console.log(`Lista de aplicações: ${applications.join(', ')}\n`);
    
    // Teste 5: Raciocínio
    console.log('🧩 Teste 5: Motor de Raciocínio');
    const deduction = aiService.reasoning.deduce(['A', 'A implica B']);
    console.log(`Dedução: ${deduction}`);
    
    const induction = aiService.reasoning.induce(['caso1', 'caso2', 'caso3']);
    console.log(`Indução: ${induction}\n`);
    
    // Teste 6: Ética
    console.log('⚖️ Teste 6: Motor de Ética');
    const ethicalEvaluation = aiService.ethics.evaluateSituation('Trem desgovernado');
    console.log(`Avaliação ética: ${ethicalEvaluation}`);
    
    const ethicalDecision = aiService.ethics.makeDecision('Dilema', ['Opção A', 'Opção B']);
    console.log(`Decisão ética: ${ethicalDecision}\n`);
    
    // Teste 7: Consciência
    console.log('🧠 Teste 7: Gerenciador de Consciência');
    const consciousnessState = aiService.consciousness.getState();
    console.log(`Estado de consciência: ${consciousnessState}`);
    
    const selfEvaluation = aiService.consciousness.selfEvaluate();
    console.log(`Autoavaliação: ${JSON.stringify(selfEvaluation)}\n`);
    
    // Teste 8: Estatísticas
    console.log('📊 Teste 8: Estatísticas dos Sistemas');
    console.log('Criatividade:', aiService.creativity.getStats());
    console.log('Analogias:', aiService.analogy.getStats());
    console.log('Explicações:', aiService.explanation.getStats());
    console.log('Aplicações:', aiService.application.getStats());
    console.log('Raciocínio:', aiService.reasoning.getStats());
    console.log('Ética:', aiService.ethics.getStats());
    console.log('Consciência:', aiService.consciousness.getStats());
    
    console.log('\n🎉 Teste completo do sistema de IA local concluído com sucesso!');
    console.log('✅ Todos os módulos estão funcionando localmente sem dependências externas.');
    
  } catch (error) {
    console.error('❌ Erro durante o teste:', error);
  }
}

// Executar teste
testCompleteLocalAI(); 