// Landing Page JavaScript
class LandingApp {
    constructor() {
        this.init();
    }

    init() {
        this.setupThemeToggle();
        this.setupAnimations();
        this.setupKeyboardShortcuts();
    }

    setupThemeToggle() {
        const themeToggle = document.getElementById('theme-toggle');
        const html = document.documentElement;
        
        // Load saved theme
        const savedTheme = localStorage.getItem('theme') || 'light';
        if (savedTheme === 'dark') {
            html.classList.add('dark');
        }

        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                html.classList.toggle('dark');
                const isDark = html.classList.contains('dark');
                localStorage.setItem('theme', isDark ? 'dark' : 'light');
                
                // Add visual feedback
                this.showThemeChangeEffect();
            });
        }
    }

    showThemeChangeEffect() {
        const body = document.body;
        body.style.transition = 'background-color 0.3s ease';
        
        setTimeout(() => {
            body.style.transition = '';
        }, 300);
    }

    setupAnimations() {
        // Intersection Observer for scroll animations
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-slide-up');
                }
            });
        }, observerOptions);

        // Observe elements that should animate on scroll
        const animatedElements = document.querySelectorAll('.group, .text-center');
        animatedElements.forEach(el => observer.observe(el));

        // Add hover effects to tool cards
        this.setupToolCardEffects();
    }

    setupToolCardEffects() {
        const toolCards = document.querySelectorAll('[onclick*="window.location.href"]');
        
        toolCards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                card.style.transform = 'translateY(-2px) scale(1.02)';
                card.style.transition = 'all 0.3s ease';
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = 'translateY(0) scale(1)';
            });

            // Add click animation
            card.addEventListener('mousedown', () => {
                card.style.transform = 'translateY(0) scale(0.98)';
            });

            card.addEventListener('mouseup', () => {
                card.style.transform = 'translateY(-2px) scale(1.02)';
            });
        });
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Alt/Option + key shortcuts for quick navigation
            if (e.altKey) {
                switch (e.key) {
                    case '1':
                        e.preventDefault();
                        window.location.href = 'json-formatter.html';
                        break;
                    case 'j':
                        e.preventDefault();
                        window.location.href = 'json-formatter.html';
                        break;
                    case 't':
                        e.preventDefault();
                        // Toggle theme
                        document.getElementById('theme-toggle')?.click();
                        break;
                    case 'h':
                        e.preventDefault();
                        // Show keyboard shortcuts help
                        this.showKeyboardShortcuts();
                        break;
                }
            }
        });
    }

    showKeyboardShortcuts() {
        const shortcuts = [
            { key: 'Alt + 1', description: 'Open JSON Formatter' },
            { key: 'Alt + J', description: 'Open JSON Formatter' },
            { key: 'Alt + T', description: 'Toggle Theme' },
            { key: 'Alt + H', description: 'Show Keyboard Shortcuts' }
        ];

        const modal = this.createModal(
            'Keyboard Shortcuts',
            `
            <div class="space-y-3">
                ${shortcuts.map(shortcut => `
                    <div class="flex items-center justify-between py-2 border-b border-slate-200 dark:border-slate-700 last:border-b-0">
                        <span class="text-slate-600 dark:text-slate-400">${shortcut.description}</span>
                        <kbd class="px-3 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded text-sm font-mono">${shortcut.key}</kbd>
                    </div>
                `).join('')}
            </div>
            `
        );

        document.body.appendChild(modal);
        setTimeout(() => modal.querySelector('.modal').classList.add('show'), 10);
    }

    createModal(title, content) {
        const modal = document.createElement('div');
        modal.className = 'modal-backdrop';
        modal.innerHTML = `
            <div class="modal">
                <div class="modal-content">
                    <div class="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
                        <h3 class="text-lg font-semibold text-slate-900 dark:text-white">${title}</h3>
                        <button class="btn-ghost p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded" onclick="this.closest('.modal-backdrop').remove()">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                            </svg>
                        </button>
                    </div>
                    <div class="p-6">
                        ${content}
                    </div>
                </div>
            </div>
        `;

        // Close on backdrop click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });

        // Close on escape key
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                modal.remove();
                document.removeEventListener('keydown', handleEscape);
            }
        };
        document.addEventListener('keydown', handleEscape);

        return modal;
    }
}

// Performance optimization: Add loading states
class LoadingManager {
    constructor() {
        this.setupLoadingStates();
    }

    setupLoadingStates() {
        // Add loading class to body initially
        document.body.classList.add('loading');
        
        // Remove loading class when page is fully loaded
        window.addEventListener('load', () => {
            setTimeout(() => {
                document.body.classList.remove('loading');
                this.triggerEntryAnimations();
            }, 100);
        });
    }

    triggerEntryAnimations() {
        // Stagger animation of main elements
        const elements = document.querySelectorAll('.animate-slide-up, .animate-slide-in-right');
        elements.forEach((el, index) => {
            setTimeout(() => {
                el.style.opacity = '1';
                el.style.transform = 'translateY(0) translateX(0)';
            }, index * 100);
        });
    }
}

// Analytics and Usage Tracking (Privacy-First)
class UsageAnalytics {
    constructor() {
        this.startTime = Date.now();
        this.setupAnalytics();
    }

    setupAnalytics() {
        // Track page visits locally (no external services)
        this.trackPageVisit();
        
        // Track tool usage
        document.addEventListener('click', (e) => {
            const target = e.target.closest('[onclick*="json-formatter"]');
            if (target) {
                this.trackToolUsage('json-formatter');
            }
        });

        // Track session time on page unload
        window.addEventListener('beforeunload', () => {
            this.trackSessionTime();
        });
    }

    trackPageVisit() {
        const visits = JSON.parse(localStorage.getItem('funtools-analytics') || '{}');
        const today = new Date().toISOString().split('T')[0];
        
        visits.landing = visits.landing || {};
        visits.landing[today] = (visits.landing[today] || 0) + 1;
        
        localStorage.setItem('funtools-analytics', JSON.stringify(visits));
    }

    trackToolUsage(tool) {
        const usage = JSON.parse(localStorage.getItem('funtools-tool-usage') || '{}');
        const today = new Date().toISOString().split('T')[0];
        
        usage[tool] = usage[tool] || {};
        usage[tool][today] = (usage[tool][today] || 0) + 1;
        
        localStorage.setItem('funtools-tool-usage', JSON.stringify(usage));
    }

    trackSessionTime() {
        const sessionTime = Date.now() - this.startTime;
        const sessions = JSON.parse(localStorage.getItem('funtools-sessions') || '[]');
        
        sessions.push({
            date: new Date().toISOString(),
            duration: sessionTime,
            page: 'landing'
        });

        // Keep only last 100 sessions
        if (sessions.length > 100) {
            sessions.splice(0, sessions.length - 100);
        }
        
        localStorage.setItem('funtools-sessions', JSON.stringify(sessions));
    }
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new LandingApp();
    new LoadingManager();
    new UsageAnalytics();
    
    // Show welcome message for first-time users
    const isFirstVisit = !localStorage.getItem('funtools-visited');
    if (isFirstVisit) {
        localStorage.setItem('funtools-visited', 'true');
        setTimeout(() => {
            console.log('🎉 Welcome to FunTools! Press Alt+H to see keyboard shortcuts.');
        }, 2000);
    }
});

// Add CSS for loading states
const loadingStyles = document.createElement('style');
loadingStyles.textContent = `
    .loading .animate-slide-up,
    .loading .animate-slide-in-right {
        opacity: 0;
        transform: translateY(20px);
        transition: all 0.6s ease-out;
    }

    .loading .animate-slide-in-right {
        transform: translateX(20px);
    }

    /* Add smooth transitions for better performance */
    * {
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
    }

    /* Optimize animations for better performance */
    .group {
        will-change: transform;
    }

    /* Reduce motion for users who prefer it */
    @media (prefers-reduced-motion: reduce) {
        .animate-slide-up,
        .animate-slide-in-right,
        .animate-gradient {
            animation: none !important;
            transform: none !important;
            opacity: 1 !important;
        }
    }
`;

document.head.appendChild(loadingStyles);