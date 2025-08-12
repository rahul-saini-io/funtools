/**
 * Shared JavaScript functionality for FunTools JSON website
 * Provides common utilities, theme management, navigation, and UI components
 */

// Global namespace for FunTools
window.FunTools = window.FunTools || {};

// ===== THEME MANAGEMENT =====
FunTools.Theme = {
    init() {
        this.loadTheme();
        this.bindThemeToggle();
    },

    loadTheme() {
        const savedTheme = localStorage.getItem('funtools-theme');
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const theme = savedTheme || (systemPrefersDark ? 'dark' : 'light');
        
        this.setTheme(theme);
        
        // Listen for system theme changes
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (!localStorage.getItem('funtools-theme')) {
                this.setTheme(e.matches ? 'dark' : 'light');
            }
        });
    },

    setTheme(theme) {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        localStorage.setItem('funtools-theme', theme);
    },

    toggleTheme() {
        const isDark = document.documentElement.classList.contains('dark');
        this.setTheme(isDark ? 'light' : 'dark');
    },

    bindThemeToggle() {
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                this.toggleTheme();
                // Update accessibility state
                if (window.FunTools && window.FunTools.accessibility) {
                    window.FunTools.accessibility.updateThemeToggleState();
                }
            });
            
            // Handle keyboard activation
            themeToggle.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    themeToggle.click();
                }
            });
        }
    }
};

// ===== NAVIGATION MANAGEMENT =====
FunTools.Navigation = {
    init() {
        this.bindMobileMenu();
        this.bindDropdowns();
        this.initBreadcrumbs();
        this.initBackToTop();
    },

    bindMobileMenu() {
        const mobileToggle = document.getElementById('mobile-menu-toggle');
        const mobileMenu = document.getElementById('mobile-menu');
        
        if (mobileToggle && mobileMenu) {
            mobileToggle.addEventListener('click', () => {
                const isHidden = mobileMenu.classList.contains('hidden');
                mobileMenu.classList.toggle('hidden');
                
                // Update ARIA state
                mobileToggle.setAttribute('aria-expanded', isHidden);
                
                // Announce to screen readers
                if (window.FunTools && window.FunTools.accessibility) {
                    const message = isHidden ? 'Mobile menu opened' : 'Mobile menu closed';
                    window.FunTools.accessibility.announce(message);
                }
                
                // Focus management
                if (isHidden) {
                    // Focus first focusable element in menu
                    const firstFocusable = mobileMenu.querySelector('a, button, input, [tabindex]:not([tabindex="-1"])');
                    if (firstFocusable) {
                        setTimeout(() => firstFocusable.focus(), 100);
                    }
                }
            });
        }
    },

    bindDropdowns() {
        const dropdowns = document.querySelectorAll('.group');
        dropdowns.forEach(dropdown => {
            const trigger = dropdown.querySelector('button');
            const menu = dropdown.querySelector('.dropdown');
            
            if (trigger && menu) {
                trigger.addEventListener('click', (e) => {
                    e.stopPropagation();
                    menu.classList.toggle('show');
                });
                
                // Close on outside click
                document.addEventListener('click', () => {
                    menu.classList.remove('show');
                });
            }
        });
    },

    initBreadcrumbs() {
        const breadcrumbNav = document.querySelector('.breadcrumb');
        const breadcrumbCurrent = document.getElementById('breadcrumb-current');
        
        if (breadcrumbNav && breadcrumbCurrent) {
            const currentPage = this.getCurrentPageName();
            const breadcrumbData = this.getBreadcrumbData();
            const pageType = this.getPageType();
            
            // Always show breadcrumbs except on homepage
            if (currentPage && currentPage !== 'Home') {
                // Update breadcrumb content with enhanced styling
                this.updateBreadcrumbContent(breadcrumbCurrent, currentPage, pageType);
                
                // Add category breadcrumb if applicable
                this.addCategoryBreadcrumb(breadcrumbData, pageType);
                
                // Apply page type styling to breadcrumb container
                this.applyBreadcrumbStyling(breadcrumbNav, pageType);
                
                // Show breadcrumb navigation with fade-in effect
                breadcrumbNav.style.display = 'block';
                breadcrumbNav.setAttribute('aria-hidden', 'false');
                
                // Add BreadcrumbList schema markup
                this.addBreadcrumbSchema(breadcrumbData);
                
                // Announce breadcrumb to screen readers
                this.announceBreadcrumb(currentPage, pageType);
            } else {
                // Hide breadcrumbs on homepage
                breadcrumbNav.style.display = 'none';
                breadcrumbNav.setAttribute('aria-hidden', 'true');
            }
        }
    },

    getBreadcrumbData() {
        const path = window.location.pathname;
        const filename = path.split('/').pop();
        const currentPage = this.getCurrentPageName();
        const baseUrl = 'https://funtools.tech';
        
        let breadcrumbs = [
            {
                "@type": "ListItem",
                "position": 1,
                "name": "Home",
                "item": `${baseUrl}/`
            }
        ];
        
        // Add category level for tools
        if (filename && (filename.includes('json-') || filename === 'xml-to-json.html')) {
            const category = this.getToolCategory(filename);
            if (category) {
                breadcrumbs.push({
                    "@type": "ListItem",
                    "position": 2,
                    "name": category,
                    "item": `${baseUrl}/categories/${category.toLowerCase()}.html`
                });
            }
        }
        
        // Add blog category for blog posts (not blog index)
        else if (path.includes('/blog/') && filename !== 'index.html') {
            breadcrumbs.push({
                "@type": "ListItem",
                "position": 2,
                "name": "Blog",
                "item": `${baseUrl}/blog/index.html`
            });
        }
        
        // Add categories level for category pages
        else if (path.includes('/categories/')) {
            breadcrumbs.push({
                "@type": "ListItem",
                "position": 2,
                "name": "Categories",
                "item": `${baseUrl}/index.html#tools`
            });
        }
        
        // Add pages level for static pages
        else if (path.includes('/pages/')) {
            breadcrumbs.push({
                "@type": "ListItem",
                "position": 2,
                "name": "Pages",
                "item": `${baseUrl}/index.html`
            });
        }
        
        // Add current page (ensure proper URL construction)
        if (currentPage && currentPage !== 'Home') {
            const currentUrl = path.startsWith('/') ? `${baseUrl}${path}` : `${baseUrl}/${path}`;
            breadcrumbs.push({
                "@type": "ListItem",
                "position": breadcrumbs.length + 1,
                "name": currentPage,
                "item": currentUrl
            });
        }
        
        return breadcrumbs;
    },

    getToolCategory(filename) {
        const categories = {
            'json-formatter.html': 'Formatters',
            'json-beautifier.html': 'Formatters', 
            'json-minifier.html': 'Formatters',
            'json-sorter.html': 'Formatters',
            'json-validator.html': 'Validators',
            'json-editor.html': 'Validators',
            'json-diff.html': 'Validators',
            'json-to-xml.html': 'Converters',
            'json-to-csv.html': 'Converters',
            'json-to-yaml.html': 'Converters',
            'xml-to-json.html': 'Converters',
            'json-tree-viewer.html': 'Utilities',
            'json-escape.html': 'Utilities',
            'json-analyzer.html': 'Utilities'
        };
        
        return categories[filename] || null;
    },

    addBreadcrumbSchema(breadcrumbs) {
        // Remove existing breadcrumb schema if present
        const existingSchema = document.querySelector('script[type="application/ld+json"][data-breadcrumb]');
        if (existingSchema) {
            existingSchema.remove();
        }
        
        // Create new breadcrumb schema
        const schema = {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": breadcrumbs
        };
        
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.setAttribute('data-breadcrumb', 'true');
        script.textContent = JSON.stringify(schema, null, 2);
        document.head.appendChild(script);
    },

    updateBreadcrumbContent(breadcrumbCurrent, currentPage, pageType) {
        const currentSpan = breadcrumbCurrent.querySelector('.breadcrumb-current') || breadcrumbCurrent;
        currentSpan.textContent = currentPage;
        currentSpan.setAttribute('aria-current', 'page');
        currentSpan.setAttribute('title', `Current page: ${currentPage}`);
        
        // Add page type context for screen readers
        const pageTypeText = this.getPageTypeDescription(pageType);
        if (pageTypeText) {
            const descElement = document.getElementById('breadcrumb-current-desc');
            if (descElement) {
                descElement.textContent = `Current page: ${pageTypeText}`;
            }
        }
    },

    addCategoryBreadcrumb(breadcrumbData, pageType) {
        const categoryItem = document.getElementById('breadcrumb-category');
        const categorySeparator = document.getElementById('breadcrumb-category-separator');
        const categoryLink = document.getElementById('breadcrumb-category-link');
        
        if (!categoryItem || !categoryLink) return;
        
        const path = window.location.pathname;
        const filename = path.split('/').pop();
        
        // Determine if we need a category breadcrumb
        let categoryInfo = null;
        
        // Tool pages
        if (filename && (filename.includes('json-') || filename === 'xml-to-json.html')) {
            const category = this.getToolCategory(filename);
            if (category) {
                categoryInfo = {
                    name: category,
                    url: `categories/${category.toLowerCase()}.html`,
                    icon: this.getCategoryIcon(category)
                };
            }
        }
        
        // Blog posts (not blog index)
        else if (path.includes('/blog/') && filename !== 'index.html') {
            categoryInfo = {
                name: 'Blog',
                url: 'blog/index.html',
                icon: this.getCategoryIcon('Blog')
            };
        }
        
        // Category pages themselves
        else if (path.includes('/categories/')) {
            categoryInfo = {
                name: 'Categories',
                url: 'index.html#tools',
                icon: this.getCategoryIcon('Categories')
            };
        }
        
        // Static pages
        else if (path.includes('/pages/')) {
            categoryInfo = {
                name: 'Pages',
                url: 'index.html',
                icon: this.getCategoryIcon('Pages')
            };
        }
        
        if (categoryInfo) {
            // Handle relative URLs properly based on current path depth
            const currentPath = window.location.pathname;
            const pathDepth = currentPath.split('/').length - 2; // Subtract 2 for empty string and filename
            const urlPrefix = pathDepth > 0 ? '../'.repeat(pathDepth) : '';
            
            categoryLink.href = urlPrefix + categoryInfo.url;
            categoryLink.innerHTML = `${categoryInfo.icon}<span class="sr-only">Navigate to </span>${categoryInfo.name}`;
            categoryLink.setAttribute('aria-label', `Navigate to ${categoryInfo.name} section`);
            categoryLink.setAttribute('title', `Go to ${categoryInfo.name} section`);
            
            // Update category description for screen readers
            const categoryDesc = document.getElementById('breadcrumb-category-desc');
            if (categoryDesc) {
                categoryDesc.textContent = `${categoryInfo.name} category page`;
            }
            
            categoryItem.style.display = 'flex';
            categorySeparator.style.display = 'flex';
        } else {
            categoryItem.style.display = 'none';
            categorySeparator.style.display = 'none';
        }
    },

    getCategoryIcon(category) {
        const icons = {
            'Formatters': '<svg class="breadcrumb-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>',
            'Validators': '<svg class="breadcrumb-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>',
            'Converters': '<svg class="breadcrumb-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>',
            'Utilities': '<svg class="breadcrumb-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>',
            'Blog': '<svg class="breadcrumb-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"></path></svg>',
            'Categories': '<svg class="breadcrumb-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>',
            'Pages': '<svg class="breadcrumb-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>'
        };
        return icons[category] || '';
    },

    applyBreadcrumbStyling(breadcrumbNav, pageType) {
        if (!breadcrumbNav) return;
        
        // Remove existing page type classes
        breadcrumbNav.classList.remove('breadcrumb-category', 'breadcrumb-tool', 'breadcrumb-blog', 'breadcrumb-page');
        
        // Apply appropriate class based on page type
        switch (pageType) {
            case 'tool':
                breadcrumbNav.classList.add('breadcrumb-tool');
                break;
            case 'blog':
                breadcrumbNav.classList.add('breadcrumb-blog');
                break;
            case 'category':
                breadcrumbNav.classList.add('breadcrumb-category');
                break;
            case 'page':
                breadcrumbNav.classList.add('breadcrumb-page');
                break;
        }
    },

    getPageType() {
        const path = window.location.pathname;
        const filename = path.split('/').pop();
        
        if (filename && (filename.includes('json-') || filename === 'xml-to-json.html')) {
            return 'tool';
        } else if (path.includes('/blog/')) {
            return 'blog';
        } else if (path.includes('/categories/')) {
            return 'category';
        } else if (path.includes('/pages/')) {
            return 'page';
        }
        
        return 'default';
    },

    getPageTypeDescription(pageType) {
        const descriptions = {
            'tool': 'JSON tool page',
            'blog': 'Blog article',
            'category': 'Category page',
            'page': 'Information page',
            'default': 'Page'
        };
        return descriptions[pageType] || descriptions['default'];
    },

    announceBreadcrumb(currentPage, pageType) {
        // Create a live region announcement for screen readers
        const announcement = document.createElement('div');
        announcement.setAttribute('aria-live', 'polite');
        announcement.setAttribute('aria-atomic', 'true');
        announcement.className = 'sr-only';
        announcement.textContent = `Navigation: You are currently on ${currentPage}, a ${this.getPageTypeDescription(pageType)}`;
        
        document.body.appendChild(announcement);
        
        // Remove the announcement after screen readers have processed it
        setTimeout(() => {
            if (announcement.parentNode) {
                announcement.parentNode.removeChild(announcement);
            }
        }, 1000);
    },

    getCurrentPageName() {
        const path = window.location.pathname;
        const filename = path.split('/').pop();
        
        const pageNames = {
            'index.html': 'Home',
            // JSON Tools
            'json-formatter.html': 'JSON Formatter',
            'json-validator.html': 'JSON Validator',
            'json-beautifier.html': 'JSON Beautifier',
            'json-minifier.html': 'JSON Minifier',
            'json-tree-viewer.html': 'JSON Tree Viewer',
            'json-to-xml.html': 'JSON to XML Converter',
            'json-to-csv.html': 'JSON to CSV Converter',
            'json-to-yaml.html': 'JSON to YAML Converter',
            'xml-to-json.html': 'XML to JSON Converter',
            'json-escape.html': 'JSON Escape/Unescape',
            'json-sorter.html': 'JSON Sorter',
            'json-diff.html': 'JSON Diff Checker',
            'json-editor.html': 'JSON Editor',
            'json-analyzer.html': 'JSON Analyzer',
            // Category pages
            'formatters.html': 'JSON Formatters',
            'validators.html': 'JSON Validators',
            'converters.html': 'JSON Converters',
            'utilities.html': 'JSON Utilities',
            // Blog posts
            'json-minifier-vs-beautifier.html': 'When to Use JSON Minifier vs Beautifier',
            'top-json-tools-2025.html': 'Top 5 JSON Tools for Developers in 2025',
            'json-converters-api-development.html': 'How JSON Converters Simplify API Development',
            // Static pages
            'about.html': 'About Us',
            'contact.html': 'Contact Us',
            'privacy.html': 'Privacy Policy',
            'terms.html': 'Terms of Service',
            'disclaimer.html': 'Disclaimer'
        };
        
        // Handle blog index
        if (path.includes('/blog/') && filename === 'index.html') {
            return 'Blog';
        }
        
        // Handle root index
        if (filename === '' || filename === 'index.html') {
            if (path === '/' || path === '/index.html') {
                return 'Home';
            }
        }
        
        return pageNames[filename] || filename.replace('.html', '').replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    },

    initBackToTop() {
        const backToTopBtn = document.getElementById('back-to-top');
        if (backToTopBtn) {
            window.addEventListener('scroll', () => {
                if (window.pageYOffset > 300) {
                    backToTopBtn.classList.add('show');
                } else {
                    backToTopBtn.classList.remove('show');
                }
            });
            
            backToTopBtn.addEventListener('click', () => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        }
    }
};

// ===== SEARCH FUNCTIONALITY =====
FunTools.Search = {
    tools: [
        { name: 'JSON Formatter', url: 'json-formatter.html', description: 'Format and beautify JSON data', category: 'formatters', keywords: ['format', 'beautify', 'pretty print'] },
        { name: 'JSON Validator', url: 'json-validator.html', description: 'Validate JSON syntax and structure', category: 'validators', keywords: ['validate', 'check', 'syntax', 'error'] },
        { name: 'JSON Beautifier', url: 'json-beautifier.html', description: 'Pretty print JSON with custom formatting', category: 'formatters', keywords: ['beautify', 'pretty', 'format', 'indent'] },
        { name: 'JSON Minifier', url: 'json-minifier.html', description: 'Compress JSON by removing whitespace', category: 'formatters', keywords: ['minify', 'compress', 'compact', 'optimize'] },
        { name: 'JSON Tree Viewer', url: 'json-tree-viewer.html', description: 'Visualize JSON structure as a tree', category: 'utilities', keywords: ['tree', 'view', 'visualize', 'structure'] },
        { name: 'JSON to XML', url: 'json-to-xml.html', description: 'Convert JSON data to XML format', category: 'converters', keywords: ['convert', 'xml', 'transform'] },
        { name: 'JSON to CSV', url: 'json-to-csv.html', description: 'Convert JSON data to CSV format', category: 'converters', keywords: ['convert', 'csv', 'spreadsheet', 'excel'] },
        { name: 'JSON to YAML', url: 'json-to-yaml.html', description: 'Convert JSON data to YAML format', category: 'converters', keywords: ['convert', 'yaml', 'yml', 'config'] },
        { name: 'XML to JSON', url: 'xml-to-json.html', description: 'Convert XML data to JSON format', category: 'converters', keywords: ['convert', 'xml', 'parse'] },
        { name: 'JSON Escape/Unescape', url: 'json-escape.html', description: 'Escape or unescape JSON strings', category: 'utilities', keywords: ['escape', 'unescape', 'encode', 'decode'] },
        { name: 'JSON Sorter', url: 'json-sorter.html', description: 'Sort JSON keys alphabetically', category: 'formatters', keywords: ['sort', 'order', 'alphabetical', 'organize'] },
        { name: 'JSON Diff Checker', url: 'json-diff.html', description: 'Compare two JSON objects', category: 'validators', keywords: ['diff', 'compare', 'difference', 'merge'] },
        { name: 'JSON Editor', url: 'json-editor.html', description: 'Edit JSON with real-time validation', category: 'validators', keywords: ['edit', 'editor', 'modify', 'update'] },
        { name: 'JSON Analyzer', url: 'json-analyzer.html', description: 'Analyze JSON structure and statistics', category: 'utilities', keywords: ['analyze', 'stats', 'statistics', 'structure'] }
    ],

    init() {
        this.bindSearchInputs();
        this.initLandingPageSearch();
    },

    bindSearchInputs() {
        const searchInputs = document.querySelectorAll('#global-search, [placeholder*="Search tools"]');
        searchInputs.forEach(input => {
            const resultsContainer = input.parentElement.querySelector('#search-results, .search-results');
            if (resultsContainer) {
                input.addEventListener('input', (e) => this.handleSearch(e.target.value, resultsContainer));
                input.addEventListener('focus', (e) => {
                    if (e.target.value) this.handleSearch(e.target.value, resultsContainer);
                });
                
                // Close on outside click
                document.addEventListener('click', (e) => {
                    if (!input.contains(e.target) && !resultsContainer.contains(e.target)) {
                        resultsContainer.classList.remove('show');
                        this.clearLandingPageHighlights();
                    }
                });

                // Clear search on escape
                input.addEventListener('keydown', (e) => {
                    if (e.key === 'Escape') {
                        input.value = '';
                        resultsContainer.classList.remove('show');
                        this.clearLandingPageHighlights();
                    }
                });
            }
        });
    },

    initLandingPageSearch() {
        // Enhanced search for landing page with visual highlighting
        const searchInput = document.getElementById('global-search');
        if (searchInput && window.location.pathname.includes('index.html') || window.location.pathname === '/') {
            searchInput.addEventListener('input', (e) => {
                const query = e.target.value.toLowerCase().trim();
                if (query.length > 0) {
                    this.highlightMatchingTools(query);
                } else {
                    this.clearLandingPageHighlights();
                }
            });
        }
    },

    handleSearch(query, resultsContainer) {
        if (!query.trim()) {
            resultsContainer.classList.remove('show');
            this.clearLandingPageHighlights();
            return;
        }

        const results = this.searchTools(query);
        this.displayResults(results, resultsContainer);
    },

    searchTools(query) {
        const lowercaseQuery = query.toLowerCase();
        return this.tools.filter(tool => {
            const nameMatch = tool.name.toLowerCase().includes(lowercaseQuery);
            const descriptionMatch = tool.description.toLowerCase().includes(lowercaseQuery);
            const keywordMatch = tool.keywords.some(keyword => keyword.includes(lowercaseQuery));
            const categoryMatch = tool.category.includes(lowercaseQuery);
            
            return nameMatch || descriptionMatch || keywordMatch || categoryMatch;
        }).slice(0, 8); // Increased to 8 results
    },

    displayResults(results, container) {
        if (results.length === 0) {
            container.innerHTML = '<div class="search-result-item">No tools found</div>';
        } else {
            container.innerHTML = results.map(tool => `
                <div class="search-result-item" onclick="window.location.href='${tool.url}'; FunTools.Analytics.trackToolUsage('${tool.name}', 'search_click');">
                    <div class="search-result-title">${tool.name}</div>
                    <div class="search-result-description">${tool.description}</div>
                    <div class="text-xs text-slate-400 mt-1 capitalize">${tool.category.replace('s', '')}</div>
                </div>
            `).join('');
        }
        container.classList.add('show');
    },

    highlightMatchingTools(query) {
        // Find all tool links on the landing page
        const toolLinks = document.querySelectorAll('a[href*=".html"]');
        const matchingTools = this.searchTools(query);
        const matchingUrls = matchingTools.map(tool => tool.url);

        toolLinks.forEach(link => {
            const href = link.getAttribute('href');
            const isMatch = matchingUrls.some(url => href.includes(url.replace('.html', '')));
            
            if (isMatch) {
                // Highlight matching tools
                link.classList.add('search-highlight', 'active');
                link.style.transform = 'scale(1.05)';
                link.style.boxShadow = '0 20px 25px -5px rgba(59, 130, 246, 0.3), 0 10px 10px -5px rgba(59, 130, 246, 0.2)';
                link.style.borderColor = 'rgb(59 130 246)';
                link.style.zIndex = '10';
            } else {
                // Dim non-matching tools
                link.classList.add('search-highlight', 'dimmed');
                link.style.opacity = '0.4';
            }
        });

        // Scroll to first match if exists
        const firstMatch = document.querySelector('.search-highlight.active');
        if (firstMatch) {
            firstMatch.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    },

    clearLandingPageHighlights() {
        const highlightedElements = document.querySelectorAll('.search-highlight');
        highlightedElements.forEach(element => {
            element.classList.remove('search-highlight', 'active', 'dimmed');
            element.style.transform = '';
            element.style.boxShadow = '';
            element.style.borderColor = '';
            element.style.opacity = '';
            element.style.zIndex = '';
        });
    },

    // Advanced search with filters
    searchWithFilters(query, category = null, sortBy = 'relevance') {
        let results = this.searchTools(query);
        
        if (category) {
            results = results.filter(tool => tool.category === category);
        }
        
        if (sortBy === 'alphabetical') {
            results.sort((a, b) => a.name.localeCompare(b.name));
        } else if (sortBy === 'category') {
            results.sort((a, b) => a.category.localeCompare(b.category));
        }
        
        return results;
    },

    // Get related tools with strategic recommendations
    getRelatedTools(currentTool, limit = 3) {
        const current = this.tools.find(tool => tool.url === currentTool);
        if (!current) return [];
        
        // Strategic tool relationships
        const toolRelationships = {
            'json-formatter.html': ['json-validator.html', 'json-beautifier.html', 'json-minifier.html'],
            'json-validator.html': ['json-formatter.html', 'json-editor.html', 'json-beautifier.html'],
            'json-beautifier.html': ['json-formatter.html', 'json-validator.html', 'json-minifier.html'],
            'json-minifier.html': ['json-formatter.html', 'json-beautifier.html', 'json-sorter.html'],
            'json-tree-viewer.html': ['json-validator.html', 'json-editor.html', 'json-analyzer.html'],
            'json-editor.html': ['json-validator.html', 'json-tree-viewer.html', 'json-formatter.html'],
            'json-diff.html': ['json-validator.html', 'json-editor.html', 'json-tree-viewer.html'],
            'json-sorter.html': ['json-formatter.html', 'json-beautifier.html', 'json-minifier.html'],
            'json-analyzer.html': ['json-tree-viewer.html', 'json-validator.html', 'json-editor.html'],
            'json-to-xml.html': ['xml-to-json.html', 'json-to-csv.html', 'json-to-yaml.html'],
            'json-to-csv.html': ['json-to-xml.html', 'json-to-yaml.html', 'json-analyzer.html'],
            'json-to-yaml.html': ['json-to-xml.html', 'json-to-csv.html', 'xml-to-json.html'],
            'xml-to-json.html': ['json-to-xml.html', 'json-validator.html', 'json-formatter.html'],
            'json-escape.html': ['json-validator.html', 'json-editor.html', 'json-formatter.html']
        };
        
        // Get strategic recommendations first
        const strategicTools = toolRelationships[currentTool] || [];
        const relatedTools = [];
        
        // Add strategic tools
        strategicTools.forEach(toolUrl => {
            const tool = this.tools.find(t => t.url === toolUrl);
            if (tool && relatedTools.length < limit) {
                relatedTools.push(tool);
            }
        });
        
        // Fill remaining slots with same category tools
        if (relatedTools.length < limit) {
            const categoryTools = this.tools
                .filter(tool => tool.url !== currentTool && 
                              tool.category === current.category &&
                              !relatedTools.some(rt => rt.url === tool.url))
                .slice(0, limit - relatedTools.length);
            
            relatedTools.push(...categoryTools);
        }
        
        return relatedTools.slice(0, limit);
    },

    // Get tools by category
    getToolsByCategory(category) {
        return this.tools.filter(tool => tool.category === category);
    },

    // Generate enhanced related tools HTML
    generateRelatedToolsHTML(currentTool) {
        const relatedTools = this.getRelatedTools(currentTool, 3);
        if (relatedTools.length === 0) return '';

        const toolIcons = {
            'json-formatter.html': { icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z', color: 'from-emerald-500 to-teal-600' },
            'json-validator.html': { icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z', color: 'from-green-500 to-emerald-600' },
            'json-beautifier.html': { icon: 'M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zM21 5a2 2 0 00-2-2h-4a2 2 0 00-2 2v12a4 4 0 004 4h4a2 2 0 002-2V5z', color: 'from-purple-500 to-pink-600' },
            'json-minifier.html': { icon: 'M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16', color: 'from-orange-500 to-red-600' },
            'json-tree-viewer.html': { icon: 'M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z', color: 'from-purple-500 to-pink-600' },
            'json-editor.html': { icon: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z', color: 'from-blue-500 to-indigo-600' },
            'json-diff.html': { icon: 'M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z', color: 'from-amber-500 to-orange-600' },
            'json-sorter.html': { icon: 'M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4', color: 'from-teal-500 to-cyan-600' },
            'json-analyzer.html': { icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z', color: 'from-teal-500 to-cyan-600' },
            'json-to-xml.html': { icon: 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4', color: 'from-red-500 to-pink-600' },
            'json-to-csv.html': { icon: 'M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2h2a2 2 0 002-2z', color: 'from-green-500 to-emerald-600' },
            'json-to-yaml.html': { icon: 'M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z', color: 'from-blue-500 to-indigo-600' },
            'xml-to-json.html': { icon: 'M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4', color: 'from-orange-500 to-red-600' },
            'json-escape.html': { icon: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z', color: 'from-purple-500 to-pink-600' }
        };

        return relatedTools.map(tool => {
            const iconData = toolIcons[tool.url] || { icon: 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4', color: 'from-blue-500 to-indigo-600' };
            const colorClass = tool.category === 'formatters' ? 'emerald' : 
                              tool.category === 'validators' ? 'green' :
                              tool.category === 'converters' ? 'indigo' : 'amber';
            
            return `
                <a href="${tool.url}" class="group p-4 bg-slate-50 dark:bg-slate-800 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                    <div class="flex items-center space-x-3 mb-2">
                        <div class="w-8 h-8 bg-gradient-to-br ${iconData.color} rounded-lg flex items-center justify-center">
                            <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="${iconData.icon}"></path>
                            </svg>
                        </div>
                        <h4 class="font-medium text-slate-900 dark:text-white group-hover:text-${colorClass}-600 dark:group-hover:text-${colorClass}-400">${tool.name}</h4>
                    </div>
                    <p class="text-sm text-slate-600 dark:text-slate-400">${tool.description}</p>
                </a>
            `;
        }).join('');
    },

    // Search suggestions
    getSuggestions(query, limit = 5) {
        if (!query.trim()) return [];
        
        const lowercaseQuery = query.toLowerCase();
        const suggestions = new Set();
        
        this.tools.forEach(tool => {
            // Add tool names that start with query
            if (tool.name.toLowerCase().startsWith(lowercaseQuery)) {
                suggestions.add(tool.name);
            }
            
            // Add keywords that start with query
            tool.keywords.forEach(keyword => {
                if (keyword.startsWith(lowercaseQuery)) {
                    suggestions.add(keyword);
                }
            });
        });
        
        return Array.from(suggestions).slice(0, limit);
    }
};

// ===== SEO UTILITIES =====
FunTools.SEO = {
    // Add missing meta tags for better SEO
    addStandardMetaTags() {
        const metaTags = [
            { name: 'language', content: 'en' },
            { name: 'revisit-after', content: '7 days' },
            { name: 'rating', content: 'general' },
            { name: 'distribution', content: 'global' },
            { name: 'theme-color', content: '#3b82f6' },
            { name: 'geo.region', content: 'US' },
            { name: 'geo.placename', content: 'United States' },
            { name: 'format-detection', content: 'telephone=no' },
            { name: 'mobile-web-app-capable', content: 'yes' },
            { name: 'apple-mobile-web-app-capable', content: 'yes' },
            { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
            { name: 'msapplication-TileColor', content: '#3b82f6' }
        ];
        
        metaTags.forEach(tag => {
            if (!document.querySelector(`meta[name="${tag.name}"]`)) {
                const meta = document.createElement('meta');
                meta.name = tag.name;
                meta.content = tag.content;
                document.head.appendChild(meta);
            }
        });
    },

    // Add structured data for current page
    addPageStructuredData() {
        const path = window.location.pathname;
        const filename = path.split('/').pop();
        
        // Skip if structured data already exists
        if (document.querySelector('script[type="application/ld+json"]:not([data-breadcrumb])')) {
            return;
        }
        
        let schema = null;
        
        if (filename.includes('json-') || filename === 'xml-to-json.html') {
            // Tool page schema
            schema = this.getToolSchema();
        } else if (path.includes('/blog/') && filename !== 'index.html') {
            // Blog post schema
            schema = this.getBlogPostSchema();
        } else if (path.includes('/pages/')) {
            // Static page schema
            schema = this.getStaticPageSchema();
        }
        
        if (schema) {
            const script = document.createElement('script');
            script.type = 'application/ld+json';
            script.textContent = JSON.stringify(schema, null, 2);
            document.head.appendChild(script);
        }
    },

    getToolSchema() {
        const currentPage = FunTools.Navigation.getCurrentPageName();
        const path = window.location.pathname;
        
        return {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": currentPage,
            "description": document.querySelector('meta[name="description"]')?.content || '',
            "url": `https://funtools.tech${path}`,
            "applicationCategory": "DeveloperApplication",
            "operatingSystem": "Any",
            "offers": {
                "@type": "Offer",
                "price": "0",
                "priceCurrency": "USD"
            },
            "creator": {
                "@type": "Organization",
                "name": "FunTools"
            }
        };
    },

    getBlogPostSchema() {
        const title = document.querySelector('title')?.textContent || '';
        const description = document.querySelector('meta[name="description"]')?.content || '';
        const path = window.location.pathname;
        
        return {
            "@context": "https://schema.org",
            "@type": "Article",
            "headline": title,
            "description": description,
            "author": {
                "@type": "Organization",
                "name": "FunTools Team"
            },
            "publisher": {
                "@type": "Organization",
                "name": "FunTools",
                "logo": {
                    "@type": "ImageObject",
                    "url": "https://funtools.tech/assets/images/logo.png"
                }
            },
            "datePublished": "2025-01-08T00:00:00Z",
            "dateModified": "2025-01-08T00:00:00Z",
            "mainEntityOfPage": {
                "@type": "WebPage",
                "@id": `https://funtools.tech${path}`
            }
        };
    },

    getStaticPageSchema() {
        const title = document.querySelector('title')?.textContent || '';
        const description = document.querySelector('meta[name="description"]')?.content || '';
        const path = window.location.pathname;
        
        return {
            "@context": "https://schema.org",
            "@type": "WebPage",
            "name": title,
            "description": description,
            "url": `https://funtools.tech${path}`,
            "isPartOf": {
                "@type": "WebSite",
                "name": "FunTools",
                "url": "https://funtools.tech"
            }
        };
    },

    // Initialize all SEO enhancements
    init() {
        this.addStandardMetaTags();
        this.addPageStructuredData();
    }
};

// ===== UTILITY FUNCTIONS =====
FunTools.Utils = {
    // Copy text to clipboard
    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            this.showNotification('Copied to clipboard!', 'success');
            return true;
        } catch (err) {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            try {
                document.execCommand('copy');
                this.showNotification('Copied to clipboard!', 'success');
                return true;
            } catch (fallbackErr) {
                this.showNotification('Failed to copy to clipboard', 'error');
                return false;
            } finally {
                document.body.removeChild(textArea);
            }
        }
    },

    // Show notification
    showNotification(message, type = 'info', duration = 3000) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type} show`;
        notification.innerHTML = `
            <div class="p-4">
                <div class="flex items-center">
                    <div class="flex-shrink-0">
                        ${this.getNotificationIcon(type)}
                    </div>
                    <div class="ml-3">
                        <p class="text-sm font-medium">${message}</p>
                    </div>
                    <div class="ml-auto pl-3">
                        <button class="inline-flex text-gray-400 hover:text-gray-600 focus:outline-none" onclick="this.parentElement.parentElement.parentElement.remove()">
                            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, duration);
    },

    getNotificationIcon(type) {
        const icons = {
            success: '<svg class="w-5 h-5 text-green-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path></svg>',
            error: '<svg class="w-5 h-5 text-red-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path></svg>',
            warning: '<svg class="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path></svg>',
            info: '<svg class="w-5 h-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"></path></svg>'
        };
        return icons[type] || icons.info;
    },

    // Format file size
    formatFileSize(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    },

    // Debounce function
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
    },

    // Throttle function
    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    // Download text as file
    downloadAsFile(content, filename, contentType = 'application/json') {
        const blob = new Blob([content], { type: contentType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    },

    // Load file content
    loadFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(e);
            reader.readAsText(file);
        });
    },

    // Validate JSON
    isValidJSON(str) {
        try {
            JSON.parse(str);
            return true;
        } catch (e) {
            return false;
        }
    },

    // Get JSON parse error details
    getJSONError(str) {
        try {
            JSON.parse(str);
            return null;
        } catch (e) {
            const match = e.message.match(/position (\d+)/);
            const position = match ? parseInt(match[1]) : 0;
            const lines = str.substring(0, position).split('\n');
            const line = lines.length;
            const column = lines[lines.length - 1].length + 1;
            
            return {
                message: e.message,
                line: line,
                column: column,
                position: position
            };
        }
    }
};

// ===== ANALYTICS HELPERS =====
FunTools.Analytics = {
    // Track tool usage (privacy-first, no personal data)
    trackToolUsage(toolName, action) {
        // Only track if analytics is enabled and user has consented
        if (this.isAnalyticsEnabled()) {
            // Local analytics tracking - no external services
            const event = {
                tool: toolName,
                action: action,
                timestamp: Date.now(),
                userAgent: navigator.userAgent.substring(0, 50) // Truncated for privacy
            };
            
            // Store locally for privacy-first analytics
            this.storeLocalEvent(event);
        }
    },

    isAnalyticsEnabled() {
        return localStorage.getItem('funtools-analytics-consent') === 'true';
    },

    storeLocalEvent(event) {
        const events = JSON.parse(localStorage.getItem('funtools-analytics-events') || '[]');
        events.push(event);
        
        // Keep only last 100 events for privacy
        if (events.length > 100) {
            events.splice(0, events.length - 100);
        }
        
        localStorage.setItem('funtools-analytics-events', JSON.stringify(events));
    }
};

// ===== ACCESSIBILITY HELPERS =====
FunTools.A11y = {
    init() {
        this.initKeyboardNavigation();
        this.initFocusManagement();
        this.initScreenReaderSupport();
    },

    initKeyboardNavigation() {
        // Add keyboard support for custom elements
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                // Close any open dropdowns or modals
                document.querySelectorAll('.dropdown.show').forEach(dropdown => {
                    dropdown.classList.remove('show');
                });
            }
        });
    },

    initFocusManagement() {
        // Ensure focus is visible for keyboard users
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                document.body.classList.add('keyboard-navigation');
            }
        });
        
        document.addEventListener('mousedown', () => {
            document.body.classList.remove('keyboard-navigation');
        });
    },

    initScreenReaderSupport() {
        // Add live region for dynamic content updates
        if (!document.getElementById('sr-live-region')) {
            const liveRegion = document.createElement('div');
            liveRegion.id = 'sr-live-region';
            liveRegion.setAttribute('aria-live', 'polite');
            liveRegion.setAttribute('aria-atomic', 'true');
            liveRegion.className = 'sr-only';
            document.body.appendChild(liveRegion);
        }
    },

    announceToScreenReader(message) {
        const liveRegion = document.getElementById('sr-live-region');
        if (liveRegion) {
            liveRegion.textContent = message;
            setTimeout(() => {
                liveRegion.textContent = '';
            }, 1000);
        }
    }
};

// ===== COMPONENT LOADING =====
FunTools.Components = {
    async loadComponent(elementId, componentPath) {
        try {
            const response = await fetch(componentPath);
            if (!response.ok) {
                throw new Error(`Failed to load component: ${response.status}`);
            }
            const html = await response.text();
            const element = document.getElementById(elementId);
            if (element) {
                element.innerHTML = html;
            }
        } catch (error) {
            console.error('Error loading component:', error);
        }
    },

    async loadAllComponents() {
        const headerPlaceholder = document.getElementById('header-placeholder');
        const footerPlaceholder = document.getElementById('footer-placeholder');
        
        const promises = [];
        
        // Determine the correct path based on current location
        const currentPath = window.location.pathname;
        const pathDepth = currentPath.split('/').length - 2; // Subtract 2 for empty string and filename
        const pathPrefix = pathDepth > 0 ? '../'.repeat(pathDepth) : '';
        
        if (headerPlaceholder) {
            promises.push(this.loadComponent('header-placeholder', `${pathPrefix}components/header.html`));
        }
        
        if (footerPlaceholder) {
            promises.push(this.loadComponent('footer-placeholder', `${pathPrefix}components/footer.html`));
        }
        
        await Promise.all(promises);
        
        // Re-initialize navigation after components are loaded
        FunTools.Navigation.init();
        FunTools.Search.init();
    },

    // Alias for backward compatibility
    loadComponents() {
        return this.loadAllComponents();
    }
};

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', async () => {
    // Load components first
    await FunTools.Components.loadAllComponents();
    
    // Initialize all modules
    FunTools.Theme.init();
    FunTools.Navigation.init();
    FunTools.Search.init();
    FunTools.SEO.init();
    FunTools.A11y.init();
    
    // Add loading state management
    document.body.classList.add('loaded');
    
    // Initialize FAQ toggles if present
    const faqQuestions = document.querySelectorAll('.faq-question');
    faqQuestions.forEach(question => {
        question.addEventListener('click', () => {
            const answer = question.nextElementSibling;
            const isOpen = answer.classList.contains('show');
            
            // Close all other FAQ items
            document.querySelectorAll('.faq-answer.show').forEach(item => {
                if (item !== answer) {
                    item.classList.remove('show');
                }
            });
            
            // Toggle current item
            answer.classList.toggle('show', !isOpen);
        });
    });
});

// Export for use in other scripts
window.FunTools = FunTools;

// ===== ACCESSIBILITY ENHANCEMENTS =====
FunTools.Accessibility = {
    init() {
        this.enhanceBackToTop();
        this.enhanceFormLabels();
        this.enhanceButtonLabels();
        this.setupKeyboardShortcuts();
    },

    enhanceBackToTop() {
        const backToTopBtn = document.getElementById('back-to-top');
        if (backToTopBtn) {
            // Enhanced scroll handling with accessibility
            window.addEventListener('scroll', () => {
                if (window.pageYOffset > 300) {
                    backToTopBtn.classList.remove('opacity-0', 'invisible');
                    backToTopBtn.classList.add('opacity-100', 'visible');
                    backToTopBtn.setAttribute('tabindex', '0');
                } else {
                    backToTopBtn.classList.add('opacity-0', 'invisible');
                    backToTopBtn.classList.remove('opacity-100', 'visible');
                    backToTopBtn.setAttribute('tabindex', '-1');
                }
            });

            // Enhanced click handler with accessibility
            backToTopBtn.addEventListener('click', () => {
                const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
                window.scrollTo({ top: 0, behavior });
                
                // Announce to screen readers
                if (window.FunTools && window.FunTools.accessibility) {
                    window.FunTools.accessibility.announce('Scrolled to top of page');
                }
                
                // Focus main content after scrolling
                setTimeout(() => {
                    const mainContent = document.querySelector('main');
                    if (mainContent) {
                        mainContent.focus();
                        mainContent.scrollIntoView();
                    }
                }, behavior === 'smooth' ? 500 : 100);
            });
            
            // Handle keyboard activation
            backToTopBtn.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    backToTopBtn.click();
                }
            });
        }
    },

    enhanceFormLabels() {
        // Ensure all form inputs have proper labels
        const inputs = document.querySelectorAll('input, textarea, select');
        inputs.forEach(input => {
            if (!input.getAttribute('aria-label') && !input.getAttribute('aria-labelledby')) {
                const label = document.querySelector(`label[for="${input.id}"]`);
                if (!label && input.placeholder) {
                    input.setAttribute('aria-label', input.placeholder);
                }
            }
        });
    },

    enhanceButtonLabels() {
        // Ensure all buttons have proper labels
        const buttons = document.querySelectorAll('button:not([aria-label])');
        buttons.forEach(button => {
            const text = button.textContent.trim();
            if (!text) {
                const icon = button.querySelector('svg');
                if (icon) {
                    button.setAttribute('aria-label', this.getButtonLabelFromContext(button));
                }
            }
        });
    },

    getButtonLabelFromContext(button) {
        const classes = button.className;
        const id = button.id;
        
        if (id === 'theme-toggle') return 'Toggle dark mode';
        if (id === 'mobile-menu-toggle') return 'Toggle mobile menu';
        if (id === 'back-to-top') return 'Back to top';
        if (classes.includes('search')) return 'Search';
        if (classes.includes('close')) return 'Close';
        if (classes.includes('copy')) return 'Copy to clipboard';
        if (classes.includes('download')) return 'Download';
        if (classes.includes('upload')) return 'Upload file';
        if (classes.includes('clear')) return 'Clear content';
        if (classes.includes('validate')) return 'Validate JSON';
        if (classes.includes('format')) return 'Format JSON';
        if (classes.includes('minify')) return 'Minify JSON';
        if (classes.includes('beautify')) return 'Beautify JSON';
        
        return 'Button';
    },

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Global keyboard shortcuts
            if (e.altKey) {
                switch (e.key) {
                    case '1':
                        e.preventDefault();
                        this.focusMainContent();
                        break;
                    case '2':
                        e.preventDefault();
                        this.focusNavigation();
                        break;
                    case '3':
                        e.preventDefault();
                        this.focusSearch();
                        break;
                }
            }
            
            // Ctrl/Cmd shortcuts
            if (e.ctrlKey || e.metaKey) {
                switch (e.key) {
                    case 'k':
                        e.preventDefault();
                        this.focusSearch();
                        break;
                    case 'Enter':
                        // Trigger main action button
                        const mainButton = document.querySelector('.btn-primary');
                        if (mainButton && !mainButton.disabled) {
                            e.preventDefault();
                            mainButton.click();
                        }
                        break;
                }
            }
        });
    },

    focusMainContent() {
        const main = document.querySelector('main');
        if (main) {
            main.focus();
            main.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    },

    focusNavigation() {
        const nav = document.querySelector('nav[role="navigation"]');
        if (nav) {
            const firstLink = nav.querySelector('a, button');
            if (firstLink) {
                firstLink.focus();
            }
        }
    },

    focusSearch() {
        const searchInput = document.getElementById('global-search') || 
                          document.getElementById('mobile-search');
        if (searchInput) {
            searchInput.focus();
            searchInput.select();
        }
    }
};

// Initialize all modules when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    FunTools.Theme.init();
    FunTools.Navigation.init();
    FunTools.Search.init();
    FunTools.SEO.addStandardMetaTags();
    FunTools.SEO.addPageStructuredData();
    FunTools.Accessibility.init();
    
    // Load accessibility manager if available
    if (typeof AccessibilityManager !== 'undefined') {
        FunTools.accessibility = new AccessibilityManager();
    }
});