import React, { useState } from 'react';

interface NewTabProps {
  onCreatePage: (prompt: string) => void;
  onOpenHardware?: () => void;
  onOpenHouseBuyer?: () => void;
  onOpenBanking?: () => void;
  onOpenBase?: () => void;
  onOpenLawyer?: () => void;
  onOpenGoogleNexus?: () => void;
  onOpenBusinessFiling?: () => void;
  onOpenModernBridge?: () => void;
  onOpenRemoteSignals?: () => void;
  onOpenAnikaLamborghini?: () => void;
  onOpenSmartContractChat?: () => void;
  onOpenYouTubeChannel?: () => void;
  onOpenSpotifyAlbum?: () => void;
  onOpenSunoTrack?: () => void;
  onOpenMediaSuite?: (tab?: 'suno' | 'youtube' | 'unified') => void;
  onOpenCoinbasePortal?: () => void;
  onOpenAiStudioPreview?: () => void;
  onOpenPublishApp?: () => void;
  onOpenJumpstrMesh?: (tab?: 'Pulse' | 'Cash' | 'Clearing' | 'IP Vault' | 'Patent' | 'Mesh') => void;
}

const LUCKY_PROMPTS = [
  "A color palette generator with contrast ratios and accessibility scores",
  "A flight departure board for a retro-futuristic airport terminal",
  "A cocktail recipe builder where you pick ingredients and it suggests drinks",
  "A volcano monitoring dashboard with seismic activity and alert levels",
  "A deep sea creature field guide with depth zones and habitat maps",
  "A transit route planner showing connections, fares, and travel times",
  "A space mission log with crew profiles, experiments, and status updates",
  "A vintage vinyl record collection catalog sorted by genre and decade",
  "A hiking trail directory with elevation profiles and difficulty ratings",
  "A ferry timetable for an island archipelago with route maps",
];

export const NewTab: React.FC<NewTabProps> = ({
  onCreatePage,
  onOpenHardware,
  onOpenHouseBuyer,
  onOpenBanking,
  onOpenBase,
  onOpenLawyer,
  onOpenGoogleNexus,
  onOpenBusinessFiling,
  onOpenModernBridge,
  onOpenRemoteSignals,
  onOpenAnikaLamborghini,
  onOpenSmartContractChat,
  onOpenYouTubeChannel,
  onOpenSpotifyAlbum,
  onOpenSunoTrack,
  onOpenMediaSuite,
  onOpenCoinbasePortal,
  onOpenAiStudioPreview,
  onOpenPublishApp,
  onOpenJumpstrMesh,
}) => {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim()) {
      onCreatePage(prompt.trim());
    }
  };

  const handleHowItWorks = () => {
    onCreatePage(
      `A docs page for "Flash-Lite Browser" powered by Gemini 3.1 Flash-Lite.` +
      `Flash-Lite Browser sends the user's description to the Gemini API, and Gemini generates a complete HTML page in real-time using streaming.` +
      `The page is rendered live in the browser viewport as tokens arrive. Links within the page trigger new prompts to Gemini, so users can navigate an interactive web environment. ` +
      `Introduce Flash-Lite Browser in the docs, how every page is generated in realtime by Gemini 3.1 Flash-Lite, how each click creates a new prompt generated based on context. ` +
      `All pages are generated dynamically based on your instructions. Explain the speed and coding capabilities of Gemini 3.1 Flash-Lite.` +
      `Add a call to action of 'Explore Capabilities' which takes the user to a page highlighting tools, Base Network integrations, and banking features.`
    );
  };

  const handleLucky = () => {
    if (prompt.trim().length >= 3) {
      onCreatePage(prompt.trim());
    } else {
      const randomPrompt = LUCKY_PROMPTS[Math.floor(Math.random() * LUCKY_PROMPTS.length)];
      onCreatePage(randomPrompt);
    }
  };

  return (
    <div className="newtab-page overflow-y-auto">
      <div className="newtab-content max-w-4xl px-4 py-8">
        {/* Branding — visible only on mobile (CSS-controlled) */}
        <div className="newtab-branding">
          <h1 className="newtab-brand-title">Flash-Lite Browser</h1>
          <p className="newtab-brand-subtitle">Imagine any website, generated in real-time by Gemini 3.1 Flash-Lite</p>
        </div>

        <form onSubmit={handleSubmit} className="newtab-form mb-4">
          <div className="newtab-input-row">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="newtab-input"
              placeholder="Imagine any website..."
              aria-label="Describe a website to generate"
              autoFocus
            />
            <button type="submit" className="newtab-submit" aria-label="Submit">
              <span className="material-symbols-outlined">keyboard_return</span>
            </button>
          </div>
        </form>

        <div className="newtab-buttons flex flex-wrap gap-2 justify-center mb-4">
          <button onClick={handleHowItWorks} className="newtab-btn newtab-how-it-works">
            How does this work?
          </button>
          <button onClick={handleLucky} className="newtab-btn newtab-lucky">
            I'm Feeling Lucky
          </button>
        </div>

        {/* Quick-Launch Creator & Audio Bookmarks */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          <button
            type="button"
            onClick={onOpenYouTubeChannel}
            className="px-3 py-1.5 rounded-full bg-red-950/50 hover:bg-red-900/60 border border-red-500/40 hover:border-red-400 text-red-200 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
            title="Open Leonard Garcia Official YouTube Channel"
          >
            <span className="material-symbols-outlined text-sm text-red-400">smart_display</span>
            <span>YouTube: @LeonardGarcia-l6r</span>
          </button>

          <button
            type="button"
            onClick={onOpenSunoTrack}
            className="px-3 py-1.5 rounded-full bg-purple-950/50 hover:bg-purple-900/60 border border-purple-500/40 hover:border-purple-400 text-purple-200 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
            title="Open Suno Track WN4wvM9JYD8SLh8W"
          >
            <span className="material-symbols-outlined text-sm text-purple-400">music_note</span>
            <span>Suno: WN4wvM9JYD8SLh8W</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenMediaSuite && onOpenMediaSuite('unified')}
            className="px-3 py-1.5 rounded-full bg-cyan-950/50 hover:bg-cyan-900/60 border border-cyan-500/40 hover:border-cyan-400 text-cyan-200 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
            title="Launch Unified Media Player & Synthesizer"
          >
            <span className="material-symbols-outlined text-sm text-cyan-400">equalizer</span>
            <span>Launch Media Studio</span>
          </button>

          <button
            type="button"
            onClick={onOpenCoinbasePortal}
            className="px-3 py-1.5 rounded-full bg-blue-950/50 hover:bg-blue-900/60 border border-blue-500/40 hover:border-blue-400 text-blue-200 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
            title="Join Coinbase with Leonard Garcia VIP Referral (Code: ZNY2NZL) & Base L2 Gateway"
          >
            <span className="material-symbols-outlined text-sm text-blue-400">currency_bitcoin</span>
            <span>Coinbase VIP (ZNY2NZL)</span>
          </button>

          <button
            type="button"
            onClick={onOpenAiStudioPreview}
            className="px-3 py-1.5 rounded-full bg-indigo-950/50 hover:bg-indigo-900/60 border border-indigo-500/40 hover:border-indigo-400 text-indigo-200 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
            title="Open Google AI Studio Applet 7924344e Live Preview"
          >
            <span className="material-symbols-outlined text-sm text-indigo-400">auto_awesome</span>
            <span>AI Studio Preview</span>
          </button>
        </div>

        {/* Featured Creator & Audio Media Stations */}
        <div className="w-full text-left mt-2 mb-8 pt-6 border-t border-[#23263b]/70">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-rose-500 text-lg">radio</span>
              <h2 className="text-xs font-bold text-zinc-300 uppercase tracking-wider font-mono">
                Featured Creator Channels & Audio Stations
              </h2>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-300 border border-rose-500/20">
              ● Official Media Channels
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Spotify Album - Anika inc Lambo blunts */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-[#0c1c13] via-[#09140e] to-[#070d09] border border-emerald-500/40 hover:border-[#1DB954] transition-all shadow-xl relative overflow-hidden flex flex-col justify-between group">
              <div className="absolute -top-10 -right-10 w-24 h-24 bg-[#1DB954]/15 rounded-full blur-xl pointer-events-none group-hover:scale-150 transition-transform" />
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-[#1DB954]/20 border border-[#1DB954]/50 flex items-center justify-center text-[#1DB954] group-hover:scale-105 transition-transform shadow-lg">
                    <span className="material-symbols-outlined text-2xl">album</span>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-300 bg-emerald-950/80 border border-emerald-500/50 px-2 py-0.5 rounded-md font-bold">
                    Spotify Album
                  </span>
                </div>
                <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors flex items-center gap-1.5">
                  Lambo blunts
                  <span className="material-symbols-outlined text-xs text-[#1DB954]" title="Verified">verified</span>
                </h3>
                <p className="text-xs font-mono text-emerald-400/90 mt-0.5">
                  Anika inc • 7 Tracks • 2026
                </p>
                <p className="text-xs text-zinc-300 mt-2 line-clamp-2">
                  Official LP featuring Lambo Blunts, Midnight Drive, Neon High, Smoke in the Aventador, Purple Haze Revs, Zero to Sixty, and Final Smoke.
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-emerald-900/40 flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenSpotifyAlbum}
                  className="flex-1 py-1.5 px-3 rounded-lg bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold text-xs transition-colors flex items-center justify-center gap-1 shadow cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">tab</span>
                  <span>Browse in Tab</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenMediaSuite && onOpenMediaSuite('spotify' as any)}
                  className="p-1.5 rounded-lg bg-[#0e2518] hover:bg-[#143622] border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-center cursor-pointer"
                  title="Open in Media Suite"
                >
                  <span className="material-symbols-outlined text-base">play_circle</span>
                </button>
                <a
                  href="https://open.spotify.com/album/52BIkS0R9biHleywdpLZCX"
                  target="_blank"
                  rel="noreferrer"
                  className="p-1.5 rounded-lg bg-[#0e2518] hover:bg-[#143622] border border-emerald-500/30 text-zinc-400 hover:text-white text-xs flex items-center justify-center"
                  title="Open on Spotify"
                >
                  <span className="material-symbols-outlined text-base">open_in_new</span>
                </a>
              </div>
            </div>

            {/* Card 2: YouTube Channel */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-[#1a0f12] via-[#120e14] to-[#0c090c] border border-red-500/40 hover:border-red-400 transition-all shadow-xl relative overflow-hidden flex flex-col justify-between group">
              <div className="absolute -top-10 -right-10 w-24 h-24 bg-red-500/15 rounded-full blur-xl pointer-events-none group-hover:scale-150 transition-transform" />
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-red-600/20 border border-red-500/50 flex items-center justify-center text-red-400 group-hover:scale-105 transition-transform shadow-lg">
                    <span className="material-symbols-outlined text-2xl">smart_display</span>
                  </div>
                  <span className="text-[10px] font-mono text-red-300 bg-red-950/80 border border-red-500/50 px-2 py-0.5 rounded-md font-bold">
                    48.5K Subs
                  </span>
                </div>
                <h3 className="text-base font-bold text-white group-hover:text-red-300 transition-colors flex items-center gap-1.5">
                  Leonard Garcia YouTube
                  <span className="material-symbols-outlined text-xs text-zinc-400" title="Verified">check_circle</span>
                </h3>
                <p className="text-xs font-mono text-red-400/90 mt-0.5">
                  @LeonardGarcia-l6r
                </p>
                <p className="text-xs text-zinc-300 mt-2 line-clamp-2">
                  Official video channel covering Base L2 smart contracts, AI-driven infrastructure, and synthwave visualizers.
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-red-900/40 flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenYouTubeChannel}
                  className="flex-1 py-1.5 px-3 rounded-lg bg-red-600 hover:bg-red-500 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1 shadow cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">tab</span>
                  <span>Browse in Tab</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenMediaSuite && onOpenMediaSuite('youtube')}
                  className="p-1.5 rounded-lg bg-[#221316] hover:bg-[#2d1a1e] border border-red-500/30 text-red-300 text-xs flex items-center justify-center cursor-pointer"
                  title="Open in Media Player"
                >
                  <span className="material-symbols-outlined text-base">play_circle</span>
                </button>
                <a
                  href="https://www.youtube.com/@LeonardGarcia-l6r"
                  target="_blank"
                  rel="noreferrer"
                  className="p-1.5 rounded-lg bg-[#221316] hover:bg-[#2d1a1e] border border-red-500/30 text-zinc-400 hover:text-white text-xs flex items-center justify-center"
                  title="Open External URL"
                >
                  <span className="material-symbols-outlined text-base">open_in_new</span>
                </a>
              </div>
            </div>

            {/* Card 2: Suno Track Studio */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-[#151026] via-[#100d1c] to-[#0c0a14] border border-purple-500/40 hover:border-purple-400 transition-all shadow-xl relative overflow-hidden flex flex-col justify-between group">
              <div className="absolute -top-10 -right-10 w-24 h-24 bg-purple-500/15 rounded-full blur-xl pointer-events-none group-hover:scale-150 transition-transform" />
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/50 flex items-center justify-center text-purple-400 group-hover:scale-105 transition-transform shadow-lg">
                    <span className="material-symbols-outlined text-2xl">music_note</span>
                  </div>
                  <span className="text-[10px] font-mono text-purple-300 bg-purple-950/80 border border-purple-500/50 px-2 py-0.5 rounded-md font-bold">
                    Suno Track
                  </span>
                </div>
                <h3 className="text-base font-bold text-white group-hover:text-purple-300 transition-colors">
                  Resonance of the Neon Grid
                </h3>
                <p className="text-xs font-mono text-purple-400/90 mt-0.5">
                  WN4wvM9JYD8SLh8W • Leonard Garcia
                </p>
                <p className="text-xs text-zinc-300 mt-2 line-clamp-2">
                  High-energy cyberpunk synthwave master track with driving analog basslines, 128 BPM tempo, and generative lyrics.
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-purple-900/40 flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenSunoTrack}
                  className="flex-1 py-1.5 px-3 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1 shadow cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">tab</span>
                  <span>Browse in Tab</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenMediaSuite && onOpenMediaSuite('suno')}
                  className="p-1.5 rounded-lg bg-[#1f1633] hover:bg-[#281c42] border border-purple-500/30 text-purple-300 text-xs flex items-center justify-center cursor-pointer"
                  title="Play in Synthesizer"
                >
                  <span className="material-symbols-outlined text-base">equalizer</span>
                </button>
                <a
                  href="https://suno.com/s/WN4wvM9JYD8SLh8W"
                  target="_blank"
                  rel="noreferrer"
                  className="p-1.5 rounded-lg bg-[#1f1633] hover:bg-[#281c42] border border-purple-500/30 text-zinc-400 hover:text-white text-xs flex items-center justify-center"
                  title="Open External URL"
                >
                  <span className="material-symbols-outlined text-base">open_in_new</span>
                </a>
              </div>
            </div>

            {/* Card 4: Unified Media Studio */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-[#0c1824] via-[#09121c] to-[#080d14] border border-cyan-500/40 hover:border-cyan-400 transition-all shadow-xl relative overflow-hidden flex flex-col justify-between group">
              <div className="absolute -top-10 -right-10 w-24 h-24 bg-cyan-500/15 rounded-full blur-xl pointer-events-none group-hover:scale-150 transition-transform" />
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-cyan-600/20 border border-cyan-500/50 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition-transform shadow-lg">
                    <span className="material-symbols-outlined text-2xl">sensors</span>
                  </div>
                  <span className="text-[10px] font-mono text-cyan-300 bg-cyan-950/80 border border-cyan-500/50 px-2 py-0.5 rounded-md font-bold">
                    Live Audio Engine
                  </span>
                </div>
                <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                  Media & Synthesizer Studio
                </h3>
                <p className="text-xs font-mono text-cyan-400/90 mt-0.5">
                  Web Audio API • Dual Feed
                </p>
                <p className="text-xs text-zinc-300 mt-2 line-clamp-2">
                  Launch the full interactive audio visualizer with live oscillators, tempo controls, and embedded YouTube playlist.
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-cyan-900/40 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenMediaSuite && onOpenMediaSuite('unified')}
                  className="w-full py-1.5 px-3 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold text-xs transition-all flex items-center justify-center gap-1.5 shadow cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">play_circle</span>
                  <span>Launch Studio Suite</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Production-Grade Ecosystem Hub Connection Points */}
        <div className="w-full text-left mt-2 pt-6 border-t border-[#23263b]/70">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-amber-400 text-lg">hub</span>
              <h2 className="text-xs font-bold text-zinc-300 uppercase tracking-wider font-mono">
                Ecosystem Connection Hubs & Production Systems
              </h2>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              ● All Systems Nominal
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
            {/* 0. OmniHardware Bare-Metal Silicon & Physical Infrastructure Controller */}
            <button
              type="button"
              onClick={onOpenHardware}
              className="group p-4 rounded-2xl bg-gradient-to-br from-[#12162b] to-[#0c0d18] hover:from-[#191f3b] hover:to-[#12162b] border border-cyan-500/40 hover:border-cyan-400 transition-all text-left flex flex-col justify-between shadow-xl cursor-pointer relative overflow-hidden ring-1 ring-cyan-500/20"
            >
              <div className="absolute -top-10 -right-10 w-24 h-24 bg-cyan-500/15 rounded-full blur-xl pointer-events-none group-hover:scale-150 transition-transform" />
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-300 group-hover:scale-105 transition-transform">
                    <span className="material-symbols-outlined text-xl">dns</span>
                  </div>
                  <span className="text-[10px] font-mono text-cyan-300 bg-cyan-950/80 border border-cyan-500/50 px-2 py-0.5 rounded-md font-bold">
                    3.2 Tbps
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                  Bare-Metal Hardware
                </h3>
                <p className="text-xs text-zinc-300 mt-1 line-clamp-2">
                  AMD EPYC 192-core CPUs, 8x H100 GPUs, Xilinx FPGAs, Thales HSM Level 4 & 45kW immersion cooling.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#23263b] flex items-center justify-between text-[11px] font-mono text-cyan-400">
                <span>Manage Hardware</span>
                <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </div>
            </button>

            {/* 1. Google Financial System × The Nexus Brain Alliance */}
            <button
              type="button"
              onClick={onOpenGoogleNexus || onOpenBanking}
              className="group p-4 rounded-2xl bg-[#121526] hover:bg-[#181c33] border border-cyan-500/30 hover:border-cyan-400/80 transition-all text-left flex flex-col justify-between shadow-lg hover:shadow-cyan-950/40 cursor-pointer relative overflow-hidden"
            >
              <div className="absolute -top-12 -right-12 w-24 h-24 bg-cyan-500/10 rounded-full blur-xl pointer-events-none group-hover:scale-150 transition-transform" />
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition-transform">
                    <span className="material-symbols-outlined text-xl">hub</span>
                  </div>
                  <span className="text-[10px] font-mono text-cyan-300 bg-cyan-950/70 border border-cyan-500/40 px-2 py-0.5 rounded-md font-bold">
                    $5.43B Branch
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                  Google & Nexus Brain
                </h3>
                <p className="text-xs text-zinc-400 mt-1 line-clamp-2">
                  Neural liquidity matrix, Cloud Spanner global sync & autonomous treasury optimization.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#23263b] flex items-center justify-between text-[11px] font-mono text-cyan-400">
                <span>Access Branch</span>
                <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </div>
            </button>

            {/* House Buyer & Autonomous Acquisitions Suite */}
            <button
              type="button"
              onClick={onOpenHouseBuyer}
              className="group p-4 rounded-2xl bg-gradient-to-br from-[#121629] to-[#0c0f1c] hover:from-[#191f3a] hover:to-[#121629] border border-emerald-500/40 hover:border-emerald-400 transition-all text-left flex flex-col justify-between shadow-xl cursor-pointer relative overflow-hidden ring-1 ring-emerald-500/20"
            >
              <div className="absolute -top-10 -right-10 w-24 h-24 bg-emerald-500/15 rounded-full blur-xl pointer-events-none group-hover:scale-150 transition-transform" />
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-300 group-hover:scale-105 transition-transform">
                    <span className="material-symbols-outlined text-xl">home_work</span>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-300 bg-emerald-950/80 border border-emerald-500/50 px-2 py-0.5 rounded-md font-bold">
                    $25M Cash Ready
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                  House Buyer & Acquisitions OS
                </h3>
                <p className="text-xs text-zinc-300 mt-1 line-clamp-2">
                  Autonomous residential real estate acquisition, 70% rule underwriter, instant cash offers & 7-day escrow closings.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#23263b] flex items-center justify-between text-[11px] font-mono text-emerald-400">
                <span>Buy Houses Fast</span>
                <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </div>
            </button>

            {/* 2. Private Banking & Treasury Portal */}
            <button
              type="button"
              onClick={onOpenBanking}
              className="group p-4 rounded-2xl bg-[#141624] hover:bg-[#1c1f33] border border-[#262a42] hover:border-emerald-500/50 transition-all text-left flex flex-col justify-between shadow-lg cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform">
                    <span className="material-symbols-outlined text-xl">account_balance</span>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-2 py-0.5 rounded-md">
                    FDIC Insured
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                  First Reserve Banking
                </h3>
                <p className="text-xs text-zinc-400 mt-1 line-clamp-2">
                  Institutional multi-currency treasury, Fedwire® RTGS, ACH transfers & Base L2 sweep settlement.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#23263b] flex items-center justify-between text-[11px] font-mono text-emerald-400">
                <span>Launch Treasury</span>
                <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </div>
            </button>

            {/* 3. Base Network Web3 & AMM DEX */}
            <button
              type="button"
              onClick={onOpenBase}
              className="group p-4 rounded-2xl bg-[#141624] hover:bg-[#1c1f33] border border-[#262a42] hover:border-blue-500/50 transition-all text-left flex flex-col justify-between shadow-lg cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 group-hover:scale-105 transition-transform">
                    <span className="material-symbols-outlined text-xl">currency_exchange</span>
                  </div>
                  <span className="text-[10px] font-mono text-blue-400 bg-blue-950/60 border border-blue-500/30 px-2 py-0.5 rounded-md">
                    Base L2 Mainnet
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-blue-300 transition-colors">
                  Base Network Web3 Hub
                </h3>
                <p className="text-xs text-zinc-400 mt-1 line-clamp-2">
                  1,000 LAMBO/sec miner, LamboEthExchange AMM DEX pool, and automated token sweeps.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#23263b] flex items-center justify-between text-[11px] font-mono text-blue-400">
                <span>Deploy & Mine</span>
                <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </div>
            </button>

            {/* 4. AI Lawyer Counsel & Law Dictionary */}
            <button
              type="button"
              onClick={onOpenLawyer}
              className="group p-4 rounded-2xl bg-[#141624] hover:bg-[#1c1f33] border border-[#262a42] hover:border-amber-500/50 transition-all text-left flex flex-col justify-between shadow-lg cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform">
                    <span className="material-symbols-outlined text-xl">gavel</span>
                  </div>
                  <span className="text-[10px] font-mono text-amber-400 bg-amber-950/60 border border-amber-500/30 px-2 py-0.5 rounded-md">
                    Legal Counsel
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-amber-300 transition-colors">
                  AI Lawyer & Dictionary
                </h3>
                <p className="text-xs text-zinc-400 mt-1 line-clamp-2">
                  15,000+ term Black's Law dictionary, UCC & MPEP patent cross-indexer, and instant legal drafting.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#23263b] flex items-center justify-between text-[11px] font-mono text-amber-400">
                <span>Open Counsel</span>
                <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </div>
            </button>

            {/* 5. Business Formation & Regulatory Agency Filing Suite */}
            <button
              type="button"
              onClick={onOpenBusinessFiling}
              className="group p-4 rounded-2xl bg-[#141624] hover:bg-[#1c1f33] border border-amber-500/30 hover:border-amber-400/80 transition-all text-left flex flex-col justify-between shadow-lg cursor-pointer relative overflow-hidden"
            >
              <div className="absolute -top-12 -right-12 w-24 h-24 bg-amber-500/10 rounded-full blur-xl pointer-events-none group-hover:scale-150 transition-transform" />
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform">
                    <span className="material-symbols-outlined text-xl">domain_add</span>
                  </div>
                  <span className="text-[10px] font-mono text-amber-300 bg-amber-950/80 border border-amber-500/40 px-2 py-0.5 rounded-md font-bold">
                    All Agencies
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-amber-300 transition-colors">
                  Business Filing Suite
                </h3>
                <p className="text-xs text-zinc-400 mt-1 line-clamp-2">
                  IRS EIN (SS-4), FinCEN BOIR, SEC EDGAR CIK, Secretary of State, USPTO & D&B automated filings.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#23263b] flex items-center justify-between text-[11px] font-mono text-amber-400">
                <span>File Business</span>
                <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </div>
            </button>

            {/* 6. Modern Technology Integration Bridge (EVM, Solidity 0.8.28, UCC Art. 12 CER) */}
            <button
              type="button"
              onClick={onOpenModernBridge}
              className="group p-4 rounded-2xl bg-[#141624] hover:bg-[#1c1f33] border border-cyan-500/30 hover:border-cyan-400/80 transition-all text-left flex flex-col justify-between shadow-lg cursor-pointer relative overflow-hidden"
            >
              <div className="absolute -top-12 -right-12 w-24 h-24 bg-cyan-500/10 rounded-full blur-xl pointer-events-none group-hover:scale-150 transition-transform" />
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition-transform">
                    <span className="material-symbols-outlined text-xl">cable</span>
                  </div>
                  <span className="text-[10px] font-mono text-cyan-300 bg-cyan-950/80 border border-cyan-500/40 px-2 py-0.5 rounded-md font-bold">
                    Solidity 0.8.28
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                  Modern Tech Bridge
                </h3>
                <p className="text-xs text-zinc-400 mt-1 line-clamp-2">
                  Solidity 0.8.28+ (Osaka EVM), UCC Article 12 CERs, HMAC webhooks & direct API gateway telemetry.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#23263b] flex items-center justify-between text-[11px] font-mono text-cyan-400">
                <span>Launch Bridge</span>
                <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </div>
            </button>

            {/* 7. Out-of-Sandbox Remote Signals & Satellite Laser Mesh */}
            <button
              type="button"
              onClick={onOpenRemoteSignals}
              className="group p-4 rounded-2xl bg-gradient-to-br from-[#10142b] to-[#0a0c1a] hover:from-[#171f42] hover:to-[#10142b] border border-cyan-400/50 hover:border-cyan-300 transition-all text-left flex flex-col justify-between shadow-xl cursor-pointer relative overflow-hidden ring-1 ring-cyan-400/30"
            >
              <div className="absolute -top-10 -right-10 w-24 h-24 bg-cyan-400/20 rounded-full blur-xl pointer-events-none group-hover:scale-150 transition-transform" />
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300 group-hover:scale-105 transition-transform">
                    <span className="material-symbols-outlined text-xl">satellite_alt</span>
                  </div>
                  <span className="text-[10px] font-mono text-cyan-300 bg-cyan-950/90 border border-cyan-400/50 px-2 py-0.5 rounded-md font-bold animate-pulse">
                    Out-of-Sandbox
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                  Remote Signals & Satellites
                </h3>
                <p className="text-xs text-zinc-300 mt-1 line-clamp-2">
                  Orbital LEO satellite lasers, shortwave HF ionosphere bounce, quantum QKD, DePIN IoT & Revuelto CAN-bus telematics.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#23263b] flex items-center justify-between text-[11px] font-mono text-cyan-300">
                <span>Open Signal Hub</span>
                <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </div>
            </button>

            {/* 8. Anika Incorporated × Lamborghini (Purple Monster & $248M M&A) */}
            <button
              type="button"
              onClick={onOpenAnikaLamborghini}
              className="group p-4 rounded-2xl bg-gradient-to-br from-[#1b0d2b] to-[#0d0714] hover:from-[#26133d] hover:to-[#170a24] border border-purple-500/50 hover:border-purple-400 transition-all text-left flex flex-col justify-between shadow-xl cursor-pointer relative overflow-hidden ring-1 ring-purple-500/30 sm:col-span-2 lg:col-span-1"
            >
              <div className="absolute -top-10 -right-10 w-24 h-24 bg-purple-500/20 rounded-full blur-xl pointer-events-none group-hover:scale-150 transition-transform" />
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-400/50 flex items-center justify-center text-purple-300 group-hover:scale-105 transition-transform font-bold text-lg">
                    ⚡
                  </div>
                  <span className="text-[10px] font-mono text-purple-200 bg-purple-950/90 border border-purple-400/60 px-2 py-0.5 rounded-md font-bold">
                    $248M M&A
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-purple-300 transition-colors">
                  Anika × Lamborghini Treaty
                </h3>
                <p className="text-xs text-zinc-300 mt-1 line-clamp-2">
                  Purple Monster 1,200V powertrain, 2,040 HP Lanzador, DeepMind Gemini 3.1 AI Co-Pilot, and dealership acquisition.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-purple-900/50 flex items-center justify-between text-[11px] font-mono text-purple-300">
                <span>Open Purple Monster Suite</span>
                <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </div>
            </button>

            {/* 9. AI Smart Contract In-Chat Deployer */}
            <button
              type="button"
              onClick={onOpenSmartContractChat}
              className="group p-4 rounded-2xl bg-gradient-to-br from-[#0c142b] to-[#080d1e] hover:from-[#111f42] hover:to-[#0c142b] border border-cyan-500/50 hover:border-cyan-300 transition-all text-left flex flex-col justify-between shadow-xl cursor-pointer relative overflow-hidden ring-1 ring-cyan-500/30 sm:col-span-2 lg:col-span-1"
            >
              <div className="absolute -top-10 -right-10 w-24 h-24 bg-cyan-400/20 rounded-full blur-xl pointer-events-none group-hover:scale-150 transition-transform" />
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center text-cyan-300 group-hover:scale-105 transition-transform font-bold text-lg">
                    ⚡
                  </div>
                  <span className="text-[10px] font-mono text-cyan-200 bg-cyan-950/90 border border-cyan-400/60 px-2 py-0.5 rounded-md font-bold animate-pulse">
                    Solidity viaIR
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                  AI Smart Contract In-Chat Deployer
                </h3>
                <p className="text-xs text-zinc-300 mt-1 line-clamp-2">
                  Elena "Law Girl" Rostova conversational architect. Instant Solidity 0.8.28 compilation, EVM dispatch & live Base L2 contract deployment in chat.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-cyan-900/50 flex items-center justify-between text-[11px] font-mono text-cyan-300">
                <span>Launch In-Chat Deployer</span>
                <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </div>
            </button>

            {/* 10. Coinbase VIP Referral & Base Layer-2 Gateway */}
            <button
              type="button"
              onClick={onOpenCoinbasePortal}
              className="group p-4 rounded-2xl bg-gradient-to-br from-[#0c1836] to-[#070d1e] hover:from-[#112450] hover:to-[#0c1836] border border-blue-500/50 hover:border-blue-400 transition-all text-left flex flex-col justify-between shadow-xl cursor-pointer relative overflow-hidden ring-1 ring-blue-500/30 sm:col-span-2 lg:col-span-1"
            >
              <div className="absolute -top-10 -right-10 w-24 h-24 bg-blue-500/20 rounded-full blur-xl pointer-events-none group-hover:scale-150 transition-transform" />
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="w-9 h-9 rounded-xl bg-blue-500/20 border border-blue-400/50 flex items-center justify-center text-blue-300 group-hover:scale-105 transition-transform font-black text-lg">
                    C
                  </div>
                  <span className="text-[10px] font-mono text-blue-200 bg-blue-950/90 border border-blue-400/60 px-2 py-0.5 rounded-md font-bold">
                    ZNY2NZL
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-blue-300 transition-colors">
                  Coinbase VIP Portal
                </h3>
                <p className="text-xs text-zinc-300 mt-1 line-clamp-2">
                  Leonard Garcia official referral link. Zero gas Base L2 on-ramp, crypto signup bonus, and direct treasury wallet ingress.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-blue-900/50 flex items-center justify-between text-[11px] font-mono text-blue-300">
                <span>Join Coinbase (VIP)</span>
                <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </div>
            </button>

            {/* 11. Google AI Studio Applet Live Preview */}
            <button
              type="button"
              onClick={onOpenAiStudioPreview}
              className="group p-4 rounded-2xl bg-gradient-to-br from-[#1d1538] to-[#0f0b1e] hover:from-[#291e50] hover:to-[#1d1538] border border-indigo-500/50 hover:border-indigo-400 transition-all text-left flex flex-col justify-between shadow-xl cursor-pointer relative overflow-hidden ring-1 ring-indigo-500/30 sm:col-span-2 lg:col-span-1"
            >
              <div className="absolute -top-10 -right-10 w-24 h-24 bg-indigo-500/20 rounded-full blur-xl pointer-events-none group-hover:scale-150 transition-transform" />
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-400/50 flex items-center justify-center text-indigo-300 group-hover:scale-105 transition-transform">
                    <span className="material-symbols-outlined text-xl">auto_awesome</span>
                  </div>
                  <span className="text-[10px] font-mono text-indigo-200 bg-indigo-950/90 border border-indigo-400/60 px-2 py-0.5 rounded-md font-bold">
                    7924344e
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-indigo-300 transition-colors">
                  AI Studio Live Preview
                </h3>
                <p className="text-xs text-zinc-300 mt-1 line-clamp-2">
                  Official Google AI Studio deployment environment. Inspect live preview parameter ?showPreview=true and deployment state.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-indigo-900/50 flex items-center justify-between text-[11px] font-mono text-indigo-300">
                <span>View Applet Preview</span>
                <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </div>
            </button>

            {/* 12. Jumpstr Institutional Mesh (23 Nodes Telemetry & Intent Engine) */}
            <button
              type="button"
              onClick={() => onOpenJumpstrMesh && onOpenJumpstrMesh('Mesh')}
              className="group p-4 rounded-2xl bg-gradient-to-br from-[#0c1f2e] to-[#061018] hover:from-[#11314a] hover:to-[#0c1f2e] border border-cyan-500/50 hover:border-cyan-400 transition-all text-left flex flex-col justify-between shadow-xl cursor-pointer relative overflow-hidden ring-1 ring-cyan-500/30 sm:col-span-2 lg:col-span-1"
            >
              <div className="absolute -top-10 -right-10 w-24 h-24 bg-cyan-500/20 rounded-full blur-xl pointer-events-none group-hover:scale-150 transition-transform" />
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center text-cyan-300 group-hover:scale-105 transition-transform font-black text-sm">
                    J
                  </div>
                  <span className="text-[10px] font-mono text-cyan-200 bg-cyan-950/90 border border-cyan-400/60 px-2 py-0.5 rounded-md font-bold">
                    23 Nodes • 25.7T
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                  Jumpstr Mesh OS
                </h3>
                <p className="text-xs text-zinc-300 mt-1 line-clamp-2">
                  Central banks, Fedwire, CHIPS, DTCC, USPTO, and Canton DLT fabric. Live telemetry and intent runner.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-cyan-900/50 flex items-center justify-between text-[11px] font-mono text-cyan-300">
                <span>Open Institution Mesh</span>
                <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </div>
            </button>

            {/* 13. Publish & Deploy Application */}
            <button
              type="button"
              onClick={onOpenPublishApp}
              className="group p-4 rounded-2xl bg-gradient-to-br from-[#0e271f] to-[#071712] hover:from-[#153f32] hover:to-[#0e271f] border border-emerald-500/50 hover:border-emerald-400 transition-all text-left flex flex-col justify-between shadow-xl cursor-pointer relative overflow-hidden ring-1 ring-emerald-500/30 sm:col-span-2 lg:col-span-1"
            >
              <div className="absolute -top-10 -right-10 w-24 h-24 bg-emerald-500/20 rounded-full blur-xl pointer-events-none group-hover:scale-150 transition-transform" />
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-emerald-300 group-hover:scale-105 transition-transform">
                    <span className="material-symbols-outlined text-xl">cloud_upload</span>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-200 bg-emerald-950/90 border border-emerald-400/60 px-2 py-0.5 rounded-md font-bold">
                    CLOUD RUN
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                  Publish & Deploy
                </h3>
                <p className="text-xs text-zinc-300 mt-1 line-clamp-2">
                  Publish application updates, inspect live Cloud Run preview URLs, trigger container sync, and share links.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-emerald-900/50 flex items-center justify-between text-[11px] font-mono text-emerald-300">
                <span>Publish App</span>
                <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};