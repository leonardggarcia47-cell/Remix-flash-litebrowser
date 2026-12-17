import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Breadcrumb } from '../types';
import { extractArticleFromHtml, ExtractedArticle } from '../utils/readerExtractor';

export type ReaderTheme = 'light' | 'sepia' | 'dark' | 'black';
export type ReaderFont = 'serif' | 'sans' | 'mono';
export type ReaderWidth = 'narrow' | 'standard' | 'wide';
export type ReaderSpacing = 'compact' | 'standard' | 'loose';

interface ReaderViewProps {
  htmlContent: string;
  breadcrumb: Breadcrumb;
  onExitReaderMode: () => void;
  onScrollUpdate?: (scrollTop: number, scrollPercentage: number) => void;
  initialScrollPosition?: number;
  onOpenAnnotations?: () => void;
  annotationsCount?: number;
}

export const ReaderView: React.FC<ReaderViewProps> = ({
  htmlContent,
  breadcrumb,
  onExitReaderMode,
  onScrollUpdate,
  initialScrollPosition,
  onOpenAnnotations,
  annotationsCount = 0,
}) => {
  // Appearance Preferences with local storage persistence
  const [theme, setTheme] = useState<ReaderTheme>(() => {
    return (localStorage.getItem('flashlite_reader_theme') as ReaderTheme) || 'dark';
  });
  const [font, setFont] = useState<ReaderFont>(() => {
    return (localStorage.getItem('flashlite_reader_font') as ReaderFont) || 'serif';
  });
  const [fontSize, setFontSize] = useState<number>(() => {
    const saved = localStorage.getItem('flashlite_reader_fontsize');
    return saved ? parseInt(saved, 10) : 18;
  });
  const [width, setWidth] = useState<ReaderWidth>(() => {
    return (localStorage.getItem('flashlite_reader_width') as ReaderWidth) || 'standard';
  });
  const [spacing, setSpacing] = useState<ReaderSpacing>(() => {
    return (localStorage.getItem('flashlite_reader_spacing') as ReaderSpacing) || 'standard';
  });

  // UI State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isTocOpen, setIsTocOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Text to Speech State
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const settingsMenuRef = useRef<HTMLDivElement>(null);

  // Extract Clean Article
  const article: ExtractedArticle = useMemo(() => {
    const fallbackTitle = breadcrumb.page || breadcrumb.sitename || 'Untitled Document';
    return extractArticleFromHtml(htmlContent, fallbackTitle, breadcrumb.sitename);
  }, [htmlContent, breadcrumb]);

  // Persist preferences
  useEffect(() => {
    localStorage.setItem('flashlite_reader_theme', theme);
    localStorage.setItem('flashlite_reader_font', font);
    localStorage.setItem('flashlite_reader_fontsize', fontSize.toString());
    localStorage.setItem('flashlite_reader_width', width);
    localStorage.setItem('flashlite_reader_spacing', spacing);
  }, [theme, font, fontSize, width, spacing]);

  // Track scroll position
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let timer: any = null;
    const handleScroll = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        const scrollTop = container.scrollTop;
        const scrollHeight = container.scrollHeight - container.clientHeight;
        const scrollPercentage =
          scrollHeight > 0 ? Math.min(100, Math.max(0, Math.round((scrollTop / scrollHeight) * 100))) : 0;
        onScrollUpdate?.(scrollTop, scrollPercentage);
      }, 100);
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      container.removeEventListener('scroll', handleScroll);
      if (timer) clearTimeout(timer);
    };
  }, [onScrollUpdate]);

  // Restore initial scroll position
  useEffect(() => {
    if (typeof initialScrollPosition === 'number' && initialScrollPosition > 0 && containerRef.current) {
      setTimeout(() => {
        if (containerRef.current) {
          containerRef.current.scrollTo({ top: initialScrollPosition, behavior: 'smooth' });
        }
      }, 150);
    }
  }, [initialScrollPosition]);

  // Close menus on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (settingsMenuRef.current && !settingsMenuRef.current.contains(e.target as Node)) {
        setIsSettingsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Text-To-Speech Clean Up
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Speech Handler
  const handleToggleSpeech = () => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      alert('Text-to-speech is not supported in this environment.');
      return;
    }

    if (isSpeaking) {
      if (isPaused) {
        window.speechSynthesis.resume();
        setIsPaused(false);
      } else {
        window.speechSynthesis.pause();
        setIsPaused(true);
      }
    } else {
      window.speechSynthesis.cancel();
      const textToRead = `${article.title}. ${article.rawText}`;
      const utterance = new SpeechSynthesisUtterance(textToRead);
      utterance.rate = speechRate;
      utterance.onend = () => {
        setIsSpeaking(false);
        setIsPaused(false);
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        setIsPaused(false);
      };
      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
      setIsPaused(false);
    }
  };

  const handleStopSpeech = () => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setIsPaused(false);
    }
  };

  const handleChangeSpeechRate = (newRate: number) => {
    setSpeechRate(newRate);
    if (isSpeaking) {
      handleStopSpeech();
      setTimeout(() => {
        handleToggleSpeech();
      }, 100);
    }
  };

  // Copy Clean Text
  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(`${article.title}\n\n${article.rawText}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error('Failed to copy text', e);
    }
  };

  // Print Article
  const handlePrint = () => {
    window.print();
  };

  // Scroll to heading from Table of Contents
  const handleScrollToHeading = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setIsTocOpen(false);
    }
  };

  // Dynamic Styles Mapping
  const themeStyles = {
    light: {
      bg: '#faf9f5',
      text: '#292524',
      subtext: '#78716c',
      border: '#e7e5e4',
      cardBg: '#ffffff',
      codeBg: '#f5f5f4',
      accent: '#2563eb',
      toolbarBg: 'rgba(250, 249, 245, 0.92)',
    },
    sepia: {
      bg: '#f4ecd8',
      text: '#433422',
      subtext: '#7f6a52',
      border: '#e3d6bc',
      cardBg: '#fcf8ee',
      codeBg: '#ebdcb9',
      accent: '#9a3412',
      toolbarBg: 'rgba(244, 236, 216, 0.92)',
    },
    dark: {
      bg: '#181a1b',
      text: '#e8e6e3',
      subtext: '#9ba1a6',
      border: '#33363a',
      cardBg: '#212427',
      codeBg: '#25282c',
      accent: '#60a5fa',
      toolbarBg: 'rgba(24, 26, 27, 0.92)',
    },
    black: {
      bg: '#000000',
      text: '#d4d4d4',
      subtext: '#737373',
      border: '#262626',
      cardBg: '#121212',
      codeBg: '#171717',
      accent: '#38bdf8',
      toolbarBg: 'rgba(0, 0, 0, 0.92)',
    },
  }[theme];

  const fontFamilies = {
    serif: 'Charter, "Bitstream Charter", "Sitka Text", Cambria, Georgia, serif',
    sans: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    mono: '"JetBrains Mono", "Fira Code", Menlo, Monaco, Consolas, monospace',
  }[font];

  const maxWidths = {
    narrow: '580px',
    standard: '720px',
    wide: '880px',
  }[width];

  const lineHeights = {
    compact: '1.5',
    standard: '1.75',
    loose: '2.0',
  }[spacing];

  return (
    <div
      ref={containerRef}
      id="reader-mode-viewport"
      className="reader-viewport h-full w-full overflow-y-auto overflow-x-hidden relative transition-colors duration-200 select-text"
      style={{
        backgroundColor: themeStyles.bg,
        color: themeStyles.text,
        fontFamily: fontFamilies,
      }}
    >
      {/* Top Floating Action Bar */}
      <div
        className="sticky top-0 z-30 px-6 py-3 border-b flex items-center justify-between backdrop-blur-md transition-colors"
        style={{
          backgroundColor: themeStyles.toolbarBg,
          borderColor: themeStyles.border,
        }}
      >
        {/* Left: Exit Reader Mode & Metadata */}
        <div className="flex items-center gap-3">
          <button
            id="exit-reader-mode-btn"
            onClick={onExitReaderMode}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all shadow-sm cursor-pointer"
            style={{
              backgroundColor: themeStyles.accent,
              color: '#ffffff',
            }}
            title="Return to standard web page layout"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            <span>Exit Reader Mode</span>
          </button>

          <div
            className="hidden sm:flex items-center gap-2 text-xs"
            style={{ color: themeStyles.subtext }}
          >
            <span className="font-medium">
              {breadcrumb.sitename || 'Flash-Lite Reader'}
            </span>
            <span>•</span>
            <span>{article.readingTimeMinutes || 1} min read</span>
            <span>•</span>
            <span>{(article.wordCount || 0).toLocaleString()} words</span>
          </div>
        </div>

        {/* Right: Controls (TTS, TOC, Customization, Print, Copy) */}
        <div className="flex items-center gap-1.5 relative">
          {/* Table of Contents Trigger */}
          {(article.tableOfContents || []).length > 0 && (
            <button
              onClick={() => setIsTocOpen(!isTocOpen)}
              className={`p-2 rounded-lg text-xs flex items-center gap-1 transition-colors cursor-pointer ${
                isTocOpen ? 'ring-1' : ''
              }`}
              style={{
                backgroundColor: isTocOpen ? themeStyles.cardBg : 'transparent',
                color: isTocOpen ? themeStyles.accent : themeStyles.text,
                border: `1px solid ${isTocOpen ? themeStyles.border : 'transparent'}`,
              }}
              title="Table of Contents"
              aria-label="Table of Contents"
            >
              <span className="material-symbols-outlined text-[18px]">format_list_bulleted</span>
              <span className="hidden md:inline text-xs font-medium">Contents</span>
            </button>
          )}

          {/* Text-To-Speech Listen Button */}
          <div className="flex items-center bg-black/5 dark:bg-white/5 rounded-lg p-0.5 border" style={{ borderColor: themeStyles.border }}>
            <button
              id="reader-tts-btn"
              onClick={handleToggleSpeech}
              className="px-2 py-1 rounded flex items-center gap-1.5 text-xs font-medium transition-all cursor-pointer"
              style={{
                color: isSpeaking ? themeStyles.accent : themeStyles.text,
                backgroundColor: isSpeaking ? themeStyles.cardBg : 'transparent',
              }}
              title={isSpeaking ? (isPaused ? 'Resume reading' : 'Pause reading') : 'Listen to article'}
            >
              <span className="material-symbols-outlined text-[18px]">
                {isSpeaking ? (isPaused ? 'play_arrow' : 'pause') : 'volume_up'}
              </span>
              <span className="hidden sm:inline">
                {isSpeaking ? (isPaused ? 'Paused' : 'Playing') : 'Listen'}
              </span>
            </button>

            {isSpeaking && (
              <>
                <button
                  onClick={handleStopSpeech}
                  className="p-1 text-xs hover:opacity-80 transition-opacity"
                  style={{ color: themeStyles.subtext }}
                  title="Stop reading"
                >
                  <span className="material-symbols-outlined text-[16px]">stop</span>
                </button>
                <select
                  value={speechRate}
                  onChange={(e) => handleChangeSpeechRate(parseFloat(e.target.value))}
                  className="text-[11px] bg-transparent border-none outline-none pr-1 font-mono cursor-pointer"
                  style={{ color: themeStyles.subtext }}
                  title="Speech speed"
                >
                  <option value="0.8">0.8x</option>
                  <option value="1.0">1.0x</option>
                  <option value="1.25">1.2x</option>
                  <option value="1.5">1.5x</option>
                </select>
              </>
            )}
          </div>

          {/* Local Notes / Annotations Button */}
          {onOpenAnnotations && (
            <button
              id="reader-notes-btn"
              onClick={onOpenAnnotations}
              className="p-2 rounded-lg transition-colors cursor-pointer relative flex items-center gap-1"
              style={{
                color: annotationsCount > 0 ? '#f59e0b' : themeStyles.text,
                backgroundColor: annotationsCount > 0 ? 'rgba(245, 158, 11, 0.12)' : 'transparent',
                border: `1px solid ${annotationsCount > 0 ? 'rgba(245, 158, 11, 0.3)' : 'transparent'}`,
              }}
              title={`Local Annotations & Private Notes (${annotationsCount} saved)`}
              aria-label="Local Annotations"
            >
              <span className="material-symbols-outlined text-[18px]">
                {annotationsCount > 0 ? 'sticky_note_2' : 'edit_note'}
              </span>
              <span className="hidden md:inline text-xs font-medium">
                {annotationsCount > 0 ? `Notes (${annotationsCount})` : 'Note'}
              </span>
            </button>
          )}

          {/* Copy Clean Text */}
          <button
            onClick={handleCopyText}
            className="p-2 rounded-lg transition-colors cursor-pointer"
            style={{ color: copied ? themeStyles.accent : themeStyles.text }}
            title={copied ? 'Copied to clipboard!' : 'Copy clean article text'}
          >
            <span className="material-symbols-outlined text-[18px]">
              {copied ? 'check' : 'content_copy'}
            </span>
          </button>

          {/* Print / Save PDF */}
          <button
            onClick={handlePrint}
            className="p-2 rounded-lg transition-colors cursor-pointer hidden sm:block"
            style={{ color: themeStyles.text }}
            title="Print or Save Article as PDF"
          >
            <span className="material-symbols-outlined text-[18px]">print</span>
          </button>

          {/* Appearance Settings Menu Button */}
          <div className="relative" ref={settingsMenuRef}>
            <button
              id="reader-appearance-btn"
              onClick={() => setIsSettingsOpen(!isSettingsOpen)}
              className={`p-2 rounded-lg flex items-center gap-1 transition-colors cursor-pointer ${
                isSettingsOpen ? 'ring-1' : ''
              }`}
              style={{
                backgroundColor: isSettingsOpen ? themeStyles.cardBg : 'transparent',
                color: isSettingsOpen ? themeStyles.accent : themeStyles.text,
                border: `1px solid ${isSettingsOpen ? themeStyles.border : 'transparent'}`,
              }}
              title="Customize Typography & Appearance"
              aria-label="Customize Appearance"
            >
              <span className="material-symbols-outlined text-[18px]">tune</span>
              <span className="text-xs font-semibold">Aa</span>
            </button>

            {/* Appearance Dropdown Panel */}
            {isSettingsOpen && (
              <div
                className="absolute right-0 mt-2 w-72 p-4 rounded-xl shadow-2xl border z-50 text-xs flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-150"
                style={{
                  backgroundColor: themeStyles.cardBg,
                  borderColor: themeStyles.border,
                  color: themeStyles.text,
                }}
              >
                {/* Theme Selector */}
                <div>
                  <label className="font-semibold block mb-2" style={{ color: themeStyles.subtext }}>
                    THEME
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { id: 'light', label: 'Light', bg: '#faf9f5', fg: '#292524' },
                      { id: 'sepia', label: 'Sepia', bg: '#f4ecd8', fg: '#433422' },
                      { id: 'dark', label: 'Dark', bg: '#181a1b', fg: '#e8e6e3' },
                      { id: 'black', label: 'Black', bg: '#000000', fg: '#d4d4d4' },
                    ].map((t) => (
                      <button
                        key={t.id}
                        onClick={() => setTheme(t.id as ReaderTheme)}
                        className={`h-9 rounded-lg border flex flex-col items-center justify-center font-medium transition-all cursor-pointer ${
                          theme === t.id ? 'ring-2 ring-blue-500 font-bold' : 'opacity-80 hover:opacity-100'
                        }`}
                        style={{
                          backgroundColor: t.bg,
                          color: t.fg,
                          borderColor: theme === t.id ? themeStyles.accent : themeStyles.border,
                        }}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Font Family */}
                <div>
                  <label className="font-semibold block mb-2" style={{ color: themeStyles.subtext }}>
                    TYPEFACE
                  </label>
                  <div className="grid grid-cols-3 gap-1.5 p-1 rounded-lg border" style={{ borderColor: themeStyles.border, backgroundColor: themeStyles.bg }}>
                    {[
                      { id: 'serif', label: 'Serif', sample: 'Georgia' },
                      { id: 'sans', label: 'Sans', sample: 'System' },
                      { id: 'mono', label: 'Mono', sample: 'Code' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        onClick={() => setFont(f.id as ReaderFont)}
                        className={`py-1.5 rounded text-center transition-all cursor-pointer ${
                          font === f.id ? 'font-bold shadow-sm' : 'opacity-70 hover:opacity-100'
                        }`}
                        style={{
                          backgroundColor: font === f.id ? themeStyles.cardBg : 'transparent',
                          color: font === f.id ? themeStyles.accent : themeStyles.text,
                        }}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Font Size Scaling */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="font-semibold" style={{ color: themeStyles.subtext }}>FONT SIZE</span>
                    <span className="font-mono text-[11px]" style={{ color: themeStyles.subtext }}>{fontSize}px</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setFontSize(prev => Math.max(13, prev - 1))}
                      disabled={fontSize <= 13}
                      className="flex-1 py-1.5 rounded-lg border flex items-center justify-center font-bold disabled:opacity-30 cursor-pointer"
                      style={{ borderColor: themeStyles.border, backgroundColor: themeStyles.bg }}
                      title="Decrease font size"
                    >
                      A-
                    </button>
                    <button
                      onClick={() => setFontSize(prev => Math.min(32, prev + 1))}
                      disabled={fontSize >= 32}
                      className="flex-1 py-1.5 rounded-lg border flex items-center justify-center font-bold disabled:opacity-30 cursor-pointer"
                      style={{ borderColor: themeStyles.border, backgroundColor: themeStyles.bg }}
                      title="Increase font size"
                    >
                      A+
                    </button>
                  </div>
                </div>

                {/* Width & Line Spacing */}
                <div className="grid grid-cols-2 gap-3 pt-2 border-t" style={{ borderColor: themeStyles.border }}>
                  <div>
                    <span className="font-semibold block mb-1.5" style={{ color: themeStyles.subtext }}>PAGE WIDTH</span>
                    <div className="flex gap-1">
                      {(['narrow', 'standard', 'wide'] as ReaderWidth[]).map(w => (
                        <button
                          key={w}
                          onClick={() => setWidth(w)}
                          className={`flex-1 py-1 rounded capitalize text-[10px] border cursor-pointer ${width === w ? 'font-bold' : 'opacity-60'}`}
                          style={{
                            borderColor: width === w ? themeStyles.accent : themeStyles.border,
                            backgroundColor: width === w ? themeStyles.accent : 'transparent',
                            color: width === w ? '#ffffff' : themeStyles.text,
                          }}
                        >
                          {w[0].toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="font-semibold block mb-1.5" style={{ color: themeStyles.subtext }}>LINE HEIGHT</span>
                    <div className="flex gap-1">
                      {(['compact', 'standard', 'loose'] as ReaderSpacing[]).map(s => (
                        <button
                          key={s}
                          onClick={() => setSpacing(s)}
                          className={`flex-1 py-1 rounded capitalize text-[10px] border cursor-pointer ${spacing === s ? 'font-bold' : 'opacity-60'}`}
                          style={{
                            borderColor: spacing === s ? themeStyles.accent : themeStyles.border,
                            backgroundColor: spacing === s ? themeStyles.accent : 'transparent',
                            color: spacing === s ? '#ffffff' : themeStyles.text,
                          }}
                        >
                          {s[0].toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Table of Contents Drawer */}
      {isTocOpen && article.tableOfContents.length > 0 && (
        <div
          className="fixed left-6 top-16 z-40 max-w-xs w-full p-4 rounded-xl border shadow-2xl backdrop-blur-md animate-in fade-in duration-150"
          style={{
            backgroundColor: themeStyles.cardBg,
            borderColor: themeStyles.border,
          }}
        >
          <div className="flex items-center justify-between pb-2 mb-2 border-b" style={{ borderColor: themeStyles.border }}>
            <span className="font-bold text-xs flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px]">menu_book</span>
              Table of Contents
            </span>
            <button
              onClick={() => setIsTocOpen(false)}
              className="p-1 rounded hover:opacity-70 cursor-pointer"
              style={{ color: themeStyles.subtext }}
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          </div>
          <div className="max-h-72 overflow-y-auto space-y-1.5 pr-1">
            {article.tableOfContents.map((h, i) => (
              <button
                key={i}
                onClick={() => handleScrollToHeading(h.id)}
                className="w-full text-left py-1 px-2 rounded text-xs transition-colors hover:opacity-100 flex items-start gap-1.5 cursor-pointer"
                style={{
                  paddingLeft: `${(h.level - 1) * 8 + 8}px`,
                  color: themeStyles.text,
                  opacity: 0.85,
                }}
              >
                <span className="text-[10px] opacity-40 font-mono mt-0.5">#{h.level}</span>
                <span className="line-clamp-1">{h.text}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Article Main Body */}
      <main
        className="mx-auto px-6 py-12 transition-all duration-200"
        style={{
          maxWidth: maxWidths,
          fontSize: `${fontSize}px`,
          lineHeight: lineHeights,
        }}
      >
        {/* Article Header Header Section */}
        <header className="mb-10 pb-8 border-b" style={{ borderColor: themeStyles.border }}>
          {breadcrumb.sitename && (
            <div
              className="text-xs uppercase tracking-widest font-semibold mb-3 flex items-center gap-2"
              style={{ color: themeStyles.accent }}
            >
              <span className="material-symbols-outlined text-[16px]">public</span>
              <span>{breadcrumb.sitename}</span>
            </div>
          )}

          <h1
            className="text-3xl sm:text-4xl font-bold tracking-tight mb-4 leading-tight"
            style={{ color: themeStyles.text }}
          >
            {article.title}
          </h1>

          <div
            className="flex flex-wrap items-center gap-y-2 gap-x-4 text-xs font-normal mt-4"
            style={{ color: themeStyles.subtext }}
          >
            {article.byline && (
              <span className="flex items-center gap-1 font-medium">
                <span className="material-symbols-outlined text-[14px]">person</span>
                <span>{article.byline}</span>
              </span>
            )}

            {article.publishDate && (
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">calendar_today</span>
                <span>{article.publishDate}</span>
              </span>
            )}

            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">schedule</span>
              <span>{article.readingTimeMinutes || 1} min read ({(article.wordCount || 0).toLocaleString()} words)</span>
            </span>

            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium" style={{ backgroundColor: themeStyles.cardBg, border: `1px solid ${themeStyles.border}` }}>
              <span className="material-symbols-outlined text-[12px]" style={{ color: themeStyles.accent }}>auto_stories</span>
              <span>Distraction-Free Layout</span>
            </span>
          </div>
        </header>

        {/* Clean Article Content */}
        <div
          className="reader-content-body prose prose-invert max-w-none"
          dangerouslySetInnerHTML={{ __html: article.cleanHtml }}
          style={{
            color: themeStyles.text,
          }}
        />

        {/* Article Footer */}
        <footer className="mt-16 pt-8 border-t flex flex-col sm:flex-row items-center justify-between gap-4" style={{ borderColor: themeStyles.border, color: themeStyles.subtext }}>
          <div className="text-xs">
            End of Article • Rendered by Flash-Lite Reader Mode
          </div>

          <button
            onClick={onExitReaderMode}
            className="text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors flex items-center gap-1.5 cursor-pointer"
            style={{
              borderColor: themeStyles.border,
              backgroundColor: themeStyles.cardBg,
              color: themeStyles.text,
            }}
          >
            <span className="material-symbols-outlined text-[15px]">arrow_back</span>
            <span>Back to Standard Web View</span>
          </button>
        </footer>
      </main>

      {/* Reader Mode CSS Injected Rules */}
      <style>{`
        .reader-content-body p {
          margin-bottom: 1.4em;
          text-align: justify;
          text-justify: inter-word;
        }
        .reader-content-body h1,
        .reader-content-body h2,
        .reader-content-body h3,
        .reader-content-body h4 {
          color: inherit;
          font-weight: 700;
          margin-top: 1.8em;
          margin-bottom: 0.8em;
          line-height: 1.3;
        }
        .reader-content-body h2 { font-size: 1.5em; border-bottom: 1px solid ${themeStyles.border}; padding-bottom: 0.3em; }
        .reader-content-body h3 { font-size: 1.25em; }
        .reader-content-body h4 { font-size: 1.1em; }
        .reader-content-body ul,
        .reader-content-body ol {
          margin: 1.2em 0;
          padding-left: 1.8em;
        }
        .reader-content-body li {
          margin-bottom: 0.5em;
        }
        .reader-content-body blockquote {
          margin: 1.6em 0;
          padding: 0.8em 1.4em;
          border-left: 4px solid ${themeStyles.accent};
          background-color: ${themeStyles.cardBg};
          border-radius: 0 8px 8px 0;
          font-style: italic;
        }
        .reader-content-body pre {
          background-color: ${themeStyles.codeBg} !important;
          border: 1px solid ${themeStyles.border};
          border-radius: 8px;
          padding: 14px 16px;
          overflow-x: auto;
          font-family: ${fontFamilies};
          font-size: 0.9em;
          margin: 1.6em 0;
        }
        .reader-content-body code {
          background-color: ${themeStyles.codeBg};
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 0.88em;
          border: 1px solid ${themeStyles.border};
        }
        .reader-content-body pre code {
          background-color: transparent !important;
          padding: 0;
          border: none;
        }
        .reader-content-body img {
          max-width: 100%;
          height: auto;
          border-radius: 8px;
          margin: 1.8em auto;
          display: block;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }
        .reader-content-body figure {
          margin: 1.8em 0;
          text-align: center;
        }
        .reader-content-body figcaption {
          font-size: 0.85em;
          color: ${themeStyles.subtext};
          margin-top: 0.5em;
        }
        .reader-content-body a {
          color: ${themeStyles.accent};
          text-decoration: underline;
          text-underline-offset: 3px;
        }
        .reader-content-body table {
          width: 100%;
          border-collapse: collapse;
          margin: 1.6em 0;
          font-size: 0.9em;
        }
        .reader-content-body th,
        .reader-content-body td {
          padding: 10px 12px;
          border: 1px solid ${themeStyles.border};
          text-align: left;
        }
        .reader-content-body th {
          background-color: ${themeStyles.cardBg};
          font-weight: 600;
        }
        .reader-content-body hr {
          border: 0;
          border-top: 1px solid ${themeStyles.border};
          margin: 2em 0;
        }
      `}</style>
    </div>
  );
};
