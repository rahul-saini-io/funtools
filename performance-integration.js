/**
 * Performance Integration Script for FunTools
 * Integrates all performance optimizations and provides monitoring
 */

class PerformanceIntegration {
    constructor() {
        this.modules = new Map();
        this.metrics = new Map();
        this.initialized = false;
        this.config = {
            enableCriticalCSS: true,
            enableResourceOptimization: true,
            enableCoreWebVitals: true,
            enableLazyLoading: true,
            enablePerformanceMonitoring: true,
            reportingInterval: 30000, // 30 seconds
            metricsEndpoint: null // Set if you have analytics endpoint
        };
    }

    async init() {
        if (this.initialized) return;
        
        console.log('🚀 Initializing Performance Integration...');
        
        try {
            await this.loadModules();
            this.setupEventListeners();
            this.startMonitoring();
            this.initialized = true;
            
            console.log('✅ Performance Integration initialized successfully');
            
            // Report initial status
            this.reportStatus();
            
        } catch (error) {
            console.error('❌ Performance Integration failed:', error);
            throw error;
        }
    }

    async loadModules() {
        // Load performance modules based on configuration
        const moduleLoaders = [];
        
        if (this.config.enableCriticalCSS && window.FunTools?.CriticalCSSLoader) {
            moduleLoaders.push(this.initializeCriticalCSS());
        }
        
        if (this.config.enableResourceOptimization && window.FunTools?.ResourceOptimizer) {
            moduleLoaders.push(this.initializeResourceOptimizer());
        }
        
        if (this.config.enableCoreWebVitals && window.FunTools?.CoreWebVitalsOptimizer) {
            moduleLoaders.push(this.initializeCoreWebVitals());
        }
        
        if (this.config.enableLazyLoading && window.FunTools?.LazyLoader) {
            moduleLoaders.push(this.initializeLazyLoading());
        }
        
        if (this.config.enablePerformanceMonitoring && window.FunTools?.PerformanceMonitor) {
            moduleLoaders.push(this.initializePerformanceMonitor());
        }
        
        // Wait for all modules to initialize
        await Promise.all(moduleLoaders);
    }

    async initializeCriticalCSS() {
        try {
            const cssLoader = new window.FunTools.CriticalCSSLoader();
            this.modules.set('criticalCSS', cssLoader);
            console.log('✅ Critical CSS Loader initialized');
        } catch (error) {
            console.warn('⚠️ Critical CSS Loader failed to initialize:', error);
        }
    }

    async initializeResourceOptimizer() {
        try {
            const resourceOptimizer = new window.FunTools.ResourceOptimizer();
            this.modules.set('resourceOptimizer', resourceOptimizer);
            console.log('✅ Resource Optimizer initialized');
        } catch (error) {
            console.warn('⚠️ Resource Optimizer failed to initialize:', error);
        }
    }

    async initializeCoreWebVitals() {
        try {
            const coreWebVitals = new window.FunTools.CoreWebVitalsOptimizer();
            this.modules.set('coreWebVitals', coreWebVitals);
            console.log('✅ Core Web Vitals Optimizer initialized');
        } catch (error) {
            console.warn('⚠️ Core Web Vitals Optimizer failed to initialize:', error);
        }
    }

    async initializeLazyLoading() {
        try {
            const lazyLoader = new window.FunTools.LazyLoader();
            this.modules.set('lazyLoader', lazyLoader);
            console.log('✅ Lazy Loader initialized');
        } catch (error) {
            console.warn('⚠️ Lazy Loader failed to initialize:', error);
        }
    }

    async initializePerformanceMonitor() {
        try {
            const performanceMonitor = new window.FunTools.PerformanceMonitor();
            this.modules.set('performanceMonitor', performanceMonitor);
            console.log('✅ Performance Monitor initialized');
        } catch (error) {
            console.warn('⚠️ Performance Monitor failed to initialize:', error);
        }
    }

    setupEventListeners() {
        // Listen for performance events
        document.addEventListener('cssFullyLoaded', (event) => {
            this.handleCSSLoaded(event.detail);
        });

        document.addEventListener('imageLoaded', (event) => {
            this.handleImageLoaded(event.detail);
        });

        // Listen for Core Web Vitals updates
        window.addEventListener('load', () => {
            setTimeout(() => {
                this.collectMetrics();
            }, 3000);
        });

        // Listen for visibility changes to pause/resume monitoring
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.pauseMonitoring();
            } else {
                this.resumeMonitoring();
            }
        });

        // Listen for page unload to send final metrics
        window.addEventListener('beforeunload', () => {
            this.sendFinalMetrics();
        });
    }

    handleCSSLoaded(detail) {
        this.metrics.set('cssLoadTime', detail.totalLoadTime);
        console.log(`📊 CSS fully loaded in ${Math.round(detail.totalLoadTime)}ms`);
    }

    handleImageLoaded(detail) {
        const imageMetrics = this.metrics.get('imageLoads') || [];
        imageMetrics.push({
            src: detail.src,
            timestamp: Date.now()
        });
        this.metrics.set('imageLoads', imageMetrics);
    }

    startMonitoring() {
        if (this.monitoringInterval) return;
        
        this.monitoringInterval = setInterval(() => {
            this.collectMetrics();
            this.reportMetrics();
        }, this.config.reportingInterval);
        
        console.log('📊 Performance monitoring started');
    }

    pauseMonitoring() {
        if (this.monitoringInterval) {
            clearInterval(this.monitoringInterval);
            this.monitoringInterval = null;
            console.log('⏸️ Performance monitoring paused');
        }
    }

    resumeMonitoring() {
        if (!this.monitoringInterval) {
            this.startMonitoring();
            console.log('▶️ Performance monitoring resumed');
        }
    }

    collectMetrics() {
        const metrics = {
            timestamp: Date.now(),
            url: window.location.href,
            userAgent: navigator.userAgent,
            connection: this.getConnectionInfo(),
            performance: {}
        };

        // Collect metrics from each module
        this.modules.forEach((module, name) => {
            try {
                switch (name) {
                    case 'coreWebVitals':
                        metrics.performance.coreWebVitals = module.getMetrics();
                        break;
                    case 'performanceMonitor':
                        metrics.performance.monitor = module.getCurrentMetrics();
                        break;
                    case 'criticalCSS':
                        metrics.performance.css = module.getCSSLoadingStatus();
                        break;
                    case 'resourceOptimizer':
                        metrics.performance.resources = {
                            compressionSupport: module.getCompressionSupport()
                        };
                        break;
                    case 'lazyLoader':
                        if (module.getMetrics) {
                            metrics.performance.lazyLoading = module.getMetrics();
                        }
                        break;
                }
            } catch (error) {
                console.warn(`Failed to collect metrics from ${name}:`, error);
            }
        });

        // Store current metrics
        this.currentMetrics = metrics;
        return metrics;
    }

    reportMetrics() {
        if (!this.currentMetrics) return;
        
        // Log to console in development
        if (this.isDevelopment()) {
            console.log('📊 Performance Metrics:', this.currentMetrics);
        }
        
        // Send to analytics endpoint if configured
        if (this.config.metricsEndpoint) {
            this.sendToEndpoint(this.currentMetrics);
        }
        
        // Send to Google Analytics if available
        if (typeof gtag !== 'undefined') {
            this.sendToGoogleAnalytics(this.currentMetrics);
        }
    }

    sendToEndpoint(metrics) {
        fetch(this.config.metricsEndpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(metrics)
        }).catch(error => {
            console.warn('Failed to send metrics to endpoint:', error);
        });
    }

    sendToGoogleAnalytics(metrics) {
        const cwv = metrics.performance.coreWebVitals;
        if (cwv) {
            gtag('event', 'performance_metrics', {
                event_category: 'Performance',
                lcp: cwv.lcp?.value,
                fid: cwv.fid?.value,
                cls: cwv.cls?.value,
                custom_map: {
                    metric1: 'lcp',
                    metric2: 'fid',
                    metric3: 'cls'
                }
            });
        }
    }

    sendFinalMetrics() {
        // Send final metrics before page unload
        const finalMetrics = this.collectMetrics();
        finalMetrics.final = true;
        
        if (navigator.sendBeacon && this.config.metricsEndpoint) {
            navigator.sendBeacon(
                this.config.metricsEndpoint,
                JSON.stringify(finalMetrics)
            );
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

    reportStatus() {
        const status = {
            initialized: this.initialized,
            modules: Array.from(this.modules.keys()),
            config: this.config,
            metrics: this.currentMetrics ? Object.keys(this.currentMetrics.performance) : []
        };
        
        console.log('📊 Performance Integration Status:', status);
        return status;
    }

    // Public API methods
    getStatus() {
        return this.reportStatus();
    }

    getMetrics() {
        return this.currentMetrics;
    }

    updateConfig(newConfig) {
        this.config = { ...this.config, ...newConfig };
        console.log('⚙️ Performance config updated:', this.config);
    }

    forceMetricsCollection() {
        return this.collectMetrics();
    }

    // Performance optimization methods
    optimizeForConnection(connectionType) {
        switch (connectionType) {
            case 'slow-2g':
            case '2g':
                this.optimizeForSlowConnection();
                break;
            case '3g':
                this.optimizeForMediumConnection();
                break;
            case '4g':
            default:
                this.optimizeForFastConnection();
                break;
        }
    }

    optimizeForSlowConnection() {
        console.log('🐌 Optimizing for slow connection...');
        
        // Disable non-essential features
        this.config.enablePerformanceMonitoring = false;
        this.config.reportingInterval = 60000; // Reduce reporting frequency
        
        // Defer more resources
        const lazyLoader = this.modules.get('lazyLoader');
        if (lazyLoader && lazyLoader.loadAll) {
            // Don't auto-load remaining content
        }
        
        // Reduce image quality
        document.querySelectorAll('img').forEach(img => {
            if (img.loading !== 'lazy') {
                img.loading = 'lazy';
            }
        });
    }

    optimizeForMediumConnection() {
        console.log('📶 Optimizing for medium connection...');
        this.config.reportingInterval = 45000;
    }

    optimizeForFastConnection() {
        console.log('🚀 Optimizing for fast connection...');
        
        // Preload additional resources
        const resourceOptimizer = this.modules.get('resourceOptimizer');
        if (resourceOptimizer) {
            // Preload likely next pages
            document.querySelectorAll('a[href]').forEach(link => {
                const href = link.getAttribute('href');
                if (href && href.endsWith('.html')) {
                    resourceOptimizer.prefetchResource(href);
                }
            });
        }
    }

    // Cleanup
    destroy() {
        if (this.monitoringInterval) {
            clearInterval(this.monitoringInterval);
        }
        
        this.modules.forEach((module, name) => {
            if (module.destroy) {
                module.destroy();
            }
        });
        
        this.modules.clear();
        this.initialized = false;
        
        console.log('🧹 Performance Integration cleaned up');
    }
}

// Auto-initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.performanceIntegration = new PerformanceIntegration();
    window.performanceIntegration.init().catch(error => {
        console.error('Performance Integration initialization failed:', error);
    });
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PerformanceIntegration };
}

// Add to FunTools namespace
if (typeof window !== 'undefined') {
    window.FunTools = window.FunTools || {};
    window.FunTools.PerformanceIntegration = PerformanceIntegration;
}