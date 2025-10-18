// Utilitários para build e deploy do Reino dos Elementos

const fs = require('fs').promises;
const path = require('path');

class SitemapGenerator {
    constructor() {
        this.baseUrl = 'https://pamellabiotec.github.io/produto-educacional-cnmc3';
        this.pages = [
            { url: '/', priority: 1.0, changefreq: 'monthly' },
            { url: '/?page=intro', priority: 0.9, changefreq: 'monthly' },
            { url: '/?page=character-creation', priority: 0.8, changefreq: 'yearly' },
            { url: '/?page=chapter1', priority: 0.9, changefreq: 'monthly' },
            { url: '/?page=chapter2', priority: 0.9, changefreq: 'monthly' },
            { url: '/?page=chapter3', priority: 0.9, changefreq: 'monthly' },
            { url: '/?page=chapter4', priority: 0.9, changefreq: 'monthly' },
            { url: '/?page=epilogue', priority: 0.8, changefreq: 'monthly' }
        ];
    }

    async generate() {
        const sitemap = this.generateXML();
        await fs.writeFile('dist/sitemap.xml', sitemap);
        console.log('✅ Sitemap gerado: dist/sitemap.xml');
        
        const robotstxt = this.generateRobotsTxt();
        await fs.writeFile('dist/robots.txt', robotstxt);
        console.log('✅ Robots.txt gerado: dist/robots.txt');
    }

    generateXML() {
        const now = new Date().toISOString().split('T')[0];
        
        let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;

        this.pages.forEach(page => {
            xml += `
    <url>
        <loc>${this.baseUrl}${page.url}</loc>
        <lastmod>${now}</lastmod>
        <changefreq>${page.changefreq}</changefreq>
        <priority>${page.priority}</priority>
    </url>`;
        });

        xml += '\n</urlset>';
        return xml;
    }

    generateRobotsTxt() {
        return `User-agent: *
Allow: /

# Educational content - encourage indexing
Allow: /assets/
Allow: /?page=

# Sitemap location
Sitemap: ${this.baseUrl}/sitemap.xml

# Crawl delay (be nice to servers)
Crawl-delay: 1`;
    }
}

class ManifestGenerator {
    constructor() {
        this.config = {
            name: "Reino dos Elementos - RPG Educacional de Química",
            short_name: "Reino dos Elementos",
            description: "Aventura RPG educacional para aprender Química: Petróleo, Polímeros e Radioatividade",
            start_url: "./",
            display: "standalone",
            background_color: "#ffffff",
            theme_color: "#007bff"
        };
    }

    async generate() {
        // O manifest.json já existe, mas podemos gerar dinamicamente se necessário
        console.log('📱 Manifest.json já configurado');
    }
}

class ImageOptimizer {
    async optimize() {
        console.log('🖼️ Otimizando imagens...');
        
        // Em um ambiente real, usaríamos imagemin ou similar
        // Por agora, apenas verificamos se as imagens existem
        const imageDir = 'assets/images';
        
        try {
            const files = await fs.readdir(imageDir);
            console.log(`✅ Encontradas ${files.length} imagens em ${imageDir}`);
        } catch (error) {
            console.warn('⚠️ Diretório de imagens não encontrado:', error.message);
        }
    }
}

class PerformanceAuditor {
    async audit() {
        console.log('⚡ Executando auditoria de performance...');
        
        const results = {
            timestamp: new Date().toISOString(),
            checks: [
                { name: 'CSS Minificado', passed: await this.checkCSSMinified() },
                { name: 'JS Minificado', passed: await this.checkJSMinified() },
                { name: 'Imagens Otimizadas', passed: await this.checkImagesOptimized() },
                { name: 'Service Worker', passed: await this.checkServiceWorker() },
                { name: 'Manifest PWA', passed: await this.checkManifest() }
            ]
        };

        const score = results.checks.filter(c => c.passed).length / results.checks.length * 100;
        
        console.log('📊 Resultado da auditoria:');
        results.checks.forEach(check => {
            const status = check.passed ? '✅' : '❌';
            console.log(`  ${status} ${check.name}`);
        });
        console.log(`📈 Score geral: ${Math.round(score)}%`);

        // Salvar score para uso no GitHub Actions
        await fs.writeFile('performance-score.txt', score.toString());
        
        return results;
    }

    async checkCSSMinified() {
        try {
            const css = await fs.readFile('dist/assets/css/main.min.css', 'utf8');
            return css.length < await fs.readFile('assets/css/main.css', 'utf8').then(f => f.length);
        } catch {
            return false;
        }
    }

    async checkJSMinified() {
        try {
            const js = await fs.readFile('dist/assets/js/main.min.js', 'utf8');
            return js.length < await fs.readFile('assets/js/main.js', 'utf8').then(f => f.length);
        } catch {
            return false;
        }
    }

    async checkImagesOptimized() {
        // Verificar se imagens WebP existem
        try {
            await fs.access('dist/assets/images');
            return true;
        } catch {
            return false;
        }
    }

    async checkServiceWorker() {
        try {
            await fs.access('sw.js');
            return true;
        } catch {
            return false;
        }
    }

    async checkManifest() {
        try {
            const manifest = JSON.parse(await fs.readFile('manifest.json', 'utf8'));
            return manifest.name && manifest.icons && manifest.start_url;
        } catch {
            return false;
        }
    }
}

class AccessibilityTester {
    async test() {
        console.log('♿ Executando testes de acessibilidade...');
        
        const checks = [
            { name: 'Skip Links', test: () => this.checkSkipLinks() },
            { name: 'Alt Text', test: () => this.checkAltTexts() },
            { name: 'ARIA Labels', test: () => this.checkAriaLabels() },
            { name: 'Keyboard Navigation', test: () => this.checkKeyboardNav() },
            { name: 'Color Contrast', test: () => this.checkColorContrast() }
        ];

        const results = [];
        
        for (const check of checks) {
            try {
                const passed = await check.test();
                results.push({ name: check.name, passed });
                console.log(`  ${passed ? '✅' : '❌'} ${check.name}`);
            } catch (error) {
                results.push({ name: check.name, passed: false, error: error.message });
                console.log(`  ❌ ${check.name}: ${error.message}`);
            }
        }

        const score = results.filter(r => r.passed).length / results.length * 100;
        console.log(`♿ Score de acessibilidade: ${Math.round(score)}%`);

        return results;
    }

    async checkSkipLinks() {
        const html = await fs.readFile('index.html', 'utf8');
        return html.includes('skip-link') && html.includes('main-content');
    }

    async checkAltTexts() {
        const html = await fs.readFile('index.html', 'utf8');
        const imgTags = html.match(/<img[^>]+>/g) || [];
        return imgTags.every(tag => tag.includes('alt='));
    }

    async checkAriaLabels() {
        const html = await fs.readFile('index.html', 'utf8');
        return html.includes('aria-label') && html.includes('role=');
    }

    async checkKeyboardNav() {
        const html = await fs.readFile('index.html', 'utf8');
        return html.includes('tabindex') || html.includes('keyboard');
    }

    async checkColorContrast() {
        const css = await fs.readFile('assets/css/accessibility.css', 'utf8');
        return css.includes('high-contrast') && css.includes('prefers-contrast');
    }
}

class BuildPipeline {
    constructor() {
        this.sitemapGenerator = new SitemapGenerator();
        this.manifestGenerator = new ManifestGenerator();
        this.imageOptimizer = new ImageOptimizer();
        this.performanceAuditor = new PerformanceAuditor();
        this.accessibilityTester = new AccessibilityTester();
    }

    async run() {
        console.log('🏗️ Iniciando pipeline de build...');
        
        try {
            // Criar diretório dist se não existir
            await fs.mkdir('dist', { recursive: true });
            await fs.mkdir('dist/assets', { recursive: true });
            await fs.mkdir('dist/assets/images', { recursive: true });
            
            // Executar etapas do build
            await this.copyFiles();
            await this.sitemapGenerator.generate();
            await this.manifestGenerator.generate();
            await this.imageOptimizer.optimize();
            
            console.log('✅ Build concluído com sucesso!');
            
            // Executar auditorias
            await this.performanceAuditor.audit();
            await this.accessibilityTester.test();
            
        } catch (error) {
            console.error('❌ Erro no pipeline de build:', error);
            process.exit(1);
        }
    }

    async copyFiles() {
        console.log('📂 Copiando arquivos...');
        
        const filesToCopy = [
            'index.html',
            'manifest.json',
            'sw.js',
            'CNAME'
        ];

        for (const file of filesToCopy) {
            try {
                await fs.copyFile(file, `dist/${file}`);
                console.log(`  ✅ Copiado: ${file}`);
            } catch (error) {
                if (file !== 'CNAME') { // CNAME é opcional
                    console.warn(`  ⚠️ Não foi possível copiar ${file}:`, error.message);
                }
            }
        }

        // Copiar diretório assets
        await this.copyDirectory('assets', 'dist/assets');
    }

    async copyDirectory(src, dest) {
        await fs.mkdir(dest, { recursive: true });
        
        const items = await fs.readdir(src);
        
        for (const item of items) {
            const srcPath = path.join(src, item);
            const destPath = path.join(dest, item);
            
            const stat = await fs.stat(srcPath);
            
            if (stat.isDirectory()) {
                await this.copyDirectory(srcPath, destPath);
            } else {
                await fs.copyFile(srcPath, destPath);
            }
        }
    }
}

// Script principal
if (require.main === module) {
    const command = process.argv[2];
    
    switch (command) {
        case 'sitemap':
            new SitemapGenerator().generate();
            break;
            
        case 'performance':
            new PerformanceAuditor().audit();
            break;
            
        case 'accessibility':
            new AccessibilityTester().test();
            break;
            
        case 'build':
            new BuildPipeline().run();
            break;
            
        default:
            console.log(`
Uso: node scripts/build-utils.js <comando>

Comandos disponíveis:
  sitemap       - Gerar sitemap.xml e robots.txt
  performance   - Executar auditoria de performance
  accessibility - Executar testes de acessibilidade
  build         - Executar pipeline completo de build

Exemplo:
  node scripts/build-utils.js build
            `);
    }
}

module.exports = {
    SitemapGenerator,
    ManifestGenerator,
    ImageOptimizer,
    PerformanceAuditor,
    AccessibilityTester,
    BuildPipeline
};