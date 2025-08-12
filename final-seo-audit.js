/**
 * Final SEO Audit and Technical Validation
 * Comprehensive SEO check before launch
 */

class FinalSEOAuditor {
    constructor() {
        this.results = {
            onPageSEO: { passed: 0, failed: 0, details: [] },
            technicalSEO: { passed: 0, failed: 0, details: [] },
            contentSEO: { passed: 0, failed: 0, details: [] },
            structuredData: { passed: 0, failed: 0, details: [] },
            performance: { passed: 0, failed: 0, details: [] }
        };
        
        this.criticalPages = [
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
            'json-analyzer.html'
        ];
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

    async auditOnPageSEO() {
        console.log('\n🔍 Auditing On-Page SEO...');
        
        for (const page of this.criticalPages) {
            try {
                const response = await fetch(`./${page}`);
                if (!response.ok) {
                    this.log('onPageSEO', `${page}: Page not accessible`, 'failed');
                    continue;
                }
                
                const content = await response.text();
                
                // Title tag validation
                const titleMatch = content.match(/<title>(.*?)<\/title>/i);
                if (titleMatch) {
                    const title = titleMatch[1];
                    if (title.length >= 30 && title.length <= 60) {
                        this.log('onPageSEO', `${page}: Title length optimal (${title.length} chars)`, 'passed');
                    } else {
                        this.log('onPageSEO', `${page}: Title length suboptimal (${title.length} chars)`, 'failed');
                    }
                    
                    if (title.includes('JSON') && title.includes('FunTools')) {
                        this.log('onPageSEO', `${page}: Title includes target keywords`, 'passed');
                    } else {
                        this.log('onPageSEO', `${page}: Title missing target keywords`, 'failed');
                    }
                } else {
                    this.log('onPageSEO', `${page}: Title tag missing`, 'failed');
                }
                
                // Meta description validation
                const descMatch = content.match(/<meta name="description" content="(.*?)"/i);
                if (descMatch) {
                    const description = descMatch[1];
                    if (description.length >= 120 && description.length <= 160) {
                        this.log('onPageSEO', `${page}: Meta description length optimal (${description.length} chars)`, 'passed');
                    } else {
                        this.log('onPageSEO', `${page}: Meta description length suboptimal (${description.length} chars)`, 'failed');
                    }
                } else {
                    this.log('onPageSEO', `${page}: Meta description missing`, 'failed');
                }
                
                // H1 tag validation
                const h1Match = content.match(/<h1[^>]*>(.*?)<\/h1>/i);
                if (h1Match) {
                    const h1 = h1Match[1].replace(/<[^>]*>/g, '');
                    if (h1.includes('JSON')) {
                        this.log('onPageSEO', `${page}: H1 includes target keyword`, 'passed');
                    } else {
                        this.log('onPageSEO', `${page}: H1 missing target keyword`, 'failed');
                    }
                } else {
                    this.log('onPageSEO', `${page}: H1 tag missing`, 'failed');
                }
                
                // Canonical URL validation
                if (content.includes('rel="canonical"')) {
                    this.log('onPageSEO', `${page}: Canonical URL present`, 'passed');
                } else {
                    this.log('onPageSEO', `${page}: Canonical URL missing`, 'failed');
                }
                
                // Open Graph validation
                const ogTags = ['og:title', 'og:description', 'og:type', 'og:url'];
                let ogCount = 0;
                ogTags.forEach(tag => {
                    if (content.includes(`property="${tag}"`)) {
                        ogCount++;
                    }
                });
                
                if (ogCount >= 3) {
                    this.log('onPageSEO', `${page}: Open Graph tags sufficient (${ogCount}/4)`, 'passed');
                } else {
                    this.log('onPageSEO', `${page}: Open Graph tags insufficient (${ogCount}/4)`, 'failed');
                }
                
            } catch (error) {
                this.log('onPageSEO', `${page}: Audit error - ${error.message}`, 'failed');
            }
        }
    }

    async auditTechnicalSEO() {
        console.log('\n⚙️ Auditing Technical SEO...');
        
        try {
            // Sitemap validation
            const sitemapResponse = await fetch('./sitemap.xml');
            if (sitemapResponse.ok) {
                const sitemapContent = await sitemapResponse.text();
                const urlCount = (sitemapContent.match(/<url>/g) || []).length;
                
                if (urlCount >= 20) {
                    this.log('technicalSEO', `Sitemap: ${urlCount} URLs - COMPREHENSIVE`, 'passed');
                } else {
                    this.log('technicalSEO', `Sitemap: ${urlCount} URLs - NEEDS MORE PAGES`, 'failed');
                }
                
                // Check for lastmod dates
                if (sitemapContent.includes('<lastmod>')) {
                    this.log('technicalSEO', 'Sitemap: Last modified dates present', 'passed');
                } else {
                    this.log('technicalSEO', 'Sitemap: Last modified dates missing', 'failed');
                }
                
                // Check for priority tags
                if (sitemapContent.includes('<priority>')) {
                    this.log('technicalSEO', 'Sitemap: Priority tags present', 'passed');
                } else {
                    this.log('technicalSEO', 'Sitemap: Priority tags missing', 'failed');
                }
                
            } else {
                this.log('technicalSEO', 'Sitemap.xml: FILE MISSING', 'failed');
            }
            
            // Robots.txt validation
            const robotsResponse = await fetch('./robots.txt');
            if (robotsResponse.ok) {
                const robotsContent = await robotsResponse.text();
                
                if (robotsContent.includes('Sitemap:')) {
                    this.log('technicalSEO', 'Robots.txt: Sitemap reference present', 'passed');
                } else {
                    this.log('technicalSEO', 'Robots.txt: Sitemap reference missing', 'failed');
                }
                
                if (robotsContent.includes('User-agent: *')) {
                    this.log('technicalSEO', 'Robots.txt: User-agent directive present', 'passed');
                } else {
                    this.log('technicalSEO', 'Robots.txt: User-agent directive missing', 'failed');
                }
                
            } else {
                this.log('technicalSEO', 'Robots.txt: FILE MISSING', 'failed');
            }
            
            // Internal linking validation
            let totalInternalLinks = 0;
            for (const page of this.criticalPages.slice(0, 5)) { // Sample check
                const response = await fetch(`./${page}`);
                if (response.ok) {
                    const content = await response.text();
                    const internalLinks = (content.match(/href="[^"]*\.html"/g) || []).length;
                    totalInternalLinks += internalLinks;
                }
            }
            
            const avgInternalLinks = totalInternalLinks / 5;
            if (avgInternalLinks >= 5) {
                this.log('technicalSEO', `Internal linking: Average ${avgInternalLinks.toFixed(1)} links per page - GOOD`, 'passed');
            } else {
                this.log('technicalSEO', `Internal linking: Average ${avgInternalLinks.toFixed(1)} links per page - INSUFFICIENT`, 'failed');
            }
            
        } catch (error) {
            this.log('technicalSEO', `Technical SEO audit error: ${error.message}`, 'failed');
        }
    }

    async auditContentSEO() {
        console.log('\n📝 Auditing Content SEO...');
        
        const targetKeywords = [
            'json validator',
            'json formatter',
            'json beautifier',
            'json converter',
            'json tools',
            'json minifier',
            'json parser'
        ];
        
        let keywordCoverage = 0;
        
        for (const page of this.criticalPages) {
            try {
                const response = await fetch(`./${page}`);
                if (!response.ok) continue;
                
                const content = await response.text().toLowerCase();
                
                // Check keyword presence
                const pageKeywords = targetKeywords.filter(keyword => 
                    content.includes(keyword.toLowerCase())
                );
                
                if (pageKeywords.length >= 2) {
                    keywordCoverage++;
                    this.log('contentSEO', `${page}: Keyword coverage good (${pageKeywords.length} keywords)`, 'passed');
                } else {
                    this.log('contentSEO', `${page}: Keyword coverage poor (${pageKeywords.length} keywords)`, 'failed');
                }
                
                // Check content length
                const textContent = content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
                const wordCount = textContent.split(' ').length;
                
                if (wordCount >= 300) {
                    this.log('contentSEO', `${page}: Content length sufficient (${wordCount} words)`, 'passed');
                } else {
                    this.log('contentSEO', `${page}: Content length insufficient (${wordCount} words)`, 'failed');
                }
                
            } catch (error) {
                this.log('contentSEO', `${page}: Content audit error - ${error.message}`, 'failed');
            }
        }
        
        const keywordCoveragePercentage = (keywordCoverage / this.criticalPages.length) * 100;
        if (keywordCoveragePercentage >= 80) {
            this.log('contentSEO', `Overall keyword coverage: EXCELLENT (${keywordCoveragePercentage.toFixed(1)}%)`, 'passed');
        } else if (keywordCoveragePercentage >= 60) {
            this.log('contentSEO', `Overall keyword coverage: GOOD (${keywordCoveragePercentage.toFixed(1)}%)`, 'passed');
        } else {
            this.log('contentSEO', `Overall keyword coverage: POOR (${keywordCoveragePercentage.toFixed(1)}%)`, 'failed');
        }
    }

    async auditStructuredData() {
        console.log('\n🏗️ Auditing Structured Data...');
        
        for (const page of this.criticalPages.slice(0, 8)) { // Sample check
            try {
                const response = await fetch(`./${page}`);
                if (!response.ok) continue;
                
                const content = await response.text();
                
                // Check for JSON-LD structured data
                const jsonLdMatch = content.match(/<script type="application\/ld\+json">(.*?)<\/script>/s);
                if (jsonLdMatch) {
                    try {
                        const structuredData = JSON.parse(jsonLdMatch[1]);
                        
                        // Validate required Schema.org properties
                        if (structuredData['@context'] && structuredData['@type']) {
                            this.log('structuredData', `${page}: Valid Schema.org markup`, 'passed');
                            
                            // Check for SoftwareApplication type
                            if (structuredData['@type'] === 'SoftwareApplication') {
                                this.log('structuredData', `${page}: Correct schema type (SoftwareApplication)`, 'passed');
                            } else {
                                this.log('structuredData', `${page}: Schema type not optimal`, 'failed');
                            }
                            
                            // Check for required properties
                            const requiredProps = ['name', 'description', 'url'];
                            let propsFound = 0;
                            requiredProps.forEach(prop => {
                                if (structuredData[prop]) propsFound++;
                            });
                            
                            if (propsFound === requiredProps.length) {
                                this.log('structuredData', `${page}: All required properties present`, 'passed');
                            } else {
                                this.log('structuredData', `${page}: Missing required properties (${propsFound}/${requiredProps.length})`, 'failed');
                            }
                            
                        } else {
                            this.log('structuredData', `${page}: Invalid Schema.org structure`, 'failed');
                        }
                        
                    } catch (parseError) {
                        this.log('structuredData', `${page}: Invalid JSON-LD syntax`, 'failed');
                    }
                } else {
                    this.log('structuredData', `${page}: No structured data found`, 'failed');
                }
                
            } catch (error) {
                this.log('structuredData', `${page}: Structured data audit error - ${error.message}`, 'failed');
            }
        }
    }

    async auditPerformance() {
        console.log('\n⚡ Auditing Performance for SEO...');
        
        try {
            // Check for minified assets
            const cssMinResponse = await fetch('./assets/css/modern-styles.min.css');
            const jsMinResponse = await fetch('./assets/js/shared.min.js');
            
            if (cssMinResponse.ok && jsMinResponse.ok) {
                this.log('performance', 'Minified assets: CSS and JS minified versions available', 'passed');
            } else {
                this.log('performance', 'Minified assets: Missing minified versions', 'failed');
            }
            
            // Check for lazy loading implementation
            const lazyLoadResponse = await fetch('./assets/js/lazy-loading.js');
            if (lazyLoadResponse.ok) {
                this.log('performance', 'Lazy loading: Implementation available', 'passed');
            } else {
                this.log('performance', 'Lazy loading: Not implemented', 'failed');
            }
            
            // Check for service worker
            const swResponse = await fetch('./sw.js');
            if (swResponse.ok) {
                this.log('performance', 'Service worker: Available for caching', 'passed');
            } else {
                this.log('performance', 'Service worker: Not implemented', 'failed');
            }
            
            // Check for performance monitoring
            const perfMonitorResponse = await fetch('./assets/js/performance-monitor.js');
            if (perfMonitorResponse.ok) {
                this.log('performance', 'Performance monitoring: Implementation available', 'passed');
            } else {
                this.log('performance', 'Performance monitoring: Not implemented', 'failed');
            }
            
            // Check for image optimization
            const imageOptResponse = await fetch('./assets/js/image-optimization.js');
            if (imageOptResponse.ok) {
                this.log('performance', 'Image optimization: Implementation available', 'passed');
            } else {
                this.log('performance', 'Image optimization: Not implemented', 'failed');
            }
            
        } catch (error) {
            this.log('performance', `Performance audit error: ${error.message}`, 'failed');
        }
    }

    generateFinalSEOReport() {
        console.log('\n' + '='.repeat(70));
        console.log('FINAL SEO AUDIT & TECHNICAL VALIDATION REPORT');
        console.log('='.repeat(70));
        
        const categories = ['onPageSEO', 'technicalSEO', 'contentSEO', 'structuredData', 'performance'];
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
        console.log(`OVERALL SEO READINESS: ${overallPercentage}%`);
        console.log(`Total Checks: ${overallTotal} | Passed: ${overallPassed} | Failed: ${overallTotal - overallPassed}`);
        console.log(`Critical Issues: ${criticalIssues} categories below 70%`);
        
        if (overallPercentage >= 90 && criticalIssues === 0) {
            console.log('✅ EXCELLENT - Site is SEO-optimized and ready for launch');
        } else if (overallPercentage >= 80 && criticalIssues <= 1) {
            console.log('✅ GOOD - Site meets most SEO requirements');
        } else if (overallPercentage >= 70) {
            console.log('⚠️  FAIR - Address critical issues before launch');
        } else {
            console.log('❌ POOR - Significant SEO improvements required');
        }
        
        console.log('\n📋 PRE-LAUNCH SEO CHECKLIST:');
        console.log('□ All pages have unique, optimized titles and descriptions');
        console.log('□ Structured data is valid and comprehensive');
        console.log('□ Sitemap includes all important pages');
        console.log('□ Internal linking strategy is implemented');
        console.log('□ Performance optimizations are in place');
        console.log('□ Mobile responsiveness is verified');
        console.log('□ Core Web Vitals meet Google standards');
        
        console.log('='.repeat(70));
    }

    async runFullAudit() {
        console.log('🚀 Starting Final SEO Audit & Technical Validation...');
        
        await this.auditOnPageSEO();
        await this.auditTechnicalSEO();
        await this.auditContentSEO();
        await this.auditStructuredData();
        await this.auditPerformance();
        
        this.generateFinalSEOReport();
    }
}

// Run final SEO audit
const auditor = new FinalSEOAuditor();
auditor.runFullAudit().catch(console.error);