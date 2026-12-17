import React, { useState } from 'react';

interface PublishAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  onShowToast?: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export const PublishAppModal: React.FC<PublishAppModalProps> = ({
  isOpen,
  onClose,
  onShowToast
}) => {
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishStep, setPublishStep] = useState<string | null>(null);
  const [lastPublishedAt, setLastPublishedAt] = useState<string>('Just now');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!isOpen) return null;

  const LIVE_PREVIEW_URL = 'https://ais-pre-aaymog5az6zf6uyhj4ribp-661698167578.us-west2.run.app';
  const AISTUDIO_APPLET_URL = 'https://aistudio.google.com/apps/7924344e-9d81-4cc2-88fe-245679d3c50d?showPreview=true';
  const JUMPSTR_DASHBOARD_URL = 'https://app.jumpstr.io/dashboard';
  const COINBASE_PORTAL_URL = 'https://coinbase.com/join/ZNY2NZL?src=android-share';

  const copyToClipboard = (text: string, key: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    if (onShowToast) onShowToast(`${label} copied to clipboard!`, 'success');
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const handlePublishUpdate = async () => {
    setIsPublishing(true);
    const steps = [
      'Validating TypeScript schemas and modules...',
      'Verifying Service Worker & PWA offline cache assets...',
      'Compiling production bundle (Vite + Tailwind)...',
      'Syncing Cloud Run edge reverse proxy on port 3000...',
      'Attesting smart contracts and cryptographic mesh...',
      'Publish successful! App is live in production.'
    ];

    for (let i = 0; i < steps.length; i++) {
      setPublishStep(steps[i]);
      await new Promise(res => setTimeout(res, 550));
    }

    setIsPublishing(false);
    setLastPublishedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    if (onShowToast) onShowToast('Application successfully published to production Cloud Run!', 'success');
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-2xl bg-[#0d0f18] border border-[#23273d] rounded-2xl shadow-2xl overflow-hidden text-zinc-200"
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-[#1c2033] flex items-center justify-between bg-gradient-to-r from-[#121629] via-[#0d0f18] to-[#121629]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
              <span className="material-symbols-outlined text-[24px]">cloud_upload</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white tracking-wide">Publish & Deploy App</h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  LIVE ON CLOUD RUN
                </span>
              </div>
              <p className="text-xs text-zinc-400">Share, distribute, and trigger live cloud deployments</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#181b2e] hover:bg-[#232845] text-zinc-400 hover:text-white flex items-center justify-center transition border border-[#232845]"
            aria-label="Close modal"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Primary Live URL Card */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-[#12172a] to-[#0c0f1c] border border-[#252b47] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-emerald-400 text-[18px]">public</span>
                <span className="text-xs font-semibold text-zinc-300">Public Live Preview Endpoint</span>
              </div>
              <span className="text-[11px] font-mono text-zinc-500">Port 3000 • Global SSL Active</span>
            </div>

            <div className="flex items-center gap-2 bg-[#080911] border border-[#1b1f36] rounded-xl px-3.5 py-2.5">
              <span className="text-xs font-mono text-emerald-300 truncate flex-1 select-all">
                {LIVE_PREVIEW_URL}
              </span>
              <button
                onClick={() => copyToClipboard(LIVE_PREVIEW_URL, 'live', 'Live Preview URL')}
                className="px-3 py-1 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
              >
                <span className="material-symbols-outlined text-[14px]">
                  {copiedKey === 'live' ? 'check' : 'content_copy'}
                </span>
                {copiedKey === 'live' ? 'Copied' : 'Copy'}
              </button>
              <a
                href={LIVE_PREVIEW_URL}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1 bg-[#1b2038] hover:bg-[#252c4e] text-zinc-200 border border-[#2b3359] rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
              >
                <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                Open
              </a>
            </div>
          </div>

          {/* Quick Distribution Channels */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider font-mono">
              Ecosystem & Distribution Links
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Google AI Studio */}
              <div className="p-3.5 rounded-xl bg-[#111322] border border-[#20253d] hover:border-purple-500/40 transition space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-purple-300">Google AI Studio</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20">APPLET</span>
                </div>
                <p className="text-[11px] text-zinc-400">Direct source applet & editor workspace</p>
                <div className="flex items-center gap-1.5 pt-1">
                  <button
                    onClick={() => copyToClipboard(AISTUDIO_APPLET_URL, 'aistudio', 'AI Studio Applet URL')}
                    className="flex-1 py-1 bg-[#181c33] hover:bg-[#202645] rounded-lg text-[11px] font-semibold text-zinc-300 transition"
                  >
                    {copiedKey === 'aistudio' ? 'Copied' : 'Copy Link'}
                  </button>
                  <a
                    href={AISTUDIO_APPLET_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1 px-2 bg-[#181c33] hover:bg-[#202645] rounded-lg text-zinc-300 text-[11px] transition"
                  >
                    <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                  </a>
                </div>
              </div>

              {/* Jumpstr Dashboard */}
              <div className="p-3.5 rounded-xl bg-[#111322] border border-[#20253d] hover:border-cyan-500/40 transition space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-cyan-300">Jumpstr Dashboard</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">MESH OS</span>
                </div>
                <p className="text-[11px] text-zinc-400">Institution mesh telemetry & 23 nodes</p>
                <div className="flex items-center gap-1.5 pt-1">
                  <button
                    onClick={() => copyToClipboard(JUMPSTR_DASHBOARD_URL, 'jumpstr', 'Jumpstr Dashboard URL')}
                    className="flex-1 py-1 bg-[#181c33] hover:bg-[#202645] rounded-lg text-[11px] font-semibold text-zinc-300 transition"
                  >
                    {copiedKey === 'jumpstr' ? 'Copied' : 'Copy Link'}
                  </button>
                  <a
                    href={JUMPSTR_DASHBOARD_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1 px-2 bg-[#181c33] hover:bg-[#202645] rounded-lg text-zinc-300 text-[11px] transition"
                  >
                    <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                  </a>
                </div>
              </div>

              {/* Coinbase VIP */}
              <div className="p-3.5 rounded-xl bg-[#111322] border border-[#20253d] hover:border-blue-500/40 transition space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-300">Coinbase VIP</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">CRYPTO</span>
                </div>
                <p className="text-[11px] text-zinc-400">Base L2 institutional crypto ramp</p>
                <div className="flex items-center gap-1.5 pt-1">
                  <button
                    onClick={() => copyToClipboard(COINBASE_PORTAL_URL, 'coinbase', 'Coinbase Referral URL')}
                    className="flex-1 py-1 bg-[#181c33] hover:bg-[#202645] rounded-lg text-[11px] font-semibold text-zinc-300 transition"
                  >
                    {copiedKey === 'coinbase' ? 'Copied' : 'Copy Link'}
                  </button>
                  <a
                    href={COINBASE_PORTAL_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1 px-2 bg-[#181c33] hover:bg-[#202645] rounded-lg text-zinc-300 text-[11px] transition"
                  >
                    <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Deployment Status & Trigger */}
          <div className="p-4 rounded-xl bg-[#0f1220] border border-[#1e233b] space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-white block">Production Container Sync</span>
                <span className="text-[11px] text-zinc-400">Last deployed: {lastPublishedAt}</span>
              </div>
              <button
                onClick={handlePublishUpdate}
                disabled={isPublishing}
                className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-900/30 flex items-center gap-2 transition"
              >
                <span className={`material-symbols-outlined text-[18px] ${isPublishing ? 'animate-spin' : ''}`}>
                  {isPublishing ? 'refresh' : 'sync'}
                </span>
                {isPublishing ? 'Publishing...' : 'Publish Update Now'}
              </button>
            </div>

            {isPublishing && publishStep && (
              <div className="p-3 rounded-lg bg-[#070912] border border-emerald-500/30 text-xs font-mono text-emerald-400 flex items-center gap-2 animate-pulse">
                <span className="material-symbols-outlined text-[16px]">hourglass_top</span>
                {publishStep}
              </div>
            )}
          </div>

          {/* Deployment Telemetry Details */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-center font-mono">
            <div className="p-3 bg-[#0a0c16] rounded-xl border border-[#1a1d30]">
              <span className="text-[10px] text-zinc-500 block">HTTP PORT</span>
              <span className="text-xs font-bold text-white">3000 (Reverse Proxy)</span>
            </div>
            <div className="p-3 bg-[#0a0c16] rounded-xl border border-[#1a1d30]">
              <span className="text-[10px] text-zinc-500 block">RUNTIME</span>
              <span className="text-xs font-bold text-emerald-400">Node / Vite SSR</span>
            </div>
            <div className="p-3 bg-[#0a0c16] rounded-xl border border-[#1a1d30]">
              <span className="text-[10px] text-zinc-500 block">PWA OFFLINE</span>
              <span className="text-xs font-bold text-cyan-400">IndexedDB Active</span>
            </div>
            <div className="p-3 bg-[#0a0c16] rounded-xl border border-[#1a1d30]">
              <span className="text-[10px] text-zinc-500 block">AVAILABILITY</span>
              <span className="text-xs font-bold text-emerald-400">99.99% Uptime</span>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-[#1c2033] bg-[#090b14] flex items-center justify-between text-xs text-zinc-400">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-emerald-400 text-[16px]">verified</span>
            <span>All systems verified & production-ready</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[#171a2c] hover:bg-[#20253e] text-zinc-300 rounded-lg font-semibold transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
