// Global Feedback System for FunTools
class FeedbackSystem {
    constructor() {
        this.toastContainer = null;
        this.loadingOverlay = null;
        this.toastQueue = [];
        this.activeToasts = new Set();
        this.maxToasts = 3;
        this.init();
    }

    init() {
        this.createToastContainer();
        this.createLoadingOverlay();
        this.bindGlobalErrorHandlers();
        this.setupKeyboardHandlers();
    }

    createToastContainer() {
        this.toastContainer = document.createElement('div');
        this.toastContainer.id = 'toast-container';
        this.toastContainer.className = 'toast-container';
        this.toastContainer.setAttribute('aria-live', 'polite');
        this.toastContainer.setAttribute('aria-label', 'Notifications');
        document.body.appendChild(this.toastContainer);
    }

    createLoadingOverlay() {
        this.loadingOverlay = document.createElement('div');
        this.loadingOverlay.id = 'loading-overlay';
        this.loadingOverlay.className = 'loading-overlay hidden';
        this.loadingOverlay.innerHTML = `
            <div class="loading-content">
                <div class="loading-spinner"></div>
                <div class="loading-text">Processing...</div>
            </div>
        `;
        document.body.appendChild(this.loadingOverlay);
    }

    // Toast Notifications
    showToast(message, type = 'info', options = {}) {
        const toast = this.createToast(message, type, options);
        
        if (this.activeToasts.size >= this.maxToasts) {
            this.toastQueue.push({ message, type, options });
            return;
        }

        this.displayToast(toast);
    }

    createToast(message, type, options) {
        const {
            duration = this.getDefaultDuration(type),
            persistent = false,
            actions = [],
            icon = this.getDefaultIcon(type)
        } = options;

        const toastId = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        
        const toast = document.createElement('div');
        toast.id = toastId;
        toast.className = `toast toast-${type}`;
        toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
        toast.setAttribute('aria-live', type === 'error' ? 'assertive' : 'polite');

        const actionsHTML = actions.length > 0 ? `
            <div class="toast-actions">
                ${actions.map(action => `
                    <button class="toast-action-btn" data-action="${action.id}">
                        ${action.label}
                    </button>
                `).join('')}
            </div>
        ` : '';

        toast.innerHTML = `
            <div class="toast-content">
                <div class="toast-icon">${icon}</div>
                <div class="toast-message">${message}</div>
                ${actionsHTML}
                ${!persistent ? '<button class="toast-close" aria-label="Close notification">&times;</button>' : ''}
            </div>
            <div class="toast-progress"></div>
        `;

        // Add event listeners
        this.addToastEventListeners(toast, duration, persistent, actions);

        return toast;
    }

    addToastEventListeners(toast, duration, persistent, actions) {
        const closeBtn = toast.querySelector('.toast-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.hideToast(toast));
        }

        // Action button handlers
        actions.forEach(action => {
            const btn = toast.querySelector(`[data-action="${action.id}"]`);
            if (btn) {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    action.handler();
                    if (action.closeOnClick !== false) {
                        this.hideToast(toast);
                    }
                });
            }
        });

        // Auto-hide timer
        if (!persistent && duration > 0) {
            const progressBar = toast.querySelector('.toast-progress');
            if (progressBar) {
                progressBar.style.animationDuration = `${duration}ms`;
                progressBar.classList.add('toast-progress-active');
            }

            setTimeout(() => {
                if (document.contains(toast)) {
                    this.hideToast(toast);
                }
            }, duration);
        }

        // Pause on hover
        toast.addEventListener('mouseenter', () => {
            const progressBar = toast.querySelector('.toast-progress');
            if (progressBar) {
                progressBar.style.animationPlayState = 'paused';
            }
        });

        toast.addEventListener('mouseleave', () => {
            const progressBar = toast.querySelector('.toast-progress');
            if (progressBar) {
                progressBar.style.animationPlayState = 'running';
            }
        });
    }

    displayToast(toast) {
        this.toastContainer.appendChild(toast);
        this.activeToasts.add(toast);

        // Trigger entrance animation
        requestAnimationFrame(() => {
            toast.classList.add('toast-show');
        });

        // Announce to screen readers
        this.announceToScreenReader(toast.querySelector('.toast-message').textContent);
    }

    hideToast(toast) {
        if (!toast || !document.contains(toast)) return;

        toast.classList.add('toast-hide');
        this.activeToasts.delete(toast);

        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
            this.processToastQueue();
        }, 300);
    }

    processToastQueue() {
        if (this.toastQueue.length > 0 && this.activeToasts.size < this.maxToasts) {
            const { message, type, options } = this.toastQueue.shift();
            this.showToast(message, type, options);
        }
    }

    // Convenience methods for different toast types
    showSuccess(message, options = {}) {
        this.showToast(message, 'success', options);
    }

    showError(message, options = {}) {
        this.showToast(message, 'error', { ...options, duration: 8000 });
    }

    showWarning(message, options = {}) {
        this.showToast(message, 'warning', options);
    }

    showInfo(message, options = {}) {
        this.showToast(message, 'info', options);
    }

    // Loading States
    showLoading(message = 'Processing...', options = {}) {
        const { backdrop = true, spinner = true } = options;
        
        this.loadingOverlay.querySelector('.loading-text').textContent = message;
        this.loadingOverlay.classList.remove('hidden');
        
        if (backdrop) {
            this.loadingOverlay.classList.add('loading-backdrop');
        }

        // Prevent body scroll
        document.body.style.overflow = 'hidden';
        
        // Announce to screen readers
        this.announceToScreenReader(`Loading: ${message}`);
    }

    hideLoading() {
        this.loadingOverlay.classList.add('hidden');
        this.loadingOverlay.classList.remove('loading-backdrop');
        
        // Restore body scroll
        document.body.style.overflow = '';
        
        this.announceToScreenReader('Loading complete');
    }

    // Error Handling
    handleError(error, context = '') {
        console.error('FunTools Error:', error, context);
        
        let message = 'An unexpected error occurred. Please try again.';
        let actions = [];

        // Customize error message based on error type
        if (error.name === 'NetworkError' || error.message.includes('fetch')) {
            message = 'Network error. Please check your connection and try again.';
            actions = [{
                id: 'retry',
                label: 'Retry',
                handler: () => window.location.reload()
            }];
        } else if (error.name === 'SyntaxError' && context.includes('JSON')) {
            message = 'Invalid JSON format. Please check your input and try again.';
        } else if (error.message.includes('quota') || error.message.includes('storage')) {
            message = 'Storage limit reached. Please clear some data and try again.';
            actions = [{
                id: 'clear',
                label: 'Clear Data',
                handler: () => this.clearLocalStorage()
            }];
        }

        this.showError(message, { actions });

        // Send error to analytics if available
        if (typeof gtag !== 'undefined') {
            gtag('event', 'exception', {
                description: error.message,
                fatal: false,
                custom_map: { context }
            });
        }
    }

    // Success Confirmations
    showSuccessConfirmation(action, details = '') {
        const messages = {
            'format': 'JSON formatted successfully!',
            'validate': 'JSON is valid!',
            'convert': 'Conversion completed successfully!',
            'copy': 'Copied to clipboard!',
            'save': 'File saved successfully!',
            'load': 'File loaded successfully!',
            'clear': 'Data cleared successfully!'
        };

        const message = messages[action] || 'Operation completed successfully!';
        const fullMessage = details ? `${message} ${details}` : message;
        
        this.showSuccess(fullMessage);
    }

    // Utility Methods
    getDefaultDuration(type) {
        const durations = {
            success: 4000,
            info: 5000,
            warning: 6000,
            error: 8000
        };
        return durations[type] || 5000;
    }

    getDefaultIcon(type) {
        const icons = {
            success: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
            </svg>`,
            error: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>`,
            warning: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
            </svg>`,
            info: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>`
        };
        return icons[type] || icons.info;
    }

    announceToScreenReader(message) {
        const announcement = document.createElement('div');
        announcement.setAttribute('aria-live', 'polite');
        announcement.setAttribute('aria-atomic', 'true');
        announcement.className = 'sr-only';
        announcement.textContent = message;
        
        document.body.appendChild(announcement);
        
        setTimeout(() => {
            document.body.removeChild(announcement);
        }, 1000);
    }

    clearLocalStorage() {
        try {
            localStorage.clear();
            this.showSuccess('Local storage cleared successfully!');
        } catch (error) {
            this.showError('Failed to clear local storage.');
        }
    }

    bindGlobalErrorHandlers() {
        // Global error handler
        window.addEventListener('error', (event) => {
            this.handleError(event.error, 'Global Error');
        });

        // Unhandled promise rejection handler
        window.addEventListener('unhandledrejection', (event) => {
            this.handleError(event.reason, 'Unhandled Promise Rejection');
            event.preventDefault();
        });
    }

    setupKeyboardHandlers() {
        document.addEventListener('keydown', (e) => {
            // Escape key closes all toasts
            if (e.key === 'Escape') {
                this.activeToasts.forEach(toast => {
                    this.hideToast(toast);
                });
                
                // Also hide loading overlay
                if (!this.loadingOverlay.classList.contains('hidden')) {
                    this.hideLoading();
                }
            }
        });
    }

    // Public API for clearing all notifications
    clearAll() {
        this.activeToasts.forEach(toast => {
            this.hideToast(toast);
        });
        this.toastQueue = [];
        this.hideLoading();
    }

    // Batch operations
    showBatchSuccess(operations) {
        const count = operations.length;
        const message = `${count} operation${count > 1 ? 's' : ''} completed successfully!`;
        this.showSuccess(message);
    }

    showBatchError(errors) {
        const count = errors.length;
        const message = `${count} operation${count > 1 ? 's' : ''} failed. Please try again.`;
        this.showError(message, {
            actions: [{
                id: 'details',
                label: 'View Details',
                handler: () => console.log('Batch errors:', errors)
            }]
        });
    }
}

// Initialize global feedback system
let feedbackSystem;
document.addEventListener('DOMContentLoaded', () => {
    feedbackSystem = new FeedbackSystem();
    
    // Make it globally accessible
    window.FunTools = window.FunTools || {};
    window.FunTools.feedback = feedbackSystem;
    
    // Convenience global functions
    window.showToast = (message, type, options) => feedbackSystem.showToast(message, type, options);
    window.showSuccess = (message, options) => feedbackSystem.showSuccess(message, options);
    window.showError = (message, options) => feedbackSystem.showError(message, options);
    window.showWarning = (message, options) => feedbackSystem.showWarning(message, options);
    window.showInfo = (message, options) => feedbackSystem.showInfo(message, options);
    window.showLoading = (message, options) => feedbackSystem.showLoading(message, options);
    window.hideLoading = () => feedbackSystem.hideLoading();
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FeedbackSystem;
}