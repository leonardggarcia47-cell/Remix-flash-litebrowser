import React, { useState, useEffect, useRef } from 'react';
import { Breadcrumb, Tab, Page, PageAnnotation } from '../types';
import { parseBreadcrumb, breadcrumbToDisplay } from '../utils/urlHelpers';

interface AddressBarProps {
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
  isGrounded: boolean;
  onToggleGrounding: () => void;
  onToggleHistory: () => void;
  isHistoryOpen: boolean;
  historyCount: number;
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
  isOnline?: boolean;
  isReaderMode?: boolean;
  onToggleReaderMode?: () => void;
  canEnableReaderMode?: boolean;
  onOpenAnnotations?: () => void;
  annotationsCount?: number;
  isAnnotationsOpen?: boolean;
  onDownloadSessionJson?: () => void;
  onOpenMediaSuite?: (tab?: 'suno' | 'youtube' | 'unified') => void;
  onOpenYouTubeChannel?: () => void;
  onOpenSpotifyAlbum?: () => void;
  onOpenSunoTrack?: () => void;
  tabs?: Tab[];
  currentHistory?: Page[];
  allAnnotationsMap?: Record<string, PageAnnotation[]>;
  onOpenPublishApp?: () => void;
  onOpenJumpstrMesh?: (initialTab?: 'Pulse' | 'Cash' | 'Clearing' | 'IP Vault' | 'Patent' | 'Mesh') => void;
  onOpenKeyboardShortcuts?: () => void;
}

export const AddressBar: React.FC<AddressBarProps> = ({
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
  isGrounded,
  onToggleGrounding,
  onToggleHistory,
  isHistoryOpen,
  historyCount,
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
  isOnline = true,
  isReaderMode = false,
  onToggleReaderMode,
  canEnableReaderMode = false,
  onOpenAnnotations,
  annotationsCount = 0,
  isAnnotationsOpen = false,
  onDownloadSessionJson,
  onOpenMediaSuite,
  onOpenYouTubeChannel,
  onOpenSpotifyAlbum,
  onOpenSunoTrack,
  tabs,
  currentHistory,
  allAnnotationsMap,
  onOpenPublishApp,
  onOpenJumpstrMesh,
  onOpenKeyboardShortcuts,
}) => {
  const displayText = breadcrumbToDisplay(breadcrumb);
  const [inputVal, setInputVal] = useState(displayText);
  const [isFocused, setIsFocused] = useState(false);
  const [hasEdited, setHasEdited] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Global listener to focus address bar on Ctrl+L / Cmd+L / Alt+D
  useEffect(() => {
    const handleFocusEvent = () => {
      if (inputRef.current) {
        inputRef.current.focus();
        inputRef.current.select();
      }
    };
    window.addEventListener('flashlite:focus-address-bar', handleFocusEvent);
    return () => {
      window.removeEventListener('flashlite:focus-address-bar', handleFocusEvent);
    };
  }, []);

  useEffect(() => {
    if (!isFocused) {
      if (!hasEdited) {
        setInputVal(displayText);
      }
    }
  }, [displayText, isFocused, hasEdited]);

  // When a new generation starts (loading becomes true), clear user edits
  // so the omnibar shows "Generating..." instead of stale user text
  useEffect(() => {
    if (isLoading) {
      setHasEdited(false);
    }
  }, [isLoading]);

  // Close menu on outside click, Escape key, or iframe click (window blur)
  useEffect(() => {
    if (!menuOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const handleBlur = () => setMenuOpen(false);
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleEscape);
    window.addEventListener('blur', handleBlur);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleEscape);
      window.removeEventListener('blur', handleBlur);
    };
  }, [menuOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputVal.trim();
    if (!trimmed) return;

    const edited = parseBreadcrumb(trimmed);

    if (!edited.page && breadcrumb.page) {
      onNavigate('create', edited.sitename);
    } else if (edited.sitename !== breadcrumb.sitename) {
      onNavigate('create', trimmed);
    } else if (edited.page !== breadcrumb.page) {
      onNavigate('edit', edited.page);
    } else {
      onRefresh();
    }

    setHasEdited(false);
    inputRef.current?.blur();
  };

  const handleDomainClick = () => {
    if (breadcrumb.sitename && breadcrumb.page) {
      onNavigate('create', breadcrumb.sitename);
    }
  };

  const handleDownloadSession = () => {
    if (onDownloadSessionJson) {
      onDownloadSessionJson();
      return;
    }
    const historyStack = currentHistory || [];
    const annotationsMap = allAnnotationsMap || {};
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      tabs: tabs || [],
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
      link.download = `browser_session_${timestamp}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to download session JSON:', err);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputVal(e.target.value);
    setHasEdited(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setInputVal(displayText);
      setHasEdited(false);
      inputRef.current?.blur();
    }
  };

  const handleFocus = () => {
    setIsFocused(true);
    if (!hasEdited) {
      setInputVal(displayText.replace(/ › /g, '.'));
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    if (!hasEdited) {
      setInputVal(displayText);
    }
  };

  const displayValue = isLoading && !isFocused && !breadcrumb.page
    ? 'Generating...'
    : isFocused ? inputVal : inputVal.replace(/\./g, ' › ');

  return (
    <div className="address-bar">
      {/* Nav Buttons */}
      <div className="nav-buttons">
        <button
          onClick={onBack}
          disabled={!canGoBack}
          className={`nav-btn ${!canGoBack ? 'disabled' : ''}`}
          title={canGoBack ? 'Go back (Alt+←)' : 'Go back'}
          aria-label="Go back"
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <button
          onClick={onForward}
          disabled={!canGoForward}
          className={`nav-btn ${!canGoForward ? 'disabled' : ''}`}
          title={canGoForward ? 'Go forward (Alt+→)' : 'Go forward'}
          aria-label="Go forward"
        >
          <span className="material-symbols-outlined">arrow_forward</span>
        </button>
        <button
          onClick={isLoading ? onStop : onRefresh}
          className="nav-btn"
          title={isLoading ? 'Stop loading' : 'Refresh (Ctrl+R)'}
          aria-label={isLoading ? 'Stop loading' : 'Refresh'}
        >
          <span className="material-symbols-outlined">
            {isLoading ? 'close' : 'refresh'}
          </span>
        </button>
        <button onClick={onHome} className="nav-btn" title="Home" aria-label="Home">
          <span className="material-symbols-outlined">home</span>
        </button>
      </div>

      {/* Omnibar */}
      <form onSubmit={handleSubmit} className="omnibar-form">
        <div className="omnibar-wrapper">
          {isLoading && !inputVal ? (
            <div className="omnibar-loading">{loadingMessage}</div>
          ) : (
            <input
              ref={inputRef}
              id="omnibar-address-input"
              type="text"
              autoComplete="off"
              placeholder="Search or enter URL (Ctrl+L)"
              value={displayValue}
              onChange={handleChange}
              onFocus={handleFocus}
              onBlur={handleBlur}
              onKeyDown={handleKeyDown}
              className="omnibar-input"
              aria-label="Address bar — enter a URL or prompt (Ctrl+L)"
              title="Address bar — enter a URL or prompt (Ctrl+L)"
            />
          )}

          {/* Ctrl+L shortcut badge when address bar is idle */}
          {!isFocused && !isLoading && (
            <span className="hidden sm:flex items-center text-[10px] font-mono font-medium text-zinc-500 bg-zinc-800/80 px-1.5 py-0.5 rounded border border-zinc-700/50 mr-1.5 select-none pointer-events-none" title="Press Ctrl+L to focus address bar">
              Ctrl+L
            </span>
          )}

          {/* Local Annotations quick icon inside Omnibar */}
          {onOpenAnnotations && (
            <button
              type="button"
              id="omnibar-annotations-btn"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onOpenAnnotations();
              }}
              className={`flex items-center gap-1 px-1.5 py-0.5 mr-1.5 rounded text-[11px] font-medium transition-all cursor-pointer ${
                isAnnotationsOpen
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                  : annotationsCount > 0
                    ? 'text-amber-300 hover:text-amber-200 hover:bg-[#3c4043]'
                    : 'text-[#9aa0a6] hover:text-amber-300 hover:bg-[#3c4043]'
              }`}
              title={`Local Annotations & Private Notes (${annotationsCount} saved)`}
              aria-label="Toggle Local Annotations"
            >
              <span className="material-symbols-outlined text-[15px]">
                {annotationsCount > 0 ? 'sticky_note_2' : 'edit_note'}
              </span>
              <span className="hidden xl:inline text-[10px]">
                {annotationsCount > 0 ? `Notes (${annotationsCount})` : 'Note'}
              </span>
            </button>
          )}

          {/* Reader Mode quick icon inside Omnibar if readable page is loaded */}
          {onToggleReaderMode && canEnableReaderMode && (
            <button
              type="button"
              id="omnibar-reader-mode-btn"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onToggleReaderMode();
              }}
              className={`flex items-center gap-1 px-1.5 py-0.5 mr-1.5 rounded text-[11px] font-medium transition-all cursor-pointer ${
                isReaderMode
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'text-[#9aa0a6] hover:text-cyan-300 hover:bg-[#3c4043]'
              }`}
              title={isReaderMode ? 'Exit Reader Mode (Return to normal page)' : 'Reader Mode (Distraction-free layout)'}
              aria-label="Toggle Reader Mode"
            >
              <span className="material-symbols-outlined text-[15px]">
                {isReaderMode ? 'auto_stories' : 'menu_book'}
              </span>
              <span className="hidden xl:inline text-[10px]">
                {isReaderMode ? 'Reading' : 'Reader'}
              </span>
            </button>
          )}

          {/* Offline Mode Indicator Pill inside omnibar */}
          {!isOnline && (
            <span 
              className="flex items-center gap-1 px-2 py-0.5 mr-2 rounded bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[11px] font-medium shrink-0 animate-pulse" 
              title="Offline Mode Active: All visited pages are loaded from Service Worker cache"
            >
              <span className="material-symbols-outlined text-[13px]">wifi_off</span>
              <span>Offline</span>
            </span>
          )}
        </div>
      </form>

      {/* Local Annotations / Note Button in Navigation Bar */}
      {onOpenAnnotations && (
        <button
          id="toggle-annotations-btn"
          onClick={onOpenAnnotations}
          className={`nav-btn relative ${
            isAnnotationsOpen
              ? 'text-amber-300 bg-amber-950/60 border border-amber-500/50 shadow-sm'
              : annotationsCount > 0
                ? 'text-amber-400 hover:text-amber-300 hover:bg-amber-950/40'
                : 'text-[#e8eaed] hover:text-amber-300 hover:bg-[#3c4043]'
          }`}
          title={isAnnotationsOpen ? 'Close Local Annotations' : `Local Annotations & Private Notes (${annotationsCount} saved on this page)`}
          aria-label={isAnnotationsOpen ? 'Close Local Annotations' : 'Open Local Annotations'}
          aria-pressed={isAnnotationsOpen}
        >
          <span className="material-symbols-outlined text-[20px]">
            {annotationsCount > 0 ? 'sticky_note_2' : 'edit_note'}
          </span>
          {annotationsCount > 0 && !isAnnotationsOpen && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[15px] h-[15px] px-0.5 bg-amber-500 text-black text-[9px] font-bold rounded-full flex items-center justify-center border border-[#1e2023]">
              {annotationsCount}
            </span>
          )}
        </button>
      )}

      {/* Reader Mode Toggle Button in Navigation Bar */}
      {onToggleReaderMode && (
        <button
          id="toggle-reader-mode-btn"
          onClick={onToggleReaderMode}
          disabled={!canEnableReaderMode}
          className={`nav-btn ${
            isReaderMode 
              ? 'text-cyan-300 bg-cyan-950/60 border border-cyan-500/50 shadow-sm' 
              : canEnableReaderMode 
                ? 'text-[#e8eaed] hover:text-cyan-300 hover:bg-[#3c4043]' 
                : 'text-[#5f6368] opacity-35 cursor-not-allowed'
          }`}
          title={
            !canEnableReaderMode
              ? 'Reader Mode unavailable on blank page'
              : isReaderMode
                ? 'Exit Reader Mode (Return to original web view)'
                : 'Toggle Reader Mode (Clean, distraction-free reading layout)'
          }
          aria-label={isReaderMode ? 'Exit Reader Mode' : 'Toggle Reader Mode'}
          aria-pressed={isReaderMode}
        >
          <span className="material-symbols-outlined text-[20px]">
            {isReaderMode ? 'auto_stories' : 'menu_book'}
          </span>
        </button>
      )}

      {/* Listen to Page (Web Speech API) Button */}
      {onToggleSpeech && canListen && (
        <div className="flex items-center gap-0.5">
          <button
            id="listen-to-page-btn"
            onClick={onToggleSpeech}
            className={`nav-btn ${
              isSpeaking
                ? 'text-cyan-300 bg-cyan-950/60 border border-cyan-500/40 animate-pulse'
                : 'text-[#9aa0a6] hover:text-cyan-300 hover:bg-[#303134]'
            }`}
            title={isSpeaking ? (isSpeechPaused ? 'Resume reading page' : 'Pause speech') : 'Listen to page (Text-to-Speech)'}
            aria-label="Listen to page aloud"
          >
            <span className="material-symbols-outlined text-[20px]">
              {isSpeaking ? (isSpeechPaused ? 'play_arrow' : 'pause') : 'volume_up'}
            </span>
          </button>
          {isSpeaking && onStopSpeech && (
            <button
              onClick={onStopSpeech}
              className="nav-btn text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 h-7 w-7 p-0 flex items-center justify-center rounded"
              title="Stop speech"
              aria-label="Stop text to speech"
            >
              <span className="material-symbols-outlined text-[16px]">stop</span>
            </button>
          )}
        </div>
      )}

      {/* Pierce County Court Filing Dashboard Button */}
      {onOpenCourtFiling && (
        <button
          id="toggle-court-filing-btn"
          onClick={onOpenCourtFiling}
          className="nav-btn text-indigo-400 hover:text-indigo-300 hover:bg-indigo-950/40"
          title="Pierce County Superior Court Legal Filing Dashboard"
          aria-label="Open Court Filing Dashboard"
        >
          <span className="material-symbols-outlined text-[20px]">account_balance_wallet</span>
        </button>
      )}

      {/* Visual State Debugger Button */}
      {onOpenDebugger && (
        <button
          id="toggle-debugger-btn"
          onClick={onOpenDebugger}
          className="nav-btn text-purple-400 hover:text-purple-300 hover:bg-purple-950/40"
          title="Visual State & Component Tree Debugger"
          aria-label="Open State Debugger"
        >
          <span className="material-symbols-outlined text-[20px]">developer_mode</span>
        </button>
      )}

      {/* House Buyer & Real Estate Acquisition Suite Button */}
      {onOpenHouseBuyer && (
        <button
          id="toggle-house-buyer-btn"
          onClick={onOpenHouseBuyer}
          className="nav-btn text-emerald-400 hover:text-emerald-300 hover:bg-emerald-950/40 relative"
          title="OmniEstate™ Autonomous House Buying & Real Estate Acquisition Suite ($25M Facility)"
          aria-label="Open House Buying Operating System"
        >
          <span className="material-symbols-outlined text-[20px]">home_work</span>
          <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
        </button>
      )}

      {/* Publish App Button */}
      {onOpenPublishApp && (
        <button
          id="publish-app-btn"
          onClick={onOpenPublishApp}
          className="flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-lg text-xs font-bold shadow-md shadow-emerald-950/40 transition border border-emerald-400/30 shrink-0"
          title="Publish & Deploy Application (Live URL, Cloud Run, QR, Distribution)"
          aria-label="Publish App"
        >
          <span className="material-symbols-outlined text-[16px]">cloud_upload</span>
          <span className="hidden sm:inline">Publish</span>
        </button>
      )}

      {/* Jumpstr Institutional Mesh Telemetry (23 Nodes: FRBNY, CHIPS, DTCC, USPTO, Canton) */}
      {onOpenJumpstrMesh && (
        <button
          id="toggle-jumpstr-mesh-btn"
          onClick={() => onOpenJumpstrMesh('Mesh')}
          className="nav-btn text-cyan-400 hover:text-cyan-300 hover:bg-cyan-950/40 relative"
          title="Jumpstr Institution Mesh (23 Nodes Telemetry, FRBNY, CHIPS, DTCC, USPTO, Canton)"
          aria-label="Open Jumpstr Institution Mesh"
        >
          <span className="material-symbols-outlined text-[20px]">hub</span>
          <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping" />
        </button>
      )}

      {/* Leonard Garcia Official YouTube & Media Hub (@LeonardGarcia-l6r) */}
      {onOpenYouTubeChannel && (
        <button
          id="toggle-youtube-channel-btn"
          onClick={onOpenYouTubeChannel}
          className="nav-btn text-red-400 hover:text-red-300 hover:bg-red-950/40 relative"
          title="Leonard Garcia Official YouTube Channel (@LeonardGarcia-l6r)"
          aria-label="Open Leonard Garcia YouTube Channel"
        >
          <span className="material-symbols-outlined text-[20px]">smart_display</span>
          <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-red-500 rounded-full" />
        </button>
      )}

      {/* Anika inc - Lambo blunts Spotify Album */}
      {onOpenSpotifyAlbum && (
        <button
          id="toggle-spotify-album-btn"
          onClick={onOpenSpotifyAlbum}
          className="nav-btn text-emerald-400 hover:text-[#1DB954] hover:bg-emerald-950/40 relative"
          title="Anika inc - Lambo blunts (Spotify Album)"
          aria-label="Open Anika inc Spotify Album"
        >
          <span className="material-symbols-outlined text-[20px]">album</span>
          <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-[#1DB954] rounded-full" />
        </button>
      )}

      {/* Banking & Treasury Portal Button */}
      {onOpenBanking && (
        <button
          id="toggle-banking-btn"
          onClick={onOpenBanking}
          className="nav-btn text-emerald-400 hover:text-emerald-300 hover:bg-emerald-950/40"
          title="First Reserve Private Banking Portal & Treasury"
          aria-label="Open Banking & Accounts Portal"
        >
          <span className="material-symbols-outlined text-[20px]">account_balance</span>
        </button>
      )}

      {/* Google Financial System × The Nexus Brain Partnership Button */}
      {onOpenGoogleNexus && (
        <button
          id="toggle-google-nexus-btn"
          onClick={onOpenGoogleNexus}
          className="nav-btn text-cyan-400 hover:text-cyan-300 hover:bg-cyan-950/40 relative"
          title="Google Financial System × The Nexus Brain Partnership Core ($5.43B Facility)"
          aria-label="Open Google & Nexus Brain Partnership"
        >
          <span className="material-symbols-outlined text-[20px]">hub</span>
          <span className="absolute 1 top-1.5 right-1.5 w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping" />
        </button>
      )}

      {/* Modern Technology Integration Bridge (EVM, Solidity, CER, Webhook Mesh) */}
      {onOpenModernBridge && (
        <button
          id="toggle-modern-bridge-btn"
          onClick={onOpenModernBridge}
          className="nav-btn text-cyan-400 hover:text-cyan-300 hover:bg-cyan-950/40 relative"
          title="Modern Technology Integration Bridge (Solidity 0.8.28, UCC Art. 12 CER, Webhook Mesh)"
          aria-label="Open Modern Technology Bridge"
        >
          <span className="material-symbols-outlined text-[20px]">cable</span>
          <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse" />
        </button>
      )}

      {/* Corporate Filing EVM/Base Audit Log Real-Time Monitor */}
      {onOpenAuditLog && (
        <button
          id="toggle-filing-audit-log-btn"
          onClick={onOpenAuditLog}
          className="nav-btn text-emerald-400 hover:text-emerald-300 hover:bg-emerald-950/40 relative"
          title="EVM / Base Bridge Corporate Filing Audit Log & Real-Time On-Chain Monitor"
          aria-label="Open Corporate Filing Audit Log"
        >
          <span className="material-symbols-outlined text-[20px]">shield</span>
          <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
        </button>
      )}

      {/* Corporate Entity Formation & Regulatory Agency Filing Suite */}
      {onOpenBusinessFiling && (
        <button
          id="toggle-business-filing-btn"
          onClick={onOpenBusinessFiling}
          className="nav-btn text-amber-400 hover:text-amber-300 hover:bg-amber-950/40 relative"
          title="OmniBusiness Corporate Formation & Regulatory Agency Filing Gateway"
          aria-label="Open Corporate Formation & Filing Suite"
        >
          <span className="material-symbols-outlined text-[20px]">domain_add</span>
        </button>
      )}

      {/* OmniHardware Bare-Metal Silicon & Infrastructure Rack Controller */}
      {onOpenHardware && (
        <button
          id="toggle-hardware-btn"
          onClick={onOpenHardware}
          className="nav-btn text-cyan-400 hover:text-cyan-300 hover:bg-cyan-950/40 relative"
          title="OmniHardware Bare-Metal Infrastructure, AMD EPYC, H100 GPUs, FPGAs & Level 4 HSM Controller"
          aria-label="Open Hardware Rack & Silicon Controller"
        >
          <span className="material-symbols-outlined text-[20px]">dns</span>
        </button>
      )}

      {/* Base Network Web3 Portal Button */}
      {onOpenBase && (
        <button
          id="toggle-base-btn"
          onClick={onOpenBase}
          className="nav-btn text-blue-400 hover:text-blue-300 hover:bg-blue-950/40"
          title="Base Network L2 Web3 Hub & Mining Contracts"
          aria-label="Open Base Network Web3 Hub"
        >
          <span className="material-symbols-outlined text-[20px]">currency_exchange</span>
        </button>
      )}

      {/* AI In-Chat Smart Contract Deployer Button */}
      {onOpenSmartContractChat && (
        <button
          id="toggle-ai-contract-deployer-btn"
          onClick={onOpenSmartContractChat}
          className="nav-btn text-cyan-300 hover:text-cyan-100 hover:bg-cyan-950/50 relative border border-cyan-500/40 shadow-sm shadow-cyan-500/20"
          title="AI Smart Contract In-Chat Deployer (Solidity 0.8.28 viaIR • Elena 'Law Girl' Rostova)"
          aria-label="Open AI Smart Contract In-Chat Deployer"
        >
          <span className="material-symbols-outlined text-[20px]">smart_toy</span>
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
        </button>
      )}

      {/* Out-of-Sandbox Remote Signals & Satellite Mesh Hub Button */}
      {onOpenRemoteSignals && (
        <button
          id="toggle-remote-signals-btn"
          onClick={onOpenRemoteSignals}
          className="nav-btn text-cyan-400 hover:text-cyan-300 hover:bg-cyan-950/40 relative"
          title="Remote Signals & Out-of-Sandbox Egress Command Hub (Satellite, RF, Quantum, DePIN, CAN-Bus)"
          aria-label="Open Remote Signals Command Hub"
        >
          <span className="material-symbols-outlined text-[20px]">satellite_alt</span>
          <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
        </button>
      )}

      {/* Anika Incorporated × Lamborghini Purple Monster & M&A Dealership Suite */}
      {onOpenAnikaLamborghini && (
        <button
          id="toggle-anika-lambo-btn"
          onClick={onOpenAnikaLamborghini}
          className="nav-btn text-purple-400 hover:text-purple-300 hover:bg-purple-950/40 relative"
          title="Anika Incorporated × Automobili Lamborghini S.p.A. (Purple Monster Framework, 1,200V Electric Powertrain, DeepMind AI Co-Pilot & $248M M&A Dealership Acquisition)"
          aria-label="Open Anika × Lamborghini Purple Monster Suite"
        >
          <span className="material-symbols-outlined text-[20px]">electric_bolt</span>
          <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-purple-400" />
        </button>
      )}

      {/* AI Lawyer Counsel & Law Dictionary Button */}
      {onOpenLawyer && (
        <button
          id="toggle-lawyer-btn"
          onClick={onOpenLawyer}
          className="nav-btn text-amber-400 hover:text-amber-300 hover:bg-amber-950/40"
          title="AI Lawyer Counsel Hub & Real-Time Law Dictionary"
          aria-label="Open AI Lawyer Counsel & Law Dictionary"
        >
          <span className="material-symbols-outlined text-[20px]">gavel</span>
        </button>
      )}

      {/* AI Criminal Defense Counsel & LINX Court Team Button */}
      {onOpenCriminalDefense && (
        <button
          id="toggle-criminal-defense-btn"
          onClick={onOpenCriminalDefense}
          className="nav-btn text-rose-400 hover:text-rose-300 hover:bg-rose-950/40"
          title="AI Criminal Defense Counsel Hub (Encounter to Trial LINX Team)"
          aria-label="Open AI Criminal Defense Counsel Hub"
        >
          <span className="material-symbols-outlined text-[20px]">shield_person</span>
        </button>
      )}

      {/* Pierce County AI Lawyer Legal Engine (Branch 1) Button */}
      {onOpenPierceCountyLawyer && (
        <button
          id="toggle-pierce-county-lawyer-btn"
          onClick={onOpenPierceCountyLawyer}
          className="nav-btn text-emerald-400 hover:text-emerald-300 hover:bg-emerald-950/40"
          title="Pierce County AI Lawyer Engine (Branch 1: Superior Court, PCLR & LINX)"
          aria-label="Open Pierce County AI Lawyer Legal Engine"
        >
          <span className="material-symbols-outlined text-[20px]">account_balance</span>
        </button>
      )}

      {/* History Toggle Button */}
      <button
        id="toggle-tab-history-btn"
        onClick={onToggleHistory}
        className={`nav-btn history-toggle-btn ${isHistoryOpen ? 'active-history-toggle' : ''}`}
        title={isHistoryOpen ? 'Hide tab history (Ctrl+H)' : `Show tab history (${historyCount} ${historyCount === 1 ? 'page' : 'pages'}) (Ctrl+H)`}
        aria-label={isHistoryOpen ? 'Hide tab history' : 'Show tab history'}
        aria-pressed={isHistoryOpen}
      >
        <span className="material-symbols-outlined">history</span>
        {historyCount > 0 && !isHistoryOpen && (
          <span className="history-badge-dot" aria-hidden="true" />
        )}
      </button>

      {/* Leonard Garcia Media Studio Quick Launch Icon */}
      {onOpenMediaSuite && (
        <button
          id="media-studio-toolbar-btn"
          onClick={() => onOpenMediaSuite('unified')}
          className="nav-btn text-purple-400 hover:text-purple-300 transition-colors"
          title="Leonard Garcia Media Studio (YouTube & Suno Engine)"
          aria-label="Leonard Garcia Media Studio (YouTube & Suno Engine)"
        >
          <span className="material-symbols-outlined">equalizer</span>
        </button>
      )}

      {/* 3-dots Menu */}
      <div className="menu-container" ref={menuRef}>
        <button className="nav-btn" onClick={() => setMenuOpen(!menuOpen)} title="More options" aria-label="More options" aria-haspopup="true" aria-expanded={menuOpen}>
          <span className="material-symbols-outlined">more_vert</span>
        </button>
        {menuOpen && (
          <div className="dropdown-menu" role="menu">
            {/* Leonard Garcia Media Studio */}
            {onOpenMediaSuite && (
              <button
                id="open-media-studio-dropdown-btn"
                className="dropdown-menu-item w-full text-left bg-transparent border-0 cursor-pointer flex items-center justify-between hover:bg-[#35363a] transition-colors"
                onClick={() => {
                  onOpenMediaSuite('unified');
                  setMenuOpen(false);
                }}
                role="menuitem"
                tabIndex={0}
                title="Open Leonard Garcia Media Studio (YouTube & Suno Engine)"
              >
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-purple-400">
                    equalizer
                  </span>
                  <span className="text-white font-medium">Leonard Garcia Media Studio</span>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded font-mono bg-purple-950/80 text-purple-300 border border-purple-500/40">
                  YT & Suno
                </span>
              </button>
            )}

            {/* YouTube: @LeonardGarcia-l6r */}
            {onOpenYouTubeChannel && (
              <button
                id="open-youtube-dropdown-btn"
                className="dropdown-menu-item w-full text-left bg-transparent border-0 cursor-pointer flex items-center justify-between hover:bg-[#35363a] transition-colors"
                onClick={() => {
                  onOpenYouTubeChannel();
                  setMenuOpen(false);
                }}
                role="menuitem"
                tabIndex={0}
                title="Open Leonard Garcia Official YouTube Channel"
              >
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-red-500">
                    smart_display
                  </span>
                  <span className="text-white font-medium">YouTube: @LeonardGarcia-l6r</span>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded font-mono bg-red-950/80 text-red-300 border border-red-500/40">
                  48.5K
                </span>
              </button>
            )}

            {/* Spotify: Anika inc - Lambo blunts */}
            {onOpenSpotifyAlbum && (
              <button
                id="open-spotify-dropdown-btn"
                className="dropdown-menu-item w-full text-left bg-transparent border-0 cursor-pointer flex items-center justify-between hover:bg-[#35363a] transition-colors"
                onClick={() => {
                  onOpenSpotifyAlbum();
                  setMenuOpen(false);
                }}
                role="menuitem"
                tabIndex={0}
                title="Open Anika inc - Lambo blunts Spotify Album"
              >
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-[#1DB954]">
                    album
                  </span>
                  <span className="text-white font-medium">Spotify: Lambo blunts</span>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded font-mono bg-emerald-950/80 text-emerald-300 border border-emerald-500/40">
                  7 Tracks
                </span>
              </button>
            )}

            {/* Suno: WN4wvM9JYD8SLh8W */}
            {onOpenSunoTrack && (
              <button
                id="open-suno-dropdown-btn"
                className="dropdown-menu-item w-full text-left bg-transparent border-0 cursor-pointer flex items-center justify-between hover:bg-[#35363a] transition-colors"
                onClick={() => {
                  onOpenSunoTrack();
                  setMenuOpen(false);
                }}
                role="menuitem"
                tabIndex={0}
                title="Open Suno Track: Resonance of the Neon Grid (WN4wvM9JYD8SLh8W)"
              >
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-pink-400">
                    music_note
                  </span>
                  <span className="text-white font-medium">Suno: WN4wvM9JYD8SLh8W</span>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded font-mono bg-pink-950/80 text-pink-300 border border-pink-500/40">
                  128 BPM
                </span>
              </button>
            )}

            {/* Download Session State: Tabs, History Stack & Annotations Map */}
            <button
              id="download-session-json-btn"
              className="dropdown-menu-item w-full text-left bg-transparent border-0 cursor-pointer flex items-center justify-between hover:bg-[#35363a] transition-colors"
              onClick={() => {
                handleDownloadSession();
                setMenuOpen(false);
              }}
              role="menuitem"
              tabIndex={0}
              title="Download current tabs state, history stack, and annotations map as a JSON file"
              aria-label="Download current tabs state, history stack, and annotations map as a JSON file"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleDownloadSession();
                  setMenuOpen(false);
                }
              }}
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-cyan-400">
                  download
                </span>
                <span className="text-white font-medium">Download Tabs, History & Notes</span>
              </div>
              <span className="text-[10px] px-1.5 py-0.5 rounded font-mono bg-cyan-950/80 text-cyan-300 border border-cyan-500/40">
                JSON File
              </span>
            </button>

            {onOpenAnnotations && (
              <div
                className="dropdown-menu-item"
                onClick={() => {
                  onOpenAnnotations();
                  setMenuOpen(false);
                }}
                role="menuitem"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenAnnotations();
                    setMenuOpen(false);
                  }
                }}
              >
                <div className="flex items-center gap-2">
                  <span className={`material-symbols-outlined text-[18px] ${annotationsCount > 0 ? 'text-amber-400' : 'text-[#9aa0a6]'}`}>
                    {annotationsCount > 0 ? 'sticky_note_2' : 'edit_note'}
                  </span>
                  <span className="text-white font-medium">Local Annotations</span>
                </div>
                <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                  annotationsCount > 0
                    ? 'bg-amber-950/80 text-amber-300 border border-amber-500/40'
                    : 'bg-[#3c4043] text-[#9aa0a6]'
                }`}>
                  {annotationsCount > 0 ? `${annotationsCount} notes` : 'Add note'}
                </span>
              </div>
            )}

            {onToggleReaderMode && (
              <div
                className={`dropdown-menu-item ${!canEnableReaderMode ? 'opacity-40 cursor-not-allowed' : ''}`}
                onClick={() => {
                  if (canEnableReaderMode) {
                    onToggleReaderMode();
                    setMenuOpen(false);
                  }
                }}
                role="menuitem"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (canEnableReaderMode && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onToggleReaderMode();
                    setMenuOpen(false);
                  }
                }}
              >
                <div className="flex items-center gap-2">
                  <span className={`material-symbols-outlined text-[18px] ${isReaderMode ? 'text-cyan-400' : 'text-[#9aa0a6]'}`}>
                    {isReaderMode ? 'auto_stories' : 'menu_book'}
                  </span>
                  <span className={isReaderMode ? 'text-cyan-300 font-medium' : 'text-white'}>
                    Reader Mode
                  </span>
                </div>
                <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                  isReaderMode
                    ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-500/40'
                    : 'bg-[#3c4043] text-[#9aa0a6]'
                }`}>
                  {isReaderMode ? 'Active' : 'Toggle'}
                </span>
              </div>
            )}

            {onOpenHardware && (
              <div
                className="dropdown-menu-item"
                onClick={() => {
                  onOpenHardware();
                  setMenuOpen(false);
                }}
                role="menuitem"
                tabIndex={0}
              >
                <div className="flex items-center gap-2 text-cyan-400">
                  <span className="material-symbols-outlined text-[18px]">dns</span>
                  <span className="text-white font-medium">Bare-Metal Hardware & Silicon Rack</span>
                </div>
                <span className="text-[10px] text-cyan-400 bg-cyan-950/80 border border-cyan-500/40 px-1.5 py-0.5 rounded font-mono">
                  3.2 Tbps
                </span>
              </div>
            )}

            {onOpenHouseBuyer && (
              <div
                className="dropdown-menu-item"
                onClick={() => {
                  onOpenHouseBuyer();
                  setMenuOpen(false);
                }}
                role="menuitem"
                tabIndex={0}
              >
                <div className="flex items-center gap-2 text-emerald-400">
                  <span className="material-symbols-outlined text-[18px]">home_work</span>
                  <span className="text-white font-medium">House Buyer & Acquisitions</span>
                </div>
                <span className="text-[10px] text-emerald-300 bg-emerald-950/80 border border-emerald-500/40 px-1.5 py-0.5 rounded font-mono">
                  $25M Cash
                </span>
              </div>
            )}

            {onOpenBanking && (
              <div
                className="dropdown-menu-item"
                onClick={() => {
                  onOpenBanking();
                  setMenuOpen(false);
                }}
                role="menuitem"
                tabIndex={0}
              >
                <div className="flex items-center gap-2 text-emerald-400">
                  <span className="material-symbols-outlined text-[18px]">account_balance</span>
                  <span className="text-white font-medium">Banking & Treasury</span>
                </div>
                <span className="text-[10px] text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-1.5 py-0.5 rounded font-mono">
                  Active
                </span>
              </div>
            )}

            {onOpenBase && (
              <div
                className="dropdown-menu-item"
                onClick={() => {
                  onOpenBase();
                  setMenuOpen(false);
                }}
                role="menuitem"
                tabIndex={0}
              >
                <div className="flex items-center gap-2 text-blue-400">
                  <span className="material-symbols-outlined text-[18px]">currency_exchange</span>
                  <span className="text-white font-medium">Base Network Web3</span>
                </div>
                <span className="text-[10px] text-blue-400 bg-blue-950/60 border border-blue-500/30 px-1.5 py-0.5 rounded font-mono">
                  L2 Live
                </span>
              </div>
            )}

            {onOpenLawMegaSuite && (
              <div
                className="dropdown-menu-item"
                onClick={() => {
                  onOpenLawMegaSuite();
                  setMenuOpen(false);
                }}
                role="menuitem"
                tabIndex={0}
              >
                <div className="flex items-center gap-2 text-amber-300">
                  <span className="material-symbols-outlined text-[18px]">balance</span>
                  <span className="text-white font-medium">OmniJuris AI Law Firm (MegaSuite)</span>
                </div>
                <span className="text-[10px] text-amber-300 bg-amber-950/80 border border-amber-500/40 px-1.5 py-0.5 rounded font-mono">
                  Full Firm
                </span>
              </div>
            )}

            {onOpenNexusHub && (
              <div
                className="dropdown-menu-item"
                onClick={() => {
                  onOpenNexusHub();
                  setMenuOpen(false);
                }}
                role="menuitem"
                tabIndex={0}
              >
                <div className="flex items-center gap-2 text-emerald-400">
                  <span className="material-symbols-outlined text-[18px]">bolt</span>
                  <span className="text-white font-medium">Nexus Mesh V4 (Treasury & Passkey)</span>
                </div>
                <span className="text-[10px] text-emerald-400 bg-emerald-950/80 border border-emerald-500/40 px-1.5 py-0.5 rounded font-mono">
                  5.25% RRP
                </span>
              </div>
            )}

            {onOpenRemoteSignals && (
              <div
                className="dropdown-menu-item"
                onClick={() => {
                  onOpenRemoteSignals();
                  setMenuOpen(false);
                }}
                role="menuitem"
                tabIndex={0}
              >
                <div className="flex items-center gap-2 text-cyan-400">
                  <span className="material-symbols-outlined text-[18px]">satellite_alt</span>
                  <span className="text-white font-medium">Remote Signals & Out-of-Sandbox Hub</span>
                </div>
                <span className="text-[10px] text-cyan-300 bg-cyan-950/80 border border-cyan-500/40 px-1.5 py-0.5 rounded font-mono">
                  6 Branches
                </span>
              </div>
            )}

            {onOpenAnikaLamborghini && (
              <div
                className="dropdown-menu-item"
                onClick={() => {
                  onOpenAnikaLamborghini();
                  setMenuOpen(false);
                }}
                role="menuitem"
                tabIndex={0}
              >
                <div className="flex items-center gap-2 text-purple-400">
                  <span className="material-symbols-outlined text-[18px]">electric_bolt</span>
                  <span className="text-white font-medium">Anika × Lamborghini Treaty & M&A</span>
                </div>
                <span className="text-[10px] text-purple-300 bg-purple-950/80 border border-purple-500/40 px-1.5 py-0.5 rounded font-mono">
                  Purple Monster
                </span>
              </div>
            )}

            {onOpenModernBridge && (
              <div
                className="dropdown-menu-item"
                onClick={() => {
                  onOpenModernBridge();
                  setMenuOpen(false);
                }}
                role="menuitem"
                tabIndex={0}
              >
                <div className="flex items-center gap-2 text-cyan-400">
                  <span className="material-symbols-outlined text-[18px]">cable</span>
                  <span className="text-white font-medium">Modern Tech Bridge (EVM & CER)</span>
                </div>
                <span className="text-[10px] text-cyan-300 bg-cyan-950/80 border border-cyan-500/40 px-1.5 py-0.5 rounded font-mono">
                  Solidity 0.8.28
                </span>
              </div>
            )}

            {onOpenSmartContractChat && (
              <div
                className="dropdown-menu-item"
                onClick={() => {
                  onOpenSmartContractChat();
                  setMenuOpen(false);
                }}
                role="menuitem"
                tabIndex={0}
              >
                <div className="flex items-center gap-2 text-cyan-300">
                  <span className="material-symbols-outlined text-[18px]">smart_toy</span>
                  <span className="text-white font-medium">AI Smart Contract In-Chat Deployer</span>
                </div>
                <span className="text-[10px] text-cyan-300 bg-cyan-950/80 border border-cyan-500/40 px-1.5 py-0.5 rounded font-mono">
                  Live Chat EVM
                </span>
              </div>
            )}

            {onOpenAuditLog && (
              <div
                className="dropdown-menu-item"
                onClick={() => {
                  onOpenAuditLog();
                  setMenuOpen(false);
                }}
                role="menuitem"
                tabIndex={0}
              >
                <div className="flex items-center gap-2 text-emerald-400">
                  <span className="material-symbols-outlined text-[18px]">shield</span>
                  <span className="text-white font-medium">EVM / Base Corporate Filing Audit Log</span>
                </div>
                <span className="text-[10px] text-emerald-400 bg-emerald-950/80 border border-emerald-500/40 px-1.5 py-0.5 rounded font-mono">
                  Base L2 Live
                </span>
              </div>
            )}

            {onOpenBusinessFiling && (
              <div
                className="dropdown-menu-item"
                onClick={() => {
                  onOpenBusinessFiling();
                  setMenuOpen(false);
                }}
                role="menuitem"
                tabIndex={0}
              >
                <div className="flex items-center gap-2 text-amber-400">
                  <span className="material-symbols-outlined text-[18px]">domain_add</span>
                  <span className="text-white font-medium">Business Formation & Agency Filing</span>
                </div>
                <span className="text-[10px] text-amber-400 bg-amber-950/80 border border-amber-500/40 px-1.5 py-0.5 rounded font-mono">
                  All Agencies
                </span>
              </div>
            )}

            {onOpenLawyer && (
              <div
                className="dropdown-menu-item"
                onClick={() => {
                  onOpenLawyer();
                  setMenuOpen(false);
                }}
                role="menuitem"
                tabIndex={0}
              >
                <div className="flex items-center gap-2 text-amber-400">
                  <span className="material-symbols-outlined text-[18px]">gavel</span>
                  <span className="text-white font-medium">AI Lawyer & Law Dictionary</span>
                </div>
                <span className="text-[10px] text-amber-400 bg-amber-950/60 border border-amber-500/30 px-1.5 py-0.5 rounded font-mono">
                  Statutory
                </span>
              </div>
            )}

            {onOpenCriminalDefense && (
              <div
                className="dropdown-menu-item"
                onClick={() => {
                  onOpenCriminalDefense();
                  setMenuOpen(false);
                }}
                role="menuitem"
                tabIndex={0}
              >
                <div className="flex items-center gap-2 text-rose-400">
                  <span className="material-symbols-outlined text-[18px]">shield_person</span>
                  <span className="text-white font-medium">AI Criminal Defense (LINX Team)</span>
                </div>
                <span className="text-[10px] text-rose-400 bg-rose-950/60 border border-rose-500/30 px-1.5 py-0.5 rounded font-mono">
                  End-to-End
                </span>
              </div>
            )}

            {onOpenPierceCountyLawyer && (
              <div
                className="dropdown-menu-item"
                onClick={() => {
                  onOpenPierceCountyLawyer();
                  setMenuOpen(false);
                }}
                role="menuitem"
                tabIndex={0}
              >
                <div className="flex items-center gap-2 text-emerald-400">
                  <span className="material-symbols-outlined text-[18px]">account_balance</span>
                  <span className="text-white font-medium">Pierce County Legal Engine (Branch 1)</span>
                </div>
                <span className="text-[10px] text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-1.5 py-0.5 rounded font-mono">
                  PCLR / LINX
                </span>
              </div>
            )}

            {onOpenCourtFiling && (
              <div
                className="dropdown-menu-item"
                onClick={() => {
                  onOpenCourtFiling();
                  setMenuOpen(false);
                }}
                role="menuitem"
                tabIndex={0}
              >
                <div className="flex items-center gap-2 text-indigo-400">
                  <span className="material-symbols-outlined text-[18px]">account_balance_wallet</span>
                  <span className="text-white font-medium">Pierce County Court Filing</span>
                </div>
                <span className="text-[10px] text-indigo-400 bg-indigo-950/60 border border-indigo-500/30 px-1.5 py-0.5 rounded font-mono">
                  LINX Direct
                </span>
              </div>
            )}

            {onOpenDebugger && (
              <div
                className="dropdown-menu-item"
                onClick={() => {
                  onOpenDebugger();
                  setMenuOpen(false);
                }}
                role="menuitem"
                tabIndex={0}
              >
                <div className="flex items-center gap-2 text-purple-400">
                  <span className="material-symbols-outlined text-[18px]">developer_mode</span>
                  <span className="text-white font-medium">Visual State Debugger</span>
                </div>
                <span className="text-[10px] text-purple-400 bg-purple-950/60 border border-purple-500/30 px-1.5 py-0.5 rounded font-mono">
                  Inspector
                </span>
              </div>
            )}

            {onToggleSpeech && canListen && (
              <div
                className="dropdown-menu-item"
                onClick={() => {
                  onToggleSpeech();
                  setMenuOpen(false);
                }}
                role="menuitem"
                tabIndex={0}
              >
                <div className="flex items-center gap-2 text-cyan-400">
                  <span className="material-symbols-outlined text-[18px]">
                    {isSpeaking ? (isSpeechPaused ? 'play_arrow' : 'pause') : 'volume_up'}
                  </span>
                  <span className="text-white font-medium">Listen to Page</span>
                </div>
                <span className="text-[10px] text-cyan-400 bg-cyan-950/60 border border-cyan-500/30 px-1.5 py-0.5 rounded font-mono">
                  {isSpeaking ? (isSpeechPaused ? 'Paused' : 'Playing') : 'TTS'}
                </span>
              </div>
            )}

            {onDownloadSessionJson && (
              <div
                className="dropdown-menu-item"
                onClick={() => {
                  onDownloadSessionJson();
                  setMenuOpen(false);
                }}
                role="menuitem"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onDownloadSessionJson();
                    setMenuOpen(false);
                  }
                }}
              >
                <div className="flex items-center gap-2 text-emerald-400">
                  <span className="material-symbols-outlined text-[18px]">download</span>
                  <span className="text-white font-medium">Download Session JSON</span>
                </div>
                <span className="text-[10px] text-emerald-300 bg-emerald-950/80 border border-emerald-500/40 px-1.5 py-0.5 rounded font-mono">
                  State & History
                </span>
              </div>
            )}

            <div
              className="dropdown-menu-item"
              onClick={() => {
                onToggleHistory();
                setMenuOpen(false);
              }}
              role="menuitem"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onToggleHistory();
                  setMenuOpen(false);
                }
              }}
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">history</span>
                <span>Tab History</span>
              </div>
              <span className="text-xs text-[#9aa0a6] bg-[#3c4043] px-1.5 py-0.5 rounded">
                {isHistoryOpen ? 'Open' : `${historyCount}`}
              </span>
            </div>

            {/* Keyboard Shortcuts Dialog Trigger */}
            {onOpenKeyboardShortcuts && (
              <div
                className="dropdown-menu-item"
                onClick={() => {
                  onOpenKeyboardShortcuts();
                  setMenuOpen(false);
                }}
                role="menuitem"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenKeyboardShortcuts();
                    setMenuOpen(false);
                  }
                }}
              >
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-blue-400">keyboard</span>
                  <span>Shortcuts</span>
                </div>
                <span className="text-[10px] font-mono text-[#9aa0a6] bg-[#3c4043] px-1.5 py-0.5 rounded">
                  Ctrl+/
                </span>
              </div>
            )}

            <label className="dropdown-menu-item" onClick={(e) => e.stopPropagation()}>
              <span>Search Grounding</span>
              <div
                className={`toggle-track ${isGrounded ? 'active' : ''}`}
                onClick={onToggleGrounding}
                role="switch"
                aria-checked={isGrounded}
                tabIndex={0}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onToggleGrounding();
                  }
                }}
              >
                <div className="toggle-thumb" />
              </div>
            </label>
          </div>
        )}
      </div>
    </div>
  );
};
