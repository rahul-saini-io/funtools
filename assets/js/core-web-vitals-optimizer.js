/**
 * Core Web Vitals Optimizer for FunTools
 * Monitors and optimizes LCP, FID, and CLS metrics
 */

class CoreWebVitalsOptimizer {
    constructor() {
        this.metrics = {
            lcp: { value: null, rating: null, target: 2500 },
            fid: { value: null, rating: null, target: 100 },
            cls: { value: null, rating: null, target: 0.1 },
            fcp: { value: null, rating: null, target: 1800 },
            ttfb: { value: null, rating: null, target: 800 }
        };
        
        this.observers = new Map();
        this.optimizations = new Set();
        this.init();
    }

    init() {
        console.log('🎯 Initializing Core Web Vitals optimization...');
        
        this.measureMetrics();
        this.implementOptimizations();
        this.monitorContinuously();
        
        // Report metrics after page load
        window.addEventListener('load', () => {
            setTimeout(() => this.generateReport(), 3000);
        });
    }

    measureMetrics() {
        this.measureLCP();
        this.measureFID();
        this.measureCLS();
        this.measureFCP();
        this.measureTTFB();
    }

    measureLCP() {
        if (!('PerformanceObserver' in window)) return;

        try {
            const observer = new PerformanceObserver((list) => {
                const entries = list.getEntries();
                const lastEntry = entries[entries.length - 1];
                
                this.metrics.lcp.value = lastEntry.startTime;
                this.metrics.lcp.rating = this.getRating('lcp', lastEntry.startTime);
                
                console.log(`📊 LCP: ${Math.round(lastEntry.startTime)}ms (${this.metrics.lcp.rating})`);
                
                // Optimize LCP if needed
                if (this.metrics.lcp.rating === 'poor') {
                    this.optimizeLCP(lastEntry);
                }
            });
            
            observer.observe({ entryTypes: ['largest-contentful-paint'] });
            this.observers.set('lcp', observer);
        } catch (error) {
            console.warn('LCP measurement not supported:', error);
        }
    }

    measureFID() {
        if (!('PerformanceObserver' in window)) return;

        try {
            const observer = new PerformanceObserver((list) => {
                const entries = list.getEntries();
                
                entries.forEach(entry => {
                    const fid = entry.processingStart - entry.startTime;
                    this.metrics.fid.value = fid;
                    this.metrics.fid.rating = this.getRating('fid', fid);
                    
                    console.log(`📊 FID: ${Math.round(fid)}ms (${this.metrics.fid.rating})`);
                    
                    // Optimize FID if needed
                    if (this.metrics.fid.rating === 'poor') {
                        this.optimizeFID();
                    }
                });
            });
            
            observer.observe({ entryTypes: ['first-input'] });
            this.observers.set('fid', observer);
        } catch (error) {
            console.warn('FID measurement not supported:', error);
        }
    }

    measureCLS() {
        if (!('PerformanceObserver' in window)) return;

        try {
            let clsValue = 0;
            let sessionValue = 0;
            let sessionEntries = [];
            
            const observer = new PerformanceObserver((list) => {
                const entries = list.getEntries();
                
                entries.forEach(entry => {
                    // Only count layout shifts without recent input
                    if (!entry.hadRecentInput) {
                        const firstSessionEntry = sessionEntries[0];
                        const lastSessionEntry = sessionEntries[sessionEntries.length - 1];
                        
                        // Check if this entry belongs to the current session
                        if (sessionValue && 
                            entry.startTime - lastSessionEntry.startTime < 1000 &&
                            entry.startTime - firstSessionEntry.startTime < 5000) {
                            sessionValue += entry.value;
                            sessionEntries.push(entry);
                        } else {
                            sessionValue = entry.value;
                            sessionEntries = [entry];
                        }
                        
                        // Update the maximum session value
                        if (sessionValue > clsValue) {
                            clsValue = sessionValue;
                            this.metrics.cls.value = clsValue;
                            this.metrics.cls.rating = this.getRating('cls', clsValue);
                            
                            console.log(`📊 CLS: ${clsValue.toFixed(3)} (${this.metrics.cls.rating})`);
                            
                            // Optimize CLS if needed
                            if (this.metrics.cls.rating === 'poor') {
                                this.optimizeCLS(entry);
                            }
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

    measureFCP() {
        if (!('PerformanceObserver' in window)) return;

        try {
            const observer = new PerformanceObserver((list) => {
                const entries = list.getEntries();
                
                entries.forEach(entry => {
                    if (entry.name === 'first-contentful-paint') {
                        this.metrics.fcp.value = entry.startTime;
                        this.metrics.fcp.rating = this.getRating('fcp', entry.startTime);
                        
                        console.log(`📊 FCP: ${Math.round(entry.startTime)}ms (${this.metrics.fcp.rating})`);
                    }
                });
            });
            
            observer.observe({ entryTypes: ['paint'] });
            this.observers.set('fcp', observer);
        } catch (error) {
            console.warn('FCP measurement not supported:', error);
        }
    }

    measureTTFB() {
        const navigationEntry = performance.getEntriesByType('navigation')[0];
        if (navigationEntry) {
            const ttfb = navigationEntry.responseStart - navigationEntry.fetchStart;
            this.metrics.ttfb.value = ttfb;
            this.metrics.ttfb.rating = this.getRating('ttfb', ttfb);
            
            console.log(`📊 TTFB: ${Math.round(ttfb)}ms (${this.metrics.ttfb.rating})`);
            
            if (this.metrics.ttfb.rating === 'poor') {
                this.optimizeTTFB();
            }
        }
    }

    getRating(metric, value) {
        const thresholds = {
            lcp: { good: 2500, poor: 4000 },
            fid: { good: 100, poor: 300 },
            cls: { good: 0.1, poor: 0.25 },
            fcp: { good: 1800, poor: 3000 },
            ttfb: { good: 800, poor: 1800 }
        };
        
        const threshold = thresholds[metric];
        if (!threshold) return 'unknown';
        
        if (value <= threshold.good) return 'good';
        if (value <= threshold.poor) return 'needs-improvement';
        return 'poor';
    }

    implementOptimizations() {
        // Implement proactive optimizations
        this.optimizeImages();
        this.optimizeFonts();
        this.optimizeLayoutStability();
        this.optimizeJavaScript();
        this.optimizeResourceLoading();
    }

    optimizeLCP(entry) {
        console.log('🔧 Optimizing LCP...');
        
        // Identify LCP element
        const lcpElement = entry.element;
        if (lcpElement) {
            console.log('LCP element:', lcpElement);
            
            // Optimize based on element type
            if (lcpElement.tagName === 'IMG') {
                this.optimizeLCPImage(lcpElement);
            } else if (lcpElement.tagName === 'VIDEO') {
                this.optimizeLCPVideo(lcpElement);
            } else {
                this.optimizeLCPText(lcpElement);
            }
        }
        
        this.optimizations.add('lcp');
    }

    optimizeLCPImage(img) {
        // Add high priority loading
        if (!img.loading || img.loading !== 'eager') {
            img.loading = 'eager';
        }
        
        // Add fetchpriority if supported
        if ('fetchPriority' in img) {
            img.fetchPriority = 'high';
        }
        
        // Preload if not already done
        if (!document.querySelector(`link[href="${img.src}"]`)) {
            const preloadLink = document.createElement('link');
            preloadLink.rel = 'preload';
            preloadLink.as = 'image';
            preloadLink.href = img.src;
            document.head.appendChild(preloadLink);
        }
    }

    optimizeLCPVideo(video) {
        // Add preload metadata
        if (!video.preload || video.preload === 'none') {
            video.preload = 'metadata';
        }
        
        // Ensure poster is optimized
        if (video.poster) {
            this.optimizeLCPImage({ src: video.poster, tagName: 'IMG' });
        }
    }

    optimizeLCPText(element) {
        // Ensure fonts are preloaded
        const computedStyle = window.getComputedStyle(element);
        const fontFamily = computedStyle.fontFamily;
        
        if (fontFamily && !this.optimizations.has(`font-${fontFamily}`)) {
            this.preloadFont(fontFamily);
            this.optimizations.add(`font-${fontFamily}`);
        }
        
        // Optimize text rendering
        element.style.fontDisplay = 'swap';
    }

    optimizeFID() {
        console.log('🔧 Optimizing FID...');
        
        // Break up long tasks
        this.breakUpLongTasks();
        
        // Defer non-critical JavaScript
        this.deferNonCriticalJS();
        
        // Use web workers for heavy computations
        this.setupWebWorkers();
        
        this.optimizations.add('fid');
    }

    optimizeCLS(entry) {
        console.log('🔧 Optimizing CLS...');
        
        // Analyze layout shift sources
        entry.sources.forEach(source => {
            const element = source.node;
            if (element) {
                this.stabilizeElement(element);
            }
        });
        
        // Implement general CLS optimizations
        this.reserveSpaceForDynamicContent();
        this.optimizeImageDimensions();
        this.stabilizeFontLoading();
        
        this.optimizations.add('cls');
    }

    optimizeImages() {
        const images = document.querySelectorAll('img');
        
        images.forEach(img => {
            // Set explicit dimensions to prevent layout shifts
            if (!img.width && !img.height && !img.style.aspectRatio) {
                // Use intrinsic dimensions or set default aspect ratio
                img.style.aspectRatio = '16/9';
                img.style.width = '100%';
                img.style.height = 'auto';
            }
            
            // Add decoding="async" for better performance
            if (!img.decoding) {
                img.decoding = 'async';
            }
            
            // Optimize loading based on position
            if (this.isAboveFold(img)) {
                img.loading = 'eager';
                if ('fetchPriority' in img) {
                    img.fetchPriority = 'high';
                }
            } else {
                img.loading = 'lazy';
            }
        });
    }

    optimizeFonts() {
        // Add font-display: swap to all font faces
        const fontFaces = document.styleSheets;
        
        for (let i = 0; i < fontFaces.length; i++) {
            try {
                const rules = fontFaces[i].cssRules || fontFaces[i].rules;
                for (let j = 0; j < rules.length; j++) {
                    if (rules[j].type === CSSRule.FONT_FACE_RULE) {
                        if (!rules[j].style.fontDisplay) {
                            rules[j].style.fontDisplay = 'swap';
                        }
                    }
                }
            } catch (e) {
                // Cross-origin stylesheets may throw errors
            }
        }
        
        // Preload critical fonts
        this.preloadCriticalFonts();
    }

    optimizeLayoutStability() {
        // Reserve space for ads and dynamic content
        const dynamicElements = document.querySelectorAll('[data-dynamic], .ad-container, .lazy-load');
        
        dynamicElements.forEach(element => {
            if (!element.style.minHeight && !element.style.height) {
                element.style.minHeight = '200px'; // Default placeholder height
            }
        });
        
        // Stabilize navigation
        const nav = document.querySelector('nav, .nav-header');
        if (nav && !nav.style.height) {
            const navHeight = nav.offsetHeight;
            nav.style.height = navHeight + 'px';
        }
    }

    optimizeJavaScript() {
        // Identify and defer non-critical scripts
        const scripts = document.querySelectorAll('script[src]');
        
        scripts.forEach(script => {
            const src = script.src;
            
            // Skip if already optimized or is critical
            if (script.defer || script.async || this.isCriticalScript(src)) {
                return;
            }
            
            // Defer non-critical scripts
            if (this.isNonCriticalScript(src)) {
                script.defer = true;
            }
        });
    }

    optimizeResourceLoading() {
        // Preload critical resources
        const criticalResources = [
            { href: '/assets/css/optimized/critical.min.css', as: 'style' },
            { href: '/assets/js/shared.min.js', as: 'script' }
        ];
        
        criticalResources.forEach(resource => {
            if (!document.querySelector(`link[href="${resource.href}"]`)) {
                const link = document.createElement('link');
                link.rel = 'preload';
                link.as = resource.as;
                link.href = resource.href;
                document.head.appendChild(link);
            }
        });
    }

    breakUpLongTasks() {
        // Use scheduler.postTask if available, otherwise setTimeout
        const scheduler = window.scheduler;
        
        if (scheduler && scheduler.postTask) {
            // Use modern scheduler API
            this.scheduleWithPriority = (callback, priority = 'user-blocking') => {
                scheduler.postTask(callback, { priority });
            };
        } else {
            // Fallback to setTimeout with yielding
            this.scheduleWithPriority = (callback) => {
                setTimeout(callback, 0);
            };
        }
    }

    deferNonCriticalJS() {
        // Move non-critical JavaScript to load after user interaction
        const nonCriticalScripts = document.querySelectorAll('script[data-non-critical]');
        
        nonCriticalScripts.forEach(script => {
            script.remove();
            
            // Load on first user interaction
            const loadScript = () => {
                const newScript = document.createElement('script');
                newScript.src = script.src;
                newScript.async = true;
                document.head.appendChild(newScript);
                
                // Remove event listeners
                document.removeEventListener('click', loadScript);
                document.removeEventListener('scroll', loadScript);
                document.removeEventListener('keydown', loadScript);
            };
            
            document.addEventListener('click', loadScript, { once: true, passive: true });
            document.addEventListener('scroll', loadScript, { once: true, passive: true });
            document.addEventListener('keydown', loadScript, { once: true, passive: true });
        });
    }

    setupWebWorkers() {
        // Set up web workers for heavy computations
        if ('Worker' in window && !this.optimizations.has('web-workers')) {
            // Example: Move JSON processing to web worker
            const workerCode = `
                self.onmessage = function(e) {
                    const { type, data } = e.data;
                    
                    switch(type) {
                        case 'parseJSON':
                            try {
                                const result = JSON.parse(data);
                                self.postMessage({ type: 'success', result });
                            } catch (error) {
                                self.postMessage({ type: 'error', error: error.message });
                            }
                            break;
                        case 'formatJSON':
                            try {
                                const result = JSON.stringify(JSON.parse(data), null, 2);
                                self.postMessage({ type: 'success', result });
                            } catch (error) {
                                self.postMessage({ type: 'error', error: error.message });
                            }
                            break;
                    }
                };
            `;
            
            const blob = new Blob([workerCode], { type: 'application/javascript' });
            const workerUrl = URL.createObjectURL(blob);
            
            window.jsonWorker = new Worker(workerUrl);
            this.optimizations.add('web-workers');
        }
    }

    stabilizeElement(element) {
        // Add explicit dimensions to prevent layout shifts
        if (element.tagName === 'IMG' && !element.width && !element.height) {
            element.style.aspectRatio = '16/9';
            element.style.width = '100%';
            element.style.height = 'auto';
        }
        
        // Reserve space for dynamic content
        if (element.classList.contains('dynamic-content') && !element.style.minHeight) {
            element.style.minHeight = '100px';
        }
    }

    reserveSpaceForDynamicContent() {
        // Reserve space for common dynamic elements
        const selectors = [
            '.ad-container',
            '.social-widget',
            '.comment-section',
            '.related-content',
            '[data-lazy-load]'
        ];
        
        selectors.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(element => {
                if (!element.style.minHeight && !element.style.height) {
                    element.style.minHeight = '200px';
                }
            });
        });
    }

    optimizeImageDimensions() {
        const images = document.querySelectorAll('img:not([width]):not([height])');
        
        images.forEach(img => {
            // Set aspect ratio to prevent layout shifts
            if (!img.style.aspectRatio) {
                img.style.aspectRatio = '16/9';
                img.style.width = '100%';
                img.style.height = 'auto';
            }
        });
    }

    stabilizeFontLoading() {
        // Use font-display: swap to prevent invisible text
        const style = document.createElement('style');
        style.textContent = `
            @font-face {
                font-display: swap;
            }
        `;
        document.head.appendChild(style);
    }

    preloadFont(fontFamily) {
        // This is a simplified version - in practice, you'd need font URLs
        console.log(`Preloading font: ${fontFamily}`);
    }

    preloadCriticalFonts() {
        const criticalFonts = [
            'https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiA.woff2'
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

    isAboveFold(element) {
        const rect = element.getBoundingClientRect();
        return rect.top < window.innerHeight;
    }

    isCriticalScript(src) {
        const criticalPatterns = [
            'critical-css-loader',
            'shared.min.js',
            'core-web-vitals'
        ];
        return criticalPatterns.some(pattern => src.includes(pattern));
    }

    isNonCriticalScript(src) {
        const nonCriticalPatterns = [
            'analytics',
            'gtag',
            'social',
            'ads',
            'tracking'
        ];
        return nonCriticalPatterns.some(pattern => src.includes(pattern));
    }

    monitorContinuously() {
        // Set up continuous monitoring
        setInterval(() => {
            this.checkMetrics();
        }, 10000); // Check every 10 seconds
    }

    checkMetrics() {
        // Check if any metrics have degraded
        Object.entries(this.metrics).forEach(([metric, data]) => {
            if (data.rating === 'poor' && !this.optimizations.has(metric)) {
                console.warn(`⚠️ ${metric.toUpperCase()} degraded to poor rating`);
                this.triggerOptimization(metric);
            }
        });
    }

    triggerOptimization(metric) {
        switch (metric) {
            case 'lcp':
                this.optimizeLCP({ element: document.querySelector('img, video, h1') });
                break;
            case 'fid':
                this.optimizeFID();
                break;
            case 'cls':
                this.optimizeCLS({ sources: [] });
                break;
        }
    }

    generateReport() {
        const report = {
            timestamp: new Date().toISOString(),
            url: window.location.href,
            metrics: {},
            optimizations: Array.from(this.optimizations),
            recommendations: []
        };
        
        // Process metrics
        Object.entries(this.metrics).forEach(([key, data]) => {
            report.metrics[key] = {
                value: data.value,
                rating: data.rating,
                target: data.target,
                passed: data.value !== null && data.value <= data.target
            };
        });
        
        // Generate recommendations
        report.recommendations = this.generateRecommendations();
        
        // Calculate overall score
        report.overallScore = this.calculateOverallScore();
        
        console.log('📊 Core Web Vitals Report:', report);
        
        // Send to analytics
        this.sendToAnalytics(report);
        
        return report;
    }

    generateRecommendations() {
        const recommendations = [];
        
        Object.entries(this.metrics).forEach(([metric, data]) => {
            if (data.rating === 'poor') {
                switch (metric) {
                    case 'lcp':
                        recommendations.push('Optimize images and preload critical resources to improve LCP');
                        break;
                    case 'fid':
                        recommendations.push('Reduce JavaScript execution time and break up long tasks to improve FID');
                        break;
                    case 'cls':
                        recommendations.push('Set explicit dimensions for images and reserve space for dynamic content to improve CLS');
                        break;
                    case 'fcp':
                        recommendations.push('Optimize critical rendering path to improve FCP');
                        break;
                    case 'ttfb':
                        recommendations.push('Optimize server response time to improve TTFB');
                        break;
                }
            }
        });
        
        return recommendations;
    }

    calculateOverallScore() {
        const coreMetrics = ['lcp', 'fid', 'cls'];
        let score = 0;
        let validMetrics = 0;
        
        coreMetrics.forEach(metric => {
            const data = this.metrics[metric];
            if (data.value !== null) {
                validMetrics++;
                switch (data.rating) {
                    case 'good':
                        score += 100;
                        break;
                    case 'needs-improvement':
                        score += 50;
                        break;
                    case 'poor':
                        score += 0;
                        break;
                }
            }
        });
        
        return validMetrics > 0 ? Math.round(score / validMetrics) : 0;
    }

    sendToAnalytics(report) {
        // Send to Google Analytics if available
        if (typeof gtag !== 'undefined') {
            gtag('event', 'core_web_vitals', {
                event_category: 'Performance',
                lcp: report.metrics.lcp.value,
                fid: report.metrics.fid.value,
                cls: report.metrics.cls.value,
                overall_score: report.overallScore
            });
        }
        
        // Send to custom analytics
        if (window.FunTools && window.FunTools.Analytics) {
            window.FunTools.Analytics.trackCoreWebVitals(report);
        }
    }

    // Public API
    getMetrics() {
        return { ...this.metrics };
    }

    getOptimizations() {
        return Array.from(this.optimizations);
    }

    forceOptimization(metric) {
        this.triggerOptimization(metric);
    }

    // Cleanup
    destroy() {
        this.observers.forEach(observer => observer.disconnect());
        this.observers.clear();
    }
}

// Initialize Core Web Vitals optimizer
document.addEventListener('DOMContentLoaded', () => {
    window.coreWebVitalsOptimizer = new CoreWebVitalsOptimizer();
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CoreWebVitalsOptimizer };
}

// Add to FunTools namespace
if (typeof window !== 'undefined') {
    window.FunTools = window.FunTools || {};
    window.FunTools.CoreWebVitalsOptimizer = CoreWebVitalsOptimizer;
}