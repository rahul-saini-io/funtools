/**
 * Image Optimization Module for FunTools
 * Handles WebP format detection, responsive sizing, and image optimization
 */

class ImageOptimizer {
    constructor() {
        this.supportsWebP = false;
        this.supportsAvif = false;
        this.devicePixelRatio = window.devicePixelRatio || 1;
        this.connectionSpeed = this.getConnectionSpeed();
        this.init();
    }

    async init() {
        // Test format support
        await this.testFormatSupport();
        
        // Optimize existing images
        this.optimizeExistingImages();
        
        // Set up responsive image handling
        this.setupResponsiveImages();
        
        // Monitor connection changes
        this.monitorConnection();
    }

    async testFormatSupport() {
        // Test WebP support
        this.supportsWebP = await this.testImageFormat('webp');
        
        // Test AVIF support
        this.supportsAvif = await this.testImageFormat('avif');
        
        console.log('Image format support:', {
            webp: this.supportsWebP,
            avif: this.supportsAvif
        });
    }

    testImageFormat(format) {
        return new Promise((resolve) => {
            const img = new Image();
            
            img.onload = () => resolve(img.width === 1 && img.height === 1);
            img.onerror = () => resolve(false);
            
            // Test images for different formats
            const testImages = {
                webp: 'data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA',
                avif: 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgABogQEAwgMg8f8D///8WfhwB8+ErK42A='
            };
            
            img.src = testImages[format];
        });
    }

    optimizeExistingImages() {
        // Find all images and optimize them
        const images = document.querySelectorAll('img');
        
        images.forEach(img => {
            this.optimizeImage(img);
        });
    }

    optimizeImage(img) {
        // Skip if already optimized
        if (img.dataset.optimized) return;
        
        const originalSrc = img.src || img.dataset.src;
        if (!originalSrc) return;
        
        // Generate optimized sources
        const optimizedSources = this.generateOptimizedSources(originalSrc);
        
        // Create picture element for format selection
        if (optimizedSources.length > 1) {
            this.convertToPictureElement(img, optimizedSources);
        } else {
            // Just update the src with optimized version
            this.updateImageSrc(img, optimizedSources[0]);
        }
        
        // Add responsive sizing
        this.addResponsiveSizing(img);
        
        // Mark as optimized
        img.dataset.optimized = 'true';
    }

    generateOptimizedSources(originalSrc) {
        const sources = [];
        const basePath = this.getBasePath(originalSrc);
        const extension = this.getFileExtension(originalSrc);
        
        // Generate different format versions based on support
        if (this.supportsAvif) {
            sources.push({
                format: 'avif',
                src: this.replaceExtension(originalSrc, 'avif'),
                type: 'image/avif'
            });
        }
        
        if (this.supportsWebP) {
            sources.push({
                format: 'webp',
                src: this.replaceExtension(originalSrc, 'webp'),
                type: 'image/webp'
            });
        }
        
        // Always include original format as fallback
        sources.push({
            format: extension,
            src: originalSrc,
            type: `image/${extension}`
        });
        
        return sources;
    }

    convertToPictureElement(img, sources) {
        // Create picture element
        const picture = document.createElement('picture');
        
        // Add source elements for each format
        sources.slice(0, -1).forEach(source => {
            const sourceElement = document.createElement('source');
            sourceElement.srcset = this.generateSrcSet(source.src);
            sourceElement.type = source.type;
            sourceElement.sizes = this.generateSizes();
            picture.appendChild(sourceElement);
        });
        
        // Update img element with fallback
        const fallback = sources[sources.length - 1];
        img.src = fallback.src;
        img.srcset = this.generateSrcSet(fallback.src);
        
        // Replace img with picture
        img.parentNode.insertBefore(picture, img);
        picture.appendChild(img);
    }

    updateImageSrc(img, source) {
        if (img.dataset.src) {
            img.dataset.src = source.src;
        } else {
            img.src = source.src;
        }
        
        // Add srcset for responsive sizing
        const srcset = this.generateSrcSet(source.src);
        if (img.dataset.srcset) {
            img.dataset.srcset = srcset;
        } else {
            img.srcset = srcset;
        }
    }

    generateSrcSet(baseSrc) {
        const sizes = this.getOptimalSizes();
        const quality = this.getOptimalQuality();
        
        return sizes.map(size => {
            const optimizedSrc = this.addImageParams(baseSrc, {
                w: size,
                q: quality,
                f: 'auto'
            });
            return `${optimizedSrc} ${size}w`;
        }).join(', ');
    }

    generateSizes() {
        // Generate sizes attribute based on common breakpoints
        const breakpoints = [
            '(max-width: 320px) 280px',
            '(max-width: 640px) 600px',
            '(max-width: 768px) 728px',
            '(max-width: 1024px) 984px',
            '(max-width: 1280px) 1240px',
            '(max-width: 1536px) 1496px',
            '1880px'
        ];
        
        return breakpoints.join(', ');
    }

    getOptimalSizes() {
        // Return different size sets based on connection speed
        const baseSizes = [320, 640, 768, 1024, 1280, 1536, 1920];
        
        if (this.connectionSpeed === 'slow') {
            // Fewer sizes for slow connections
            return [320, 640, 1024, 1280];
        } else if (this.connectionSpeed === 'fast') {
            // More sizes for fast connections
            return [...baseSizes, 2560, 3840];
        }
        
        return baseSizes;
    }

    getOptimalQuality() {
        // Adjust quality based on connection speed and device
        if (this.connectionSpeed === 'slow') {
            return 60; // Lower quality for slow connections
        } else if (this.devicePixelRatio > 2) {
            return 75; // Medium quality for high-DPI displays
        } else if (this.connectionSpeed === 'fast') {
            return 85; // Higher quality for fast connections
        }
        
        return 75; // Default quality
    }

    addResponsiveSizing(img) {
        // Add sizes attribute if not present
        if (!img.sizes && !img.dataset.sizes) {
            img.sizes = this.generateSizes();
        }
        
        // Add loading attribute for native lazy loading
        if (!img.loading) {
            img.loading = 'lazy';
        }
        
        // Add decoding attribute for better performance
        if (!img.decoding) {
            img.decoding = 'async';
        }
    }

    setupResponsiveImages() {
        // Monitor viewport changes
        window.addEventListener('resize', this.debounce(() => {
            this.updateImageSizes();
        }, 250));
        
        // Monitor orientation changes
        window.addEventListener('orientationchange', () => {
            setTimeout(() => {
                this.updateImageSizes();
            }, 100);
        });
    }

    updateImageSizes() {
        const images = document.querySelectorAll('img[data-optimized]');
        
        images.forEach(img => {
            // Recalculate sizes if needed
            const newSizes = this.generateSizes();
            if (img.sizes !== newSizes) {
                img.sizes = newSizes;
            }
        });
    }

    monitorConnection() {
        // Monitor connection changes
        if ('connection' in navigator) {
            const connection = navigator.connection;
            
            const updateConnectionSpeed = () => {
                this.connectionSpeed = this.getConnectionSpeed();
                console.log('Connection speed updated:', this.connectionSpeed);
                
                // Re-optimize images if connection significantly changed
                this.reoptimizeForConnection();
            };
            
            connection.addEventListener('change', updateConnectionSpeed);
        }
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
        
        // Fallback based on save-data header
        if ('connection' in navigator && navigator.connection.saveData) {
            return 'slow';
        }
        
        return 'medium'; // Default assumption
    }

    reoptimizeForConnection() {
        const images = document.querySelectorAll('img[data-optimized]');
        
        images.forEach(img => {
            // Remove optimization flag to trigger re-optimization
            delete img.dataset.optimized;
            this.optimizeImage(img);
        });
    }

    // Utility methods
    getBasePath(src) {
        return src.substring(0, src.lastIndexOf('/') + 1);
    }

    getFileExtension(src) {
        const match = src.match(/\.([^.?]+)(\?|$)/);
        return match ? match[1].toLowerCase() : 'jpg';
    }

    replaceExtension(src, newExt) {
        return src.replace(/\.[^.?]+(\?|$)/, `.${newExt}$1`);
    }

    addImageParams(src, params) {
        const url = new URL(src, window.location.origin);
        
        Object.entries(params).forEach(([key, value]) => {
            url.searchParams.set(key, value);
        });
        
        return url.toString();
    }

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Public methods for manual optimization
    optimizeImageElement(img) {
        this.optimizeImage(img);
    }

    preloadImage(src, sizes = []) {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.as = 'image';
        
        if (sizes.length > 0) {
            link.imagesrcset = this.generateSrcSet(src);
            link.imagesizes = this.generateSizes();
        } else {
            link.href = src;
        }
        
        document.head.appendChild(link);
    }

    // Get optimization statistics
    getOptimizationStats() {
        const images = document.querySelectorAll('img');
        const optimizedImages = document.querySelectorAll('img[data-optimized]');
        
        return {
            totalImages: images.length,
            optimizedImages: optimizedImages.length,
            optimizationRate: (optimizedImages.length / images.length * 100).toFixed(1) + '%',
            supportsWebP: this.supportsWebP,
            supportsAvif: this.supportsAvif,
            connectionSpeed: this.connectionSpeed,
            devicePixelRatio: this.devicePixelRatio
        };
    }
}

// Placeholder image generator
class PlaceholderGenerator {
    static generateSVGPlaceholder(width, height, color = '#f3f4f6', textColor = '#9ca3af') {
        const svg = `
            <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
                <rect width="100%" height="100%" fill="${color}"/>
                <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="14" 
                      fill="${textColor}" text-anchor="middle" dy=".3em">
                    ${width} × ${height}
                </text>
            </svg>
        `;
        
        return `data:image/svg+xml;base64,${btoa(svg)}`;
    }

    static generateBlurredPlaceholder(originalSrc, quality = 10) {
        // This would typically be generated server-side
        // For client-side, we can create a low-quality version
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();
        
        return new Promise((resolve) => {
            img.onload = () => {
                canvas.width = quality;
                canvas.height = (img.height / img.width) * quality;
                
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                
                // Apply blur effect
                ctx.filter = 'blur(2px)';
                ctx.drawImage(canvas, 0, 0);
                
                resolve(canvas.toDataURL('image/jpeg', 0.1));
            };
            
            img.crossOrigin = 'anonymous';
            img.src = originalSrc;
        });
    }
}

// Initialize image optimization when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.imageOptimizer = new ImageOptimizer();
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ImageOptimizer, PlaceholderGenerator };
}

// Add to FunTools namespace
if (typeof window !== 'undefined') {
    window.FunTools = window.FunTools || {};
    window.FunTools.ImageOptimizer = ImageOptimizer;
    window.FunTools.PlaceholderGenerator = PlaceholderGenerator;
}