const fs = require('fs').promises;
const path = require('path');

class ExplanationEngine {
  constructor() {
    this.explanations = [];
    this.isInitialized = false;
  }

  async initialize() {
    console.log('💡 Inicializando Explanation Engine...');
    try {
      await this.loadExplanations();
      this.isInitialized = true;
      console.log('✅ Explanation Engine inicializado!');
    } catch (error) {
      console.error('❌ Erro ao inicializar Explanation Engine:', error);
      throw error;
    }
  }

  async loadExplanations() {
    const explanationsPath = path.join(__dirname, '../knowledge/creativity/concepts.json');
    try {
      const data = await fs.readFile(explanationsPath, 'utf8');
      this.explanations = JSON.parse(data);
      console.log('✅ Explicações carregadas');
    } catch (error) {
      this.explanations = [
        { concept: 'gravidade', explanation: 'A gravidade é a força que atrai objetos para o centro da Terra.' }
      ];
      console.log('⚠️ Explicações padrão carregadas');
    }
  }

  explain(concept = 'conceito') {
    // Buscar explicação específica primeiro
    for (const exp of this.explanations) {
      if (exp.concept === concept) return exp.explanation;
    }

    // Se não encontrar, gerar explicação baseada no conceito
    return this.generateExplanation(concept);
  }

  generateExplanation(concept) {
    const explanations = {
      'gravidade': `A gravidade é uma das quatro forças fundamentais da natureza. É a força que atrai todos os objetos com massa uns para os outros. Na Terra, a gravidade nos mantém presos ao solo e faz com que os objetos caiam quando soltos. Isaac Newton descreveu a gravidade como uma força que atua à distância, e Einstein mostrou que ela é na verdade uma curvatura do espaço-tempo causada pela presença de massa e energia. Sem gravidade, não teríamos planetas orbitando estrelas, nem galáxias se formando no universo.`,

      'inteligência artificial': `A Inteligência Artificial (IA) é um campo da ciência da computação que busca criar sistemas capazes de realizar tarefas que normalmente requerem inteligência humana. Isso inclui aprendizado, raciocínio, percepção, resolução de problemas e tomada de decisões. A IA pode ser dividida em IA fraca (específica para tarefas) e IA forte (inteligência geral). Atualmente, usamos IA em reconhecimento de voz, processamento de linguagem natural, carros autônomos, diagnósticos médicos e muito mais. A IA está transformando nossa sociedade e promete revolucionar praticamente todos os setores da economia.`,

      'energia': `Energia é a capacidade de realizar trabalho ou causar mudanças. É uma das grandezas mais fundamentais da física e não pode ser criada nem destruída, apenas transformada de uma forma para outra. Existem várias formas de energia: cinética (movimento), potencial (posição), térmica (calor), elétrica, nuclear, química e outras. A energia é essencial para toda a vida na Terra - as plantas capturam energia solar através da fotossíntese, e todos os seres vivos dependem dessa energia para sobreviver. Na sociedade moderna, a energia é crucial para transporte, indústria, comunicação e praticamente todas as atividades humanas.`,

      'internet': `A internet é uma rede global de computadores conectados que permite a troca de informações e comunicação em tempo real. Surgiu como um projeto militar dos EUA na década de 1960 e evoluiu para se tornar a maior rede de comunicação da história. A internet funciona através de protocolos padronizados que permitem que diferentes tipos de dispositivos se comuniquem. Ela revolucionou a forma como trabalhamos, aprendemos, nos comunicamos e nos divertimos. Hoje, a internet é essencial para o funcionamento da sociedade moderna, conectando bilhões de pessoas e dispositivos ao redor do mundo.`,

      'clima': `O clima é o padrão médio de condições meteorológicas em uma região ao longo de um período longo de tempo (geralmente 30 anos ou mais). Diferente do tempo, que se refere às condições atmosféricas em um momento específico, o clima inclui temperatura, umidade, pressão atmosférica, ventos e precipitação. O clima da Terra é influenciado por fatores como latitude, altitude, proximidade com oceanos, correntes marítimas e atividades humanas. As mudanças climáticas, causadas principalmente pela emissão de gases do efeito estufa, estão alterando os padrões climáticos globais e representam um dos maiores desafios da humanidade.`,

      'evolução': `A evolução é o processo pelo qual as espécies mudam ao longo do tempo através da seleção natural e outros mecanismos. Charles Darwin propôs a teoria da evolução, que explica como organismos com características vantajosas têm maior probabilidade de sobreviver e reproduzir, passando essas características para as próximas gerações. A evolução é responsável pela incrível diversidade de vida na Terra, desde bactérias microscópicas até baleias gigantes. É um processo lento que ocorre ao longo de milhões de anos, mas é fundamental para entender a história da vida e a origem das espécies, incluindo a nossa própria.`,

      'democracia': `A democracia é um sistema político onde o poder é exercido pelo povo, seja diretamente ou através de representantes eleitos. Em uma democracia, todos os cidadãos têm direitos iguais e podem participar das decisões políticas através do voto. Os princípios fundamentais da democracia incluem a liberdade de expressão, a separação de poderes, o estado de direito e a proteção dos direitos humanos. A democracia moderna surgiu na Grécia antiga e evoluiu ao longo dos séculos. Embora seja considerada o melhor sistema político disponível, a democracia enfrenta desafios como a desinformação, a polarização política e a apatia dos eleitores.`,

      'amor': `O amor é uma das emoções mais complexas e poderosas que os seres humanos experimentam. Pode ser definido como um sentimento profundo de afeição, cuidado e conexão com outra pessoa, objeto ou conceito. Existem diferentes tipos de amor: romântico, familiar, fraternal e universal. O amor romântico envolve atração física e emocional, enquanto o amor familiar é baseado em laços de sangue e convivência. O amor tem sido estudado por filósofos, psicólogos e cientistas, e é fundamental para o bem-estar emocional e social dos seres humanos. É uma força que pode inspirar grandes obras de arte, motivar ações altruístas e criar conexões profundas entre as pessoas.`,

      'tecnologia': `A tecnologia é a aplicação do conhecimento científico para resolver problemas práticos e melhorar a vida humana. Inclui ferramentas, máquinas, sistemas e processos que facilitam nossas atividades diárias. A história da tecnologia remonta aos primeiros humanos que criaram ferramentas de pedra. Desde então, a tecnologia evoluiu dramaticamente, desde a invenção da roda até a inteligência artificial e a exploração espacial. A tecnologia moderna está presente em praticamente todos os aspectos de nossa vida: comunicação, transporte, saúde, educação, entretenimento e trabalho. Embora traga muitos benefícios, a tecnologia também apresenta desafios como a dependência digital, questões de privacidade e impactos ambientais.`,

      'arte': `A arte é a expressão criativa da imaginação humana através de formas visuais, sonoras, literárias ou performáticas. É uma forma de comunicação que transcende barreiras linguísticas e culturais, permitindo que artistas expressem emoções, ideias e visões de mundo. A arte existe desde os primórdios da humanidade, como evidenciado pelas pinturas rupestres. Ao longo da história, a arte evoluiu através de diferentes movimentos e estilos, refletindo as mudanças sociais, políticas e culturais de cada época. A arte pode ser apreciada por sua beleza estética, seu valor histórico, sua capacidade de provocar reflexão ou simplesmente por trazer alegria e inspiração. É fundamental para o desenvolvimento cultural e emocional da humanidade.`
    };

    // Verificar se temos uma explicação específica
    const lowerConcept = concept.toLowerCase();
    for (const [key, explanation] of Object.entries(explanations)) {
      if (lowerConcept.includes(key)) {
        return explanation;
      }
    }

    // Se não encontrar, gerar explicação genérica
    return this.generateGenericExplanation(concept);
  }

  generateGenericExplanation(concept) {
    return `${concept} é um conceito fascinante que merece ser explorado em profundidade. 

    Em termos gerais, ${concept} pode ser entendido como um fenômeno, processo ou entidade que desempenha um papel importante em nossa compreensão do mundo. Sua natureza complexa envolve múltiplas dimensões que se interconectam de formas surpreendentes.

    Para compreender ${concept} completamente, é necessário considerar suas origens históricas, seu desenvolvimento ao longo do tempo, suas aplicações práticas e suas implicações para o futuro. ${concept} não existe isoladamente, mas faz parte de um sistema maior de conhecimento e compreensão.

    A importância de ${concept} se manifesta em diversos campos, desde a ciência e tecnologia até as artes e humanidades. Sua compreensão nos ajuda a navegar melhor pelo mundo complexo em que vivemos e a tomar decisões mais informadas sobre nosso futuro.

    Em resumo, ${concept} representa uma área de conhecimento rica e multifacetada que continua a evoluir e se expandir conforme nossa compreensão do universo se aprofunda.`;
  }

  explainSimple(concept) {
    const simpleExplanations = {
      'gravidade': 'A gravidade é a força que faz as coisas caírem para baixo.',
      'inteligência artificial': 'IA são computadores que podem pensar e aprender como humanos.',
      'energia': 'Energia é o que faz as coisas funcionarem e se moverem.',
      'internet': 'A internet é uma rede que conecta computadores do mundo todo.',
      'clima': 'Clima é como o tempo fica em um lugar durante muito tempo.',
      'evolução': 'Evolução é como os seres vivos mudam ao longo do tempo.',
      'democracia': 'Democracia é quando o povo escolhe quem vai governar.',
      'amor': 'Amor é um sentimento forte de carinho por alguém.',
      'tecnologia': 'Tecnologia são as invenções que facilitam nossa vida.',
      'arte': 'Arte é quando alguém cria algo bonito ou expressivo.'
    };

    const lowerConcept = concept.toLowerCase();
    for (const [key, explanation] of Object.entries(simpleExplanations)) {
      if (lowerConcept.includes(key)) {
        return explanation;
      }
    }

    return `${concept} é algo importante que vale a pena conhecer melhor.`;
  }

  giveExample(concept) {
    const examples = {
      'gravidade': `Exemplo de gravidade: quando você solta uma maçã, ela cai no chão. Isso acontece porque a Terra atrai a maçã com sua força gravitacional. Outro exemplo é a Lua orbitando a Terra - a gravidade da Terra mantém a Lua em sua órbita.`,
      'inteligência artificial': `Exemplo de IA: quando você fala com Siri ou Alexa, está usando inteligência artificial. Elas entendem o que você diz e respondem de forma inteligente. Outro exemplo são os carros autônomos que dirigem sozinhos.`,
      'energia': `Exemplo de energia: quando você liga uma lâmpada, a energia elétrica se transforma em luz. Quando você come, a energia química dos alimentos se transforma em movimento e calor no seu corpo.`,
      'internet': `Exemplo de internet: quando você envia uma mensagem pelo WhatsApp, ela viaja pela internet até chegar ao seu amigo. Quando você assiste um vídeo no YouTube, ele vem da internet para o seu computador.`,
      'clima': `Exemplo de clima: no Brasil, o clima é tropical, ou seja, quente e úmido durante o ano todo. Na Antártida, o clima é polar, sempre muito frio.`,
      'evolução': `Exemplo de evolução: os dinossauros evoluíram para pássaros ao longo de milhões de anos. As girafas desenvolveram pescoços longos para alcançar folhas no alto das árvores.`,
      'democracia': `Exemplo de democracia: nas eleições, todos os cidadãos votam para escolher seus representantes. No Brasil, elegemos presidente, governadores, senadores e deputados.`,
      'amor': `Exemplo de amor: o amor entre pais e filhos, o amor romântico entre casais, o amor pela natureza ou pela música. O amor nos faz querer cuidar e proteger quem amamos.`,
      'tecnologia': `Exemplo de tecnologia: smartphones, computadores, carros, aviões, medicamentos, energia solar. Tudo isso é tecnologia que melhora nossa vida.`,
      'arte': `Exemplo de arte: pinturas como a Mona Lisa, músicas como as de Beethoven, filmes como Star Wars, danças como o balé, livros como Dom Casmurro.`
    };

    const lowerConcept = concept.toLowerCase();
    for (const [key, example] of Object.entries(examples)) {
      if (lowerConcept.includes(key)) {
        return example;
      }
    }

    return `Exemplo de ${concept}: imagine como ${concept} se manifesta no mundo real, afetando nossa vida diária de formas que muitas vezes nem percebemos.`;
  }

  getStats() {
    return {
      explanations: this.explanations.length,
      isInitialized: this.isInitialized
    };
  }
}

module.exports = ExplanationEngine; 