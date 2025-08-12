/**
 * Critical CSS Loader for FunTools
 * Handles intelligent loading of critical and non-critical CSS
 */

class CriticalCSSLoader {
    constructor() {
        this.criticalLoaded = false;
        this.nonCriticalLoaded = false;
        this.loadStartTime = performance.now();
        this.init();
    }

    init() {
        // Load critical CSS immediately if not already inlined
        if (!this.isCriticalCSSInlined()) {
            this.loadCriticalCSS();
        } else {
            this.criticalLoaded = true;
        }

        // Load non-critical CSS after critical rendering
        this.scheduleNonCriticalCSS();
        
        // Monitor loading performance
        this.monitorLoadingPerformance();
    }

    isCriticalCSSInlined() {
        return document.querySelector('style[data-critical="true"]') !== null;
    }

    async loadCriticalCSS() {
        try {
            const response = await fetch('/assets/css/optimized/critical.min.css');
            const css = await response.text();
            
            const style = document.createElement('style');
            style.setAttribute('data-critical', 'true');
            style.textContent = css;
            
            // Insert at the beginning of head for highest priority
            document.head.insertBefore(style, document.head.firstChild);
            
            this.criticalLoaded = true;
            this.reportMetric('critical-css-loaded', performance.now() - this.loadStartTime);
            
        } catch (error) {
            console.error('Failed to load critical CSS:', error);
            // Fallback to loading full CSS
            this.loadFallbackCSS();
        }
    }

    scheduleNonCriticalCSS() {
        // Load non-critical CSS after critical rendering is complete
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.loadNonCriticalCSS();
            });
        } else {
            // DOM already loaded, schedule for next tick
            setTimeout(() => this.loadNonCriticalCSS(), 0);
        }
    }

    loadNonCriticalCSS() {
        // Use requestIdleCallback if available for better performance
        if ('requestIdleCallback' in window) {
            requestIdleCallback(() => {
                this.loadNonCriticalCSSFiles();
            }, { timeout: 2000 });
        } else {
            // Fallback for browsers without requestIdleCallback
            setTimeout(() => {
                this.loadNonCriticalCSSFiles();
            }, 100);
        }
    }

    async loadNonCriticalCSSFiles() {
        const nonCriticalFiles = [
            '/assets/css/optimized/non-critical.min.css'
        ];

        const loadPromises = nonCriticalFiles.map(file => this.loadCSSFile(file));
        
        try {
            await Promise.all(loadPromises);
            this.nonCriticalLoaded = true;
            this.reportMetric('non-critical-css-loaded', performance.now() - this.loadStartTime);
            
            // Dispatch event for other scripts that might depend on full CSS
            document.dispatchEvent(new CustomEvent('cssFullyLoaded', {
                detail: {
                    criticalLoadTime: this.criticalLoadTime,
                    totalLoadTime: performance.now() - this.loadStartTime
                }
            }));
            
        } catch (error) {
            console.error('Failed to load non-critical CSS:', error);
        }
    }

    loadCSSFile(href) {
        return new Promise((resolve, reject) => {
            // Check if already loaded
            if (document.querySelector(`link[href="${href}"]`)) {
                resolve();
                return;
            }

            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = href;
            link.media = 'all';
            
            // Add loading attributes for better performance
            link.setAttribute('data-non-critical', 'true');
            
            link.onload = () => {
                resolve();
            };
            
            link.onerror = () => {
                reject(new Error(`Failed to load CSS: ${href}`));
            };
            
            document.head.appendChild(link);
        });
    }

    loadFallbackCSS() {
        // Load the original CSS files as fallback
        const fallbackFiles = [
            '/assets/css/design-system.css',
            '/assets/css/accessibility.css'
        ];

        fallbackFiles.forEach(file => {
            this.loadCSSFile(file).catch(error => {
                console.error('Fallback CSS load failed:', file, error);
            });
        });
    }

    monitorLoadingPerformance() {
        // Monitor First Contentful Paint
        if ('PerformanceObserver' in window) {
            const observer = new PerformanceObserver((list) => {
                const entries = list.getEntries();
                entries.forEach(entry => {
                    if (entry.name === 'first-contentful-paint') {
                        this.reportMetric('fcp', entry.startTime);
                    }
                });
            });
            
            try {
                observer.observe({ entryTypes: ['paint'] });
            } catch (error) {
                console.warn('Performance observation not supported:', error);
            }
        }

        // Monitor when critical CSS affects rendering
        this.measureRenderingImpact();
    }

    measureRenderingImpact() {
        // Measure time to first meaningful paint after CSS loads
        const measureRender = () => {
            if (this.criticalLoaded) {
                const renderTime = performance.now() - this.loadStartTime;
                this.reportMetric('critical-render-time', renderTime);
                
                // Check if we're blocking rendering
                if (renderTime > 100) {
                    console.warn('Critical CSS may be blocking render:', renderTime + 'ms');
                }
            }
        };

        // Use multiple methods to detect when rendering is complete
        if (document.readyState === 'complete') {
            measureRender();
        } else {
            window.addEventListener('load', measureRender);
        }

        // Also measure after next frame
        requestAnimationFrame(() => {
            requestAnimationFrame(measureRender);
        });
    }

    reportMetric(name, value) {
        // Report performance metrics
        console.log(`CSS Performance - ${name}: ${Math.round(value)}ms`);
        
        // Send to analytics if available
        if (typeof gtag !== 'undefined') {
            gtag('event', 'css_performance', {
                event_category: 'Performance',
                metric_name: name,
                metric_value: Math.round(value)
            });
        }

        // Store for performance monitoring
        if (!window.cssPerformanceMetrics) {
            window.cssPerformanceMetrics = {};
        }
        window.cssPerformanceMetrics[name] = value;
    }

    // Public API
    isCSSFullyLoaded() {
        return this.criticalLoaded && this.nonCriticalLoaded;
    }

    getCSSLoadingStatus() {
        return {
            critical: this.criticalLoaded,
            nonCritical: this.nonCriticalLoaded,
            fullyLoaded: this.isCSSFullyLoaded()
        };
    }

    // Force load all CSS immediately (useful for print or full functionality)
    forceLoadAllCSS() {
        if (!this.criticalLoaded) {
            this.loadCriticalCSS();
        }
        
        if (!this.nonCriticalLoaded) {
            this.loadNonCriticalCSSFiles();
        }
    }
}

// CSS Loading Strategy Manager
class CSSLoadingStrategy {
    constructor() {
        this.strategy = this.determineStrategy();
        this.loader = null;
    }

    determineStrategy() {
        // Determine loading strategy based on connection and device
        const connection = this.getConnectionInfo();
        const deviceInfo = this.getDeviceInfo();
        
        if (connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g') {
            return 'minimal'; // Load only critical CSS
        } else if (connection.effectiveType === '3g' || deviceInfo.memory < 4) {
            return 'progressive'; // Load critical first, then non-critical
        } else {
            return 'aggressive'; // Preload everything
        }
    }

    getConnectionInfo() {
        if ('connection' in navigator) {
            return {
                effectiveType: navigator.connection.effectiveType,
                downlink: navigator.connection.downlink,
                rtt: navigator.connection.rtt,
                saveData: navigator.connection.saveData
            };
        }
        
        return { effectiveType: '4g' }; // Default assumption
    }

    getDeviceInfo() {
        return {
            memory: navigator.deviceMemory || 4, // Default to 4GB
            cores: navigator.hardwareConcurrency || 4
        };
    }

    init() {
        console.log(`CSS Loading Strategy: ${this.strategy}`);
        
        switch (this.strategy) {
            case 'minimal':
                this.initMinimalStrategy();
                break;
            case 'progressive':
                this.initProgressiveStrategy();
                break;
            case 'aggressive':
                this.initAggressiveStrategy();
                break;
        }
    }

    initMinimalStrategy() {
        // Only load critical CSS, defer everything else
        this.loader = new CriticalCSSLoader();
        
        // Load non-critical CSS only when user interacts
        let interactionLoaded = false;
        const loadOnInteraction = () => {
            if (!interactionLoaded) {
                interactionLoaded = true;
                this.loader.loadNonCriticalCSSFiles();
                
                // Remove listeners
                document.removeEventListener('click', loadOnInteraction);
                document.removeEventListener('scroll', loadOnInteraction);
                document.removeEventListener('keydown', loadOnInteraction);
            }
        };
        
        document.addEventListener('click', loadOnInteraction, { passive: true });
        document.addEventListener('scroll', loadOnInteraction, { passive: true });
        document.addEventListener('keydown', loadOnInteraction, { passive: true });
    }

    initProgressiveStrategy() {
        // Standard progressive loading
        this.loader = new CriticalCSSLoader();
    }

    initAggressiveStrategy() {
        // Preload everything for fast connections
        this.loader = new CriticalCSSLoader();
        
        // Preload additional CSS files
        this.preloadAdditionalCSS();
    }

    preloadAdditionalCSS() {
        const additionalFiles = [
            '/assets/css/print.css',
            '/assets/css/dark-theme.css'
        ];

        additionalFiles.forEach(file => {
            const link = document.createElement('link');
            link.rel = 'preload';
            link.as = 'style';
            link.href = file;
            document.head.appendChild(link);
        });
    }
}

// Initialize CSS loading when DOM starts loading
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.cssLoadingStrategy = new CSSLoadingStrategy();
        window.cssLoadingStrategy.init();
    });
} else {
    // DOM already loaded
    window.cssLoadingStrategy = new CSSLoadingStrategy();
    window.cssLoadingStrategy.init();
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CriticalCSSLoader, CSSLoadingStrategy };
}

// Add to FunTools namespace
if (typeof window !== 'undefined') {
    window.FunTools = window.FunTools || {};
    window.FunTools.CriticalCSSLoader = CriticalCSSLoader;
    window.FunTools.CSSLoadingStrategy = CSSLoadingStrategy;
}