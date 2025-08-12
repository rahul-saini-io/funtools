/**
 * Optimized Asset Loader for FunTools
 * Handles intelligent loading of CSS and JS assets based on performance requirements
 */

class AssetLoader {
    constructor() {
        this.loadedAssets = new Set();
        this.criticalAssets = new Set();
        this.deferredAssets = new Map();
        this.connectionSpeed = this.getConnectionSpeed();
        this.init();
    }

    init() {
        // Load critical assets immediately
        this.loadCriticalAssets();
        
        // Set up deferred loading
        this.setupDeferredLoading();
        
        // Monitor performance
        this.monitorPerformance();
    }

    loadCriticalAssets() {
        const criticalCSS = [
            '/assets/css/modern-styles.min.css'
        ];
        
        const criticalJS = [
            '/assets/js/shared.min.js'
        ];
        
        // Load critical CSS inline for fastest rendering
        criticalCSS.forEach(css => {
            this.loadCSSInline(css);
        });
        
        // Load critical JS with high priority
        criticalJS.forEach(js => {
            this.loadJS(js, { priority: 'high', async: false });
        });
    }

    async loadCSSInline(url) {
        try {
            const response = await fetch(url);
            const css = await response.text();
            
            const style = document.createElement('style');
            style.textContent = css;
            style.setAttribute('data-source', url);
            document.head.appendChild(style);
            
            this.loadedAssets.add(url);
            this.criticalAssets.add(url);
        } catch (error) {
            console.warn('Failed to load critical CSS inline:', url, error);
            // Fallback to regular link
            this.loadCSS(url, { critical: true });
        }
    }

    loadCSS(url, options = {}) {
        if (this.loadedAssets.has(url)) return Promise.resolve();
        
        return new Promise((resolve, reject) => {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = url;
            
            if (options.media) {
                link.media = options.media;
            }
            
            if (options.critical) {
                link.setAttribute('data-critical', 'true');
            }
            
            link.onload = () => {
                this.loadedAssets.add(url);
                resolve();
            };
            
            link.onerror = () => {
                console.error('Failed to load CSS:', url);
                reject(new Error(`Failed to load CSS: ${url}`));
            };
            
            document.head.appendChild(link);
        });
    }

    loadJS(url, options = {}) {
        if (this.loadedAssets.has(url)) return Promise.resolve();
        
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = url;
            
            if (options.async !== false) {
                script.async = true;
            }
            
            if (options.defer) {
                script.defer = true;
            }
            
            if (options.module) {
                script.type = 'module';
            }
            
            if (options.priority) {
                script.setAttribute('data-priority', options.priority);
            }
            
            script.onload = () => {
                this.loadedAssets.add(url);
                resolve();
            };
            
            script.onerror = () => {
                console.error('Failed to load JS:', url);
                reject(new Error(`Failed to load JS: ${url}`));
            };
            
            document.head.appendChild(script);
        });
    }

    setupDeferredLoading() {
        // Define non-critical assets to load after initial render
        const deferredAssets = [
            {
                url: '/assets/js/json-tools.min.js',
                condition: () => this.isToolPage(),
                priority: 'high'
            },
            {
                url: '/assets/js/lazy-loading.js',
                condition: () => document.querySelector('img[data-src]'),
                priority: 'medium'
            },
            {
                url: '/assets/js/image-optimization.js',
                condition: () => document.querySelector('img'),
                priority: 'medium'
            },
            {
                url: '/assets/js/performance-monitor.js',
                condition: () => this.isDevelopment() || this.shouldMonitorPerformance(),
                priority: 'low'
            }
        ];
        
        // Load deferred assets after initial page load
        if (document.readyState === 'complete') {
            this.loadDeferredAssets(deferredAssets);
        } else {
            window.addEventListener('load', () => {
                // Small delay to ensure critical rendering is complete
                setTimeout(() => {
                    this.loadDeferredAssets(deferredAssets);
                }, 100);
            });
        }
    }

    async loadDeferredAssets(assets) {
        // Sort by priority
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        assets.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
        
        for (const asset of assets) {
            if (asset.condition && !asset.condition()) {
                continue;
            }
            
            try {
                if (asset.url.endsWith('.css')) {
                    await this.loadCSS(asset.url);
                } else if (asset.url.endsWith('.js')) {
                    await this.loadJS(asset.url, { 
                        async: true,
                        priority: asset.priority 
                    });
                }
                
                // Add small delay between loads to prevent blocking
                if (asset.priority === 'low') {
                    await this.delay(50);
                }
            } catch (error) {
                console.warn('Failed to load deferred asset:', asset.url, error);
            }
        }
    }

    preloadAsset(url, type) {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.href = url;
        link.as = type;
        
        if (type === 'script') {
            link.crossOrigin = 'anonymous';
        }
        
        document.head.appendChild(link);
    }

    prefetchAsset(url) {
        const link = document.createElement('link');
        link.rel = 'prefetch';
        link.href = url;
        document.head.appendChild(link);
    }

    // Intelligent preloading based on user behavior
    setupIntelligentPreloading() {
        // Preload assets for likely next pages
        const links = document.querySelectorAll('a[href]');
        
        links.forEach(link => {
            link.addEventListener('mouseenter', () => {
                const href = link.getAttribute('href');
                if (href && href.endsWith('.html')) {
                    this.prefetchAsset(href);
                }
            }, { once: true });
        });
        
        // Preload tool-specific assets when hovering over tool cards
        const toolCards = document.querySelectorAll('.tool-card, [href*="json-"]');
        
        toolCards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                if (!this.loadedAssets.has('/assets/js/json-tools.min.js')) {
                    this.preloadAsset('/assets/js/json-tools.min.js', 'script');
                }
            }, { once: true });
        });
    }

    monitorPerformance() {
        // Monitor loading performance and adjust strategy
        const observer = new PerformanceObserver((list) => {
            const entries = list.getEntries();
            
            entries.forEach(entry => {
                if (entry.name.includes('/assets/')) {
                    const loadTime = entry.responseEnd - entry.fetchStart;
                    
                    if (loadTime > 1000) {
                        console.warn('Slow asset load detected:', entry.name, `${loadTime}ms`);
                        
                        // Adjust loading strategy for slow connections
                        if (this.connectionSpeed === 'slow') {
                            this.optimizeForSlowConnection();
                        }
                    }
                }
            });
        });
        
        observer.observe({ entryTypes: ['resource'] });
    }

    optimizeForSlowConnection() {
        // Reduce quality and defer more assets
        console.log('Optimizing for slow connection...');
        
        // Cancel low-priority prefetches
        document.querySelectorAll('link[rel="prefetch"]').forEach(link => {
            if (link.getAttribute('data-priority') === 'low') {
                link.remove();
            }
        });
        
        // Defer image loading more aggressively
        document.querySelectorAll('img').forEach(img => {
            if (!img.loading) {
                img.loading = 'lazy';
            }
        });
    }

    // Utility methods
    isToolPage() {
        return window.location.pathname.includes('json-') || 
               window.location.pathname.includes('xml-to-json');
    }

    isDevelopment() {
        return window.location.hostname === 'localhost' || 
               window.location.hostname === '127.0.0.1' ||
               window.location.hostname.includes('dev');
    }

    shouldMonitorPerformance() {
        // Monitor performance on a percentage of production traffic
        return Math.random() < 0.1; // 10% of users
    }

    getConnectionSpeed() {
        if ('connection' in navigator) {
            const connection = navigator.connection;
            const effectiveType = connection.effectiveType;
            
            if (effectiveType === 'slow-2g' || effectiveType === '2g') {
                return 'slow';
            } else if (effectiveType === '3g') {
                return 'medium';
            } else if (effectiveType === '4g') {
                return 'fast';
            }
        }
        
        return 'medium'; // Default assumption
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Public API
    loadAsset(url, options = {}) {
        if (url.endsWith('.css')) {
            return this.loadCSS(url, options);
        } else if (url.endsWith('.js')) {
            return this.loadJS(url, options);
        } else {
            throw new Error('Unsupported asset type');
        }
    }

    isAssetLoaded(url) {
        return this.loadedAssets.has(url);
    }

    getLoadedAssets() {
        return Array.from(this.loadedAssets);
    }

    getCriticalAssets() {
        return Array.from(this.criticalAssets);
    }

    // Resource hints
    addResourceHints() {
        const hints = [
            { rel: 'dns-prefetch', href: '//fonts.googleapis.com' },
            { rel: 'dns-prefetch', href: '//fonts.gstatic.com' },
            { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
            { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: true }
        ];
        
        hints.forEach(hint => {
            const link = document.createElement('link');
            link.rel = hint.rel;
            link.href = hint.href;
            
            if (hint.crossorigin) {
                link.crossOrigin = hint.crossorigin;
            }
            
            document.head.appendChild(link);
        });
    }

    // Bundle splitting for large applications
    loadBundle(bundleName, modules = []) {
        const bundlePromises = modules.map(module => {
            return this.loadJS(`/assets/js/bundles/${bundleName}/${module}.js`, {
                async: true,
                module: true
            });
        });
        
        return Promise.all(bundlePromises);
    }

    // Dynamic imports for modern browsers
    async dynamicImport(modulePath) {
        try {
            const module = await import(modulePath);
            this.loadedAssets.add(modulePath);
            return module;
        } catch (error) {
            console.error('Failed to dynamically import:', modulePath, error);
            throw error;
        }
    }
}

// Asset compression utilities
class AssetCompressor {
    static async compressCSS(css) {
        // Basic CSS minification
        return css
            .replace(/\/\*[\s\S]*?\*\//g, '') // Remove comments
            .replace(/\s+/g, ' ') // Collapse whitespace
            .replace(/;\s*}/g, '}') // Remove last semicolon in blocks
            .replace(/\s*{\s*/g, '{') // Clean up braces
            .replace(/\s*}\s*/g, '}')
            .replace(/\s*;\s*/g, ';') // Clean up semicolons
            .replace(/\s*,\s*/g, ',') // Clean up commas
            .trim();
    }

    static async compressJS(js) {
        // Basic JS minification (for simple cases)
        return js
            .replace(/\/\*[\s\S]*?\*\//g, '') // Remove block comments
            .replace(/\/\/.*$/gm, '') // Remove line comments
            .replace(/\s+/g, ' ') // Collapse whitespace
            .replace(/\s*([{}();,])\s*/g, '$1') // Clean up punctuation
            .trim();
    }
}

// Initialize asset loader
document.addEventListener('DOMContentLoaded', () => {
    window.assetLoader = new AssetLoader();
    
    // Set up intelligent preloading after initial load
    window.addEventListener('load', () => {
        setTimeout(() => {
            window.assetLoader.setupIntelligentPreloading();
            window.assetLoader.addResourceHints();
        }, 1000);
    });
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AssetLoader, AssetCompressor };
}

// Add to FunTools namespace
if (typeof window !== 'undefined') {
    window.FunTools = window.FunTools || {};
    window.FunTools.AssetLoader = AssetLoader;
    window.FunTools.AssetCompressor = AssetCompressor;
}