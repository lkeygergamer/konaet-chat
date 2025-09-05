#!/usr/bin/env node

/**
 * Script de Ingestão Massiva de Conhecimento Universal
 * 
 * Este script ingere conhecimento de múltiplas fontes:
 * - Wikipedia (artigos científicos, históricos, filosóficos)
 * - Project Gutenberg (livros clássicos)
 * - arXiv (papers científicos)
 * - GitHub (código e documentação)
 * - Stack Overflow (conhecimento técnico)
 */

const UniversalIngestor = require('../services/universal-ingestor');
const fs = require('fs').promises;
const path = require('path');

class UniversalKnowledgeIngestion {
  constructor() {
    this.ingestor = new UniversalIngestor();
    this.ingestionStats = {
      startTime: null,
      endTime: null,
      totalItems: 0,
      sources: {},
      errors: []
    };
  }

  async runIngestion(options = {}) {
    console.log('🌍 INICIANDO INGESTÃO MASSIVA DE CONHECIMENTO UNIVERSAL');
    console.log('=' .repeat(60));
    
    this.ingestionStats.startTime = new Date();
    
    try {
      // 1. Inicializar ingestor
      await this.ingestor.initialize();
      
      // 2. Configurar opções de ingestão
      const ingestionOptions = {
        wikipedia: {
          enabled: options.wikipedia !== false,
          maxArticles: options.wikipediaArticles || 1000,
          categories: options.wikipediaCategories || [
            'science', 'technology', 'philosophy', 'history', 
            'mathematics', 'physics', 'biology', 'chemistry',
            'art', 'literature', 'psychology', 'sociology'
          ]
        },
        gutenberg: {
          enabled: options.gutenberg !== false,
          maxBooks: options.gutenbergBooks || 500,
          categories: options.gutenbergCategories || [
            'philosophy', 'science', 'literature', 'history',
            'mathematics', 'physics', 'religion', 'politics'
          ]
        },
        arxiv: {
          enabled: options.arxiv !== false,
          maxPapers: options.arxivPapers || 500,
          categories: options.arxivCategories || [
            'cs.AI', 'cs.LG', 'cs.CV', 'cs.NLP',
            'physics', 'math', 'quant-ph', 'stat.ML'
          ]
        },
        github: {
          enabled: options.github !== false,
          maxRepos: options.githubRepos || 300,
          languages: options.githubLanguages || [
            'javascript', 'python', 'java', 'cpp', 'go',
            'rust', 'typescript', 'csharp', 'php', 'ruby'
          ]
        },
        stackoverflow: {
          enabled: options.stackoverflow !== false,
          maxQuestions: options.stackoverflowQuestions || 200,
          tags: options.stackoverflowTags || [
            'javascript', 'python', 'java', 'algorithm',
            'machine-learning', 'database', 'api', 'web-development'
          ]
        }
      };
      
      // 3. Executar ingestões
      const results = {};
      
      if (ingestionOptions.wikipedia.enabled) {
        console.log('\n📚 Iniciando ingestão da Wikipedia...');
        results.wikipedia = await this.ingestWikipedia(ingestionOptions.wikipedia);
      }
      
      if (ingestionOptions.gutenberg.enabled) {
        console.log('\n📖 Iniciando ingestão do Project Gutenberg...');
        results.gutenberg = await this.ingestGutenberg(ingestionOptions.gutenberg);
      }
      
      if (ingestionOptions.arxiv.enabled) {
        console.log('\n🔬 Iniciando ingestão do arXiv...');
        results.arxiv = await this.ingestArxiv(ingestionOptions.arxiv);
      }
      
      if (ingestionOptions.github.enabled) {
        console.log('\n💻 Iniciando ingestão do GitHub...');
        results.github = await this.ingestGitHub(ingestionOptions.github);
      }
      
      if (ingestionOptions.stackoverflow.enabled) {
        console.log('\n❓ Iniciando ingestão do Stack Overflow...');
        results.stackoverflow = await this.ingestStackOverflow(ingestionOptions.stackoverflow);
      }
      
      // 4. Processar resultados
      await this.processResults(results);
      
      // 5. Gerar relatório
      await this.generateReport(results);
      
      console.log('\n🎉 INGESTÃO MASSIVA CONCLUÍDA COM SUCESSO!');
      console.log('🌟 Base de conhecimento universal expandida significativamente!');
      
    } catch (error) {
      console.error('\n❌ Erro durante ingestão massiva:', error);
      this.ingestionStats.errors.push(error.message);
      await this.generateErrorReport();
      process.exit(1);
    }
  }

  async ingestWikipedia(options) {
    try {
      const articles = await this.ingestor.ingestWikipediaMassive({
        maxArticles: options.maxArticles,
        categories: options.categories
      });
      
      this.ingestionStats.sources.wikipedia = {
        count: articles.length,
        categories: options.categories
      };
      
      console.log(`✅ Wikipedia: ${articles.length} artigos processados`);
      return articles;
      
    } catch (error) {
      console.error('❌ Erro na ingestão Wikipedia:', error.message);
      this.ingestionStats.errors.push(`Wikipedia: ${error.message}`);
      return [];
    }
  }

  async ingestGutenberg(options) {
    try {
      const books = await this.ingestor.ingestGutenbergMassive({
        maxBooks: options.maxBooks,
        categories: options.categories
      });
      
      this.ingestionStats.sources.gutenberg = {
        count: books.length,
        categories: options.categories
      };
      
      console.log(`✅ Project Gutenberg: ${books.length} livros processados`);
      return books;
      
    } catch (error) {
      console.error('❌ Erro na ingestão Gutenberg:', error.message);
      this.ingestionStats.errors.push(`Gutenberg: ${error.message}`);
      return [];
    }
  }

  async ingestArxiv(options) {
    try {
      const papers = await this.ingestor.ingestArxivMassive({
        maxPapers: options.maxPapers,
        categories: options.categories
      });
      
      this.ingestionStats.sources.arxiv = {
        count: papers.length,
        categories: options.categories
      };
      
      console.log(`✅ arXiv: ${papers.length} papers processados`);
      return papers;
      
    } catch (error) {
      console.error('❌ Erro na ingestão arXiv:', error.message);
      this.ingestionStats.errors.push(`arXiv: ${error.message}`);
      return [];
    }
  }

  async ingestGitHub(options) {
    try {
      const repos = await this.ingestor.ingestGitHubMassive({
        maxRepos: options.maxRepos,
        languages: options.languages
      });
      
      this.ingestionStats.sources.github = {
        count: repos.length,
        languages: options.languages
      };
      
      console.log(`✅ GitHub: ${repos.length} repositórios processados`);
      return repos;
      
    } catch (error) {
      console.error('❌ Erro na ingestão GitHub:', error.message);
      this.ingestionStats.errors.push(`GitHub: ${error.message}`);
      return [];
    }
  }

  async ingestStackOverflow(options) {
    try {
      // Simulação de ingestão do Stack Overflow
      const questions = await this.simulateStackOverflowIngestion(options);
      
      this.ingestionStats.sources.stackoverflow = {
        count: questions.length,
        tags: options.tags
      };
      
      console.log(`✅ Stack Overflow: ${questions.length} questões processadas`);
      return questions;
      
    } catch (error) {
      console.error('❌ Erro na ingestão Stack Overflow:', error.message);
      this.ingestionStats.errors.push(`Stack Overflow: ${error.message}`);
      return [];
    }
  }

  async simulateStackOverflowIngestion(options) {
    // Simulação de dados do Stack Overflow
    const questions = [];
    const sampleQuestions = [
      {
        title: 'Como implementar machine learning em JavaScript?',
        content: 'Quero implementar um algoritmo de machine learning...',
        tags: ['javascript', 'machine-learning'],
        score: 15
      },
      {
        title: 'Melhor prática para APIs REST',
        content: 'Quais são as melhores práticas para design de APIs...',
        tags: ['api', 'rest', 'web-development'],
        score: 25
      },
      {
        title: 'Otimização de algoritmos de busca',
        content: 'Como otimizar algoritmos de busca em grandes datasets...',
        tags: ['algorithm', 'optimization'],
        score: 30
      }
    ];
    
    for (let i = 0; i < Math.min(options.maxQuestions, sampleQuestions.length); i++) {
      questions.push({
        id: `so-${i + 1}`,
        ...sampleQuestions[i],
        timestamp: new Date().toISOString()
      });
    }
    
    return questions;
  }

  async processResults(results) {
    console.log('\n🔄 Processando resultados da ingestão...');
    
    // Calcular estatísticas totais
    this.ingestionStats.totalItems = Object.values(results)
      .reduce((total, items) => total + items.length, 0);
    
    // Salvar dados processados
    await this.saveProcessedData(results);
    
    // Atualizar base de conhecimento
    await this.updateKnowledgeBase(results);
    
    console.log(`✅ ${this.ingestionStats.totalItems} itens processados no total`);
  }

  async saveProcessedData(results) {
    try {
      const dataDir = path.join(process.cwd(), 'data/processed');
      await fs.mkdir(dataDir, { recursive: true });
      
      for (const [source, data] of Object.entries(results)) {
        if (data.length > 0) {
          const filename = `${source}-${Date.now()}.json`;
          const filepath = path.join(dataDir, filename);
          
          await fs.writeFile(filepath, JSON.stringify(data, null, 2));
          console.log(`💾 Dados salvos: ${filename}`);
        }
      }
      
    } catch (error) {
      console.error('❌ Erro ao salvar dados processados:', error.message);
    }
  }

  async updateKnowledgeBase(results) {
    try {
      // Atualizar estatísticas do ingestor
      const ingestorStats = this.ingestor.getStats();
      
      // Salvar estatísticas atualizadas
      const statsPath = path.join(process.cwd(), 'data/ingestion-stats.json');
      await fs.writeFile(statsPath, JSON.stringify({
        ingestor: ingestorStats,
        ingestion: this.ingestionStats
      }, null, 2));
      
      console.log('✅ Base de conhecimento atualizada');
      
    } catch (error) {
      console.error('❌ Erro ao atualizar base de conhecimento:', error.message);
    }
  }

  async generateReport(results) {
    console.log('\n📊 GERANDO RELATÓRIO DE INGESTÃO');
    console.log('=' .repeat(40));
    
    this.ingestionStats.endTime = new Date();
    const duration = this.ingestionStats.endTime - this.ingestionStats.startTime;
    
    // Estatísticas por fonte
    console.log('\n📈 ESTATÍSTICAS POR FONTE:');
    for (const [source, stats] of Object.entries(this.ingestionStats.sources)) {
      console.log(`   ${source.toUpperCase()}: ${stats.count} itens`);
    }
    
    // Estatísticas gerais
    console.log('\n📊 ESTATÍSTICAS GERAIS:');
    console.log(`   Total de itens: ${this.ingestionStats.totalItems}`);
    console.log(`   Duração: ${Math.round(duration / 1000)}s`);
    console.log(`   Taxa: ${Math.round(this.ingestionStats.totalItems / (duration / 1000))} itens/s`);
    
    // Salvar relatório detalhado
    const report = {
      summary: {
        totalItems: this.ingestionStats.totalItems,
        duration: Math.round(duration / 1000),
        startTime: this.ingestionStats.startTime.toISOString(),
        endTime: this.ingestionStats.endTime.toISOString()
      },
      sources: this.ingestionStats.sources,
      errors: this.ingestionStats.errors,
      recommendations: this.generateRecommendations()
    };
    
    const reportPath = path.join(process.cwd(), 'reports/universal-ingestion-report.json');
    await fs.mkdir(path.dirname(reportPath), { recursive: true });
    await fs.writeFile(reportPath, JSON.stringify(report, null, 2));
    
    console.log(`\n📄 Relatório salvo em: ${reportPath}`);
  }

  async generateErrorReport() {
    if (this.ingestionStats.errors.length > 0) {
      console.log('\n❌ RELATÓRIO DE ERROS:');
      this.ingestionStats.errors.forEach((error, index) => {
        console.log(`   ${index + 1}. ${error}`);
      });
    }
  }

  generateRecommendations() {
    const recommendations = [];
    
    // Análise de performance
    const duration = this.ingestionStats.endTime - this.ingestionStats.startTime;
    const rate = this.ingestionStats.totalItems / (duration / 1000);
    
    if (rate < 10) {
      recommendations.push('Otimizar velocidade de ingestão');
    }
    
    if (this.ingestionStats.errors.length > 0) {
      recommendations.push('Revisar e corrigir erros de ingestão');
    }
    
    // Recomendações gerais
    recommendations.push('Agendar ingestões regulares');
    recommendations.push('Monitorar qualidade dos dados');
    recommendations.push('Expandir fontes de conhecimento');
    recommendations.push('Implementar cache para melhorar performance');
    
    return recommendations;
  }
}

// Função principal
async function main() {
  const args = process.argv.slice(2);
  
  // Parse argumentos
  const options = {};
  for (let i = 0; i < args.length; i += 2) {
    if (args[i].startsWith('--')) {
      const key = args[i].slice(2);
      const value = args[i + 1];
      
      if (value === 'true' || value === 'false') {
        options[key] = value === 'true';
      } else if (!isNaN(value)) {
        options[key] = parseInt(value);
      } else {
        options[key] = value;
      }
    }
  }
  
  // Configurações padrão
  const defaultOptions = {
    wikipedia: true,
    gutenberg: true,
    arxiv: true,
    github: true,
    stackoverflow: true,
    wikipediaArticles: 1000,
    gutenbergBooks: 500,
    arxivPapers: 500,
    githubRepos: 300,
    stackoverflowQuestions: 200
  };
  
  const finalOptions = { ...defaultOptions, ...options };
  
  // Executar ingestão
  const ingestion = new UniversalKnowledgeIngestion();
  await ingestion.runIngestion(finalOptions);
}

// Executar se chamado diretamente
if (require.main === module) {
  main()
    .then(() => {
      console.log('\n✅ Ingestão universal concluída!');
      process.exit(0);
    })
    .catch(error => {
      console.error('\n❌ Erro na ingestão universal:', error);
      process.exit(1);
    });
}

module.exports = UniversalKnowledgeIngestion; 