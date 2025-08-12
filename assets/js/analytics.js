/**
 * Privacy-First Analytics and Tracking Setup
 * FunTools JSON Website Analytics Implementation
 * 
 * This file provides:
 * - Privacy-first local tracking implementation
 * - Google Analytics setup preparation
 * - Conversion tracking for tool usage and engagement
 * - Cookie consent mechanism preparation for GDPR compliance
 * - AdSense tracking preparation
 */

class PrivacyFirstAnalytics {
    constructor() {
        this.isEnabled = false;
        this.hasConsent = false;
        this.sessionId = this.generateSessionId();
        this.startTime = Date.now();
        this.events = [];
        this.maxEvents = 100; // Limit stored events for privacy
        
        // Initialize analytics if consent is already given
        this.init();
    }

    /**
     * Initialize analytics system
     */
    init() {
        // Check for existing consent
        this.hasConsent = this.getStoredConsent();
        
        if (this.hasConsent) {
            this.enable();
        }
        
        // Set up page tracking
        this.trackPageView();
        
        // Set up tool usage tracking
        this.setupToolTracking();
        
        // Set up engagement tracking
        this.setupEngagementTracking();
    }

    /**
     * Generate unique session ID for privacy-first tracking
     */
    generateSessionId() {
        return 'session_' + Date.now() + '_' + Math.random().toString(36).substring(2, 11);
    }

    /**
     * Check if user has given consent for analytics
     */
    getStoredConsent() {
        try {
            const consent = localStorage.getItem('analytics_consent');
            return consent === 'true';
        } catch (e) {
            return false;
        }
    }

    /**
     * Store user consent preference
     */
    setConsent(hasConsent) {
        this.hasConsent = hasConsent;
        
        try {
            localStorage.setItem('analytics_consent', hasConsent.toString());
            localStorage.setItem('consent_timestamp', Date.now().toString());
        } catch (e) {
            console.warn('Unable to store consent preference');
        }

        if (hasConsent) {
            this.enable();
        } else {
            this.disable();
        }
    }

    /**
     * Enable analytics tracking
     */
    enable() {
        this.isEnabled = true;
        
        // Initialize Google Analytics if consent is given
        this.initGoogleAnalytics();
        
        // Initialize conversion tracking
        this.initConversionTracking();
        
        console.log('Analytics enabled with user consent');
    }

    /**
     * Disable analytics tracking and clear data
     */
    disable() {
        this.isEnabled = false;
        this.events = [];
        
        // Clear any stored analytics data
        try {
            localStorage.removeItem('analytics_events');
        } catch (e) {
            // Ignore errors
        }
        
        console.log('Analytics disabled');
    }

    /**
     * Initialize Google Analytics (placeholder for actual implementation)
     */
    initGoogleAnalytics() {
        if (!this.hasConsent) return;

        // Google Analytics 4 initialization will be added here
        // when GA tracking code is provided
        
        /* 
        PLACEHOLDER FOR GOOGLE ANALYTICS 4 CODE:
        
        // Load gtag script
        const script = document.createElement('script');
        script.async = true;
        script.src = 'https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID';
        document.head.appendChild(script);
        
        // Initialize gtag
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', 'GA_MEASUREMENT_ID', {
            anonymize_ip: true,
            cookie_flags: 'SameSite=None;Secure'
        });
        */
    }

    /**
     * Initialize conversion tracking
     */
    initConversionTracking() {
        if (!this.hasConsent) return;

        // Set up conversion goals
        this.conversionGoals = {
            tool_usage: 'Tool Used',
            json_processed: 'JSON Processed',
            download_action: 'File Downloaded',
            copy_action: 'Content Copied',
            share_action: 'Content Shared',
            blog_read: 'Blog Article Read',
            contact_form: 'Contact Form Submitted'
        };
    }

    /**
     * Track page view
     */
    trackPageView() {
        const pageData = {
            event: 'page_view',
            page_title: document.title,
            page_location: window.location.href,
            page_path: window.location.pathname,
            timestamp: Date.now(),
            session_id: this.sessionId
        };

        this.trackEvent(pageData);

        // Send to Google Analytics if enabled
        if (this.isEnabled && typeof gtag !== 'undefined') {
            gtag('event', 'page_view', {
                page_title: pageData.page_title,
                page_location: pageData.page_location,
                page_path: pageData.page_path
            });
        }
    }

    /**
     * Track tool usage events
     */
    trackToolUsage(toolName, action, details = {}) {
        const eventData = {
            event: 'tool_usage',
            tool_name: toolName,
            action: action,
            details: details,
            timestamp: Date.now(),
            session_id: this.sessionId
        };

        this.trackEvent(eventData);

        // Send conversion event to Google Analytics
        if (this.isEnabled && typeof gtag !== 'undefined') {
            gtag('event', 'tool_usage', {
                event_category: 'Tools',
                event_label: toolName,
                custom_parameter_1: action,
                value: 1
            });
        }
    }

    /**
     * Track conversion events
     */
    trackConversion(goalType, value = 1, details = {}) {
        const eventData = {
            event: 'conversion',
            goal_type: goalType,
            value: value,
            details: details,
            timestamp: Date.now(),
            session_id: this.sessionId
        };

        this.trackEvent(eventData);

        // Send conversion to Google Analytics
        if (this.isEnabled && typeof gtag !== 'undefined') {
            gtag('event', 'conversion', {
                event_category: 'Conversions',
                event_label: goalType,
                value: value
            });
        }
    }

    /**
     * Track engagement events
     */
    trackEngagement(type, data = {}) {
        const eventData = {
            event: 'engagement',
            type: type,
            data: data,
            timestamp: Date.now(),
            session_id: this.sessionId
        };

        this.trackEvent(eventData);
    }

    /**
     * Generic event tracking
     */
    trackEvent(eventData) {
        if (!this.isEnabled && eventData.event !== 'page_view') {
            return; // Only track page views without consent
        }

        // Add to local events array
        this.events.push(eventData);

        // Limit stored events for privacy
        if (this.events.length > this.maxEvents) {
            this.events = this.events.slice(-this.maxEvents);
        }

        // Store events locally (with consent)
        if (this.hasConsent) {
            try {
                localStorage.setItem('analytics_events', JSON.stringify(this.events.slice(-10)));
            } catch (e) {
                // Ignore storage errors
            }
        }
    }

    /**
     * Set up tool-specific tracking
     */
    setupToolTracking() {
        // Track JSON processing events
        document.addEventListener('json-processed', (e) => {
            this.trackToolUsage(e.detail.tool, 'json_processed', {
                input_size: e.detail.inputSize,
                output_size: e.detail.outputSize,
                processing_time: e.detail.processingTime
            });
        });

        // Track tool interactions
        document.addEventListener('tool-interaction', (e) => {
            this.trackToolUsage(e.detail.tool, e.detail.action, e.detail.data);
        });

        // Track copy actions
        document.addEventListener('copy-action', (e) => {
            this.trackConversion('copy_action', 1, {
                tool: e.detail.tool,
                content_type: e.detail.contentType
            });
        });

        // Track download actions
        document.addEventListener('download-action', (e) => {
            this.trackConversion('download_action', 1, {
                tool: e.detail.tool,
                file_type: e.detail.fileType,
                file_size: e.detail.fileSize
            });
        });
    }

    /**
     * Set up engagement tracking
     */
    setupEngagementTracking() {
        let scrollDepth = 0;
        let timeOnPage = 0;
        let interactions = 0;

        // Track scroll depth
        window.addEventListener('scroll', () => {
            const currentScroll = Math.round((window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100);
            if (currentScroll > scrollDepth) {
                scrollDepth = currentScroll;
                
                // Track milestone scroll depths
                if (scrollDepth >= 25 && scrollDepth < 50) {
                    this.trackEngagement('scroll_depth', { depth: '25%' });
                } else if (scrollDepth >= 50 && scrollDepth < 75) {
                    this.trackEngagement('scroll_depth', { depth: '50%' });
                } else if (scrollDepth >= 75 && scrollDepth < 90) {
                    this.trackEngagement('scroll_depth', { depth: '75%' });
                } else if (scrollDepth >= 90) {
                    this.trackEngagement('scroll_depth', { depth: '90%' });
                }
            }
        });

        // Track time on page
        setInterval(() => {
            timeOnPage += 10;
            
            // Track time milestones
            if (timeOnPage === 30) {
                this.trackEngagement('time_on_page', { duration: '30s' });
            } else if (timeOnPage === 60) {
                this.trackEngagement('time_on_page', { duration: '1m' });
            } else if (timeOnPage === 180) {
                this.trackEngagement('time_on_page', { duration: '3m' });
            } else if (timeOnPage === 300) {
                this.trackEngagement('time_on_page', { duration: '5m' });
            }
        }, 10000);

        // Track user interactions
        ['click', 'keydown', 'touchstart'].forEach(eventType => {
            document.addEventListener(eventType, () => {
                interactions++;
                if (interactions === 1) {
                    this.trackEngagement('first_interaction', { type: eventType });
                }
            }, { once: true });
        });

        // Track page exit
        window.addEventListener('beforeunload', () => {
            this.trackEngagement('page_exit', {
                time_on_page: timeOnPage,
                scroll_depth: scrollDepth,
                interactions: interactions
            });
        });
    }

    /**
     * Get analytics summary (for debugging)
     */
    getSummary() {
        return {
            isEnabled: this.isEnabled,
            hasConsent: this.hasConsent,
            sessionId: this.sessionId,
            eventsCount: this.events.length,
            timeActive: Date.now() - this.startTime
        };
    }
}

/**
 * Cookie Consent Manager for GDPR Compliance
 */
class CookieConsentManager {
    constructor() {
        this.consentBanner = null;
        this.analytics = null;
        this.init();
    }

    init() {
        // Check if consent has already been given
        const hasConsent = this.getStoredConsent();
        
        if (hasConsent === null) {
            // Show consent banner if no preference stored
            this.showConsentBanner();
        }
    }

    getStoredConsent() {
        try {
            const consent = localStorage.getItem('analytics_consent');
            return consent === null ? null : consent === 'true';
        } catch (e) {
            return null;
        }
    }

    showConsentBanner() {
        // Create consent banner HTML
        const bannerHTML = `
            <div id="cookie-consent-banner" class="fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 shadow-lg">
                <div class="max-w-7xl mx-auto px-6 py-4">
                    <div class="flex flex-col md:flex-row items-center justify-between gap-4">
                        <div class="flex-1">
                            <p class="text-sm text-slate-600 dark:text-slate-300">
                                We use cookies and analytics to improve your experience and understand how our tools are used. 
                                <a href="pages/privacy.html" class="text-blue-600 dark:text-blue-400 hover:underline">Learn more</a>
                            </p>
                        </div>
                        <div class="flex gap-3">
                            <button id="consent-decline" class="px-4 py-2 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors">
                                Decline
                            </button>
                            <button id="consent-accept" class="px-6 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors">
                                Accept
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Add banner to page
        document.body.insertAdjacentHTML('beforeend', bannerHTML);
        this.consentBanner = document.getElementById('cookie-consent-banner');

        // Add event listeners
        document.getElementById('consent-accept').addEventListener('click', () => {
            this.setConsent(true);
            this.hideConsentBanner();
        });

        document.getElementById('consent-decline').addEventListener('click', () => {
            this.setConsent(false);
            this.hideConsentBanner();
        });
    }

    hideConsentBanner() {
        if (this.consentBanner) {
            this.consentBanner.remove();
            this.consentBanner = null;
        }
    }

    setConsent(hasConsent) {
        try {
            localStorage.setItem('analytics_consent', hasConsent.toString());
            localStorage.setItem('consent_timestamp', Date.now().toString());
        } catch (e) {
            console.warn('Unable to store consent preference');
        }

        // Update analytics instance if it exists
        if (window.analyticsInstance) {
            window.analyticsInstance.setConsent(hasConsent);
        }
    }
}

/**
 * AdSense Integration Helper
 */
class AdSenseHelper {
    constructor() {
        this.isEnabled = false;
        this.adSlots = new Map();
    }

    /**
     * Initialize AdSense (placeholder for actual implementation)
     */
    init() {
        // AdSense initialization will be added here when approved
        
        /*
        PLACEHOLDER FOR ADSENSE CODE:
        
        // Load AdSense script
        const script = document.createElement('script');
        script.async = true;
        script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXX';
        script.crossOrigin = 'anonymous';
        document.head.appendChild(script);
        
        // Initialize AdSense
        (adsbygoogle = window.adsbygoogle || []).push({});
        */
    }

    /**
     * Register ad slot for tracking
     */
    registerAdSlot(slotId, size, position) {
        this.adSlots.set(slotId, {
            size: size,
            position: position,
            loaded: false,
            clicked: false
        });
    }

    /**
     * Track ad performance (when AdSense is active)
     */
    trackAdPerformance(slotId, event) {
        if (this.adSlots.has(slotId)) {
            const slot = this.adSlots.get(slotId);
            slot[event] = true;
            
            // Track with analytics if available
            if (window.analyticsInstance) {
                window.analyticsInstance.trackEvent({
                    event: 'ad_interaction',
                    slot_id: slotId,
                    event_type: event,
                    timestamp: Date.now()
                });
            }
        }
    }
}

// Initialize analytics system when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Initialize privacy-first analytics
    window.analyticsInstance = new PrivacyFirstAnalytics();
    
    // Initialize cookie consent manager
    window.consentManager = new CookieConsentManager();
    
    // Initialize AdSense helper
    window.adSenseHelper = new AdSenseHelper();
    
    // Make analytics functions globally available for easy integration
    window.trackToolUsage = (tool, action, details) => {
        if (window.analyticsInstance) {
            window.analyticsInstance.trackToolUsage(tool, action, details);
        }
    };
    
    window.trackConversion = (goalType, value, details) => {
        if (window.analyticsInstance) {
            window.analyticsInstance.trackConversion(goalType, value, details);
        }
    };
    
    window.trackEngagement = (type, data) => {
        if (window.analyticsInstance) {
            window.analyticsInstance.trackEngagement(type, data);
        }
    };
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        PrivacyFirstAnalytics,
        CookieConsentManager,
        AdSenseHelper
    };
}