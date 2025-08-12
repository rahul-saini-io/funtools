/**
 * Resource Optimizer for FunTools
 * Handles caching, compression, and resource optimization
 */

class ResourceOptimizer {
    constructor() {
        this.cacheStrategies = new Map();
        this.compressionSupport = this.detectCompressionSupport();
        this.resourceHints = new Set();
        this.init();
    }

    init() {
        this.setupCacheStrategies();
        this.optimizeResourceLoading();
        this.setupResourceHints();
        this.monitorResourcePerformance();
    }

    setupCacheStrategies() {
        // Define caching strategies for different resource types
        this.cacheStrategies.set('css', {
            maxAge: 31536000, // 1 year
            strategy: 'cache-first',
            versioning: true
        });

        this.cacheStrategies.set('js', {
            maxAge: 31536000, // 1 year
            strategy: 'cache-first',
            versioning: true
        });

        this.cacheStrategies.set('images', {
            maxAge: 2592000, // 30 days
            strategy: 'cache-first',
            versioning: false
        });

        this.cacheStrategies.set('fonts', {
            maxAge: 31536000, // 1 year
            strategy: 'cache-first',
            versioning: false
        });

        this.cacheStrategies.set('html', {
            maxAge: 3600, // 1 hour
            strategy: 'network-first',
            versioning: false
        });
    }

    detectCompressionSupport() {
        const acceptEncoding = 'accept-encoding';
        const support = {
            gzip: true, // Assume gzip support (universal)
            brotli: false,
            deflate: true
        };

        // Check for Brotli support
        if ('CompressionStream' in window) {
            try {
                new CompressionStream('gzip');
                support.brotli = true;
            } catch (e) {
                // Brotli not supported
            }
        }

        return support;
    }

    optimizeResourceLoading() {
        // Optimize existing resources
        this.optimizeImages();
        this.optimizeFonts();
        this.optimizeScripts();
        this.setupServiceWorker();
    }

    optimizeImages() {
        const images = document.querySelectorAll('img');
        
        images.forEach(img => {
            // Add loading="lazy" if not already present
            if (!img.loading && !this.isAboveFold(img)) {
                img.loading = 'lazy';
            }

            // Add decoding="async" for better performance
            if (!img.decoding) {
                img.decoding = 'async';
            }

            // Optimize image format based on browser support
            this.optimizeImageFormat(img);
        });
    }

    optimizeImageFormat(img) {
        const src = img.src || img.dataset.src;
        if (!src) return;

        // Check for WebP support
        if (this.supportsWebP() && !src.includes('.webp')) {
            const webpSrc = src.replace(/\.(jpg|jpeg|png)$/i, '.webp');
            
            // Create a test image to check if WebP version exists
            const testImg = new Image();
            testImg.onload = () => {
                if (img.dataset.src) {
                    img.dataset.src = webpSrc;
                } else {
                    img.src = webpSrc;
                }
            };
            testImg.onerror = () => {
                // WebP version doesn't exist, keep original
            };
            testImg.src = webpSrc;
        }
    }

    supportsWebP() {
        if (this._webpSupport !== undefined) {
            return this._webpSupport;
        }

        const canvas = document.createElement('canvas');
        canvas.width = 1;
        canvas.height = 1;
        
        this._webpSupport = canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
        return this._webpSupport;
    }

    isAboveFold(element) {
        const rect = element.getBoundingClientRect();
        return rect.top < window.innerHeight && rect.bottom > 0;
    }

    optimizeFonts() {
        // Add font-display: swap to improve loading performance
        const fontLinks = document.querySelectorAll('link[href*="fonts.googleapis.com"]');
        
        fontLinks.forEach(link => {
            if (!link.href.includes('display=swap')) {
                link.href += link.href.includes('?') ? '&display=swap' : '?display=swap';
            }
        });

        // Preload critical fonts
        this.preloadCriticalFonts();
    }

    preloadCriticalFonts() {
        const criticalFonts = [
            'https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiA.woff2',
            'https://fonts.gstatic.com/s/jetbrainsmono/v13/tDbY2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKxjPVmUsaaDhw.woff2'
        ];

        criticalFonts.forEach(fontUrl => {
            const link = document.createElement('link');
            link.rel = 'preload';
            link.as = 'font';
            link.type = 'font/woff2';
            link.crossOrigin = 'anonymous';
            link.href = fontUrl;
            document.head.appendChild(link);
        });
    }

    optimizeScripts() {
        // Add async/defer to non-critical scripts
        const scripts = document.querySelectorAll('script[src]');
        
        scripts.forEach(script => {
            const src = script.src;
            
            // Skip if already has async/defer or is critical
            if (script.async || script.defer || this.isCriticalScript(src)) {
                return;
            }

            // Add defer to non-critical scripts
            if (this.isNonCriticalScript(src)) {
                script.defer = true;
            }
        });
    }

    isCriticalScript(src) {
        const criticalPatterns = [
            'critical-css-loader',
            'shared.min.js',
            'performance-optimizer'
        ];

        return criticalPatterns.some(pattern => src.includes(pattern));
    }

    isNonCriticalScript(src) {
        const nonCriticalPatterns = [
            'analytics',
            'gtag',
            'facebook',
            'twitter',
            'linkedin',
            'performance-monitor'
        ];

        return nonCriticalPatterns.some(pattern => src.includes(pattern));
    }

    setupResourceHints() {
        // DNS prefetch for external domains
        const externalDomains = [
            '//fonts.googleapis.com',
            '//fonts.gstatic.com',
            '//www.google-analytics.com',
            '//www.googletagmanager.com'
        ];

        externalDomains.forEach(domain => {
            this.addResourceHint('dns-prefetch', domain);
        });

        // Preconnect to critical external resources
        const preconnectDomains = [
            { href: 'https://fonts.googleapis.com' },
            { href: 'https://fonts.gstatic.com', crossorigin: true }
        ];

        preconnectDomains.forEach(({ href, crossorigin }) => {
            this.addResourceHint('preconnect', href, { crossorigin });
        });

        // Prefetch likely next pages
        this.setupIntelligentPrefetching();
    }

    addResourceHint(rel, href, options = {}) {
        if (this.resourceHints.has(`${rel}:${href}`)) {
            return; // Already added
        }

        const link = document.createElement('link');
        link.rel = rel;
        link.href = href;

        if (options.crossorigin) {
            link.crossOrigin = options.crossorigin === true ? 'anonymous' : options.crossorigin;
        }

        if (options.as) {
            link.as = options.as;
        }

        document.head.appendChild(link);
        this.resourceHints.add(`${rel}:${href}`);
    }

    setupIntelligentPrefetching() {
        // Prefetch resources based on user behavior
        const links = document.querySelectorAll('a[href]');
        
        links.forEach(link => {
            // Prefetch on hover with delay to avoid unnecessary requests
            let prefetchTimeout;
            
            link.addEventListener('mouseenter', () => {
                prefetchTimeout = setTimeout(() => {
                    const href = link.getAttribute('href');
                    if (href && this.shouldPrefetch(href)) {
                        this.addResourceHint('prefetch', href);
                    }
                }, 100); // 100ms delay
            });

            link.addEventListener('mouseleave', () => {
                if (prefetchTimeout) {
                    clearTimeout(prefetchTimeout);
                }
            });
        });

        // Prefetch tool-specific resources when hovering over tool cards
        const toolCards = document.querySelectorAll('.tool-card, [href*="json-"]');
        
        toolCards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                // Prefetch JSON tools script
                this.addResourceHint('prefetch', '/assets/js/json-tools.min.js', { as: 'script' });
            }, { once: true });
        });
    }

    shouldPrefetch(href) {
        // Only prefetch internal pages
        if (href.startsWith('http') && !href.includes(window.location.hostname)) {
            return false;
        }

        // Don't prefetch large files or external resources
        const skipPatterns = ['.pdf', '.zip', '.exe', 'mailto:', 'tel:'];
        return !skipPatterns.some(pattern => href.includes(pattern));
    }

    setupServiceWorker() {
        if ('serviceWorker' in navigator) {
            // Register service worker for advanced caching
            navigator.serviceWorker.register('/sw.js')
                .then(registration => {
                    console.log('Service Worker registered:', registration);
                    this.serviceWorkerRegistration = registration;
                })
                .catch(error => {
                    console.log('Service Worker registration failed:', error);
                });
        }
    }

    monitorResourcePerformance() {
        if ('PerformanceObserver' in window) {
            // Monitor resource loading performance
            const observer = new PerformanceObserver((list) => {
                const entries = list.getEntries();
                
                entries.forEach(entry => {
                    this.analyzeResourcePerformance(entry);
                });
            });

            observer.observe({ entryTypes: ['resource'] });
        }
    }

    analyzeResourcePerformance(entry) {
        const { name, duration, transferSize, encodedBodySize } = entry;
        
        // Identify slow resources
        if (duration > 1000) {
            console.warn('Slow resource detected:', {
                name,
                duration: Math.round(duration),
                size: this.formatBytes(transferSize)
            });
        }

        // Identify large resources
        if (transferSize > 100000) { // 100KB
            console.warn('Large resource detected:', {
                name,
                size: this.formatBytes(transferSize),
                duration: Math.round(duration)
            });
        }

        // Check compression efficiency
        if (encodedBodySize && transferSize) {
            const compressionRatio = (1 - transferSize / encodedBodySize) * 100;
            if (compressionRatio < 20 && encodedBodySize > 10000) {
                console.warn('Poor compression detected:', {
                    name,
                    compressionRatio: Math.round(compressionRatio),
                    originalSize: this.formatBytes(encodedBodySize),
                    compressedSize: this.formatBytes(transferSize)
                });
            }
        }
    }

    formatBytes(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // Public API methods
    getCacheStrategy(resourceType) {
        return this.cacheStrategies.get(resourceType);
    }

    getCompressionSupport() {
        return { ...this.compressionSupport };
    }

    preloadResource(href, as, options = {}) {
        this.addResourceHint('preload', href, { as, ...options });
    }

    prefetchResource(href) {
        this.addResourceHint('prefetch', href);
    }

    // Generate cache headers for server configuration
    generateCacheHeaders() {
        const headers = {};
        
        this.cacheStrategies.forEach((strategy, type) => {
            const pattern = this.getFilePattern(type);
            headers[pattern] = {
                'Cache-Control': `public, max-age=${strategy.maxAge}${strategy.versioning ? ', immutable' : ''}`,
                'Vary': 'Accept-Encoding'
            };
        });

        return headers;
    }

    getFilePattern(type) {
        const patterns = {
            css: '*.css',
            js: '*.js',
            images: '*.{jpg,jpeg,png,gif,webp,svg}',
            fonts: '*.{woff,woff2,ttf,otf}',
            html: '*.html'
        };

        return patterns[type] || '*';
    }

    // Resource optimization report
    generateOptimizationReport() {
        const resources = performance.getEntriesByType('resource');
        const report = {
            totalResources: resources.length,
            totalSize: 0,
            totalDuration: 0,
            byType: {},
            recommendations: []
        };

        resources.forEach(resource => {
            const type = this.getResourceType(resource.name);
            
            if (!report.byType[type]) {
                report.byType[type] = {
                    count: 0,
                    totalSize: 0,
                    totalDuration: 0,
                    avgSize: 0,
                    avgDuration: 0
                };
            }

            report.byType[type].count++;
            report.byType[type].totalSize += resource.transferSize || 0;
            report.byType[type].totalDuration += resource.duration;
            report.totalSize += resource.transferSize || 0;
            report.totalDuration += resource.duration;
        });

        // Calculate averages and generate recommendations
        Object.keys(report.byType).forEach(type => {
            const typeData = report.byType[type];
            typeData.avgSize = typeData.totalSize / typeData.count;
            typeData.avgDuration = typeData.totalDuration / typeData.count;

            // Generate recommendations
            if (typeData.avgDuration > 500) {
                report.recommendations.push(`Consider optimizing ${type} resources - average load time: ${Math.round(typeData.avgDuration)}ms`);
            }

            if (typeData.avgSize > 50000) {
                report.recommendations.push(`Consider compressing ${type} resources - average size: ${this.formatBytes(typeData.avgSize)}`);
            }
        });

        return report;
    }

    getResourceType(url) {
        const extension = url.split('.').pop().toLowerCase().split('?')[0];
        
        const typeMap = {
            css: 'css',
            js: 'javascript',
            jpg: 'image', jpeg: 'image', png: 'image', gif: 'image', webp: 'image', svg: 'image',
            woff: 'font', woff2: 'font', ttf: 'font', otf: 'font',
            html: 'html',
            json: 'data',
            xml: 'data'
        };

        return typeMap[extension] || 'other';
    }
}

// Initialize resource optimizer
document.addEventListener('DOMContentLoaded', () => {
    window.resourceOptimizer = new ResourceOptimizer();
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ResourceOptimizer };
}

// Add to FunTools namespace
if (typeof window !== 'undefined') {
    window.FunTools = window.FunTools || {};
    window.FunTools.ResourceOptimizer = ResourceOptimizer;
}