/**
 * EthicsEngine - Avaliação Ética Profunda
 * Parte do núcleo SNI Universal
 * Autor: adilson oliveira
 * Data: 2025-01-15
 */

const fs = require('fs').promises;
const path = require('path');

class EthicsEngine {
  constructor() {
    this.principles = [];
    this.dilemmas = [];
    this.isInitialized = false;
  }

  async initialize() {
    console.log('⚖️ Inicializando Ethics Engine...');
    try {
      await this.loadPrinciples();
      await this.loadDilemmas();
      this.isInitialized = true;
      console.log('✅ Ethics Engine inicializado!');
    } catch (error) {
      console.error('❌ Erro ao inicializar Ethics Engine:', error);
      throw error;
    }
  }

  async loadPrinciples() {
    const principlesPath = path.join(__dirname, '../knowledge/ethics/concepts.json');
    try {
      const data = await fs.readFile(principlesPath, 'utf8');
      this.principles = JSON.parse(data);
      console.log('✅ Princípios éticos carregados');
    } catch (error) {
      this.principles = [
        { name: 'Beneficência', description: 'Promover o bem.' },
        { name: 'Não maleficência', description: 'Evitar causar dano.' },
        { name: 'Justiça', description: 'Agir com equidade.' },
        { name: 'Autonomia', description: 'Respeitar a liberdade de escolha.' }
      ];
      console.log('⚠️ Princípios éticos padrão carregados');
    }
  }

  async loadDilemmas() {
    const dilemmasPath = path.join(__dirname, '../knowledge/ethics/applications.json');
    try {
      const data = await fs.readFile(dilemmasPath, 'utf8');
      this.dilemmas = JSON.parse(data);
      console.log('✅ Dilemas éticos carregados');
    } catch (error) {
      this.dilemmas = [
        { situation: 'Trem desgovernado', options: ['Desviar', 'Não desviar'], principle: 'Justiça' }
      ];
      console.log('⚠️ Dilemas éticos padrão carregados');
    }
  }

  evaluateSituation(situation) {
    // Buscar dilema específico primeiro
    for (const dilemma of this.dilemmas) {
      if (situation.toLowerCase().includes(dilemma.situation.toLowerCase())) {
        return this.generateEthicalAnalysis(situation, dilemma);
      }
    }

    // Se não encontrar, gerar análise baseada no contexto
    return this.generateEthicalAnalysis(situation);
  }

  generateEthicalAnalysis(situation, dilemma = null) {
    const ethicalFrameworks = {
      'trem desgovernado': {
        analysis: `Dilema do Trem Desgovernado - Uma situação clássica de ética que testa nossos princípios morais.

        Análise ética:
        - Utilitarismo: Salvar o maior número de vidas possível
        - Deontologia: Não usar uma pessoa como meio para um fim
        - Virtude: Agir com coragem e sabedoria
        - Justiça: Considerar a igualdade de valor de todas as vidas

        Este dilema revela o conflito entre consequencialismo e dever moral, demonstrando como diferentes frameworks éticos podem levar a conclusões opostas.`,
        recommendation: 'A resposta depende do framework ético adotado, mas todos requerem reflexão profunda sobre o valor da vida humana.'
      },
      'mentir': {
        analysis: `Análise Ética da Mentira

        Princípios envolvidos:
        - Honestidade: Falar a verdade
        - Beneficência: Evitar causar dano
        - Autonomia: Respeitar o direito de saber
        - Consequencialismo: Considerar os resultados

        Contexto é importante: mentiras para proteger alguém de dano podem ser justificadas, mas mentiras para benefício próprio geralmente não são.`,
        recommendation: 'Avalie o contexto, as consequências e os princípios em conflito antes de decidir.'
      },
      'roubar': {
        analysis: `Análise Ética do Roubo

        Princípios violados:
        - Propriedade: Respeito pelos bens alheios
        - Justiça: Distribuição equitativa de recursos
        - Não maleficência: Evitar causar dano
        - Lei: Respeito pela ordem social

        Exceções podem existir em situações extremas (como roubar comida para sobreviver), mas geralmente o roubo é eticamente problemático.`,
        recommendation: 'Busque alternativas legais e éticas para resolver necessidades.'
      },
      'matar': {
        analysis: `Análise Ética sobre Tirar uma Vida

        Princípios fundamentais:
        - Santidade da vida: Valor intrínseco de cada vida
        - Não maleficência: Não causar dano
        - Justiça: Tratamento equitativo
        - Autonomia: Direito à vida

        Exceções podem incluir legítima defesa ou guerra justa, mas sempre requerem justificação rigorosa.`,
        recommendation: 'A vida humana tem valor inestimável e deve ser protegida sempre que possível.'
      }
    };

    const lowerSituation = situation.toLowerCase();
    
    for (const [key, framework] of Object.entries(ethicalFrameworks)) {
      if (lowerSituation.includes(key)) {
        return `${framework.analysis}\n\nRecomendação: ${framework.recommendation}`;
      }
    }

    // Análise genérica
    return `Análise Ética da Situação: "${situation}"

    Princípios éticos relevantes:
    1. Beneficência: Esta ação promove o bem?
    2. Não maleficência: Esta ação evita causar dano?
    3. Justiça: Esta ação é justa e equitativa?
    4. Autonomia: Esta ação respeita a liberdade de escolha?

    Considerações adicionais:
    - Consequências: Quais são os resultados esperados?
    - Intenção: Qual é o propósito da ação?
    - Contexto: Como as circunstâncias afetam a avaliação?
    - Alternativas: Existem outras opções disponíveis?

    Recomendação: Sempre considere múltiplos princípios éticos e as consequências de suas ações antes de decidir.`;
  }

  makeDecision(situation, options = []) {
    if (options.length === 0) {
      return this.evaluateSituation(situation);
    }

    const decisionFrameworks = {
      'utilitarismo': 'Escolher a opção que maximiza o bem-estar geral',
      'deontologia': 'Escolher baseado em deveres morais, não consequências',
      'virtude': 'Escolher a opção que demonstra caráter virtuoso',
      'justiça': 'Escolher a opção mais justa e equitativa'
    };

    const analysis = `Decisão Ética para: "${situation}"

    Opções disponíveis: ${options.join(', ')}

    Análise por frameworks éticos:
    - Utilitarismo: ${decisionFrameworks.utilitarismo}
    - Deontologia: ${decisionFrameworks.deontologia}
    - Virtude: ${decisionFrameworks.virtude}
    - Justiça: ${decisionFrameworks.justiça}

    Recomendação: Considere todos os stakeholders afetados, as consequências de longo prazo, e os princípios morais fundamentais antes de tomar sua decisão.`;

    return analysis;
  }

  getStats() {
    return {
      principles: this.principles.length,
      dilemmas: this.dilemmas.length,
      isInitialized: this.isInitialized
    };
  }
}

module.exports = EthicsEngine; 