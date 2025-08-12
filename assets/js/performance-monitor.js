/**
 * Performance Monitor for FunTools
 * Monitors Core Web Vitals and provides performance insights
 */

class PerformanceMonitor {
    constructor() {
        this.metrics = {
            lcp: null,
            fid: null,
            cls: null,
            fcp: null,
            ttfb: null,
            loadTime: null
        };
        
        this.thresholds = {
            lcp: { good: 2500, poor: 4000 },
            fid: { good: 100, poor: 300 },
            cls: { good: 0.1, poor: 0.25 },
            fcp: { good: 1800, poor: 3000 },
            ttfb: { good: 800, poor: 1800 },
            loadTime: { good: 2000, poor: 4000 }
        };
        
        this.observers = new Map();
        this.init();
    }

    init() {
        // Wait for page to be fully loaded
        if (document.readyState === 'complete') {
            this.startMonitoring();
        } else {
            window.addEventListener('load', () => this.startMonitoring());
        }
    }

    startMonitoring() {
        this.measureLoadTime();
        this.measureTTFB();
        this.measureLCP();
        this.measureFID();
        this.measureCLS();
        this.measureFCP();
        
        // Report metrics after a delay to ensure all measurements are complete
        setTimeout(() => {
            this.reportMetrics();
        }, 5000);
    }

    measureLoadTime() {
        const navigationEntry = performance.getEntriesByType('navigation')[0];
        if (navigationEntry) {
            this.metrics.loadTime = navigationEntry.loadEventEnd - navigationEntry.fetchStart;
        }
    }

    measureTTFB() {
        const navigationEntry = performance.getEntriesByType('navigation')[0];
        if (navigationEntry) {
            this.metrics.ttfb = navigationEntry.responseStart - navigationEntry.fetchStart;
        }
    }

    measureLCP() {
        if ('PerformanceObserver' in window) {
            try {
                const observer = new PerformanceObserver((list) => {
                    const entries = list.getEntries();
                    const lastEntry = entries[entries.length - 1];
                    this.metrics.lcp = lastEntry.startTime;
                });
                
                observer.observe({ entryTypes: ['largest-contentful-paint'] });
                this.observers.set('lcp', observer);
            } catch (error) {
                console.warn('LCP measurement not supported:', error);
            }
        }
    }

    measureFID() {
        if ('PerformanceObserver' in window) {
            try {
                const observer = new PerformanceObserver((list) => {
                    const entries = list.getEntries();
                    entries.forEach(entry => {
                        if (entry.name === 'first-input') {
                            this.metrics.fid = entry.processingStart - entry.startTime;
                        }
                    });
                });
                
                observer.observe({ entryTypes: ['first-input'] });
                this.observers.set('fid', observer);
            } catch (error) {
                console.warn('FID measurement not supported:', error);
            }
        }
    }

    measureCLS() {
        if ('PerformanceObserver' in window) {
            try {
                let clsValue = 0;
                let sessionValue = 0;
                let sessionEntries = [];
                
                const observer = new PerformanceObserver((list) => {
                    const entries = list.getEntries();
                    
                    entries.forEach(entry => {
                        if (!entry.hadRecentInput) {
                            const firstSessionEntry = sessionEntries[0];
                            const lastSessionEntry = sessionEntries[sessionEntries.length - 1];
                            
                            if (sessionValue && 
                                entry.startTime - lastSessionEntry.startTime < 1000 &&
                                entry.startTime - firstSessionEntry.startTime < 5000) {
                                sessionValue += entry.value;
                                sessionEntries.push(entry);
                            } else {
                                sessionValue = entry.value;
                                sessionEntries = [entry];
                            }
                            
                            if (sessionValue > clsValue) {
                                clsValue = sessionValue;
                                this.metrics.cls = clsValue;
                            }
                        }
                    });
                });
                
                observer.observe({ entryTypes: ['layout-shift'] });
                this.observers.set('cls', observer);
            } catch (error) {
                console.warn('CLS measurement not supported:', error);
            }
        }
    }

    measureFCP() {
        if ('PerformanceObserver' in window) {
            try {
                const observer = new PerformanceObserver((list) => {
                    const entries = list.getEntries();
                    entries.forEach(entry => {
                        if (entry.name === 'first-contentful-paint') {
                            this.metrics.fcp = entry.startTime;
                        }
                    });
                });
                
                observer.observe({ entryTypes: ['paint'] });
                this.observers.set('fcp', observer);
            } catch (error) {
                console.warn('FCP measurement not supported:', error);
            }
        }
    }

    getMetricRating(metric, value) {
        if (value === null || value === undefined) return 'unknown';
        
        const threshold = this.thresholds[metric];
        if (!threshold) return 'unknown';
        
        if (value <= threshold.good) return 'good';
        if (value <= threshold.poor) return 'needs-improvement';
        return 'poor';
    }

    formatMetric(metric, value) {
        if (value === null || value === undefined) return 'N/A';
        
        // Format based on metric type
        switch (metric) {
            case 'cls':
                return value.toFixed(3);
            case 'lcp':
            case 'fid':
            case 'fcp':
            case 'ttfb':
            case 'loadTime':
                return `${Math.round(value)}ms`;
            default:
                return value.toString();
        }
    }

    reportMetrics() {
        const report = {
            timestamp: new Date().toISOString(),
            url: window.location.href,
            userAgent: navigator.userAgent,
            connection: this.getConnectionInfo(),
            metrics: {}
        };

        // Process each metric
        Object.entries(this.metrics).forEach(([key, value]) => {
            report.metrics[key] = {
                value: value,
                formatted: this.formatMetric(key, value),
                rating: this.getMetricRating(key, value)
            };
        });

        // Calculate overall score
        report.overallScore = this.calculateOverallScore();
        
        // Log to console in development
        if (this.isDevelopment()) {
            this.logMetricsToConsole(report);
        }
        
        // Store metrics locally
        this.storeMetrics(report);
        
        // Send to analytics if configured
        this.sendToAnalytics(report);
        
        return report;
    }

    calculateOverallScore() {
        const scores = [];
        
        // Core Web Vitals (weighted more heavily)
        if (this.metrics.lcp !== null) {
            scores.push({ 
                score: this.getMetricScore('lcp', this.metrics.lcp), 
                weight: 3 
            });
        }
        
        if (this.metrics.fid !== null) {
            scores.push({ 
                score: this.getMetricScore('fid', this.metrics.fid), 
                weight: 3 
            });
        }
        
        if (this.metrics.cls !== null) {
            scores.push({ 
                score: this.getMetricScore('cls', this.metrics.cls), 
                weight: 3 
            });
        }
        
        // Other metrics
        if (this.metrics.fcp !== null) {
            scores.push({ 
                score: this.getMetricScore('fcp', this.metrics.fcp), 
                weight: 2 
            });
        }
        
        if (this.metrics.ttfb !== null) {
            scores.push({ 
                score: this.getMetricScore('ttfb', this.metrics.ttfb), 
                weight: 1 
            });
        }
        
        if (this.metrics.loadTime !== null) {
            scores.push({ 
                score: this.getMetricScore('loadTime', this.metrics.loadTime), 
                weight: 2 
            });
        }
        
        if (scores.length === 0) return 0;
        
        const weightedSum = scores.reduce((sum, item) => sum + (item.score * item.weight), 0);
        const totalWeight = scores.reduce((sum, item) => sum + item.weight, 0);
        
        return Math.round(weightedSum / totalWeight);
    }

    getMetricScore(metric, value) {
        const rating = this.getMetricRating(metric, value);
        
        switch (rating) {
            case 'good': return 100;
            case 'needs-improvement': return 50;
            case 'poor': return 0;
            default: return 0;
        }
    }

    getConnectionInfo() {
        if ('connection' in navigator) {
            const conn = navigator.connection;
            return {
                effectiveType: conn.effectiveType,
                downlink: conn.downlink,
                rtt: conn.rtt,
                saveData: conn.saveData
            };
        }
        return null;
    }

    isDevelopment() {
        return window.location.hostname === 'localhost' || 
               window.location.hostname === '127.0.0.1' ||
               window.location.hostname.includes('dev');
    }

    logMetricsToConsole(report) {
        console.group('🚀 Performance Metrics');
        console.log('Overall Score:', `${report.overallScore}/100`);
        
        console.group('Core Web Vitals');
        console.log(`LCP: ${report.metrics.lcp.formatted} (${report.metrics.lcp.rating})`);
        console.log(`FID: ${report.metrics.fid.formatted} (${report.metrics.fid.rating})`);
        console.log(`CLS: ${report.metrics.cls.formatted} (${report.metrics.cls.rating})`);
        console.groupEnd();
        
        console.group('Other Metrics');
        console.log(`FCP: ${report.metrics.fcp.formatted} (${report.metrics.fcp.rating})`);
        console.log(`TTFB: ${report.metrics.ttfb.formatted} (${report.metrics.ttfb.rating})`);
        console.log(`Load Time: ${report.metrics.loadTime.formatted} (${report.metrics.loadTime.rating})`);
        console.groupEnd();
        
        if (report.connection) {
            console.group('Connection Info');
            console.log('Effective Type:', report.connection.effectiveType);
            console.log('Downlink:', `${report.connection.downlink} Mbps`);
            console.log('RTT:', `${report.connection.rtt}ms`);
            console.log('Save Data:', report.connection.saveData);
            console.groupEnd();
        }
        
        console.groupEnd();
    }

    storeMetrics(report) {
        try {
            const stored = JSON.parse(localStorage.getItem('funtools-performance') || '[]');
            stored.push(report);
            
            // Keep only last 10 reports
            if (stored.length > 10) {
                stored.splice(0, stored.length - 10);
            }
            
            localStorage.setItem('funtools-performance', JSON.stringify(stored));
        } catch (error) {
            console.warn('Failed to store performance metrics:', error);
        }
    }

    sendToAnalytics(report) {
        // Send to analytics service if available
        if (typeof gtag !== 'undefined') {
            // Google Analytics 4
            gtag('event', 'web_vitals', {
                event_category: 'Performance',
                lcp: report.metrics.lcp.value,
                fid: report.metrics.fid.value,
                cls: report.metrics.cls.value,
                overall_score: report.overallScore
            });
        }
        
        // Send to custom analytics endpoint
        if (window.FunTools && window.FunTools.Analytics) {
            window.FunTools.Analytics.trackPerformance(report);
        }
    }

    // Public methods
    getCurrentMetrics() {
        return { ...this.metrics };
    }

    getStoredMetrics() {
        try {
            return JSON.parse(localStorage.getItem('funtools-performance') || '[]');
        } catch (error) {
            return [];
        }
    }

    clearStoredMetrics() {
        localStorage.removeItem('funtools-performance');
    }

    // Force a new measurement
    remeasure() {
        // Disconnect existing observers
        this.observers.forEach(observer => observer.disconnect());
        this.observers.clear();
        
        // Reset metrics
        Object.keys(this.metrics).forEach(key => {
            this.metrics[key] = null;
        });
        
        // Start monitoring again
        this.startMonitoring();
    }

    // Get performance recommendations
    getRecommendations() {
        const recommendations = [];
        
        if (this.metrics.lcp > this.thresholds.lcp.poor) {
            recommendations.push({
                metric: 'LCP',
                issue: 'Largest Contentful Paint is too slow',
                suggestions: [
                    'Optimize images and use modern formats (WebP, AVIF)',
                    'Implement lazy loading for non-critical images',
                    'Minimize render-blocking resources',
                    'Use a CDN for faster content delivery'
                ]
            });
        }
        
        if (this.metrics.fid > this.thresholds.fid.poor) {
            recommendations.push({
                metric: 'FID',
                issue: 'First Input Delay is too high',
                suggestions: [
                    'Minimize JavaScript execution time',
                    'Split large JavaScript bundles',
                    'Use web workers for heavy computations',
                    'Defer non-critical JavaScript'
                ]
            });
        }
        
        if (this.metrics.cls > this.thresholds.cls.poor) {
            recommendations.push({
                metric: 'CLS',
                issue: 'Cumulative Layout Shift is too high',
                suggestions: [
                    'Set explicit dimensions for images and videos',
                    'Reserve space for dynamic content',
                    'Avoid inserting content above existing content',
                    'Use CSS transforms instead of changing layout properties'
                ]
            });
        }
        
        if (this.metrics.loadTime > this.thresholds.loadTime.poor) {
            recommendations.push({
                metric: 'Load Time',
                issue: 'Page load time is too slow',
                suggestions: [
                    'Enable compression (gzip/brotli)',
                    'Minify CSS and JavaScript',
                    'Optimize images and use appropriate formats',
                    'Implement caching strategies'
                ]
            });
        }
        
        return recommendations;
    }

    // Create performance dashboard
    createDashboard() {
        const dashboard = document.createElement('div');
        dashboard.id = 'performance-dashboard';
        dashboard.style.cssText = `
            position: fixed;
            top: 10px;
            right: 10px;
            background: rgba(0, 0, 0, 0.9);
            color: white;
            padding: 15px;
            border-radius: 8px;
            font-family: monospace;
            font-size: 12px;
            z-index: 10000;
            max-width: 300px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        `;
        
        const report = this.reportMetrics();
        
        dashboard.innerHTML = `
            <div style="font-weight: bold; margin-bottom: 10px;">
                Performance Score: ${report.overallScore}/100
            </div>
            <div style="margin-bottom: 5px;">
                LCP: <span style="color: ${this.getRatingColor(report.metrics.lcp.rating)}">${report.metrics.lcp.formatted}</span>
            </div>
            <div style="margin-bottom: 5px;">
                FID: <span style="color: ${this.getRatingColor(report.metrics.fid.rating)}">${report.metrics.fid.formatted}</span>
            </div>
            <div style="margin-bottom: 5px;">
                CLS: <span style="color: ${this.getRatingColor(report.metrics.cls.rating)}">${report.metrics.cls.formatted}</span>
            </div>
            <div style="margin-bottom: 5px;">
                Load: <span style="color: ${this.getRatingColor(report.metrics.loadTime.rating)}">${report.metrics.loadTime.formatted}</span>
            </div>
            <button onclick="this.parentElement.remove()" style="
                background: #666;
                border: none;
                color: white;
                padding: 5px 10px;
                border-radius: 4px;
                cursor: pointer;
                margin-top: 10px;
            ">Close</button>
        `;
        
        document.body.appendChild(dashboard);
        
        return dashboard;
    }

    getRatingColor(rating) {
        switch (rating) {
            case 'good': return '#10b981';
            case 'needs-improvement': return '#f59e0b';
            case 'poor': return '#ef4444';
            default: return '#6b7280';
        }
    }

    // Cleanup
    destroy() {
        this.observers.forEach(observer => observer.disconnect());
        this.observers.clear();
    }
}

// Resource timing analyzer
class ResourceAnalyzer {
    static analyzeResources() {
        const resources = performance.getEntriesByType('resource');
        const analysis = {
            total: resources.length,
            byType: {},
            slowest: [],
            largest: [],
            blocking: []
        };
        
        resources.forEach(resource => {
            const type = this.getResourceType(resource);
            
            if (!analysis.byType[type]) {
                analysis.byType[type] = {
                    count: 0,
                    totalSize: 0,
                    totalTime: 0
                };
            }
            
            analysis.byType[type].count++;
            analysis.byType[type].totalSize += resource.transferSize || 0;
            analysis.byType[type].totalTime += resource.duration;
            
            // Track slowest resources
            if (resource.duration > 100) {
                analysis.slowest.push({
                    name: resource.name,
                    duration: resource.duration,
                    type: type
                });
            }
            
            // Track largest resources
            if (resource.transferSize > 50000) {
                analysis.largest.push({
                    name: resource.name,
                    size: resource.transferSize,
                    type: type
                });
            }
            
            // Track render-blocking resources
            if (this.isRenderBlocking(resource)) {
                analysis.blocking.push({
                    name: resource.name,
                    duration: resource.duration,
                    type: type
                });
            }
        });
        
        // Sort arrays
        analysis.slowest.sort((a, b) => b.duration - a.duration);
        analysis.largest.sort((a, b) => b.size - a.size);
        
        return analysis;
    }
    
    static getResourceType(resource) {
        const name = resource.name.toLowerCase();
        
        if (name.includes('.css')) return 'css';
        if (name.includes('.js')) return 'javascript';
        if (name.match(/\.(jpg|jpeg|png|gif|webp|avif|svg)$/)) return 'image';
        if (name.match(/\.(woff|woff2|ttf|otf)$/)) return 'font';
        if (name.includes('api/') || name.includes('.json')) return 'api';
        
        return 'other';
    }
    
    static isRenderBlocking(resource) {
        const name = resource.name.toLowerCase();
        return name.includes('.css') || 
               (name.includes('.js') && !name.includes('async') && !name.includes('defer'));
    }
}

// Initialize performance monitoring
document.addEventListener('DOMContentLoaded', () => {
    window.performanceMonitor = new PerformanceMonitor();
    
    // Add keyboard shortcut to show dashboard (Ctrl+Shift+P)
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.shiftKey && e.key === 'P') {
            e.preventDefault();
            window.performanceMonitor.createDashboard();
        }
    });
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PerformanceMonitor, ResourceAnalyzer };
}

// Add to FunTools namespace
if (typeof window !== 'undefined') {
    window.FunTools = window.FunTools || {};
    window.FunTools.PerformanceMonitor = PerformanceMonitor;
    window.FunTools.ResourceAnalyzer = ResourceAnalyzer;
}