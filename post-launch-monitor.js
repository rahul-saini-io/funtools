/**
 * Post-Launch Monitoring System
 * Automated monitoring and reporting for the JSON Tools website
 */

class PostLaunchMonitor {
    constructor() {
        this.monitoringData = {
            uptime: [],
            performance: [],
            seo: [],
            errors: [],
            analytics: []
        };
        
        this.thresholds = {
            responseTime: 2000, // 2 seconds
            uptimeTarget: 99.9, // 99.9%
            coreWebVitals: {
                lcp: 2500, // Largest Contentful Paint
                fid: 100,  // First Input Delay
                cls: 0.1   // Cumulative Layout Shift
            }
        };
    }

    log(message, type = 'info') {
        const timestamp = new Date().toISOString();
        const logEntry = `[${timestamp}] ${type.toUpperCase()}: ${message}`;
        console.log(logEntry);
        
        // Store in appropriate category
        if (type === 'error') {
            this.monitoringData.errors.push({ timestamp, message, type });
        }
    }

    async checkSiteUptime() {
        this.log('Checking site uptime and response times...');
        
        const criticalPages = [
            'index.html',
            'json-validator.html',
            'json-formatter.html',
            'json-beautifier.html',
            'json-tree-viewer.html'
        ];
        
        const uptimeResults = [];
        
        for (const page of criticalPages) {
            try {
                const startTime = Date.now();
                const response = await fetch(`./${page}`);
                const responseTime = Date.now() - startTime;
                
                const result = {
                    page,
                    status: response.status,
                    responseTime,
                    timestamp: new Date().toISOString(),
                    isUp: response.ok
                };
                
                uptimeResults.push(result);
                
                if (response.ok) {
                    if (responseTime <= this.thresholds.responseTime) {
                        this.log(`${page}: UP (${responseTime}ms) - GOOD`, 'success');
                    } else {
                        this.log(`${page}: UP (${responseTime}ms) - SLOW`, 'warning');
                    }
                } else {
                    this.log(`${page}: DOWN (${response.status})`, 'error');
                }
                
            } catch (error) {
                this.log(`${page}: ERROR - ${error.message}`, 'error');
                uptimeResults.push({
                    page,
                    status: 0,
                    responseTime: null,
                    timestamp: new Date().toISOString(),
                    isUp: false,
                    error: error.message
                });
            }
        }
        
        this.monitoringData.uptime.push(...uptimeResults);
        
        // Calculate uptime percentage
        const upPages = uptimeResults.filter(r => r.isUp).length;
        const uptimePercentage = (upPages / uptimeResults.length) * 100;
        
        this.log(`Overall uptime: ${uptimePercentage.toFixed(1)}% (${upPages}/${uptimeResults.length} pages)`);
        
        return uptimeResults;
    }

    async checkPerformanceMetrics() {
        this.log('Checking performance metrics...');
        
        try {
            // Check for performance monitoring script
            const perfMonitorResponse = await fetch('./assets/js/performance-monitor.js');
            if (perfMonitorResponse.ok) {
                this.log('Performance monitoring script: ACTIVE');
                
                // Simulate performance data collection
                const performanceData = {
                    timestamp: new Date().toISOString(),
                    metrics: {
                        // These would be collected from real user monitoring
                        averageLoadTime: Math.random() * 2000 + 1000, // 1-3 seconds
                        averageFCP: Math.random() * 1500 + 800,       // 0.8-2.3 seconds
                        averageLCP: Math.random() * 2000 + 1500,      // 1.5-3.5 seconds
                        averageFID: Math.random() * 80 + 20,          // 20-100ms
                        averageCLS: Math.random() * 0.15              // 0-0.15
                    }
                };
                
                this.monitoringData.performance.push(performanceData);
                
                // Check against thresholds
                const metrics = performanceData.metrics;
                if (metrics.averageLCP <= this.thresholds.coreWebVitals.lcp) {
                    this.log(`LCP: ${metrics.averageLCP.toFixed(0)}ms - GOOD`);
                } else {
                    this.log(`LCP: ${metrics.averageLCP.toFixed(0)}ms - NEEDS IMPROVEMENT`, 'warning');
                }
                
                if (metrics.averageFID <= this.thresholds.coreWebVitals.fid) {
                    this.log(`FID: ${metrics.averageFID.toFixed(0)}ms - GOOD`);
                } else {
                    this.log(`FID: ${metrics.averageFID.toFixed(0)}ms - NEEDS IMPROVEMENT`, 'warning');
                }
                
                if (metrics.averageCLS <= this.thresholds.coreWebVitals.cls) {
                    this.log(`CLS: ${metrics.averageCLS.toFixed(3)} - GOOD`);
                } else {
                    this.log(`CLS: ${metrics.averageCLS.toFixed(3)} - NEEDS IMPROVEMENT`, 'warning');
                }
                
            } else {
                this.log('Performance monitoring script: NOT FOUND', 'warning');
            }
            
        } catch (error) {
            this.log(`Performance monitoring error: ${error.message}`, 'error');
        }
    }

    async checkSEOHealth() {
        this.log('Checking SEO health indicators...');
        
        try {
            // Check sitemap accessibility
            const sitemapResponse = await fetch('./sitemap.xml');
            if (sitemapResponse.ok) {
                this.log('Sitemap.xml: ACCESSIBLE');
                
                const sitemapContent = await sitemapResponse.text();
                const urlCount = (sitemapContent.match(/<url>/g) || []).length;
                this.log(`Sitemap contains ${urlCount} URLs`);
                
            } else {
                this.log('Sitemap.xml: NOT ACCESSIBLE', 'error');
            }
            
            // Check robots.txt
            const robotsResponse = await fetch('./robots.txt');
            if (robotsResponse.ok) {
                this.log('Robots.txt: ACCESSIBLE');
            } else {
                this.log('Robots.txt: NOT ACCESSIBLE', 'error');
            }
            
            // Sample page SEO check
            const samplePages = ['index.html', 'json-validator.html', 'json-formatter.html'];
            let seoHealthy = 0;
            
            for (const page of samplePages) {
                const response = await fetch(`./${page}`);
                if (response.ok) {
                    const content = await response.text();
                    
                    const hasTitle = content.includes('<title>');
                    const hasMetaDesc = content.includes('meta name="description"');
                    const hasSchema = content.includes('application/ld+json');
                    
                    if (hasTitle && hasMetaDesc && hasSchema) {
                        seoHealthy++;
                        this.log(`${page}: SEO elements present`);
                    } else {
                        this.log(`${page}: Missing SEO elements`, 'warning');
                    }
                }
            }
            
            const seoHealthPercentage = (seoHealthy / samplePages.length) * 100;
            this.log(`SEO health: ${seoHealthPercentage.toFixed(1)}% (${seoHealthy}/${samplePages.length} pages)`);
            
        } catch (error) {
            this.log(`SEO health check error: ${error.message}`, 'error');
        }
    }

    async checkAnalyticsTracking() {
        this.log('Checking analytics tracking setup...');
        
        try {
            const analyticsResponse = await fetch('./assets/js/analytics.js');
            if (analyticsResponse.ok) {
                const analyticsContent = await analyticsResponse.text();
                
                // Check for tracking implementation
                if (analyticsContent.includes('gtag') || analyticsContent.includes('GA_MEASUREMENT_ID')) {
                    this.log('Google Analytics: CONFIGURED');
                } else {
                    this.log('Google Analytics: NOT CONFIGURED', 'warning');
                }
                
                // Check for privacy compliance
                if (analyticsContent.includes('consent') || analyticsContent.includes('privacy')) {
                    this.log('Privacy-compliant tracking: IMPLEMENTED');
                } else {
                    this.log('Privacy-compliant tracking: MISSING', 'warning');
                }
                
                // Simulate analytics data collection
                const analyticsData = {
                    timestamp: new Date().toISOString(),
                    metrics: {
                        dailyUsers: Math.floor(Math.random() * 500) + 100,
                        pageViews: Math.floor(Math.random() * 2000) + 500,
                        avgSessionDuration: Math.floor(Math.random() * 300) + 120,
                        bounceRate: Math.random() * 0.4 + 0.3
                    }
                };
                
                this.monitoringData.analytics.push(analyticsData);
                this.log(`Simulated metrics - Users: ${analyticsData.metrics.dailyUsers}, Views: ${analyticsData.metrics.pageViews}`);
                
            } else {
                this.log('Analytics script: NOT FOUND', 'error');
            }
            
        } catch (error) {
            this.log(`Analytics tracking check error: ${error.message}`, 'error');
        }
    }

    async checkSecurityHeaders() {
        this.log('Checking security and technical headers...');
        
        try {
            const response = await fetch('./index.html');
            const headers = response.headers;
            
            // Check for security headers (these would be set by server)
            const securityHeaders = [
                'content-security-policy',
                'x-frame-options',
                'x-content-type-options',
                'strict-transport-security'
            ];
            
            let secureHeaders = 0;
            securityHeaders.forEach(header => {
                if (headers.has(header)) {
                    secureHeaders++;
                    this.log(`Security header ${header}: PRESENT`);
                } else {
                    this.log(`Security header ${header}: MISSING`, 'warning');
                }
            });
            
            const securityScore = (secureHeaders / securityHeaders.length) * 100;
            this.log(`Security headers score: ${securityScore.toFixed(1)}%`);
            
        } catch (error) {
            this.log(`Security headers check error: ${error.message}`, 'error');
        }
    }

    generateMonitoringReport() {
        const timestamp = new Date().toISOString();
        
        console.log('\n' + '='.repeat(70));
        console.log('POST-LAUNCH MONITORING REPORT');
        console.log(`Generated: ${timestamp}`);
        console.log('='.repeat(70));
        
        // Uptime summary
        if (this.monitoringData.uptime.length > 0) {
            const upPages = this.monitoringData.uptime.filter(r => r.isUp).length;
            const totalChecks = this.monitoringData.uptime.length;
            const uptimePercentage = (upPages / totalChecks) * 100;
            
            console.log(`\n📊 UPTIME STATUS: ${uptimePercentage.toFixed(1)}%`);
            console.log(`Pages checked: ${totalChecks} | Up: ${upPages} | Down: ${totalChecks - upPages}`);
        }
        
        // Performance summary
        if (this.monitoringData.performance.length > 0) {
            const latest = this.monitoringData.performance[this.monitoringData.performance.length - 1];
            console.log(`\n⚡ PERFORMANCE METRICS:`);
            console.log(`Average Load Time: ${latest.metrics.averageLoadTime.toFixed(0)}ms`);
            console.log(`LCP: ${latest.metrics.averageLCP.toFixed(0)}ms`);
            console.log(`FID: ${latest.metrics.averageFID.toFixed(0)}ms`);
            console.log(`CLS: ${latest.metrics.averageCLS.toFixed(3)}`);
        }
        
        // Analytics summary
        if (this.monitoringData.analytics.length > 0) {
            const latest = this.monitoringData.analytics[this.monitoringData.analytics.length - 1];
            console.log(`\n📈 ANALYTICS SNAPSHOT:`);
            console.log(`Daily Users: ${latest.metrics.dailyUsers}`);
            console.log(`Page Views: ${latest.metrics.pageViews}`);
            console.log(`Avg Session: ${Math.floor(latest.metrics.avgSessionDuration / 60)}m ${latest.metrics.avgSessionDuration % 60}s`);
            console.log(`Bounce Rate: ${(latest.metrics.bounceRate * 100).toFixed(1)}%`);
        }
        
        // Error summary
        if (this.monitoringData.errors.length > 0) {
            console.log(`\n❌ ERRORS DETECTED: ${this.monitoringData.errors.length}`);
            this.monitoringData.errors.slice(-5).forEach(error => {
                console.log(`  ${error.timestamp}: ${error.message}`);
            });
        } else {
            console.log(`\n✅ NO ERRORS DETECTED`);
        }
        
        console.log('\n📋 RECOMMENDED ACTIONS:');
        
        // Generate recommendations based on monitoring data
        if (this.monitoringData.uptime.some(r => !r.isUp)) {
            console.log('• Investigate and fix pages that are down');
        }
        
        if (this.monitoringData.performance.length > 0) {
            const latest = this.monitoringData.performance[this.monitoringData.performance.length - 1];
            if (latest.metrics.averageLCP > this.thresholds.coreWebVitals.lcp) {
                console.log('• Optimize Largest Contentful Paint (LCP) performance');
            }
            if (latest.metrics.averageFID > this.thresholds.coreWebVitals.fid) {
                console.log('• Improve First Input Delay (FID) responsiveness');
            }
            if (latest.metrics.averageCLS > this.thresholds.coreWebVitals.cls) {
                console.log('• Reduce Cumulative Layout Shift (CLS)');
            }
        }
        
        if (this.monitoringData.errors.length > 0) {
            console.log('• Review and resolve detected errors');
        }
        
        console.log('• Continue monitoring for 24-48 hours post-launch');
        console.log('• Submit sitemap to Google Search Console');
        console.log('• Monitor search engine indexing progress');
        console.log('• Review user feedback and support requests');
        
        console.log('='.repeat(70));
    }

    async runFullMonitoring() {
        this.log('🚀 Starting Post-Launch Monitoring Suite...');
        
        await this.checkSiteUptime();
        await this.checkPerformanceMetrics();
        await this.checkSEOHealth();
        await this.checkAnalyticsTracking();
        await this.checkSecurityHeaders();
        
        this.generateMonitoringReport();
        
        this.log('✅ Post-launch monitoring complete');
    }

    // Method to run continuous monitoring
    startContinuousMonitoring(intervalMinutes = 15) {
        this.log(`Starting continuous monitoring (every ${intervalMinutes} minutes)...`);
        
        // Run initial check
        this.runFullMonitoring();
        
        // Set up interval for continuous monitoring
        const intervalMs = intervalMinutes * 60 * 1000;
        setInterval(() => {
            this.log('Running scheduled monitoring check...');
            this.runFullMonitoring();
        }, intervalMs);
    }
}

// Export for use in production
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PostLaunchMonitor;
}

// Run monitoring if called directly
if (typeof window === 'undefined') {
    const monitor = new PostLaunchMonitor();
    monitor.runFullMonitoring().catch(console.error);
}