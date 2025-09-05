const fs = require('fs').promises;
const path = require('path');

class LocalHTMLRenderer {
    constructor() {
        this.supportedFeatures = {
            'html5': true,
            'css3': true,
            'javascript': true,
            'svg': true,
            'canvas': true,
            'webgl': true,
            'responsive': true,
            'animations': true,
            'interactive': true
        };
        
        this.defaultTemplate = {
            html: `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Documento HTML</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            background-color: #f5f5f5;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>Olá, Mundo!</h1>
        <p>Este é um documento HTML renderizado ao vivo.</p>
    </div>
</body>
</html>`,
            css: `/* Estilos CSS */
body {
    font-family: Arial, sans-serif;
    margin: 0;
    padding: 20px;
    background-color: #f5f5f5;
}

.container {
    max-width: 1200px;
    margin: 0 auto;
    background: white;
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

h1 {
    color: #2c3e50;
    text-align: center;
}

p {
    color: #34495e;
    line-height: 1.6;
}`,
            javascript: `// JavaScript
console.log('HTML renderizado com sucesso!');

// Exemplo de interatividade
document.addEventListener('DOMContentLoaded', function() {
    const h1 = document.querySelector('h1');
    if (h1) {
        h1.addEventListener('click', function() {
            this.style.color = this.style.color === 'red' ? '#2c3e50' : 'red';
        });
    }
});`
        };
        
        this.templates = {
            'basic': this.defaultTemplate,
            'responsive': {
                html: `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Layout Responsivo</title>
    <style>
        * {
            box-sizing: border-box;
        }
        
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 0;
            background-color: #f5f5f5;
        }
        
        .header {
            background: #2c3e50;
            color: white;
            text-align: center;
            padding: 20px;
        }
        
        .nav {
            background: #34495e;
            padding: 10px;
        }
        
        .nav a {
            color: white;
            text-decoration: none;
            padding: 10px 15px;
            margin: 0 5px;
        }
        
        .nav a:hover {
            background: #2c3e50;
            border-radius: 4px;
        }
        
        .main {
            display: flex;
            flex-wrap: wrap;
            max-width: 1200px;
            margin: 0 auto;
            padding: 20px;
        }
        
        .sidebar {
            flex: 1;
            min-width: 250px;
            background: white;
            padding: 20px;
            margin-right: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        
        .content {
            flex: 3;
            min-width: 300px;
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        
        .footer {
            background: #2c3e50;
            color: white;
            text-align: center;
            padding: 20px;
            margin-top: 20px;
        }
        
        @media (max-width: 768px) {
            .main {
                flex-direction: column;
            }
            
            .sidebar {
                margin-right: 0;
                margin-bottom: 20px;
            }
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>Layout Responsivo</h1>
    </div>
    
    <div class="nav">
        <a href="#home">Home</a>
        <a href="#about">Sobre</a>
        <a href="#contact">Contato</a>
    </div>
    
    <div class="main">
        <div class="sidebar">
            <h3>Sidebar</h3>
            <p>Esta é a barra lateral do layout responsivo.</p>
        </div>
        
        <div class="content">
            <h2>Conteúdo Principal</h2>
            <p>Este é o conteúdo principal da página. O layout se adapta automaticamente ao tamanho da tela.</p>
            <p>Em telas menores, a sidebar aparece acima do conteúdo principal.</p>
        </div>
    </div>
    
    <div class="footer">
        <p>&copy; 2024 - Layout Responsivo</p>
    </div>
</body>
</html>`,
                css: '',
                javascript: ''
            },
            'dashboard': {
                html: `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard</title>
    <style>
        * {
            box-sizing: border-box;
        }
        
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 0;
            background-color: #f8f9fa;
        }
        
        .dashboard {
            display: grid;
            grid-template-columns: 250px 1fr;
            min-height: 100vh;
        }
        
        .sidebar {
            background: #2c3e50;
            color: white;
            padding: 20px;
        }
        
        .sidebar h2 {
            margin-bottom: 30px;
            text-align: center;
        }
        
        .menu-item {
            padding: 15px;
            margin: 5px 0;
            border-radius: 5px;
            cursor: pointer;
            transition: background 0.3s;
        }
        
        .menu-item:hover {
            background: #34495e;
        }
        
        .main-content {
            padding: 20px;
        }
        
        .header {
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            margin-bottom: 20px;
        }
        
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-bottom: 20px;
        }
        
        .stat-card {
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            text-align: center;
        }
        
        .stat-number {
            font-size: 2em;
            font-weight: bold;
            color: #3498db;
        }
        
        .chart-container {
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        
        .chart {
            width: 100%;
            height: 300px;
            background: linear-gradient(45deg, #3498db, #2ecc71);
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 1.2em;
        }
    </style>
</head>
<body>
    <div class="dashboard">
        <div class="sidebar">
            <h2>Dashboard</h2>
            <div class="menu-item">📊 Visão Geral</div>
            <div class="menu-item">👥 Usuários</div>
            <div class="menu-item">📈 Relatórios</div>
            <div class="menu-item">⚙️ Configurações</div>
        </div>
        
        <div class="main-content">
            <div class="header">
                <h1>Visão Geral</h1>
                <p>Bem-vindo ao seu dashboard personalizado</p>
            </div>
            
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-number">1,234</div>
                    <div>Usuários Ativos</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">567</div>
                    <div>Vendas Hoje</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">89%</div>
                    <div>Taxa de Conversão</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">$12,345</div>
                    <div>Receita Mensal</div>
                </div>
            </div>
            
            <div class="chart-container">
                <h3>Gráfico de Performance</h3>
                <div class="chart">
                    Gráfico Interativo
                </div>
            </div>
        </div>
    </div>
</body>
</html>`,
                css: '',
                javascript: ''
            },
            'animation': {
                html: `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Animações CSS</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            background: linear-gradient(45deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        
        .container {
            text-align: center;
            color: white;
        }
        
        .animated-box {
            width: 100px;
            height: 100px;
            background: rgba(255, 255, 255, 0.2);
            border-radius: 10px;
            margin: 20px auto;
            animation: pulse 2s infinite;
        }
        
        .animated-text {
            font-size: 2em;
            margin: 20px 0;
            animation: slideIn 1s ease-out;
        }
        
        .button {
            background: rgba(255, 255, 255, 0.2);
            border: 2px solid white;
            color: white;
            padding: 15px 30px;
            border-radius: 25px;
            cursor: pointer;
            transition: all 0.3s ease;
            font-size: 1.1em;
        }
        
        .button:hover {
            background: white;
            color: #667eea;
            transform: scale(1.1);
        }
        
        .floating-elements {
            position: absolute;
            width: 100%;
            height: 100%;
            overflow: hidden;
        }
        
        .floating-element {
            position: absolute;
            width: 20px;
            height: 20px;
            background: rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            animation: float 6s infinite linear;
        }
        
        .floating-element:nth-child(1) { left: 10%; animation-delay: 0s; }
        .floating-element:nth-child(2) { left: 20%; animation-delay: 1s; }
        .floating-element:nth-child(3) { left: 30%; animation-delay: 2s; }
        .floating-element:nth-child(4) { left: 40%; animation-delay: 3s; }
        .floating-element:nth-child(5) { left: 50%; animation-delay: 4s; }
        .floating-element:nth-child(6) { left: 60%; animation-delay: 5s; }
        .floating-element:nth-child(7) { left: 70%; animation-delay: 0s; }
        .floating-element:nth-child(8) { left: 80%; animation-delay: 1s; }
        .floating-element:nth-child(9) { left: 90%; animation-delay: 2s; }
        
        @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.1); }
            100% { transform: scale(1); }
        }
        
        @keyframes slideIn {
            from {
                opacity: 0;
                transform: translateY(-50px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        @keyframes float {
            0% {
                transform: translateY(100vh) rotate(0deg);
                opacity: 0;
            }
            10% {
                opacity: 1;
            }
            90% {
                opacity: 1;
            }
            100% {
                transform: translateY(-100px) rotate(360deg);
                opacity: 0;
            }
        }
    </style>
</head>
<body>
    <div class="floating-elements">
        <div class="floating-element"></div>
        <div class="floating-element"></div>
        <div class="floating-element"></div>
        <div class="floating-element"></div>
        <div class="floating-element"></div>
        <div class="floating-element"></div>
        <div class="floating-element"></div>
        <div class="floating-element"></div>
        <div class="floating-element"></div>
    </div>
    
    <div class="container">
        <div class="animated-text">Animações CSS</div>
        <div class="animated-box"></div>
        <button class="button" onclick="addElement()">Adicionar Elemento</button>
    </div>
    
    <script>
        function addElement() {
            const container = document.querySelector('.container');
            const newElement = document.createElement('div');
            newElement.className = 'animated-box';
            newElement.style.animation = 'slideIn 0.5s ease-out';
            container.appendChild(newElement);
            
            setTimeout(() => {
                newElement.remove();
            }, 3000);
        }
    </script>
</body>
</html>`,
                css: '',
                javascript: ''
            }
        };
    }

    /**
     * Renderiza HTML ao vivo
     */
    async renderHTML(html, css = '', javascript = '', options = {}) {
        try {
            const template = options.template || 'basic';
            const fullHTML = this.combineCode(html, css, javascript, template);
            
            const result = {
                html: fullHTML,
                original: { html, css, javascript },
                template: template,
                timestamp: new Date().toISOString(),
                features: this.detectFeatures(fullHTML),
                validation: this.validateHTML(fullHTML),
                metadata: {
                    lines: fullHTML.split('\n').length,
                    size: Buffer.byteLength(fullHTML, 'utf8'),
                    elements: this.countElements(fullHTML)
                }
            };

            return result;
        } catch (error) {
            throw new Error(`Erro ao renderizar HTML: ${error.message}`);
        }
    }

    /**
     * Combina HTML, CSS e JavaScript em um documento completo
     */
    combineCode(html, css, javascript, template = 'basic') {
        let combinedHTML = '';
        
        if (html.trim().startsWith('<!DOCTYPE html>') || html.trim().startsWith('<html')) {
            // HTML completo fornecido
            combinedHTML = html;
            
            // Adicionar CSS se fornecido
            if (css.trim()) {
                combinedHTML = this.injectCSS(combinedHTML, css);
            }
            
            // Adicionar JavaScript se fornecido
            if (javascript.trim()) {
                combinedHTML = this.injectJavaScript(combinedHTML, javascript);
            }
        } else {
            // Usar template e inserir conteúdo
            const templateData = this.templates[template] || this.templates.basic;
            combinedHTML = templateData.html;
            
            // Substituir conteúdo do body
            const bodyContent = html.trim() || templateData.html;
            combinedHTML = this.replaceBodyContent(combinedHTML, bodyContent);
            
            // Adicionar CSS personalizado
            if (css.trim()) {
                combinedHTML = this.injectCSS(combinedHTML, css);
            }
            
            // Adicionar JavaScript personalizado
            if (javascript.trim()) {
                combinedHTML = this.injectJavaScript(combinedHTML, javascript);
            }
        }
        
        return combinedHTML;
    }

    /**
     * Injeta CSS no HTML
     */
    injectCSS(html, css) {
        const styleTag = `<style>\n${css}\n</style>`;
        
        if (html.includes('</head>')) {
            return html.replace('</head>', `${styleTag}\n</head>`);
        } else if (html.includes('<head>')) {
            return html.replace('<head>', `<head>\n${styleTag}`);
        } else {
            return html.replace('<body>', `<head>\n${styleTag}\n</head>\n<body>`);
        }
    }

    /**
     * Injeta JavaScript no HTML
     */
    injectJavaScript(html, javascript) {
        const scriptTag = `<script>\n${javascript}\n</script>`;
        
        if (html.includes('</body>')) {
            return html.replace('</body>', `${scriptTag}\n</body>`);
        } else {
            return html + `\n${scriptTag}`;
        }
    }

    /**
     * Substitui o conteúdo do body
     */
    replaceBodyContent(html, content) {
        const bodyRegex = /<body[^>]*>([\s\S]*?)<\/body>/i;
        const match = html.match(bodyRegex);
        
        if (match) {
            return html.replace(bodyRegex, `<body>${content}</body>`);
        } else {
            return html.replace('</html>', `<body>${content}</body>\n</html>`);
        }
    }

    /**
     * Detecta recursos utilizados no HTML
     */
    detectFeatures(html) {
        const features = {
            'html5': /<!DOCTYPE html>/i.test(html),
            'css3': /@media|@keyframes|flexbox|grid|transform/i.test(html),
            'javascript': /<script/i.test(html),
            'svg': /<svg/i.test(html),
            'canvas': /<canvas/i.test(html),
            'webgl': /webgl|three\.js/i.test(html),
            'responsive': /viewport|@media/i.test(html),
            'animations': /@keyframes|animation|transition/i.test(html),
            'interactive': /onclick|addEventListener|jquery/i.test(html)
        };
        
        return features;
    }

    /**
     * Valida HTML básico
     */
    validateHTML(html) {
        const validation = {
            hasDoctype: /<!DOCTYPE html>/i.test(html),
            hasHtmlTag: /<html/i.test(html),
            hasHeadTag: /<head/i.test(html),
            hasBodyTag: /<body/i.test(html),
            hasTitle: /<title/i.test(html),
            hasCharset: /charset/i.test(html),
            hasViewport: /viewport/i.test(html),
            balancedTags: this.checkBalancedTags(html),
            validStructure: this.checkValidStructure(html)
        };
        
        validation.isValid = Object.values(validation).every(Boolean);
        
        return validation;
    }

    /**
     * Verifica se as tags estão balanceadas
     */
    checkBalancedTags(html) {
        const openTags = html.match(/<[^/][^>]*>/g) || [];
        const closeTags = html.match(/<\/[^>]*>/g) || [];
        
        // Simplificação básica - em produção seria mais complexo
        return openTags.length >= closeTags.length;
    }

    /**
     * Verifica estrutura válida
     */
    checkValidStructure(html) {
        const hasHtml = /<html/i.test(html);
        const hasHead = /<head/i.test(html);
        const hasBody = /<body/i.test(html);
        
        return hasHtml && hasHead && hasBody;
    }

    /**
     * Conta elementos no HTML
     */
    countElements(html) {
        const elements = {
            headings: (html.match(/<h[1-6]/gi) || []).length,
            paragraphs: (html.match(/<p/gi) || []).length,
            divs: (html.match(/<div/gi) || []).length,
            spans: (html.match(/<span/gi) || []).length,
            links: (html.match(/<a/gi) || []).length,
            images: (html.match(/<img/gi) || []).length,
            forms: (html.match(/<form/gi) || []).length,
            inputs: (html.match(/<input/gi) || []).length,
            buttons: (html.match(/<button/gi) || []).length,
            lists: (html.match(/<(ul|ol)/gi) || []).length,
            tables: (html.match(/<table/gi) || []).length
        };
        
        elements.total = Object.values(elements).reduce((sum, count) => sum + count, 0);
        
        return elements;
    }

    /**
     * Gera HTML a partir de um template
     */
    async generateFromTemplate(templateName, data = {}) {
        try {
            const template = this.templates[templateName];
            if (!template) {
                throw new Error(`Template não encontrado: ${templateName}`);
            }
            
            let html = template.html;
            
            // Substituir placeholders
            if (data.title) {
                html = html.replace(/<title>.*?<\/title>/i, `<title>${data.title}</title>`);
            }
            
            if (data.content) {
                html = this.replaceBodyContent(html, data.content);
            }
            
            if (data.styles) {
                html = this.injectCSS(html, data.styles);
            }
            
            if (data.scripts) {
                html = this.injectJavaScript(html, data.scripts);
            }
            
            return {
                html: html,
                template: templateName,
                data: data,
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            throw new Error(`Erro ao gerar HTML do template: ${error.message}`);
        }
    }

    /**
     * Lista todos os templates disponíveis
     */
    getAvailableTemplates() {
        return Object.keys(this.templates);
    }

    /**
     * Salva HTML renderizado em arquivo
     */
    async saveHTML(html, filePath) {
        try {
            await fs.writeFile(filePath, html, 'utf8');
            return { success: true, filePath };
        } catch (error) {
            throw new Error(`Erro ao salvar HTML: ${error.message}`);
        }
    }

    /**
     * Carrega HTML de arquivo
     */
    async loadHTML(filePath) {
        try {
            const html = await fs.readFile(filePath, 'utf8');
            return html;
        } catch (error) {
            throw new Error(`Erro ao carregar HTML: ${error.message}`);
        }
    }

    /**
     * Minifica HTML
     */
    minifyHTML(html) {
        return html
            .replace(/\s+/g, ' ')
            .replace(/>\s+</g, '><')
            .replace(/\s+\/>/g, '/>')
            .trim();
    }

    /**
     * Formata HTML
     */
    formatHTML(html) {
        // Implementação básica de formatação
        let formatted = html;
        let indent = 0;
        const indentSize = 2;
        
        // Adicionar quebras de linha e indentação
        formatted = formatted
            .replace(/></g, '>\n<')
            .split('\n')
            .map(line => {
                const trimmed = line.trim();
                if (trimmed.startsWith('</')) {
                    indent -= indentSize;
                }
                const indented = ' '.repeat(Math.max(0, indent)) + trimmed;
                if (trimmed.startsWith('<') && !trimmed.startsWith('</') && !trimmed.endsWith('/>')) {
                    indent += indentSize;
                }
                return indented;
            })
            .join('\n');
        
        return formatted;
    }

    /**
     * Analisa HTML e extrai informações
     */
    analyzeHTML(html) {
        return {
            structure: this.analyzeStructure(html),
            styles: this.analyzeStyles(html),
            scripts: this.analyzeScripts(html),
            accessibility: this.analyzeAccessibility(html),
            seo: this.analyzeSEO(html),
            performance: this.analyzePerformance(html)
        };
    }

    /**
     * Analisa estrutura do HTML
     */
    analyzeStructure(html) {
        const structure = {
            doctype: html.match(/<!DOCTYPE[^>]*>/i)?.[0] || null,
            language: html.match(/lang="([^"]*)"/i)?.[1] || null,
            encoding: html.match(/charset="([^"]*)"/i)?.[1] || null,
            viewport: html.match(/viewport[^>]*>/i)?.[0] || null,
            title: html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] || null,
            metaTags: (html.match(/<meta[^>]*>/gi) || []).length,
            links: (html.match(/<link[^>]*>/gi) || []).length,
            scripts: (html.match(/<script[^>]*>/gi) || []).length,
            styles: (html.match(/<style[^>]*>/gi) || []).length
        };
        
        return structure;
    }

    /**
     * Analisa estilos CSS
     */
    analyzeStyles(html) {
        const styles = {
            inlineStyles: (html.match(/style="[^"]*"/gi) || []).length,
            styleTags: (html.match(/<style[^>]*>[\s\S]*?<\/style>/gi) || []).length,
            externalStylesheets: (html.match(/<link[^>]*rel="stylesheet"[^>]*>/gi) || []).length,
            cssClasses: (html.match(/class="[^"]*"/gi) || []).length,
            cssIds: (html.match(/id="[^"]*"/gi) || []).length
        };
        
        return styles;
    }

    /**
     * Analisa scripts JavaScript
     */
    analyzeScripts(html) {
        const scripts = {
            inlineScripts: (html.match(/<script[^>]*>[\s\S]*?<\/script>/gi) || []).length,
            externalScripts: (html.match(/<script[^>]*src="[^"]*"[^>]*>/gi) || []).length,
            eventHandlers: (html.match(/on\w+="[^"]*"/gi) || []).length
        };
        
        return scripts;
    }

    /**
     * Analisa acessibilidade
     */
    analyzeAccessibility(html) {
        const accessibility = {
            hasAltText: (html.match(/alt="[^"]*"/gi) || []).length,
            hasAriaLabels: (html.match(/aria-[^=]*="[^"]*"/gi) || []).length,
            hasHeadings: (html.match(/<h[1-6][^>]*>/gi) || []).length,
            hasLandmarks: (html.match(/<(header|nav|main|aside|footer)[^>]*>/gi) || []).length,
            hasSkipLinks: /skip|skip-link/i.test(html)
        };
        
        return accessibility;
    }

    /**
     * Analisa SEO
     */
    analyzeSEO(html) {
        const seo = {
            hasTitle: /<title[^>]*>/.test(html),
            hasMetaDescription: /<meta[^>]*name="description"[^>]*>/i.test(html),
            hasMetaKeywords: /<meta[^>]*name="keywords"[^>]*>/i.test(html),
            hasCanonical: /<link[^>]*rel="canonical"[^>]*>/i.test(html),
            hasOpenGraph: /<meta[^>]*property="og:[^"]*"[^>]*>/i.test(html),
            hasTwitterCard: /<meta[^>]*name="twitter:[^"]*"[^>]*>/i.test(html),
            hasStructuredData: /<script[^>]*type="application\/ld\+json"[^>]*>/i.test(html)
        };
        
        return seo;
    }

    /**
     * Analisa performance
     */
    analyzePerformance(html) {
        const performance = {
            totalSize: Buffer.byteLength(html, 'utf8'),
            inlineStyles: (html.match(/<style[^>]*>[\s\S]*?<\/style>/gi) || []).length,
            inlineScripts: (html.match(/<script[^>]*>[\s\S]*?<\/script>/gi) || []).length,
            externalResources: (html.match(/<(link|script|img)[^>]*src="[^"]*"[^>]*>/gi) || []).length,
            images: (html.match(/<img[^>]*>/gi) || []).length,
            hasAsyncScripts: /async/i.test(html),
            hasDeferScripts: /defer/i.test(html)
        };
        
        return performance;
    }
}

module.exports = LocalHTMLRenderer; 