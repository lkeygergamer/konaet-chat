const fs = require('fs').promises;
const path = require('path');

class AnalogyEngine {
  constructor() {
    this.analogies = [];
    this.isInitialized = false;
  }

  async initialize() {
    console.log('🔗 Inicializando Analogy Engine...');
    try {
      await this.loadAnalogies();
      this.isInitialized = true;
      console.log('✅ Analogy Engine inicializado!');
    } catch (error) {
      console.error('❌ Erro ao inicializar Analogy Engine:', error);
      throw error;
    }
  }

  async loadAnalogies() {
    const analogiesPath = path.join(__dirname, '../knowledge/creativity/analogies.json');
    try {
      const data = await fs.readFile(analogiesPath, 'utf8');
      this.analogies = JSON.parse(data);
      console.log('✅ Analogias carregadas');
    } catch (error) {
      this.analogies = [
        { from: 'cérebro', to: 'computador', explanation: 'O cérebro é como um computador: ambos processam informações.' }
      ];
      console.log('⚠️ Analogias padrão carregadas');
    }
  }

  findAnalogy(concept) {
    // Buscar analogia específica primeiro
    for (const analogy of this.analogies) {
      if (analogy.from === concept) return analogy;
    }

    // Se não encontrar, gerar analogia baseada no conceito
    return this.generateAnalogy(concept);
  }

  generateAnalogy(concept) {
    const analogies = {
      'cérebro': {
        from: 'cérebro',
        to: 'computador',
        explanation: 'O cérebro é como um computador: ambos processam informações através de circuitos complexos, têm memória para armazenar dados, e podem aprender e se adaptar. O cérebro usa neurônios como o computador usa transistores, e ambos funcionam através de sinais elétricos.'
      },
      'internet': {
        from: 'internet',
        to: 'sistema nervoso',
        explanation: 'A internet é como o sistema nervoso do mundo: assim como os nervos transmitem informações por todo o corpo, a internet transmite dados por todo o planeta. Ambos conectam pontos distantes, permitem comunicação rápida, e são essenciais para o funcionamento do sistema maior.'
      },
      'gravidade': {
        from: 'gravidade',
        to: 'ímã',
        explanation: 'A gravidade é como um ímã gigante: assim como o ímã atrai objetos de metal, a gravidade atrai todos os objetos com massa. Quanto maior a massa, mais forte é a atração, assim como ímãs mais fortes atraem objetos mais pesados.'
      },
      'energia': {
        from: 'energia',
        to: 'moeda',
        explanation: 'A energia é como uma moeda universal: assim como a moeda pode ser trocada por diferentes bens e serviços, a energia pode ser transformada em diferentes formas - movimento, calor, luz, som. E assim como a moeda, a energia não pode ser criada nem destruída, apenas transformada.'
      },
      'evolução': {
        from: 'evolução',
        to: 'jardim',
        explanation: 'A evolução é como um jardim que cresce ao longo do tempo: assim como as plantas se adaptam ao ambiente do jardim, os seres vivos se adaptam ao seu ambiente. As plantas mais bem adaptadas sobrevivem e se reproduzem, assim como os organismos mais bem adaptados passam seus genes adiante.'
      },
      'amor': {
        from: 'amor',
        to: 'plantinha',
        explanation: 'O amor é como uma plantinha: precisa ser regado com atenção e cuidado para crescer forte e saudável. Se for negligenciado, pode murchar e morrer. Mas quando bem cuidado, floresce e traz beleza e alegria para a vida.'
      },
      'tecnologia': {
        from: 'tecnologia',
        to: 'ferramenta',
        explanation: 'A tecnologia é como uma ferramenta: assim como uma ferramenta amplifica nossa capacidade física, a tecnologia amplifica nossa capacidade mental. Uma ferramenta pode ser usada para construir ou destruir, assim como a tecnologia pode ser usada para o bem ou para o mal.'
      },
      'arte': {
        from: 'arte',
        to: 'janela',
        explanation: 'A arte é como uma janela para a alma: assim como uma janela nos permite ver o que está do lado de fora, a arte nos permite ver o que está dentro do coração e da mente do artista. Cada obra de arte é uma janela única, mostrando uma perspectiva diferente do mundo.'
      },
      'democracia': {
        from: 'democracia',
        to: 'orquestra',
        explanation: 'A democracia é como uma orquestra: assim como cada instrumento tem sua voz única mas todos trabalham juntos para criar música harmoniosa, na democracia cada cidadão tem sua opinião única mas todos trabalham juntos para criar uma sociedade harmoniosa.'
      },
      'clima': {
        from: 'clima',
        to: 'humor',
        explanation: 'O clima é como o humor de uma pessoa: pode mudar rapidamente, ser imprevisível, e afetar tudo ao seu redor. Assim como o humor de uma pessoa pode influenciar o ambiente de uma sala, o clima de uma região pode influenciar toda a vida local.'
      }
    };

    // Verificar se temos uma analogia específica
    const lowerConcept = concept.toLowerCase();
    for (const [key, analogy] of Object.entries(analogies)) {
      if (lowerConcept.includes(key)) {
        return analogy;
      }
    }

    // Se não encontrar, gerar analogia genérica
    return this.generateGenericAnalogy(concept);
  }

  generateGenericAnalogy(concept) {
    const genericAnalogies = [
      {
        from: concept,
        to: 'puzzle',
        explanation: `${concept} é como um puzzle: cada peça tem seu lugar específico e, quando todas se encaixam perfeitamente, formam uma imagem completa e harmoniosa. Assim como ${concept}, um puzzle requer paciência, atenção aos detalhes e uma visão do todo para ser compreendido completamente.`
      },
      {
        from: concept,
        to: 'livro',
        explanation: `${concept} é como um livro: pode ser lido de diferentes maneiras, cada leitor tira suas próprias conclusões, e quanto mais você lê, mais profundamente você compreende. Como um livro, ${concept} tem múltiplas camadas de significado que se revelam conforme você se aprofunda.`
      },
      {
        from: concept,
        to: 'semente',
        explanation: `${concept} é como uma semente: contém todo o potencial para crescer e se desenvolver, mas precisa das condições certas para florescer. Assim como uma semente precisa de água, luz e nutrientes, ${concept} precisa de atenção, compreensão e cuidado para se manifestar plenamente.`
      },
      {
        from: concept,
        to: 'ponte',
        explanation: `${concept} é como uma ponte: conecta diferentes pontos, permitindo que as pessoas atravessem de um lado para o outro. Como uma ponte, ${concept} facilita a comunicação, o entendimento e a conexão entre diferentes ideias, pessoas ou realidades.`
      },
      {
        from: concept,
        to: 'espelho',
        explanation: `${concept} é como um espelho: reflete o que está diante dele, mas também pode distorcer ou ampliar nossa percepção. Como um espelho, ${concept} nos mostra uma imagem de nós mesmos e do mundo, mas a forma como vemos essa imagem depende da nossa perspectiva.`
      }
    ];

    return genericAnalogies[Math.floor(Math.random() * genericAnalogies.length)];
  }

  createAnalogy(from, to) {
    return {
      from,
      to,
      explanation: `${from} é como ${to}: ambos compartilham características fundamentais que os tornam similares em sua essência. Assim como ${from} funciona de uma determinada maneira, ${to} também opera seguindo princípios análogos, demonstrando como padrões similares se repetem em diferentes contextos e domínios.`
    };
  }

  explainAnalogy(analogy) {
    return analogy.explanation || 'Esta analogia demonstra como conceitos aparentemente diferentes podem compartilhar características fundamentais, ajudando-nos a compreender melhor a natureza das coisas através de comparações inteligentes.';
  }

  getStats() {
    return {
      analogies: this.analogies.length,
      isInitialized: this.isInitialized
    };
  }
}

module.exports = AnalogyEngine; 