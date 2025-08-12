#!/usr/bin/env node

/**
 * Implementation Validation Script
 * Validates the actual files in the project against QA requirements
 */

const fs = require('fs').promises;
const path = require('path');

class ImplementationValidator {
    constructor() {
        this.results = {
            files: [],
            seo: [],
            tools: [],
            navigation: [],
            accessibility: [],
            summary: {}
        };
        
        this.toolPages = [
            'json-validator.html',
            'json-beautifier.html', 
            'json-formatter.html',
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
            'json-analyzer.html'
        ];
    }

    async validateFileExists(filePath) {
        try {
            await fs.access(filePath);
            return true;
        } catch {
            return false;
        }
    }

    async readFile(filePath) {
        try {
            return await fs.readFile(filePath, 'utf8');
        } catch (error) {
            throw new Error(`Failed to read ${filePath}: ${error.message}`);
        }
    }

    async validateToolPages() {
        console.log('🔧 Validating JSON tool pages...');
        
        for (const toolPage of this.toolPages) {
            const exists = await this.validateFileExists(toolPage);
            const result = {
                page: toolPage,
                exists,
                status: exists ? 'found' : 'missing',
                validations: {}
            };

            if (exists) {
                try {
                    const content = await this.readFile(toolPage);
                    result.validations = await this.validateToolContent(content, toolPage);
                    result.status = result.validations.isValid ? 'valid' : 'invalid';
                } catch (error) {
                    result.status = 'error';
                    result.error = error.message;
                }
            }

            this.results.tools.push(result);
        }
    }

    async validateToolContent(content, toolPage) {
        const validations = {
            hasTitle: false,
            hasMetaDescription: false,
            hasH1: false,
            hasToolInterface: false,
            hasJavaScript: false,
            hasErrorHandling: false,
            hasAccessibility: false,
            isValid: false
        };

        // Check for basic HTML structure
        validations.hasTitle = /<title[^>]*>([^<]+)<\/title>/i.test(content);
        validations.hasMetaDescription = /<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i.test(content);
        validations.hasH1 = /<h1[^>]*>/i.test(content);
        
        // Check for tool-specific interface elements
        validations.hasToolInterface = /textarea|input.*json|\.json-/i.test(content);
        validations.hasJavaScript = /<script[^>]*>|\.js["']/i.test(content);
        validations.hasErrorHandling = /error|catch|try/i.test(content);
        validations.hasAccessibility = /aria-|role=|alt=|sr-only/i.test(content);

        validations.isValid = validations.hasTitle && 
                             validations.hasMetaDescription && 
                             validations.hasH1 && 
                             validations.hasToolInterface;

        return validations;
    }

    async validateSEOImplementation() {
        console.log('🔍 Validating SEO implementation...');
        
        // Check sitemap.xml
        const sitemapExists = await this.validateFileExists('sitemap.xml');
        let sitemapValid = false;
        
        if (sitemapExists) {
            try {
                const sitemapContent = await this.readFile('sitemap.xml');
                sitemapValid = this.validateSitemap(sitemapContent);
            } catch (error) {
                console.warn('Failed to validate sitemap:', error.message);
            }
        }

        // Check robots.txt
        const robotsExists = await this.validateFileExists('robots.txt');
        let robotsValid = false;
        
        if (robotsExists) {
            try {
                const robotsContent = await this.readFile('robots.txt');
                robotsValid = this.validateRobots(robotsContent);
            } catch (error) {
                console.warn('Failed to validate robots.txt:', error.message);
            }
        }

        this.results.seo.push({
            component: 'sitemap.xml',
            exists: sitemapExists,
            valid: sitemapValid,
            status: sitemapExists && sitemapValid ? 'passed' : 'failed'
        });

        this.results.seo.push({
            component: 'robots.txt', 
            exists: robotsExists,
            valid: robotsValid,
            status: robotsExists && robotsValid ? 'passed' : 'failed'
        });

        // Validate individual page SEO
        for (const toolPage of this.toolPages) {
            if (await this.validateFileExists(toolPage)) {
                try {
                    const content = await this.readFile(toolPage);
                    const seoValidation = this.validatePageSEO(content);
                    this.results.seo.push({
                        component: toolPage,
                        exists: true,
                        valid: seoValidation.isValid,
                        status: seoValidation.isValid ? 'passed' : 'failed',
                        details: seoValidation
                    });
                } catch (error) {
                    this.results.seo.push({
                        component: toolPage,
                        exists: true,
                        valid: false,
                        status: 'error',
                        error: error.message
                    });
                }
            }
        }
    }

    validateSitemap(content) {
        // Basic sitemap validation
        const hasXMLDeclaration = /<?xml version="1.0"/i.test(content);
        const hasUrlset = /<urlset/i.test(content);
        const hasUrls = /<url>/i.test(content);
        const hasLoc = /<loc>/i.test(content);
        
        return hasXMLDeclaration && hasUrlset && hasUrls && hasLoc;
    }

    validateRobots(content) {
        // Basic robots.txt validation
        const hasUserAgent = /User-agent:/i.test(content);
        const hasSitemap = /Sitemap:/i.test(content);
        
        return hasUserAgent && hasSitemap;
    }

    validatePageSEO(content) {
        const seo = {
            hasTitle: false,
            titleLength: 0,
            hasMetaDescription: false,
            descriptionLength: 0,
            hasH1: false,
            hasCanonical: false,
            hasSchemaMarkup: false,
            hasOpenGraph: false,
            isValid: false
        };

        // Title validation
        const titleMatch = content.match(/<title[^>]*>([^<]+)<\/title>/i);
        if (titleMatch) {
            seo.hasTitle = true;
            seo.titleLength = titleMatch[1].trim().length;
        }

        // Meta description validation
        const descMatch = content.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i);
        if (descMatch) {
            seo.hasMetaDescription = true;
            seo.descriptionLength = descMatch[1].length;
        }

        // Other SEO elements
        seo.hasH1 = /<h1[^>]*>/i.test(content);
        seo.hasCanonical = /<link[^>]*rel=["']canonical["']/i.test(content);
        seo.hasSchemaMarkup = /application\/ld\+json/i.test(content);
        seo.hasOpenGraph = /<meta[^>]*property=["']og:/i.test(content);

        seo.isValid = seo.hasTitle && 
                     seo.titleLength > 10 && seo.titleLength < 60 &&
                     seo.hasMetaDescription && 
                     seo.descriptionLength > 120 && seo.descriptionLength < 160 &&
                     seo.hasH1;

        return seo;
    }

    async validateNavigation() {
        console.log('🔗 Validating navigation and internal linking...');
        
        // Check for header and footer components
        const headerExists = await this.validateFileExists('components/header.html');
        const footerExists = await this.validateFileExists('components/footer.html');

        this.results.navigation.push({
            component: 'header.html',
            exists: headerExists,
            status: headerExists ? 'found' : 'missing'
        });

        this.results.navigation.push({
            component: 'footer.html', 
            exists: footerExists,
            status: footerExists ? 'found' : 'missing'
        });

        // Validate category pages
        const categoryPages = [
            'categories/formatters.html',
            'categories/validators.html', 
            'categories/converters.html',
            'categories/utilities.html'
        ];

        for (const categoryPage of categoryPages) {
            const exists = await this.validateFileExists(categoryPage);
            this.results.navigation.push({
                component: categoryPage,
                exists,
                status: exists ? 'found' : 'missing'
            });
        }
    }

    async validateAccessibility() {
        console.log('♿ Validating accessibility implementation...');
        
        // Check for accessibility CSS and JS
        const accessibilityCSSExists = await this.validateFileExists('assets/css/accessibility.css');
        const accessibilityJSExists = await this.validateFileExists('assets/js/accessibility.js');

        this.results.accessibility.push({
            component: 'accessibility.css',
            exists: accessibilityCSSExists,
            status: accessibilityCSSExists ? 'found' : 'missing'
        });

        this.results.accessibility.push({
            component: 'accessibility.js',
            exists: accessibilityJSExists, 
            status: accessibilityJSExists ? 'found' : 'missing'
        });

        // Validate accessibility in tool pages
        for (const toolPage of this.toolPages.slice(0, 3)) { // Sample first 3 tools
            if (await this.validateFileExists(toolPage)) {
                try {
                    const content = await this.readFile(toolPage);
                    const accessibilityCheck = this.validatePageAccessibility(content);
                    this.results.accessibility.push({
                        component: toolPage,
                        exists: true,
                        valid: accessibilityCheck.isAccessible,
                        status: accessibilityCheck.isAccessible ? 'passed' : 'needs-improvement',
                        details: accessibilityCheck
                    });
                } catch (error) {
                    this.results.accessibility.push({
                        component: toolPage,
                        exists: true,
                        valid: false,
                        status: 'error',
                        error: error.message
                    });
                }
            }
        }
    }

    validatePageAccessibility(content) {
        const accessibility = {
            hasAltTags: true,
            hasAriaLabels: false,
            hasProperHeadings: false,
            hasKeyboardSupport: false,
            hasFocusManagement: false,
            isAccessible: false
        };

        // Check for images without alt tags
        const imgMatches = content.match(/<img[^>]*>/gi) || [];
        for (const img of imgMatches) {
            if (!/alt=["'][^"']*["']/i.test(img)) {
                accessibility.hasAltTags = false;
                break;
            }
        }

        // Check for ARIA labels and roles
        accessibility.hasAriaLabels = /aria-label|aria-labelledby|aria-describedby|role=/i.test(content);
        
        // Check for proper heading hierarchy
        accessibility.hasProperHeadings = /<h[1-6][^>]*>/i.test(content);
        
        // Check for keyboard navigation support
        accessibility.hasKeyboardSupport = /tabindex|onkeydown|onkeyup|keyboard/i.test(content);
        
        // Check for focus management
        accessibility.hasFocusManagement = /focus\(\)|:focus|focus-visible/i.test(content);

        accessibility.isAccessible = accessibility.hasAltTags &&
                                   accessibility.hasAriaLabels &&
                                   accessibility.hasProperHeadings;

        return accessibility;
    }

    generateReport() {
        console.log('\n📊 IMPLEMENTATION VALIDATION REPORT');
        console.log('='.repeat(60));

        let totalChecks = 0;
        let passedChecks = 0;
        let failedChecks = 0;

        // Count all results
        const allResults = [
            ...this.results.tools,
            ...this.results.seo,
            ...this.results.navigation,
            ...this.results.accessibility
        ];

        allResults.forEach(result => {
            totalChecks++;
            if (result.status === 'passed' || result.status === 'found' || result.status === 'valid') {
                passedChecks++;
            } else {
                failedChecks++;
            }
        });

        console.log(`Total Checks: ${totalChecks}`);
        console.log(`Passed: ${passedChecks} (${((passedChecks/totalChecks)*100).toFixed(1)}%)`);
        console.log(`Failed: ${failedChecks} (${((failedChecks/totalChecks)*100).toFixed(1)}%)`);
        console.log('='.repeat(60));

        // Tool Pages Report
        console.log('\n🔧 JSON TOOL PAGES:');
        this.results.tools.forEach(result => {
            const icon = result.status === 'valid' ? '✅' : 
                        result.status === 'found' ? '⚠️' : '❌';
            console.log(`  ${icon} ${result.page}: ${result.status}`);
            
            if (result.validations && result.status !== 'valid') {
                if (!result.validations.hasTitle) console.log('     - Missing title');
                if (!result.validations.hasMetaDescription) console.log('     - Missing meta description');
                if (!result.validations.hasH1) console.log('     - Missing H1 tag');
                if (!result.validations.hasToolInterface) console.log('     - Missing tool interface');
            }
        });

        // SEO Report
        console.log('\n🔍 SEO IMPLEMENTATION:');
        this.results.seo.forEach(result => {
            const icon = result.status === 'passed' ? '✅' : '❌';
            console.log(`  ${icon} ${result.component}: ${result.status}`);
        });

        // Navigation Report
        console.log('\n🔗 NAVIGATION COMPONENTS:');
        this.results.navigation.forEach(result => {
            const icon = result.status === 'found' ? '✅' : '❌';
            console.log(`  ${icon} ${result.component}: ${result.status}`);
        });

        // Accessibility Report
        console.log('\n♿ ACCESSIBILITY:');
        this.results.accessibility.forEach(result => {
            const icon = result.status === 'passed' ? '✅' : 
                        result.status === 'found' ? '✅' : 
                        result.status === 'needs-improvement' ? '⚠️' : '❌';
            console.log(`  ${icon} ${result.component}: ${result.status}`);
        });

        console.log('\n='.repeat(60));
        console.log('VALIDATION COMPLETE');
        console.log('='.repeat(60));

        this.results.summary = {
            totalChecks,
            passedChecks,
            failedChecks,
            successRate: ((passedChecks/totalChecks)*100).toFixed(1)
        };

        return this.results;
    }

    async runValidation() {
        console.log('🚀 Starting Implementation Validation...\n');
        
        try {
            await this.validateToolPages();
            await this.validateSEOImplementation();
            await this.validateNavigation();
            await this.validateAccessibility();
            
            return this.generateReport();
        } catch (error) {
            console.error('❌ Validation failed:', error);
            throw error;
        }
    }
}

// Run validation if called directly
if (require.main === module) {
    const validator = new ImplementationValidator();
    validator.runValidation()
        .then(results => {
            console.log(`\n✅ Validation completed with ${results.summary.successRate}% success rate`);
            process.exit(results.summary.successRate > 80 ? 0 : 1);
        })
        .catch(error => {
            console.error('\n❌ Validation failed:', error);
            process.exit(1);
        });
}

module.exports = ImplementationValidator;