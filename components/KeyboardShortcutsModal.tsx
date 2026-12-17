import React, { useState, useMemo, useEffect } from 'react';

interface ShortcutItem {
  keys: string[];
  description: string;
  category: 'Tabs & Windows' | 'Navigation & Omnibar' | 'Browsing & Drawers';
}

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isMac, setIsMac] = useState(false);

  useEffect(() => {
    if (typeof navigator !== 'undefined') {
      const platform = (navigator.platform || '').toUpperCase();
      const userAgent = (navigator.userAgent || '').toUpperCase();
      setIsMac(platform.includes('MAC') || userAgent.includes('MAC'));
    }
  }, []);

  const modKey = isMac ? '⌘' : 'Ctrl';
  const altKey = isMac ? '⌥' : 'Alt';
  const shiftKey = isMac ? '⇧' : 'Shift';

  const shortcuts: ShortcutItem[] = useMemo(() => [
    {
      keys: [`${modKey}`, 'T'],
      description: 'Open a new browser tab',
      category: 'Tabs & Windows',
    },
    {
      keys: [`${modKey}`, 'W'],
      description: 'Close active tab',
      category: 'Tabs & Windows',
    },
    {
      keys: [`${modKey}`, shiftKey, 'T'],
      description: 'Reopen recently closed tab (Undo close)',
      category: 'Tabs & Windows',
    },
    {
      keys: ['Ctrl', 'Tab'],
      description: 'Cycle to next tab',
      category: 'Tabs & Windows',
    },
    {
      keys: ['Ctrl', shiftKey, 'Tab'],
      description: 'Cycle to previous tab',
      category: 'Tabs & Windows',
    },
    {
      keys: [`${modKey}`, '1 – 8'],
      description: 'Switch directly to tab 1 through 8',
      category: 'Tabs & Windows',
    },
    {
      keys: [`${modKey}`, '9'],
      description: 'Switch to the last tab',
      category: 'Tabs & Windows',
    },
    {
      keys: [`${modKey}`, 'L'],
      description: 'Focus address bar & select entire URL/prompt',
      category: 'Navigation & Omnibar',
    },
    {
      keys: [`${modKey}`, 'K'],
      description: 'Focus address bar (Command Palette style)',
      category: 'Navigation & Omnibar',
    },
    {
      keys: [altKey, 'D'],
      description: 'Focus address bar (Alternative)',
      category: 'Navigation & Omnibar',
    },
    {
      keys: [`${modKey}`, 'R'],
      description: 'Reload / regenerate current tab',
      category: 'Navigation & Omnibar',
    },
    {
      keys: ['F5'],
      description: 'Reload current tab',
      category: 'Navigation & Omnibar',
    },
    {
      keys: [altKey, '←'],
      description: 'Navigate back in tab history',
      category: 'Navigation & Omnibar',
    },
    {
      keys: [altKey, '→'],
      description: 'Navigate forward in tab history',
      category: 'Navigation & Omnibar',
    },
    {
      keys: [`${modKey}`, 'H'],
      description: 'Toggle tab browsing history drawer',
      category: 'Browsing & Drawers',
    },
    {
      keys: [`${modKey}`, '/'],
      description: 'Open / close this keyboard shortcuts cheat sheet',
      category: 'Browsing & Drawers',
    },
    {
      keys: ['Esc'],
      description: 'Close active modal, drawer, or unfocus address bar',
      category: 'Browsing & Drawers',
    },
  ], [modKey, altKey, shiftKey]);

  const filteredShortcuts = useMemo(() => {
    if (!searchTerm.trim()) return shortcuts;
    const term = searchTerm.toLowerCase();
    return shortcuts.filter(s =>
      s.description.toLowerCase().includes(term) ||
      s.category.toLowerCase().includes(term) ||
      s.keys.some(k => k.toLowerCase().includes(term))
    );
  }, [shortcuts, searchTerm]);

  const grouped = useMemo(() => {
    const categories: Array<ShortcutItem['category']> = [
      'Tabs & Windows',
      'Navigation & Omnibar',
      'Browsing & Drawers',
    ];
    return categories.map(cat => ({
      category: cat,
      items: filteredShortcuts.filter(s => s.category === cat),
    })).filter(g => g.items.length > 0);
  }, [filteredShortcuts]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-[#0e111a] border border-[#23273d] rounded-2xl shadow-2xl overflow-hidden text-zinc-200 flex flex-col max-h-[85vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#23273d] bg-[#121624]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <span className="material-symbols-outlined text-[20px]">keyboard</span>
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>Keyboard Navigation Shortcuts</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800/60">
                  Efficiency Mode
                </span>
              </h3>
              <p className="text-xs text-zinc-400">
                Global hotkeys for quick browsing, tab switching, and omnibar control
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/80 transition-colors"
            title="Close (Esc)"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-4 border-b border-[#1b1f33] bg-[#0c0e17]">
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 text-[18px]">
              search
            </span>
            <input
              type="text"
              placeholder="Search shortcuts (e.g., new tab, address bar, close)..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-[#141824] border border-[#282d45] text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
              autoFocus
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            )}
          </div>
        </div>

        {/* Shortcuts List */}
        <div className="overflow-y-auto p-6 space-y-6 flex-1">
          {grouped.length === 0 ? (
            <div className="text-center py-10 text-zinc-500 text-xs">
              No shortcuts found matching &ldquo;{searchTerm}&rdquo;
            </div>
          ) : (
            grouped.map(group => (
              <div key={group.category} className="space-y-2.5">
                <h4 className="text-[11px] font-mono font-bold uppercase tracking-wider text-blue-400/90 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  {group.category}
                </h4>
                <div className="grid grid-cols-1 gap-2">
                  {group.items.map(item => (
                    <div
                      key={item.description}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-[#121624]/60 border border-[#1e2338] hover:border-[#2f3757] hover:bg-[#14192b] transition-colors"
                    >
                      <span className="text-xs text-zinc-300 font-medium pr-4">
                        {item.description}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        {item.keys.map((k, i) => (
                          <React.Fragment key={i}>
                            <kbd className="min-w-[24px] px-2 py-1 text-[11px] font-mono font-semibold bg-[#1a2033] text-zinc-100 rounded-lg border border-[#2e3757] shadow-sm text-center flex items-center justify-center">
                              {k}
                            </kbd>
                            {i < item.keys.length - 1 && (
                              <span className="text-zinc-500 text-xs font-mono font-bold">+</span>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-[#1b1f33] bg-[#0c0e17] flex items-center justify-between text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px] text-blue-400">tips_and_updates</span>
            <span>Press <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-zinc-800 rounded border border-zinc-700 text-zinc-300">{modKey}+/</kbd> anywhere to toggle this guide</span>
          </div>
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-medium text-xs transition-colors"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
