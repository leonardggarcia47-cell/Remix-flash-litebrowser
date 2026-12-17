import React, { useState, useEffect, useRef, useMemo } from 'react';
import { PageAnnotation, Breadcrumb } from '../types';

interface LocalAnnotationsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  breadcrumb?: Breadcrumb;
  pageTitle?: string;
  pagePrompt?: string;
  annotations: PageAnnotation[];
  onAddAnnotation: (annotation: Omit<PageAnnotation, 'id' | 'createdAt'>) => void;
  onUpdateAnnotation: (annotationId: string, updates: Partial<PageAnnotation>) => void;
  onDeleteAnnotation: (annotationId: string) => void;
  initialSnippet?: string;
  selectedSnippet?: string;
  onClearInitialSnippet?: () => void;
  onClearSelectedSnippet?: () => void;
}

const COLOR_OPTIONS: { id: PageAnnotation['color']; name: string; bg: string; border: string; text: string; dot: string }[] = [
  { id: 'amber', name: 'Amber', bg: 'bg-amber-950/40', border: 'border-amber-500/40', text: 'text-amber-300', dot: 'bg-amber-400' },
  { id: 'cyan', name: 'Cyan', bg: 'bg-cyan-950/40', border: 'border-cyan-500/40', text: 'text-cyan-300', dot: 'bg-cyan-400' },
  { id: 'emerald', name: 'Emerald', bg: 'bg-emerald-950/40', border: 'border-emerald-500/40', text: 'text-emerald-300', dot: 'bg-emerald-400' },
  { id: 'purple', name: 'Purple', bg: 'bg-purple-950/40', border: 'border-purple-500/40', text: 'text-purple-300', dot: 'bg-purple-400' },
  { id: 'rose', name: 'Rose', bg: 'bg-rose-950/40', border: 'border-rose-500/40', text: 'text-rose-300', dot: 'bg-rose-400' },
  { id: 'slate', name: 'Neutral', bg: 'bg-slate-800/60', border: 'border-slate-600/40', text: 'text-slate-300', dot: 'bg-slate-400' },
];

const PRESET_TAGS = ['#summary', '#legal', '#todo', '#research', '#quote', '#action-item', '#idea'];

export const LocalAnnotationsDrawer: React.FC<LocalAnnotationsDrawerProps> = ({
  isOpen,
  onClose,
  breadcrumb,
  pageTitle,
  pagePrompt,
  annotations,
  onAddAnnotation,
  onUpdateAnnotation,
  onDeleteAnnotation,
  initialSnippet,
  selectedSnippet,
  onClearInitialSnippet,
  onClearSelectedSnippet,
}) => {
  const activeSnippet = selectedSnippet || initialSnippet || '';
  const [noteText, setNoteText] = useState('');
  const [snippetText, setSnippetText] = useState(activeSnippet);
  const [selectedColor, setSelectedColor] = useState<PageAnnotation['color']>('cyan');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [customTagInput, setCustomTagInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  // Sync initialSnippet / selectedSnippet prop
  useEffect(() => {
    if (activeSnippet) {
      setSnippetText(activeSnippet);
      if (textareaRef.current) {
        textareaRef.current.focus();
      }
    }
  }, [activeSnippet]);

  // Focus textarea when drawer opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 150);
    }
  }, [isOpen]);

  // Escape key closes drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleToggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleAddCustomTag = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ('key' in e && e.key !== 'Enter') return;
    e.preventDefault();
    const clean = customTagInput.trim().replace(/^#+/, '');
    if (clean) {
      const formatted = `#${clean.toLowerCase()}`;
      if (!selectedTags.includes(formatted)) {
        setSelectedTags((prev) => [...prev, formatted]);
      }
      setCustomTagInput('');
    }
  };

  const handlePasteSelection = async () => {
    try {
      if (typeof window !== 'undefined') {
        const sel = window.getSelection()?.toString().trim();
        if (sel) {
          setSnippetText(sel);
          return;
        }
        if (navigator.clipboard) {
          const text = await navigator.clipboard.readText();
          if (text) setSnippetText(text.trim());
        }
      }
    } catch {
      // Ignore clipboard permission issues
    }
  };

  const handleSubmitNote = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = noteText.trim();
    const trimmedSnippet = snippetText.trim();
    if (!trimmed && !trimmedSnippet) return;

    onAddAnnotation({
      text: trimmed || 'Pinned snippet',
      selectedSnippet: trimmedSnippet || undefined,
      color: selectedColor || 'cyan',
      tags: selectedTags.length > 0 ? selectedTags : undefined,
      pinned: false,
    });

    // Reset inputs
    setNoteText('');
    setSnippetText('');
    setSelectedTags([]);
    onClearInitialSnippet?.();
    onClearSelectedSnippet?.();
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const handleKeyDownTextarea = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSubmitNote();
    }
  };

  const handleStartEdit = (ann: PageAnnotation) => {
    setEditingId(ann.id);
    setEditText(ann.text);
  };

  const handleSaveEdit = (id: string) => {
    if (editText.trim()) {
      onUpdateAnnotation(id, {
        text: editText.trim(),
        updatedAt: Date.now(),
      });
    }
    setEditingId(null);
  };

  const handleCopyNote = (ann: PageAnnotation) => {
    const full = `${ann.selectedSnippet ? `> "${ann.selectedSnippet}"\n\n` : ''}${ann.text}${
      ann.tags && ann.tags.length > 0 ? `\n\nTags: ${ann.tags.join(' ')}` : ''
    }`;
    navigator.clipboard.writeText(full);
    setCopiedId(ann.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportMarkdown = () => {
    const sitename = breadcrumb?.sitename || 'Flash-Lite';
    const titleText = pageTitle || breadcrumb?.page || 'Page';
    const dateStr = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    let md = `# Local Annotations: ${sitename} › ${titleText}\n\n`;
    md += `**Exported:** ${dateStr}\n`;
    if (pagePrompt) md += `**Prompt:** ${pagePrompt}\n`;
    md += `**Total Notes:** ${annotations.length}\n\n---\n\n`;

    annotations.forEach((ann, idx) => {
      const time = new Date(ann.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      md += `### Note ${idx + 1} (${time})${ann.pinned ? ' 📌 Pinned' : ''}\n\n`;
      if (ann.selectedSnippet) {
        md += `> "${ann.selectedSnippet}"\n\n`;
      }
      md += `${ann.text}\n\n`;
      if (ann.tags && ann.tags.length > 0) {
        md += `*Tags:* ${ann.tags.join(' ')}\n\n`;
      }
      md += `---\n\n`;
    });

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `annotations_${sitename}_${pageTitle}_${Date.now()}.md`.toLowerCase().replace(/[^a-z0-9_.-]/g, '_');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportNotice('Exported notes to Markdown file!');
    setTimeout(() => setExportNotice(null), 3000);
  };

  const handleCopyAllToClipboard = () => {
    let summary = `Annotations for ${breadcrumb.sitename || 'Site'} › ${breadcrumb.page || 'Page'}:\n\n`;
    annotations.forEach((ann, i) => {
      summary += `${i + 1}. ${ann.selectedSnippet ? `["${ann.selectedSnippet}"] ` : ''}${ann.text}\n`;
    });
    navigator.clipboard.writeText(summary);
    setExportNotice('Copied all notes to clipboard!');
    setTimeout(() => setExportNotice(null), 2500);
  };

  // Filtered & Sorted Annotations
  const filteredAnnotations = useMemo(() => {
    let list = [...annotations];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (a) =>
          a.text.toLowerCase().includes(q) ||
          (a.selectedSnippet && a.selectedSnippet.toLowerCase().includes(q)) ||
          (a.tags && a.tags.some((t) => t.toLowerCase().includes(q)))
      );
    }
    // Sort pinned to top, then newest first
    return list.sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
  }, [annotations, searchQuery]);

  if (!isOpen) return null;

  const currentSitename = breadcrumb.sitename || 'Generated Page';
  const currentPage = breadcrumb.page || 'Home';

  return (
    <div
      id="local-annotations-drawer-root"
      className="fixed inset-0 z-[9999] flex justify-end bg-black/60 backdrop-blur-xs transition-opacity duration-200"
      onClick={onClose}
    >
      <div
        ref={drawerRef}
        className="relative w-full max-w-lg h-full bg-[#1e2023] border-l border-[#3c4043] shadow-2xl flex flex-col overflow-hidden animate-slide-in-right text-[#e8eaed]"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Local Annotations and Private Notes"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#303338] bg-[#181a1d]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shadow-sm">
              <span className="material-symbols-outlined text-[20px]">sticky_note_2</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-white tracking-wide">Local Annotations</h2>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-cyan-950/80 text-cyan-300 border border-cyan-500/30">
                  {annotations.length} {annotations.length === 1 ? 'note' : 'notes'}
                </span>
              </div>
              <p className="text-[12px] text-[#9aa0a6] truncate max-w-xs">
                {currentSitename} <span className="text-[#5f6368]">›</span> {currentPage}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {annotations.length > 0 && (
              <>
                <button
                  onClick={handleExportMarkdown}
                  className="p-1.5 rounded-md hover:bg-[#303338] text-[#9aa0a6] hover:text-cyan-300 transition-colors"
                  title="Download notes as Markdown file"
                  aria-label="Export Markdown"
                >
                  <span className="material-symbols-outlined text-[19px]">download</span>
                </button>
                <button
                  onClick={handleCopyAllToClipboard}
                  className="p-1.5 rounded-md hover:bg-[#303338] text-[#9aa0a6] hover:text-cyan-300 transition-colors"
                  title="Copy all notes to clipboard"
                  aria-label="Copy all notes"
                >
                  <span className="material-symbols-outlined text-[19px]">content_copy</span>
                </button>
              </>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-md hover:bg-[#303338] text-[#9aa0a6] hover:text-white transition-colors"
              title="Close annotations (Esc)"
              aria-label="Close drawer"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
        </div>

        {/* Export / Action Notification Banner */}
        {exportNotice && (
          <div className="px-4 py-2 bg-cyan-950/90 border-b border-cyan-500/40 text-cyan-300 text-[12px] flex items-center justify-between animate-fade-in">
            <span className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px]">check_circle</span>
              {exportNotice}
            </span>
          </div>
        )}

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Quick Create Note Card */}
          <form
            onSubmit={handleSubmitNote}
            className="p-3.5 rounded-xl bg-[#24272c] border border-[#383c42] shadow-sm space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-cyan-400 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">edit_note</span>
                New Private Snippet / Note
              </span>
              <button
                type="button"
                onClick={handlePasteSelection}
                className="text-[11px] text-[#9aa0a6] hover:text-cyan-300 hover:underline flex items-center gap-1 cursor-pointer"
                title="Paste text selected in browser page"
              >
                <span className="material-symbols-outlined text-[14px]">format_quote</span>
                Capture Page Snippet
              </button>
            </div>

            {/* Snippet / Quote Attachment Field */}
            {snippetText ? (
              <div className="relative p-2.5 rounded-lg bg-[#181a1d] border border-cyan-500/30 text-[12px] text-cyan-200/90 flex gap-2 items-start group">
                <span className="material-symbols-outlined text-cyan-400 text-[16px] shrink-0 mt-0.5">
                  format_quote
                </span>
                <p className="flex-1 italic line-clamp-3 text-[#d1d5db]">
                  "{snippetText}"
                </p>
                <button
                  type="button"
                  onClick={() => setSnippetText('')}
                  className="text-[#9aa0a6] hover:text-rose-400 p-0.5 rounded transition-colors"
                  title="Remove quote snippet"
                >
                  <span className="material-symbols-outlined text-[16px]">cancel</span>
                </button>
              </div>
            ) : null}

            {/* Note Textarea */}
            <div className="relative">
              <textarea
                ref={textareaRef}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                onKeyDown={handleKeyDownTextarea}
                placeholder="Write your private note or observation here... (Ctrl+Enter to save)"
                rows={3}
                className="w-full px-3 py-2 bg-[#181a1d] border border-[#3c4043] focus:border-cyan-500/70 rounded-lg text-[13px] text-[#e8eaed] placeholder-[#70757a] resize-none focus:outline-none transition-colors"
              />
            </div>

            {/* Color Category Selector */}
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-[#9aa0a6] mr-1">Color:</span>
                {COLOR_OPTIONS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedColor(c.id)}
                    className={`w-5 h-5 rounded-full ${c.dot} transition-transform ${
                      selectedColor === c.id
                        ? 'ring-2 ring-white ring-offset-2 ring-offset-[#24272c] scale-110'
                        : 'opacity-60 hover:opacity-100'
                    }`}
                    title={c.name}
                    aria-label={`Select color ${c.name}`}
                  />
                ))}
              </div>

              <button
                type="submit"
                disabled={!noteText.trim() && !snippetText.trim()}
                className="px-3.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-[12px] font-medium transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <span className="material-symbols-outlined text-[16px]">bookmark_add</span>
                Save Note
              </button>
            </div>

            {/* Preset Tags Selector */}
            <div className="pt-2 border-t border-[#303338] flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-[#9aa0a6] mr-0.5">Tags:</span>
              {PRESET_TAGS.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleToggleTag(tag)}
                    className={`px-2 py-0.5 rounded text-[11px] font-medium transition-all ${
                      active
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                        : 'bg-[#181a1d] text-[#9aa0a6] hover:text-white border border-[#303338]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}

              {/* Custom tag input */}
              <div className="flex items-center gap-1 ml-auto">
                <input
                  type="text"
                  value={customTagInput}
                  onChange={(e) => setCustomTagInput(e.target.value)}
                  onKeyDown={handleAddCustomTag}
                  placeholder="+ tag"
                  className="w-16 px-1.5 py-0.5 bg-[#181a1d] border border-[#303338] rounded text-[11px] text-[#e8eaed] placeholder-[#70757a] focus:w-24 focus:outline-none focus:border-cyan-500/50 transition-all"
                />
              </div>
            </div>
          </form>

          {/* Search & Filter Header */}
          {annotations.length > 0 && (
            <div className="flex items-center gap-2 pt-1">
              <div className="relative flex-1">
                <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-[#70757a] text-[16px]">
                  search
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search saved notes & snippets..."
                  className="w-full pl-8 pr-3 py-1.5 bg-[#181a1d] border border-[#303338] rounded-lg text-[12px] text-[#e8eaed] placeholder-[#70757a] focus:outline-none focus:border-cyan-500/50"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[#70757a] hover:text-white"
                  >
                    <span className="material-symbols-outlined text-[14px]">clear</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Saved Annotations List */}
          <div className="space-y-3 pt-1">
            {annotations.length === 0 ? (
              <div className="text-center py-10 px-4 rounded-xl border border-dashed border-[#383c42] bg-[#181a1d]/50">
                <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-[#24272c] flex items-center justify-center text-[#9aa0a6]">
                  <span className="material-symbols-outlined text-[24px]">note_add</span>
                </div>
                <h3 className="text-sm font-medium text-white mb-1">No Local Annotations Yet</h3>
                <p className="text-[12px] text-[#9aa0a6] max-w-xs mx-auto leading-relaxed">
                  Save private notes, summaries, or quotes onto this page. They are stored locally in your history object and persisted across browser sessions via IndexedDB.
                </p>
              </div>
            ) : filteredAnnotations.length === 0 ? (
              <div className="text-center py-6 text-[12px] text-[#9aa0a6]">
                No notes match "{searchQuery}"
              </div>
            ) : (
              filteredAnnotations.map((ann) => {
                const colorConfig =
                  COLOR_OPTIONS.find((c) => c.id === ann.color) || COLOR_OPTIONS[1];
                const isEditing = editingId === ann.id;
                const formattedTime = new Date(ann.createdAt).toLocaleString([], {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <div
                    key={ann.id}
                    className={`p-3.5 rounded-xl border transition-all relative ${colorConfig.bg} ${colorConfig.border} shadow-sm group`}
                  >
                    {/* Note Top Bar */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${colorConfig.dot}`} />
                        <span className="text-[11px] text-[#9aa0a6] font-mono">{formattedTime}</span>
                        {ann.pinned && (
                          <span className="flex items-center gap-0.5 text-[10px] font-medium text-amber-300 bg-amber-950/80 px-1.5 py-0.2 rounded border border-amber-500/30">
                            <span className="material-symbols-outlined text-[12px]">push_pin</span>
                            Pinned
                          </span>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() =>
                            onUpdateAnnotation(ann.id, { pinned: !ann.pinned })
                          }
                          className={`p-1 rounded hover:bg-[#303338] transition-colors ${
                            ann.pinned ? 'text-amber-300' : 'text-[#9aa0a6] hover:text-white'
                          }`}
                          title={ann.pinned ? 'Unpin note' : 'Pin note to top'}
                        >
                          <span className="material-symbols-outlined text-[15px]">
                            {ann.pinned ? 'push_pin' : 'keep'}
                          </span>
                        </button>
                        <button
                          onClick={() => handleCopyNote(ann)}
                          className="p-1 rounded hover:bg-[#303338] text-[#9aa0a6] hover:text-cyan-300 transition-colors"
                          title="Copy note to clipboard"
                        >
                          <span className="material-symbols-outlined text-[15px]">
                            {copiedId === ann.id ? 'check' : 'content_copy'}
                          </span>
                        </button>
                        {!isEditing && (
                          <button
                            onClick={() => handleStartEdit(ann)}
                            className="p-1 rounded hover:bg-[#303338] text-[#9aa0a6] hover:text-white transition-colors"
                            title="Edit note"
                          >
                            <span className="material-symbols-outlined text-[15px]">edit</span>
                          </button>
                        )}
                        <button
                          onClick={() => onDeleteAnnotation(ann.id)}
                          className="p-1 rounded hover:bg-[#303338] text-[#9aa0a6] hover:text-rose-400 transition-colors"
                          title="Delete annotation"
                        >
                          <span className="material-symbols-outlined text-[15px]">delete</span>
                        </button>
                      </div>
                    </div>

                    {/* Quoted Snippet if present */}
                    {ann.selectedSnippet && (
                      <div className="mb-2 p-2 rounded bg-[#181a1d]/80 border-l-2 border-cyan-400 text-[12px] text-[#cbd5e1] italic flex items-start gap-1.5">
                        <span className="material-symbols-outlined text-cyan-400 text-[14px] shrink-0 mt-0.5">
                          format_quote
                        </span>
                        <p className="line-clamp-4 leading-relaxed">"{ann.selectedSnippet}"</p>
                      </div>
                    )}

                    {/* Note Content / Inline Edit */}
                    {isEditing ? (
                      <div className="space-y-2 mt-2">
                        <textarea
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          rows={3}
                          className="w-full px-2.5 py-1.5 bg-[#181a1d] border border-cyan-500/50 rounded-lg text-[13px] text-white focus:outline-none resize-none"
                        />
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => setEditingId(null)}
                            className="px-2.5 py-1 rounded text-[11px] text-[#9aa0a6] hover:bg-[#303338]"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => handleSaveEdit(ann.id)}
                            className="px-2.5 py-1 rounded text-[11px] bg-cyan-600 hover:bg-cyan-500 text-white font-medium"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-[13px] text-[#f1f3f4] leading-relaxed whitespace-pre-wrap">
                        {ann.text}
                      </p>
                    )}

                    {/* Tag Badges */}
                    {ann.tags && ann.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2.5 pt-2 border-t border-[#303338]/60">
                        {ann.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-[#181a1d] text-[#9aa0a6] border border-[#303338]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Footer info banner */}
        <div className="px-5 py-3 border-t border-[#303338] bg-[#181a1d] flex items-center justify-between text-[11px] text-[#9aa0a6]">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-emerald-400 text-[14px]">lock</span>
            <span>Private & Stored locally in History</span>
          </div>
          <span className="font-mono text-[10px] text-[#5f6368]">Service Worker v2</span>
        </div>
      </div>
    </div>
  );
};
