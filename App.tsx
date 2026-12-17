import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { OuterFrame } from './components/OuterFrame';
import { BrowserShell } from './components/BrowserShell';
import { Sandbox } from './components/Sandbox';
import { ReaderView } from './components/ReaderView';
import { NewTab } from './components/NewTab';
import { BankingPanel, BankingTabType } from './components/BankingPanel';
import { BaseNetworkPanel } from './components/BaseNetworkPanel';
import { AILawyerCounselHub } from './components/AILawyerCounselHub';
import { AICriminalDefenseCounselHub } from './components/AICriminalDefenseCounselHub';
import { PierceCountyLegalBranch } from './components/PierceCountyLegalBranch';
import { CourtFilingDashboard } from './components/CourtFilingDashboard';
import { OmniJurisLawFirmMegaSuite } from './components/OmniJurisLawFirmMegaSuite';
import { InstitutionalBrowserWalletHub } from './components/InstitutionalBrowserWalletHub';
import { BusinessFilingAutomationSuite } from './components/BusinessFilingAutomationSuite';
import { ModernTechBridgePanel } from './components/ModernTechBridgePanel';
import { CorporateFilingAuditLogModal } from './components/CorporateFilingAuditLogModal';
import { HouseBuyerSuite } from './components/realestate/HouseBuyerSuite';
import { HardwareRackControllerModal } from './components/hardware/HardwareRackControllerModal';
import { RemoteSignalCommandHub } from './components/remotesignals/RemoteSignalCommandHub';
import { AnikaLamborghiniPartnershipSuite } from './components/lamborghini/AnikaLamborghiniPartnershipSuite';
import { AISmartContractChatModal } from './components/AISmartContractChatModal';
import { VisualStateDebugger } from './components/VisualStateDebugger';
import { LocalAnnotationsDrawer } from './components/LocalAnnotationsDrawer';
import { LeonardGarciaMediaSuite } from './components/media/LeonardGarciaMediaSuite';
import { PublishAppModal } from './components/PublishAppModal';
import { JumpstrMeshPanel, JumpstrTab } from './components/JumpstrMeshPanel';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';
import {
  isLeonardYouTubeUrl,
  isLeonardSunoUrl,
  isAnikaSpotifyUrl,
  getLeonardYouTubePageHtml,
  getLeonardSunoPageHtml,
  getAnikaSpotifyPageHtml,
  LEONARD_YOUTUBE_URL,
  LEONARD_SUNO_URL,
  ANIKA_SPOTIFY_ALBUM_URL,
} from './utils/mediaTemplates';
import { streamPageGeneration } from './services/geminiService';
import { Page, Breadcrumb, TokenCount, FormFieldState, GroundingSource, Tab, ReadingListItem, PageAnnotation, createTab } from './types';
import { siteNameFromPrompt, parsePageFromHref, extractTitleFromHtml, getPageAnnotationKey } from './utils/urlHelpers';
import { serviceWorkerManager } from './services/serviceWorkerManager';
import { createOfflineFallbackHtml } from './utils/offlineHelper';
import { extractSpokenTextFromHtml } from './utils/speechHelper';

const App: React.FC = () => {
  // Tab state: Defaulting to Anika inc "Lambo blunts" (Spotify) & Leonard Garcia Official YouTube Channel
  const [tabs, setTabs] = useState<Tab[]>(() => {
    const spotifyHtml = getAnikaSpotifyPageHtml();
    const spotifyBreadcrumb: Breadcrumb = { sitename: 'spotify.com', page: 'Anika inc - Lambo blunts' };
    const spotifyPage: Page = {
      html: spotifyHtml,
      breadcrumb: spotifyBreadcrumb,
      scrollPosition: 0,
      timestamp: Date.now(),
      tokenCount: { input: 160, output: 950 },
      prompt: ANIKA_SPOTIFY_ALBUM_URL,
      contextHtml: null,
      isGrounded: false,
      groundingSources: [],
      searchEntryPointHtml: '',
    };

    const ytHtml = getLeonardYouTubePageHtml();
    const ytBreadcrumb: Breadcrumb = { sitename: 'youtube.com', page: '@LeonardGarcia-l6r' };
    const ytPage: Page = {
      html: ytHtml,
      breadcrumb: ytBreadcrumb,
      scrollPosition: 0,
      timestamp: Date.now(),
      tokenCount: { input: 120, output: 850 },
      prompt: LEONARD_YOUTUBE_URL,
      contextHtml: null,
      isGrounded: false,
      groundingSources: [],
      searchEntryPointHtml: '',
    };
    return [createTab(spotifyPage), createTab(ytPage)];
  });
  const [activeTabIndex, setActiveTabIndex] = useState(0);

  // Global controls (shared across tabs)
  const [isGrounded, setIsGrounded] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isHardwareOpen, setIsHardwareOpen] = useState(false);
  const [isHouseBuyerOpen, setIsHouseBuyerOpen] = useState(false);
  const [isBankingOpen, setIsBankingOpen] = useState(false);
  const [bankingInitialTab, setBankingInitialTab] = useState<BankingTabType | undefined>(undefined);
  const [isBaseOpen, setIsBaseOpen] = useState(false);
  const [isLawyerOpen, setIsLawyerOpen] = useState(false);
  const [isCriminalDefenseOpen, setIsCriminalDefenseOpen] = useState(false);
  const [isPierceCountyLawyerOpen, setIsPierceCountyLawyerOpen] = useState(false);
  const [isCourtFilingOpen, setIsCourtFilingOpen] = useState(false);
  const [isLawMegaSuiteOpen, setIsLawMegaSuiteOpen] = useState(false);
  const [isNexusHubOpen, setIsNexusHubOpen] = useState(false);
  const [isBusinessFilingOpen, setIsBusinessFilingOpen] = useState(false);
  const [businessFilingAutoExecute, setBusinessFilingAutoExecute] = useState(false);
  const [isAuditLogOpen, setIsAuditLogOpen] = useState(false);
  const [isModernBridgeOpen, setIsModernBridgeOpen] = useState(false);
  const [isRemoteSignalsOpen, setIsRemoteSignalsOpen] = useState(false);
  const [isAnikaLamboOpen, setIsAnikaLamboOpen] = useState(false);
  const [isSmartContractChatOpen, setIsSmartContractChatOpen] = useState(false);
  const [isDebuggerOpen, setIsDebuggerOpen] = useState(false);
  const [isAnnotationsOpen, setIsAnnotationsOpen] = useState(false);
  const [isMediaSuiteOpen, setIsMediaSuiteOpen] = useState(false);
  const [mediaSuiteInitialTab, setMediaSuiteInitialTab] = useState<'suno' | 'youtube' | 'unified'>('unified');
  const [isPublishAppOpen, setIsPublishAppOpen] = useState(false);
  const [isJumpstrMeshOpen, setIsJumpstrMeshOpen] = useState(false);
  const [jumpstrMeshInitialTab, setJumpstrMeshInitialTab] = useState<JumpstrTab>('Mesh');
  const [activeSelectedSnippet, setActiveSelectedSnippet] = useState<string | undefined>(undefined);
  const [allAnnotationsMap, setAllAnnotationsMap] = useState<Record<string, PageAnnotation[]>>({});
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);

  // Text-to-Speech State
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSpeechPaused, setIsSpeechPaused] = useState(false);
  const speechUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Scroll tracking and restoration
  const [currentScrollPosition, setCurrentScrollPosition] = useState<number>(0);
  const [currentScrollPercentage, setCurrentScrollPercentage] = useState<number>(0);
  const [targetRestoreScroll, setTargetRestoreScroll] = useState<number | undefined>(undefined);
  const [lastAutoSaveTime, setLastAutoSaveTime] = useState<number | null>(null);

  // Abort controllers keyed by tab id
  const abortControllersRef = useRef<Map<string, AbortController>>(new Map());
  const tabsRef = useRef<Tab[]>(tabs);
  const activeTabIndexRef = useRef<number>(activeTabIndex);
  const annotationsMapRef = useRef<Record<string, PageAnnotation[]>>(allAnnotationsMap);
  const recentlyClosedTabsRef = useRef<Tab[]>([]);

  // Keyboard shortcut feedback & help modal state
  const [isShortcutsHelpOpen, setIsShortcutsHelpOpen] = useState(false);
  const [shortcutFeedback, setShortcutFeedback] = useState<{ message: string; key: string } | null>(null);
  const shortcutFeedbackTimerRef = useRef<NodeJS.Timeout | null>(null);

  const showShortcutFeedback = useCallback((message: string, key: string) => {
    if (shortcutFeedbackTimerRef.current) {
      clearTimeout(shortcutFeedbackTimerRef.current);
    }
    setShortcutFeedback({ message, key });
    shortcutFeedbackTimerRef.current = setTimeout(() => {
      setShortcutFeedback(null);
    }, 2000);
  }, []);

  useEffect(() => {
    tabsRef.current = tabs;
  }, [tabs]);

  useEffect(() => {
    activeTabIndexRef.current = activeTabIndex;
  }, [activeTabIndex]);

  useEffect(() => {
    annotationsMapRef.current = allAnnotationsMap;
  }, [allAnnotationsMap]);

  const activeTab = tabs[activeTabIndex] || tabs[0];
  const currentPage = activeTab?.currentIndex >= 0 ? activeTab.history[activeTab.currentIndex] : null;

  // Initialize Service Worker, restore saved session state, and setup 30-second auto-save
  useEffect(() => {
    serviceWorkerManager.init().catch(err => {
      console.warn('[App] Service worker initialization notice:', err);
    });

    // 1. Restore previous tabs & state from IndexedDB on startup
    serviceWorkerManager.loadSessionState().then(saved => {
      if (saved && Array.isArray(saved.tabs) && saved.tabs.length > 0) {
        setTabs(saved.tabs);
        if (typeof saved.activeTabIndex === 'number' && saved.activeTabIndex < saved.tabs.length) {
          setActiveTabIndex(saved.activeTabIndex);
        }
        if (saved.annotationsMap) {
          setAllAnnotationsMap(saved.annotationsMap);
        }
        setLastAutoSaveTime(saved.timestamp || Date.now());
      }
    }).catch(err => {
      console.warn('[App] Failed to restore previous session from IndexedDB:', err);
    });

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Subscribe to annotations state changes
    const unsubAnnotations = serviceWorkerManager.subscribeAnnotations((map) => {
      setAllAnnotationsMap(map);
    });

    // Listen for text selection or capture messages from sandbox/reader
    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'CAPTURE_NOTE_SNIPPET' && event.data.text) {
        setActiveSelectedSnippet(event.data.text);
        setIsAnnotationsOpen(true);
      }
    };
    window.addEventListener('message', handleMessage);

    // 2. Setup 30-second periodic auto-save interval to IndexedDB
    const autoSaveInterval = setInterval(() => {
      if (tabsRef.current && tabsRef.current.length > 0) {
        serviceWorkerManager.saveSessionState({
          tabs: tabsRef.current,
          activeTabIndex: activeTabIndexRef.current,
          annotationsMap: annotationsMapRef.current,
        }).then(success => {
          if (success) {
            setLastAutoSaveTime(Date.now());
          }
        }).catch(err => {
          console.warn('[App] 30s auto-save to IndexedDB error:', err);
        });
      }
    }, 30000);

    // 3. Beforeunload instant save
    const handleBeforeUnload = () => {
      if (tabsRef.current && tabsRef.current.length > 0) {
        serviceWorkerManager.saveSessionState({
          tabs: tabsRef.current,
          activeTabIndex: activeTabIndexRef.current,
          annotationsMap: annotationsMapRef.current,
        });
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('message', handleMessage);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      clearInterval(autoSaveInterval);
      unsubAnnotations();
    };
  }, []);

  // -- Helper to update the active tab immutably --
  const updateTab = useCallback((tabIndex: number, updater: (tab: Tab) => Tab) => {
    setTabs(prev => prev.map((t, i) => i === tabIndex ? updater(t) : t));
  }, []);

  // -- Core Generation Logic --
  const generate = useCallback(async (
    prompt: string,
    currentHtml: string | null,
    fallbackBreadcrumb: Breadcrumb,
    pushHistory: boolean = true,
    formState?: FormFieldState[]
  ) => {
    const tabIndex = activeTabIndex;
    const currentTab = tabs[tabIndex];
    const tabId = currentTab.id;

    // Check if offline before attempting network stream
    if (!navigator.onLine) {
      // 1. Try finding in current tab history or Service Worker cache
      const cachedHtml = await serviceWorkerManager.getCachedHtmlByPromptOrTitle(
        prompt,
        fallbackBreadcrumb.sitename
      );

      const historyMatch = currentTab.history.find(p => 
        p.prompt.toLowerCase().includes(prompt.toLowerCase()) || 
        p.breadcrumb.sitename.toLowerCase() === fallbackBreadcrumb.sitename.toLowerCase()
      );

      if (cachedHtml || historyMatch) {
        const targetHtml = cachedHtml || historyMatch?.html || '';
        const targetBreadcrumb = historyMatch?.breadcrumb || fallbackBreadcrumb;
        const offlinePage: Page = {
          html: targetHtml,
          breadcrumb: targetBreadcrumb,
          scrollPosition: 0,
          timestamp: Date.now(),
          tokenCount: { input: 0, output: 0 },
          prompt,
          contextHtml: currentHtml,
          isGrounded: false,
          groundingSources: historyMatch?.groundingSources || [],
          searchEntryPointHtml: historyMatch?.searchEntryPointHtml || '',
        };

        // Cache page into service worker
        serviceWorkerManager.cachePageHtml(offlinePage);

        updateTab(tabIndex, tab => {
          if (pushHistory) {
            const newHistory = [...tab.history.slice(0, tab.currentIndex + 1), offlinePage];
            return {
              ...tab,
              history: newHistory,
              currentIndex: newHistory.length - 1,
              breadcrumb: targetBreadcrumb,
              loading: false,
              loadingMessage: '',
              generatedContent: targetHtml,
            };
          } else {
            return {
              ...tab,
              breadcrumb: targetBreadcrumb,
              loading: false,
              loadingMessage: '',
              generatedContent: targetHtml,
            };
          }
        });
        return;
      }

      // 2. Render Offline Fallback Portal with links to all cached history pages
      const fallbackHtml = createOfflineFallbackHtml(prompt, currentTab.history);
      updateTab(tabIndex, tab => ({
        ...tab,
        loading: false,
        loadingMessage: '',
        generatedContent: fallbackHtml,
        breadcrumb: { sitename: 'Offline Cache', page: 'Cached Pages' },
      }));
      return;
    }

    // Fast path: Leonard Garcia YouTube Channel (@LeonardGarcia-l6r)
    if (isLeonardYouTubeUrl(prompt)) {
      const ytHtml = getLeonardYouTubePageHtml();
      const ytBreadcrumb: Breadcrumb = { sitename: 'youtube.com', page: '@LeonardGarcia-l6r' };
      const ytPage: Page = {
        html: ytHtml,
        breadcrumb: ytBreadcrumb,
        scrollPosition: 0,
        timestamp: Date.now(),
        tokenCount: { input: 120, output: 850 },
        prompt: LEONARD_YOUTUBE_URL,
        contextHtml: currentHtml,
        isGrounded: false,
        groundingSources: [],
        searchEntryPointHtml: '',
      };
      serviceWorkerManager.cachePageHtml(ytPage);
      updateTab(tabIndex, tab => {
        const newHistory = pushHistory
          ? [...tab.history.slice(0, tab.currentIndex + 1), ytPage]
          : tab.history;
        return {
          ...tab,
          history: newHistory,
          currentIndex: pushHistory ? newHistory.length - 1 : tab.currentIndex,
          breadcrumb: ytBreadcrumb,
          loading: false,
          loadingMessage: '',
          generatedContent: ytHtml,
          tokenCount: { input: 120, output: 850 },
          groundingSources: [],
          searchEntryPointHtml: '',
        };
      });
      return;
    }

    // Fast path: Leonard Garcia Suno Cyberpunk Track (WN4wvM9JYD8SLh8W)
    if (isLeonardSunoUrl(prompt)) {
      const sunoHtml = getLeonardSunoPageHtml();
      const sunoBreadcrumb: Breadcrumb = { sitename: 'suno.com', page: 'Resonance of the Neon Grid' };
      const sunoPage: Page = {
        html: sunoHtml,
        breadcrumb: sunoBreadcrumb,
        scrollPosition: 0,
        timestamp: Date.now(),
        tokenCount: { input: 140, output: 920 },
        prompt: LEONARD_SUNO_URL,
        contextHtml: currentHtml,
        isGrounded: false,
        groundingSources: [],
        searchEntryPointHtml: '',
      };
      serviceWorkerManager.cachePageHtml(sunoPage);
      updateTab(tabIndex, tab => {
        const newHistory = pushHistory
          ? [...tab.history.slice(0, tab.currentIndex + 1), sunoPage]
          : tab.history;
        return {
          ...tab,
          history: newHistory,
          currentIndex: pushHistory ? newHistory.length - 1 : tab.currentIndex,
          breadcrumb: sunoBreadcrumb,
          loading: false,
          loadingMessage: '',
          generatedContent: sunoHtml,
          tokenCount: { input: 140, output: 920 },
          groundingSources: [],
          searchEntryPointHtml: '',
        };
      });
      return;
    }

    // Abort any in-flight request for this tab
    const existingController = abortControllersRef.current.get(tabId);
    if (existingController) {
      existingController.abort();
    }
    const controller = new AbortController();
    abortControllersRef.current.set(tabId, controller);

    updateTab(tabIndex, tab => ({
      ...tab,
      loading: true,
      loadingMessage: 'Streaming website from Gemini 3.1 Flash',
      generatedContent: '',
      tokenCount: null,
      groundingSources: [],
      searchEntryPointHtml: '',
      isReaderMode: false,
      breadcrumb: { sitename: fallbackBreadcrumb.sitename, page: '' },
      ...(pushHistory ? { navigationId: tab.navigationId + 1 } : {}),
    }));

    let fullHtml = '';
    let pageTokenCount: TokenCount = { input: 0, output: 0 };
    let pageGroundingSources: GroundingSource[] = [];
    let pageSearchEntryPointHtml = '';
    let titleExtracted = false;

    try {
      const stream = streamPageGeneration(prompt, currentHtml, isGrounded, controller.signal, formState, window.innerWidth <= 768);

      for await (const chunk of stream) {
        if (controller.signal.aborted) break;

        // Live token count updates (estimated during streaming)
        if (chunk.startsWith('__TOKEN__')) {
          try {
            const tokenData = JSON.parse(chunk.replace('__TOKEN__', ''));
            updateTab(tabIndex, tab => ({ ...tab, tokenCount: tokenData }));
          } catch { }
          continue;
        }

        if (chunk.startsWith('__META__')) {
          try {
            const meta = JSON.parse(chunk.replace('__META__', ''));
            pageTokenCount = meta.tokenCount;
            // Update with confirmed (non-estimate) values
            updateTab(tabIndex, tab => ({ ...tab, tokenCount: pageTokenCount }));
            if (meta.groundingSources?.length) {
              pageGroundingSources = meta.groundingSources;
              updateTab(tabIndex, tab => ({ ...tab, groundingSources: meta.groundingSources }));
            }
            if (meta.searchEntryPointHtml) {
              pageSearchEntryPointHtml = meta.searchEntryPointHtml;
              updateTab(tabIndex, tab => ({ ...tab, searchEntryPointHtml: meta.searchEntryPointHtml }));
            }
          } catch { }
          continue;
        }
        fullHtml += chunk;

        const currentFullHtml = fullHtml;
        let extractedBreadcrumb: Breadcrumb | null = null;
        if (!titleExtracted && currentFullHtml.includes('</title>')) {
          extractedBreadcrumb = extractTitleFromHtml(currentFullHtml);
          if (extractedBreadcrumb) titleExtracted = true;
        }

        updateTab(tabIndex, tab => ({
          ...tab,
          generatedContent: currentFullHtml,
          loadingMessage: 'Streaming website from Gemini 3.1 Flash',
          ...(extractedBreadcrumb ? { breadcrumb: extractedBreadcrumb } : {}),
        }));
      }

      if (controller.signal.aborted) return;

      const finalBreadcrumb = titleExtracted
        ? (extractTitleFromHtml(fullHtml) || fallbackBreadcrumb)
        : fallbackBreadcrumb;

      const newPage: Page = {
        html: fullHtml,
        breadcrumb: finalBreadcrumb,
        scrollPosition: 0,
        timestamp: Date.now(),
        tokenCount: pageTokenCount,
        prompt,
        contextHtml: currentHtml,
        isGrounded,
        groundingSources: pageGroundingSources,
        searchEntryPointHtml: pageSearchEntryPointHtml,
      };

      // Automatically cache generated page into Service Worker for offline viewing
      serviceWorkerManager.cachePageHtml(newPage);

      updateTab(tabIndex, tab => {
        if (pushHistory) {
          const newHistory = [...tab.history.slice(0, tab.currentIndex + 1), newPage];
          // Sync full history stack with Service Worker
          serviceWorkerManager.syncHistoryStack(newHistory);
          return {
            ...tab,
            history: newHistory,
            currentIndex: newHistory.length - 1,
            breadcrumb: finalBreadcrumb,
            tokenCount: pageTokenCount,
          };
        } else {
          const updated = [...tab.history];
          if (tab.currentIndex >= 0) {
            updated[tab.currentIndex] = newPage;
          }
          serviceWorkerManager.syncHistoryStack(updated);
          return {
            ...tab,
            history: updated,
            breadcrumb: finalBreadcrumb,
            tokenCount: pageTokenCount,
          };
        }
      });

    } catch (e: any) {
      if (e?.name === 'AbortError' || controller.signal.aborted) return;
      console.error('Generation failed', e);

      // Check if this failure was due to lost network connection
      if (!navigator.onLine || e?.message?.includes('fetch') || e?.message?.includes('NetworkError')) {
        const fallbackHtml = createOfflineFallbackHtml(prompt, currentTab.history);
        updateTab(tabIndex, tab => ({
          ...tab,
          loading: false,
          loadingMessage: '',
          generatedContent: fallbackHtml,
          breadcrumb: { sitename: 'Offline Cache', page: 'Cached Pages' },
        }));
      } else {
        updateTab(tabIndex, tab => ({
          ...tab,
          breadcrumb: fallbackBreadcrumb,
          generatedContent: `<div class="p-10 text-white bg-slate-900 rounded-xl m-6 border border-slate-800"><h1 class="text-xl font-bold mb-2">Generation Error</h1><p class="text-slate-400 text-sm">${e?.message || 'Failed to generate page'}</p></div>`,
        }));
      }
    } finally {
      if (abortControllersRef.current.get(tabId) === controller) {
        updateTab(tabIndex, tab => ({
          ...tab,
          loading: false,
          loadingMessage: '',
        }));
        abortControllersRef.current.delete(tabId);
      }
    }
  }, [isGrounded, activeTabIndex, tabs, updateTab]);

  // -- Stop loading --
  const handleStop = useCallback(() => {
    const tabId = activeTab.id;
    const controller = abortControllersRef.current.get(tabId);
    if (controller) {
      controller.abort();
      abortControllersRef.current.delete(tabId);
    }
    updateTab(activeTabIndex, tab => ({
      ...tab,
      loading: false,
      loadingMessage: '',
    }));
  }, [activeTab, activeTabIndex, updateTab]);

  // ============================================================
  // ALL PAGE GENERATION TRIGGERS
  // ============================================================

  const handleOpenSpotifyAlbum = useCallback(() => {
    const spotifyHtml = getAnikaSpotifyPageHtml();
    const spotifyBreadcrumb: Breadcrumb = { sitename: 'spotify.com', page: 'Anika inc - Lambo blunts' };
    const spotifyPage: Page = {
      html: spotifyHtml,
      breadcrumb: spotifyBreadcrumb,
      scrollPosition: 0,
      timestamp: Date.now(),
      tokenCount: { input: 160, output: 950 },
      prompt: ANIKA_SPOTIFY_ALBUM_URL,
      contextHtml: null,
      isGrounded: false,
      groundingSources: [],
      searchEntryPointHtml: '',
    };
    serviceWorkerManager.cachePageHtml(spotifyPage);

    const currentTab = tabsRef.current[activeTabIndexRef.current];
    if (!currentTab || currentTab.history.length === 0 || !currentTab.generatedContent) {
      updateTab(activeTabIndexRef.current, tab => ({
        ...tab,
        history: [spotifyPage],
        currentIndex: 0,
        breadcrumb: spotifyBreadcrumb,
        loading: false,
        loadingMessage: '',
        generatedContent: spotifyHtml,
        tokenCount: { input: 160, output: 950 },
      }));
    } else {
      updateTab(activeTabIndexRef.current, tab => {
        const newHistory = [...tab.history.slice(0, tab.currentIndex + 1), spotifyPage];
        return {
          ...tab,
          history: newHistory,
          currentIndex: newHistory.length - 1,
          breadcrumb: spotifyBreadcrumb,
          loading: false,
          loadingMessage: '',
          generatedContent: spotifyHtml,
          tokenCount: { input: 160, output: 950 },
        };
      });
    }
  }, [updateTab]);

  const handleOpenMediaSuite = useCallback((initialTab: 'suno' | 'youtube' | 'unified' = 'unified') => {
    setMediaSuiteInitialTab(initialTab);
    setIsMediaSuiteOpen(true);
  }, []);

  const handleOpenYouTubeChannel = useCallback(() => {
    const ytHtml = getLeonardYouTubePageHtml();
    const ytBreadcrumb: Breadcrumb = { sitename: 'youtube.com', page: '@LeonardGarcia-l6r' };
    const ytPage: Page = {
      html: ytHtml,
      breadcrumb: ytBreadcrumb,
      scrollPosition: 0,
      timestamp: Date.now(),
      tokenCount: { input: 120, output: 850 },
      prompt: LEONARD_YOUTUBE_URL,
      contextHtml: null,
      isGrounded: false,
      groundingSources: [],
      searchEntryPointHtml: '',
    };
    serviceWorkerManager.cachePageHtml(ytPage);

    const currentTab = tabsRef.current[activeTabIndexRef.current];
    if (!currentTab || currentTab.history.length === 0 || !currentTab.generatedContent) {
      updateTab(activeTabIndexRef.current, tab => ({
        ...tab,
        history: [ytPage],
        currentIndex: 0,
        breadcrumb: ytBreadcrumb,
        loading: false,
        loadingMessage: '',
        generatedContent: ytHtml,
        tokenCount: { input: 120, output: 850 },
      }));
    } else {
      updateTab(activeTabIndexRef.current, tab => {
        const newHistory = [...tab.history.slice(0, tab.currentIndex + 1), ytPage];
        return {
          ...tab,
          history: newHistory,
          currentIndex: newHistory.length - 1,
          breadcrumb: ytBreadcrumb,
          loading: false,
          loadingMessage: '',
          generatedContent: ytHtml,
          tokenCount: { input: 120, output: 850 },
        };
      });
    }
  }, [updateTab]);

  const handleOpenSunoTrack = useCallback(() => {
    const sunoHtml = getLeonardSunoPageHtml();
    const sunoBreadcrumb: Breadcrumb = { sitename: 'suno.com', page: 'Resonance of the Neon Grid' };
    const sunoPage: Page = {
      html: sunoHtml,
      breadcrumb: sunoBreadcrumb,
      scrollPosition: 0,
      timestamp: Date.now(),
      tokenCount: { input: 140, output: 920 },
      prompt: LEONARD_SUNO_URL,
      contextHtml: null,
      isGrounded: false,
      groundingSources: [],
      searchEntryPointHtml: '',
    };
    serviceWorkerManager.cachePageHtml(sunoPage);

    const currentTab = tabsRef.current[activeTabIndexRef.current];
    if (!currentTab || currentTab.history.length === 0 || !currentTab.generatedContent) {
      updateTab(activeTabIndexRef.current, tab => ({
        ...tab,
        history: [sunoPage],
        currentIndex: 0,
        breadcrumb: sunoBreadcrumb,
        loading: false,
        loadingMessage: '',
        generatedContent: sunoHtml,
        tokenCount: { input: 140, output: 920 },
      }));
    } else {
      updateTab(activeTabIndexRef.current, tab => {
        const newHistory = [...tab.history.slice(0, tab.currentIndex + 1), sunoPage];
        return {
          ...tab,
          history: newHistory,
          currentIndex: newHistory.length - 1,
          breadcrumb: sunoBreadcrumb,
          loading: false,
          loadingMessage: '',
          generatedContent: sunoHtml,
          tokenCount: { input: 140, output: 920 },
        };
      });
    }
  }, [updateTab]);

  const handleCreate = useCallback((prompt: string) => {
    if (isAnikaSpotifyUrl(prompt)) {
      handleOpenSpotifyAlbum();
      return;
    }
    if (isLeonardYouTubeUrl(prompt)) {
      handleOpenYouTubeChannel();
      return;
    }
    if (isLeonardSunoUrl(prompt)) {
      handleOpenSunoTrack();
      return;
    }
    const fallback: Breadcrumb = { sitename: siteNameFromPrompt(prompt), page: 'Home' };
    generate(prompt, null, fallback, true);
  }, [generate, handleOpenSpotifyAlbum, handleOpenYouTubeChannel, handleOpenSunoTrack]);

  const handleLinkClick = useCallback((href: string, linkText: string, formState?: FormFieldState[]) => {
    if (isAnikaSpotifyUrl(href)) {
      handleOpenSpotifyAlbum();
      return;
    }
    if (isLeonardYouTubeUrl(href)) {
      handleOpenYouTubeChannel();
      return;
    }
    if (isLeonardSunoUrl(href)) {
      handleOpenSunoTrack();
      return;
    }

    const prompt = `User clicked "${linkText}" (href: ${href})`;
    const isExternal = /^https?:\/\//i.test(href) || /^[a-z0-9-]+\.[a-z]{2,}/i.test(href);

    if (isExternal) {
      const domain = href.replace(/^https?:\/\//, '').split('/')[0];
      const sitename = domain.replace(/^www\./, '').split('.')[0];
      const capitalizedSitename = sitename.charAt(0).toUpperCase() + sitename.slice(1);
      const fallback: Breadcrumb = { sitename: capitalizedSitename, page: 'Home' };
      generate(prompt, null, fallback, true, formState);
    } else {
      const currentSitename = activeTab.breadcrumb.sitename || 'Site';
      const page = parsePageFromHref(href);
      const fallback: Breadcrumb = { sitename: currentSitename, page };
      if (currentPage) {
        generate(prompt, currentPage.html, fallback, true, formState);
      } else {
        generate(prompt, null, fallback, true, formState);
      }
    }
  }, [generate, currentPage, activeTab.breadcrumb, handleOpenSpotifyAlbum, handleOpenYouTubeChannel, handleOpenSunoTrack]);

  const handleAction = useCallback((intent: string, payload?: string, formState?: FormFieldState[]) => {
    if (intent === 'openMediaStudio') {
      handleOpenMediaSuite((payload as any) || 'unified');
      return;
    }
    if (intent === 'openSpotifyAlbum') {
      handleOpenSpotifyAlbum();
      return;
    }
    if (intent === 'openYouTubeChannel') {
      handleOpenYouTubeChannel();
      return;
    }
    if (intent === 'openSunoTrack') {
      handleOpenSunoTrack();
      return;
    }

    if (intent === 'restoreHistoryIndex' && payload !== undefined) {
      const idx = parseInt(payload, 10);
      if (!isNaN(idx) && idx >= 0 && idx < activeTab.history.length) {
        updateTab(activeTabIndex, tab => {
          const page = tab.history[idx];
          return {
            ...tab,
            currentIndex: idx,
            navigationId: tab.navigationId + 1,
            generatedContent: page.html,
            breadcrumb: page.breadcrumb,
            tokenCount: page.tokenCount,
            groundingSources: page.groundingSources || [],
            searchEntryPointHtml: page.searchEntryPointHtml || '',
            loading: false,
            loadingMessage: '',
          };
        });
        return;
      }
    }

    if (!currentPage) return;
    const actionPrompt = payload ? `${intent}: ${payload}` : intent;
    generate(actionPrompt, currentPage.html, activeTab.breadcrumb, false, formState);
  }, [generate, currentPage, activeTab.breadcrumb, activeTab.history, activeTabIndex, updateTab, handleOpenMediaSuite, handleOpenSpotifyAlbum, handleOpenYouTubeChannel, handleOpenSunoTrack]);

  const handleOmnibarNavigate = useCallback((type: 'create' | 'edit', prompt: string) => {
    const trimmed = prompt.trim().toLowerCase();
    if (
      (trimmed.includes('youtube.com/@leonardgarcia-l6r') || trimmed.includes('@leonardgarcia-l6r')) &&
      (trimmed.includes('suno.com/s/wn4wvm9jyd8slh8w') || trimmed.includes('wn4wvm9jyd8slh8w'))
    ) {
      handleOpenMediaSuite('unified');
      handleOpenYouTubeChannel();
      return;
    }

    if (isAnikaSpotifyUrl(prompt)) {
      handleOpenSpotifyAlbum();
      return;
    }

    if (isLeonardYouTubeUrl(prompt)) {
      handleOpenYouTubeChannel();
      return;
    }

    if (isLeonardSunoUrl(prompt)) {
      handleOpenSunoTrack();
      return;
    }

    if (
      trimmed === 'spotify' ||
      trimmed === 'lambo blunts' ||
      trimmed === 'anika inc' ||
      trimmed === 'anika inc - lambo blunts' ||
      trimmed === 'anika spotify'
    ) {
      handleOpenSpotifyAlbum();
      return;
    }

    if (
      trimmed === 'media studio' ||
      trimmed === 'audio studio' ||
      trimmed === 'synthesizer' ||
      trimmed === 'leonard garcia media' ||
      trimmed === 'media suite'
    ) {
      handleOpenMediaSuite('unified');
      return;
    }

    if (
      trimmed === 'do it' ||
      trimmed === 'do-it' ||
      trimmed === 'file business' ||
      trimmed === 'pay and file' ||
      trimmed === 'auto file' ||
      trimmed === 'file llc' ||
      trimmed === 'automate filing' ||
      trimmed === 'corporate filing' ||
      trimmed.startsWith('do it ') ||
      trimmed.startsWith('file my llc') ||
      trimmed.startsWith('start my business')
    ) {
      setBusinessFilingAutoExecute(true);
      setIsBusinessFilingOpen(true);
      return;
    }

    if (type === 'create') {
      const fallback: Breadcrumb = { sitename: prompt, page: 'Home' };
      generate(prompt, null, fallback, true);
    } else {
      if (!currentPage) return;
      const fallback: Breadcrumb = { sitename: activeTab.breadcrumb.sitename, page: prompt };
      generate(prompt, currentPage.html, fallback, false);
    }
  }, [generate, currentPage, activeTab.breadcrumb, handleOpenMediaSuite, handleOpenSpotifyAlbum, handleOpenYouTubeChannel, handleOpenSunoTrack]);

  const handleBack = useCallback(() => {
    if (activeTab.currentIndex > 0) {
      updateTab(activeTabIndex, tab => {
        const newIndex = tab.currentIndex - 1;
        const page = tab.history[newIndex];
        return {
          ...tab,
          currentIndex: newIndex,
          navigationId: tab.navigationId + 1,
          generatedContent: page.html,
          breadcrumb: page.breadcrumb,
          tokenCount: page.tokenCount,
          groundingSources: page.groundingSources || [],
          searchEntryPointHtml: page.searchEntryPointHtml || '',
        };
      });
      // Update grounding to match the page
      const page = activeTab.history[activeTab.currentIndex - 1];
      if (page) setIsGrounded(page.isGrounded);
    }
  }, [activeTab, activeTabIndex, updateTab]);

  const handleForward = useCallback(() => {
    if (activeTab.currentIndex < activeTab.history.length - 1) {
      updateTab(activeTabIndex, tab => {
        const newIndex = tab.currentIndex + 1;
        const page = tab.history[newIndex];
        return {
          ...tab,
          currentIndex: newIndex,
          navigationId: tab.navigationId + 1,
          generatedContent: page.html,
          breadcrumb: page.breadcrumb,
          tokenCount: page.tokenCount,
          groundingSources: page.groundingSources || [],
          searchEntryPointHtml: page.searchEntryPointHtml || '',
        };
      });
      const page = activeTab.history[activeTab.currentIndex + 1];
      if (page) setIsGrounded(page.isGrounded);
    }
  }, [activeTab, activeTabIndex, updateTab]);

  const handleRefresh = useCallback(() => {
    if (currentPage) {
      generate(currentPage.prompt, currentPage.contextHtml, currentPage.breadcrumb, false);
    }
  }, [currentPage, generate]);

  const handleHome = useCallback(() => {
    // Abort any in-flight request
    const tabId = activeTab.id;
    const controller = abortControllersRef.current.get(tabId);
    if (controller) {
      controller.abort();
      abortControllersRef.current.delete(tabId);
    }

    updateTab(activeTabIndex, tab => ({
      ...tab,
      currentIndex: -1,
      loading: false,
      loadingMessage: '',
      generatedContent: '',
      breadcrumb: { sitename: '', page: '' },
      tokenCount: null,
      groundingSources: [],
      searchEntryPointHtml: '',
    }));
  }, [activeTab, activeTabIndex, updateTab]);

  // ============================================================
  // TAB MANAGEMENT
  // ============================================================

  const handleNewTab = useCallback(() => {
    const newTab = createTab();
    setTabs(prev => [...prev, newTab]);
    setActiveTabIndex(tabs.length); // new tab is at the end
  }, [tabs.length]);

  const handleCloseTab = useCallback((index: number) => {
    const closingTab = tabs[index];
    if (closingTab) {
      recentlyClosedTabsRef.current.push(closingTab);
      if (recentlyClosedTabsRef.current.length > 20) {
        recentlyClosedTabsRef.current.shift();
      }
    }

    // Abort any in-flight request for the closing tab
    if (closingTab) {
      const controller = abortControllersRef.current.get(closingTab.id);
      if (controller) {
        controller.abort();
        abortControllersRef.current.delete(closingTab.id);
      }
    }

    if (tabs.length === 1) {
      // Last tab — replace with a fresh one
      const newTab = createTab();
      setTabs([newTab]);
      setActiveTabIndex(0);
    } else {
      setTabs(prev => prev.filter((_, i) => i !== index));
      if (activeTabIndex >= index && activeTabIndex > 0) {
        setActiveTabIndex(prev => prev - 1);
      }
    }
  }, [tabs, activeTabIndex]);

  const handleReopenClosedTab = useCallback(() => {
    const lastClosed = recentlyClosedTabsRef.current.pop();
    if (lastClosed) {
      setTabs(prev => [...prev, lastClosed]);
      setActiveTabIndex(tabs.length);
      const title = lastClosed.breadcrumb?.page || lastClosed.breadcrumb?.sitename || 'New Tab';
      showShortcutFeedback(`Restored tab: ${title}`, 'Ctrl+Shift+T');
    } else {
      showShortcutFeedback('No recently closed tabs to restore', 'Ctrl+Shift+T');
    }
  }, [tabs.length, showShortcutFeedback]);

  const focusAddressBar = useCallback(() => {
    window.dispatchEvent(new CustomEvent('flashlite:focus-address-bar'));
    const omniInput = document.getElementById('omnibar-address-input') as HTMLInputElement | null;
    if (omniInput) {
      omniInput.focus();
      omniInput.select();
    }
  }, []);

  const handleSwitchTab = useCallback((index: number) => {
    setActiveTabIndex(index);
  }, []);

  const handleSelectHistoryPage = useCallback((index: number) => {
    if (index >= 0 && index < activeTab.history.length) {
      updateTab(activeTabIndex, tab => {
        const page = tab.history[index];
        return {
          ...tab,
          currentIndex: index,
          navigationId: tab.navigationId + 1,
          generatedContent: page.html,
          breadcrumb: page.breadcrumb,
          tokenCount: page.tokenCount,
          groundingSources: page.groundingSources || [],
          searchEntryPointHtml: page.searchEntryPointHtml || '',
        };
      });
      const page = activeTab.history[index];
      if (page) setIsGrounded(page.isGrounded);
    }
  }, [activeTab, activeTabIndex, updateTab]);

  const handleScrollUpdate = useCallback((scrollTop: number, scrollPercentage: number) => {
    setCurrentScrollPosition(scrollTop);
    setCurrentScrollPercentage(scrollPercentage);

    // Update the reading list item if this page is in the reading list
    if (currentPage) {
      const key = `${currentPage.breadcrumb.sitename}:${currentPage.breadcrumb.page}:${currentPage.prompt || ''}`;
      serviceWorkerManager.updateReadingListScroll(key, scrollPercentage, scrollTop);
    }
  }, [currentPage]);

  const handleSelectReadingListItem = useCallback((item: ReadingListItem) => {
    setTargetRestoreScroll(item.scrollPosition);
    setCurrentScrollPosition(item.scrollPosition);
    setCurrentScrollPercentage(item.scrollPercentage);

    // Load page into active tab
    updateTab(activeTabIndex, tab => {
      const newHistory = [...tab.history.slice(0, tab.currentIndex + 1), item.page];
      return {
        ...tab,
        history: newHistory,
        currentIndex: newHistory.length - 1,
        breadcrumb: item.page.breadcrumb,
        loading: false,
        loadingMessage: '',
        generatedContent: item.page.html,
        tokenCount: item.page.tokenCount || null,
        groundingSources: item.page.groundingSources || [],
        searchEntryPointHtml: item.page.searchEntryPointHtml || '',
        navigationId: tab.navigationId + 1,
      };
    });
  }, [activeTabIndex, updateTab]);

  const handleClearHistory = useCallback(() => {
    updateTab(activeTabIndex, tab => {
      if (tab.currentIndex >= 0 && tab.history[tab.currentIndex]) {
        // Keep currently viewed page as the sole history item
        const currentPage = tab.history[tab.currentIndex];
        return {
          ...tab,
          history: [currentPage],
          currentIndex: 0,
        };
      }
      return {
        ...tab,
        history: [],
        currentIndex: -1,
      };
    });
  }, [activeTabIndex, updateTab]);

  const handleToggleHistory = useCallback(() => {
    setIsHistoryOpen(prev => !prev);
  }, []);

  const handleCloseHistory = useCallback(() => {
    setIsHistoryOpen(false);
  }, []);

  const handleToggleReaderMode = useCallback(() => {
    updateTab(activeTabIndex, tab => ({
      ...tab,
      isReaderMode: !tab.isReaderMode,
    }));
  }, [activeTabIndex, updateTab]);

  // -- Annotations Management --
  const currentPageKey = useMemo(() => {
    if (!currentPage) return '';
    return getPageAnnotationKey(currentPage.breadcrumb, currentPage.prompt);
  }, [currentPage]);

  const currentAnnotations = useMemo(() => {
    if (!currentPage) return [];
    if (currentPageKey && allAnnotationsMap[currentPageKey]) {
      return allAnnotationsMap[currentPageKey];
    }
    return currentPage.annotations || [];
  }, [currentPage, currentPageKey, allAnnotationsMap]);

  const handleToggleAnnotations = useCallback(() => {
    setIsAnnotationsOpen(prev => !prev);
  }, []);

  const handleAddAnnotation = useCallback(async (annotationData: Omit<PageAnnotation, 'id' | 'createdAt'>) => {
    if (!currentPage || !currentPageKey) return;
    const newAnnotation: PageAnnotation = {
      ...annotationData,
      id: `ann-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      createdAt: Date.now(),
    };
    const updatedAnnotations = [...currentAnnotations, newAnnotation];

    // Save to Service Worker & IndexedDB store
    await serviceWorkerManager.savePageAnnotations(currentPageKey, updatedAnnotations);

    // Sync into current page object in active tab history stack
    updateTab(activeTabIndex, tab => {
      const updatedHistory = tab.history.map((p, idx) => {
        if (idx === tab.currentIndex) {
          const updatedPage = { ...p, annotations: updatedAnnotations };
          serviceWorkerManager.cachePageHtml(updatedPage);
          return updatedPage;
        }
        return p;
      });
      return {
        ...tab,
        history: updatedHistory,
      };
    });
  }, [currentPage, currentPageKey, currentAnnotations, activeTabIndex, updateTab]);

  const handleUpdateAnnotation = useCallback(async (id: string, updates: Partial<PageAnnotation>) => {
    if (!currentPage || !currentPageKey) return;
    const updatedAnnotations = currentAnnotations.map(ann =>
      ann.id === id ? { ...ann, ...updates, updatedAt: Date.now() } : ann
    );

    await serviceWorkerManager.savePageAnnotations(currentPageKey, updatedAnnotations);

    updateTab(activeTabIndex, tab => {
      const updatedHistory = tab.history.map((p, idx) => {
        if (idx === tab.currentIndex) {
          const updatedPage = { ...p, annotations: updatedAnnotations };
          serviceWorkerManager.cachePageHtml(updatedPage);
          return updatedPage;
        }
        return p;
      });
      return {
        ...tab,
        history: updatedHistory,
      };
    });
  }, [currentPage, currentPageKey, currentAnnotations, activeTabIndex, updateTab]);

  const handleDeleteAnnotation = useCallback(async (id: string) => {
    if (!currentPage || !currentPageKey) return;
    const updatedAnnotations = currentAnnotations.filter(ann => ann.id !== id);

    await serviceWorkerManager.savePageAnnotations(currentPageKey, updatedAnnotations);

    updateTab(activeTabIndex, tab => {
      const updatedHistory = tab.history.map((p, idx) => {
        if (idx === tab.currentIndex) {
          const updatedPage = { ...p, annotations: updatedAnnotations };
          serviceWorkerManager.cachePageHtml(updatedPage);
          return updatedPage;
        }
        return p;
      });
      return {
        ...tab,
        history: updatedHistory,
      };
    });
  }, [currentPage, currentPageKey, currentAnnotations, activeTabIndex, updateTab]);

  // -- Text-to-Speech (Listen to Page) Handlers --
  const handleStopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsSpeechPaused(false);
    speechUtteranceRef.current = null;
  }, []);

  const handleToggleSpeech = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    if (isSpeaking && !isSpeechPaused) {
      window.speechSynthesis.pause();
      setIsSpeechPaused(true);
      return;
    }

    if (isSpeaking && isSpeechPaused) {
      window.speechSynthesis.resume();
      setIsSpeechPaused(false);
      return;
    }

    window.speechSynthesis.cancel();
    const pageTitle = currentPage?.breadcrumb.page || currentPage?.breadcrumb.sitename || activeTab.breadcrumb.page || activeTab.breadcrumb.sitename;
    const contentToRead = activeTab.loading ? activeTab.generatedContent : (currentPage?.html || '');
    const text = extractSpokenTextFromHtml(contentToRead, pageTitle);

    if (!text || text.trim().length === 0) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      setIsSpeaking(true);
      setIsSpeechPaused(false);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setIsSpeechPaused(false);
      speechUtteranceRef.current = null;
    };

    utterance.onerror = (e) => {
      console.warn('[App] Speech synthesis error:', e);
      setIsSpeaking(false);
      setIsSpeechPaused(false);
      speechUtteranceRef.current = null;
    };

    speechUtteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [isSpeaking, isSpeechPaused, currentPage, activeTab]);

  // Stop speech when active tab changes or unmounts
  useEffect(() => {
    handleStopSpeech();
  }, [activeTabIndex, handleStopSpeech]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // -- Full Session Import Handler --
  const handleImportHistory = useCallback((importedData: any) => {
    try {
      if (!importedData || typeof importedData !== 'object') {
        console.error('[App] Invalid import data format');
        return;
      }

      if (Array.isArray(importedData.tabs) && importedData.tabs.length > 0) {
        setTabs(importedData.tabs);
        const targetIndex = typeof importedData.activeTabIndex === 'number' && importedData.activeTabIndex >= 0 && importedData.activeTabIndex < importedData.tabs.length
          ? importedData.activeTabIndex
          : 0;
        setActiveTabIndex(targetIndex);
      }

      if (importedData.allAnnotationsMap && typeof importedData.allAnnotationsMap === 'object') {
        setAllAnnotationsMap(importedData.allAnnotationsMap);
        Object.entries(importedData.allAnnotationsMap).forEach(([key, notes]) => {
          if (Array.isArray(notes)) {
            serviceWorkerManager.savePageAnnotations(key, notes as PageAnnotation[]);
          }
        });
      }

      if (Array.isArray(importedData.history) && importedData.history.length > 0) {
        updateTab(activeTabIndex, tab => ({
          ...tab,
          history: importedData.history,
          currentIndex: typeof importedData.currentIndex === 'number' ? importedData.currentIndex : importedData.history.length - 1
        }));
      }
    } catch (err) {
      console.error('[App] Error during session import:', err);
    }
  }, [activeTabIndex, updateTab]);

  // -- Download Current Tabs State, History Stack & Annotations Map as JSON --
  const handleDownloadSessionJson = useCallback(() => {
    const currentTabs = tabsRef.current;
    const currentIdx = activeTabIndexRef.current;
    const activeT = currentTabs[currentIdx] || currentTabs[0];
    const historyStack = activeT ? activeT.history : [];
    const annotationsMap = annotationsMapRef.current || {};

    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      activeTabIndex: currentIdx,
      totalTabs: currentTabs.length,
      tabs: currentTabs,
      historyStack: historyStack,
      history: historyStack,
      annotationsMap: annotationsMap,
      allAnnotationsMap: annotationsMap,
    };

    try {
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
      link.download = `flashlite_session_${timestamp}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('[App] Failed to download session JSON:', err);
    }
  }, []);

  // ============================================================
  // GLOBAL KEYBOARD SHORTCUTS CONTROLLER
  // ============================================================
  const processKeyboardShortcut = useCallback((e: {
    key: string;
    code?: string;
    ctrlKey?: boolean;
    metaKey?: boolean;
    shiftKey?: boolean;
    altKey?: boolean;
    preventDefault?: () => void;
    stopPropagation?: () => void;
    target?: any;
  }) => {
    const isMac = typeof navigator !== 'undefined' && (
      (navigator.platform || '').toUpperCase().includes('MAC') ||
      (navigator.userAgent || '').toUpperCase().includes('MAC')
    );
    const modKey = isMac ? (e.metaKey || e.ctrlKey) : e.ctrlKey;
    const key = (e.key || '').toLowerCase();

    const targetEl = e.target as HTMLElement | null;
    const isEditingText = targetEl && (
      targetEl.tagName === 'INPUT' ||
      targetEl.tagName === 'TEXTAREA' ||
      targetEl.isContentEditable
    );

    // 1. New Tab: Ctrl+T / Cmd+T (without shift)
    if (modKey && !e.shiftKey && key === 't') {
      e.preventDefault?.();
      handleNewTab();
      showShortcutFeedback('New Tab Opened', isMac ? '⌘T' : 'Ctrl+T');
      return;
    }

    // 2. Reopen Closed Tab: Ctrl+Shift+T / Cmd+Shift+T
    if (modKey && e.shiftKey && key === 't') {
      e.preventDefault?.();
      handleReopenClosedTab();
      return;
    }

    // 3. Close Active Tab: Ctrl+W / Cmd+W
    if (modKey && !e.shiftKey && key === 'w') {
      e.preventDefault?.();
      const currentIdx = activeTabIndexRef.current;
      handleCloseTab(currentIdx);
      showShortcutFeedback('Tab Closed', isMac ? '⌘W' : 'Ctrl+W');
      return;
    }

    // 4. Focus Address Bar: Ctrl+L / Cmd+L, Ctrl+K, or Alt+D
    if ((modKey && (key === 'l' || key === 'k')) || (e.altKey && key === 'd')) {
      e.preventDefault?.();
      focusAddressBar();
      showShortcutFeedback('Address Bar Focused', isMac ? '⌘L' : 'Ctrl+L');
      return;
    }

    // 5. Reload Page: Ctrl+R / Cmd+R or F5
    if ((modKey && key === 'r') || e.key === 'F5') {
      e.preventDefault?.();
      handleRefresh();
      showShortcutFeedback('Reloading Page', isMac ? '⌘R' : 'Ctrl+R');
      return;
    }

    // 6. History Drawer: Ctrl+H / Cmd+H
    if (modKey && key === 'h') {
      e.preventDefault?.();
      setIsHistoryOpen(prev => !prev);
      showShortcutFeedback('Tab History Toggled', isMac ? '⌘H' : 'Ctrl+H');
      return;
    }

    // 7. Keyboard Shortcuts Guide: Ctrl+/ / Cmd+/ or '?' (when not typing)
    if ((modKey && key === '/') || (!isEditingText && e.key === '?' && !modKey)) {
      e.preventDefault?.();
      setIsShortcutsHelpOpen(prev => !prev);
      return;
    }

    // 8. Tab Cycling Next: Ctrl+Tab / Ctrl+PageDown (without shift)
    if (e.ctrlKey && !e.shiftKey && (e.key === 'Tab' || e.key === 'PageDown')) {
      e.preventDefault?.();
      const count = tabsRef.current.length;
      if (count > 1) {
        const next = (activeTabIndexRef.current + 1) % count;
        handleSwitchTab(next);
      }
      return;
    }

    // 9. Tab Cycling Previous: Ctrl+Shift+Tab / Ctrl+PageUp
    if (e.ctrlKey && e.shiftKey && (e.key === 'Tab' || e.key === 'PageUp')) {
      e.preventDefault?.();
      const count = tabsRef.current.length;
      if (count > 1) {
        const prev = (activeTabIndexRef.current - 1 + count) % count;
        handleSwitchTab(prev);
      }
      return;
    }

    // 10. Switch to specific Tab: Ctrl+1 through Ctrl+8
    if (modKey && !e.shiftKey && !e.altKey && e.key >= '1' && e.key <= '8') {
      e.preventDefault?.();
      const targetIdx = parseInt(e.key, 10) - 1;
      if (targetIdx >= 0 && targetIdx < tabsRef.current.length) {
        handleSwitchTab(targetIdx);
        showShortcutFeedback(`Switched to Tab ${targetIdx + 1}`, `${isMac ? '⌘' : 'Ctrl+'}${targetIdx + 1}`);
      }
      return;
    }

    // 11. Switch to last tab: Ctrl+9
    if (modKey && !e.shiftKey && !e.altKey && e.key === '9') {
      e.preventDefault?.();
      const lastIdx = tabsRef.current.length - 1;
      if (lastIdx >= 0) {
        handleSwitchTab(lastIdx);
        showShortcutFeedback(`Switched to Last Tab (${lastIdx + 1})`, isMac ? '⌘9' : 'Ctrl+9');
      }
      return;
    }

    // 12. History Navigation Back: Alt+Left / Cmd+[ (when not in text input)
    if (!isEditingText && ((e.altKey && e.key === 'ArrowLeft') || (modKey && e.key === '['))) {
      e.preventDefault?.();
      handleBack();
      return;
    }

    // 13. History Navigation Forward: Alt+Right / Cmd+] (when not in text input)
    if (!isEditingText && ((e.altKey && e.key === 'ArrowRight') || (modKey && e.key === ']'))) {
      e.preventDefault?.();
      handleForward();
      return;
    }

    // 14. Escape key: dismiss active modals/drawers or unfocus address bar
    if (e.key === 'Escape') {
      if (isShortcutsHelpOpen) {
        setIsShortcutsHelpOpen(false);
        return;
      }
      if (isHistoryOpen) {
        setIsHistoryOpen(false);
        return;
      }
      if (isAnnotationsOpen) {
        setIsAnnotationsOpen(false);
        return;
      }
      if (isMediaSuiteOpen) {
        setIsMediaSuiteOpen(false);
        return;
      }
      if (isPublishAppOpen) {
        setIsPublishAppOpen(false);
        return;
      }
      if (isDebuggerOpen) {
        setIsDebuggerOpen(false);
        return;
      }
      if (isBankingOpen) {
        setIsBankingOpen(false);
        return;
      }
      if (isBaseOpen) {
        setIsBaseOpen(false);
        return;
      }
      if (isLawMegaSuiteOpen) {
        setIsLawMegaSuiteOpen(false);
        return;
      }
      if (isNexusHubOpen) {
        setIsNexusHubOpen(false);
        return;
      }
      if (isBusinessFilingOpen) {
        setIsBusinessFilingOpen(false);
        return;
      }
      if (isAuditLogOpen) {
        setIsAuditLogOpen(false);
        return;
      }
      if (isModernBridgeOpen) {
        setIsModernBridgeOpen(false);
        return;
      }
      if (isRemoteSignalsOpen) {
        setIsRemoteSignalsOpen(false);
        return;
      }
      if (isAnikaLamboOpen) {
        setIsAnikaLamboOpen(false);
        return;
      }
      if (isSmartContractChatOpen) {
        setIsSmartContractChatOpen(false);
        return;
      }
      if (isJumpstrMeshOpen) {
        setIsJumpstrMeshOpen(false);
        return;
      }

      // If address bar is focused, blur it
      const activeEl = document.activeElement as HTMLElement | null;
      if (activeEl && (activeEl.id === 'omnibar-address-input' || activeEl.classList.contains('omnibar-input'))) {
        activeEl.blur();
      }
    }
  }, [
    handleNewTab,
    handleReopenClosedTab,
    handleCloseTab,
    focusAddressBar,
    handleRefresh,
    handleSwitchTab,
    handleBack,
    handleForward,
    showShortcutFeedback,
    isShortcutsHelpOpen,
    isHistoryOpen,
    isAnnotationsOpen,
    isMediaSuiteOpen,
    isPublishAppOpen,
    isDebuggerOpen,
    isBankingOpen,
    isBaseOpen,
    isLawMegaSuiteOpen,
    isNexusHubOpen,
    isBusinessFilingOpen,
    isAuditLogOpen,
    isModernBridgeOpen,
    isRemoteSignalsOpen,
    isAnikaLamboOpen,
    isSmartContractChatOpen,
    isJumpstrMeshOpen,
  ]);

  // Global window listener for keydown (capture phase) & iframe postMessage events
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      processKeyboardShortcut(e);
    };

    const handleWindowMessage = (e: MessageEvent) => {
      if (e.data?.type === 'GLOBAL_KEYBOARD_SHORTCUT' && e.data.shortcut) {
        processKeyboardShortcut(e.data.shortcut);
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    window.addEventListener('message', handleWindowMessage);

    return () => {
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
      window.removeEventListener('message', handleWindowMessage);
    };
  }, [processKeyboardShortcut]);

  const isNewTab = activeTab.currentIndex === -1 && !activeTab.loading;
  const displayContent = activeTab.loading ? activeTab.generatedContent : (currentPage?.html || '');
  const canEnableReaderMode = !isNewTab && !activeTab.loading && !!displayContent && displayContent.trim().length > 0;
  const canListen = !isNewTab && !!displayContent && displayContent.trim().length > 0;

  return (
    <OuterFrame
      tokenCount={activeTab.tokenCount}
      isLoading={activeTab.loading}
    >
      <BrowserShell
        breadcrumb={activeTab.breadcrumb}
        isLoading={activeTab.loading}
        loadingMessage={activeTab.loadingMessage}
        onNavigate={handleOmnibarNavigate}
        onBack={handleBack}
        onForward={handleForward}
        onRefresh={handleRefresh}
        onStop={handleStop}
        onHome={handleHome}
        canGoBack={activeTab.currentIndex > 0}
        canGoForward={activeTab.currentIndex < activeTab.history.length - 1}
        groundingSources={activeTab.groundingSources}
        searchEntryPointHtml={activeTab.searchEntryPointHtml}
        tabs={tabs}
        activeTabIndex={activeTabIndex}
        onNewTab={handleNewTab}
        onCloseTab={handleCloseTab}
        onSwitchTab={handleSwitchTab}
        isGrounded={isGrounded}
        onToggleGrounding={() => setIsGrounded(prev => !prev)}
        isHistoryOpen={isHistoryOpen}
        onToggleHistory={handleToggleHistory}
        onCloseHistory={handleCloseHistory}
        currentHistory={activeTab.history}
        currentHistoryIndex={activeTab.currentIndex}
        onSelectHistoryPage={handleSelectHistoryPage}
        onClearHistory={handleClearHistory}
        onOpenHardware={() => setIsHardwareOpen(true)}
        onOpenHouseBuyer={() => setIsHouseBuyerOpen(true)}
        onOpenBanking={() => {
          setBankingInitialTab(undefined);
          setIsBankingOpen(true);
        }}
        onOpenGoogleNexus={() => {
          setBankingInitialTab('google_nexus');
          setIsBankingOpen(true);
        }}
        onOpenBase={() => setIsBaseOpen(true)}
        onOpenLawyer={() => setIsLawyerOpen(true)}
        onOpenCriminalDefense={() => setIsCriminalDefenseOpen(true)}
        onOpenPierceCountyLawyer={() => setIsPierceCountyLawyerOpen(true)}
        onOpenCourtFiling={() => setIsCourtFilingOpen(true)}
        onOpenLawMegaSuite={() => setIsLawMegaSuiteOpen(true)}
        onOpenNexusHub={() => setIsNexusHubOpen(true)}
        onOpenBusinessFiling={() => setIsBusinessFilingOpen(true)}
        onOpenModernBridge={() => setIsModernBridgeOpen(true)}
        onOpenAuditLog={() => setIsAuditLogOpen(true)}
        onOpenRemoteSignals={() => setIsRemoteSignalsOpen(true)}
        onOpenAnikaLamborghini={() => setIsAnikaLamboOpen(true)}
        onOpenSmartContractChat={() => setIsSmartContractChatOpen(true)}
        onOpenDebugger={() => setIsDebuggerOpen(true)}
        onToggleSpeech={handleToggleSpeech}
        onStopSpeech={handleStopSpeech}
        isSpeaking={isSpeaking}
        isSpeechPaused={isSpeechPaused}
        canListen={canListen}
        allAnnotationsMap={allAnnotationsMap}
        onImportHistory={handleImportHistory}
        isOnline={isOnline}
        isReaderMode={!!activeTab.isReaderMode}
        onToggleReaderMode={handleToggleReaderMode}
        canEnableReaderMode={canEnableReaderMode}
        currentScrollPercentage={currentScrollPercentage}
        currentScrollPosition={currentScrollPosition}
        onSelectReadingListItem={handleSelectReadingListItem}
        onOpenAnnotations={handleToggleAnnotations}
        annotationsCount={currentAnnotations.length}
        isAnnotationsOpen={isAnnotationsOpen}
        onDownloadSessionJson={handleDownloadSessionJson}
        onOpenMediaSuite={handleOpenMediaSuite}
        onOpenYouTubeChannel={handleOpenYouTubeChannel}
        onOpenSpotifyAlbum={handleOpenSpotifyAlbum}
        onOpenSunoTrack={handleOpenSunoTrack}
        onOpenPublishApp={() => setIsPublishAppOpen(true)}
        onOpenKeyboardShortcuts={() => setIsShortcutsHelpOpen(true)}
        onOpenJumpstrMesh={(tab) => {
          if (tab) setJumpstrMeshInitialTab(tab);
          setIsJumpstrMeshOpen(true);
        }}
      >
        {isNewTab ? (
          <NewTab
            onCreatePage={handleCreate}
            onOpenHardware={() => setIsHardwareOpen(true)}
            onOpenHouseBuyer={() => setIsHouseBuyerOpen(true)}
            onOpenBanking={() => {
              setBankingInitialTab(undefined);
              setIsBankingOpen(true);
            }}
            onOpenGoogleNexus={() => {
              setBankingInitialTab('google_nexus');
              setIsBankingOpen(true);
            }}
            onOpenBase={() => setIsBaseOpen(true)}
            onOpenLawyer={() => setIsLawyerOpen(true)}
            onOpenBusinessFiling={() => setIsBusinessFilingOpen(true)}
            onOpenModernBridge={() => setIsModernBridgeOpen(true)}
            onOpenRemoteSignals={() => setIsRemoteSignalsOpen(true)}
            onOpenAnikaLamborghini={() => setIsAnikaLamboOpen(true)}
            onOpenSmartContractChat={() => setIsSmartContractChatOpen(true)}
            onOpenYouTubeChannel={handleOpenYouTubeChannel}
            onOpenSpotifyAlbum={handleOpenSpotifyAlbum}
            onOpenSunoTrack={handleOpenSunoTrack}
            onOpenMediaSuite={handleOpenMediaSuite}
            onOpenCoinbasePortal={() => {
              window.open('https://coinbase.com/join/ZNY2NZL?src=android-share', '_blank');
            }}
            onOpenAiStudioPreview={() => {
              window.open('https://aistudio.google.com/apps/7924344e-9d81-4cc2-88fe-245679d3c50d?showPreview=true', '_blank');
            }}
            onOpenPublishApp={() => setIsPublishAppOpen(true)}
            onOpenJumpstrMesh={(tab) => {
              if (tab) setJumpstrMeshInitialTab(tab);
              setIsJumpstrMeshOpen(true);
            }}
          />
        ) : activeTab.isReaderMode ? (
          <ReaderView
            htmlContent={displayContent}
            breadcrumb={activeTab.breadcrumb}
            onExitReaderMode={handleToggleReaderMode}
            onScrollUpdate={handleScrollUpdate}
            initialScrollPosition={targetRestoreScroll}
            onOpenAnnotations={handleToggleAnnotations}
            annotationsCount={currentAnnotations.length}
          />
        ) : (
          <Sandbox
            htmlContent={displayContent}
            onNavigate={handleLinkClick}
            onAction={handleAction}
            onScrollUpdate={handleScrollUpdate}
            initialScrollPosition={targetRestoreScroll}
          />
        )}
      </BrowserShell>

      {/* Local Annotations & Private Notes Drawer */}
      {isAnnotationsOpen && (
        <LocalAnnotationsDrawer
          isOpen={isAnnotationsOpen}
          onClose={() => setIsAnnotationsOpen(false)}
          annotations={currentAnnotations}
          onAddAnnotation={handleAddAnnotation}
          onUpdateAnnotation={handleUpdateAnnotation}
          onDeleteAnnotation={handleDeleteAnnotation}
          pageTitle={
            currentPage?.breadcrumb.page
              ? `${currentPage.breadcrumb.sitename} › ${currentPage.breadcrumb.page}`
              : (currentPage?.breadcrumb.sitename || 'Current Page')
          }
          selectedSnippet={activeSelectedSnippet}
          onClearSelectedSnippet={() => setActiveSelectedSnippet(undefined)}
        />
      )}

      {/* Interactive Banking & Treasury Modal Panel */}
      {isBankingOpen && (
        <BankingPanel
          isOpen={isBankingOpen}
          initialTab={bankingInitialTab}
          onClose={() => {
            setIsBankingOpen(false);
            setBankingInitialTab(undefined);
          }}
          onOpenBase={() => {
            setIsBankingOpen(false);
            setIsBaseOpen(true);
          }}
          onOpenLawyer={() => {
            setIsBankingOpen(false);
            setIsLawyerOpen(true);
          }}
          onOpenAuditLog={() => {
            setIsBankingOpen(false);
            setIsAuditLogOpen(true);
          }}
          onOpenLamborghini={() => {
            setIsBankingOpen(false);
            setIsAnikaLamboOpen(true);
          }}
          onOpenCoinbasePortal={() => {
            window.open('https://coinbase.com/join/ZNY2NZL?src=android-share', '_blank');
          }}
          onOpenJumpstrMesh={(tab) => {
            setIsBankingOpen(false);
            if (tab) setJumpstrMeshInitialTab(tab);
            setIsJumpstrMeshOpen(true);
          }}
        />
      )}

      {/* Base Network Web3 & Smart Contracts Panel */}
      {isBaseOpen && (
        <BaseNetworkPanel
          isOpen={isBaseOpen}
          onClose={() => setIsBaseOpen(false)}
          onOpenBanking={() => {
            setIsBaseOpen(false);
            setIsBankingOpen(true);
          }}
          onOpenLawyer={() => {
            setIsBaseOpen(false);
            setIsLawyerOpen(true);
          }}
          onOpenSmartContractChat={() => {
            setIsBaseOpen(false);
            setIsSmartContractChatOpen(true);
          }}
        />
      )}

      {/* AI Lawyer Counsel Hub & Real-Time Law Dictionary */}
      {isLawyerOpen && (
        <AILawyerCounselHub
          isOpen={isLawyerOpen}
          onClose={() => setIsLawyerOpen(false)}
          onOpenBanking={() => {
            setIsLawyerOpen(false);
            setIsBankingOpen(true);
          }}
          onOpenBase={() => {
            setIsLawyerOpen(false);
            setIsBaseOpen(true);
          }}
          onOpenSmartContractChat={() => {
            setIsLawyerOpen(false);
            setIsSmartContractChatOpen(true);
          }}
        />
      )}

      {/* AI Criminal Defense Counsel & LINX Court Team Hub */}
      {isCriminalDefenseOpen && (
        <AICriminalDefenseCounselHub
          isOpen={isCriminalDefenseOpen}
          onClose={() => setIsCriminalDefenseOpen(false)}
        />
      )}

      {/* Pierce County AI Lawyer Legal Engine (Branch 1) */}
      {isPierceCountyLawyerOpen && (
        <PierceCountyLegalBranch
          isOpen={isPierceCountyLawyerOpen}
          onClose={() => setIsPierceCountyLawyerOpen(false)}
        />
      )}

      {/* Pierce County Superior Court Legal Filing Dashboard */}
      {isCourtFilingOpen && (
        <CourtFilingDashboard
          isOpen={isCourtFilingOpen}
          onClose={() => setIsCourtFilingOpen(false)}
        />
      )}

      {/* OmniJuris Global Autonomous AI Law Firm MegaSuite */}
      {isLawMegaSuiteOpen && (
        <OmniJurisLawFirmMegaSuite
          isOpen={isLawMegaSuiteOpen}
          onClose={() => setIsLawMegaSuiteOpen(false)}
        />
      )}

      {/* Nexus Mesh V4 Institutional Browser Wallet Hub */}
      {isNexusHubOpen && (
        <InstitutionalBrowserWalletHub
          isOpen={isNexusHubOpen}
          onClose={() => setIsNexusHubOpen(false)}
          onOpenLawSuite={() => {
            setIsNexusHubOpen(false);
            setIsLawMegaSuiteOpen(true);
          }}
          onOpenBasePanel={() => {
            setIsNexusHubOpen(false);
            setIsBaseOpen(true);
          }}
          onOpenBanking={() => {
            setIsNexusHubOpen(false);
            setIsBankingOpen(true);
          }}
          onOpenRemoteSignals={() => {
            setIsNexusHubOpen(false);
            setIsRemoteSignalsOpen(true);
          }}
          onOpenAnikaLamborghini={() => {
            setIsNexusHubOpen(false);
            setIsAnikaLamboOpen(true);
          }}
        />
      )}

      {/* OmniBusiness Enterprise Corporate Filing Suite & Regulatory Dispatch */}
      {isBusinessFilingOpen && (
        <BusinessFilingAutomationSuite
          isOpen={isBusinessFilingOpen}
          initialAutoExecute={businessFilingAutoExecute}
          onClose={() => {
            setIsBusinessFilingOpen(false);
            setBusinessFilingAutoExecute(false);
          }}
          onOpenInstitutionalHub={() => {
            setIsBusinessFilingOpen(false);
            setIsNexusHubOpen(true);
          }}
          onOpenLawMegaSuite={() => {
            setIsBusinessFilingOpen(false);
            setIsLawMegaSuiteOpen(true);
          }}
          onOpenAuditLog={() => {
            setIsBusinessFilingOpen(false);
            setIsAuditLogOpen(true);
          }}
        />
      )}

      {/* Modern Technology Integration Bridge (EVM, Solidity 0.8.28, UCC Art 12 CER, Webhook Mesh) */}
      {isModernBridgeOpen && (
        <ModernTechBridgePanel
          isOpen={isModernBridgeOpen}
          onClose={() => setIsModernBridgeOpen(false)}
        />
      )}

      {/* Real-Time EVM & Base Bridge Corporate Filing Audit Log Modal */}
      {isAuditLogOpen && (
        <CorporateFilingAuditLogModal
          isOpen={isAuditLogOpen}
          onClose={() => setIsAuditLogOpen(false)}
          onOpenBaseWeb3={() => {
            setIsAuditLogOpen(false);
            setIsBaseOpen(true);
          }}
          onOpenBusinessFiling={() => {
            setIsAuditLogOpen(false);
            setIsBusinessFilingOpen(true);
          }}
          onOpenModernBridge={() => {
            setIsAuditLogOpen(false);
            setIsModernBridgeOpen(true);
          }}
        />
      )}

      {/* OmniEstate Autonomous House Buying & Real Estate Acquisition Suite */}
      {isHouseBuyerOpen && (
        <HouseBuyerSuite
          isOpen={isHouseBuyerOpen}
          onClose={() => setIsHouseBuyerOpen(false)}
          onOpenBanking={() => {
            setIsHouseBuyerOpen(false);
            setIsBankingOpen(true);
          }}
          onOpenLawyer={() => {
            setIsHouseBuyerOpen(false);
            setIsLawMegaSuiteOpen(true);
          }}
          onOpenLamborghiniSuite={() => {
            setIsHouseBuyerOpen(false);
            setIsAnikaLamboOpen(true);
          }}
        />
      )}

      {/* OmniHardware Bare-Metal Silicon & Infrastructure Rack Controller */}
      {isHardwareOpen && (
        <HardwareRackControllerModal
          isOpen={isHardwareOpen}
          onClose={() => setIsHardwareOpen(false)}
          onOpenBanking={() => {
            setIsHardwareOpen(false);
            setIsBankingOpen(true);
          }}
          onOpenLawyer={() => {
            setIsHardwareOpen(false);
            setIsLawMegaSuiteOpen(true);
          }}
          onOpenHouseBuyer={() => {
            setIsHardwareOpen(false);
            setIsHouseBuyerOpen(true);
          }}
        />
      )}

      {/* Out-of-Sandbox Remote Signal Command Hub & Telemetry System */}
      {isRemoteSignalsOpen && (
        <RemoteSignalCommandHub
          isOpen={isRemoteSignalsOpen}
          onClose={() => setIsRemoteSignalsOpen(false)}
          onOpenBanking={() => {
            setIsRemoteSignalsOpen(false);
            setIsBankingOpen(true);
          }}
          onOpenLawyer={() => {
            setIsRemoteSignalsOpen(false);
            setIsLawMegaSuiteOpen(true);
          }}
          onOpenHardware={() => {
            setIsRemoteSignalsOpen(false);
            setIsHardwareOpen(true);
          }}
          onOpenBasePanel={() => {
            setIsRemoteSignalsOpen(false);
            setIsBaseOpen(true);
          }}
        />
      )}

      {/* Anika Incorporated × Automobili Lamborghini S.p.A. Partnership & M&A Suite */}
      {isAnikaLamboOpen && (
        <AnikaLamborghiniPartnershipSuite
          isOpen={isAnikaLamboOpen}
          initialTab="pickup_status"
          onClose={() => setIsAnikaLamboOpen(false)}
          onOpenBanking={() => {
            setIsAnikaLamboOpen(false);
            setIsBankingOpen(true);
          }}
          onOpenLawyer={() => {
            setIsAnikaLamboOpen(false);
            setIsLawMegaSuiteOpen(true);
          }}
          onOpenRemoteSignals={() => {
            setIsAnikaLamboOpen(false);
            setIsRemoteSignalsOpen(true);
          }}
          onOpenBasePanel={() => {
            setIsAnikaLamboOpen(false);
            setIsBaseOpen(true);
          }}
          onOpenKeys={() => {
            setIsAnikaLamboOpen(false);
            setIsHouseBuyerOpen(true);
          }}
          onOpenAuditLog={() => {
            setIsAnikaLamboOpen(false);
            setIsAuditLogOpen(true);
          }}
          onOpenClosedLoopBanking={() => {
            setIsAnikaLamboOpen(false);
            setIsBankingOpen(true);
          }}
        />
      )}

      {/* Visual State & Component Tree Debugger */}
      {isDebuggerOpen && (
        <VisualStateDebugger
          isOpen={isDebuggerOpen}
          onClose={() => setIsDebuggerOpen(false)}
          tabs={tabs}
          activeTabIndex={activeTabIndex}
          allAnnotationsMap={allAnnotationsMap}
          isGrounded={isGrounded}
          onSelectTab={(idx) => setActiveTabIndex(idx)}
        />
      )}

      {/* AI In-Chat Smart Contract Deployment Engine (Solidity 0.8.28 viaIR) */}
      {isSmartContractChatOpen && (
        <AISmartContractChatModal
          isOpen={isSmartContractChatOpen}
          onClose={() => setIsSmartContractChatOpen(false)}
          onOpenBasePanel={() => {
            setIsSmartContractChatOpen(false);
            setIsBaseOpen(true);
          }}
          onOpenBanking={() => {
            setIsSmartContractChatOpen(false);
            setIsBankingOpen(true);
          }}
          onOpenLawSuite={() => {
            setIsSmartContractChatOpen(false);
            setIsLawMegaSuiteOpen(true);
          }}
          onOpenAuditLog={() => {
            setIsSmartContractChatOpen(false);
            setIsAuditLogOpen(true);
          }}
        />
      )}

      {/* Leonard Garcia Official Media Studio & Audio Synthesizer Suite */}
      {isMediaSuiteOpen && (
        <LeonardGarciaMediaSuite
          isOpen={isMediaSuiteOpen}
          onClose={() => setIsMediaSuiteOpen(false)}
          defaultTab={mediaSuiteInitialTab}
          onNavigateToTab={(url, _title) => {
            setIsMediaSuiteOpen(false);
            if (isAnikaSpotifyUrl(url)) {
              handleOpenSpotifyAlbum();
            } else if (isLeonardYouTubeUrl(url)) {
              handleOpenYouTubeChannel();
            } else if (isLeonardSunoUrl(url)) {
              handleOpenSunoTrack();
            } else {
              handleCreate(url);
            }
          }}
        />
      )}

      {/* Production Publish & Cloud Run Deployment Modal */}
      {isPublishAppOpen && (
        <PublishAppModal
          isOpen={isPublishAppOpen}
          onClose={() => setIsPublishAppOpen(false)}
        />
      )}

      {/* Jumpstr Institutional Mesh OS & Telemetry Panel (23 Nodes) */}
      {isJumpstrMeshOpen && (
        <JumpstrMeshPanel
          isOpen={isJumpstrMeshOpen}
          onClose={() => setIsJumpstrMeshOpen(false)}
          initialTab={jumpstrMeshInitialTab}
        />
      )}

      {/* Global Keyboard Shortcuts Help Modal */}
      {isShortcutsHelpOpen && (
        <KeyboardShortcutsModal
          isOpen={isShortcutsHelpOpen}
          onClose={() => setIsShortcutsHelpOpen(false)}
        />
      )}

      {/* Visual Feedback Pill for Global Shortcuts */}
      {shortcutFeedback && (
        <aside aria-label="Shortcut feedback notification" className="fixed bottom-5 right-5 z-[9999] pointer-events-none transition-all duration-200 ease-out">
          <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-[#0f121d]/95 border border-[#2b3350] shadow-2xl backdrop-blur-md text-white text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-zinc-200">{shortcutFeedback.message}</span>
            <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-zinc-800/90 rounded border border-zinc-700 text-cyan-300">
              {shortcutFeedback.key}
            </kbd>
          </div>
        </aside>
      )}

    </OuterFrame>
  );
};

export default App;