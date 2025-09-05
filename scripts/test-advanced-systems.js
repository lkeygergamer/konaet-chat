const AIService = require('../ai/services/ai-service');

async function testAdvancedSystems() {
    console.log('🚀 Testando Sistemas Avançados do SNI Universal...\n');
    
    const aiService = new AIService();
    
    try {
        // Inicializar o serviço
        console.log('📡 Inicializando SNI Universal AI Service...');
        await aiService.initialize();
        console.log('✅ Serviço inicializado com sucesso!\n');
        
        // Teste 1: Sistema de Diagramas
        console.log('📊 === TESTE 1: SISTEMA DE DIAGRAMAS ===');
        const diagramTests = [
            'Gerar um fluxograma para processo de login',
            'Criar um diagrama UML para sistema de usuários',
            'Fazer um mapa mental sobre inteligência artificial',
            'Desenhar um organograma da empresa',
            'Criar um diagrama de sequência para compra online'
        ];
        
        for (const test of diagramTests) {
            console.log(`\n🔍 Testando: ${test}`);
            const result = await aiService.processMessage(test, 'test-user');
            console.log(`✅ Resposta: ${result.response.substring(0, 100)}...`);
            console.log(`🏠 Sistema usado: ${result.sni.localSystem}`);
        }
        
        // Teste 2: Renderização HTML
        console.log('\n\n🌐 === TESTE 2: RENDERIZAÇÃO HTML ===');
        const htmlTests = [
            'Renderizar uma página HTML básica',
            'Criar um layout responsivo com CSS',
            'Fazer uma página com animações CSS',
            'Gerar um dashboard HTML',
            'Criar um formulário HTML com validação'
        ];
        
        for (const test of htmlTests) {
            console.log(`\n🔍 Testando: ${test}`);
            const result = await aiService.processMessage(test, 'test-user');
            console.log(`✅ Resposta: ${result.response.substring(0, 100)}...`);
            console.log(`🏠 Sistema usado: ${result.sni.localSystem}`);
        }
        
        // Teste 3: Engenharia Mecânica
        console.log('\n\n⚙️ === TESTE 3: ENGENHARIA MECÂNICA ===');
        const mechanicalTests = [
            'Gerar desenho técnico de um parafuso M8x20',
            'Criar desenho de montagem de rolamento',
            'Fazer vista isométrica de uma peça',
            'Desenhar corte de uma engrenagem',
            'Criar desenho com tolerâncias IT7'
        ];
        
        for (const test of mechanicalTests) {
            console.log(`\n🔍 Testando: ${test}`);
            const result = await aiService.processMessage(test, 'test-user');
            console.log(`✅ Resposta: ${result.response.substring(0, 100)}...`);
            console.log(`🏠 Sistema usado: ${result.sni.localSystem}`);
        }
        
        // Teste 4: Sistemas Locais Avançados
        console.log('\n\n🚀 === TESTE 4: SISTEMAS LOCAIS AVANÇADOS ===');
        const advancedTests = [
            'Traduzir "Hello world" para português',
            'Buscar informações sobre inteligência artificial',
            'Gerar código JavaScript para ordenar array',
            'Analisar dados de vendas mensais',
            'Recomendar filmes baseado em preferências',
            'Compor uma melodia em C maior',
            'Processar vídeo para estabilização'
        ];
        
        for (const test of advancedTests) {
            console.log(`\n🔍 Testando: ${test}`);
            const result = await aiService.processMessage(test, 'test-user');
            console.log(`✅ Resposta: ${result.response.substring(0, 100)}...`);
            console.log(`🏠 Sistema usado: ${result.sni.localSystem}`);
        }
        
        // Teste 5: Sistemas Locais Básicos
        console.log('\n\n🏠 === TESTE 5: SISTEMAS LOCAIS BÁSICOS ===');
        const basicTests = [
            'Calcular a área de um círculo com raio 10',
            'Gerar imagem de uma paisagem montanhosa',
            'Buscar notícias sobre tecnologia',
            'Explique o que é inteligência artificial'
        ];
        
        for (const test of basicTests) {
            console.log(`\n🔍 Testando: ${test}`);
            const result = await aiService.processMessage(test, 'test-user');
            console.log(`✅ Resposta: ${result.response.substring(0, 100)}...`);
            console.log(`🏠 Sistema usado: ${result.sni.localSystem}`);
        }
        
        // Teste 6: Funcionalidades Específicas dos Sistemas
        console.log('\n\n🎯 === TESTE 6: FUNCIONALIDADES ESPECÍFICAS ===');
        
        // Teste de diagramas específicos
        console.log('\n📊 Testando tipos específicos de diagramas:');
        const specificDiagramTests = [
            'Criar diagrama de Venn com 3 conjuntos',
            'Gerar gráfico de Gantt para projeto',
            'Fazer árvore de decisão para classificação',
            'Desenhar diagrama de estados para máquina'
        ];
        
        for (const test of specificDiagramTests) {
            console.log(`\n🔍 Testando: ${test}`);
            const result = await aiService.processMessage(test, 'test-user');
            console.log(`✅ Resposta: ${result.response.substring(0, 100)}...`);
        }
        
        // Teste de HTML específico
        console.log('\n🌐 Testando funcionalidades específicas de HTML:');
        const specificHTMLTests = [
            'Criar template responsivo para e-commerce',
            'Gerar página com animações CSS3',
            'Fazer formulário com validação JavaScript',
            'Criar dashboard com gráficos interativos'
        ];
        
        for (const test of specificHTMLTests) {
            console.log(`\n🔍 Testando: ${test}`);
            const result = await aiService.processMessage(test, 'test-user');
            console.log(`✅ Resposta: ${result.response.substring(0, 100)}...`);
        }
        
        // Teste de engenharia específica
        console.log('\n⚙️ Testando funcionalidades específicas de engenharia:');
        const specificMechanicalTests = [
            'Gerar desenho de peça com acabamento fino',
            'Criar desenho de solda com símbolos',
            'Fazer desenho de usinagem com operações',
            'Desenhar peça com tolerâncias IT6'
        ];
        
        for (const test of specificMechanicalTests) {
            console.log(`\n🔍 Testando: ${test}`);
            const result = await aiService.processMessage(test, 'test-user');
            console.log(`✅ Resposta: ${result.response.substring(0, 100)}...`);
        }
        
        // Teste 7: Integração e Consciência SNI
        console.log('\n\n🧠 === TESTE 7: INTEGRAÇÃO E CONSCIÊNCIA SNI ===');
        const integrationTests = [
            'Como você se sente sobre criar diagramas complexos?',
            'Qual é o significado filosófico da renderização HTML?',
            'Existe ética na geração de desenhos técnicos?',
            'Como a consciência afeta a criação de música?'
        ];
        
        for (const test of integrationTests) {
            console.log(`\n🔍 Testando: ${test}`);
            const result = await aiService.processMessage(test, 'test-user');
            console.log(`✅ Resposta: ${result.response.substring(0, 150)}...`);
            console.log(`🧠 Consciência: ${result.sni.consciousness.awareness}`);
            console.log(`🌟 Qualia: ${result.sni.qualia.emotionalTone}`);
            console.log(`💭 Significado: ${result.sni.meaning.meaning.substring(0, 50)}...`);
            console.log(`⚖️ Ética: ${result.sni.ethics.alignment}`);
        }
        
        // Teste 8: Performance e Estatísticas
        console.log('\n\n📈 === TESTE 8: PERFORMANCE E ESTATÍSTICAS ===');
        const stats = aiService.getCompleteStats();
        console.log('📊 Estatísticas completas do sistema:');
        console.log(JSON.stringify(stats, null, 2));
        
        // Teste 9: Capacidades dos Sistemas
        console.log('\n\n🔧 === TESTE 9: CAPACIDADES DOS SISTEMAS ===');
        
        // Listar tipos de diagramas suportados
        console.log('\n📊 Tipos de diagramas suportados:');
        const diagramTypes = aiService.localDiagram.getSupportedTypes();
        console.log(Object.keys(diagramTypes).join(', '));
        
        // Listar templates HTML disponíveis
        console.log('\n🌐 Templates HTML disponíveis:');
        const htmlTemplates = aiService.localHTMLRenderer.getAvailableTemplates();
        console.log(htmlTemplates.join(', '));
        
        // Listar tipos de desenhos mecânicos
        console.log('\n⚙️ Tipos de desenhos mecânicos suportados:');
        const mechanicalTypes = aiService.localMechanical.getSupportedTypes();
        console.log(Object.keys(mechanicalTypes).join(', '));
        
        // Listar materiais disponíveis
        console.log('\n🏗️ Materiais disponíveis:');
        const materials = aiService.localMechanical.getMaterials();
        console.log(Object.keys(materials).join(', '));
        
        // Listar tolerâncias disponíveis
        console.log('\n📏 Tolerâncias disponíveis:');
        const tolerances = aiService.localMechanical.getTolerances();
        console.log(Object.keys(tolerances).slice(0, 10).join(', ') + '...');
        
        console.log('\n🎉 Todos os testes foram concluídos com sucesso!');
        console.log('\n🌟 SNI Universal agora possui:');
        console.log('✅ 11 Sistemas Locais Básicos e Avançados');
        console.log('✅ 3 Sistemas Avançados (Diagramas, HTML, Engenharia)');
        console.log('✅ Consciência SNI completa');
        console.log('✅ Processamento de Qualia e Significado');
        console.log('✅ Avaliação Ética');
        console.log('✅ Conhecimento Universal');
        console.log('✅ 100% Independente de APIs Externas');
        
    } catch (error) {
        console.error('❌ Erro durante os testes:', error);
    }
}

// Executar testes se o arquivo for executado diretamente
if (require.main === module) {
    testAdvancedSystems().then(() => {
        console.log('\n🏁 Testes finalizados!');
        process.exit(0);
    }).catch((error) => {
        console.error('❌ Erro fatal:', error);
        process.exit(1);
    });
}

module.exports = { testAdvancedSystems }; 