// Homepage Performance Optimizer
class PerformanceOptimizer {
    constructor() {
        this.lazyImages = [];
        this.lazyComponents = [];
        this.intersectionObserver = null;
        this.init();
    }

    init() {
        // Initialize lazy loading
        this.initLazyLoading();
        
        // Optimize critical resources
        this.optimizeCriticalResources();
        
        // Defer non-critical scripts
        this.deferNonCriticalScripts();
        
        // Preload important resources
        this.preloadImportantResources();
        
        // Monitor performance
        this.monitorPerformance();
    }

    initLazyLoading() {
        // Create intersection observer for lazy loading
        if ('IntersectionObserver' in window) {
            this.intersectionObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        this.loadLazyElement(entry.target);
                        this.intersectionObserver.unobserve(entry.target);
                    }
                });
            }, {
                rootMargin: '50px 0px',
                threshold: 0.1
            });

            // Find and observe lazy elements
            this.observeLazyElements();
        } else {
            // Fallback for browsers without IntersectionObserver
            this.loadAllLazyElements();
        }
    }

    observeLazyElements() {
        // Lazy load images
        const lazyImages = document.querySelectorAll('img[data-src]');
        lazyImages.forEach(img => {
            this.intersectionObserver.observe(img);
        });

        // Lazy load tool cards (below the fold)
        const toolCards = document.querySelectorAll('.tool-card[data-lazy]');
        toolCards.forEach(card => {
            this.intersectionObserver.observe(card);
        });

        // Lazy load footer content
        const footer = document.querySelector('footer[data-lazy]');
        if (footer) {
            this.intersectionObserver.observe(footer);
        }
    }

    loadLazyElement(element) {
        if (element.tagName === 'IMG') {
            this.loadLazyImage(element);
        } else if (element.classList.contains('tool-card')) {
            this.loadLazyToolCard(element);
        } else if (element.tagName === 'FOOTER') {
            this.loadLazyFooter(element);
        }
    }

    loadLazyImage(img) {
        const src = img.dataset.src;
        if (src) {
            // Add loading animation
            img.classList.add('loading');
            
            // Create new image to preload
            const newImg = new Image();
            newImg.onload = () => {
                img.src = src;
                img.classList.remove('loading');
                img.classList.add('loaded');
                img.removeAttribute('data-src');
            };
            newImg.onerror = () => {
                img.classList.remove('loading');
                img.classList.add('error');
            };
            newImg.src = src;
        }
    }

    loadLazyToolCard(card) {
        // Animate tool card entrance
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        
        // Trigger animation
        requestAnimationFrame(() => {
            card.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        });
        
        card.removeAttribute('data-lazy');
    }

    loadLazyFooter(footer) {
        // Load footer components if not already loaded
        if (!footer.querySelector('.footer-content')) {
            this.loadFooterContent(footer);
        }
        footer.removeAttribute('data-lazy');
    }

    loadAllLazyElements() {
        // Fallback: load all lazy elements immediately
        const lazyElements = document.querySelectorAll('[data-src], [data-lazy]');
        lazyElements.forEach(element => {
            this.loadLazyElement(element);
        });
    }

    optimizeCriticalResources() {
        // Inline critical CSS if not already done
        this.inlineCriticalCSS();
        
        // Optimize font loading
        this.optimizeFontLoading();
        
        // Minimize layout shifts
        this.minimizeLayoutShifts();
    }

    inlineCriticalCSS() {
        // Check if critical CSS is already inlined
        if (document.querySelector('style[data-critical]')) {
            return;
        }

        // Critical CSS for above-the-fold content
        const criticalCSS = `
            /* Critical CSS for above-the-fold content */
            .nav-header { background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); }
            .hero-section { min-height: 60vh; display: flex; align-items: center; }
            .hero-content { max-width: 800px; margin: 0 auto; text-align: center; }
            .hero-title { font-size: 3rem; font-weight: 700; color: white; margin-bottom: 1rem; }
            .hero-description { font-size: 1.25rem; color: rgba(255,255,255,0.9); margin-bottom: 2rem; }
            .btn-primary { background: #10b981; color: white; padding: 12px 24px; border-radius: 8px; }
            .loading { opacity: 0.5; }
            .loaded { opacity: 1; transition: opacity 0.3s ease; }
        `;

        const style = document.createElement('style');
        style.setAttribute('data-critical', 'true');
        style.textContent = criticalCSS;
        document.head.insertBefore(style, document.head.firstChild);
    }

    optimizeFontLoading() {
        // Add font-display: swap to improve loading performance
        const fontLinks = document.querySelectorAll('link[href*="fonts.googleapis.com"]');
        fontLinks.forEach(link => {
            if (!link.href.includes('display=swap')) {
                link.href += '&display=swap';
            }
        });
    }

    minimizeLayoutShifts() {
        // Add aspect ratio containers for images
        const images = document.querySelectorAll('img:not([width]):not([height])');
        images.forEach(img => {
            // Set default dimensions to prevent layout shift
            if (!img.style.aspectRatio) {
                img.style.aspectRatio = '16/9';
                img.style.width = '100%';
                img.style.height = 'auto';
            }
        });

        // Reserve space for tool cards
        const toolCards = document.querySelectorAll('.tool-card');
        toolCards.forEach(card => {
            if (!card.style.minHeight) {
                card.style.minHeight = '200px';
            }
        });
    }

    deferNonCriticalScripts() {
        // Defer analytics and non-critical scripts
        const nonCriticalScripts = [
            'analytics',
            'gtag',
            'facebook',
            'twitter',
            'linkedin'
        ];

        nonCriticalScripts.forEach(scriptName => {
            const scripts = document.querySelectorAll(`script[src*="${scriptName}"]`);
            scripts.forEach(script => {
                if (!script.defer && !script.async) {
                    script.defer = true;
                }
            });
        });
    }

    preloadImportantResources() {
        // Preload important resources
        const importantResources = [
            { href: 'assets/css/design-system.css', as: 'style' },
            { href: 'assets/js/shared.js', as: 'script' },
            { href: 'json-formatter.html', as: 'document' },
            { href: 'json-validator.html', as: 'document' }
        ];

        importantResources.forEach(resource => {
            const link = document.createElement('link');
            link.rel = 'preload';
            link.href = resource.href;
            link.as = resource.as;
            if (resource.as === 'style') {
                link.onload = function() {
                    this.onload = null;
                    this.rel = 'stylesheet';
                };
            }
            document.head.appendChild(link);
        });
    }

    monitorPerformance() {
        // Monitor Core Web Vitals
        if ('PerformanceObserver' in window) {
            // Monitor Largest Contentful Paint (LCP)
            new PerformanceObserver((entryList) => {
                const entries = entryList.getEntries();
                const lastEntry = entries[entries.length - 1];
                this.reportMetric('LCP', lastEntry.startTime);
            }).observe({ entryTypes: ['largest-contentful-paint'] });

            // Monitor First Input Delay (FID)
            new PerformanceObserver((entryList) => {
                const entries = entryList.getEntries();
                entries.forEach(entry => {
                    this.reportMetric('FID', entry.processingStart - entry.startTime);
                });
            }).observe({ entryTypes: ['first-input'] });

            // Monitor Cumulative Layout Shift (CLS)
            new PerformanceObserver((entryList) => {
                let clsValue = 0;
                const entries = entryList.getEntries();
                entries.forEach(entry => {
                    if (!entry.hadRecentInput) {
                        clsValue += entry.value;
                    }
                });
                this.reportMetric('CLS', clsValue);
            }).observe({ entryTypes: ['layout-shift'] });
        }

        // Monitor page load time
        window.addEventListener('load', () => {
            const loadTime = performance.timing.loadEventEnd - performance.timing.navigationStart;
            this.reportMetric('Load Time', loadTime);
        });
    }

    reportMetric(name, value) {
        // Report performance metrics (can be sent to analytics)
        console.log(`Performance Metric - ${name}: ${value}`);
        
        // Send to analytics if available
        if (typeof gtag !== 'undefined') {
            gtag('event', 'performance_metric', {
                metric_name: name,
                metric_value: Math.round(value),
                event_category: 'Performance'
            });
        }
    }

    // Public method to manually trigger lazy loading
    loadRemainingContent() {
        const remainingLazy = document.querySelectorAll('[data-src], [data-lazy]');
        remainingLazy.forEach(element => {
            this.loadLazyElement(element);
        });
    }
}

// Initialize performance optimizer when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.performanceOptimizer = new PerformanceOptimizer();
});

// Expose global function for manual loading
window.loadRemainingContent = () => {
    if (window.performanceOptimizer) {
        window.performanceOptimizer.loadRemainingContent();
    }
};