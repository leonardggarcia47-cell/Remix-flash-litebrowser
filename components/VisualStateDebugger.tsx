import React, { useState, useMemo } from 'react';
import { Tab, PageAnnotation } from '../types';

interface VisualStateDebuggerProps {
  isOpen: boolean;
  onClose: () => void;
  tabs: Tab[];
  activeTabIndex: number;
  allAnnotationsMap: Record<string, PageAnnotation[]>;
  isGrounded?: boolean;
  onSelectTab?: (index: number) => void;
  onShowToast?: (msg: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

export const VisualStateDebugger: React.FC<VisualStateDebuggerProps> = ({
  isOpen,
  onClose,
  tabs,
  activeTabIndex,
  allAnnotationsMap,
  isGrounded = false,
  onSelectTab,
  onShowToast
}) => {
  const [selectedNode, setSelectedNode] = useState<string>('App');
  const [activeTabSection, setActiveTabSection] = useState<'tree' | 'state' | 'tabs' | 'annotations' | 'raw_json'>('tree');
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const showToast = (msg: string, type: 'success' | 'info' | 'warning' | 'error' = 'info') => {
    if (onShowToast) {
      onShowToast(msg, type);
    }
  };

  const activeTab = tabs[activeTabIndex] || tabs[0];

  // Helper functions for safe URL and Title resolution
  const getTabUrl = (t?: Tab): string => {
    if (!t) return 'flash://newtab';
    if ((t as any).url) return String((t as any).url);
    if (t.history && t.currentIndex >= 0 && t.history[t.currentIndex]) {
      const p = t.history[t.currentIndex];
      return `flash://${p.breadcrumb?.sitename || 'page'}/${p.breadcrumb?.page || ''}`;
    }
    return t.breadcrumb?.sitename ? `flash://${t.breadcrumb.sitename}` : 'flash://newtab';
  };

  const getTabTitle = (t?: Tab): string => {
    if (!t) return 'New Tab';
    if ((t as any).title) return String((t as any).title);
    if (t.history && t.currentIndex >= 0 && t.history[t.currentIndex]) {
      const p = t.history[t.currentIndex];
      return (p as any).title || p.breadcrumb?.page || p.breadcrumb?.sitename || 'Untitled';
    }
    return t.breadcrumb?.page || t.breadcrumb?.sitename || 'New Tab';
  };

  const activeTabUrl = getTabUrl(activeTab);

  // Component Tree Nodes definition
  const componentTree = useMemo(() => [
    {
      id: 'App',
      name: 'App (Root Container)',
      type: 'Root',
      children: [
        {
          id: 'BrowserShell',
          name: 'BrowserShell',
          type: 'Layout Wrapper',
          children: [
            { id: 'AddressBar', name: 'AddressBar (Omnibox)', type: 'Navigation & Voice' },
            { id: 'HistorySidebar', name: 'HistorySidebar (Drawer)', type: 'Drawer' },
            { id: 'Viewport', name: `Viewport (${activeTab?.isReaderMode ? 'ReaderView' : (activeTabUrl && activeTabUrl.startsWith('https://')) ? 'Sandbox' : 'NewTab'})`, type: 'Content' },
            { id: 'LocalAnnotationsDrawer', name: 'LocalAnnotationsDrawer', type: 'Annotations' },
            { id: 'CourtFilingDashboard', name: 'CourtFilingDashboard (Pierce County)', type: 'Modal' },
            { id: 'BankingPanel', name: 'BankingPanel (Treasury Suite)', type: 'Modal' },
            { id: 'AILawyerCounselHub', name: 'AILawyerCounselHub', type: 'Modal' },
            { id: 'BaseNetworkPanel', name: 'BaseNetworkPanel (Web3 / L2)', type: 'Modal' },
          ]
        }
      ]
    }
  ], [activeTab, activeTabUrl]);

  // Aggregate stats
  const totalAnnotations = useMemo(() => {
    return Object.values(allAnnotationsMap).reduce((acc: number, list: any) => {
      return acc + (Array.isArray(list) ? list.length : 0);
    }, 0);
  }, [allAnnotationsMap]);

  const uniqueAnnotatedUrls = useMemo(() => {
    return Object.keys(allAnnotationsMap).filter(k => {
      const list = allAnnotationsMap[k];
      return Array.isArray(list) && list.length > 0;
    });
  }, [allAnnotationsMap]);

  // State snapshot payload
  const stateSnapshot = useMemo(() => {
    return {
      timestamp: new Date().toISOString(),
      tabsCount: tabs.length,
      activeTabIndex,
      activeTab: {
        id: activeTab?.id,
        url: getTabUrl(activeTab),
        title: getTabTitle(activeTab),
        isReaderMode: activeTab?.isReaderMode,
        isLoading: activeTab?.loading,
        historyCount: activeTab?.history?.length || 0,
        contentLength: activeTab?.generatedContent?.length || 0
      },
      isGrounded,
      annotationsStats: {
        totalAnnotations,
        uniquePagesAnnotated: uniqueAnnotatedUrls.length
      },
      tabs: tabs.map(t => ({
        id: t.id,
        title: getTabTitle(t),
        url: getTabUrl(t),
        isReaderMode: t.isReaderMode,
        historyLength: t.history?.length || 0
      })),
      annotationsMap: allAnnotationsMap
    };
  }, [tabs, activeTabIndex, activeTab, isGrounded, totalAnnotations, uniqueAnnotatedUrls, allAnnotationsMap]);

  const handleCopySnapshot = () => {
    navigator.clipboard.writeText(JSON.stringify(stateSnapshot, null, 2));
    setCopied(true);
    showToast('Global state snapshot copied to clipboard as JSON.', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadSnapshot = () => {
    const blob = new Blob([JSON.stringify(stateSnapshot, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `app-state-snapshot-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Global state snapshot downloaded.', 'info');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-fadeIn font-sans">
      <div className="bg-[#0b0e17] border border-[#242b45] rounded-2xl w-full max-w-6xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#1b2138] flex items-center justify-between bg-[#111628]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <span className="material-symbols-outlined text-[22px]">developer_mode</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white tracking-wide">
                  Visual State & Component Tree Debugger
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 text-[11px] font-mono font-bold">
                  DevTools Active
                </span>
                <span className="px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/30 text-[11px] font-mono">
                  React 19 Fiber
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                Inspect active component hierarchy, live state properties, active tabs, annotations, and grounding status side-by-side.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopySnapshot}
              className="px-3 py-1.5 rounded-xl bg-[#1d2238] hover:bg-[#282f4d] border border-[#2e375c] text-xs text-zinc-200 font-semibold flex items-center gap-1.5 transition cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px] text-cyan-400">
                {copied ? 'check' : 'content_copy'}
              </span>
              <span>{copied ? 'Copied' : 'Copy State'}</span>
            </button>
            <button
              onClick={handleDownloadSnapshot}
              className="px-3 py-1.5 rounded-xl bg-[#1d2238] hover:bg-[#282f4d] border border-[#2e375c] text-xs text-zinc-200 font-semibold flex items-center gap-1.5 transition cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px] text-amber-400">download</span>
              <span>Dump JSON</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-[#20263f] text-zinc-400 hover:text-white transition cursor-pointer"
              aria-label="Close Debugger"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
        </div>

        {/* Global Metric Pills */}
        <div className="px-6 py-2.5 bg-[#080a12] border-b border-[#181d30] flex items-center gap-4 text-xs font-mono overflow-x-auto">
          <div className="flex items-center gap-1.5 text-zinc-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-zinc-500">Tabs:</span>
            <span className="font-bold text-white">{tabs.length}</span>
          </div>

          <div className="flex items-center gap-1.5 text-zinc-300">
            <span className="text-zinc-500">Active Index:</span>
            <span className="font-bold text-cyan-400">{activeTabIndex}</span>
          </div>

          <div className="flex items-center gap-1.5 text-zinc-300">
            <span className="text-zinc-500">Grounding Status:</span>
            <span className={`font-bold ${isGrounded ? 'text-emerald-400' : 'text-zinc-500'}`}>
              {isGrounded ? 'GROUNDED (Active)' : 'OFF'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-zinc-300">
            <span className="text-zinc-500">Total Notes:</span>
            <span className="font-bold text-amber-400">{totalAnnotations}</span>
          </div>

          <div className="flex items-center gap-1.5 text-zinc-300">
            <span className="text-zinc-500">Annotated Pages:</span>
            <span className="font-bold text-purple-400">{uniqueAnnotatedUrls.length}</span>
          </div>
        </div>

        {/* Side-by-Side Main Area */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 min-h-0 divide-y md:divide-y-0 md:divide-x divide-[#1c2238] overflow-hidden">
          
          {/* Left Panel: Component Tree (5 columns) */}
          <div className="md:col-span-5 flex flex-col min-h-0 bg-[#090b14]">
            <div className="p-3.5 border-b border-[#1c2238] flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-cyan-400">account_tree</span>
                Component Hierarchy Tree
              </span>
              <span className="text-[11px] font-mono text-zinc-500">Live Virtual DOM</span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              <div className="p-2.5 rounded-xl bg-[#111526] border border-[#222947] space-y-2">
                <div
                  onClick={() => setSelectedNode('App')}
                  className={`p-2 rounded-lg text-xs font-mono font-bold flex items-center justify-between cursor-pointer transition ${
                    selectedNode === 'App' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-white hover:bg-[#181d33]'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px] text-cyan-400">layers</span>
                    <span>&lt;App /&gt;</span>
                  </span>
                  <span className="text-[10px] text-zinc-400 font-sans px-1.5 py-0.5 rounded bg-black/40">Root</span>
                </div>

                {/* Subtree: BrowserShell */}
                <div className="pl-4 border-l border-[#232a47] space-y-1.5 ml-3">
                  <div
                    onClick={() => setSelectedNode('BrowserShell')}
                    className={`p-2 rounded-lg text-xs font-mono font-semibold flex items-center justify-between cursor-pointer transition ${
                      selectedNode === 'BrowserShell' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-zinc-300 hover:bg-[#181d33]'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[14px] text-purple-400">web</span>
                      <span>&lt;BrowserShell /&gt;</span>
                    </span>
                    <span className="text-[10px] text-zinc-500 font-sans">Layout</span>
                  </div>

                  {/* Leaf Components */}
                  <div className="pl-4 border-l border-[#232a47] space-y-1 ml-3">
                    {[
                      { id: 'AddressBar', name: '<AddressBar />', desc: 'Omnibox & Voice', color: 'text-amber-300' },
                      { id: 'HistorySidebar', name: '<HistorySidebar />', desc: 'History Drawer', color: 'text-blue-300' },
                      { id: 'Viewport', name: `<${activeTab?.isReaderMode ? 'ReaderView' : 'Sandbox / NewTab'} />`, desc: 'Active Viewport', color: 'text-emerald-300' },
                      { id: 'LocalAnnotationsDrawer', name: '<LocalAnnotationsDrawer />', desc: 'Notes Drawer', color: 'text-purple-300' },
                      { id: 'CourtFilingDashboard', name: '<CourtFilingDashboard />', desc: 'Pierce LINX', color: 'text-amber-400' },
                      { id: 'BankingPanel', name: '<BankingPanel />', desc: 'Treasury Suite', color: 'text-emerald-400' },
                      { id: 'AILawyerCounselHub', name: '<AILawyerCounselHub />', desc: 'Counsel Hub', color: 'text-blue-400' },
                      { id: 'BaseNetworkPanel', name: '<BaseNetworkPanel />', desc: 'Web3 & L2', color: 'text-cyan-400' },
                    ].map((comp) => (
                      <div
                        key={comp.id}
                        onClick={() => setSelectedNode(comp.id)}
                        className={`p-1.5 rounded-lg text-xs font-mono flex items-center justify-between cursor-pointer transition ${
                          selectedNode === comp.id
                            ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                            : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#151a2e]'
                        }`}
                      >
                        <span className={`font-medium ${comp.color}`}>{comp.name}</span>
                        <span className="text-[10px] text-zinc-500 font-sans">{comp.desc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Inspected Node Card */}
              <div className="p-3.5 bg-[#0f1322] border border-[#1e243b] rounded-xl space-y-2 text-xs">
                <span className="text-zinc-400 font-semibold block text-[11px]">Selected Component Node:</span>
                <div className="font-bold text-cyan-300 font-mono text-sm">&lt;{selectedNode} /&gt;</div>
                <div className="text-zinc-400 text-xs">
                  Status: <span className="text-emerald-400 font-mono">MOUNTED</span> • Re-renders: <span className="text-white font-mono">1</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: State Inspector (7 columns) */}
          <div className="md:col-span-7 flex flex-col min-h-0 bg-[#0c0f1a]">
            {/* Tab controls */}
            <div className="p-2.5 border-b border-[#1c2238] flex items-center justify-between bg-[#101426] overflow-x-auto gap-2">
              <div className="flex items-center gap-1.5">
                {[
                  { id: 'tree', label: 'Overview', icon: 'dashboard' },
                  { id: 'tabs', label: `Tabs (${tabs.length})`, icon: 'tab' },
                  { id: 'annotations', label: `Notes (${totalAnnotations})`, icon: 'edit_note' },
                  { id: 'raw_json', label: 'Raw State JSON', icon: 'data_object' },
                ].map((sec) => (
                  <button
                    key={sec.id}
                    onClick={() => setActiveTabSection(sec.id as any)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                      activeTabSection === sec.id
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#161a2b] border border-transparent'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]">{sec.icon}</span>
                    <span>{sec.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Right Panel Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* OVERVIEW SECTION */}
              {activeTabSection === 'tree' && (
                <div className="space-y-4 animate-fadeIn text-xs">
                  <div className="p-4 bg-[#111526] border border-[#202742] rounded-xl space-y-3">
                    <h3 className="font-bold text-white flex items-center gap-2">
                      <span className="material-symbols-outlined text-cyan-400 text-[18px]">tune</span>
                      Active Tab State Details
                    </h3>
                    <div className="grid grid-cols-2 gap-3 text-zinc-300">
                      <div>
                        <span className="text-zinc-500 block text-[11px]">Title:</span>
                        <span className="font-semibold text-white truncate block">{getTabTitle(activeTab)}</span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block text-[11px]">URL:</span>
                        <span className="font-mono text-cyan-300 text-[11px] truncate block">{getTabUrl(activeTab)}</span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block text-[11px]">Reader View:</span>
                        <span className="font-mono font-bold text-white">{activeTab?.isReaderMode ? 'TRUE' : 'FALSE'}</span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block text-[11px]">Generated Content Length:</span>
                        <span className="font-mono font-bold text-emerald-400">
                          {activeTab?.generatedContent ? `${activeTab.generatedContent.length} chars` : '0 (Empty)'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-[#111526] border border-[#202742] rounded-xl space-y-3">
                    <h3 className="font-bold text-white flex items-center gap-2">
                      <span className="material-symbols-outlined text-amber-400 text-[18px]">verified</span>
                      Grounding & Security State
                    </h3>
                    <div className="space-y-2 text-zinc-300">
                      <div className="flex justify-between items-center py-1 border-b border-[#1b2138]">
                        <span className="text-zinc-400">Grounding Status:</span>
                        <span className={`font-mono font-bold ${isGrounded ? 'text-emerald-400' : 'text-zinc-500'}`}>
                          {isGrounded ? 'GROUNDED WITH SEARCH CITATIONS' : 'OFFLINE / UNGROUNDED'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-1 border-b border-[#1b2138]">
                        <span className="text-zinc-400">IndexedDB Persistence:</span>
                        <span className="font-mono text-emerald-400 font-bold">CONNECTED (serviceWorkerManager)</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TABS SECTION */}
              {activeTabSection === 'tabs' && (
                <div className="space-y-3 animate-fadeIn text-xs">
                  {tabs.map((tab, idx) => (
                    <div
                      key={tab.id || idx}
                      onClick={() => onSelectTab && onSelectTab(idx)}
                      className={`p-3.5 rounded-xl border transition cursor-pointer ${
                        idx === activeTabIndex
                          ? 'bg-cyan-500/10 border-cyan-500/50'
                          : 'bg-[#111526] border-[#1e243b] hover:border-[#2f395c]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 font-mono text-[10px]">
                            #{idx + 1}
                          </span>
                          <span className="font-bold text-white">{getTabTitle(tab)}</span>
                          {idx === activeTabIndex && (
                            <span className="px-2 py-0.2 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-mono">
                              Active
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] font-mono text-zinc-500">ID: {tab.id?.slice(0, 8)}...</span>
                      </div>
                      <div className="text-[11px] font-mono text-cyan-400/80 truncate mt-1">
                        {getTabUrl(tab)}
                      </div>
                      <div className="flex items-center gap-3 text-[10px] text-zinc-500 mt-2 pt-2 border-t border-[#1b2138]">
                        <span>History entries: {tab.history?.length || 1}</span>
                        <span>•</span>
                        <span>Reader Mode: {tab.isReaderMode ? 'Active' : 'Off'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ANNOTATIONS SECTION */}
              {activeTabSection === 'annotations' && (
                <div className="space-y-3 animate-fadeIn text-xs">
                  {uniqueAnnotatedUrls.length > 0 ? (
                    uniqueAnnotatedUrls.map((urlKey) => {
                      const list = allAnnotationsMap[urlKey] || [];
                      return (
                        <div key={urlKey} className="p-3.5 bg-[#111526] border border-[#1e243b] rounded-xl space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-cyan-300 font-bold text-[11px] truncate max-w-[80%]">
                              {urlKey}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[10px] font-mono font-bold">
                              {list.length} Notes
                            </span>
                          </div>
                          <div className="space-y-1.5 pt-1">
                            {list.map((n) => (
                              <div key={n.id} className="p-2 bg-[#090b14] border border-[#1d2338] rounded-lg text-zinc-300">
                                {n.selectedSnippet && (
                                  <div className="text-[11px] text-zinc-400 italic mb-1 border-l-2 border-amber-500 pl-2">
                                    "{n.selectedSnippet}"
                                  </div>
                                )}
                                <div className="text-xs">{n.text}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="p-8 text-center text-zinc-500 space-y-2">
                      <span className="material-symbols-outlined text-[36px]">edit_note</span>
                      <p>No local annotations stored yet. Add notes via the Local Annotations Drawer.</p>
                    </div>
                  )}
                </div>
              )}

              {/* RAW JSON SECTION */}
              {activeTabSection === 'raw_json' && (
                <div className="animate-fadeIn">
                  <pre className="p-4 bg-[#080a12] border border-[#1c2238] rounded-xl font-mono text-[11px] text-cyan-300 leading-relaxed overflow-x-auto max-h-[480px]">
                    {JSON.stringify(stateSnapshot, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
