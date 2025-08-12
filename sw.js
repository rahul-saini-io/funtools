/**
 * Service Worker for FunTools JSON Website
 * Provides offline functionality and intelligent caching
 */

const CACHE_NAME = 'funtools-v1.0.0';
const STATIC_CACHE = 'funtools-static-v1.0.0';
const DYNAMIC_CACHE = 'funtools-dynamic-v1.0.0';

// Assets to cache immediately
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/assets/css/modern-styles.min.css',
    '/assets/js/shared.min.js',
    '/assets/js/json-tools.min.js',
    '/assets/js/lazy-loading.js',
    '/components/header.html',
    '/components/footer.html',
    '/json-formatter.html',
    '/json-validator.html',
    '/json-beautifier.html',
    '/json-minifier.html',
    '/json-tree-viewer.html',
    '/json-to-xml.html',
    '/json-to-csv.html',
    '/json-to-yaml.html',
    '/xml-to-json.html',
    '/json-escape.html',
    '/json-sorter.html',
    '/json-diff.html',
    '/json-editor.html',
    '/json-analyzer.html'
];

// Assets to cache on demand
const DYNAMIC_ASSETS = [
    '/blog/',
    '/pages/',
    '/assets/images/'
];

// Network-first resources (always try network first)
const NETWORK_FIRST = [
    '/api/',
    '/analytics/',
    '/ads/'
];

// Cache-first resources (serve from cache if available)
const CACHE_FIRST = [
    '/assets/css/',
    '/assets/js/',
    '/assets/images/',
    '/assets/fonts/'
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
    console.log('Service Worker: Installing...');
    
    event.waitUntil(
        caches.open(STATIC_CACHE)
            .then((cache) => {
                console.log('Service Worker: Caching static assets');
                return cache.addAll(STATIC_ASSETS);
            })
            .then(() => {
                console.log('Service Worker: Static assets cached');
                return self.skipWaiting(); // Activate immediately
            })
            .catch((error) => {
                console.error('Service Worker: Failed to cache static assets', error);
            })
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
    console.log('Service Worker: Activating...');
    
    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((cacheName) => {
                        if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
                            console.log('Service Worker: Deleting old cache', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            })
            .then(() => {
                console.log('Service Worker: Activated');
                return self.clients.claim(); // Take control immediately
            })
    );
});

// Fetch event - handle requests with different strategies
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);
    
    // Skip non-GET requests
    if (request.method !== 'GET') {
        return;
    }
    
    // Skip external requests
    if (url.origin !== location.origin) {
        return;
    }
    
    // Determine caching strategy based on request
    if (shouldUseNetworkFirst(request.url)) {
        event.respondWith(networkFirstStrategy(request));
    } else if (shouldUseCacheFirst(request.url)) {
        event.respondWith(cacheFirstStrategy(request));
    } else {
        event.respondWith(staleWhileRevalidateStrategy(request));
    }
});

// Network-first strategy (for dynamic content)
async function networkFirstStrategy(request) {
    try {
        // Try network first
        const networkResponse = await fetch(request);
        
        if (networkResponse.ok) {
            // Cache successful responses
            const cache = await caches.open(DYNAMIC_CACHE);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
    } catch (error) {
        // Network failed, try cache
        console.log('Service Worker: Network failed, trying cache for', request.url);
        const cachedResponse = await caches.match(request);
        
        if (cachedResponse) {
            return cachedResponse;
        }
        
        // Return offline page for HTML requests
        if (request.headers.get('accept').includes('text/html')) {
            return caches.match('/offline.html') || createOfflineResponse();
        }
        
        throw error;
    }
}

// Cache-first strategy (for static assets)
async function cacheFirstStrategy(request) {
    // Try cache first
    const cachedResponse = await caches.match(request);
    
    if (cachedResponse) {
        // Update cache in background
        updateCacheInBackground(request);
        return cachedResponse;
    }
    
    // Cache miss, fetch from network
    try {
        const networkResponse = await fetch(request);
        
        if (networkResponse.ok) {
            const cache = await caches.open(STATIC_CACHE);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
    } catch (error) {
        console.error('Service Worker: Failed to fetch', request.url, error);
        throw error;
    }
}

// Stale-while-revalidate strategy (for most content)
async function staleWhileRevalidateStrategy(request) {
    const cachedResponse = await caches.match(request);
    
    // Always try to update cache in background
    const networkResponsePromise = fetch(request)
        .then((networkResponse) => {
            if (networkResponse.ok) {
                const cache = caches.open(DYNAMIC_CACHE);
                cache.then(c => c.put(request, networkResponse.clone()));
            }
            return networkResponse;
        })
        .catch((error) => {
            console.log('Service Worker: Background update failed for', request.url);
            return null;
        });
    
    // Return cached version immediately if available
    if (cachedResponse) {
        return cachedResponse;
    }
    
    // No cached version, wait for network
    try {
        const networkResponse = await networkResponsePromise;
        if (networkResponse) {
            return networkResponse;
        }
    } catch (error) {
        // Network failed and no cache
        if (request.headers.get('accept').includes('text/html')) {
            return createOfflineResponse();
        }
        throw error;
    }
    
    // Fallback
    return createOfflineResponse();
}

// Update cache in background
async function updateCacheInBackground(request) {
    try {
        const networkResponse = await fetch(request);
        if (networkResponse.ok) {
            const cache = await caches.open(STATIC_CACHE);
            await cache.put(request, networkResponse);
        }
    } catch (error) {
        console.log('Service Worker: Background cache update failed for', request.url);
    }
}

// Helper functions to determine caching strategy
function shouldUseNetworkFirst(url) {
    return NETWORK_FIRST.some(pattern => url.includes(pattern));
}

function shouldUseCacheFirst(url) {
    return CACHE_FIRST.some(pattern => url.includes(pattern));
}

// Create offline response
function createOfflineResponse() {
    const offlineHTML = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Offline - FunTools</title>
            <style>
                body {
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    margin: 0;
                    padding: 0;
                    min-height: 100vh;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    text-align: center;
                }
                .offline-container {
                    max-width: 500px;
                    padding: 2rem;
                }
                .offline-icon {
                    font-size: 4rem;
                    margin-bottom: 1rem;
                }
                .offline-title {
                    font-size: 2rem;
                    font-weight: bold;
                    margin-bottom: 1rem;
                }
                .offline-message {
                    font-size: 1.1rem;
                    margin-bottom: 2rem;
                    opacity: 0.9;
                }
                .offline-button {
                    background: rgba(255, 255, 255, 0.2);
                    border: 2px solid rgba(255, 255, 255, 0.3);
                    color: white;
                    padding: 0.75rem 1.5rem;
                    border-radius: 0.5rem;
                    font-size: 1rem;
                    cursor: pointer;
                    transition: all 0.3s ease;
                }
                .offline-button:hover {
                    background: rgba(255, 255, 255, 0.3);
                    border-color: rgba(255, 255, 255, 0.5);
                }
                .cached-tools {
                    margin-top: 2rem;
                    text-align: left;
                }
                .cached-tools h3 {
                    margin-bottom: 1rem;
                }
                .cached-tools ul {
                    list-style: none;
                    padding: 0;
                }
                .cached-tools li {
                    margin: 0.5rem 0;
                }
                .cached-tools a {
                    color: rgba(255, 255, 255, 0.9);
                    text-decoration: none;
                    padding: 0.25rem 0;
                    display: block;
                    border-radius: 0.25rem;
                    transition: background 0.2s ease;
                }
                .cached-tools a:hover {
                    background: rgba(255, 255, 255, 0.1);
                    padding-left: 0.5rem;
                }
            </style>
        </head>
        <body>
            <div class="offline-container">
                <div class="offline-icon">📱</div>
                <h1 class="offline-title">You're Offline</h1>
                <p class="offline-message">
                    No internet connection detected. Don't worry - you can still use our JSON tools!
                </p>
                <button class="offline-button" onclick="window.location.reload()">
                    Try Again
                </button>
                
                <div class="cached-tools">
                    <h3>Available Tools (Cached):</h3>
                    <ul>
                        <li><a href="/json-formatter.html">JSON Formatter</a></li>
                        <li><a href="/json-validator.html">JSON Validator</a></li>
                        <li><a href="/json-beautifier.html">JSON Beautifier</a></li>
                        <li><a href="/json-minifier.html">JSON Minifier</a></li>
                        <li><a href="/json-tree-viewer.html">JSON Tree Viewer</a></li>
                        <li><a href="/json-to-xml.html">JSON to XML</a></li>
                        <li><a href="/json-to-csv.html">JSON to CSV</a></li>
                        <li><a href="/json-escape.html">JSON Escape/Unescape</a></li>
                    </ul>
                </div>
            </div>
        </body>
        </html>
    `;
    
    return new Response(offlineHTML, {
        status: 200,
        statusText: 'OK',
        headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-cache'
        }
    });
}

// Handle background sync for analytics and usage data
self.addEventListener('sync', (event) => {
    if (event.tag === 'background-sync-analytics') {
        event.waitUntil(syncAnalytics());
    }
});

// Sync analytics data when back online
async function syncAnalytics() {
    try {
        // Get stored analytics data
        const analyticsData = await getStoredAnalytics();
        
        if (analyticsData && analyticsData.length > 0) {
            // Send to analytics endpoint when online
            await fetch('/api/analytics', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(analyticsData)
            });
            
            // Clear stored data after successful sync
            await clearStoredAnalytics();
        }
    } catch (error) {
        console.log('Service Worker: Analytics sync failed', error);
    }
}

// Helper functions for analytics storage
async function getStoredAnalytics() {
    // Implementation would depend on IndexedDB or other storage
    return [];
}

async function clearStoredAnalytics() {
    // Implementation would depend on IndexedDB or other storage
}

// Handle push notifications (for future use)
self.addEventListener('push', (event) => {
    if (event.data) {
        const data = event.data.json();
        
        const options = {
            body: data.body,
            icon: '/assets/images/icon-192x192.png',
            badge: '/assets/images/badge-72x72.png',
            vibrate: [100, 50, 100],
            data: {
                dateOfArrival: Date.now(),
                primaryKey: data.primaryKey
            },
            actions: [
                {
                    action: 'explore',
                    title: 'Explore Tools',
                    icon: '/assets/images/checkmark.png'
                },
                {
                    action: 'close',
                    title: 'Close',
                    icon: '/assets/images/xmark.png'
                }
            ]
        };
        
        event.waitUntil(
            self.registration.showNotification(data.title, options)
        );
    }
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    
    if (event.action === 'explore') {
        event.waitUntil(
            clients.openWindow('/')
        );
    }
});

// Periodic background sync for cache updates
self.addEventListener('periodicsync', (event) => {
    if (event.tag === 'cache-update') {
        event.waitUntil(updateCaches());
    }
});

// Update caches periodically
async function updateCaches() {
    try {
        const cache = await caches.open(STATIC_CACHE);
        const requests = await cache.keys();
        
        // Update each cached resource
        await Promise.all(
            requests.map(async (request) => {
                try {
                    const response = await fetch(request);
                    if (response.ok) {
                        await cache.put(request, response);
                    }
                } catch (error) {
                    console.log('Service Worker: Failed to update cache for', request.url);
                }
            })
        );
    } catch (error) {
        console.log('Service Worker: Cache update failed', error);
    }
}

// Message handling for communication with main thread
self.addEventListener('message', (event) => {
    if (event.data && event.data.type) {
        switch (event.data.type) {
            case 'SKIP_WAITING':
                self.skipWaiting();
                break;
            case 'GET_CACHE_SIZE':
                getCacheSize().then(size => {
                    event.ports[0].postMessage({ size });
                });
                break;
            case 'CLEAR_CACHE':
                clearAllCaches().then(() => {
                    event.ports[0].postMessage({ success: true });
                });
                break;
            case 'FORCE_UPDATE':
                updateCaches().then(() => {
                    event.ports[0].postMessage({ success: true });
                });
                break;
        }
    }
});

// Get total cache size
async function getCacheSize() {
    const cacheNames = await caches.keys();
    let totalSize = 0;
    
    for (const cacheName of cacheNames) {
        const cache = await caches.open(cacheName);
        const requests = await cache.keys();
        
        for (const request of requests) {
            const response = await cache.match(request);
            if (response) {
                const blob = await response.blob();
                totalSize += blob.size;
            }
        }
    }
    
    return totalSize;
}

// Clear all caches
async function clearAllCaches() {
    const cacheNames = await caches.keys();
    await Promise.all(
        cacheNames.map(cacheName => caches.delete(cacheName))
    );
}

console.log('Service Worker: Script loaded');