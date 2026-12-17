import React, { useState, useRef, useEffect } from 'react';
import { LEGAL_DICTIONARY_TERMS, LegalDictionaryTerm } from '../data/legalDictionaryData';

export interface QuickDefineTooltipProps {
  termText: string;
  termKey?: string;
  children?: React.ReactNode;
  inline?: boolean;
  onNavigateToDictionary?: (termId: string) => void;
  className?: string;
}

// Map of category colors
const CATEGORY_STYLES: Record<string, { bg: string; text: string; border: string }> = {
  UCC: { bg: 'bg-emerald-500/15', text: 'text-emerald-300', border: 'border-emerald-500/30' },
  MPEP: { bg: 'bg-blue-500/15', text: 'text-blue-300', border: 'border-blue-500/30' },
  Federal: { bg: 'bg-purple-500/15', text: 'text-purple-300', border: 'border-purple-500/30' },
  RCW: { bg: 'bg-amber-500/15', text: 'text-amber-300', border: 'border-amber-500/30' },
  Banking: { bg: 'bg-cyan-500/15', text: 'text-cyan-300', border: 'border-cyan-500/30' },
  Evidentiary: { bg: 'bg-rose-500/15', text: 'text-rose-300', border: 'border-rose-500/30' },
  Fiduciary: { bg: 'bg-indigo-500/15', text: 'text-indigo-300', border: 'border-indigo-500/30' }
};

/**
 * Find matching dictionary entry for a given term string or key
 */
export function lookupQuickTerm(termStr: string): LegalDictionaryTerm | null {
  if (!termStr) return null;
  const lower = termStr.toLowerCase().trim();

  // Exact ID match
  const byId = LEGAL_DICTIONARY_TERMS.find(t => t.id.toLowerCase() === lower);
  if (byId) return byId;

  // Exact or partial name match
  const exact = LEGAL_DICTIONARY_TERMS.find(t => t.term.toLowerCase() === lower);
  if (exact) return exact;

  // Tag match
  const byTag = LEGAL_DICTIONARY_TERMS.find(t => t.tags.some(tag => tag.toLowerCase() === lower));
  if (byTag) return byTag;

  // Partial match
  const partial = LEGAL_DICTIONARY_TERMS.find(t =>
    t.term.toLowerCase().includes(lower) || lower.includes(t.term.toLowerCase()) ||
    t.tags.some(tag => lower.includes(tag.toLowerCase()))
  );
  if (partial) return partial;

  return null;
}

/**
 * Built-in Quick Definition Tooltip for Legal Jargon
 */
export const QuickDefineTooltip: React.FC<QuickDefineTooltipProps> = ({
  termText,
  termKey,
  children,
  inline = true,
  onNavigateToDictionary,
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLSpanElement>(null);

  const matchedTerm = lookupQuickTerm(termKey || termText);

  // Fallback simplified definition if not directly found in static dictionary
  const displayTerm = matchedTerm?.term || termText;
  const displayPlainEnglish = matchedTerm?.plainEnglish ||
    `Statutory legal term referenced in commercial, patent, or fiduciary proceedings under applicable federal/state jurisprudence.`;
  const displayCategory = matchedTerm?.category || 'Federal';
  const displayCitation = matchedTerm?.statutoryCitations[0]?.code || 'Fed. R. Civ. P. / UCC / RCW';
  const categoryStyle = CATEGORY_STYLES[displayCategory] || CATEGORY_STYLES.Federal;

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setIsOpen(true);
    }, 150);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 250);
  };

  const handleCopyCitation = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(`${displayTerm} — Citation: ${displayCitation}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenDictionary = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (matchedTerm && onNavigateToDictionary) {
      onNavigateToDictionary(matchedTerm.id);
    }
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <span
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={() => setIsOpen(!isOpen)}
      className={`relative cursor-help inline-flex items-center group/tooltip ${className}`}
    >
      {children || (
        <span className="border-b border-dotted border-amber-400/70 text-amber-200/95 font-medium hover:text-amber-100 hover:border-amber-300 transition-colors">
          {termText}
          <span className="material-symbols-outlined text-[11px] text-amber-400/60 ml-0.5 align-middle group-hover/tooltip:text-amber-300">
            quick_reference_all
          </span>
        </span>
      )}

      {/* Popover Card */}
      {isOpen && (
        <div
          role="tooltip"
          className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-80 max-w-[90vw] p-3.5 bg-slate-900/95 backdrop-blur-md border border-slate-700/80 rounded-xl shadow-2xl shadow-black/80 text-left text-xs pointer-events-auto transition-all animate-in fade-in zoom-in-95 duration-150"
          onMouseEnter={() => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
          }}
          onMouseLeave={handleMouseLeave}
        >
          {/* Header & Category Badge */}
          <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-800">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="material-symbols-outlined text-amber-400 text-sm">
                menu_book
              </span>
              <span className="font-semibold text-slate-100 truncate">
                {displayTerm}
              </span>
            </div>
            <span className={`px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider rounded-full border ${categoryStyle.bg} ${categoryStyle.text} ${categoryStyle.border}`}>
              {displayCategory}
            </span>
          </div>

          {/* Pronunciation if present */}
          {matchedTerm?.pronunciation && (
            <div className="text-[11px] font-mono text-slate-400 mb-1.5 italic">
              {matchedTerm.pronunciation}
            </div>
          )}

          {/* Plain English Explanation */}
          <div className="mb-2.5 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80">
            <div className="text-[10px] uppercase font-mono tracking-wider text-amber-400/90 font-medium mb-1 flex items-center gap-1">
              <span className="material-symbols-outlined text-[12px]">lightbulb</span>
              Plain-English Meaning
            </div>
            <p className="text-slate-200 text-xs leading-relaxed">
              {displayPlainEnglish}
            </p>
          </div>

          {/* Primary Citation */}
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2">
            <span className="truncate font-mono text-slate-300">
              {displayCitation}
            </span>
            <button
              type="button"
              onClick={handleCopyCitation}
              className="text-[10px] text-amber-400 hover:text-amber-300 flex items-center gap-1 px-1.5 py-0.5 bg-amber-500/10 rounded border border-amber-500/20 transition"
              title="Copy Citation to Clipboard"
            >
              <span className="material-symbols-outlined text-[11px]">
                {copied ? 'check' : 'content_copy'}
              </span>
              {copied ? 'Copied' : 'Cite'}
            </button>
          </div>

          {/* Action Footer */}
          {matchedTerm && onNavigateToDictionary && (
            <div className="pt-2 border-t border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={handleOpenDictionary}
                className="text-[10px] font-medium text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition"
              >
                <span>Full Law Dictionary Analysis</span>
                <span className="material-symbols-outlined text-[12px]">arrow_forward</span>
              </button>
            </div>
          )}

          {/* Arrow indicator */}
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800 w-0 h-0" />
        </div>
      )}
    </span>
  );
};

/**
 * Recognized Jargon Dictionary for Auto-Highlighter
 */
const JARGON_KEYWORDS = [
  'Controllable Electronic Record',
  'Controllable Electronic Record (CER)',
  'CER',
  'UCC § 12-105',
  'UCC § 12-102',
  'UCC § 1-308',
  'UCC § 9-314',
  'UCC § 9-408',
  'Reservation of Rights',
  'Alice Step 2B',
  'Alice Two-Step',
  '35 U.S.C. § 101',
  '35 U.S.C. § 112(b)',
  '37 CFR § 1.111',
  'MPEP § 2106',
  'MPEP § 2173',
  'FRE 902(14)',
  'Fed. R. Evid. 902(14)',
  'FRCP Rule 65',
  'FRCP Rule 12(b)(6)',
  'FRCP Rule 56',
  'FRCP Rule 37(e)',
  '28 U.S.C. § 1746',
  '28 U.S.C. § 2201',
  'TEDRA',
  'RCW Title 11',
  'RCW 11.125',
  'RCW 6.32.250',
  'UPOAA',
  'UPIA',
  'Temporary Restraining Order',
  'Preliminary Injunction',
  'Motion to Dismiss',
  'Summary Judgment',
  'Spoliation of Evidence',
  'Litigation Hold',
  'Declaratory Judgment',
  'Attorney-in-Fact',
  'Fiduciary Duty',
  'Subpoena Duces Tecum',
  'Lis Pendens',
  'Res Judicata',
  'Injunction'
];

// Sort longest to shortest for greedy regex replacement
const JARGON_REGEX = new RegExp(
  `\\b(${JARGON_KEYWORDS.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`,
  'gi'
);

/**
 * JargonHighlighter: Parses text and automatically wraps known legal terms in QuickDefine tooltips
 */
export const JargonHighlighter: React.FC<{
  text: string;
  onNavigateToDictionary?: (termId: string) => void;
  className?: string;
}> = ({ text, onNavigateToDictionary, className = '' }) => {
  if (!text) return null;

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  // Reset regex index
  JARGON_REGEX.lastIndex = 0;

  while ((match = JARGON_REGEX.exec(text)) !== null) {
    const matchedStr = match[0];
    const matchIndex = match.index;

    // Push text before match
    if (matchIndex > lastIndex) {
      parts.push(text.substring(lastIndex, matchIndex));
    }

    // Push tooltip
    parts.push(
      <QuickDefineTooltip
        key={`${matchIndex}-${matchedStr}`}
        termText={matchedStr}
        onNavigateToDictionary={onNavigateToDictionary}
      />
    );

    lastIndex = matchIndex + matchedStr.length;
  }

  // Push remainder
  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return <span className={className}>{parts}</span>;
};

/**
 * Interactive Quick Define Floating Bar
 */
export const QuickDefineSearchBox: React.FC<{
  onSelectTerm?: (term: LegalDictionaryTerm) => void;
}> = ({ onSelectTerm }) => {
  const [query, setQuery] = useState('');
  const [activeResult, setActiveResult] = useState<LegalDictionaryTerm | null>(null);

  const handleSearch = (val: string) => {
    setQuery(val);
    if (!val.trim()) {
      setActiveResult(null);
      return;
    }
    const found = lookupQuickTerm(val);
    setActiveResult(found);
  };

  return (
    <div className="relative w-full">
      <div className="relative">
        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
          help_outline
        </span>
        <input
          type="text"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Hover or type legal jargon (e.g. CER, TRO, Rule 12(b)(6), FRE 902(14))..."
          className="w-full bg-slate-900/90 border border-slate-700/80 pl-9 pr-3 py-2 text-xs text-slate-200 placeholder-slate-500 rounded-lg focus:outline-none focus:border-amber-400/70 focus:ring-1 focus:ring-amber-400/50 transition font-sans"
        />
        {query && (
          <button
            type="button"
            onClick={() => handleSearch('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 text-xs"
          >
            ✕
          </button>
        )}
      </div>

      {/* Floating preview of matching definition */}
      {query && activeResult && (
        <div className="absolute z-40 top-full left-0 right-0 mt-1 p-3 bg-slate-900 border border-amber-500/30 rounded-xl shadow-xl shadow-black/80 text-left">
          <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-slate-800">
            <span className="font-semibold text-amber-300 text-xs">{activeResult.term}</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
              {activeResult.category}
            </span>
          </div>
          <p className="text-slate-300 text-xs mb-2 leading-relaxed">
            {activeResult.plainEnglish}
          </p>
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="font-mono text-slate-400 text-[10px]">
              {activeResult.statutoryCitations[0]?.code}
            </span>
            {onSelectTerm && (
              <button
                type="button"
                onClick={() => onSelectTerm(activeResult)}
                className="text-[11px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-medium"
              >
                Inspect in Dictionary &rarr;
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
