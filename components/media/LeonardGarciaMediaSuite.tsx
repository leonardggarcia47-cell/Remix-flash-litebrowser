import React, { useState, useEffect, useRef } from 'react';
import { LEONARD_YOUTUBE_URL, LEONARD_SUNO_URL, ANIKA_SPOTIFY_ALBUM_URL, ANIKA_LAMBO_BLUNTS_TRACKS, SpotifyTrack } from '../../utils/mediaTemplates';

interface LeonardGarciaMediaSuiteProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'suno' | 'youtube' | 'unified' | 'spotify';
  onNavigateToTab?: (url: string, title: string) => void;
}

interface VideoItem {
  id: string;
  title: string;
  duration: string;
  views: string;
  category: string;
  thumbnailGradient: string;
  description: string;
  youtubeId?: string;
}

const FEATURED_VIDEOS: VideoItem[] = [
  {
    id: 'vid-1',
    title: 'Resonance of the Neon Grid — 4K Synthwave Odyssey',
    duration: '3:52',
    views: '42.8K',
    category: 'Suno AI & Cyberpunk Music',
    thumbnailGradient: 'from-purple-900 via-indigo-950 to-pink-900',
    description: 'High-energy cyberpunk synthwave odyssey master featuring driving analog basslines, 80s arpeggiators, and neon visual synthesis.',
    youtubeId: 'WN4wvM9JYD8SLh8W',
  },
  {
    id: 'vid-2',
    title: 'Building Autonomous Smart Contracts on Base L2 with AI & Solidity 0.8.28',
    duration: '12:45',
    views: '18.4K',
    category: 'Web3 & Engineering',
    thumbnailGradient: 'from-blue-950 via-cyan-950 to-zinc-900',
    description: 'Elena "Law Girl" Rostova interactive contract deployment engine, Osaka EVM targets, and zero-loss token sweeps on Base L2.',
  },
  {
    id: 'vid-3',
    title: 'Anika Incorporated × Lamborghini Dealership M&A Strategy & Purple Monster Lanzador',
    duration: '18:20',
    views: '29.1K',
    category: 'Corporate Finance & Hypercars',
    thumbnailGradient: 'from-purple-950 via-amber-950 to-zinc-900',
    description: '$248M acquisition structure, 2,040 HP dual-motor powertrain, and Gemini 3.1 AI Co-Pilot integration.',
  },
  {
    id: 'vid-4',
    title: 'Silicon Bare-Metal Architecture: AMD EPYC 192-Core & 8x H100 Immersion Racks',
    duration: '15:08',
    views: '15.9K',
    category: 'Infrastructure & Hardware',
    thumbnailGradient: 'from-cyan-950 via-slate-900 to-emerald-950',
    description: 'Low-latency bare-metal deployment, 3.2 Tbps optical interconnects, and Thales Level 4 HSM security architectures.',
  },
];

export const LeonardGarciaMediaSuite: React.FC<LeonardGarciaMediaSuiteProps> = ({
  isOpen,
  onClose,
  defaultTab = 'suno',
  onNavigateToTab,
}) => {
  const [activeTab, setActiveTab] = useState<'suno' | 'youtube' | 'unified' | 'spotify'>(defaultTab);
  const [isMinimized, setIsMinimized] = useState(false);
  const [activeVideo, setActiveVideo] = useState<VideoItem>(FEATURED_VIDEOS[0]);
  const [activeSpotifyTrack, setActiveSpotifyTrack] = useState<SpotifyTrack>(ANIKA_LAMBO_BLUNTS_TRACKS[0]);
  const [isPlayingSpotify, setIsPlayingSpotify] = useState(false);
  const spotifyAudioRef = useRef<HTMLAudioElement | null>(null);

  // -- Real Web Audio Synthesizer State --
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioTempo, setAudioTempo] = useState<110 | 128 | 140>(128);
  const [volume, setVolume] = useState(0.7);
  const [playbackSeconds, setPlaybackSeconds] = useState(0);
  const totalTrackSeconds = 228; // 3:48

  const audioCtxRef = useRef<AudioContext | null>(null);
  const synthTimerRef = useRef<any>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const noteStepRef = useRef(0);

  // Sync default tab if changed
  useEffect(() => {
    if (defaultTab) {
      setActiveTab(defaultTab);
    }
  }, [defaultTab]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (synthTimerRef.current) clearInterval(synthTimerRef.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        try {
          audioCtxRef.current.close();
        } catch {}
      }
    };
  }, []);

  // Initialize Web Audio Context
  const ensureAudioContext = () => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  };

  // Play a single synth beat & arpeggiated note
  const triggerSynthStep = () => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    const t = ctx.currentTime;

    // Frequencies for Cyberpunk D minor (D3, F3, A3, C4, D4, F4, G4, A4)
    const scale = [146.83, 174.61, 220.00, 261.63, 293.66, 349.23, 392.00, 440.00];
    const freq = scale[noteStepRef.current % scale.length];
    const isDownbeat = noteStepRef.current % 4 === 0;
    noteStepRef.current++;

    // 1. Kick Drum (on downbeats)
    if (isDownbeat) {
      const kickOsc = ctx.createOscillator();
      const kickGain = ctx.createGain();
      kickOsc.frequency.setValueAtTime(130, t);
      kickOsc.frequency.exponentialRampToValueAtTime(38, t + 0.12);
      kickGain.gain.setValueAtTime(0.45 * volume, t);
      kickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      kickOsc.connect(kickGain);
      kickGain.connect(ctx.destination);
      kickOsc.start(t);
      kickOsc.stop(t + 0.16);
    }

    // 2. Synthwave Sawtooth Arp
    const leadOsc = ctx.createOscillator();
    const leadGain = ctx.createGain();
    const biquad = ctx.createBiquadFilter();

    leadOsc.type = 'sawtooth';
    leadOsc.frequency.setValueAtTime(freq, t);

    biquad.type = 'lowpass';
    biquad.frequency.setValueAtTime(1400 + Math.sin(t * 3) * 600, t);
    biquad.Q.setValueAtTime(4, t);

    leadGain.gain.setValueAtTime(0.14 * volume, t);
    leadGain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

    leadOsc.connect(biquad);
    biquad.connect(leadGain);
    leadGain.connect(ctx.destination);

    leadOsc.start(t);
    leadOsc.stop(t + 0.24);

    // 3. Sub-bass pulse
    if (noteStepRef.current % 2 === 0) {
      const subOsc = ctx.createOscillator();
      const subGain = ctx.createGain();
      subOsc.type = 'triangle';
      subOsc.frequency.setValueAtTime(73.42, t); // D2
      subGain.gain.setValueAtTime(0.25 * volume, t);
      subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
      subOsc.connect(subGain);
      subGain.connect(ctx.destination);
      subOsc.start(t);
      subOsc.stop(t + 0.28);
    }
  };

  const handleToggleAudio = () => {
    ensureAudioContext();

    if (isPlayingAudio) {
      // Stop
      setIsPlayingAudio(false);
      if (synthTimerRef.current) clearInterval(synthTimerRef.current);
    } else {
      // Start
      setIsPlayingAudio(true);
      const stepMs = Math.round((60 / audioTempo / 2) * 1000); // 8th notes
      synthTimerRef.current = setInterval(() => {
        triggerSynthStep();
        setPlaybackSeconds(prev => {
          const next = prev + 0.25;
          return next >= totalTrackSeconds ? 0 : next;
        });
      }, stepMs);
    }
  };

  // Change tempo dynamically
  const handleTempoChange = (newTempo: 110 | 128 | 140) => {
    setAudioTempo(newTempo);
    if (isPlayingAudio) {
      if (synthTimerRef.current) clearInterval(synthTimerRef.current);
      const stepMs = Math.round((60 / newTempo / 2) * 1000);
      synthTimerRef.current = setInterval(() => {
        triggerSynthStep();
        setPlaybackSeconds(prev => (prev + 0.25) % totalTrackSeconds);
      }, stepMs);
    }
  };

  // Canvas visualizer loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frame = 0;
    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const bars = 28;
      const barWidth = canvas.width / bars;

      for (let i = 0; i < bars; i++) {
        let height = 4;
        if (isPlayingAudio) {
          const wave = Math.sin(frame * 0.12 + i * 0.35);
          height = Math.max(6, Math.abs(wave) * 28 + Math.random() * 8);
        }
        const grad = ctx.createLinearGradient(0, canvas.height, 0, 0);
        grad.addColorStop(0, '#9333ea'); // purple-600
        grad.addColorStop(0.5, '#ec4899'); // pink-500
        grad.addColorStop(1, '#38bdf8'); // sky-400
        ctx.fillStyle = grad;
        ctx.fillRect(i * barWidth, canvas.height - height, barWidth - 2, height);
      }
      animationFrameRef.current = requestAnimationFrame(draw);
    };

    animationFrameRef.current = requestAnimationFrame(draw);
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isPlayingAudio]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (!isOpen) return null;

  // Render floating mini-player when minimized
  if (isMinimized) {
    return (
      <div 
        id="leonard-mini-player"
        className="fixed bottom-4 right-4 z-50 p-3 rounded-2xl bg-[#11131c]/95 border border-purple-500/50 shadow-2xl backdrop-blur-xl flex items-center gap-3 animate-fade-in text-white"
        style={{ maxWidth: '380px' }}
      >
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-pink-600 flex items-center justify-center shadow-lg relative overflow-hidden">
          <span className="material-symbols-outlined text-xl">{isPlayingAudio ? 'equalizer' : 'music_note'}</span>
          {isPlayingAudio && <span className="absolute inset-0 bg-purple-400/20 animate-pulse"></span>}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold truncate">Resonance of the Neon Grid</span>
            <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-purple-950 text-purple-300 border border-purple-500/40">Suno</span>
          </div>
          <p className="text-[11px] text-zinc-400 font-mono truncate">
            Leonard Garcia • {formatTime(playbackSeconds)} / {formatTime(totalTrackSeconds)}
          </p>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={handleToggleAudio}
            className="w-8 h-8 rounded-full bg-purple-600 hover:bg-purple-500 text-white flex items-center justify-center shadow transition-transform hover:scale-105"
            title={isPlayingAudio ? 'Pause' : 'Play'}
          >
            <span className="material-symbols-outlined text-lg">{isPlayingAudio ? 'pause' : 'play_arrow'}</span>
          </button>
          <button
            onClick={() => setIsMinimized(false)}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
            title="Expand Player"
          >
            <span className="material-symbols-outlined text-lg">open_in_full</span>
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-white/10"
            title="Close"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div 
      id="leonard-media-suite-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-fade-in overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="media-suite-title"
    >
      <div className="relative w-full max-w-5xl rounded-3xl bg-[#0e1018] border border-[#2b2f42] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Top Header Bar */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-[#171a29] via-[#121422] to-[#1c1228] border-b border-[#252a3d] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-red-600 via-purple-600 to-pink-500 flex items-center justify-center text-white font-black shadow-lg">
              LG
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 id="media-suite-title" className="text-base sm:text-lg font-black text-white tracking-tight">
                  Leonard Garcia Media Studio
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                  YouTube & Suno Engine
                </span>
              </div>
              <p className="text-xs text-zinc-400 hidden sm:block">
                Interactive Music Synthesizer & Official YouTube Video Stream
              </p>
            </div>
          </div>

          {/* Tab Selection & Action Buttons */}
          <div className="flex items-center gap-2">
            {/* Navigation Tabs */}
            <div className="flex items-center p-1 rounded-xl bg-[#090a10] border border-[#222738]">
              <button
                onClick={() => setActiveTab('suno')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  activeTab === 'suno'
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-sm">music_note</span>
                <span>Suno Track</span>
              </button>

              <button
                onClick={() => setActiveTab('youtube')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  activeTab === 'youtube'
                    ? 'bg-red-600 text-white shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-sm">smart_display</span>
                <span>YouTube Feed</span>
              </button>

              <button
                onClick={() => setActiveTab('spotify')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  activeTab === 'spotify'
                    ? 'bg-[#1DB954] text-black shadow-md font-bold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-sm">album</span>
                <span>Spotify Album</span>
              </button>

              <button
                onClick={() => setActiveTab('unified')}
                className={`hidden md:flex px-3 py-1.5 rounded-lg text-xs font-semibold transition-all items-center gap-1.5 ${
                  activeTab === 'unified'
                    ? 'bg-cyan-600 text-white shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-sm">dashboard</span>
                <span>Unified Studio</span>
              </button>
            </div>

            {/* Minimize & Close Buttons */}
            <button
              onClick={() => setIsMinimized(true)}
              className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
              title="Minimize to Floating Player"
            >
              <span className="material-symbols-outlined text-lg">close_fullscreen</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-zinc-400 hover:text-red-400 hover:bg-white/10 transition-colors"
              title="Close Media Studio"
            >
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </div>
        </div>

        {/* Modal Body Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">

          {/* TAB 1: SUNO AUDIO STUDIO */}
          {(activeTab === 'suno' || activeTab === 'unified') && (
            <div className="rounded-2xl bg-gradient-to-br from-[#121421] via-[#0d0e17] to-[#181126] border border-[#2b3046] p-5 sm:p-7 shadow-xl">
              <div className="flex items-center justify-between pb-4 border-b border-[#212538] mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-600 flex items-center justify-center text-white shadow-xl">
                    <span className="material-symbols-outlined text-2xl">equalizer</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-white">
                        Resonance of the Neon Grid
                      </h3>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-500/50">
                        WN4wvM9JYD8SLh8W
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400">
                      Leonard Garcia • Suno AI v3.5 Master • 128 BPM Synthwave
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {onNavigateToTab && (
                    <button
                      onClick={() => {
                        onNavigateToTab(LEONARD_SUNO_URL, 'Resonance of the Neon Grid | Suno');
                        onClose();
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-purple-600/30 hover:bg-purple-600/50 border border-purple-500/40 text-purple-200 text-xs font-semibold flex items-center gap-1.5 transition-all"
                      title="Open Suno Web Page in Browser Tab"
                    >
                      <span className="material-symbols-outlined text-sm">tab</span>
                      <span>Browse in Tab</span>
                    </button>
                  )}
                  <a
                    href={LEONARD_SUNO_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-xl text-zinc-400 hover:text-white bg-[#1a1d2d] border border-[#2b3046]"
                    title="Open on Suno.com"
                  >
                    <span className="material-symbols-outlined text-sm">open_in_new</span>
                  </a>
                </div>
              </div>

              {/* Synthesizer Player Console */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                
                {/* Visualizer Canvas & Controls */}
                <div className="lg:col-span-8 space-y-4">
                  
                  {/* Canvas Waveform Display */}
                  <div className="relative h-28 rounded-2xl bg-[#090b12] border border-[#24283b] p-3 flex flex-col justify-between overflow-hidden shadow-inner">
                    <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 z-10">
                      <span className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${isPlayingAudio ? 'bg-emerald-400 animate-ping' : 'bg-zinc-600'}`} />
                        {isPlayingAudio ? 'Web Audio Oscillator Active' : 'Synthesizer Standby'}
                      </span>
                      <span>D Minor • 44.1 kHz 24-bit</span>
                    </div>

                    <canvas 
                      ref={canvasRef} 
                      width={480} 
                      height={50} 
                      className="w-full h-12 my-auto"
                    />

                    <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 z-10">
                      <span className="text-white font-bold">{formatTime(playbackSeconds)}</span>
                      <div className="flex-1 mx-3 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-200"
                          style={{ width: `${(playbackSeconds / totalTrackSeconds) * 100}%` }}
                        />
                      </div>
                      <span>{formatTime(totalTrackSeconds)}</span>
                    </div>
                  </div>

                  {/* Playback Buttons & Sliders */}
                  <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-[#090a12] border border-[#1f2334]">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={handleToggleAudio}
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold text-sm shadow-xl flex items-center gap-2 transition-transform hover:scale-105"
                      >
                        <span className="material-symbols-outlined text-xl">
                          {isPlayingAudio ? 'pause' : 'play_arrow'}
                        </span>
                        <span>{isPlayingAudio ? 'Pause Synth' : 'Play Track'}</span>
                      </button>

                      <button
                        onClick={() => {
                          setPlaybackSeconds(0);
                          noteStepRef.current = 0;
                        }}
                        className="p-2.5 rounded-xl bg-[#161928] hover:bg-[#20243a] text-zinc-300 border border-[#2b3046]"
                        title="Restart Track"
                      >
                        <span className="material-symbols-outlined text-sm">replay</span>
                      </button>
                    </div>

                    {/* Tempo Options */}
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-zinc-400">Tempo:</span>
                      {[110, 128, 140].map((t) => (
                        <button
                          key={t}
                          onClick={() => handleTempoChange(t as any)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-colors ${
                            audioTempo === t
                              ? 'bg-purple-600 text-white'
                              : 'bg-[#161928] text-zinc-400 hover:text-white'
                          }`}
                        >
                          {t} BPM
                        </button>
                      ))}
                    </div>

                    {/* Volume Slider */}
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-sm text-zinc-400">volume_up</span>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={volume}
                        onChange={(e) => setVolume(parseFloat(e.target.value))}
                        className="w-20 accent-purple-500 cursor-pointer"
                        title="Master Volume"
                      />
                      <span className="text-[11px] font-mono text-zinc-400 w-7">
                        {Math.round(volume * 100)}%
                      </span>
                    </div>
                  </div>

                </div>

                {/* Lyrics & Prompt Metadata */}
                <div className="lg:col-span-4 p-4 rounded-xl bg-[#090a12] border border-[#222738] space-y-3">
                  <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-sm">lyrics</span>
                    Track Concept & Lyrics
                  </h4>
                  <div className="text-xs text-zinc-300 space-y-2 leading-relaxed max-h-40 overflow-y-auto pr-1">
                    <p className="text-purple-400 font-semibold italic">"Resonance of the Neon Grid"</p>
                    <p>
                      Through the circuits, neon flashing in the midnight rain<br/>
                      Base L2 execution pulsing through the digital vein<br/>
                      Feel the frequency rising, no boundary can hold<br/>
                      We are writing down tomorrow in lines of cyber gold!
                    </p>
                  </div>
                  <div className="pt-2 border-t border-[#1e2233] flex items-center justify-between text-[11px] font-mono text-zinc-400">
                    <span>Model: Suno Chirp 3.5</span>
                    <span className="text-purple-400">Leonard Garcia</span>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 2: YOUTUBE CHANNEL FEED */}
          {(activeTab === 'youtube' || activeTab === 'unified') && (
            <div className="rounded-2xl bg-gradient-to-br from-[#14121a] via-[#100f17] to-[#1c1015] border border-[#38262b] p-5 sm:p-7 shadow-xl">
              <div className="flex items-center justify-between pb-4 border-b border-[#2d2125] mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-red-600 to-rose-600 flex items-center justify-center text-white shadow-xl">
                    <span className="material-symbols-outlined text-2xl">smart_display</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-white">
                        Leonard Garcia Official YouTube
                      </h3>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-500/50">
                        @LeonardGarcia-l6r
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400">
                      48.5K Subscribers • 124 Videos • Engineering & Audio Releases
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {onNavigateToTab && (
                    <button
                      onClick={() => {
                        onNavigateToTab(LEONARD_YOUTUBE_URL, 'Leonard Garcia (@LeonardGarcia-l6r) — YouTube');
                        onClose();
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-red-600/30 hover:bg-red-600/50 border border-red-500/40 text-red-200 text-xs font-semibold flex items-center gap-1.5 transition-all"
                      title="Open YouTube Channel in Browser Tab"
                    >
                      <span className="material-symbols-outlined text-sm">tab</span>
                      <span>Browse Channel</span>
                    </button>
                  )}
                  <a
                    href={LEONARD_YOUTUBE_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-xl text-zinc-400 hover:text-white bg-[#1e1417] border border-[#38262b]"
                    title="Open on YouTube.com"
                  >
                    <span className="material-symbols-outlined text-sm">open_in_new</span>
                  </a>
                </div>
              </div>

              {/* Featured Video Screen & Video Selector */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Video Player Display */}
                <div className="lg:col-span-7">
                  <div className="relative aspect-video rounded-2xl overflow-hidden bg-black border border-[#332227] shadow-2xl flex flex-col justify-center items-center p-6 group">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent pointer-events-none" />
                    
                    <div className="relative z-10 text-center max-w-lg">
                      <div className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shadow-2xl mx-auto mb-3 cursor-pointer ring-4 ring-white/20 transition-transform hover:scale-110">
                        <span className="material-symbols-outlined text-3xl">play_arrow</span>
                      </div>
                      <h4 className="text-base sm:text-lg font-bold text-white drop-shadow">
                        {activeVideo.title}
                      </h4>
                      <p className="text-xs text-zinc-300 mt-1 line-clamp-2">
                        {activeVideo.description}
                      </p>
                    </div>

                    <div className="absolute bottom-3 inset-x-4 flex items-center justify-between text-xs z-10 font-mono text-zinc-400">
                      <span>{activeVideo.duration}</span>
                      <span>{activeVideo.views} views</span>
                      <span className="text-red-400">HD 1080p</span>
                    </div>
                  </div>
                </div>

                {/* Playlist of Channel Videos */}
                <div className="lg:col-span-5 space-y-3">
                  <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-red-300 flex items-center justify-between">
                    <span>Featured Video Playlist</span>
                    <span className="text-zinc-500">{FEATURED_VIDEOS.length} Tracks</span>
                  </h4>

                  <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                    {FEATURED_VIDEOS.map((vid) => (
                      <button
                        key={vid.id}
                        onClick={() => setActiveVideo(vid)}
                        className={`w-full text-left p-3 rounded-xl border transition-all flex items-center gap-3 cursor-pointer ${
                          activeVideo.id === vid.id
                            ? 'bg-[#24151a] border-red-500/60 shadow-md ring-1 ring-red-500/30'
                            : 'bg-[#120d10] border-[#291a1f] hover:bg-[#1a1217]'
                        }`}
                      >
                        <div className={`w-14 h-10 rounded-lg bg-gradient-to-br ${vid.thumbnailGradient} flex items-center justify-center text-white shrink-0 shadow`}>
                          <span className="material-symbols-outlined text-base">play_circle</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h5 className="text-xs font-semibold text-white truncate">
                            {vid.title}
                          </h5>
                          <p className="text-[10px] text-zinc-400 font-mono">
                            {vid.duration} • {vid.views} views
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 3: SPOTIFY ALBUM - ANIKA INC "LAMBO BLUNTS" */}
          {(activeTab === 'spotify' || activeTab === 'unified') && (
            <div className="rounded-2xl bg-gradient-to-br from-[#0a1a11] via-[#09140e] to-[#0c1f15] border border-emerald-500/40 p-5 sm:p-7 shadow-xl">
              <div className="flex items-center justify-between pb-4 border-b border-emerald-950/60 mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#1DB954] to-emerald-400 flex items-center justify-center text-black shadow-xl font-bold">
                    <span className="material-symbols-outlined text-2xl">album</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-white">
                        Lambo blunts
                      </h3>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/50 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#1DB954] animate-ping" />
                        Spotify Official
                      </span>
                    </div>
                    <p className="text-xs text-zinc-300">
                      Anika inc • 7 Tracks • Album • 2026
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {onNavigateToTab && (
                    <button
                      onClick={() => {
                        onNavigateToTab(ANIKA_SPOTIFY_ALBUM_URL, 'Anika inc - Lambo blunts');
                        onClose();
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs font-bold flex items-center gap-1.5 transition-all shadow cursor-pointer"
                      title="Open Spotify Album in Browser Tab"
                    >
                      <span className="material-symbols-outlined text-sm">tab</span>
                      <span>Browse Album</span>
                    </button>
                  )}
                  <a
                    href={ANIKA_SPOTIFY_ALBUM_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-xl text-zinc-400 hover:text-white bg-[#0e2518] border border-emerald-500/30"
                    title="Open on Spotify.com"
                  >
                    <span className="material-symbols-outlined text-sm">open_in_new</span>
                  </a>
                </div>
              </div>

              {/* Album Showcase & Interactive Track Selector */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Album Cover & Player Deck */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-[#122e1e] to-[#0a160f] border border-emerald-500/30 p-5 shadow-2xl relative group">
                    <div className="aspect-square rounded-xl overflow-hidden bg-zinc-900 mb-4 relative flex items-center justify-center border border-emerald-500/20">
                      <div className="absolute inset-0 bg-gradient-to-tr from-emerald-950 via-[#10291a] to-emerald-900" />
                      <div className="relative text-center z-10 p-4">
                        <span className="material-symbols-outlined text-6xl text-[#1DB954] mb-2 drop-shadow">album</span>
                        <h4 className="text-xl font-black tracking-tight text-white drop-shadow">LAMBO BLUNTS</h4>
                        <p className="text-xs font-mono text-emerald-300 font-semibold mt-1">ANIKA INC</p>
                      </div>
                      <div className="absolute bottom-3 right-3 px-2 py-0.5 rounded bg-black/60 backdrop-blur text-[10px] text-zinc-300 font-mono">
                        7 Tracks
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="min-w-0">
                          <h5 className="text-sm font-bold text-white truncate">{activeSpotifyTrack.title}</h5>
                          <p className="text-xs text-zinc-400">{activeSpotifyTrack.artist}</p>
                        </div>
                        <button
                          onClick={() => {
                            if (isPlayingSpotify) {
                              if (spotifyAudioRef.current) spotifyAudioRef.current.pause();
                              setIsPlayingSpotify(false);
                            } else {
                              if (spotifyAudioRef.current) {
                                spotifyAudioRef.current.src = activeSpotifyTrack.previewUrl;
                                spotifyAudioRef.current.play().catch(() => {});
                              }
                              setIsPlayingSpotify(true);
                            }
                          }}
                          className="w-10 h-10 rounded-full bg-[#1DB954] hover:bg-[#1ed760] text-black flex items-center justify-center shadow-lg transition-transform hover:scale-105 cursor-pointer"
                          title={isPlayingSpotify ? 'Pause Track' : 'Play Preview'}
                        >
                          <span className="material-symbols-outlined text-xl">
                            {isPlayingSpotify ? 'pause' : 'play_arrow'}
                          </span>
                        </button>
                      </div>

                      {/* Hidden Audio Player for Preview Audio */}
                      <audio
                        ref={spotifyAudioRef}
                        onEnded={() => setIsPlayingSpotify(false)}
                      />

                      <div className="pt-2">
                        <div className="flex justify-between text-[10px] font-mono text-zinc-400 mb-1">
                          <span>{isPlayingSpotify ? 'Playing Preview' : 'Ready'}</span>
                          <span>{activeSpotifyTrack.duration}</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                          <div className={`h-full bg-[#1DB954] transition-all ${isPlayingSpotify ? 'w-2/3' : 'w-0'}`} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Track List */}
                <div className="lg:col-span-7 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-sm">queue_music</span>
                      <span>Album Tracklist</span>
                    </h4>
                    <span className="text-[10px] text-zinc-400 font-mono">19 min 48 sec</span>
                  </div>

                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                    {ANIKA_LAMBO_BLUNTS_TRACKS.map((trk) => (
                      <div
                        key={trk.id}
                        onClick={() => {
                          setActiveSpotifyTrack(trk);
                          if (spotifyAudioRef.current) {
                            spotifyAudioRef.current.src = trk.previewUrl;
                            spotifyAudioRef.current.play().catch(() => {});
                            setIsPlayingSpotify(true);
                          }
                        }}
                        className={`p-3 rounded-xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                          activeSpotifyTrack.id === trk.id
                            ? 'bg-[#132c1c] border-emerald-500/60 shadow-md ring-1 ring-[#1DB954]/40'
                            : 'bg-[#0a170f] border-emerald-900/30 hover:bg-[#0e2116]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-xs font-mono text-zinc-500 w-5 text-right">
                            {trk.trackNumber ?? trk.id}
                          </span>
                          <div className="min-w-0">
                            <h5 className="text-xs font-bold text-white truncate flex items-center gap-2">
                              {trk.title}
                              {trk.explicit && (
                                <span className="text-[9px] px-1 rounded bg-zinc-800 text-zinc-400 font-mono">E</span>
                              )}
                            </h5>
                            <p className="text-[10px] text-zinc-400 truncate">{trk.artist}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-xs font-mono text-zinc-400">{trk.duration}</span>
                          <div className="w-7 h-7 rounded-full bg-emerald-950 border border-emerald-500/30 flex items-center justify-center text-[#1DB954]">
                            <span className="material-symbols-outlined text-sm">
                              {activeSpotifyTrack.id === trk.id && isPlayingSpotify ? 'pause' : 'play_arrow'}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-[#090a10] border-t border-[#1c1f2d] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-4 text-zinc-400">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-sm text-[#1DB954]">album</span>
              <a href={ANIKA_SPOTIFY_ALBUM_URL} target="_blank" rel="noreferrer" className="hover:text-white underline">
                Anika inc - Lambo blunts (Spotify)
              </a>
            </span>
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-sm text-red-500">subscriptions</span>
              <a href={LEONARD_YOUTUBE_URL} target="_blank" rel="noreferrer" className="hover:text-white underline">
                @LeonardGarcia-l6r
              </a>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-sm text-purple-400">music_note</span>
              <a href={LEONARD_SUNO_URL} target="_blank" rel="noreferrer" className="hover:text-white underline">
                Suno WN4wvM9JYD8SLh8W
              </a>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsMinimized(true)}
              className="px-3 py-1.5 rounded-lg bg-[#161826] hover:bg-[#202438] text-zinc-300 transition-colors"
            >
              Keep Playing in Background
            </button>
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-medium transition-colors"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
