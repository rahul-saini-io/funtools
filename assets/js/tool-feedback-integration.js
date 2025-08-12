// Tool Feedback Integration
// Integrates the global feedback system with JSON tool operations

class ToolFeedbackIntegration {
    constructor() {
        this.init();
    }

    init() {
        // Wait for feedback system to be ready
        if (typeof feedbackSystem !== 'undefined') {
            this.setupToolIntegrations();
        } else {
            document.addEventListener('DOMContentLoaded', () => {
                setTimeout(() => this.setupToolIntegrations(), 100);
            });
        }
    }

    setupToolIntegrations() {
        this.enhanceFormSubmissions();
        this.enhanceFileOperations();
        this.enhanceClipboardOperations();
        this.enhanceValidationFeedback();
        this.enhanceConversionFeedback();
    }

    // Form Submissions
    enhanceFormSubmissions() {
        document.addEventListener('submit', (e) => {
            const form = e.target;
            if (form.classList.contains('json-tool-form')) {
                e.preventDefault();
                this.handleToolFormSubmission(form);
            }
        });
    }

    async handleToolFormSubmission(form) {
        const formData = new FormData(form);
        const action = form.dataset.action || 'process';
        
        try {
            showLoading(`Processing ${action}...`);
            
            // Simulate processing time for demo
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            hideLoading();
            showSuccess(`${action.charAt(0).toUpperCase() + action.slice(1)} completed successfully!`);
            
        } catch (error) {
            hideLoading();
            feedbackSystem.handleError(error, `Form submission: ${action}`);
        }
    }

    // File Operations
    enhanceFileOperations() {
        // File input handlers
        document.addEventListener('change', (e) => {
            if (e.target.type === 'file' && e.target.classList.contains('json-file-input')) {
                this.handleFileLoad(e.target);
            }
        });

        // File save handlers
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('save-file-btn')) {
                this.handleFileSave(e.target);
            }
        });
    }

    async handleFileLoad(input) {
        const file = input.files[0];
        if (!file) return;

        try {
            showLoading('Loading file...');
            
            const text = await this.readFileAsText(file);
            const isValidJSON = this.validateJSON(text);
            
            hideLoading();
            
            if (isValidJSON) {
                showSuccess(`File "${file.name}" loaded successfully!`, {
                    actions: [{
                        id: 'process',
                        label: 'Process',
                        handler: () => this.processLoadedFile(text)
                    }]
                });
            } else {
                showWarning(`File "${file.name}" loaded, but contains invalid JSON.`, {
                    actions: [{
                        id: 'load-anyway',
                        label: 'Load Anyway',
                        handler: () => this.processLoadedFile(text)
                    }]
                });
            }
            
        } catch (error) {
            hideLoading();
            feedbackSystem.handleError(error, 'File loading');
        }
    }

    handleFileSave(button) {
        const content = this.getToolOutput();
        const filename = button.dataset.filename || 'output.json';
        
        try {
            this.downloadFile(content, filename);
            showSuccess(`File "${filename}" saved successfully!`);
        } catch (error) {
            feedbackSystem.handleError(error, 'File saving');
        }
    }

    // Clipboard Operations
    enhanceClipboardOperations() {
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('copy-btn')) {
                this.handleCopyToClipboard(e.target);
            }
        });
    }

    async handleCopyToClipboard(button) {
        const content = this.getContentToCopy(button);
        
        try {
            await navigator.clipboard.writeText(content);
            showSuccess('Copied to clipboard!', {
                duration: 2000,
                actions: [{
                    id: 'undo',
                    label: 'Undo',
                    handler: () => this.undoCopy()
                }]
            });
        } catch (error) {
            // Fallback for older browsers
            try {
                this.fallbackCopyToClipboard(content);
                showSuccess('Copied to clipboard!', { duration: 2000 });
            } catch (fallbackError) {
                feedbackSystem.handleError(fallbackError, 'Clipboard operation');
            }
        }
    }

    // Validation Feedback
    enhanceValidationFeedback() {
        document.addEventListener('input', (e) => {
            if (e.target.classList.contains('json-input')) {
                this.handleJSONValidation(e.target);
            }
        });
    }

    handleJSONValidation(input) {
        const value = input.value.trim();
        if (!value) return;

        try {
            JSON.parse(value);
            this.showValidationSuccess(input);
        } catch (error) {
            this.showValidationError(input, error);
        }
    }

    showValidationSuccess(input) {
        this.clearValidationState(input);
        input.classList.add('validation-success');
        
        // Show subtle success indicator
        const indicator = this.createValidationIndicator('success', 'Valid JSON');
        this.showValidationIndicator(input, indicator);
    }

    showValidationError(input, error) {
        this.clearValidationState(input);
        input.classList.add('validation-error');
        
        // Show error indicator with details
        const indicator = this.createValidationIndicator('error', this.getJSONErrorMessage(error));
        this.showValidationIndicator(input, indicator);
    }

    // Conversion Feedback
    enhanceConversionFeedback() {
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('convert-btn')) {
                this.handleConversion(e.target);
            }
        });
    }

    async handleConversion(button) {
        const fromFormat = button.dataset.from || 'json';
        const toFormat = button.dataset.to || 'xml';
        const input = this.getConversionInput();
        
        if (!input.trim()) {
            showWarning(`Please enter ${fromFormat.toUpperCase()} data to convert.`);
            return;
        }

        try {
            showLoading(`Converting ${fromFormat.toUpperCase()} to ${toFormat.toUpperCase()}...`);
            
            const result = await this.performConversion(input, fromFormat, toFormat);
            
            hideLoading();
            showSuccess(`Successfully converted to ${toFormat.toUpperCase()}!`, {
                actions: [{
                    id: 'copy-result',
                    label: 'Copy Result',
                    handler: () => navigator.clipboard.writeText(result)
                }, {
                    id: 'download',
                    label: 'Download',
                    handler: () => this.downloadFile(result, `output.${toFormat}`)
                }]
            });
            
        } catch (error) {
            hideLoading();
            feedbackSystem.handleError(error, `${fromFormat} to ${toFormat} conversion`);
        }
    }

    // Utility Methods
    readFileAsText(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = e => resolve(e.target.result);
            reader.onerror = reject;
            reader.readAsText(file);
        });
    }

    validateJSON(text) {
        try {
            JSON.parse(text);
            return true;
        } catch {
            return false;
        }
    }

    getJSONErrorMessage(error) {
        const message = error.message;
        if (message.includes('position')) {
            const match = message.match(/position (\d+)/);
            if (match) {
                return `Syntax error at position ${match[1]}`;
            }
        }
        return 'Invalid JSON syntax';
    }

    downloadFile(content, filename) {
        const blob = new Blob([content], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    fallbackCopyToClipboard(text) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
    }

    createValidationIndicator(type, message) {
        const indicator = document.createElement('div');
        indicator.className = `validation-indicator validation-${type}`;
        indicator.textContent = message;
        return indicator;
    }

    showValidationIndicator(input, indicator) {
        const container = input.parentNode;
        const existing = container.querySelector('.validation-indicator');
        if (existing) {
            existing.remove();
        }
        container.appendChild(indicator);
    }

    clearValidationState(input) {
        input.classList.remove('validation-success', 'validation-error');
        const indicator = input.parentNode.querySelector('.validation-indicator');
        if (indicator) {
            indicator.remove();
        }
    }

    // Tool-specific methods (to be overridden by specific tools)
    getToolOutput() {
        const output = document.querySelector('.tool-output, #output, .output-area');
        return output ? output.value || output.textContent : '';
    }

    getContentToCopy(button) {
        const target = button.dataset.target;
        if (target) {
            const element = document.querySelector(target);
            return element ? element.value || element.textContent : '';
        }
        return this.getToolOutput();
    }

    getConversionInput() {
        const input = document.querySelector('.tool-input, #input, .input-area');
        return input ? input.value || input.textContent : '';
    }

    async performConversion(input, fromFormat, toFormat) {
        // This would be implemented by specific tools
        // For now, return a placeholder
        return `Converted from ${fromFormat} to ${toFormat}:\n${input}`;
    }

    processLoadedFile(content) {
        const input = document.querySelector('.tool-input, #input, .input-area');
        if (input) {
            input.value = content;
            // Trigger input event to update any listeners
            input.dispatchEvent(new Event('input', { bubbles: true }));
        }
    }

    undoCopy() {
        showInfo('Copy operation cannot be undone, but you can copy something else.');
    }
}

// Initialize tool feedback integration
document.addEventListener('DOMContentLoaded', () => {
    new ToolFeedbackIntegration();
});