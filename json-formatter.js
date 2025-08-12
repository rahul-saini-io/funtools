// Enhanced JSON Formatter App - 2025 Edition
class JSONFormatter {
    constructor() {
        this.jsonInput = document.getElementById('json-input');
        this.jsonOutput = document.getElementById('json-output');
        this.statusIndicator = document.getElementById('status-indicator');
        this.statusText = document.getElementById('status-text');
        this.sizeCount = document.getElementById('size-count');
        this.jsonTree = document.getElementById('json-tree');
        this.inputSearch = document.getElementById('input-search');
        this.outputSearch = document.getElementById('output-search');
        
        this.autoFormatEnabled = false;
        this.debounceTimer = null;
        this.currentJSON = null;
        this.isFullscreen = false;
        this.searchResults = { input: [], output: [] };
        this.currentSearchIndex = { input: -1, output: -1 };
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupThemeToggle();
        this.loadSettings();
        this.updateStats();
    }

    setupEventListeners() {
        // Input handling
        this.jsonInput.addEventListener('input', () => this.handleInput());
        this.jsonInput.addEventListener('paste', () => {
            setTimeout(() => this.handleInput(), 100);
        });

        // Search functionality
        this.inputSearch.addEventListener('input', () => this.searchInInput());
        this.outputSearch.addEventListener('input', () => this.searchInOutput());

        // File operations
        document.getElementById('upload-btn').addEventListener('click', () => this.triggerFileUpload());
        document.getElementById('file-upload').addEventListener('change', (e) => this.handleFileUpload(e));
        
        // Toolbar buttons
        document.getElementById('paste-btn').addEventListener('click', () => this.pasteFromClipboard());
        document.getElementById('clear-btn').addEventListener('click', () => this.clearInput());
        document.getElementById('sample-btn').addEventListener('click', () => this.loadSampleJSON());
        document.getElementById('copy-btn').addEventListener('click', () => this.copyOutput());
        document.getElementById('download-btn').addEventListener('click', () => this.downloadJSON());
        document.getElementById('fullscreen-btn').addEventListener('click', () => this.toggleFullscreen());

        // Action buttons
        document.getElementById('format-btn').addEventListener('click', () => this.formatJSON());
        document.getElementById('minify-btn').addEventListener('click', () => this.minifyJSON());
        document.getElementById('validate-btn').addEventListener('click', () => this.validateJSON());
        document.getElementById('fix-json-btn').addEventListener('click', () => this.fixJSON());
        document.getElementById('sort-keys-btn').addEventListener('click', () => this.sortKeys());

        // Tree view controls
        document.getElementById('expand-all-btn').addEventListener('click', () => this.expandAllTreeNodes());
        document.getElementById('collapse-all-btn').addEventListener('click', () => this.collapseAllTreeNodes());

        // Quick tools
        document.getElementById('remove-whitespace-btn').addEventListener('click', () => this.removeWhitespace());
        document.getElementById('escape-strings-btn').addEventListener('click', () => this.escapeStrings());
        document.getElementById('unescape-strings-btn').addEventListener('click', () => this.unescapeStrings());
        document.getElementById('remove-duplicates-btn').addEventListener('click', () => this.removeDuplicates());

        // Settings
        document.getElementById('auto-format-toggle').addEventListener('click', () => this.toggleAutoFormat());
        document.getElementById('indent-size').addEventListener('change', () => {
            this.saveSettings();
            if (this.currentJSON) this.formatJSON();
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
    }

    setupThemeToggle() {
        const themeToggle = document.getElementById('theme-toggle');
        const html = document.documentElement;
        
        // Load saved theme
        const savedTheme = localStorage.getItem('theme') || 'light';
        if (savedTheme === 'dark') {
            html.classList.add('dark');
        }

        themeToggle.addEventListener('click', () => {
            html.classList.toggle('dark');
            const isDark = html.classList.contains('dark');
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
        });
    }

    loadSettings() {
        const settings = JSON.parse(localStorage.getItem('json-formatter-settings') || '{}');
        
        this.autoFormatEnabled = settings.autoFormat || false;
        document.getElementById('auto-format-toggle').classList.toggle('active', this.autoFormatEnabled);
        
        const indentSize = settings.indentSize || '2';
        document.getElementById('indent-size').value = indentSize;
    }

    saveSettings() {
        const settings = {
            autoFormat: this.autoFormatEnabled,
            indentSize: document.getElementById('indent-size').value
        };
        localStorage.setItem('json-formatter-settings', JSON.stringify(settings));
    }

    handleInput() {
        clearTimeout(this.debounceTimer);
        this.updateStats();
        this.updateJSONInfo();
        
        if (this.autoFormatEnabled) {
            this.debounceTimer = setTimeout(() => {
                this.formatJSON();
            }, 500);
        } else {
            this.clearOutput();
        }
    }

    updateStats() {
        const input = this.jsonInput.value;
        const bytes = new Blob([input]).size;
        
        if (this.sizeCount) {
            this.sizeCount.textContent = this.formatBytes(bytes);
        }
    }

    updateJSONInfo() {
        try {
            const input = this.jsonInput.value.trim();
            if (!input) {
                this.clearJSONInfo();
                return;
            }

            const parsed = JSON.parse(input);
            const info = this.analyzeJSON(parsed);
            
            const typeEl = document.getElementById('json-type');
            const depthEl = document.getElementById('json-depth');
            const arraysEl = document.getElementById('json-arrays');
            const objectsEl = document.getElementById('json-objects');
            
            if (typeEl) typeEl.textContent = info.type;
            if (depthEl) depthEl.textContent = info.depth;
            if (arraysEl) arraysEl.textContent = info.arrays;
            if (objectsEl) objectsEl.textContent = info.objects;
        } catch (error) {
            this.clearJSONInfo();
        }
    }

    clearJSONInfo() {
        ['json-type', 'json-depth', 'json-arrays', 'json-objects'].forEach(id => {
            const element = document.getElementById(id);
            if (element) element.textContent = '-';
        });
    }

    analyzeJSON(obj, depth = 0) {
        const info = {
            type: Array.isArray(obj) ? 'Array' : typeof obj === 'object' && obj !== null ? 'Object' : typeof obj,
            depth: depth,
            keys: 0,
            arrays: 0,
            objects: 0
        };

        if (typeof obj === 'object' && obj !== null) {
            if (Array.isArray(obj)) {
                info.arrays = 1;
                obj.forEach(item => {
                    const childInfo = this.analyzeJSON(item, depth + 1);
                    info.depth = Math.max(info.depth, childInfo.depth);
                    info.keys += childInfo.keys;
                    info.arrays += childInfo.arrays;
                    info.objects += childInfo.objects;
                });
            } else {
                info.objects = 1;
                info.keys = Object.keys(obj).length;
                Object.values(obj).forEach(value => {
                    const childInfo = this.analyzeJSON(value, depth + 1);
                    info.depth = Math.max(info.depth, childInfo.depth);
                    info.keys += childInfo.keys;
                    info.arrays += childInfo.arrays;
                    info.objects += childInfo.objects;
                });
            }
        }

        return info;
    }

    setStatus(status, message, isError = false) {
        this.statusIndicator.className = `w-3 h-3 rounded-full ${
            status === 'success' ? 'bg-emerald-500 animate-pulse' :
            status === 'error' ? 'bg-red-500 animate-pulse' :
            status === 'warning' ? 'bg-yellow-500 animate-pulse' :
            status === 'processing' ? 'bg-blue-500 animate-spin' :
            'bg-gray-400'
        }`;
        this.statusText.textContent = message;
        this.statusText.className = `text-sm font-medium ${
            isError ? 'text-red-600 dark:text-red-400' : 'text-slate-700 dark:text-slate-300'
        }`;
    }

    // Search functionality
    searchInInput() {
        const query = this.inputSearch.value.trim();
        const content = this.jsonInput.value;
        
        this.clearSearchHighlights('input');
        
        if (!query) {
            this.resetSearchStyle('input');
            return;
        }
        
        const matches = this.findAllMatches(content, query);
        this.searchResults.input = matches;
        this.updateSearchInfo('input', matches.length);
        
        // For input (textarea), we can't directly highlight, but we can provide feedback
        if (matches.length > 0 && content.trim()) {
            // Find the first match and scroll to it
            const firstMatch = matches[0];
            this.jsonInput.focus();
            this.jsonInput.setSelectionRange(firstMatch.start, firstMatch.end);
        }
    }

    searchInOutput() {
        const query = this.outputSearch.value.trim();
        const content = this.jsonOutput.textContent || '';
        
        this.clearSearchHighlights('output');
        
        if (!query) {
            this.resetSearchStyle('output');
            if (this.currentJSON) {
                this.displayFormattedJSON(this.getCurrentFormattedJSON());
            }
            return;
        }
        
        const matches = this.findAllMatches(content, query);
        this.searchResults.output = matches;
        this.updateSearchInfo('output', matches.length);
        
        // Re-render output with highlights
        if (matches.length > 0 && this.currentJSON) {
            this.displayFormattedJSONWithHighlights(this.getCurrentFormattedJSON(), query);
        }
    }

    findAllMatches(text, query) {
        const matches = [];
        const lowerText = text.toLowerCase();
        const lowerQuery = query.toLowerCase();
        let index = 0;
        
        while ((index = lowerText.indexOf(lowerQuery, index)) !== -1) {
            matches.push({ 
                start: index, 
                end: index + query.length,
                text: text.substring(index, index + query.length)
            });
            index += query.length;
        }
        
        return matches;
    }

    clearSearchHighlights(type) {
        this.searchResults[type] = [];
        this.currentSearchIndex[type] = -1;
    }

    resetSearchStyle(type) {
        const searchInput = type === 'input' ? this.inputSearch : this.outputSearch;
        searchInput.style.borderColor = '';
        searchInput.title = '';
    }

    updateSearchInfo(type, count) {
        const searchInput = type === 'input' ? this.inputSearch : this.outputSearch;
        
        if (count > 0) {
            searchInput.style.borderColor = '#10b981';
            searchInput.title = `${count} matches found`;
        } else if (searchInput.value.trim()) {
            searchInput.style.borderColor = '#ef4444';
            searchInput.title = 'No matches found';
        } else {
            this.resetSearchStyle(type);
        }
    }

    // File operations
    triggerFileUpload() {
        document.getElementById('file-upload').click();
    }

    handleFileUpload(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            this.jsonInput.value = e.target.result;
            this.handleInput();
            this.showNotification(`File "${file.name}" loaded successfully`, 'success');
        };
        reader.onerror = () => {
            this.showNotification('Failed to read file', 'error');
        };
        reader.readAsText(file);
    }

    // JSON operations
    formatJSON() {
        const input = this.jsonInput.value.trim();
        if (!input) {
            this.clearOutput();
            this.setStatus('ready', 'Ready');
            return;
        }

        this.setStatus('processing', 'Processing...');
        
        try {
            const parsed = JSON.parse(input);
            this.currentJSON = parsed;
            
            const indentSize = document.getElementById('indent-size').value;
            const indent = indentSize === '\t' ? '\t' : parseInt(indentSize);
            
            const formatted = JSON.stringify(parsed, null, indent);
            this.displayFormattedJSON(formatted);
            this.buildJSONTree(parsed);
            
            this.setStatus('success', 'Valid JSON formatted successfully');
            this.showNotification('JSON formatted successfully', 'success', 2000);
        } catch (error) {
            this.handleJSONError(error);
        }
    }

    minifyJSON() {
        const input = this.jsonInput.value.trim();
        if (!input) {
            this.showNotification('Enter JSON to minify', 'warning');
            return;
        }

        try {
            const parsed = JSON.parse(input);
            const minified = JSON.stringify(parsed);
            this.displayFormattedJSON(minified);
            
            const reduction = ((1 - minified.length / input.length) * 100).toFixed(1);
            this.setStatus('success', `Minified - Reduced by ${reduction}%`);
            this.showNotification(`JSON minified successfully (${reduction}% smaller)`, 'success');
        } catch (error) {
            this.handleJSONError(error);
        }
    }

    validateJSON() {
        const input = this.jsonInput.value.trim();
        if (!input) {
            this.showNotification('Enter JSON to validate', 'warning');
            return;
        }

        try {
            JSON.parse(input);
            this.setStatus('success', 'Valid JSON ✓');
            this.showNotification('JSON is valid', 'success');
        } catch (error) {
            this.handleJSONError(error);
            this.showNotification('JSON is invalid', 'error');
        }
    }

    fixJSON() {
        const input = this.jsonInput.value.trim();
        if (!input) {
            this.showNotification('Enter JSON to fix', 'warning');
            return;
        }

        try {
            // Try to parse first - if it works, no fixing needed
            JSON.parse(input);
            this.showNotification('JSON is already valid', 'info');
            return;
        } catch (error) {
            // Attempt to fix common JSON issues
            let fixed = this.attemptJSONFix(input);
            
            try {
                JSON.parse(fixed);
                this.jsonInput.value = fixed;
                this.handleInput();
                this.showNotification('JSON fixed successfully!', 'success');
                this.setStatus('success', 'JSON fixed and validated');
            } catch (fixError) {
                this.showNotification('Unable to automatically fix this JSON', 'error');
                this.setStatus('error', 'Auto-fix failed - manual correction needed', true);
            }
        }
    }

    attemptJSONFix(jsonString) {
        let fixed = jsonString.trim();

        // Step 1: Remove comments first
        fixed = fixed
            .replace(/\/\*[\s\S]*?\*\//g, '') // Remove /* */ comments
            .replace(/\/\/.*$/gm, ''); // Remove // comments

        // Step 2: Fix trailing commas (most common issue)
        fixed = fixed
            .replace(/,(\s*[}\]])/g, '$1') // Remove trailing commas before } or ]
            .replace(/,(\s*[\r\n]\s*[}\]])/g, '$1'); // Remove trailing commas with newlines

        // Step 3: Fix quotes
        fixed = fixed
            .replace(/'/g, '"') // Replace single quotes with double quotes
            .replace(/([{,]\s*)([a-zA-Z_$][a-zA-Z0-9_$]*)\s*:/g, '$1"$2":') // Quote unquoted keys
            .replace(/:\s*([a-zA-Z_$][a-zA-Z0-9_$]*(?!["\d]))\s*([,}\]])/g, ':"$1"$2'); // Quote unquoted string values

        // Step 4: Fix common value issues
        fixed = fixed
            .replace(/:\s*undefined/g, ': null') // Replace undefined with null
            .replace(/:\s*NaN/g, ': null') // Replace NaN with null
            .replace(/:\s*Infinity/g, ': null'); // Replace Infinity with null

        // Step 5: Fix whitespace issues
        fixed = fixed
            .replace(/"\s*\n\s*"/g, '""') // Fix newlines in strings
            .replace(/\n\s*,/g, ',') // Fix commas on new lines
            .replace(/,\s*\n\s*,/g, ','); // Remove duplicate commas

        // Step 6: Try to balance brackets if missing
        const openBraces = (fixed.match(/{/g) || []).length;
        const closeBraces = (fixed.match(/}/g) || []).length;
        const openBrackets = (fixed.match(/\[/g) || []).length;
        const closeBrackets = (fixed.match(/]/g) || []).length;

        // Add missing closing braces
        if (openBraces > closeBraces) {
            fixed += '}'.repeat(openBraces - closeBraces);
        }

        // Add missing closing brackets
        if (openBrackets > closeBrackets) {
            fixed += ']'.repeat(openBrackets - closeBrackets);
        }

        // Step 7: Final cleanup - remove any remaining trailing commas that might have been introduced
        fixed = fixed.replace(/,(\s*[}\]])/g, '$1');

        return fixed;
    }

    sortKeys() {
        try {
            const parsed = JSON.parse(this.jsonInput.value);
            const sorted = this.sortObjectKeys(parsed);
            const indentSize = document.getElementById('indent-size').value;
            const indent = indentSize === '\t' ? '\t' : parseInt(indentSize);
            
            this.jsonInput.value = JSON.stringify(sorted, null, indent);
            this.handleInput();
            this.showNotification('Keys sorted alphabetically', 'success');
        } catch (error) {
            this.showNotification('Invalid JSON', 'error');
        }
    }

    sortObjectKeys(obj) {
        if (typeof obj !== 'object' || obj === null) {
            return obj;
        }
        
        if (Array.isArray(obj)) {
            return obj.map(item => this.sortObjectKeys(item));
        }
        
        const sortedKeys = Object.keys(obj).sort();
        const sortedObj = {};
        
        sortedKeys.forEach(key => {
            sortedObj[key] = this.sortObjectKeys(obj[key]);
        });
        
        return sortedObj;
    }

    // Quick tools
    removeWhitespace() {
        try {
            const parsed = JSON.parse(this.jsonInput.value);
            const minified = JSON.stringify(parsed);
            this.jsonInput.value = minified;
            this.handleInput();
            this.showNotification('Whitespace removed', 'success');
        } catch (error) {
            this.showNotification('Invalid JSON', 'error');
        }
    }

    escapeStrings() {
        const input = this.jsonInput.value;
        const escaped = input.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
        this.jsonInput.value = escaped;
        this.handleInput();
        this.showNotification('Strings escaped', 'success');
    }

    unescapeStrings() {
        const input = this.jsonInput.value;
        const unescaped = input.replace(/\\"/g, '"').replace(/\\\\/g, '\\');
        this.jsonInput.value = unescaped;
        this.handleInput();
        this.showNotification('Strings unescaped', 'success');
    }

    removeDuplicates() {
        try {
            const parsed = JSON.parse(this.jsonInput.value);
            const deduplicated = this.removeDuplicateValues(parsed);
            const indentSize = document.getElementById('indent-size').value;
            const indent = indentSize === '\t' ? '\t' : parseInt(indentSize);
            
            this.jsonInput.value = JSON.stringify(deduplicated, null, indent);
            this.handleInput();
            this.showNotification('Duplicates removed', 'success');
        } catch (error) {
            this.showNotification('Invalid JSON', 'error');
        }
    }

    removeDuplicateValues(obj) {
        if (Array.isArray(obj)) {
            const seen = new Set();
            return obj.filter(item => {
                const str = JSON.stringify(item);
                if (seen.has(str)) return false;
                seen.add(str);
                return true;
            }).map(item => this.removeDuplicateValues(item));
        } else if (typeof obj === 'object' && obj !== null) {
            const result = {};
            Object.keys(obj).forEach(key => {
                result[key] = this.removeDuplicateValues(obj[key]);
            });
            return result;
        }
        return obj;
    }

    // Tree view functionality
    buildJSONTree(obj, path = '', level = 0) {
        if (level === 0) {
            this.jsonTree.innerHTML = '';
        }

        const container = level === 0 ? this.jsonTree : document.createElement('div');
        
        if (level === 0) {
            container.className = 'space-y-1';
            this.createTreeNode(obj, 'root', '', container);
        }
        
        return container;
    }

    createTreeNode(value, key, path, container) {
        const nodeDiv = document.createElement('div');
        nodeDiv.className = 'tree-node';
        
        if (typeof value === 'object' && value !== null) {
            const isArray = Array.isArray(value);
            const count = isArray ? value.length : Object.keys(value).length;
            const icon = isArray ? '📋' : '📁';
            
            nodeDiv.innerHTML = `
                <div class="flex items-center space-x-2 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 px-2 py-1 rounded tree-toggle" data-expanded="true">
                    <span class="tree-icon">${icon}</span>
                    <span class="json-key font-semibold">${key}</span>
                    <span class="text-slate-500 text-xs">(${count} ${isArray ? 'items' : 'keys'})</span>
                    <svg class="w-3 h-3 transform rotate-90 transition-transform tree-chevron" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                    </svg>
                </div>
                <div class="ml-6 border-l border-slate-200 dark:border-slate-700 pl-3 tree-children">
                </div>
            `;

            const toggle = nodeDiv.querySelector('.tree-toggle');
            const children = nodeDiv.querySelector('.tree-children');
            const chevron = nodeDiv.querySelector('.tree-chevron');

            // Add click handler for expand/collapse
            toggle.addEventListener('click', () => {
                const isExpanded = toggle.dataset.expanded === 'true';
                toggle.dataset.expanded = !isExpanded;
                children.classList.toggle('hidden', isExpanded);
                chevron.style.transform = isExpanded ? 'rotate(0deg)' : 'rotate(90deg)';
            });

            // Add children
            Object.entries(value).forEach(([childKey, childValue]) => {
                this.createTreeNode(childValue, childKey, `${path}.${childKey}`, children);
            });
        } else {
            const valueClass = this.getValueClass(value);
            nodeDiv.innerHTML = `
                <div class="flex items-center space-x-2 px-2 py-1">
                    <span class="tree-icon">📄</span>
                    <span class="json-key">${key}:</span>
                    <span class="${valueClass}">${JSON.stringify(value)}</span>
                </div>
            `;
        }

        container.appendChild(nodeDiv);
    }

    getValueClass(value) {
        if (typeof value === 'string') return 'json-string';
        if (typeof value === 'number') return 'json-number';
        if (typeof value === 'boolean') return 'json-boolean';
        if (value === null) return 'json-null';
        return 'json-value';
    }

    expandAllTreeNodes() {
        const toggles = this.jsonTree.querySelectorAll('.tree-toggle');
        toggles.forEach(toggle => {
            toggle.dataset.expanded = 'true';
            const children = toggle.nextElementSibling;
            const chevron = toggle.querySelector('.tree-chevron');
            children.classList.remove('hidden');
            chevron.style.transform = 'rotate(90deg)';
        });
        this.showNotification('All nodes expanded', 'info', 1000);
    }

    collapseAllTreeNodes() {
        const toggles = this.jsonTree.querySelectorAll('.tree-toggle');
        toggles.forEach(toggle => {
            toggle.dataset.expanded = 'false';
            const children = toggle.nextElementSibling;
            const chevron = toggle.querySelector('.tree-chevron');
            children.classList.add('hidden');
            chevron.style.transform = 'rotate(0deg)';
        });
        this.showNotification('All nodes collapsed', 'info', 1000);
    }

    // Utility functions
    async pasteFromClipboard() {
        try {
            const text = await navigator.clipboard.readText();
            this.jsonInput.value = text;
            this.handleInput();
            this.showNotification('Content pasted from clipboard', 'success');
        } catch (err) {
            this.showNotification('Failed to access clipboard', 'error');
        }
    }

    clearInput() {
        this.jsonInput.value = '';
        this.clearOutput();
        this.updateStats();
        this.updateJSONInfo();
        this.setStatus('ready', 'Ready');
        this.showNotification('Input cleared', 'info');
    }

    clearOutput() {
        this.jsonOutput.innerHTML = '<div class="text-slate-400 dark:text-slate-500 italic">Formatted JSON will appear here...</div>';
        this.jsonTree.innerHTML = '<div class="text-slate-400 dark:text-slate-500 text-center py-8 text-sm">Enter valid JSON to explore its structure</div>';
        this.currentJSON = null;
    }

    loadSampleJSON() {
        const sampleJSON = {
            "user": {
                "id": 12345,
                "name": "John Doe",
                "email": "john.doe@example.com",
                "profile": {
                    "age": 30,
                    "location": "New York, NY",
                    "preferences": {
                        "theme": "dark",
                        "notifications": true,
                        "language": "en"
                    }
                },
                "roles": ["user", "admin"],
                "metadata": {
                    "created": "2023-01-15T10:30:00Z",
                    "lastLogin": "2024-12-09T14:22:30Z",
                    "loginCount": 247
                },
                "settings": {
                    "privacy": {
                        "profileVisible": true,
                        "emailVisible": false
                    },
                    "features": {
                        "twoFactorAuth": true,
                        "apiAccess": false
                    }
                }
            },
            "response": {
                "status": "success",
                "timestamp": "2024-12-09T15:45:12Z",
                "data": null
            }
        };

        this.jsonInput.value = JSON.stringify(sampleJSON, null, 2);
        this.handleInput();
        this.showNotification('Sample JSON loaded', 'success');
    }

    async copyOutput() {
        const outputText = this.jsonOutput.textContent;
        if (!outputText || outputText.includes('Formatted JSON will appear here')) {
            this.showNotification('No output to copy', 'warning');
            return;
        }

        try {
            await navigator.clipboard.writeText(outputText);
            this.showNotification('Output copied to clipboard', 'success');
        } catch (err) {
            this.showNotification('Failed to copy to clipboard', 'error');
        }
    }

    downloadJSON() {
        const outputText = this.jsonOutput.textContent;
        if (!outputText || outputText.includes('Formatted JSON will appear here')) {
            this.showNotification('No output to download', 'warning');
            return;
        }

        const blob = new Blob([outputText], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `formatted-json-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showNotification('JSON file downloaded', 'success');
    }

    toggleFullscreen() {
        const mainContainer = document.querySelector('main');
        
        if (!this.isFullscreen) {
            mainContainer.classList.add('fixed', 'inset-0', 'z-50', 'bg-gradient-to-br', 'from-slate-50', 'via-blue-50', 'to-indigo-100', 'dark:from-slate-900', 'dark:via-slate-800', 'dark:to-indigo-950', 'overflow-auto');
            this.isFullscreen = true;
            this.showNotification('Fullscreen mode enabled', 'info', 1000);
        } else {
            mainContainer.classList.remove('fixed', 'inset-0', 'z-50', 'bg-gradient-to-br', 'from-slate-50', 'via-blue-50', 'to-indigo-100', 'dark:from-slate-900', 'dark:via-slate-800', 'dark:to-indigo-950', 'overflow-auto');
            this.isFullscreen = false;
            this.showNotification('Fullscreen mode disabled', 'info', 1000);
        }
    }

    toggleAutoFormat() {
        this.autoFormatEnabled = !this.autoFormatEnabled;
        document.getElementById('auto-format-toggle').classList.toggle('active', this.autoFormatEnabled);
        this.saveSettings();
        
        const message = this.autoFormatEnabled ? 'Auto-format enabled' : 'Auto-format disabled';
        this.showNotification(message, 'info');
    }

    displayFormattedJSON(jsonString) {
        const highlighted = this.syntaxHighlight(jsonString);
        this.jsonOutput.innerHTML = `<pre class="leading-relaxed">${highlighted}</pre>`;
    }

    displayFormattedJSONWithHighlights(jsonString, searchQuery) {
        let highlighted = this.syntaxHighlight(jsonString);
        
        // Apply search highlights using the query directly
        if (searchQuery && searchQuery.trim()) {
            const escapedQuery = this.escapeRegExp(searchQuery);
            const highlightClass = 'bg-yellow-200 dark:bg-yellow-800 text-yellow-900 dark:text-yellow-100 px-1 rounded font-medium';
            const regex = new RegExp(`(${escapedQuery})`, 'gi');
            highlighted = highlighted.replace(regex, `<mark class="${highlightClass}">$1</mark>`);
        }
        
        this.jsonOutput.innerHTML = `<pre class="leading-relaxed">${highlighted}</pre>`;
    }

    getCurrentFormattedJSON() {
        if (!this.currentJSON) return '';
        const indentSize = document.getElementById('indent-size').value;
        const indent = indentSize === '\t' ? '\t' : parseInt(indentSize);
        return JSON.stringify(this.currentJSON, null, indent);
    }

    syntaxHighlight(json) {
        json = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        
        return json.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, function (match) {
            let cls = 'json-number';
            if (/^"/.test(match)) {
                if (/:$/.test(match)) {
                    cls = 'json-key';
                } else {
                    cls = 'json-string';
                }
            } else if (/true|false/.test(match)) {
                cls = 'json-boolean';
            } else if (/null/.test(match)) {
                cls = 'json-null';
            }
            return '<span class="' + cls + '">' + match + '</span>';
        });
    }

    handleJSONError(error) {
        const errorInfo = this.parseJSONError(error.message);
        this.setStatus('error', errorInfo.shortMessage, true);
        
        // Display a clean, helpful error in output
        this.jsonOutput.innerHTML = `
            <div class="p-4 text-center">
                <div class="inline-flex items-center justify-center w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-full mb-4">
                    <svg class="w-6 h-6 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                </div>
                <h3 class="text-lg font-medium text-red-800 dark:text-red-200 mb-2">Invalid JSON</h3>
                <p class="text-sm text-red-600 dark:text-red-400 mb-4 max-w-md mx-auto">${errorInfo.message}</p>
                <button id="auto-fix-suggestion" class="inline-flex items-center px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium rounded-lg transition-colors duration-200">
                    <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"></path>
                    </svg>
                    Try Auto-Fix
                </button>
            </div>
        `;

        // Add event listener to auto-fix button
        const autoFixBtn = document.getElementById('auto-fix-suggestion');
        if (autoFixBtn) {
            autoFixBtn.addEventListener('click', () => this.fixJSON());
        }
    }

    parseJSONError(message) {
        // Enhanced error parsing with more helpful messages
        if (message.includes('Unexpected token')) {
            const match = message.match(/Unexpected token (.+) in JSON at position (\d+)/);
            if (match) {
                const [, token, position] = match;
                return {
                    shortMessage: 'Invalid syntax',
                    message: `Found unexpected character '${token}' at position ${position}. This often happens with missing quotes, trailing commas, or unmatched brackets.`
                };
            }
        }
        
        if (message.includes('Unexpected end of JSON input')) {
            return {
                shortMessage: 'Incomplete JSON',
                message: 'The JSON appears to be cut off or missing closing brackets. Check for missing } or ] at the end.'
            };
        }

        if (message.includes('Unexpected string')) {
            return {
                shortMessage: 'Format error',
                message: 'Found a string value in an unexpected place. This usually means a missing comma between items or incorrect structure.'
            };
        }
        
        return {
            shortMessage: 'JSON error',
            message: 'The JSON has syntax errors. Try the auto-fix button to resolve common issues automatically.'
        };
    }

    showNotification(message, type = 'info', duration = 3000) {
        const container = document.getElementById('notification-container');
        const notification = document.createElement('div');
        
        notification.className = `notification notification-${type} show`;
        notification.innerHTML = `
            <div class="flex items-center justify-between p-4">
                <div class="flex items-center">
                    <div class="w-5 h-5 mr-3">
                        ${this.getNotificationIcon(type)}
                    </div>
                    <span class="text-sm font-medium">${message}</span>
                </div>
                <button class="ml-4 text-slate-400 hover:text-slate-600" onclick="this.parentElement.parentElement.remove()">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                </button>
            </div>
        `;

        container.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 500);
        }, duration);
    }

    getNotificationIcon(type) {
        const icons = {
            success: '<svg class="text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>',
            error: '<svg class="text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>',
            warning: '<svg class="text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.96-.833-2.73 0L3.084 16.5c-.77.833.192 2.5 1.732 2.5z"></path></svg>',
            info: '<svg class="text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>'
        };
        return icons[type] || icons.info;
    }

    formatBytes(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }

    escapeRegExp(string) {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    handleKeyboardShortcuts(e) {
        if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                case 'Enter':
                    e.preventDefault();
                    this.formatJSON();
                    break;
                case 'k':
                    e.preventDefault();
                    this.clearInput();
                    break;
                case 'm':
                    e.preventDefault();
                    this.minifyJSON();
                    break;
                case 'f':
                    if (e.shiftKey) {
                        e.preventDefault();
                        this.fixJSON();
                    }
                    break;
                case 's':
                    if (e.shiftKey) {
                        e.preventDefault();
                        this.sortKeys();
                    }
                    break;
                case 'u':
                    e.preventDefault();
                    this.triggerFileUpload();
                    break;
                case 'd':
                    e.preventDefault();
                    this.downloadJSON();
                    break;
            }
        }

        // Escape key to clear search
        if (e.key === 'Escape') {
            this.inputSearch.value = '';
            this.outputSearch.value = '';
            this.clearSearchHighlights('input');
            this.clearSearchHighlights('output');
        }
    }
}

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    new JSONFormatter();
});