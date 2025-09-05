const fs = require('fs').promises;
const path = require('path');

class CreativityEngine {
  constructor() {
    this.prompts = [];
    this.isInitialized = false;
  }

  async initialize() {
    console.log('✨ Inicializando Creativity Engine...');
    try {
      await this.loadPrompts();
      this.isInitialized = true;
      console.log('✅ Creativity Engine inicializado!');
    } catch (error) {
      console.error('❌ Erro ao inicializar Creativity Engine:', error);
      throw error;
    }
  }

  async loadPrompts() {
    const promptsPath = path.join(__dirname, '../knowledge/creativity/concepts.json');
    try {
      const data = await fs.readFile(promptsPath, 'utf8');
      this.prompts = JSON.parse(data);
      console.log('✅ Prompts criativos carregados');
    } catch (error) {
      this.prompts = [
        'Imagine uma solução inovadora para transporte urbano.',
        'Crie uma história a partir de um objeto cotidiano.',
        'Sugira um novo uso para um item comum.'
      ];
      console.log('⚠️ Prompts criativos padrão carregados');
    }
  }

  generateIdea(topic = 'criatividade') {
    // Geração de ideia criativa completa
    const creativeResponses = {
      'poema': this.generatePoem(topic),
      'história': this.generateStory(topic),
      'música': this.generateSong(topic),
      'conto': this.generateTale(topic),
      'verso': this.generateVerse(topic),
      'rima': this.generateRhyme(topic),
      'crie': this.generateCreative(topic),
      'invente': this.generateInvention(topic),
      'escreva': this.generateText(topic),
      'imagine': this.generateImagination(topic)
    };

    // Verificar se o tópico contém palavras-chave específicas
    const lowerTopic = topic.toLowerCase();
    for (const [key, generator] of Object.entries(creativeResponses)) {
      if (lowerTopic.includes(key)) {
        return generator;
      }
    }

    // Se não encontrar palavra específica, gerar baseado no contexto
    if (lowerTopic.includes('poema') || lowerTopic.includes('poesia')) {
      return this.generatePoem(topic);
    } else if (lowerTopic.includes('história') || lowerTopic.includes('conto')) {
      return this.generateStory(topic);
    } else if (lowerTopic.includes('música') || lowerTopic.includes('canção')) {
      return this.generateSong(topic);
    } else {
      return this.generateCreative(topic);
    }
  }

  generatePoem(topic) {
    const poems = [
      `"Sonhos de ${topic}"
      
      No silêncio da noite,
      ${topic} dança na mente,
      Como estrelas brilhantes,
      Na tela do universo.
      
      Cada pensamento é uma semente,
      Que cresce em direção ao infinito,
      ${topic} é a poesia da vida,
      Que nunca se esgota.`,

      `"Ode a ${topic}"
      
      ${topic}, companheiro fiel,
      Que ilumina meu caminho,
      Com sabedoria e beleza,
      Transformando o ordinário em extraordinário.
      
      Em cada momento contigo,
      Descubro novos horizontes,
      ${topic} é a inspiração,
      Que move minha alma.`,

      `"Canto de ${topic}"
      
      ${topic} flui como um rio,
      Carregando sonhos e esperanças,
      Em suas águas cristalinas,
      Refletindo o céu azul.
      
      Cada gota é uma história,
      Cada onda uma canção,
      ${topic} é a harmonia,
      Que conecta corações.`
    ];

    return poems[Math.floor(Math.random() * poems.length)];
  }

  generateStory(topic) {
    return `Era uma vez, em um mundo onde ${topic} era a força motriz de tudo. 

    Um jovem chamado Lucas descobriu que ${topic} não era apenas um conceito, mas uma energia viva que fluía através de todas as coisas. Com essa descoberta, ele embarcou em uma jornada extraordinária.

    Durante sua aventura, Lucas encontrou criaturas mágicas que se alimentavam de ${topic}, vilarejos onde ${topic} era celebrado em festivais coloridos, e até mesmo um ancião sábio que lhe ensinou os segredos mais profundos sobre ${topic}.

    No final de sua jornada, Lucas compreendeu que ${topic} era o elo que conectava todos os seres, e que sua missão era compartilhar esse conhecimento com o mundo.

    E assim, ${topic} se tornou não apenas uma história, mas uma realidade que transformou vidas para sempre.`;
  }

  generateSong(topic) {
    return `🎵 "${topic} - A Canção da Vida" 🎵

    [Verso 1]
    ${topic} é a melodia que canto
    Em cada manhã que amanhece
    É a harmonia que me guia
    Pelos caminhos da existência

    [Refrão]
    ${topic}, ${topic}, minha inspiração
    ${topic}, ${topic}, minha paixão
    Com você eu sou completo
    ${topic} é meu destino

    [Verso 2]
    ${topic} é a batida do meu coração
    É o ritmo da minha alma
    Em cada nota que ento
    ${topic} me faz voar

    [Refrão]
    ${topic}, ${topic}, minha inspiração
    ${topic}, ${topic}, minha paixão
    Com você eu sou completo
    ${topic} é meu destino`;
  }

  generateTale(topic) {
    return `O Conto de ${topic}

    Há muito tempo, em um reino distante, vivia um mago chamado Merlin que dedicou sua vida ao estudo de ${topic}. Dizem que ele passava dias e noites em sua torre de cristal, observando como ${topic} se manifestava na natureza.

    Um dia, uma jovem princesa chamada Aurora chegou até ele, buscando compreender o poder de ${topic}. Merlin, com olhos brilhantes de sabedoria, começou a ensiná-la os segredos que havia descoberto.

    "Veja, minha jovem", disse ele, "${topic} não é apenas uma força, mas a própria essência da criação. Está presente em cada folha que dança ao vento, em cada onda que quebra na praia, em cada estrela que brilha no céu."

    Aurora ficou maravilhada com essas palavras e, ao longo dos anos, tornou-se uma guardiã de ${topic}, protegendo seu conhecimento para as futuras gerações.

    E assim, a lenda de ${topic} continuou a ser passada de geração em geração, inspirando todos aqueles que buscavam compreender os mistérios da vida.`;
  }

  generateVerse(topic) {
    const verses = [
      `${topic} é a luz que ilumina meu caminho,
      É a força que me faz seguir em frente,
      Em cada passo que dou, ${topic} me guia,
      Transformando sonhos em realidade.`,

      `Como um rio que flui para o mar,
      ${topic} flui através de mim,
      Carregando esperanças e sonhos,
      Em direção ao infinito.`,

      `${topic} é a música do universo,
      Que ressoa em cada átomo da criação,
      É a dança eterna da vida,
      Que nunca cessa de nos inspirar.`
    ];

    return verses[Math.floor(Math.random() * verses.length)];
  }

  generateRhyme(topic) {
    const rhymes = [
      `${topic} é a chave,
      Que abre a porta da sabedoria,
      É a luz que clareia,
      O caminho da vitória.`,

      `${topic} é o fogo,
      Que aquece o coração,
      É o vento que sopra,
      Trazendo inspiração.`,

      `${topic} é a estrela,
      Que brilha no céu noturno,
      É a esperança que clareia,
      O futuro mais certo.`
    ];

    return rhymes[Math.floor(Math.random() * rhymes.length)];
  }

  generateCreative(topic) {
    return `✨ Ideia Criativa: ${topic} ✨

    Imagine um mundo onde ${topic} é a base de tudo. Uma cidade flutuante construída inteiramente com ${topic}, onde as pessoas se locomovem através de portais de ${topic}, e onde a arte é criada através da manipulação da essência de ${topic}.

    Neste universo, ${topic} não é apenas um conceito, mas uma energia viva que responde aos pensamentos e emoções. Artistas moldam ${topic} com suas mentes, criando obras que transcendem a realidade física.

    Cientistas estudam ${topic} para desvendar os segredos do universo, enquanto filósofos meditam sobre sua natureza para compreender a própria existência.

    ${topic} se torna assim não apenas uma ferramenta, mas um modo de vida, uma filosofia que transforma a maneira como vemos e interagimos com o mundo ao nosso redor.`;
  }

  generateInvention(topic) {
    return `🔧 Invenção Baseada em ${topic} 🔧

    Apresento a vocês o "${topic} Generator 3000" - uma máquina revolucionária que transforma ${topic} em energia pura e criativa.

    Como funciona:
    1. A máquina captura ${topic} do ambiente
    2. Processa e refina ${topic} através de algoritmos avançados
    3. Converte ${topic} em formas tangíveis de criatividade
    4. Distribui ${topic} processado para inspirar outros

    Aplicações:
    - Geração de ideias inovadoras
    - Criação de obras de arte únicas
    - Solução de problemas complexos
    - Inspiração para projetos criativos

    Esta invenção promete revolucionar a forma como interagimos com ${topic}, tornando-o acessível a todos que buscam inspiração e criatividade.`;
  }

  generateText(topic) {
    return `📝 Texto Criativo sobre ${topic} 📝

    ${topic} é mais do que uma simples palavra - é um conceito que transcende barreiras e conecta realidades. Quando pensamos em ${topic}, abrimos portais para mundos de possibilidades infinitas.

    Em um universo paralelo, ${topic} é a moeda de troca entre civilizações avançadas. Seres de diferentes galáxias se reúnem para compartilhar suas experiências com ${topic}, criando uma rede cósmica de conhecimento e sabedoria.

    Na Terra, ${topic} se manifesta de formas sutis mas poderosas. Está presente na música que nos emociona, na arte que nos inspira, na ciência que nos surpreende, e na tecnologia que nos conecta.

    ${topic} é o elo invisível que une passado, presente e futuro, permitindo que cada geração construa sobre os sonhos da anterior e prepare o caminho para as próximas.

    Que possamos sempre honrar ${topic} em nossas vidas, reconhecendo seu poder transformador e seu papel fundamental na evolução da consciência humana.`;
  }

  generateImagination(topic) {
    return `🌟 Imaginando ${topic} 🌟

    Feche os olhos e imagine um mundo onde ${topic} é a força motriz de tudo. Visualize ${topic} como uma energia luminosa que flui através de todas as coisas, conectando cada ser vivo em uma rede de consciência compartilhada.

    Imagine ${topic} como um jardim flutuante no espaço, onde plantas de ${topic} crescem em todas as direções, suas raízes se estendendo através do vácuo cósmico, absorvendo a sabedoria de milhares de civilizações.

    Veja ${topic} como um oceano de possibilidades, onde cada onda carrega uma nova ideia, cada corrente transporta um novo conceito, e cada maré revela um novo horizonte de compreensão.

    Sinta ${topic} como uma música que nunca termina, uma sinfonia eterna que ressoa através de todas as dimensões, harmonizando os corações de todos os seres que têm a sorte de experimentá-la.

    ${topic} não é apenas um conceito - é a própria essência da imaginação humana, o combustível que alimenta nossos sonhos mais audaciosos e nossas aspirações mais elevadas.`;
  }

  generateVariations(idea, n = 3) {
    const variations = [];
    for (let i = 0; i < n; i++) {
      variations.push(`${idea} (variação ${i + 1})`);
    }
    return variations;
  }

  associateFreely(concept) {
    const associations = ['arte', 'tecnologia', 'natureza', 'emoção', 'movimento'];
    return associations.map(a => `${concept} + ${a}`);
  }

  getStats() {
    return {
      prompts: this.prompts.length,
      isInitialized: this.isInitialized
    };
  }
}

module.exports = CreativityEngine; 