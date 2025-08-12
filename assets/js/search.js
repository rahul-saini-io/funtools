// Enhanced Search Functionality for FunTools
class SearchManager {
    constructor() {
        this.searchInput = document.getElementById('global-search');
        this.mobileSearchInput = document.getElementById('mobile-search');
        this.searchResults = document.getElementById('search-results');
        this.tools = this.initializeTools();
        this.recentSearches = this.loadRecentSearches();
        this.searchHistory = [];
        this.currentQuery = '';
        this.debounceTimer = null;
        
        this.init();
    }
    
    initializeTools() {
        return [
            {
                name: 'JSON Formatter',
                description: 'Format and beautify JSON with proper indentation',
                url: 'json-formatter.html',
                category: 'Formatters',
                keywords: ['format', 'beautify', 'pretty', 'indent']
            },
            {
                name: 'JSON Validator',
                description: 'Validate JSON syntax and check for errors',
                url: 'json-validator.html',
                category: 'Validators',
                keywords: ['validate', 'check', 'syntax', 'error', 'lint']
            },
            {
                name: 'JSON Beautifier',
                description: 'Make JSON readable with proper formatting',
                url: 'json-beautifier.html',
                category: 'Formatters',
                keywords: ['beautify', 'readable', 'format', 'pretty']
            },
            {
                name: 'JSON Minifier',
                description: 'Compress JSON by removing whitespace',
                url: 'json-minifier.html',
                category: 'Formatters',
                keywords: ['minify', 'compress', 'compact', 'reduce']
            },
            {
                name: 'JSON to XML',
                description: 'Convert JSON data to XML format',
                url: 'json-to-xml.html',
                category: 'Converters',
                keywords: ['convert', 'xml', 'transform']
            },
            {
                name: 'JSON to CSV',
                description: 'Convert JSON data to CSV format',
                url: 'json-to-csv.html',
                category: 'Converters',
                keywords: ['convert', 'csv', 'spreadsheet', 'excel']
            },
            {
                name: 'JSON to YAML',
                description: 'Convert JSON data to YAML format',
                url: 'json-to-yaml.html',
                category: 'Converters',
                keywords: ['convert', 'yaml', 'yml']
            },
            {
                name: 'XML to JSON',
                description: 'Convert XML data to JSON format',
                url: 'xml-to-json.html',
                category: 'Converters',
                keywords: ['convert', 'xml', 'transform']
            },
            {
                name: 'JSON Editor',
                description: 'Edit JSON with real-time validation',
                url: 'json-editor.html',
                category: 'Validators',
                keywords: ['edit', 'modify', 'change', 'update']
            },
            {
                name: 'JSON Tree Viewer',
                description: 'Visualize JSON structure in tree format',
                url: 'json-tree-viewer.html',
                category: 'Validators',
                keywords: ['tree', 'visualize', 'structure', 'hierarchy']
            },
            {
                name: 'JSON Diff Checker',
                description: 'Compare two JSON objects and find differences',
                url: 'json-diff.html',
                category: 'Validators',
                keywords: ['diff', 'compare', 'difference', 'merge']
            },
            {
                name: 'JSON Escape/Unescape',
                description: 'Escape or unescape JSON strings',
                url: 'json-escape.html',
                category: 'Utilities',
                keywords: ['escape', 'unescape', 'encode', 'decode']
            },
            {
                name: 'JSON Sorter',
                description: 'Sort JSON object keys alphabetically',
                url: 'json-sorter.html',
                category: 'Formatters',
                keywords: ['sort', 'order', 'alphabetical', 'organize']
            },
            {
                name: 'JSON Analyzer',
                description: 'Analyze JSON structure and statistics',
                url: 'json-analyzer.html',
                category: 'Utilities',
                keywords: ['analyze', 'statistics', 'info', 'structure']
            }
        ];
    }
    
    init() {
        if (this.searchInput) {
            this.searchInput.addEventListener('input', (e) => this.handleSearch(e));
            this.searchInput.addEventListener('focus', () => {
                if (this.searchInput.value.trim() === '') {
                    this.displayRecentSearches();
                }
                this.showSearchResults();
            });
            this.searchInput.addEventListener('blur', () => this.hideSearchResults());
        }
        
        if (this.mobileSearchInput) {
            this.mobileSearchInput.addEventListener('input', (e) => this.handleSearch(e));
        }
        
        // Close search results when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.nav-search')) {
                this.hideSearchResults();
            }
        });
        
        // Keyboard navigation
        if (this.searchInput) {
            this.searchInput.addEventListener('keydown', (e) => this.handleKeydown(e));
        }
    }
    
    handleSearch(e) {
        const query = e.target.value.trim();
        this.currentQuery = query;
        
        // Clear previous debounce timer
        if (this.debounceTimer) {
            clearTimeout(this.debounceTimer);
        }
        
        // Debounce search for better performance
        this.debounceTimer = setTimeout(() => {
            if (query.length === 0) {
                this.displayRecentSearches();
                this.showSearchResults();
                return;
            }
            
            if (query.length < 2) {
                this.hideSearchResults();
                return;
            }
            
            const results = this.searchTools(query.toLowerCase());
            this.displayResults(results, query);
            this.showSearchResults();
        }, 150);
    }
    
    searchTools(query) {
        const results = this.tools.map(tool => {
            const searchText = `${tool.name} ${tool.description} ${tool.category} ${tool.keywords.join(' ')}`.toLowerCase();
            let score = 0;
            
            // Exact name match gets highest score
            if (tool.name.toLowerCase() === query) {
                score += 100;
            }
            // Name starts with query
            else if (tool.name.toLowerCase().startsWith(query)) {
                score += 80;
            }
            // Name contains query
            else if (tool.name.toLowerCase().includes(query)) {
                score += 60;
            }
            
            // Category match
            if (tool.category.toLowerCase().includes(query)) {
                score += 40;
            }
            
            // Keywords match
            tool.keywords.forEach(keyword => {
                if (keyword.toLowerCase().includes(query)) {
                    score += 30;
                }
            });
            
            // Description match
            if (tool.description.toLowerCase().includes(query)) {
                score += 20;
            }
            
            return { ...tool, score };
        })
        .filter(tool => tool.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 8); // Limit to 8 results
        
        return results;
    }
    
    displayResults(results, query = '') {
        if (!this.searchResults) return;
        
        if (results.length === 0 && query) {
            this.searchResults.innerHTML = `
                <div class="p-4 text-center text-gray-500">
                    <svg class="w-8 h-8 mx-auto mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                    </svg>
                    <p class="text-sm">No tools found for "${query}"</p>
                    <p class="text-xs text-gray-400 mt-1">Try searching for "formatter", "validator", or "converter"</p>
                </div>
            `;
            return;
        }
        
        const resultsHTML = results.map((tool, index) => {
            const highlightedName = this.highlightMatch(tool.name, query);
            const highlightedDescription = this.highlightMatch(tool.description, query);
            
            return `
                <a href="${tool.url}" 
                   class="search-result-item block p-3 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0 focus:outline-none focus:bg-primary-50"
                   data-index="${index}"
                   data-tool="${tool.name}">
                    <div class="flex items-center">
                        <div class="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center mr-3 flex-shrink-0">
                            ${this.getToolIcon(tool.category)}
                        </div>
                        <div class="flex-1 min-w-0">
                            <div class="font-medium text-gray-900 truncate">${highlightedName}</div>
                            <div class="text-sm text-gray-600 truncate">${highlightedDescription}</div>
                            <div class="flex items-center justify-between mt-1">
                                <div class="text-xs text-primary-600">${tool.category}</div>
                                ${tool.score > 80 ? '<div class="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full">Best match</div>' : ''}
                            </div>
                        </div>
                        <div class="ml-2 flex-shrink-0">
                            <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                            </svg>
                        </div>
                    </div>
                </a>
            `;
        }).join('');
        
        this.searchResults.innerHTML = resultsHTML;
        
        // Add click handlers for analytics
        this.searchResults.querySelectorAll('.search-result-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const toolName = e.currentTarget.dataset.tool;
                this.saveRecentSearch(query, toolName);
                this.trackSearchClick(query, toolName);
            });
        });
    }
    
    showSearchResults() {
        if (this.searchResults) {
            this.searchResults.classList.add('show');
            this.searchResults.style.opacity = '1';
            this.searchResults.style.visibility = 'visible';
        }
    }
    
    hideSearchResults() {
        if (this.searchResults) {
            setTimeout(() => {
                this.searchResults.classList.remove('show');
                this.searchResults.style.opacity = '0';
                this.searchResults.style.visibility = 'hidden';
            }, 150);
        }
    }
    
    handleKeydown(e) {
        if (!this.searchResults || !this.searchResults.classList.contains('show')) return;
        
        const items = this.searchResults.querySelectorAll('.search-result-item');
        const currentActive = this.searchResults.querySelector('.search-result-item.active');
        let currentIndex = currentActive ? parseInt(currentActive.dataset.index) : -1;
        
        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                currentIndex = Math.min(currentIndex + 1, items.length - 1);
                this.setActiveResult(items, currentIndex);
                break;
                
            case 'ArrowUp':
                e.preventDefault();
                currentIndex = Math.max(currentIndex - 1, 0);
                this.setActiveResult(items, currentIndex);
                break;
                
            case 'Enter':
                e.preventDefault();
                if (currentActive) {
                    window.location.href = currentActive.href;
                }
                break;
                
            case 'Escape':
                this.hideSearchResults();
                this.searchInput.blur();
                break;
        }
    }
    
    setActiveResult(items, index) {
        items.forEach(item => item.classList.remove('active'));
        if (items[index]) {
            items[index].classList.add('active', 'bg-primary-50');
            items[index].scrollIntoView({ block: 'nearest' });
        }
    }
    
    highlightMatch(text, query) {
        if (!query || query.length < 2) return text;
        
        const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
        return text.replace(regex, '<mark class="bg-yellow-200 text-gray-900 px-0.5 rounded">$1</mark>');
    }
    
    getToolIcon(category) {
        const icons = {
            'Formatters': `<svg class="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h7"></path>
            </svg>`,
            'Validators': `<svg class="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>`,
            'Converters': `<svg class="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path>
            </svg>`,
            'Utilities': `<svg class="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
            </svg>`
        };
        return icons[category] || icons['Utilities'];
    }
    
    displayRecentSearches() {
        if (!this.searchResults || this.recentSearches.length === 0) return;
        
        const recentHTML = `
            <div class="p-3 border-b border-gray-100">
                <div class="flex items-center justify-between mb-2">
                    <h3 class="text-sm font-medium text-gray-900">Recent Searches</h3>
                    <button class="text-xs text-gray-500 hover:text-gray-700" onclick="searchManager.clearRecentSearches()">Clear</button>
                </div>
                <div class="space-y-1">
                    ${this.recentSearches.slice(0, 5).map(search => `
                        <button class="w-full text-left px-2 py-1 text-sm text-gray-600 hover:bg-gray-50 rounded flex items-center justify-between group"
                                onclick="searchManager.selectRecentSearch('${search.query}')">
                            <span class="flex items-center">
                                <svg class="w-3 h-3 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                </svg>
                                ${search.query}
                            </span>
                            <span class="text-xs text-gray-400 opacity-0 group-hover:opacity-100">${search.tool}</span>
                        </button>
                    `).join('')}
                </div>
            </div>
            <div class="p-3">
                <h3 class="text-sm font-medium text-gray-900 mb-2">Popular Tools</h3>
                <div class="grid grid-cols-2 gap-2">
                    ${this.getPopularTools().map(tool => `
                        <a href="${tool.url}" class="text-sm text-gray-600 hover:text-primary-600 hover:bg-gray-50 px-2 py-1 rounded transition-colors">
                            ${tool.name}
                        </a>
                    `).join('')}
                </div>
            </div>
        `;
        
        this.searchResults.innerHTML = recentHTML;
    }
    
    getPopularTools() {
        return [
            { name: 'JSON Formatter', url: 'json-formatter.html' },
            { name: 'JSON Validator', url: 'json-validator.html' },
            { name: 'JSON to XML', url: 'json-to-xml.html' },
            { name: 'JSON Minifier', url: 'json-minifier.html' }
        ];
    }
    
    loadRecentSearches() {
        try {
            return JSON.parse(localStorage.getItem('funtools_recent_searches') || '[]');
        } catch {
            return [];
        }
    }
    
    saveRecentSearch(query, tool) {
        if (!query || query.length < 2) return;
        
        const search = { query, tool, timestamp: Date.now() };
        this.recentSearches = this.recentSearches.filter(s => s.query !== query);
        this.recentSearches.unshift(search);
        this.recentSearches = this.recentSearches.slice(0, 10);
        
        try {
            localStorage.setItem('funtools_recent_searches', JSON.stringify(this.recentSearches));
        } catch {
            // Ignore localStorage errors
        }
    }
    
    clearRecentSearches() {
        this.recentSearches = [];
        try {
            localStorage.removeItem('funtools_recent_searches');
        } catch {
            // Ignore localStorage errors
        }
        this.displayRecentSearches();
    }
    
    selectRecentSearch(query) {
        if (this.searchInput) {
            this.searchInput.value = query;
            this.handleSearch({ target: { value: query } });
            this.searchInput.focus();
        }
    }
    
    trackSearchClick(query, tool) {
        // Analytics tracking for search clicks
        if (typeof gtag !== 'undefined') {
            gtag('event', 'search_click', {
                search_term: query,
                tool_name: tool,
                event_category: 'Search'
            });
        }
    }
}

// Initialize search when DOM is loaded
let searchManager;
document.addEventListener('DOMContentLoaded', () => {
    searchManager = new SearchManager();
});