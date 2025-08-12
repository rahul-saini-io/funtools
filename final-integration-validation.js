/**
 * Final Integration Validation
 * File system based validation for launch readiness
 */

const fs = require('fs');
const path = require('path');

class FinalIntegrationValidator {
    constructor() {
        this.results = {
            fileStructure: { passed: 0, failed: 0, details: [] },
            contentQuality: { passed: 0, failed: 0, details: [] },
            seoImplementation: { passed: 0, failed: 0, details: [] },
            technicalSetup: { passed: 0, failed: 0, details: [] }
        };
    }

    log(category, message, status = 'info') {
        const entry = { message, status, timestamp: new Date().toISOString() };
        this.results[category].details.push(entry);
        
        if (status === 'passed') {
            this.results[category].passed++;
        } else if (status === 'failed') {
            this.results[category].failed++;
        }
        
        console.log(`[${category.toUpperCase()}] ${status.toUpperCase()}: ${message}`);
    }

    validateFileStructure() {
        console.log('\n📁 Validating File Structure...');
        
        const requiredFiles = [
            'index.html',
            'json-validator.html',
            'json-formatter.html',
            'json-beautifier.html',
            'json-tree-viewer.html',
            'json-minifier.html',
            'json-to-xml.html',
            'json-to-csv.html',
            'json-to-yaml.html',
            'xml-to-json.html',
            'json-escape.html',
            'json-sorter.html',
            'json-diff.html',
            'json-editor.html',
            'json-analyzer.html',
            'components/header.html',
            'components/footer.html',
            'blog/index.html',
            'blog/json-minifier-vs-beautifier.html',
            'blog/top-json-tools-2025.html',
            'blog/json-converters-api-development.html',
            'pages/about.html',
            'pages/contact.html',
            'pages/privacy.html',
            'pages/terms.html',
            'pages/disclaimer.html',
            'sitemap.xml',
            'robots.txt',
            'assets/js/shared.js',
            'assets/js/json-tools.js',
            'assets/js/analytics.js',
            'assets/css/modern-styles.css'
        ];

        let foundFiles = 0;
        
        requiredFiles.forEach(file => {
            if (fs.existsSync(file)) {
                foundFiles++;
                this.log('fileStructure', `${file}: EXISTS`, 'passed');
            } else {
                this.log('fileStructure', `${file}: MISSING`, 'failed');
            }
        });

        const completionRate = (foundFiles / requiredFiles.length) * 100;
        this.log('fileStructure', `File structure completion: ${completionRate.toFixed(1)}% (${foundFiles}/${requiredFiles.length})`, 
                 completionRate >= 90 ? 'passed' : 'failed');
    }

    validateContentQuality() {
        console.log('\n📝 Validating Content Quality...');
        
        const contentPages = [
            'index.html',
            'json-validator.html',
            'json-formatter.html',
            'json-beautifier.html',
            'json-tree-viewer.html',
            'json-minifier.html',
            'blog/json-minifier-vs-beautifier.html',
            'blog/top-json-tools-2025.html',
            'blog/json-converters-api-development.html',
            'pages/about.html',
            'pages/privacy.html',
            'pages/terms.html'
        ];

        let qualityPages = 0;
        
        contentPages.forEach(page => {
            if (fs.existsSync(page)) {
                const content = fs.readFileSync(page, 'utf8');
                const textContent = content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
                const wordCount = textContent.split(' ').length;
                
                if (wordCount >= 300) {
                    qualityPages++;
                    this.log('contentQuality', `${page}: ${wordCount} words - SUFFICIENT`, 'passed');
                } else {
                    this.log('contentQuality', `${page}: ${wordCount} words - INSUFFICIENT (need 300+)`, 'failed');
                }
                
                // Check for unique content indicators
                const hasUniqueTitle = content.includes('<title>') && !content.includes('Default Title');
                const hasMetaDescription = content.includes('meta name="description"');
                const hasHeadings = content.includes('<h1>') || content.includes('<h2>');
                
                if (hasUniqueTitle && hasMetaDescription && hasHeadings) {
                    this.log('contentQuality', `${page}: Content structure - GOOD`, 'passed');
                } else {
                    this.log('contentQuality', `${page}: Missing content structure elements`, 'failed');
                }
            } else {
                this.log('contentQuality', `${page}: FILE MISSING`, 'failed');
            }
        });

        const qualityRate = (qualityPages / contentPages.length) * 100;
        this.log('contentQuality', `Content quality rate: ${qualityRate.toFixed(1)}% (${qualityPages}/${contentPages.length})`,
                 qualityRate >= 80 ? 'passed' : 'failed');
    }

    validateSEOImplementation() {
        console.log('\n🔍 Validating SEO Implementation...');
        
        const seoPages = [
            'index.html',
            'json-validator.html',
            'json-formatter.html',
            'json-beautifier.html',
            'json-tree-viewer.html'
        ];

        let seoCompliantPages = 0;
        
        seoPages.forEach(page => {
            if (fs.existsSync(page)) {
                const content = fs.readFileSync(page, 'utf8');
                
                // Check essential SEO elements
                const checks = [
                    { test: content.includes('<title>'), name: 'Title tag' },
                    { test: content.includes('meta name="description"'), name: 'Meta description' },
                    { test: content.includes('application/ld+json'), name: 'Schema markup' },
                    { test: content.includes('rel="canonical"'), name: 'Canonical URL' },
                    { test: content.includes('og:title'), name: 'Open Graph' }
                ];
                
                let passedChecks = 0;
                checks.forEach(check => {
                    if (check.test) {
                        passedChecks++;
                    }
                });
                
                if (passedChecks >= 4) {
                    seoCompliantPages++;
                    this.log('seoImplementation', `${page}: SEO elements (${passedChecks}/5) - GOOD`, 'passed');
                } else {
                    this.log('seoImplementation', `${page}: SEO elements (${passedChecks}/5) - INSUFFICIENT`, 'failed');
                }
            } else {
                this.log('seoImplementation', `${page}: FILE MISSING`, 'failed');
            }
        });

        // Check sitemap
        if (fs.existsSync('sitemap.xml')) {
            const sitemapContent = fs.readFileSync('sitemap.xml', 'utf8');
            const urlCount = (sitemapContent.match(/<url>/g) || []).length;
            
            if (urlCount >= 20) {
                this.log('seoImplementation', `Sitemap: ${urlCount} URLs - COMPREHENSIVE`, 'passed');
            } else {
                this.log('seoImplementation', `Sitemap: ${urlCount} URLs - NEEDS MORE PAGES`, 'failed');
            }
        } else {
            this.log('seoImplementation', 'Sitemap.xml: MISSING', 'failed');
        }

        // Check robots.txt
        if (fs.existsSync('robots.txt')) {
            const robotsContent = fs.readFileSync('robots.txt', 'utf8');
            if (robotsContent.includes('Sitemap:')) {
                this.log('seoImplementation', 'Robots.txt: Sitemap reference present', 'passed');
            } else {
                this.log('seoImplementation', 'Robots.txt: Sitemap reference missing', 'failed');
            }
        } else {
            this.log('seoImplementation', 'Robots.txt: MISSING', 'failed');
        }

        const seoRate = (seoCompliantPages / seoPages.length) * 100;
        this.log('seoImplementation', `SEO compliance rate: ${seoRate.toFixed(1)}% (${seoCompliantPages}/${seoPages.length})`,
                 seoRate >= 80 ? 'passed' : 'failed');
    }

    validateTechnicalSetup() {
        console.log('\n⚙️ Validating Technical Setup...');
        
        // Check component files
        const components = ['components/header.html', 'components/footer.html'];
        let componentsPassed = 0;
        
        components.forEach(component => {
            if (fs.existsSync(component)) {
                const content = fs.readFileSync(component, 'utf8');
                if (content.length > 100) { // Basic content check
                    componentsPassed++;
                    this.log('technicalSetup', `${component}: VALID`, 'passed');
                } else {
                    this.log('technicalSetup', `${component}: TOO BRIEF`, 'failed');
                }
            } else {
                this.log('technicalSetup', `${component}: MISSING`, 'failed');
            }
        });

        // Check JavaScript files
        const jsFiles = [
            'assets/js/shared.js',
            'assets/js/json-tools.js',
            'assets/js/analytics.js'
        ];
        
        let jsPassed = 0;
        jsFiles.forEach(jsFile => {
            if (fs.existsSync(jsFile)) {
                const content = fs.readFileSync(jsFile, 'utf8');
                if (content.length > 500) { // Basic functionality check
                    jsPassed++;
                    this.log('technicalSetup', `${jsFile}: IMPLEMENTED`, 'passed');
                } else {
                    this.log('technicalSetup', `${jsFile}: TOO BRIEF`, 'failed');
                }
            } else {
                this.log('technicalSetup', `${jsFile}: MISSING`, 'failed');
            }
        });

        // Check CSS files
        const cssFiles = ['assets/css/modern-styles.css'];
        let cssPassed = 0;
        
        cssFiles.forEach(cssFile => {
            if (fs.existsSync(cssFile)) {
                const content = fs.readFileSync(cssFile, 'utf8');
                if (content.length > 1000) { // Basic styling check
                    cssPassed++;
                    this.log('technicalSetup', `${cssFile}: COMPREHENSIVE`, 'passed');
                } else {
                    this.log('technicalSetup', `${cssFile}: TOO BRIEF`, 'failed');
                }
            } else {
                this.log('technicalSetup', `${cssFile}: MISSING`, 'failed');
            }
        });

        // Check for minified versions
        const minifiedFiles = [
            'assets/js/shared.min.js',
            'assets/js/json-tools.min.js',
            'assets/css/modern-styles.min.css'
        ];
        
        let minifiedPassed = 0;
        minifiedFiles.forEach(minFile => {
            if (fs.existsSync(minFile)) {
                minifiedPassed++;
                this.log('technicalSetup', `${minFile}: AVAILABLE`, 'passed');
            } else {
                this.log('technicalSetup', `${minFile}: MISSING`, 'failed');
            }
        });

        // Check service worker
        if (fs.existsSync('sw.js')) {
            this.log('technicalSetup', 'Service worker: IMPLEMENTED', 'passed');
        } else {
            this.log('technicalSetup', 'Service worker: MISSING', 'failed');
        }

        const techScore = ((componentsPassed + jsPassed + cssPassed + minifiedPassed) / 9) * 100;
        this.log('technicalSetup', `Technical setup score: ${techScore.toFixed(1)}%`,
                 techScore >= 80 ? 'passed' : 'failed');
    }

    generateFinalReport() {
        console.log('\n' + '='.repeat(70));
        console.log('FINAL INTEGRATION VALIDATION REPORT');
        console.log('='.repeat(70));
        
        const categories = ['fileStructure', 'contentQuality', 'seoImplementation', 'technicalSetup'];
        let overallPassed = 0;
        let overallTotal = 0;
        let criticalIssues = 0;
        
        categories.forEach(category => {
            const cat = this.results[category];
            const total = cat.passed + cat.failed;
            const percentage = total > 0 ? ((cat.passed / total) * 100).toFixed(1) : 0;
            
            console.log(`\n${category.toUpperCase().replace(/([A-Z])/g, ' $1').trim()}:`);
            console.log(`  Passed: ${cat.passed}`);
            console.log(`  Failed: ${cat.failed}`);
            console.log(`  Success Rate: ${percentage}%`);
            
            if (percentage < 70) criticalIssues++;
            
            overallPassed += cat.passed;
            overallTotal += total;
        });
        
        const overallPercentage = overallTotal > 0 ? ((overallPassed / overallTotal) * 100).toFixed(1) : 0;
        
        console.log('\n' + '-'.repeat(70));
        console.log(`OVERALL LAUNCH READINESS: ${overallPercentage}%`);
        console.log(`Total Checks: ${overallTotal} | Passed: ${overallPassed} | Failed: ${overallTotal - overallPassed}`);
        console.log(`Critical Issues: ${criticalIssues} categories below 70%`);
        
        if (overallPercentage >= 90 && criticalIssues === 0) {
            console.log('✅ EXCELLENT - Site is ready for launch');
        } else if (overallPercentage >= 80 && criticalIssues <= 1) {
            console.log('✅ GOOD - Site meets most launch requirements');
        } else if (overallPercentage >= 70) {
            console.log('⚠️  FAIR - Address critical issues before launch');
        } else {
            console.log('❌ POOR - Significant improvements required before launch');
        }
        
        console.log('\n📋 LAUNCH READINESS CHECKLIST:');
        console.log('□ All critical files are present and accessible');
        console.log('□ Content quality meets AdSense standards (300+ words per page)');
        console.log('□ SEO implementation is comprehensive and valid');
        console.log('□ Technical infrastructure is properly configured');
        console.log('□ Performance optimizations are in place');
        console.log('□ Analytics and tracking are ready for implementation');
        console.log('□ Legal pages are comprehensive and compliant');
        
        console.log('\n🚀 NEXT STEPS FOR LAUNCH:');
        console.log('1. Upload all files to production server');
        console.log('2. Configure domain and SSL certificate');
        console.log('3. Add actual Google Analytics tracking ID');
        console.log('4. Submit sitemap to Google Search Console');
        console.log('5. Test all functionality in production environment');
        console.log('6. Monitor site performance and user feedback');
        console.log('7. Apply for Google AdSense approval');
        
        console.log('='.repeat(70));
        
        return {
            overallPercentage: parseFloat(overallPercentage),
            criticalIssues,
            readyForLaunch: overallPercentage >= 80 && criticalIssues <= 1
        };
    }

    runFullValidation() {
        console.log('🚀 Starting Final Integration Validation...');
        
        this.validateFileStructure();
        this.validateContentQuality();
        this.validateSEOImplementation();
        this.validateTechnicalSetup();
        
        return this.generateFinalReport();
    }
}

// Run validation
const validator = new FinalIntegrationValidator();
const results = validator.runFullValidation();

// Export results for potential use
module.exports = { FinalIntegrationValidator, results };