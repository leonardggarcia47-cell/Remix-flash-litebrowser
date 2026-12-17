import { Page, ReadingListItem, PageAnnotation } from '../types';

export interface ServiceWorkerStatus {
  isRegistered: boolean;
  isActive: boolean;
  isOnline: boolean;
  cachedPagesCount: number;
  readingListCount: number;
  annotationsCount: number;
  lastSyncTime: number | null;
}

export interface CachedPageItem {
  url: string;
  sitename: string;
  page: string;
  prompt: string;
  timestamp: number;
  tokenCount?: { input: number; output: number } | null;
  annotations?: PageAnnotation[];
}

const HTML_PAGES_CACHE_NAME = 'flash-lite-history-pages-v2';
const DB_NAME = 'flashlite_offline_db';
const DB_VERSION = 3;
const STORE_READING_LIST = 'reading_list';
const STORE_ANNOTATIONS = 'page_annotations';
const STORE_SESSION_STATE = 'session_autosave_state';
const LOCAL_STORAGE_ANNOTATIONS_KEY = 'flashlite_annotations_backup_v2';
const LOCAL_STORAGE_SESSION_BACKUP_KEY = 'flashlite_session_backup_v3';

export interface SerializedSessionState {
  id: string;
  tabs: any[];
  activeTabIndex: number;
  annotationsMap: Record<string, PageAnnotation[]>;
  timestamp: number;
  autoSaveCount?: number;
}

class ServiceWorkerManager {
  private registration: ServiceWorkerRegistration | null = null;
  private status: ServiceWorkerStatus = {
    isRegistered: false,
    isActive: false,
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    cachedPagesCount: 0,
    readingListCount: 0,
    annotationsCount: 0,
    lastSyncTime: null,
  };
  private listeners: Set<(status: ServiceWorkerStatus) => void> = new Set();
  private readingListListeners: Set<(items: ReadingListItem[]) => void> = new Set();
  private annotationsListeners: Set<(data: { [pageKey: string]: PageAnnotation[] }) => void> = new Set();
  private readingListMemoryCache: ReadingListItem[] = [];
  private annotationsMemoryCache: Map<string, PageAnnotation[]> = new Map();

  constructor() {
    if (typeof window !== 'undefined') {
      this.initListeners();
      // Initialize IndexedDB and preload reading list & annotations
      this.initDB()
        .then(() => {
          this.getReadingList().catch(() => {});
          this.loadAllAnnotations().catch(() => {});
        })
        .catch((err) => console.warn('[SW Manager] Initial IDB load note:', err));
    }
  }

  private initListeners() {
    window.addEventListener('online', () => {
      this.updateStatus({ isOnline: true });
    });

    window.addEventListener('offline', () => {
      this.updateStatus({ isOnline: false });
    });

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        this.updateStatus({ isActive: true });
        this.refreshCachedPagesCount();
        this.refreshReadingListCount();
      });

      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data?.type === 'READING_LIST_DATA' && Array.isArray(event.data.items)) {
          this.readingListMemoryCache = event.data.items;
          this.notifyReadingList(event.data.items);
          this.updateStatus({ readingListCount: event.data.items.length });
        }
      });
    }
  }

  // ----------------------------------------------------
  // INDEXEDDB DIRECT CLIENT LAYER
  // ----------------------------------------------------
  private openDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      if (typeof window === 'undefined' || !('indexedDB' in window)) {
        return reject(new Error('IndexedDB not supported in this environment'));
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
        const db = (event.target as IDBOpenDBRequest).result;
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
        if (!db.objectStoreNames.contains(STORE_SESSION_STATE)) {
          const sessionStore = db.createObjectStore(STORE_SESSION_STATE, { keyPath: 'id' });
          sessionStore.createIndex('timestamp', 'timestamp', { unique: false });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  public async initDB(): Promise<boolean> {
    try {
      await this.openDB();
      return true;
    } catch (err) {
      console.warn('[SW Manager] IndexedDB init notice:', err);
      return false;
    }
  }

  // ----------------------------------------------------
  // HELPER: PAGE KEY GENERATOR
  // ----------------------------------------------------
  public getPageKey(page: Page | { breadcrumb?: { sitename?: string; page?: string }; prompt?: string; sitename?: string; page?: string }): string {
    if (!page) return 'unknown';
    const sitename = ('breadcrumb' in page && page.breadcrumb?.sitename) || ('sitename' in page && (page as any).sitename) || 'site';
    const pageName = ('breadcrumb' in page && page.breadcrumb?.page) || ('page' in page && (page as any).page) || 'home';
    const prompt = page.prompt || `${sitename} ${pageName}`;
    return `${sitename}::${pageName}::${prompt}`.toLowerCase().trim();
  }

  // ----------------------------------------------------
  // LOCAL ANNOTATIONS PERSISTENCE (INDEXEDDB + LOCALSTORAGE FALLBACK)
  // ----------------------------------------------------
  public async savePageAnnotations(pageKey: string, annotations: PageAnnotation[]): Promise<boolean> {
    if (!pageKey) return false;
    const cleanKey = pageKey.toLowerCase().trim();
    const cleanAnnotations = Array.isArray(annotations) ? annotations : [];

    // 1. Update memory cache
    this.annotationsMemoryCache.set(cleanKey, cleanAnnotations);

    // 2. Direct IndexedDB write
    let idbSuccess = false;
    try {
      const db = await this.openDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_ANNOTATIONS, 'readwrite');
        const store = tx.objectStore(STORE_ANNOTATIONS);
        const req = store.put({
          pageKey: cleanKey,
          annotations: cleanAnnotations,
          updatedAt: Date.now(),
        });
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
      idbSuccess = true;
    } catch (err) {
      console.warn('[SW Manager] IndexedDB annotation write notice:', err);
    }

    // 3. Redundant LocalStorage fallback backup (ensures surviving browser reloads)
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = window.localStorage.getItem(LOCAL_STORAGE_ANNOTATIONS_KEY);
        const map = stored ? JSON.parse(stored) : {};
        map[cleanKey] = cleanAnnotations;
        window.localStorage.setItem(LOCAL_STORAGE_ANNOTATIONS_KEY, JSON.stringify(map));
      }
    } catch (err) {
      console.warn('[SW Manager] LocalStorage backup notice:', err);
    }

    // 4. Post to Service Worker if active
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      try {
        navigator.serviceWorker.controller.postMessage({
          type: 'SAVE_PAGE_ANNOTATIONS',
          pageKey: cleanKey,
          annotations: cleanAnnotations,
        });
      } catch {}
    }

    // 5. Notify listeners & update status
    this.notifyAnnotations();
    this.refreshTotalAnnotationsCount();

    return true;
  }

  public async getPageAnnotations(pageKey: string): Promise<PageAnnotation[]> {
    if (!pageKey) return [];
    const cleanKey = pageKey.toLowerCase().trim();

    // Check memory cache first
    if (this.annotationsMemoryCache.has(cleanKey)) {
      return this.annotationsMemoryCache.get(cleanKey) || [];
    }

    // Check IndexedDB
    try {
      const db = await this.openDB();
      const result = await new Promise<PageAnnotation[]>((resolve, reject) => {
        const tx = db.transaction(STORE_ANNOTATIONS, 'readonly');
        const store = tx.objectStore(STORE_ANNOTATIONS);
        const req = store.get(cleanKey);
        req.onsuccess = () => {
          const rec = req.result;
          resolve(rec?.annotations || []);
        };
        req.onerror = () => reject(req.error);
      });

      if (result && result.length > 0) {
        this.annotationsMemoryCache.set(cleanKey, result);
        return result;
      }
    } catch (err) {
      console.warn('[SW Manager] IndexedDB get annotations error:', err);
    }

    // Check LocalStorage fallback
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = window.localStorage.getItem(LOCAL_STORAGE_ANNOTATIONS_KEY);
        if (stored) {
          const map = JSON.parse(stored);
          if (map && map[cleanKey]) {
            const list = map[cleanKey] as PageAnnotation[];
            this.annotationsMemoryCache.set(cleanKey, list);
            return list;
          }
        }
      }
    } catch {}

    return [];
  }

  public async loadAllAnnotations(): Promise<{ [pageKey: string]: PageAnnotation[] }> {
    const result: { [pageKey: string]: PageAnnotation[] } = {};

    // 1. Try IndexedDB
    try {
      const db = await this.openDB();
      const records = await new Promise<{ pageKey: string; annotations: PageAnnotation[] }[]>((resolve, reject) => {
        const tx = db.transaction(STORE_ANNOTATIONS, 'readonly');
        const store = tx.objectStore(STORE_ANNOTATIONS);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });

      records.forEach((rec) => {
        if (rec.pageKey) {
          result[rec.pageKey] = rec.annotations || [];
          this.annotationsMemoryCache.set(rec.pageKey, rec.annotations || []);
        }
      });
    } catch (err) {
      console.warn('[SW Manager] IndexedDB load all annotations notice:', err);
    }

    // 2. Merge with LocalStorage fallback
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = window.localStorage.getItem(LOCAL_STORAGE_ANNOTATIONS_KEY);
        if (stored) {
          const map = JSON.parse(stored);
          Object.keys(map).forEach((k) => {
            if (!result[k] || result[k].length === 0) {
              result[k] = map[k];
              this.annotationsMemoryCache.set(k, map[k]);
            }
          });
        }
      }
    } catch {}

    this.notifyAnnotations();
    this.refreshTotalAnnotationsCount();
    return result;
  }

  public async deletePageAnnotation(pageKey: string, annotationId: string): Promise<boolean> {
    if (!pageKey || !annotationId) return false;
    const cleanKey = pageKey.toLowerCase().trim();
    const current = await this.getPageAnnotations(cleanKey);
    const updated = current.filter((a) => a.id !== annotationId);
    return await this.savePageAnnotations(cleanKey, updated);
  }

  public async clearAllAnnotations(): Promise<boolean> {
    this.annotationsMemoryCache.clear();
    try {
      const db = await this.openDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_ANNOTATIONS, 'readwrite');
        const store = tx.objectStore(STORE_ANNOTATIONS);
        const req = store.clear();
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch {}

    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(LOCAL_STORAGE_ANNOTATIONS_KEY);
      }
    } catch {}

    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      try {
        navigator.serviceWorker.controller.postMessage({ type: 'CLEAR_ALL_ANNOTATIONS' });
      } catch {}
    }

    this.notifyAnnotations();
    this.refreshTotalAnnotationsCount();
    return true;
  }

  // ----------------------------------------------------
  // 30-SECOND PERIODIC AUTO-SAVE FOR TABS & ANNOTATIONS
  // ----------------------------------------------------
  public async saveSessionState(state: {
    tabs: any[];
    activeTabIndex: number;
    annotationsMap?: Record<string, PageAnnotation[]>;
  }): Promise<boolean> {
    try {
      const serialized: SerializedSessionState = {
        id: 'active_session_v3',
        tabs: state.tabs || [],
        activeTabIndex: typeof state.activeTabIndex === 'number' ? state.activeTabIndex : 0,
        annotationsMap: state.annotationsMap || Object.fromEntries(this.annotationsMemoryCache),
        timestamp: Date.now(),
      };

      // 1. Write to IndexedDB
      try {
        const db = await this.openDB();
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction(STORE_SESSION_STATE, 'readwrite');
          const store = tx.objectStore(STORE_SESSION_STATE);
          const req = store.put(serialized);
          req.onsuccess = () => resolve();
          req.onerror = () => reject(req.error);
        });
      } catch (idbErr) {
        console.warn('[SW Manager] IDB session save note:', idbErr);
      }

      // 2. Backup to LocalStorage (safeguards crash recovery)
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem(LOCAL_STORAGE_SESSION_BACKUP_KEY, JSON.stringify(serialized));
        }
      } catch (lsErr) {
        // quota exceeded fallback: save minimal snapshot
        try {
          const minimalTabs = (state.tabs || []).map((t: any) => ({
            id: t.id,
            currentIndex: t.currentIndex,
            breadcrumb: t.breadcrumb,
            history: (t.history || []).map((h: any) => ({
              prompt: h.prompt,
              breadcrumb: h.breadcrumb,
              timestamp: h.timestamp,
              isGrounded: h.isGrounded,
              html: h.html?.length > 50000 ? h.html.slice(0, 50000) : h.html
            }))
          }));
          window.localStorage.setItem(
            LOCAL_STORAGE_SESSION_BACKUP_KEY,
            JSON.stringify({ ...serialized, tabs: minimalTabs })
          );
        } catch {}
      }

      return true;
    } catch (err) {
      console.warn('[SW Manager] Auto-save error:', err);
      return false;
    }
  }

  public async loadSessionState(): Promise<SerializedSessionState | null> {
    // 1. Try IndexedDB
    try {
      const db = await this.openDB();
      const result = await new Promise<SerializedSessionState | null>((resolve, reject) => {
        const tx = db.transaction(STORE_SESSION_STATE, 'readonly');
        const store = tx.objectStore(STORE_SESSION_STATE);
        const req = store.get('active_session_v3');
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });

      if (result && Array.isArray(result.tabs) && result.tabs.length > 0) {
        return result;
      }
    } catch (idbErr) {
      console.warn('[SW Manager] IDB load session note:', idbErr);
    }

    // 2. Fallback to LocalStorage
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = window.localStorage.getItem(LOCAL_STORAGE_SESSION_BACKUP_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed && Array.isArray(parsed.tabs) && parsed.tabs.length > 0) {
            return parsed;
          }
        }
      }
    } catch (lsErr) {
      console.warn('[SW Manager] LocalStorage session restore note:', lsErr);
    }

    return null;
  }

  public async clearSessionState(): Promise<boolean> {
    try {
      const db = await this.openDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_SESSION_STATE, 'readwrite');
        const store = tx.objectStore(STORE_SESSION_STATE);
        const req = store.delete('active_session_v3');
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch {}

    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(LOCAL_STORAGE_SESSION_BACKUP_KEY);
      }
    } catch {}

    return true;
  }

  public subscribeAnnotations(callback: (data: { [pageKey: string]: PageAnnotation[] }) => void): () => void {
    this.annotationsListeners.add(callback);
    const currentMap: { [pageKey: string]: PageAnnotation[] } = {};
    this.annotationsMemoryCache.forEach((v, k) => {
      currentMap[k] = v;
    });
    callback(currentMap);
    return () => {
      this.annotationsListeners.delete(callback);
    };
  }

  private notifyAnnotations() {
    const currentMap: { [pageKey: string]: PageAnnotation[] } = {};
    this.annotationsMemoryCache.forEach((v, k) => {
      currentMap[k] = v;
    });
    this.annotationsListeners.forEach((cb) => cb(currentMap));
  }

  private refreshTotalAnnotationsCount() {
    let total = 0;
    this.annotationsMemoryCache.forEach((list) => {
      total += list.length;
    });
    this.updateStatus({ annotationsCount: total });
  }

  // ----------------------------------------------------
  // STATUS & SUBSCRIPTIONS
  // ----------------------------------------------------
  public subscribe(callback: (status: ServiceWorkerStatus) => void): () => void {
    this.listeners.add(callback);
    callback(this.getStatus());
    return () => {
      this.listeners.delete(callback);
    };
  }

  public subscribeReadingList(callback: (items: ReadingListItem[]) => void): () => void {
    this.readingListListeners.add(callback);
    callback(this.readingListMemoryCache);
    // Asynchronously refresh and push latest
    this.getReadingList().then((items) => callback(items)).catch(() => {});
    return () => {
      this.readingListListeners.delete(callback);
    };
  }

  private notify() {
    const current = this.getStatus();
    this.listeners.forEach((cb) => cb(current));
  }

  private notifyReadingList(items: ReadingListItem[]) {
    this.readingListMemoryCache = items;
    this.readingListListeners.forEach((cb) => cb(items));
  }

  private updateStatus(partial: Partial<ServiceWorkerStatus>) {
    this.status = { ...this.status, ...partial };
    this.notify();
  }

  public getStatus(): ServiceWorkerStatus {
    return { ...this.status };
  }

  public isOnline(): boolean {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  }

  /**
   * Registers the Service Worker (/sw.js)
   */
  public async init(): Promise<boolean> {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      console.warn('[SW Manager] Service Worker not supported in this environment.');
      return false;
    }

    try {
      const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
      this.registration = reg;

      const isActive = !!reg.active || !!navigator.serviceWorker.controller;
      this.updateStatus({
        isRegistered: true,
        isActive,
      });

      if (reg.installing) {
        reg.installing.addEventListener('statechange', (e: any) => {
          if (e.target.state === 'activated') {
            this.updateStatus({ isActive: true });
            this.refreshCachedPagesCount();
            this.refreshReadingListCount();
          }
        });
      }

      await this.refreshCachedPagesCount();
      await this.refreshReadingListCount();
      return true;
    } catch (err) {
      console.warn('[SW Manager] Service worker registration notice:', err);
      this.updateStatus({ isRegistered: false, isActive: false });
      await this.refreshCachedPagesCount();
      await this.refreshReadingListCount();
      return false;
    }
  }

  // ----------------------------------------------------
  // READING LIST (INDEXEDDB PERSISTENCE)
  // ----------------------------------------------------
  /**
   * Estimates word count and reading time in minutes from HTML
   */
  private computeReadingStats(html: string): { wordCount: number; readingTimeMinutes: number } {
    if (!html) return { wordCount: 0, readingTimeMinutes: 1 };
    const temp = document.createElement('div');
    temp.innerHTML = html;
    const text = temp.textContent || temp.innerText || '';
    const words = text.trim().split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));
    return { wordCount, readingTimeMinutes };
  }

  /**
   * Saves or updates a page in the Reading List (Stored in IndexedDB)
   */
  public async saveToReadingList(
    page: Page,
    scrollPercentage: number = 0,
    scrollPosition: number = 0
  ): Promise<ReadingListItem> {
    if (!page) throw new Error('Cannot save empty page to reading list');

    const sitename = page.breadcrumb?.sitename || 'Site';
    const pageTitle = page.breadcrumb?.page || 'Article';
    const prompt = page.prompt || `${sitename} ${pageTitle}`;
    const key = `${sitename}::${pageTitle}::${prompt}`.toLowerCase();
    const id = `read-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;

    const { wordCount, readingTimeMinutes } = this.computeReadingStats(page.html);

    const existingAnnotations = page.annotations || await this.getPageAnnotations(key);

    const newItem: ReadingListItem = {
      id,
      key,
      page: {
        ...page,
        scrollPosition,
        annotations: existingAnnotations,
      },
      pinnedAt: Date.now(),
      scrollPosition,
      scrollPercentage: Math.min(100, Math.max(0, Math.round(scrollPercentage))),
      title: pageTitle,
      sitename,
      prompt,
      wordCount,
      readingTimeMinutes,
      annotations: existingAnnotations,
    };

    // 1. Direct IndexedDB write
    try {
      const db = await this.openDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_READING_LIST, 'readwrite');
        const store = tx.objectStore(STORE_READING_LIST);
        const req = store.put(newItem);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch (err) {
      console.warn('[SW Manager] IndexedDB direct save notice:', err);
    }

    // 2. Also cache page HTML in CacheStorage
    await this.cachePageHtml(page);

    // 3. Post to Service Worker if active
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      try {
        navigator.serviceWorker.controller.postMessage({
          type: 'SAVE_READING_LIST_ITEM',
          item: newItem,
        });
      } catch {}
    }

    // 4. Update memory cache and subscribers
    const updatedList = await this.getReadingList();
    this.notifyReadingList(updatedList);
    this.updateStatus({ readingListCount: updatedList.length, lastSyncTime: Date.now() });

    return newItem;
  }

  /**
   * Retrieves all Reading List items from IndexedDB
   */
  public async getReadingList(): Promise<ReadingListItem[]> {
    try {
      const db = await this.openDB();
      const items = await new Promise<ReadingListItem[]>((resolve, reject) => {
        const tx = db.transaction(STORE_READING_LIST, 'readonly');
        const store = tx.objectStore(STORE_READING_LIST);
        const req = store.getAll();
        req.onsuccess = () => {
          const list = (req.result || []) as ReadingListItem[];
          list.sort((a, b) => (b.pinnedAt || 0) - (a.pinnedAt || 0));
          resolve(list);
        };
        req.onerror = () => reject(req.error);
      });

      this.readingListMemoryCache = items;
      this.updateStatus({ readingListCount: items.length });
      return items;
    } catch (err) {
      console.warn('[SW Manager] Failed to read from IndexedDB, using memory cache:', err);
      return this.readingListMemoryCache;
    }
  }

  /**
   * Removes an item from the Reading List
   */
  public async removeFromReadingList(id: string): Promise<boolean> {
    if (!id) return false;

    let success = false;
    try {
      const db = await this.openDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_READING_LIST, 'readwrite');
        const store = tx.objectStore(STORE_READING_LIST);
        const req = store.delete(id);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
      success = true;
    } catch (err) {
      console.warn('[SW Manager] IndexedDB delete error:', err);
    }

    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      try {
        navigator.serviceWorker.controller.postMessage({
          type: 'REMOVE_READING_LIST_ITEM',
          id,
        });
      } catch {}
    }

    const updatedList = await this.getReadingList();
    this.notifyReadingList(updatedList);
    this.updateStatus({ readingListCount: updatedList.length, lastSyncTime: Date.now() });

    return success;
  }

  /**
   * Clears the entire Reading List
   */
  public async clearReadingList(): Promise<boolean> {
    try {
      const db = await this.openDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_READING_LIST, 'readwrite');
        const store = tx.objectStore(STORE_READING_LIST);
        const req = store.clear();
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch (err) {
      console.warn('[SW Manager] IndexedDB clear error:', err);
    }

    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      try {
        navigator.serviceWorker.controller.postMessage({
          type: 'CLEAR_READING_LIST',
        });
      } catch {}
    }

    this.readingListMemoryCache = [];
    this.notifyReadingList([]);
    this.updateStatus({ readingListCount: 0, lastSyncTime: Date.now() });
    return true;
  }

  /**
   * Updates scroll progress / percentage on a specific Reading List item
   */
  public async updateReadingListScroll(
    id: string,
    scrollPercentage: number,
    scrollPosition?: number
  ): Promise<boolean> {
    if (!id) return false;
    const clampedPercentage = Math.min(100, Math.max(0, Math.round(scrollPercentage)));

    try {
      const db = await this.openDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_READING_LIST, 'readwrite');
        const store = tx.objectStore(STORE_READING_LIST);
        const getReq = store.get(id);
        getReq.onsuccess = () => {
          const item = getReq.result as ReadingListItem;
          if (!item) return resolve();
          item.scrollPercentage = clampedPercentage;
          if (typeof scrollPosition === 'number') {
            item.scrollPosition = scrollPosition;
          }
          const putReq = store.put(item);
          putReq.onsuccess = () => resolve();
          putReq.onerror = () => reject(putReq.error);
        };
        getReq.onerror = () => reject(getReq.error);
      });
    } catch (err) {
      console.warn('[SW Manager] IndexedDB update scroll error:', err);
    }

    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      try {
        navigator.serviceWorker.controller.postMessage({
          type: 'UPDATE_READING_LIST_SCROLL',
          id,
          scrollPercentage: clampedPercentage,
          scrollPosition,
        });
      } catch {}
    }

    const updatedList = await this.getReadingList();
    this.notifyReadingList(updatedList);
    return true;
  }

  /**
   * Checks whether a page or prompt is currently in the Reading List
   */
  public async isPinned(pageOrPromptKey: string): Promise<boolean> {
    const list = this.readingListMemoryCache.length > 0 ? this.readingListMemoryCache : await this.getReadingList();
    const query = pageOrPromptKey.toLowerCase().trim();
    return list.some(
      (item) =>
        item.id === pageOrPromptKey ||
        item.key === query ||
        item.prompt.toLowerCase().trim() === query ||
        item.title.toLowerCase().trim() === query
    );
  }

  public async refreshReadingListCount(): Promise<number> {
    const list = await this.getReadingList();
    const count = list.length;
    this.updateStatus({ readingListCount: count });
    return count;
  }

  // ----------------------------------------------------
  // HTML PAGE CACHE STORAGE
  // ----------------------------------------------------
  public async cachePageHtml(page: Page): Promise<boolean> {
    if (!page || !page.html) return false;

    let success = false;
    const sitename = page.breadcrumb?.sitename || 'Site';
    const pageTitle = page.breadcrumb?.page || 'Home';
    const prompt = page.prompt || `${sitename} ${pageTitle}`;
    const safeKey = encodeURIComponent(`${sitename}_${pageTitle}_${prompt}`.replace(/[\s/]/g, '_').slice(0, 100));
    const urlKey = `/_cached_pages/${safeKey}`;

    if (typeof window !== 'undefined' && 'caches' in window) {
      try {
        const cache = await window.caches.open(HTML_PAGES_CACHE_NAME);
        const headers = new Headers({
          'Content-Type': 'text/html; charset=utf-8',
          'X-FlashLite-Cached': 'true',
          'X-FlashLite-Sitename': encodeURIComponent(sitename),
          'X-FlashLite-Page': encodeURIComponent(pageTitle),
          'X-FlashLite-Prompt': encodeURIComponent(prompt),
          'X-FlashLite-Timestamp': String(page.timestamp || Date.now()),
          'X-FlashLite-Tokens': JSON.stringify(page.tokenCount || { input: 0, output: 0 }),
          'X-FlashLite-Grounding': JSON.stringify(page.groundingSources || []),
          'X-FlashLite-Annotations': JSON.stringify(page.annotations || []),
        });

        const response = new Response(page.html, {
          status: 200,
          statusText: 'OK (From Flash-Lite Service Worker Cache)',
          headers: headers,
        });

        await cache.put(new Request(urlKey), response);

        if (prompt) {
          const promptKey = `/_cached_prompts/${encodeURIComponent(prompt.trim().toLowerCase())}`;
          await cache.put(new Request(promptKey), response.clone());
        }

        success = true;
      } catch (err) {
        console.warn('[SW Manager] Direct cache storage write note:', err);
      }
    }

    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      try {
        const messageChannel = new MessageChannel();
        navigator.serviceWorker.controller.postMessage(
          {
            type: 'CACHE_PAGE_HTML',
            page: {
              html: page.html,
              breadcrumb: page.breadcrumb,
              prompt: page.prompt,
              timestamp: page.timestamp,
              tokenCount: page.tokenCount,
              groundingSources: page.groundingSources,
              annotations: page.annotations,
            },
          },
          [messageChannel.port2]
        );
      } catch (err) {}
    }

    this.updateStatus({
      lastSyncTime: Date.now(),
    });
    this.refreshCachedPagesCount();

    return success;
  }

  public async syncHistoryStack(history: Page[]): Promise<number> {
    if (!Array.isArray(history) || history.length === 0) return 0;
    let count = 0;

    for (const page of history) {
      if (page && page.html) {
        const ok = await this.cachePageHtml(page);
        if (ok) count++;
      }
    }

    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      try {
        navigator.serviceWorker.controller.postMessage({
          type: 'SYNC_HISTORY_STACK',
          history: history.map((p) => ({
            html: p.html,
            breadcrumb: p.breadcrumb,
            prompt: p.prompt,
            timestamp: p.timestamp,
            tokenCount: p.tokenCount,
            groundingSources: p.groundingSources,
            annotations: p.annotations,
          })),
        });
      } catch {}
    }

    await this.refreshCachedPagesCount();
    return count;
  }

  public async getCachedPages(): Promise<CachedPageItem[]> {
    if (typeof window === 'undefined' || !('caches' in window)) {
      return [];
    }

    try {
      const cache = await window.caches.open(HTML_PAGES_CACHE_NAME);
      const requests = await cache.keys();
      const items: CachedPageItem[] = [];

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
            let annotations: PageAnnotation[] = [];
            try {
              annotations = JSON.parse(res.headers.get('X-FlashLite-Annotations') || '[]');
            } catch {}

            items.push({
              url: req.url,
              sitename: sitename || 'Site',
              page: page || 'Home',
              prompt: prompt || 'Generated Page',
              timestamp: timestamp || Date.now(),
              tokenCount,
              annotations,
            });
          }
        }
      }

      return items.sort((a, b) => b.timestamp - a.timestamp);
    } catch (e) {
      console.warn('[SW Manager] Could not retrieve cached pages list:', e);
      return [];
    }
  }

  public async getCachedHtmlByPromptOrTitle(prompt: string, title?: string): Promise<string | null> {
    if (typeof window === 'undefined' || !('caches' in window)) {
      return null;
    }

    try {
      const cache = await window.caches.open(HTML_PAGES_CACHE_NAME);

      if (prompt) {
        const promptKey = `/_cached_prompts/${encodeURIComponent(prompt.trim().toLowerCase())}`;
        const match = await cache.match(new Request(promptKey));
        if (match) {
          return await match.text();
        }
      }

      const requests = await cache.keys();
      for (const req of requests) {
        if (req.url.includes('/_cached_pages/')) {
          const res = await cache.match(req);
          if (res) {
            const p = decodeURIComponent(res.headers.get('X-FlashLite-Prompt') || '').toLowerCase();
            const s = decodeURIComponent(res.headers.get('X-FlashLite-Sitename') || '').toLowerCase();
            const pg = decodeURIComponent(res.headers.get('X-FlashLite-Page') || '').toLowerCase();

            const query = (prompt || title || '').toLowerCase().trim();
            if (
              p.includes(query) ||
              query.includes(p) ||
              (title && (s.includes(title.toLowerCase()) || pg.includes(title.toLowerCase())))
            ) {
              return await res.text();
            }
          }
        }
      }
    } catch (e) {
      console.warn('[SW Manager] Cached HTML lookup error:', e);
    }

    return null;
  }

  public async refreshCachedPagesCount(): Promise<number> {
    const list = await this.getCachedPages();
    const count = list.length;
    this.updateStatus({ cachedPagesCount: count });
    return count;
  }

  public async clearHistoryCache(): Promise<boolean> {
    try {
      if (typeof window !== 'undefined' && 'caches' in window) {
        await window.caches.delete(HTML_PAGES_CACHE_NAME);
      }
      if (navigator.serviceWorker && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({ type: 'CLEAR_HISTORY_CACHE' });
      }
      this.updateStatus({ cachedPagesCount: 0, lastSyncTime: Date.now() });
      return true;
    } catch (e) {
      console.error('[SW Manager] Failed to clear history cache:', e);
      return false;
    }
  }
}

export const serviceWorkerManager = new ServiceWorkerManager();
