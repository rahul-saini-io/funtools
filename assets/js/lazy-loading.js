/**
 * Lazy Loading Implementation for FunTools
 * Handles lazy loading of images and non-critical assets for better performance
 */

class LazyLoader {
    constructor() {
        this.imageObserver = null;
        this.assetObserver = null;
        this.loadedAssets = new Set();
        this.init();
    }

    init() {
        // Check for Intersection Observer support
        if ('IntersectionObserver' in window) {
            this.setupImageLazyLoading();
            this.setupAssetLazyLoading();
        } else {
            // Fallback for older browsers
            this.loadAllImages();
            this.loadAllAssets();
        }

        // Preload critical assets
        this.preloadCriticalAssets();
    }

    setupImageLazyLoading() {
        const imageObserverOptions = {
            root: null,
            rootMargin: '50px 0px', // Start loading 50px before image enters viewport
            threshold: 0.01
        };

        this.imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.loadImage(entry.target);
                    this.imageObserver.unobserve(entry.target);
                }
            });
        }, imageObserverOptions);

        // Observe all images with data-src attribute
        document.querySelectorAll('img[data-src]').forEach(img => {
            this.imageObserver.observe(img);
        });
    }

    setupAssetLazyLoading() {
        const assetObserverOptions = {
            root: null,
            rootMargin: '100px 0px', // Start loading 100px before element enters viewport
            threshold: 0.01
        };

        this.assetObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.loadAsset(entry.target);
                    this.assetObserver.unobserve(entry.target);
                }
            });
        }, assetObserverOptions);

        // Observe elements with data-lazy-load attribute
        document.querySelectorAll('[data-lazy-load]').forEach(element => {
            this.assetObserver.observe(element);
        });
    }

    loadImage(img) {
        // Create a new image to preload
        const imageLoader = new Image();
        
        imageLoader.onload = () => {
            // Add fade-in animation
            img.style.opacity = '0';
            img.style.transition = 'opacity 0.3s ease-in-out';
            
            // Set the source
            img.src = img.dataset.src;
            
            // Handle srcset if present
            if (img.dataset.srcset) {
                img.srcset = img.dataset.srcset;
            }
            
            // Fade in the image
            requestAnimationFrame(() => {
                img.style.opacity = '1';
            });
            
            // Remove data attributes
            img.removeAttribute('data-src');
            img.removeAttribute('data-srcset');
            
            // Add loaded class
            img.classList.add('lazy-loaded');
            
            // Dispatch custom event
            img.dispatchEvent(new CustomEvent('imageLoaded', {
                detail: { src: img.src }
            }));
        };

        imageLoader.onerror = () => {
            // Handle error - show placeholder or fallback image
            img.classList.add('lazy-error');
            img.alt = 'Image failed to load';
        };

        // Start loading
        imageLoader.src = img.dataset.src;
    }

    loadAsset(element) {
        const assetType = element.dataset.lazyLoad;
        const assetUrl = element.dataset.src || element.dataset.href;

        if (this.loadedAssets.has(assetUrl)) {
            return; // Already loaded
        }

        switch (assetType) {
            case 'css':
                this.loadCSS(assetUrl, element);
                break;
            case 'js':
                this.loadJS(assetUrl, element);
                break;
            case 'iframe':
                this.loadIframe(element);
                break;
            case 'video':
                this.loadVideo(element);
                break;
            default:
                console.warn('Unknown asset type:', assetType);
        }

        this.loadedAssets.add(assetUrl);
    }

    loadCSS(url, element) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = url;
        link.media = 'all';
        
        link.onload = () => {
            element.classList.add('lazy-loaded');
            element.dispatchEvent(new CustomEvent('cssLoaded', {
                detail: { url }
            }));
        };

        link.onerror = () => {
            element.classList.add('lazy-error');
            console.error('Failed to load CSS:', url);
        };

        document.head.appendChild(link);
    }

    loadJS(url, element) {
        const script = document.createElement('script');
        script.src = url;
        script.async = true;
        
        script.onload = () => {
            element.classList.add('lazy-loaded');
            element.dispatchEvent(new CustomEvent('jsLoaded', {
                detail: { url }
            }));
        };

        script.onerror = () => {
            element.classList.add('lazy-error');
            console.error('Failed to load JS:', url);
        };

        document.head.appendChild(script);
    }

    loadIframe(element) {
        const iframe = element.querySelector('iframe') || element;
        const src = iframe.dataset.src;
        
        if (src) {
            iframe.src = src;
            iframe.removeAttribute('data-src');
            iframe.classList.add('lazy-loaded');
            
            iframe.onload = () => {
                iframe.dispatchEvent(new CustomEvent('iframeLoaded', {
                    detail: { src }
                }));
            };
        }
    }

    loadVideo(element) {
        const video = element.querySelector('video') || element;
        const poster = video.dataset.poster;
        const sources = video.querySelectorAll('source[data-src]');
        
        if (poster) {
            video.poster = poster;
            video.removeAttribute('data-poster');
        }
        
        sources.forEach(source => {
            source.src = source.dataset.src;
            source.removeAttribute('data-src');
        });
        
        video.load();
        video.classList.add('lazy-loaded');
        
        video.addEventListener('loadeddata', () => {
            video.dispatchEvent(new CustomEvent('videoLoaded'));
        });
    }

    loadAllImages() {
        // Fallback for browsers without Intersection Observer
        document.querySelectorAll('img[data-src]').forEach(img => {
            this.loadImage(img);
        });
    }

    loadAllAssets() {
        // Fallback for browsers without Intersection Observer
        document.querySelectorAll('[data-lazy-load]').forEach(element => {
            this.loadAsset(element);
        });
    }

    preloadCriticalAssets() {
        // Preload critical CSS and JS files
        const criticalAssets = [
            { type: 'css', url: '/assets/css/modern-styles.min.css' },
            { type: 'js', url: '/assets/js/shared.min.js' }
        ];

        criticalAssets.forEach(asset => {
            if (asset.type === 'css') {
                this.preloadCSS(asset.url);
            } else if (asset.type === 'js') {
                this.preloadJS(asset.url);
            }
        });
    }

    preloadCSS(url) {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.as = 'style';
        link.href = url;
        link.onload = () => {
            link.rel = 'stylesheet';
        };
        document.head.appendChild(link);
    }

    preloadJS(url) {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.as = 'script';
        link.href = url;
        document.head.appendChild(link);
    }

    // Method to manually trigger loading of specific elements
    loadElement(element) {
        if (element.tagName === 'IMG' && element.dataset.src) {
            this.loadImage(element);
        } else if (element.dataset.lazyLoad) {
            this.loadAsset(element);
        }
    }

    // Method to load all remaining lazy elements (useful for print or full load)
    loadAll() {
        document.querySelectorAll('img[data-src]').forEach(img => {
            this.loadImage(img);
        });
        
        document.querySelectorAll('[data-lazy-load]').forEach(element => {
            this.loadAsset(element);
        });
    }

    // Cleanup method
    destroy() {
        if (this.imageObserver) {
            this.imageObserver.disconnect();
        }
        if (this.assetObserver) {
            this.assetObserver.disconnect();
        }
    }
}

// Utility functions for responsive images
class ResponsiveImageLoader {
    static generateSrcSet(basePath, sizes = [320, 640, 768, 1024, 1280, 1920]) {
        return sizes.map(size => `${basePath}?w=${size} ${size}w`).join(', ');
    }

    static generateSizes(breakpoints = [
        '(max-width: 320px) 280px',
        '(max-width: 640px) 600px',
        '(max-width: 768px) 728px',
        '(max-width: 1024px) 984px',
        '(max-width: 1280px) 1240px',
        '1880px'
    ]) {
        return breakpoints.join(', ');
    }

    static createResponsiveImage(src, alt, className = '') {
        const img = document.createElement('img');
        img.dataset.src = src;
        img.dataset.srcset = this.generateSrcSet(src);
        img.sizes = this.generateSizes();
        img.alt = alt;
        img.className = `lazy-image ${className}`;
        img.loading = 'lazy'; // Native lazy loading as fallback
        
        // Add placeholder
        img.style.backgroundColor = '#f3f4f6';
        img.style.minHeight = '200px';
        
        return img;
    }
}

// Performance monitoring for lazy loading
class LazyLoadingMetrics {
    constructor() {
        this.metrics = {
            imagesLoaded: 0,
            assetsLoaded: 0,
            loadTimes: [],
            errors: 0
        };
        
        this.bindEvents();
    }

    bindEvents() {
        document.addEventListener('imageLoaded', (e) => {
            this.metrics.imagesLoaded++;
            this.trackLoadTime(e.detail.src);
        });

        document.addEventListener('cssLoaded', () => {
            this.metrics.assetsLoaded++;
        });

        document.addEventListener('jsLoaded', () => {
            this.metrics.assetsLoaded++;
        });

        document.addEventListener('lazy-error', () => {
            this.metrics.errors++;
        });
    }

    trackLoadTime(src) {
        const loadTime = performance.now();
        this.metrics.loadTimes.push({
            src,
            loadTime,
            timestamp: Date.now()
        });
    }

    getMetrics() {
        return {
            ...this.metrics,
            averageLoadTime: this.metrics.loadTimes.length > 0 
                ? this.metrics.loadTimes.reduce((sum, item) => sum + item.loadTime, 0) / this.metrics.loadTimes.length 
                : 0
        };
    }

    reset() {
        this.metrics = {
            imagesLoaded: 0,
            assetsLoaded: 0,
            loadTimes: [],
            errors: 0
        };
    }
}

// Initialize lazy loading when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.lazyLoader = new LazyLoader();
    window.lazyLoadingMetrics = new LazyLoadingMetrics();
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { LazyLoader, ResponsiveImageLoader, LazyLoadingMetrics };
}

// Add to FunTools namespace
if (typeof window !== 'undefined') {
    window.FunTools = window.FunTools || {};
    window.FunTools.LazyLoader = LazyLoader;
    window.FunTools.ResponsiveImageLoader = ResponsiveImageLoader;
    window.FunTools.LazyLoadingMetrics = LazyLoadingMetrics;
}