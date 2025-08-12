/**
 * Accessibility Enhancement Module for FunTools JSON Website
 * Provides WCAG 2.1 AA compliance features including keyboard navigation,
 * focus management, screen reader support, and mobile touch accessibility
 */

class AccessibilityManager {
    constructor() {
        this.focusableElements = [
            'a[href]',
            'button:not([disabled])',
            'input:not([disabled])',
            'textarea:not([disabled])',
            'select:not([disabled])',
            '[tabindex]:not([tabindex="-1"])',
            '[contenteditable="true"]'
        ].join(', ');
        
        this.init();
    }

    init() {
        this.setupKeyboardNavigation();
        this.setupFocusManagement();
        this.setupScreenReaderSupport();
        this.setupMobileAccessibility();
        this.setupSkipLinks();
        this.setupAriaLiveRegions();
        this.setupHighContrastMode();
        this.setupReducedMotion();
    }

    // ===== KEYBOARD NAVIGATION =====
    setupKeyboardNavigation() {
        // Handle dropdown menus with keyboard
        this.setupDropdownKeyboardNavigation();
        
        // Handle mobile menu keyboard navigation
        this.setupMobileMenuKeyboardNavigation();
        
        // Handle search keyboard navigation
        this.setupSearchKeyboardNavigation();
        
        // Handle tool interface keyboard navigation
        this.setupToolKeyboardNavigation();
        
        // Global keyboard shortcuts
        this.setupGlobalKeyboardShortcuts();
    }

    setupDropdownKeyboardNavigation() {
        const toolsMenuButton = document.getElementById('tools-menu-button');
        const toolsMenu = document.getElementById('tools-menu');
        
        if (toolsMenuButton && toolsMenu) {
            toolsMenuButton.addEventListener('keydown', (e) => {
                switch (e.key) {
                    case 'Enter':
                    case ' ':
                        e.preventDefault();
                        this.toggleDropdown(toolsMenuButton, toolsMenu);
                        break;
                    case 'ArrowDown':
                        e.preventDefault();
                        this.openDropdownAndFocusFirst(toolsMenuButton, toolsMenu);
                        break;
                    case 'Escape':
                        this.closeDropdown(toolsMenuButton, toolsMenu);
                        break;
                }
            });

            // Handle menu item navigation
            const menuItems = toolsMenu.querySelectorAll('[role="menuitem"]');
            menuItems.forEach((item, index) => {
                item.addEventListener('keydown', (e) => {
                    switch (e.key) {
                        case 'ArrowDown':
                            e.preventDefault();
                            this.focusNextMenuItem(menuItems, index);
                            break;
                        case 'ArrowUp':
                            e.preventDefault();
                            this.focusPreviousMenuItem(menuItems, index);
                            break;
                        case 'Escape':
                            e.preventDefault();
                            this.closeDropdown(toolsMenuButton, toolsMenu);
                            toolsMenuButton.focus();
                            break;
                        case 'Tab':
                            this.closeDropdown(toolsMenuButton, toolsMenu);
                            break;
                    }
                });
            });

            // Close dropdown when clicking outside
            document.addEventListener('click', (e) => {
                if (!toolsMenuButton.contains(e.target) && !toolsMenu.contains(e.target)) {
                    this.closeDropdown(toolsMenuButton, toolsMenu);
                }
            });
        }
    }

    setupMobileMenuKeyboardNavigation() {
        const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
        const mobileMenu = document.getElementById('mobile-menu');
        
        if (mobileMenuToggle && mobileMenu) {
            mobileMenuToggle.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.toggleMobileMenu(mobileMenuToggle, mobileMenu);
                }
            });

            // Trap focus within mobile menu when open
            mobileMenu.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    this.closeMobileMenu(mobileMenuToggle, mobileMenu);
                    mobileMenuToggle.focus();
                } else if (e.key === 'Tab') {
                    this.trapFocusInMobileMenu(e, mobileMenu);
                }
            });
        }
    }

    setupSearchKeyboardNavigation() {
        const searchInput = document.getElementById('global-search');
        const searchResults = document.getElementById('search-results');
        const mobileSearchInput = document.getElementById('mobile-search');
        
        [searchInput, mobileSearchInput].forEach(input => {
            if (input) {
                input.addEventListener('keydown', (e) => {
                    switch (e.key) {
                        case 'ArrowDown':
                            e.preventDefault();
                            this.focusFirstSearchResult(searchResults);
                            break;
                        case 'Escape':
                            this.closeSearchResults(input, searchResults);
                            break;
                    }
                });

                input.addEventListener('input', (e) => {
                    this.handleSearchInput(e.target, searchResults);
                });
            }
        });
    }

    setupToolKeyboardNavigation() {
        // Handle tool-specific keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + Enter to trigger main action
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                const mainButton = document.querySelector('.btn-primary');
                if (mainButton && !mainButton.disabled) {
                    e.preventDefault();
                    mainButton.click();
                }
            }
            
            // Ctrl/Cmd + K to focus search
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                const searchInput = document.getElementById('global-search') || document.getElementById('mobile-search');
                if (searchInput) {
                    searchInput.focus();
                }
            }
        });
    }

    setupGlobalKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Alt + 1 to focus main content
            if (e.altKey && e.key === '1') {
                e.preventDefault();
                const mainContent = document.querySelector('main');
                if (mainContent) {
                    mainContent.focus();
                    mainContent.scrollIntoView();
                }
            }
            
            // Alt + 2 to focus navigation
            if (e.altKey && e.key === '2') {
                e.preventDefault();
                const nav = document.querySelector('nav[role="navigation"]');
                if (nav) {
                    const firstLink = nav.querySelector('a, button');
                    if (firstLink) firstLink.focus();
                }
            }
        });
    }

    // ===== FOCUS MANAGEMENT =====
    setupFocusManagement() {
        // Ensure focus is visible
        this.setupFocusIndicators();
        
        // Manage focus for dynamic content
        this.setupDynamicFocusManagement();
        
        // Handle focus trapping in modals/dialogs
        this.setupFocusTrapping();
    }

    setupFocusIndicators() {
        // Add custom focus styles for better visibility
        const style = document.createElement('style');
        style.textContent = `
            .focus-visible {
                outline: 2px solid #3b82f6 !important;
                outline-offset: 2px !important;
            }
            
            .focus-visible:focus {
                box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.3) !important;
            }
        `;
        document.head.appendChild(style);

        // Apply focus-visible class to focusable elements
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                document.body.classList.add('keyboard-navigation');
            }
        });

        document.addEventListener('mousedown', () => {
            document.body.classList.remove('keyboard-navigation');
        });
    }

    setupDynamicFocusManagement() {
        // Observe DOM changes and manage focus accordingly
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'childList') {
                    mutation.addedNodes.forEach((node) => {
                        if (node.nodeType === Node.ELEMENT_NODE) {
                            this.setupAccessibilityForNewContent(node);
                        }
                    });
                }
            });
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    setupFocusTrapping() {
        // Will be used for modals and dialogs
        this.focusTraps = new Map();
    }

    // ===== SCREEN READER SUPPORT =====
    setupScreenReaderSupport() {
        this.setupAriaLabels();
        this.setupAriaDescriptions();
        this.setupAriaStates();
        this.setupLandmarkRoles();
    }

    setupAriaLabels() {
        // Ensure all interactive elements have proper labels
        const unlabeledButtons = document.querySelectorAll('button:not([aria-label]):not([aria-labelledby])');
        unlabeledButtons.forEach(button => {
            const text = button.textContent.trim();
            if (!text) {
                const icon = button.querySelector('svg');
                if (icon) {
                    button.setAttribute('aria-label', this.getButtonLabelFromContext(button));
                }
            }
        });

        // Ensure form inputs have labels
        const unlabeledInputs = document.querySelectorAll('input:not([aria-label]):not([aria-labelledby])');
        unlabeledInputs.forEach(input => {
            const label = document.querySelector(`label[for="${input.id}"]`);
            if (!label && input.placeholder) {
                input.setAttribute('aria-label', input.placeholder);
            }
        });
    }

    setupAriaDescriptions() {
        // Add descriptions for complex UI elements
        const toolInterfaces = document.querySelectorAll('.tool-container, .glass');
        toolInterfaces.forEach(container => {
            if (!container.getAttribute('aria-describedby')) {
                const description = this.generateDescriptionForContainer(container);
                if (description) {
                    const descId = `desc-${Math.random().toString(36).substr(2, 9)}`;
                    const descElement = document.createElement('div');
                    descElement.id = descId;
                    descElement.className = 'sr-only';
                    descElement.textContent = description;
                    container.appendChild(descElement);
                    container.setAttribute('aria-describedby', descId);
                }
            }
        });
    }

    setupAriaStates() {
        // Update ARIA states dynamically
        this.updateThemeToggleState();
        this.updateMenuStates();
        this.updateSearchStates();
    }

    setupLandmarkRoles() {
        // Ensure proper landmark roles are set
        const main = document.querySelector('main');
        if (main && !main.getAttribute('role')) {
            main.setAttribute('role', 'main');
        }

        const nav = document.querySelector('nav');
        if (nav && !nav.getAttribute('role')) {
            nav.setAttribute('role', 'navigation');
        }
    }

    // ===== MOBILE ACCESSIBILITY =====
    setupMobileAccessibility() {
        this.setupTouchTargets();
        this.setupMobileGestures();
        this.setupMobileScreenReader();
    }

    setupTouchTargets() {
        // Ensure touch targets are at least 44px
        const style = document.createElement('style');
        style.textContent = `
            @media (max-width: 768px) {
                button, a, input, select, textarea {
                    min-height: 44px;
                    min-width: 44px;
                }
                
                .btn, .btn-primary, .btn-ghost {
                    min-height: 44px;
                    padding: 12px 16px;
                }
            }
        `;
        document.head.appendChild(style);
    }

    setupMobileGestures() {
        // Add swipe gestures for mobile navigation
        let touchStartX = 0;
        let touchStartY = 0;

        document.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        });

        document.addEventListener('touchend', (e) => {
            const touchEndX = e.changedTouches[0].clientX;
            const touchEndY = e.changedTouches[0].clientY;
            const deltaX = touchEndX - touchStartX;
            const deltaY = touchEndY - touchStartY;

            // Swipe right to open mobile menu
            if (deltaX > 50 && Math.abs(deltaY) < 50 && touchStartX < 50) {
                const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
                const mobileMenu = document.getElementById('mobile-menu');
                if (mobileMenuToggle && mobileMenu && mobileMenu.classList.contains('hidden')) {
                    this.openMobileMenu(mobileMenuToggle, mobileMenu);
                }
            }

            // Swipe left to close mobile menu
            if (deltaX < -50 && Math.abs(deltaY) < 50) {
                const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
                const mobileMenu = document.getElementById('mobile-menu');
                if (mobileMenuToggle && mobileMenu && !mobileMenu.classList.contains('hidden')) {
                    this.closeMobileMenu(mobileMenuToggle, mobileMenu);
                }
            }
        });
    }

    setupMobileScreenReader() {
        // Optimize for mobile screen readers
        if ('ontouchstart' in window) {
            document.body.classList.add('touch-device');
            
            // Add touch-specific ARIA labels
            const touchElements = document.querySelectorAll('button, a');
            touchElements.forEach(element => {
                if (!element.getAttribute('aria-label')) {
                    const text = element.textContent.trim();
                    if (text) {
                        element.setAttribute('aria-label', `${text}, button`);
                    }
                }
            });
        }
    }

    // ===== SKIP LINKS =====
    setupSkipLinks() {
        const skipLinks = document.createElement('div');
        skipLinks.className = 'skip-links';
        skipLinks.innerHTML = `
            <a href="#main-content" class="skip-link">Skip to main content</a>
            <a href="#navigation" class="skip-link">Skip to navigation</a>
            <a href="#footer" class="skip-link">Skip to footer</a>
        `;

        const style = document.createElement('style');
        style.textContent = `
            .skip-links {
                position: absolute;
                top: -100px;
                left: 0;
                z-index: 1000;
            }
            
            .skip-link {
                position: absolute;
                top: -100px;
                left: 0;
                background: #000;
                color: #fff;
                padding: 8px 16px;
                text-decoration: none;
                border-radius: 0 0 4px 0;
                font-weight: bold;
                z-index: 1001;
            }
            
            .skip-link:focus {
                top: 0;
            }
        `;
        document.head.appendChild(style);
        document.body.insertBefore(skipLinks, document.body.firstChild);

        // Add IDs to target elements
        const main = document.querySelector('main');
        if (main) main.id = 'main-content';

        const nav = document.querySelector('nav');
        if (nav) nav.id = 'navigation';

        const footer = document.querySelector('footer');
        if (footer) footer.id = 'footer';
    }

    // ===== ARIA LIVE REGIONS =====
    setupAriaLiveRegions() {
        // Create live regions for dynamic content announcements
        const liveRegion = document.createElement('div');
        liveRegion.id = 'aria-live-region';
        liveRegion.setAttribute('aria-live', 'polite');
        liveRegion.setAttribute('aria-atomic', 'true');
        liveRegion.className = 'sr-only';
        document.body.appendChild(liveRegion);

        const assertiveRegion = document.createElement('div');
        assertiveRegion.id = 'aria-live-assertive';
        assertiveRegion.setAttribute('aria-live', 'assertive');
        assertiveRegion.setAttribute('aria-atomic', 'true');
        assertiveRegion.className = 'sr-only';
        document.body.appendChild(assertiveRegion);

        // Store references for easy access
        this.liveRegion = liveRegion;
        this.assertiveRegion = assertiveRegion;
    }

    // ===== HIGH CONTRAST MODE =====
    setupHighContrastMode() {
        // Detect high contrast mode preference
        if (window.matchMedia('(prefers-contrast: high)').matches) {
            document.body.classList.add('high-contrast');
        }

        // Listen for changes
        window.matchMedia('(prefers-contrast: high)').addEventListener('change', (e) => {
            if (e.matches) {
                document.body.classList.add('high-contrast');
            } else {
                document.body.classList.remove('high-contrast');
            }
        });

        // Add high contrast styles
        const style = document.createElement('style');
        style.textContent = `
            .high-contrast {
                --tw-bg-opacity: 1;
                --tw-text-opacity: 1;
            }
            
            .high-contrast * {
                border-color: currentColor !important;
            }
            
            .high-contrast button,
            .high-contrast input,
            .high-contrast textarea,
            .high-contrast select {
                border: 2px solid currentColor !important;
            }
        `;
        document.head.appendChild(style);
    }

    // ===== REDUCED MOTION =====
    setupReducedMotion() {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            document.body.classList.add('reduced-motion');
        }

        window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
            if (e.matches) {
                document.body.classList.add('reduced-motion');
            } else {
                document.body.classList.remove('reduced-motion');
            }
        });

        const style = document.createElement('style');
        style.textContent = `
            .reduced-motion *,
            .reduced-motion *::before,
            .reduced-motion *::after {
                animation-duration: 0.01ms !important;
                animation-iteration-count: 1 !important;
                transition-duration: 0.01ms !important;
                scroll-behavior: auto !important;
            }
        `;
        document.head.appendChild(style);
    }

    // ===== UTILITY METHODS =====
    announce(message, priority = 'polite') {
        const region = priority === 'assertive' ? this.assertiveRegion : this.liveRegion;
        region.textContent = message;
        
        // Clear after announcement
        setTimeout(() => {
            region.textContent = '';
        }, 1000);
    }

    toggleDropdown(button, menu) {
        const isExpanded = button.getAttribute('aria-expanded') === 'true';
        button.setAttribute('aria-expanded', !isExpanded);
        
        if (!isExpanded) {
            menu.classList.remove('opacity-0', 'invisible');
            menu.classList.add('opacity-100', 'visible');
        } else {
            menu.classList.add('opacity-0', 'invisible');
            menu.classList.remove('opacity-100', 'visible');
        }
    }

    openDropdownAndFocusFirst(button, menu) {
        this.toggleDropdown(button, menu);
        const firstMenuItem = menu.querySelector('[role="menuitem"]');
        if (firstMenuItem) {
            firstMenuItem.focus();
        }
    }

    closeDropdown(button, menu) {
        button.setAttribute('aria-expanded', 'false');
        menu.classList.add('opacity-0', 'invisible');
        menu.classList.remove('opacity-100', 'visible');
    }

    focusNextMenuItem(menuItems, currentIndex) {
        const nextIndex = (currentIndex + 1) % menuItems.length;
        menuItems[nextIndex].focus();
    }

    focusPreviousMenuItem(menuItems, currentIndex) {
        const prevIndex = currentIndex === 0 ? menuItems.length - 1 : currentIndex - 1;
        menuItems[prevIndex].focus();
    }

    toggleMobileMenu(button, menu) {
        const isExpanded = button.getAttribute('aria-expanded') === 'true';
        button.setAttribute('aria-expanded', !isExpanded);
        
        if (!isExpanded) {
            this.openMobileMenu(button, menu);
        } else {
            this.closeMobileMenu(button, menu);
        }
    }

    openMobileMenu(button, menu) {
        menu.classList.remove('hidden');
        button.setAttribute('aria-expanded', 'true');
        
        // Focus first focusable element in menu
        const firstFocusable = menu.querySelector(this.focusableElements);
        if (firstFocusable) {
            firstFocusable.focus();
        }
        
        this.announce('Mobile menu opened');
    }

    closeMobileMenu(button, menu) {
        menu.classList.add('hidden');
        button.setAttribute('aria-expanded', 'false');
        this.announce('Mobile menu closed');
    }

    trapFocusInMobileMenu(e, menu) {
        const focusableElements = menu.querySelectorAll(this.focusableElements);
        const firstFocusable = focusableElements[0];
        const lastFocusable = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
            if (document.activeElement === firstFocusable) {
                e.preventDefault();
                lastFocusable.focus();
            }
        } else {
            if (document.activeElement === lastFocusable) {
                e.preventDefault();
                firstFocusable.focus();
            }
        }
    }

    updateThemeToggleState() {
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            const isDark = document.documentElement.classList.contains('dark');
            themeToggle.setAttribute('aria-pressed', isDark);
            themeToggle.setAttribute('aria-label', `Switch to ${isDark ? 'light' : 'dark'} mode`);
        }
    }

    updateMenuStates() {
        // Update menu button states
        const menuButtons = document.querySelectorAll('[aria-haspopup]');
        menuButtons.forEach(button => {
            const menuId = button.getAttribute('aria-controls') || button.getAttribute('aria-owns');
            if (menuId) {
                const menu = document.getElementById(menuId);
                if (menu) {
                    const isVisible = !menu.classList.contains('hidden') && !menu.classList.contains('invisible');
                    button.setAttribute('aria-expanded', isVisible);
                }
            }
        });
    }

    updateSearchStates() {
        const searchInputs = document.querySelectorAll('[role="combobox"]');
        searchInputs.forEach(input => {
            const resultsId = input.getAttribute('aria-owns');
            if (resultsId) {
                const results = document.getElementById(resultsId);
                if (results) {
                    const hasResults = results.children.length > 0;
                    input.setAttribute('aria-expanded', hasResults);
                }
            }
        });
    }

    getButtonLabelFromContext(button) {
        // Generate appropriate labels for icon buttons
        const classes = button.className;
        if (classes.includes('theme-toggle')) return 'Toggle theme';
        if (classes.includes('mobile-menu')) return 'Toggle mobile menu';
        if (classes.includes('search')) return 'Search';
        if (classes.includes('close')) return 'Close';
        if (classes.includes('copy')) return 'Copy to clipboard';
        if (classes.includes('download')) return 'Download';
        if (classes.includes('upload')) return 'Upload file';
        return 'Button';
    }

    generateDescriptionForContainer(container) {
        // Generate descriptions for complex containers
        if (container.classList.contains('tool-container')) {
            return 'Interactive JSON tool interface. Use Tab to navigate between controls.';
        }
        if (container.classList.contains('validation-results')) {
            return 'JSON validation results will appear here.';
        }
        return null;
    }

    setupAccessibilityForNewContent(element) {
        // Set up accessibility for dynamically added content
        const buttons = element.querySelectorAll('button:not([aria-label])');
        buttons.forEach(button => {
            if (!button.textContent.trim()) {
                button.setAttribute('aria-label', this.getButtonLabelFromContext(button));
            }
        });

        const inputs = element.querySelectorAll('input:not([aria-label])');
        inputs.forEach(input => {
            if (input.placeholder && !input.getAttribute('aria-label')) {
                input.setAttribute('aria-label', input.placeholder);
            }
        });
    }
}

// Initialize accessibility manager when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.FunTools = window.FunTools || {};
        window.FunTools.accessibility = new AccessibilityManager();
    });
} else {
    window.FunTools = window.FunTools || {};
    window.FunTools.accessibility = new AccessibilityManager();
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AccessibilityManager;
}