// Flash-Lite Browser Service Worker
// Provides offline capability, caches HTML content, persists Reading List and Local Annotations in IndexedDB across browser sessions.

const STATIC_CACHE_NAME = 'flash-lite-static-v2';
const HTML_PAGES_CACHE_NAME = 'flash-lite-history-pages-v2';
const DB_NAME = 'flashlite_offline_db';
const DB_VERSION = 2;
const STORE_READING_LIST = 'reading_list';
const STORE_ANNOTATIONS = 'page_annotations';

const STATIC_ASSETS_TO_PRECACHE = [
  '/',
  '/index.html',
  '/index.css',
  '/index.tsx',
  '/metadata.json',
];

// Open / Upgrade IndexedDB for durable Reading List & Local Annotations persistence
function openDatabase() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      return reject(new Error('IndexedDB not supported in this environment'));
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_READING_LIST)) {
        const store = db.createObjectStore(STORE_READING_LIST, { keyPath: 'id' });
        store.createIndex('key', 'key', { unique: false });
        store.createIndex('pinnedAt', 'pinnedAt', { unique: false });
        store.createIndex('title', 'title', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_ANNOTATIONS)) {
        const annStore = db.createObjectStore(STORE_ANNOTATIONS, { keyPath: 'pageKey' });
        annStore.createIndex('updatedAt', 'updatedAt', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// ----------------------------------------------------
// INDEXEDDB HELPERS: LOCAL ANNOTATIONS
// ----------------------------------------------------
async function idbSaveAnnotations(pageKey, annotations) {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_ANNOTATIONS, 'readwrite');
      const store = tx.objectStore(STORE_ANNOTATIONS);
      const record = {
        pageKey,
        annotations: Array.isArray(annotations) ? annotations : [],
        updatedAt: Date.now(),
      };
      const req = store.put(record);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error('[SW IDB] Error saving annotations:', err);
    return false;
  }
}

async function idbGetAnnotations(pageKey) {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_ANNOTATIONS, 'readonly');
      const store = tx.objectStore(STORE_ANNOTATIONS);
      const req = store.get(pageKey);
      req.onsuccess = () => {
        const record = req.result;
        resolve(record ? record.annotations || [] : []);
      };
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error('[SW IDB] Error getting annotations for page:', err);
    return [];
  }
}

async function idbGetAllAnnotations() {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_ANNOTATIONS, 'readonly');
      const store = tx.objectStore(STORE_ANNOTATIONS);
      const req = store.getAll();
      req.onsuccess = () => {
        resolve(req.result || []);
      };
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error('[SW IDB] Error getting all annotations:', err);
    return [];
  }
}

async function idbDeleteAnnotation(pageKey, annotationId) {
  try {
    const existing = await idbGetAnnotations(pageKey);
    const filtered = existing.filter(a => a.id !== annotationId);
    return await idbSaveAnnotations(pageKey, filtered);
  } catch (err) {
    console.error('[SW IDB] Error deleting annotation:', err);
    return false;
  }
}

async function idbClearAllAnnotations() {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_ANNOTATIONS, 'readwrite');
      const store = tx.objectStore(STORE_ANNOTATIONS);
      const req = store.clear();
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error('[SW IDB] Error clearing all annotations:', err);
    return false;
  }
}

// IndexedDB Helper: Save or update item
async function idbSaveReadingListItem(item) {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_READING_LIST, 'readwrite');
      const store = tx.objectStore(STORE_READING_LIST);
      const req = store.put(item);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error('[SW IDB] Error saving reading list item:', err);
    return false;
  }
}

// IndexedDB Helper: Get all reading list items sorted by pinnedAt descending
async function idbGetReadingList() {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_READING_LIST, 'readonly');
      const store = tx.objectStore(STORE_READING_LIST);
      const req = store.getAll();
      req.onsuccess = () => {
        const items = req.result || [];
        items.sort((a, b) => (b.pinnedAt || 0) - (a.pinnedAt || 0));
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error('[SW IDB] Error getting reading list:', err);
    return [];
  }
}

// IndexedDB Helper: Delete item
async function idbDeleteReadingListItem(id) {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_READING_LIST, 'readwrite');
      const store = tx.objectStore(STORE_READING_LIST);
      const req = store.delete(id);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error('[SW IDB] Error deleting reading list item:', err);
    return false;
  }
}

// IndexedDB Helper: Clear all items
async function idbClearReadingList() {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_READING_LIST, 'readwrite');
      const store = tx.objectStore(STORE_READING_LIST);
      const req = store.clear();
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error('[SW IDB] Error clearing reading list:', err);
    return false;
  }
}

// IndexedDB Helper: Update scroll progress
async function idbUpdateReadingListScroll(id, scrollPercentage, scrollPosition) {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_READING_LIST, 'readwrite');
      const store = tx.objectStore(STORE_READING_LIST);
      const getReq = store.get(id);
      getReq.onsuccess = () => {
        const item = getReq.result;
        if (!item) return resolve(false);
        item.scrollPercentage = typeof scrollPercentage === 'number' ? scrollPercentage : item.scrollPercentage;
        if (typeof scrollPosition === 'number') {
          item.scrollPosition = scrollPosition;
        }
        const putReq = store.put(item);
        putReq.onsuccess = () => resolve(true);
        putReq.onerror = () => reject(putReq.error);
      };
      getReq.onerror = () => reject(getReq.error);
    });
  } catch (err) {
    console.error('[SW IDB] Error updating scroll position:', err);
    return false;
  }
}

// Install Event: Pre-cache basic application shell and activate immediately
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS_TO_PRECACHE).catch((err) => {
        console.warn('[ServiceWorker] Pre-cache non-fatal warning:', err);
      });
    }).then(() => {
      // Also ensure DB is initialized
      return openDatabase().catch(() => {});
    }).then(() => {
      return self.skipWaiting();
    })
  );
});

// Activate Event: Clean up legacy caches and take control of all clients
self.addEventListener('activate', (event) => {
  const allowedCaches = [STATIC_CACHE_NAME, HTML_PAGES_CACHE_NAME];
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (!allowedCaches.includes(cacheName)) {
            console.log('[ServiceWorker] Removing outdated cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      return openDatabase().catch(() => {});
    }).then(() => {
      return self.clients.claim();
    })
  );
});

// Helper: Normalize URL key for a cached history page
function getCacheKeyForPage(page) {
  if (page.key) return page.key;
  const sitename = page.breadcrumb?.sitename || page.sitename || 'page';
  const pageName = page.breadcrumb?.page || page.page || 'home';
  const prompt = page.prompt || `${sitename} ${pageName}`;
  const safeName = encodeURIComponent(`${sitename}_${pageName}_${prompt}`.replace(/[\s/]/g, '_').slice(0, 100));
  return `/_cached_pages/${safeName}`;
}

// Store a single page HTML in the dedicated HTML_PAGES_CACHE_NAME cache
async function cachePageHtml(pageData) {
  if (!pageData || !pageData.html) return false;
  try {
    const cache = await caches.open(HTML_PAGES_CACHE_NAME);
    const key = getCacheKeyForPage(pageData);
    
    const headers = new Headers({
      'Content-Type': 'text/html; charset=utf-8',
      'X-FlashLite-Cached': 'true',
      'X-FlashLite-Sitename': encodeURIComponent(pageData.breadcrumb?.sitename || pageData.sitename || ''),
      'X-FlashLite-Page': encodeURIComponent(pageData.breadcrumb?.page || pageData.page || ''),
      'X-FlashLite-Prompt': encodeURIComponent(pageData.prompt || ''),
      'X-FlashLite-Timestamp': String(pageData.timestamp || Date.now()),
      'X-FlashLite-Tokens': JSON.stringify(pageData.tokenCount || { input: 0, output: 0 }),
      'X-FlashLite-Grounding': JSON.stringify(pageData.groundingSources || []),
      'X-FlashLite-Annotations': JSON.stringify(pageData.annotations || [])
    });

    const response = new Response(pageData.html, {
      status: 200,
      statusText: 'OK (From Flash-Lite Service Worker Cache)',
      headers: headers
    });

    await cache.put(new Request(key), response);

    // Also store a secondary lookup key by prompt
    if (pageData.prompt) {
      const promptKey = `/_cached_prompts/${encodeURIComponent(pageData.prompt.trim().toLowerCase())}`;
      const promptResponse = response.clone();
      await cache.put(new Request(promptKey), promptResponse);
    }

    return true;
  } catch (err) {
    console.error('[ServiceWorker] Error caching page HTML:', err);
    return false;
  }
}

// Fetch all cached pages metadata
async function getCachedPagesMetadata() {
  try {
    const cache = await caches.open(HTML_PAGES_CACHE_NAME);
    const requests = await cache.keys();
    const results = [];

    for (const req of requests) {
      if (req.url.includes('/_cached_pages/')) {
        const res = await cache.match(req);
        if (res) {
          const sitename = decodeURIComponent(res.headers.get('X-FlashLite-Sitename') || '');
          const page = decodeURIComponent(res.headers.get('X-FlashLite-Page') || '');
          const prompt = decodeURIComponent(res.headers.get('X-FlashLite-Prompt') || '');
          const timestamp = parseInt(res.headers.get('X-FlashLite-Timestamp') || '0', 10);
          let tokenCount = null;
          try {
            tokenCount = JSON.parse(res.headers.get('X-FlashLite-Tokens') || 'null');
          } catch {}
          let annotations = [];
          try {
            annotations = JSON.parse(res.headers.get('X-FlashLite-Annotations') || '[]');
          } catch {}
          
          results.push({
            url: req.url,
            sitename: sitename || 'Site',
            page: page || 'Home',
            prompt: prompt || 'Generated Page',
            timestamp: timestamp || Date.now(),
            tokenCount,
            annotations
          });
        }
      }
    }
    return results.sort((a, b) => b.timestamp - a.timestamp);
  } catch (e) {
    console.error('[ServiceWorker] Failed to list cached pages:', e);
    return [];
  }
}

// Fetch Event Handler: Intercept requests, provide cached pages and offline resiliency
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // 1. Direct request to cached page URL endpoint (/_cached_pages/ or /_cached_prompts/)
  if (url.pathname.startsWith('/_cached_pages/') || url.pathname.startsWith('/_cached_prompts/')) {
    event.respondWith(
      caches.open(HTML_PAGES_CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(event.request);
        if (cached) return cached;
        return new Response('<h1>Page not found in offline cache</h1>', {
          status: 404,
          headers: { 'Content-Type': 'text/html' }
        });
      })
    );
    return;
  }

  // 2. Navigation or HTML document requests (Stale-While-Revalidate / Network-First with Cache fallback)
  if (event.request.mode === 'navigate' || event.request.destination === 'document') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response.status === 200) {
            const clone = response.clone();
            caches.open(STATIC_CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(async () => {
          // Offline fallback
          const cached = await caches.match(event.request);
          if (cached) return cached;
          const fallback = await caches.match('/index.html');
          if (fallback) return fallback;
          return new Response(
            `<!DOCTYPE html><html><head><title>Offline - Flash-Lite Browser</title><style>body{background:#000;color:#fff;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;}</style></head><body><div style="text-align:center"><h2>You are currently offline</h2><p>Previously navigated pages are available in your history cache and Reading List.</p></div></body></html>`,
            { headers: { 'Content-Type': 'text/html' } }
          );
        })
    );
    return;
  }

  // 3. Static assets (scripts, fonts, styles, images)
  if (
    url.origin === self.location.origin ||
    url.hostname.includes('fonts.googleapis.com') ||
    url.hostname.includes('fonts.gstatic.com') ||
    url.hostname.includes('cdn.tailwindcss.com')
  ) {
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        if (cachedResponse) {
          fetch(event.request)
            .then((networkResponse) => {
              if (networkResponse && networkResponse.status === 200) {
                caches.open(STATIC_CACHE_NAME).then((cache) => {
                  cache.put(event.request, networkResponse);
                });
              }
            })
            .catch(() => {});
          return cachedResponse;
        }

        return fetch(event.request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              const responseToCache = networkResponse.clone();
              caches.open(STATIC_CACHE_NAME).then((cache) => {
                cache.put(event.request, responseToCache);
              });
            }
            return networkResponse;
          })
          .catch(() => {
            return new Response('', { status: 408, statusText: 'Offline' });
          });
      })
    );
    return;
  }

  // Default fetch behavior
  event.respondWith(
    fetch(event.request).catch(async (err) => {
      const cached = await caches.match(event.request);
      if (cached) return cached;
      throw err;
    })
  );
});

// Message Event: Communication between App, IndexedDB, and Service Worker
self.addEventListener('message', async (event) => {
  const data = event.data;
  if (!data || !data.type) return;

  switch (data.type) {
    // ----------------------------------------------------
    // READING LIST INDEXEDDB OPERATIONS
    // ----------------------------------------------------
    case 'SAVE_READING_LIST_ITEM': {
      let success = false;
      if (data.item) {
        success = await idbSaveReadingListItem(data.item);
        // Also cache HTML in offline cache
        if (data.item.page) {
          await cachePageHtml(data.item.page);
        }
      }
      if (event.ports && event.ports[0]) {
        event.ports[0].postMessage({ success, type: 'SAVE_READING_LIST_RESULT', id: data.item?.id });
      }
      break;
    }

    case 'GET_READING_LIST': {
      const items = await idbGetReadingList();
      if (event.ports && event.ports[0]) {
        event.ports[0].postMessage({ success: true, items, type: 'READING_LIST_DATA' });
      }
      break;
    }

    case 'REMOVE_READING_LIST_ITEM': {
      const success = await idbDeleteReadingListItem(data.id);
      if (event.ports && event.ports[0]) {
        event.ports[0].postMessage({ success, type: 'REMOVE_READING_LIST_RESULT', id: data.id });
      }
      break;
    }

    case 'CLEAR_READING_LIST': {
      const success = await idbClearReadingList();
      if (event.ports && event.ports[0]) {
        event.ports[0].postMessage({ success, type: 'CLEAR_READING_LIST_RESULT' });
      }
      break;
    }

    case 'UPDATE_READING_LIST_SCROLL': {
      const success = await idbUpdateReadingListScroll(data.id, data.scrollPercentage, data.scrollPosition);
      if (event.ports && event.ports[0]) {
        event.ports[0].postMessage({ success, type: 'UPDATE_READING_LIST_SCROLL_RESULT' });
      }
      break;
    }

    // ----------------------------------------------------
    // LOCAL ANNOTATIONS INDEXEDDB OPERATIONS
    // ----------------------------------------------------
    case 'SAVE_PAGE_ANNOTATIONS': {
      let success = false;
      if (data.pageKey) {
        success = await idbSaveAnnotations(data.pageKey, data.annotations || []);
      }
      if (event.ports && event.ports[0]) {
        event.ports[0].postMessage({ success, type: 'SAVE_PAGE_ANNOTATIONS_RESULT', pageKey: data.pageKey });
      }
      break;
    }

    case 'GET_PAGE_ANNOTATIONS': {
      const annotations = data.pageKey ? await idbGetAnnotations(data.pageKey) : [];
      if (event.ports && event.ports[0]) {
        event.ports[0].postMessage({ success: true, annotations, pageKey: data.pageKey, type: 'PAGE_ANNOTATIONS_DATA' });
      }
      break;
    }

    case 'GET_ALL_ANNOTATIONS': {
      const allRecords = await idbGetAllAnnotations();
      if (event.ports && event.ports[0]) {
        event.ports[0].postMessage({ success: true, records: allRecords, type: 'ALL_ANNOTATIONS_DATA' });
      }
      break;
    }

    case 'DELETE_PAGE_ANNOTATION': {
      let success = false;
      if (data.pageKey && data.annotationId) {
        success = await idbDeleteAnnotation(data.pageKey, data.annotationId);
      }
      if (event.ports && event.ports[0]) {
        event.ports[0].postMessage({ success, type: 'DELETE_PAGE_ANNOTATION_RESULT' });
      }
      break;
    }

    case 'CLEAR_ALL_ANNOTATIONS': {
      const success = await idbClearAllAnnotations();
      if (event.ports && event.ports[0]) {
        event.ports[0].postMessage({ success, type: 'CLEAR_ALL_ANNOTATIONS_RESULT' });
      }
      break;
    }

    // ----------------------------------------------------
    // CACHE STORAGE OPERATIONS
    // ----------------------------------------------------
    case 'CACHE_PAGE_HTML': {
      const success = await cachePageHtml(data.page);
      if (event.ports && event.ports[0]) {
        event.ports[0].postMessage({ success, type: 'CACHE_PAGE_RESULT', key: getCacheKeyForPage(data.page) });
      }
      break;
    }

    case 'SYNC_HISTORY_STACK': {
      if (Array.isArray(data.history)) {
        let count = 0;
        for (const page of data.history) {
          const ok = await cachePageHtml(page);
          if (ok) count++;
        }
        if (event.ports && event.ports[0]) {
          event.ports[0].postMessage({ success: true, count, type: 'SYNC_HISTORY_RESULT' });
        }
      }
      break;
    }

    case 'GET_CACHED_PAGES': {
      const pages = await getCachedPagesMetadata();
      if (event.ports && event.ports[0]) {
        event.ports[0].postMessage({ success: true, pages, type: 'CACHED_PAGES_LIST' });
      }
      break;
    }

    case 'GET_PAGE_HTML_BY_PROMPT': {
      const prompt = data.prompt ? data.prompt.trim().toLowerCase() : '';
      let html = null;
      try {
        const cache = await caches.open(HTML_PAGES_CACHE_NAME);
        const promptKey = `/_cached_prompts/${encodeURIComponent(prompt)}`;
        const res = await cache.match(new Request(promptKey));
        if (res) {
          html = await res.text();
        }
      } catch (e) {
        console.error('[ServiceWorker] Error looking up cached page by prompt:', e);
      }
      if (event.ports && event.ports[0]) {
        event.ports[0].postMessage({ success: !!html, html, type: 'PAGE_HTML_RESULT' });
      }
      break;
    }

    case 'CLEAR_HISTORY_CACHE': {
      try {
        await caches.delete(HTML_PAGES_CACHE_NAME);
        if (event.ports && event.ports[0]) {
          event.ports[0].postMessage({ success: true, type: 'CLEAR_HISTORY_RESULT' });
        }
      } catch (e) {
        if (event.ports && event.ports[0]) {
          event.ports[0].postMessage({ success: false, error: String(e) });
        }
      }
      break;
    }

    case 'PING': {
      const pages = await getCachedPagesMetadata();
      const readingList = await idbGetReadingList();
      if (event.ports && event.ports[0]) {
        event.ports[0].postMessage({
          status: 'ACTIVE',
          version: '2.1.0',
          cachedPagesCount: pages.length,
          readingListCount: readingList.length,
          timestamp: Date.now()
        });
      }
      break;
    }

    case 'SKIP_WAITING': {
      self.skipWaiting();
      break;
    }

    default:
      break;
  }
});
