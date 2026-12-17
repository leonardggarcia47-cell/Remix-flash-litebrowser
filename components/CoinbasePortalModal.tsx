import React, { useState } from 'react';
import {
  COINBASE_REFERRAL_URL,
  COINBASE_REFERRAL_CODE,
  AISTUDIO_APPLET_URL,
  MASTER_WALLET_ADDRESS,
} from '../utils/coinbaseAiStudioTemplates';

interface CoinbasePortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenBaseNetwork?: () => void;
  onOpenCryptoPortfolio?: () => void;
  onNavigateInTab?: (url: string) => void;
}

export const CoinbasePortalModal: React.FC<CoinbasePortalModalProps> = ({
  isOpen,
  onClose,
  onOpenBaseNetwork,
  onOpenCryptoPortfolio,
  onNavigateInTab,
}) => {
  const [copiedLink, setCopiedLink] = useState<'coinbase' | 'code' | 'aistudio' | 'wallet' | null>(null);

  if (!isOpen) return null;

  const copyToClipboard = (text: string, type: 'coinbase' | 'code' | 'aistudio' | 'wallet') => {
    navigator.clipboard.writeText(text);
    setCopiedLink(type);
    setTimeout(() => setCopiedLink(null), 2500);
  };

  const handleOpenInBrowserTab = (url: string) => {
    onClose();
    if (onNavigateInTab) {
      onNavigateInTab(url);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div 
        className="w-full max-w-2xl bg-[#0a0b0d] border border-[#1e222d] rounded-3xl shadow-2xl overflow-hidden text-white flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-[#0d1424] via-[#0f172a] to-[#0a0b0d] border-b border-[#1e222d] flex items-center justify-between relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-blue-600/20 rounded-full blur-2xl pointer-events-none"></div>

          <div className="flex items-center gap-3 relative z-10">
            <div className="w-11 h-11 rounded-2xl bg-[#0052ff] flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-500/30">
              C
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black tracking-tight text-white">Coinbase VIP Portal</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-500/20 text-blue-400 border border-blue-500/40">
                  LEONARD GARCIA
                </span>
              </div>
              <p className="text-xs text-zinc-400 font-mono">
                Official Join Invitation & Base L2 On-Ramp Gateway
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-zinc-800/80 hover:bg-zinc-700 text-zinc-400 hover:text-white flex items-center justify-center text-sm font-bold transition relative z-10 cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* VIP Referral Card */}
          <div className="p-5 rounded-2xl bg-[#111318] border border-blue-500/30 space-y-3 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono text-blue-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>
                Official Referral Invitation
              </span>
              <span className="text-[11px] font-mono text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded-md font-semibold">
                Crypto Signup Bonus
              </span>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">
              Join Coinbase with Leonard Garcia's personal referral link. Sign up, verify your account, and claim your crypto bonus when you buy or sell crypto.
            </p>

            {/* Link Box */}
            <div className="p-3 rounded-xl bg-[#0a0b0d] border border-[#232733] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="truncate font-mono text-xs text-blue-400 font-semibold select-all">
                {COINBASE_REFERRAL_URL}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => copyToClipboard(COINBASE_REFERRAL_URL, 'coinbase')}
                  className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-200 border border-zinc-700 transition flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">content_copy</span>
                  <span>{copiedLink === 'coinbase' ? 'Copied!' : 'Copy'}</span>
                </button>
                <a
                  href={COINBASE_REFERRAL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 rounded-lg bg-[#0052ff] hover:bg-[#0045d8] text-xs font-bold text-white transition flex items-center gap-1 shadow-md shadow-blue-600/30"
                >
                  <span>Open</span>
                  <span className="material-symbols-outlined text-sm">open_in_new</span>
                </a>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 pt-1">
              <span>Referral Code: <strong className="text-amber-400 font-bold">{COINBASE_REFERRAL_CODE}</strong></span>
              <button
                type="button"
                onClick={() => copyToClipboard(COINBASE_REFERRAL_CODE, 'code')}
                className="text-blue-400 hover:underline cursor-pointer"
              >
                {copiedLink === 'code' ? 'Code Copied!' : 'Copy Code Only'}
              </button>
            </div>
          </div>

          {/* Connected Capabilities */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#111318] border border-[#1e222d] space-y-2">
              <div className="flex items-center gap-2 text-blue-400">
                <span className="material-symbols-outlined text-lg">layers</span>
                <span className="text-xs font-bold text-white">Base Layer-2 Gateway</span>
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Coinbase is the foundational builder and sequencer of Base. Seamlessly transfer ETH, USDC, and tokens with sub-cent gas fees.
              </p>
              {onOpenBaseNetwork && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenBaseNetwork();
                  }}
                  className="w-full mt-2 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-300 text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">open_in_browser</span>
                  <span>Open Base Network Panel</span>
                </button>
              )}
            </div>

            <div className="p-4 rounded-xl bg-[#111318] border border-[#1e222d] space-y-2">
              <div className="flex items-center gap-2 text-emerald-400">
                <span className="material-symbols-outlined text-lg">account_balance_wallet</span>
                <span className="text-xs font-bold text-white">Master Target Treasury</span>
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Direct all treasury sweeps and smart contract mining yield into the primary verified target address:
              </p>
              <div className="flex items-center justify-between p-1.5 rounded bg-black/50 border border-zinc-800 text-[10px] font-mono text-zinc-300">
                <span className="truncate">{MASTER_WALLET_ADDRESS.slice(0, 10)}...{MASTER_WALLET_ADDRESS.slice(-8)}</span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(MASTER_WALLET_ADDRESS, 'wallet')}
                  className="text-emerald-400 hover:text-emerald-300 ml-2 font-bold cursor-pointer"
                >
                  {copiedLink === 'wallet' ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </div>

          {/* AI Studio Applet Live Preview Reference */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-purple-950/30 to-indigo-950/30 border border-purple-500/30 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-purple-400 text-base">auto_awesome</span>
                <span className="text-xs font-bold text-white">Google AI Studio Live Preview</span>
              </div>
              <span className="text-[10px] font-mono text-purple-300">?showPreview=true</span>
            </div>

            <div className="p-2.5 rounded-lg bg-black/60 border border-purple-900/40 flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-purple-300 truncate select-all">
                {AISTUDIO_APPLET_URL}
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => copyToClipboard(AISTUDIO_APPLET_URL, 'aistudio')}
                  className="px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-xs font-mono text-zinc-200 border border-zinc-700 transition cursor-pointer"
                >
                  {copiedLink === 'aistudio' ? 'Copied!' : 'Copy'}
                </button>
                <a
                  href={AISTUDIO_APPLET_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded bg-purple-600 hover:bg-purple-500 text-xs font-bold text-white transition flex items-center gap-1"
                >
                  <span>Launch</span>
                  <span className="material-symbols-outlined text-xs">open_in_new</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-[#0a0b0d] border-t border-[#1e222d] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => handleOpenInBrowserTab(COINBASE_REFERRAL_URL)}
            className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-200 transition flex items-center gap-1.5 cursor-pointer border border-zinc-700"
          >
            <span className="material-symbols-outlined text-sm">tab</span>
            <span>Browse Inside Browser</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-300 transition cursor-pointer"
            >
              Close
            </button>
            <a
              href={COINBASE_REFERRAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2 rounded-xl bg-[#0052ff] hover:bg-[#0045d8] text-xs font-bold text-white transition flex items-center gap-1.5 shadow-lg shadow-blue-500/20"
            >
              <span>Join Coinbase (ZNY2NZL)</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
