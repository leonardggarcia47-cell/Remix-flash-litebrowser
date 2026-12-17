import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Page, Tab, ReadingListItem, PageAnnotation } from '../types';
import { serviceWorkerManager, ServiceWorkerStatus } from '../services/serviceWorkerManager';
import { exportToPDF } from '../utils/pdfExportService';

interface HistorySidebarProps {
  isOpen: boolean;
  onClose: () => void;
  history: Page[];
  currentIndex: number;
  onSelectPage: (index: number) => void;
  onClearHistory?: () => void;
  allTabs?: Tab[];
  activeTabIndex?: number;
  allAnnotationsMap?: Record<string, PageAnnotation[]>;
  onImportHistory?: (data: { tabs?: Tab[]; allAnnotationsMap?: Record<string, PageAnnotation[]>; history?: Page[]; activeTabIndex?: number }) => void;
  isOnline?: boolean;
  currentScrollPercentage?: number;
  currentScrollPosition?: number;
  onSelectReadingListItem?: (item: ReadingListItem) => void;
}

export const HistorySidebar: React.FC<HistorySidebarProps> = ({
  isOpen,
  onClose,
  history,
  currentIndex,
  onSelectPage,
  onClearHistory,
  allTabs,
  activeTabIndex = 0,
  allAnnotationsMap = {},
  onImportHistory,
  isOnline = true,
  currentScrollPercentage = 0,
  currentScrollPosition = 0,
  onSelectReadingListItem,
}) => {
  const [activeTab, setActiveTab] = useState<'history' | 'reading-list'>('history');
  const [filterQuery, setFilterQuery] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmClearReadingList, setConfirmClearReadingList] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [swStatus, setSwStatus] = useState<ServiceWorkerStatus>(serviceWorkerManager.getStatus());
  const [readingList, setReadingList] = useState<ReadingListItem[]>([]);
  const [isSyncingCache, setIsSyncingCache] = useState(false);
  const [exportingPdfId, setExportingPdfId] = useState<string | null>(null);
  const exportMenuRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Subscribe to Service Worker cache status and Reading List
  useEffect(() => {
    const unsubStatus = serviceWorkerManager.subscribe((status) => {
      setSwStatus(status);
    });

    const unsubReadingList = serviceWorkerManager.subscribeReadingList((items) => {
      setReadingList(items);
    });

    return () => {
      unsubStatus();
      unsubReadingList();
    };
  }, []);

  // Update reading list item scroll when user navigates/scrolls current active page
  const currentPage = currentIndex >= 0 && currentIndex < history.length ? history[currentIndex] : null;
  const currentKey = useMemo(() => {
    if (!currentPage) return '';
    return `${currentPage.breadcrumb.sitename}:${currentPage.breadcrumb.page}:${currentPage.prompt || ''}`;
  }, [currentPage]);

  // Sync cache manually
  const handleSyncCache = async () => {
    setIsSyncingCache(true);
    try {
      const count = await serviceWorkerManager.syncHistoryStack(history);
      showToast(`Service Worker synced ${count} pages to offline cache`);
    } catch (e) {
      showToast('Cache sync failed');
    } finally {
      setIsSyncingCache(false);
    }
  };

  // Close export dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setExportMenuOpen(false);
      }
    };
    if (exportMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [exportMenuOpen]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(prev => (prev === msg ? null : prev));
    }, 3200);
  };

  // Helper to check if a page is already in the reading list
  const isPagePinned = (page: Page) => {
    const key = `${page.breadcrumb.sitename}:${page.breadcrumb.page}:${page.prompt || ''}`;
    return readingList.some(item => item.key === key);
  };

  const getPinnedItem = (page: Page) => {
    const key = `${page.breadcrumb.sitename}:${page.breadcrumb.page}:${page.prompt || ''}`;
    return readingList.find(item => item.key === key);
  };

  // Toggle Pin to Reading List
  const handleTogglePin = async (page: Page, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const key = `${page.breadcrumb.sitename}:${page.breadcrumb.page}:${page.prompt || ''}`;
    const existing = readingList.find(item => item.key === key);

    if (existing) {
      // Remove
      await serviceWorkerManager.removeFromReadingList(existing.id);
      showToast('Removed from Reading List');
    } else {
      // Pin with current scroll if it's the current page
      const isCurrentlyViewing = currentPage && key === currentKey;
      const scrollPct = isCurrentlyViewing ? currentScrollPercentage : 0;
      const scrollPos = isCurrentlyViewing ? currentScrollPosition : 0;

      await serviceWorkerManager.saveToReadingList(page, scrollPct, scrollPos);
      showToast('📌 Pinned to Reading List (Saved to IndexedDB)');
    }
  };

  // Remove from Reading List
  const handleRemoveFromReadingList = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    await serviceWorkerManager.removeFromReadingList(id);
    showToast('Removed from Reading List');
  };

  // Clear Reading List
  const handleClearReadingList = async () => {
    if (!confirmClearReadingList) {
      setConfirmClearReadingList(true);
      setTimeout(() => setConfirmClearReadingList(false), 4000);
      return;
    }
    setConfirmClearReadingList(false);
    await serviceWorkerManager.clearReadingList();
    showToast('Reading List cleared');
  };

  // Filter Tab History
  const filteredHistoryWithOriginalIndices = useMemo(() => {
    const q = filterQuery.toLowerCase().trim();
    return history.map((page, index) => ({ page, originalIndex: index })).filter(({ page }) => {
      if (!q) return true;
      const title = `${page.breadcrumb.sitename} ${page.breadcrumb.page}`.toLowerCase();
      const prompt = (page.prompt || '').toLowerCase();
      return title.includes(q) || prompt.includes(q);
    });
  }, [history, filterQuery]);

  // Filter Reading List
  const filteredReadingList = useMemo(() => {
    const q = filterQuery.toLowerCase().trim();
    return readingList.filter(item => {
      if (!q) return true;
      const title = `${item.sitename} ${item.title}`.toLowerCase();
      const prompt = (item.prompt || '').toLowerCase();
      return title.includes(q) || prompt.includes(q);
    });
  }, [readingList, filterQuery]);

  const formatTime = (timestamp: number) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (timestamp: number) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  const sanitizeFilename = (name: string) => {
    return name.replace(/[^a-z0-9_-]/gi, '_').toLowerCase().slice(0, 40) || 'page';
  };

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    try {
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showToast(`Exported ${filename}`);
      setExportMenuOpen(false);
    } catch (err) {
      console.error('Download failed:', err);
      showToast('Export failed');
    }
  };

  // Trigger PDF Export using exportToPDF
  const handleExportPDF = async (page: Page, title?: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const docTitle = title || page.breadcrumb.page || page.breadcrumb.sitename || 'Flash-Lite Article';
    const idKey = `${page.breadcrumb.sitename}-${page.breadcrumb.page}`;
    setExportingPdfId(idKey);
    showToast('Generating styled PDF...');

    try {
      const success = await exportToPDF(page, docTitle);
      if (success) {
        showToast('PDF exported successfully');
      } else {
        showToast('PDF export failed');
      }
    } catch (err) {
      console.error('PDF export error:', err);
      showToast('PDF export failed');
    } finally {
      setExportingPdfId(null);
      setExportMenuOpen(false);
    }
  };

  // Export handlers
  const handleExportCurrentPageHtml = () => {
    if (!currentPage) {
      showToast('No active page to export');
      return;
    }
    const filename = `${sanitizeFilename(currentPage.breadcrumb.sitename || 'page')}_${sanitizeFilename(currentPage.breadcrumb.page || 'home')}.html`;
    downloadFile(currentPage.html, filename, 'text/html;charset=utf-8');
  };

  const handleExportSinglePageHtml = (page: Page, index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const filename = `page_${index + 1}_${sanitizeFilename(page.breadcrumb.sitename || 'site')}.html`;
    downloadFile(page.html, filename, 'text/html;charset=utf-8');
  };

  const handleExportCurrentPageJson = () => {
    if (!currentPage) {
      showToast('No active page to export');
      return;
    }
    const filename = `page_${sanitizeFilename(currentPage.breadcrumb.sitename || 'site')}_data.json`;
    const data = {
      ...currentPage,
      exportedAt: new Date().toISOString(),
    };
    downloadFile(JSON.stringify(data, null, 2), filename, 'application/json');
  };

  const handleExportTabHistoryJson = () => {
    if (history.length === 0) {
      showToast('No history in this tab to export');
      return;
    }
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const filename = `tab_history_${timestamp}.json`;
    const payload = {
      tabIndex: activeTabIndex,
      exportedAt: new Date().toISOString(),
      pageCount: history.length,
      history,
    };
    downloadFile(JSON.stringify(payload, null, 2), filename, 'application/json');
  };

  const handleExportTabHistoryTxt = () => {
    if (history.length === 0) {
      showToast('No history in this tab to export');
      return;
    }
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const filename = `tab_history_${timestamp}.txt`;

    const lines: string[] = [];
    lines.push('================================================================');
    lines.push('FLASH-LITE BROWSER - TAB NAVIGATION HISTORY LOG');
    lines.push(`Exported Date: ${new Date().toLocaleString()}`);
    lines.push(`Total Pages Generated: ${history.length}`);
    const totalIn = history.reduce((acc, p) => acc + (p.tokenCount?.input || 0), 0);
    const totalOut = history.reduce((acc, p) => acc + (p.tokenCount?.output || 0), 0);
    lines.push(`Total Token Usage: ${totalIn.toLocaleString()} in / ${totalOut.toLocaleString()} out (${(totalIn + totalOut).toLocaleString()} total)`);
    lines.push('================================================================\n');

    history.forEach((page, idx) => {
      const isCurrent = idx === currentIndex;
      const title = page.breadcrumb.page
        ? `${page.breadcrumb.sitename} › ${page.breadcrumb.page}`
        : page.breadcrumb.sitename || 'Untitled';

      lines.push(`----------------------------------------------------------------`);
      lines.push(`PAGE #${idx + 1}${isCurrent ? ' [CURRENTLY ACTIVE]' : ''}: ${title}`);
      lines.push(`Timestamp: ${page.timestamp ? new Date(page.timestamp).toLocaleString() : 'N/A'}`);
      lines.push(`Prompt: ${page.prompt || '(Direct Navigation)'}`);
      lines.push(`Tokens: ${page.tokenCount?.input || 0} in / ${page.tokenCount?.output || 0} out`);
      lines.push(`Search Grounding: ${page.isGrounded ? 'Enabled' : 'Disabled'}`);
      if (page.groundingSources && page.groundingSources.length > 0) {
        lines.push('Grounding Citations:');
        page.groundingSources.forEach(s => {
          lines.push(`  * ${s.title} - ${s.url}`);
        });
      }
      lines.push(`HTML Size: ${page.html.length.toLocaleString()} characters`);
      lines.push(`----------------------------------------------------------------\n`);
    });

    downloadFile(lines.join('\n'), filename, 'text/plain;charset=utf-8');
  };

  const handleExportFullSessionJson = () => {
    const tabsToExport = allTabs && allTabs.length > 0 ? allTabs : [{ id: 'tab-1', history, currentIndex, breadcrumb: history[0]?.breadcrumb || { sitename: '', page: '' } }];
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const filename = `browser_session_full_history_${timestamp}.json`;

    const payload = {
      version: 2,
      exportedAt: new Date().toISOString(),
      activeTabIndex,
      totalTabs: tabsToExport.length,
      tabs: tabsToExport,
      allAnnotationsMap: allAnnotationsMap || {},
    };
    downloadFile(JSON.stringify(payload, null, 2), filename, 'application/json');
  };

  const handleTriggerImport = () => {
    fileInputRef.current?.click();
    setExportMenuOpen(false);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const jsonStr = event.target?.result as string;
        const parsed = JSON.parse(jsonStr);
        if (parsed && (Array.isArray(parsed.tabs) || Array.isArray(parsed.history))) {
          onImportHistory?.(parsed);
          showToast('History & notes imported successfully!');
        } else {
          showToast('Invalid session JSON format');
        }
      } catch (err) {
        showToast('Failed to parse JSON file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportSessionJson = () => {
    const tabsToExport = allTabs && allTabs.length > 0 ? allTabs : [{ id: 'tab-1', history, currentIndex, breadcrumb: history[0]?.breadcrumb || { sitename: '', page: '' } }];
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const filename = `browser_session_all_tabs_${timestamp}.json`;

    const payload = {
      exportedAt: new Date().toISOString(),
      totalTabs: tabsToExport.length,
      tabs: tabsToExport.map((tab, i) => ({
        tabIndex: i,
        breadcrumb: tab.breadcrumb,
        pageCount: tab.history.length,
        history: tab.history,
      })),
      allAnnotationsMap: allAnnotationsMap || {},
    };
    downloadFile(JSON.stringify(payload, null, 2), filename, 'application/json');
  };

  const handleExportSessionTxt = () => {
    const tabsToExport = allTabs && allTabs.length > 0 ? allTabs : [{ id: 'tab-1', history, currentIndex, breadcrumb: history[0]?.breadcrumb || { sitename: '', page: '' } }];
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const filename = `browser_session_all_tabs_${timestamp}.txt`;

    const lines: string[] = [];
    lines.push('================================================================');
    lines.push('FLASH-LITE BROWSER - FULL BROWSER SESSION LOG');
    lines.push(`Exported Date: ${new Date().toLocaleString()}`);
    lines.push(`Total Open Tabs: ${tabsToExport.length}`);
    const totalGenerations = tabsToExport.reduce((sum, t) => sum + t.history.length, 0);
    lines.push(`Total Pages Generated Across All Tabs: ${totalGenerations}`);
    lines.push('================================================================\n');

    tabsToExport.forEach((tab, tabIdx) => {
      lines.push(`\n>>> TAB #${tabIdx + 1} (${tab.breadcrumb?.sitename || 'New Tab'}${tab.breadcrumb?.page ? ' - ' + tab.breadcrumb.page : ''}) - ${tab.history.length} Pages`);
      lines.push('----------------------------------------------------------------');
      tab.history.forEach((page, pageIdx) => {
        lines.push(`  [#${pageIdx + 1}] ${page.breadcrumb.sitename}${page.breadcrumb.page ? ' › ' + page.breadcrumb.page : ''}`);
        lines.push(`      Time: ${page.timestamp ? new Date(page.timestamp).toLocaleString() : 'N/A'}`);
        lines.push(`      Prompt: ${page.prompt || '(Initial Navigation)'}`);
        lines.push(`      Tokens: ${page.tokenCount?.input || 0} in / ${page.tokenCount?.output || 0} out`);
      });
    });

    downloadFile(lines.join('\n'), filename, 'text/plain;charset=utf-8');
  };

  const handleClear = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 4000);
      return;
    }
    setConfirmClear(false);
    onClearHistory?.();
    showToast('Tab history cleared');
  };

  if (!isOpen) return null;

  return (
    <aside
      id="history-sidebar"
      className="history-sidebar"
      aria-label="Tab Navigation History and Reading List"
    >
      {/* Toast feedback */}
      {toastMessage && (
        <div className="history-toast-banner" role="status" aria-live="polite">
          <span className="material-symbols-outlined text-[14px]">check_circle</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Sidebar Header */}
      <div className="history-header">
        <div className="history-header-title-row">
          {/* Navigation View Switcher (History vs Reading List) */}
          <div className="sidebar-tab-switcher" role="tablist">
            <button
              id="sidebar-tab-history-btn"
              role="tab"
              aria-selected={activeTab === 'history'}
              className={`sidebar-tab-btn ${activeTab === 'history' ? 'active' : ''}`}
              onClick={() => setActiveTab('history')}
            >
              <span className="material-symbols-outlined text-[15px]">history</span>
              <span>History</span>
              <span className="sidebar-tab-badge">{history.length}</span>
            </button>
            <button
              id="sidebar-tab-reading-list-btn"
              role="tab"
              aria-selected={activeTab === 'reading-list'}
              className={`sidebar-tab-btn ${activeTab === 'reading-list' ? 'active' : ''}`}
              onClick={() => setActiveTab('reading-list')}
            >
              <span className="material-symbols-outlined text-[15px] text-[#fdd663]">push_pin</span>
              <span>Reading List</span>
              <span className={`sidebar-tab-badge ${readingList.length > 0 ? 'reading-list-badge-pin' : ''}`}>
                {readingList.length}
              </span>
            </button>
          </div>

          <div className="history-header-actions">
            {/* Hidden File Input for History Import */}
            <input
              type="file"
              ref={fileInputRef}
              accept=".json,application/json"
              className="hidden"
              onChange={handleFileImport}
              id="history-import-file-input"
            />

            {/* Import History Button */}
            <button
              id="import-history-btn"
              type="button"
              onClick={handleTriggerImport}
              className="history-action-btn hover:text-[#8ab4f8] hover:border-[#8ab4f8]/40"
              title="Import session history & annotations from JSON file"
              aria-label="Import history from JSON"
            >
              <span className="material-symbols-outlined text-[#8ab4f8]">upload_file</span>
              <span className="history-btn-label">Import</span>
            </button>

            {/* Export Dropdown Menu Button */}
            <div className="relative" ref={exportMenuRef}>
              <button
                id="export-history-btn"
                type="button"
                onClick={() => setExportMenuOpen(prev => !prev)}
                className={`history-action-btn ${exportMenuOpen ? 'history-action-btn-active' : ''}`}
                title="Export page HTML, styled PDF, or session history"
                aria-label="Export options"
                aria-expanded={exportMenuOpen}
                aria-haspopup="true"
              >
                <span className="material-symbols-outlined">download</span>
                <span className="history-btn-label">Export</span>
                <span className="material-symbols-outlined text-[12px]">expand_more</span>
              </button>

              {/* Export Dropdown Panel */}
              {exportMenuOpen && (
                <div className="history-export-menu" role="menu">
                  {/* Import / Export Full Session Top Highlight */}
                  <div className="history-export-section-title">Session State</div>
                  <button
                    className="history-export-menu-item bg-[#8ab4f8]/10 hover:bg-[#8ab4f8]/20"
                    onClick={handleExportFullSessionJson}
                    role="menuitem"
                  >
                    <span className="material-symbols-outlined text-[#8ab4f8]">file_download</span>
                    <div className="flex flex-col text-left">
                      <span className="font-medium text-[12px] text-[#8ab4f8]">Export All Tabs & Notes (.json)</span>
                      <span className="text-[10px] text-[#9aa0a6]">Complete backup of tabs and annotations</span>
                    </div>
                  </button>

                  <button
                    className="history-export-menu-item"
                    onClick={handleTriggerImport}
                    role="menuitem"
                  >
                    <span className="material-symbols-outlined text-[#81c995]">file_upload</span>
                    <div className="flex flex-col text-left">
                      <span className="font-medium text-[12px]">Import History (.json)</span>
                      <span className="text-[10px] text-[#9aa0a6]">Restore tabs and annotations from backup</span>
                    </div>
                  </button>

                  <div className="history-export-divider" />

                  {/* Current Page Section */}
                  <div className="history-export-section-title">Current Page</div>
                  <button
                    className="history-export-menu-item"
                    onClick={() => currentPage && handleExportPDF(currentPage)}
                    disabled={!currentPage || exportingPdfId !== null}
                    role="menuitem"
                  >
                    <span className="material-symbols-outlined text-[#ea4335]">picture_as_pdf</span>
                    <div className="flex flex-col text-left">
                      <span className="font-medium text-[12px]">Export as Styled PDF</span>
                      <span className="text-[10px] text-[#9aa0a6]">Download formatted, printable PDF</span>
                    </div>
                  </button>

                  <button
                    className="history-export-menu-item"
                    onClick={handleExportCurrentPageHtml}
                    disabled={!currentPage}
                    role="menuitem"
                  >
                    <span className="material-symbols-outlined text-[#8ab4f8]">html</span>
                    <div className="flex flex-col text-left">
                      <span className="font-medium text-[12px]">Current Page HTML</span>
                      <span className="text-[10px] text-[#9aa0a6]">Download as standalone .html file</span>
                    </div>
                  </button>

                  <button
                    className="history-export-menu-item"
                    onClick={handleExportCurrentPageJson}
                    disabled={!currentPage}
                    role="menuitem"
                  >
                    <span className="material-symbols-outlined text-[#81c995]">data_object</span>
                    <div className="flex flex-col text-left">
                      <span className="font-medium text-[12px]">Current Page Data</span>
                      <span className="text-[10px] text-[#9aa0a6]">Download JSON with prompt & metadata</span>
                    </div>
                  </button>

                  <div className="history-export-divider" />

                  {/* Tab History Section */}
                  <div className="history-export-section-title">Current Tab History</div>
                  <button
                    className="history-export-menu-item"
                    onClick={handleExportTabHistoryJson}
                    disabled={history.length === 0}
                    role="menuitem"
                  >
                    <span className="material-symbols-outlined text-[#fdd663]">history_edu</span>
                    <div className="flex flex-col text-left">
                      <span className="font-medium text-[12px]">Tab History JSON</span>
                      <span className="text-[10px] text-[#9aa0a6]">All pages and HTML for this tab (.json)</span>
                    </div>
                  </button>

                  <button
                    className="history-export-menu-item"
                    onClick={handleExportTabHistoryTxt}
                    disabled={history.length === 0}
                    role="menuitem"
                  >
                    <span className="material-symbols-outlined text-[#c4c7cc]">description</span>
                    <div className="flex flex-col text-left">
                      <span className="font-medium text-[12px]">Tab History Log</span>
                      <span className="text-[10px] text-[#9aa0a6]">Formatted text overview (.txt)</span>
                    </div>
                  </button>

                  {/* All Tabs / Entire Session Section */}
                  {allTabs && allTabs.length > 1 && (
                    <>
                      <div className="history-export-divider" />
                      <div className="history-export-section-title">Entire Session ({allTabs.length} Tabs)</div>
                      <button
                        className="history-export-menu-item"
                        onClick={handleExportSessionJson}
                        role="menuitem"
                      >
                        <span className="material-symbols-outlined text-[#e8eaed]">folder_zip</span>
                        <div className="flex flex-col text-left">
                          <span className="font-medium text-[12px]">All Tabs Session (.json)</span>
                          <span className="text-[10px] text-[#9aa0a6]">Full multi-tab navigation dump</span>
                        </div>
                      </button>
                      <button
                        className="history-export-menu-item"
                        onClick={handleExportSessionTxt}
                        role="menuitem"
                      >
                        <span className="material-symbols-outlined text-[#9aa0a6]">summarize</span>
                        <div className="flex flex-col text-left">
                          <span className="font-medium text-[12px]">All Tabs Summary (.txt)</span>
                          <span className="text-[10px] text-[#9aa0a6]">Session-wide chronological log</span>
                        </div>
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Clear Button */}
            {activeTab === 'history' && history.length > 0 && onClearHistory && (
              <button
                id="clear-tab-history-btn"
                onClick={handleClear}
                className={`history-action-btn ${confirmClear ? 'history-clear-confirm' : ''}`}
                title={confirmClear ? 'Click again to confirm clear' : 'Clear tab history'}
                aria-label={confirmClear ? 'Confirm clear tab history' : 'Clear tab history'}
              >
                <span className="material-symbols-outlined">
                  {confirmClear ? 'warning' : 'delete_sweep'}
                </span>
                <span className="history-btn-label">
                  {confirmClear ? 'Confirm' : 'Clear'}
                </span>
              </button>
            )}

            {activeTab === 'reading-list' && readingList.length > 0 && (
              <button
                id="clear-reading-list-btn"
                onClick={handleClearReadingList}
                className={`history-action-btn ${confirmClearReadingList ? 'history-clear-confirm' : ''}`}
                title={confirmClearReadingList ? 'Click again to confirm clear' : 'Clear reading list'}
                aria-label={confirmClearReadingList ? 'Confirm clear reading list' : 'Clear reading list'}
              >
                <span className="material-symbols-outlined">
                  {confirmClearReadingList ? 'warning' : 'delete_sweep'}
                </span>
                <span className="history-btn-label">
                  {confirmClearReadingList ? 'Confirm' : 'Clear'}
                </span>
              </button>
            )}

            {/* Close Sidebar Button */}
            <button
              id="close-history-sidebar-btn"
              onClick={onClose}
              className="history-close-btn"
              title="Close history sidebar"
              aria-label="Close history sidebar"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
        </div>

        {/* Search / Filter bar */}
        {(activeTab === 'history' ? history.length > 1 : readingList.length > 1) && (
          <div className="history-search-wrapper">
            <span className="material-symbols-outlined history-search-icon" aria-hidden="true">
              search
            </span>
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder={activeTab === 'history' ? "Search tab history..." : "Search reading list..."}
              className="history-search-input"
              aria-label="Search items"
            />
            {filterQuery && (
              <button
                onClick={() => setFilterQuery('')}
                className="history-search-clear"
                title="Clear search"
                aria-label="Clear search"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            )}
          </div>
        )}

        {/* Service Worker & IndexedDB Offline Persistence Status Banner */}
        <div className={`mx-1 mt-1 p-2 rounded-lg border text-xs flex flex-col gap-1 transition-all ${
          !isOnline 
            ? 'bg-amber-950/40 border-amber-500/40 text-amber-200' 
            : 'bg-[#1e1f20] border-[#3c4043] text-[#c4c7cc]'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-medium">
              <span className={`w-2 h-2 rounded-full ${!isOnline ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
              <span>{!isOnline ? 'Offline Mode Active' : 'IndexedDB & SW Persistence'}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-black/40 border border-white/10 font-mono text-emerald-400">
                {swStatus.cachedPagesCount} cached
              </span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-black/40 border border-white/10 font-mono text-[#fdd663]">
                {readingList.length} pinned
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between pt-1 border-t border-white/5">
            <span className="text-[10px] text-[#80868b]">
              IndexedDB Store: <code>flashlite_offline_db</code>
            </span>
            <button
              type="button"
              onClick={handleSyncCache}
              disabled={isSyncingCache || history.length === 0}
              className="text-[10px] text-emerald-400 hover:text-emerald-300 disabled:opacity-40 flex items-center gap-1 font-medium cursor-pointer"
              title="Sync current tab history to Service Worker offline cache"
            >
              <span className={`material-symbols-outlined text-[12px] ${isSyncingCache ? 'animate-spin' : ''}`}>sync</span>
              <span>{isSyncingCache ? 'Syncing...' : 'Sync Cache'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area: Tab History View OR Reading List View */}
      <div className="history-content-scroll">
        {activeTab === 'history' ? (
          /* TAB HISTORY TIMELINE */
          history.length === 0 ? (
            <div className="history-empty-state">
              <div className="history-empty-icon-circle">
                <span className="material-symbols-outlined">auto_stories</span>
              </div>
              <p className="history-empty-title">No history yet</p>
              <p className="history-empty-desc">
                Pages generated in this tab will appear here. You can jump back to any previous state, pin items to your offline Reading List, or export styled PDFs.
              </p>
            </div>
          ) : filteredHistoryWithOriginalIndices.length === 0 ? (
            <div className="history-empty-state">
              <span className="material-symbols-outlined history-empty-search-icon">search_off</span>
              <p className="history-empty-title">No matching pages</p>
              <p className="history-empty-desc">Try searching for a different keyword or page title.</p>
            </div>
          ) : (
            <ol className="history-timeline-list" role="list">
              {filteredHistoryWithOriginalIndices.map(({ page, originalIndex }, listIdx) => {
                const isCurrent = originalIndex === currentIndex;
                const displayTitle = page.breadcrumb.page
                  ? `${page.breadcrumb.sitename} › ${page.breadcrumb.page}`
                  : page.breadcrumb.sitename || 'Untitled Page';
                const totalTokens = (page.tokenCount?.input || 0) + (page.tokenCount?.output || 0);
                const pinned = isPagePinned(page);
                const pinnedItem = getPinnedItem(page);

                return (
                  <li key={`history-${originalIndex}-${page.timestamp}`} className="history-timeline-item">
                    {/* Timeline connector visual line */}
                    <div className="history-timeline-marker-col" aria-hidden="true">
                      <div className={`history-timeline-dot ${isCurrent ? 'active-dot' : ''}`}>
                        {originalIndex + 1}
                      </div>
                      {listIdx < filteredHistoryWithOriginalIndices.length - 1 && (
                        <div className="history-timeline-line" />
                      )}
                    </div>

                    {/* Card Button */}
                    <div className={`history-card-container ${isCurrent ? 'active-history-card-container' : ''}`}>
                      <button
                        id={`history-entry-${originalIndex}`}
                        type="button"
                        onClick={() => onSelectPage(originalIndex)}
                        className={`history-card ${isCurrent ? 'active-history-card' : ''}`}
                        aria-current={isCurrent ? 'true' : undefined}
                        aria-label={`Jump to page ${originalIndex + 1}: ${displayTitle}`}
                      >
                        <div className="history-card-header">
                          <span className="history-card-title" title={displayTitle}>
                            {displayTitle}
                          </span>
                          {isCurrent && (
                            <span className="history-current-pill">
                              <span className="history-current-dot" />
                              Current
                            </span>
                          )}
                        </div>

                        {/* Prompt info */}
                        {page.prompt && (
                          <p className="history-card-prompt" title={page.prompt}>
                            {page.prompt}
                          </p>
                        )}

                        {/* Metadata Footer */}
                        <div className="history-card-footer">
                          {page.timestamp ? (
                            <span className="history-card-meta-item history-time">
                              <span className="material-symbols-outlined meta-icon">schedule</span>
                              {formatTime(page.timestamp)}
                            </span>
                          ) : null}

                          {totalTokens > 0 && (
                            <span className="history-card-meta-item history-tokens" title={`${page.tokenCount?.input || 0} in / ${page.tokenCount?.output || 0} out`}>
                              <span className="material-symbols-outlined meta-icon">token</span>
                              {totalTokens.toLocaleString()}
                            </span>
                          )}

                          {page.isGrounded && (
                            <span className="history-grounding-tag" title="Generated with Google Search grounding">
                              <span className="material-symbols-outlined meta-icon">travel_explore</span>
                              Grounded
                            </span>
                          )}

                          {pinned && (
                            <span className="history-grounding-tag text-[#fdd663] bg-amber-950/40 border-amber-500/30" title="Pinned to offline Reading List">
                              <span className="material-symbols-outlined meta-icon text-[#fdd663]">push_pin</span>
                              Pinned
                            </span>
                          )}

                          {page.annotations && page.annotations.length > 0 && (
                            <span className="history-grounding-tag text-amber-300 bg-amber-950/40 border-amber-500/40" title={`${page.annotations.length} private note(s) on this page`}>
                              <span className="material-symbols-outlined meta-icon text-amber-300">sticky_note_2</span>
                              {page.annotations.length} {page.annotations.length === 1 ? 'Note' : 'Notes'}
                            </span>
                          )}
                        </div>

                        {/* If this item is in the reading list, show its scroll position indicator */}
                        {pinnedItem && (
                          <div className="scroll-progress-section" onClick={(e) => e.stopPropagation()}>
                            <div className="scroll-progress-meta">
                              <span className="scroll-progress-label">
                                <span className="material-symbols-outlined text-[12px] text-[#fdd663]">auto_stories</span>
                                <span>Reading Progress</span>
                              </span>
                              <span className={`scroll-progress-pct ${
                                pinnedItem.scrollPercentage === 0 ? 'unread' : pinnedItem.scrollPercentage >= 95 ? 'completed' : 'in-progress'
                              }`}>
                                {pinnedItem.scrollPercentage === 0
                                  ? 'Unread'
                                  : pinnedItem.scrollPercentage >= 95
                                  ? '100% (Done)'
                                  : `${pinnedItem.scrollPercentage}%`}
                              </span>
                            </div>
                            <div className="scroll-progress-track">
                              <div
                                className={`scroll-progress-fill ${pinnedItem.scrollPercentage === 0 ? 'unread' : ''}`}
                                style={{ width: `${Math.max(4, pinnedItem.scrollPercentage)}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </button>

                      {/* Card Quick Actions: Pin, PDF, HTML */}
                      <div className="history-entry-quick-dl" style={{ opacity: 1, pointerEvents: 'auto', display: 'flex', gap: '3px', background: 'transparent', border: 'none', right: '6px', top: '6px', width: 'auto' }}>
                        {/* Pin / Unpin Button */}
                        <button
                          type="button"
                          onClick={(e) => handleTogglePin(page, e)}
                          className={`card-action-icon-btn ${pinned ? 'pinned' : ''}`}
                          title={pinned ? 'Unpin from Reading List' : 'Pin to offline Reading List (IndexedDB)'}
                          aria-label={pinned ? 'Unpin from Reading List' : 'Pin to Reading List'}
                        >
                          <span className="material-symbols-outlined text-[14px]">
                            {pinned ? 'bookmark_added' : 'bookmark_add'}
                          </span>
                        </button>

                        {/* Export PDF Button */}
                        <button
                          type="button"
                          onClick={(e) => handleExportPDF(page, displayTitle, e)}
                          className="card-action-icon-btn pdf-btn"
                          title="Export page as styled PDF"
                          aria-label="Export page as styled PDF"
                        >
                          <span className="material-symbols-outlined text-[14px]">picture_as_pdf</span>
                        </button>

                        {/* Export HTML Button */}
                        <button
                          type="button"
                          onClick={(e) => handleExportSinglePageHtml(page, originalIndex, e)}
                          className="card-action-icon-btn"
                          title="Download standalone HTML"
                          aria-label="Download standalone HTML"
                        >
                          <span className="material-symbols-outlined text-[14px]">download</span>
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          )
        ) : (
          /* READING LIST VIEW */
          readingList.length === 0 ? (
            <div className="history-empty-state">
              <div className="history-empty-icon-circle" style={{ background: '#2e2716', color: '#fdd663' }}>
                <span className="material-symbols-outlined">push_pin</span>
              </div>
              <p className="history-empty-title">Your Reading List is empty</p>
              <p className="history-empty-desc">
                Pin pages from your history by clicking the bookmark icon. Pinned articles are stored in IndexedDB and Service Worker cache for persistent offline reading.
              </p>
            </div>
          ) : filteredReadingList.length === 0 ? (
            <div className="history-empty-state">
              <span className="material-symbols-outlined history-empty-search-icon">search_off</span>
              <p className="history-empty-title">No matching reading list items</p>
              <p className="history-empty-desc">Try searching for a different keyword or title.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {filteredReadingList.map((item) => {
                const isCurrentViewing = currentPage && item.key === currentKey;
                const title = item.title || item.sitename || 'Untitled Article';
                const pct = item.scrollPercentage || 0;

                return (
                  <div
                    key={item.id}
                    className={`reading-list-card ${isCurrentViewing ? 'active-reading-item' : ''}`}
                  >
                    {/* Header */}
                    <div className="reading-list-card-header">
                      <div className="reading-list-title-group">
                        <div className="reading-list-site">{item.sitename}</div>
                        <h4 className="reading-list-title" title={title}>
                          {title}
                        </h4>
                      </div>

                      {/* Action buttons */}
                      <div className="card-quick-actions">
                        {/* Export PDF Button */}
                        <button
                          type="button"
                          onClick={(e) => handleExportPDF(item.page, title, e)}
                          className="card-action-icon-btn pdf-btn"
                          title="Export as styled PDF"
                          aria-label="Export as styled PDF"
                        >
                          <span className="material-symbols-outlined text-[14px]">picture_as_pdf</span>
                        </button>

                        {/* Export HTML */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            const filename = `${sanitizeFilename(item.sitename)}_${sanitizeFilename(title)}.html`;
                            downloadFile(item.page.html, filename, 'text/html;charset=utf-8');
                          }}
                          className="card-action-icon-btn"
                          title="Download standalone HTML"
                          aria-label="Download standalone HTML"
                        >
                          <span className="material-symbols-outlined text-[14px]">download</span>
                        </button>

                        {/* Remove / Unpin Button */}
                        <button
                          type="button"
                          onClick={(e) => handleRemoveFromReadingList(item.id, e)}
                          className="card-action-icon-btn"
                          title="Remove from Reading List"
                          aria-label="Remove from Reading List"
                        >
                          <span className="material-symbols-outlined text-[14px]">bookmark_remove</span>
                        </button>
                      </div>
                    </div>

                    {/* Prompt context */}
                    {item.prompt && (
                      <p className="history-card-prompt" title={item.prompt}>
                        {item.prompt}
                      </p>
                    )}

                    {/* Meta stats: Word count, read time, pinned timestamp */}
                    <div className="history-card-footer">
                      {item.estimatedReadMinutes ? (
                        <span className="history-card-meta-item text-[#c4c7cc]">
                          <span className="material-symbols-outlined meta-icon text-[#8ab4f8]">menu_book</span>
                          {item.estimatedReadMinutes} min read ({item.wordCount?.toLocaleString() || 0} words)
                        </span>
                      ) : null}

                      <span className="history-card-meta-item">
                        <span className="material-symbols-outlined meta-icon">calendar_today</span>
                        {formatDate(item.pinnedAt)}
                      </span>

                      <span className="history-grounding-tag text-emerald-400 bg-emerald-950/40 border-emerald-500/30">
                        <span className="material-symbols-outlined meta-icon text-emerald-400">offline_pin</span>
                        IndexedDB
                      </span>

                      {item.annotations && item.annotations.length > 0 && (
                        <span className="history-grounding-tag text-amber-300 bg-amber-950/40 border-amber-500/40" title={`${item.annotations.length} private note(s) attached`}>
                          <span className="material-symbols-outlined meta-icon text-amber-300">sticky_note_2</span>
                          {item.annotations.length} {item.annotations.length === 1 ? 'Note' : 'Notes'}
                        </span>
                      )}
                    </div>

                    {/* SCROLL-POSITION INDICATOR AT BOTTOM OF READING LIST CARD */}
                    <div className="scroll-progress-section">
                      <div className="scroll-progress-meta">
                        <span className="scroll-progress-label">
                          <span className="material-symbols-outlined text-[13px] text-[#fdd663]">
                            {pct === 0 ? 'radio_button_unchecked' : pct >= 95 ? 'check_circle' : 'timelapse'}
                          </span>
                          <span>
                            {pct === 0
                              ? 'Not started'
                              : pct >= 95
                              ? 'Finished reading'
                              : `Left off at ${pct}%`}
                          </span>
                        </span>
                        <span className={`scroll-progress-pct ${
                          pct === 0 ? 'unread' : pct >= 95 ? 'completed' : 'in-progress'
                        }`}>
                          {pct === 0 ? '0%' : `${pct}%`}
                        </span>
                      </div>
                      <div className="scroll-progress-track">
                        <div
                          className={`scroll-progress-fill ${pct === 0 ? 'unread' : ''}`}
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    </div>

                    {/* Resume / Open Button */}
                    <button
                      type="button"
                      onClick={() => onSelectReadingListItem?.(item)}
                      className="mt-1 w-full py-1.5 px-2.5 rounded-md bg-[#303136] hover:bg-[#3c4043] text-xs text-[#e8eaed] font-medium flex items-center justify-center gap-1.5 border border-[#484a50] transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[15px] text-[#8ab4f8]">
                        {pct > 0 && pct < 95 ? 'resume' : 'open_in_browser'}
                      </span>
                      <span>
                        {pct > 0 && pct < 95 ? `Resume at ${pct}%` : 'Read Article'}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          )
        )}
      </div>

      {/* Footer bar with quick summary & export shortcuts */}
      <div className="history-footer">
        <div className="flex items-center justify-between gap-2 w-full">
          <span className="history-footer-hint">
            {activeTab === 'history' ? (
              history.length > 0 ? (
                <><strong>{history.length}</strong> {history.length === 1 ? 'page' : 'pages'} in tab</>
              ) : (
                'History is tracked per tab'
              )
            ) : (
              readingList.length > 0 ? (
                <><strong>{readingList.length}</strong> offline articles in IndexedDB</>
              ) : (
                'Persistent across browser sessions'
              )
            )}
          </span>

          <div className="flex items-center gap-1">
            {currentPage && (
              <button
                type="button"
                onClick={() => handleExportPDF(currentPage)}
                disabled={exportingPdfId !== null}
                className="history-footer-quick-btn"
                title="Quick export current page as styled PDF"
              >
                <span className="material-symbols-outlined text-[13px] text-[#ea4335]">picture_as_pdf</span>
                <span>PDF</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleExportCurrentPageHtml}
              disabled={!currentPage}
              className="history-footer-quick-btn"
              title="Quick download current page HTML"
            >
              <span className="material-symbols-outlined text-[13px] text-[#8ab4f8]">html</span>
              <span>HTML</span>
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
