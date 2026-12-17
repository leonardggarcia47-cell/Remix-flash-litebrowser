import React, { useRef, useCallback, useState, useEffect } from 'react';
import { AddressBar } from './AddressBar';
import { HistorySidebar } from './HistorySidebar';
import { Breadcrumb, GroundingSource, Tab, Page, ReadingListItem, PageAnnotation } from '../types';

interface BrowserShellProps {
  children: React.ReactNode;
  breadcrumb: Breadcrumb;
  isLoading: boolean;
  loadingMessage: string;
  onNavigate: (type: 'create' | 'edit', prompt: string) => void;
  onBack: () => void;
  onForward: () => void;
  onRefresh: () => void;
  onStop: () => void;
  onHome: () => void;
  canGoBack: boolean;
  canGoForward: boolean;
  groundingSources: GroundingSource[];
  searchEntryPointHtml: string;
  tabs: Tab[];
  activeTabIndex: number;
  onNewTab: () => void;
  onCloseTab: (index: number) => void;
  onSwitchTab: (index: number) => void;
  isGrounded: boolean;
  onToggleGrounding: () => void;
  isHistoryOpen: boolean;
  onToggleHistory: () => void;
  onCloseHistory: () => void;
  currentHistory: Page[];
  currentHistoryIndex: number;
  onSelectHistoryPage: (index: number) => void;
  onClearHistory?: () => void;
  onOpenHardware?: () => void;
  onOpenHouseBuyer?: () => void;
  onOpenBanking?: () => void;
  onOpenBase?: () => void;
  onOpenLawyer?: () => void;
  onOpenCriminalDefense?: () => void;
  onOpenPierceCountyLawyer?: () => void;
  onOpenCourtFiling?: () => void;
  onOpenDebugger?: () => void;
  onOpenLawMegaSuite?: () => void;
  onOpenNexusHub?: () => void;
  onOpenBusinessFiling?: () => void;
  onOpenGoogleNexus?: () => void;
  onOpenModernBridge?: () => void;
  onOpenAuditLog?: () => void;
  onOpenRemoteSignals?: () => void;
  onOpenAnikaLamborghini?: () => void;
  onOpenSmartContractChat?: () => void;
  onToggleSpeech?: () => void;
  onStopSpeech?: () => void;
  isSpeaking?: boolean;
  isSpeechPaused?: boolean;
  canListen?: boolean;
  allAnnotationsMap?: Record<string, PageAnnotation[]>;
  onImportHistory?: (data: { tabs?: Tab[]; allAnnotationsMap?: Record<string, PageAnnotation[]>; history?: Page[]; activeTabIndex?: number }) => void;
  isOnline?: boolean;
  isReaderMode?: boolean;
  onToggleReaderMode?: () => void;
  canEnableReaderMode?: boolean;
  currentScrollPercentage?: number;
  currentScrollPosition?: number;
  onSelectReadingListItem?: (item: ReadingListItem) => void;
  onOpenAnnotations?: () => void;
  annotationsCount?: number;
  isAnnotationsOpen?: boolean;
  onDownloadSessionJson?: () => void;
  onOpenMediaSuite?: (tab?: 'suno' | 'youtube' | 'unified') => void;
  onOpenYouTubeChannel?: () => void;
  onOpenSpotifyAlbum?: () => void;
  onOpenSunoTrack?: () => void;
  onOpenPublishApp?: () => void;
  onOpenJumpstrMesh?: (initialTab?: 'Pulse' | 'Cash' | 'Clearing' | 'IP Vault' | 'Patent' | 'Mesh') => void;
  onOpenKeyboardShortcuts?: () => void;
}

export const BrowserShell: React.FC<BrowserShellProps> = ({
  children,
  breadcrumb,
  isLoading,
  loadingMessage,
  onNavigate,
  onBack,
  onForward,
  onRefresh,
  onStop,
  onHome,
  canGoBack,
  canGoForward,
  groundingSources,
  searchEntryPointHtml,
  tabs,
  activeTabIndex,
  onNewTab,
  onCloseTab,
  onSwitchTab,
  isGrounded,
  onToggleGrounding,
  isHistoryOpen,
  onToggleHistory,
  onCloseHistory,
  currentHistory,
  currentHistoryIndex,
  onSelectHistoryPage,
  onClearHistory,
  onOpenHardware,
  onOpenHouseBuyer,
  onOpenBanking,
  onOpenBase,
  onOpenLawyer,
  onOpenCriminalDefense,
  onOpenPierceCountyLawyer,
  onOpenCourtFiling,
  onOpenDebugger,
  onOpenLawMegaSuite,
  onOpenNexusHub,
  onOpenBusinessFiling,
  onOpenGoogleNexus,
  onOpenModernBridge,
  onOpenAuditLog,
  onOpenRemoteSignals,
  onOpenAnikaLamborghini,
  onOpenSmartContractChat,
  onToggleSpeech,
  onStopSpeech,
  isSpeaking = false,
  isSpeechPaused = false,
  canListen = false,
  allAnnotationsMap = {},
  onImportHistory,
  isOnline = true,
  isReaderMode = false,
  onToggleReaderMode,
  canEnableReaderMode = false,
  currentScrollPercentage = 0,
  currentScrollPosition = 0,
  onSelectReadingListItem,
  onOpenAnnotations,
  annotationsCount = 0,
  isAnnotationsOpen = false,
  onDownloadSessionJson,
  onOpenMediaSuite,
  onOpenYouTubeChannel,
  onOpenSpotifyAlbum,
  onOpenSunoTrack,
  onOpenPublishApp,
  onOpenJumpstrMesh,
  onOpenKeyboardShortcuts,
}) => {
  const shellRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleChange);
    return () => document.removeEventListener('fullscreenchange', handleChange);
  }, []);

  const handleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      shellRef.current?.requestFullscreen?.();
    }
  }, []);

  const getTabTitle = (tab: Tab, index: number) => {
    if (tab.loading) return 'Generating...';
    const bc = tab.breadcrumb;
    return bc.page || bc.sitename || 'New Tab';
  };

  return (
    <div className="browser-shell" ref={shellRef}>
      {/* Tab Bar */}
      <div className="tab-bar">
        <div className="tab-list" role="tablist">
          {tabs.map((tab, index) => (
            <div
              key={tab.id}
              className={`tab ${index === activeTabIndex ? 'active-tab' : ''}`}
              onClick={() => onSwitchTab(index)}
              role="tab"
              tabIndex={0}
              aria-selected={index === activeTabIndex}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSwitchTab(index);
                }
              }}
            >
              {tab.loading && <div className="tab-spinner" aria-hidden="true" />}
              <span className="tab-title">
                {getTabTitle(tab, index)}
              </span>
              <button
                className="tab-close"
                onClick={(e) => {
                  e.stopPropagation();
                  onCloseTab(index);
                }}
                title="Close tab (Ctrl+W)"
                aria-label="Close tab"
              >
                ×
              </button>
            </div>
          ))}
          <button className="tab-new" onClick={onNewTab} title="New Tab (Ctrl+T)" aria-label="New Tab">
            <span>+</span>
          </button>
        </div>
        {/* Fullscreen button — right side of tab bar */}
        <button className="tab-bar-btn" onClick={handleFullscreen} title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'} aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}>
          <span className="material-symbols-outlined">{isFullscreen ? 'close_fullscreen' : 'fullscreen'}</span>
        </button>
      </div>

      {/* Address Bar */}
      <AddressBar
        breadcrumb={breadcrumb}
        isLoading={isLoading}
        loadingMessage={loadingMessage}
        onNavigate={onNavigate}
        onBack={onBack}
        onForward={onForward}
        onRefresh={onRefresh}
        onStop={onStop}
        onHome={onHome}
        canGoBack={canGoBack}
        canGoForward={canGoForward}
        isGrounded={isGrounded}
        onToggleGrounding={onToggleGrounding}
        onToggleHistory={onToggleHistory}
        isHistoryOpen={isHistoryOpen}
        historyCount={currentHistory.length}
        onOpenHardware={onOpenHardware}
        onOpenHouseBuyer={onOpenHouseBuyer}
        onOpenBanking={onOpenBanking}
        onOpenBase={onOpenBase}
        onOpenLawyer={onOpenLawyer}
        onOpenCriminalDefense={onOpenCriminalDefense}
        onOpenPierceCountyLawyer={onOpenPierceCountyLawyer}
        onOpenCourtFiling={onOpenCourtFiling}
        onOpenDebugger={onOpenDebugger}
        onOpenLawMegaSuite={onOpenLawMegaSuite}
        onOpenNexusHub={onOpenNexusHub}
        onOpenBusinessFiling={onOpenBusinessFiling}
        onOpenGoogleNexus={onOpenGoogleNexus}
        onOpenModernBridge={onOpenModernBridge}
        onOpenAuditLog={onOpenAuditLog}
        onOpenRemoteSignals={onOpenRemoteSignals}
        onOpenAnikaLamborghini={onOpenAnikaLamborghini}
        onOpenSmartContractChat={onOpenSmartContractChat}
        onToggleSpeech={onToggleSpeech}
        onStopSpeech={onStopSpeech}
        isSpeaking={isSpeaking}
        isSpeechPaused={isSpeechPaused}
        canListen={canListen}
        isOnline={isOnline}
        isReaderMode={isReaderMode}
        onToggleReaderMode={onToggleReaderMode}
        canEnableReaderMode={canEnableReaderMode}
        onOpenAnnotations={onOpenAnnotations}
        annotationsCount={annotationsCount}
        isAnnotationsOpen={isAnnotationsOpen}
        onDownloadSessionJson={onDownloadSessionJson}
        onOpenMediaSuite={onOpenMediaSuite}
        onOpenYouTubeChannel={onOpenYouTubeChannel}
        onOpenSpotifyAlbum={onOpenSpotifyAlbum}
        onOpenSunoTrack={onOpenSunoTrack}
        tabs={tabs}
        currentHistory={currentHistory}
        allAnnotationsMap={allAnnotationsMap}
        onOpenPublishApp={onOpenPublishApp}
        onOpenJumpstrMesh={onOpenJumpstrMesh}
        onOpenKeyboardShortcuts={onOpenKeyboardShortcuts}
      />

      {/* Main Body Area: Viewport + Expandable History Sidebar */}
      <div className="browser-main-area">
        {/* Viewport */}
        <div className="browser-viewport">
          {children}
        </div>

        {/* Expandable History Sidebar */}
        {isHistoryOpen && (
          <HistorySidebar
            isOpen={isHistoryOpen}
            onClose={onCloseHistory}
            history={currentHistory}
            currentIndex={currentHistoryIndex}
            onSelectPage={onSelectHistoryPage}
            onClearHistory={onClearHistory}
            allTabs={tabs}
            activeTabIndex={activeTabIndex}
            allAnnotationsMap={allAnnotationsMap}
            onImportHistory={onImportHistory}
            isOnline={isOnline}
            currentScrollPercentage={currentScrollPercentage}
            currentScrollPosition={currentScrollPosition}
            onSelectReadingListItem={onSelectReadingListItem}
          />
        )}
      </div>

      {/* Grounding Attribution Row */}
      {(groundingSources.length > 0 || searchEntryPointHtml) && (
        <div className="grounding-row">
          {/* Source Chips */}
          {groundingSources.length > 0 && (
            <div className="sources-container">
              <div className="sources-row">
                {groundingSources.map((source, i) => (
                  <a
                    key={i}
                    className="source-chip"
                    href={source.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={source.title}
                  >
                    <img
                      className="source-favicon"
                      src={`https://www.google.com/s2/favicons?sz=16&domain=${source.title}`}
                      alt=""
                    />
                    {source.title}
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Google Search Suggestions Widget */}
          {searchEntryPointHtml && (
            <iframe
              srcDoc={`<script>document.addEventListener('click',function(e){var a=e.target.closest('a');if(a&&a.href){e.preventDefault();window.open(a.href,'_blank');}});</script>${searchEntryPointHtml}`}
              className="search-widget-iframe"
              sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
              title="Search Suggestions"
            />
          )}
        </div>
      )}
    </div>
  );
};
