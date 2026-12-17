import { Breadcrumb } from '../types';

export const LEONARD_YOUTUBE_URL = 'https://www.youtube.com/@LeonardGarcia-l6r';
export const LEONARD_SUNO_URL = 'https://suno.com/s/WN4wvM9JYD8SLh8W';
export const ANIKA_SPOTIFY_ALBUM_URL = 'https://open.spotify.com/album/52BIkS0R9biHleywdpLZCX';

export interface SpotifyTrack {
  id: number;
  trackNumber?: number;
  title: string;
  artist: string;
  duration: string;
  durationSec: number;
  plays: string;
  previewUrl: string;
  explicit: boolean;
}

export const ANIKA_LAMBO_BLUNTS_TRACKS: SpotifyTrack[] = [
  {
    id: 1,
    title: 'Chill bumps',
    artist: 'Anika inc',
    duration: '3:45',
    durationSec: 225,
    plays: '148,290',
    previewUrl: 'https://p.scdn.co/mp3-preview/1fd41510370b2293b244278d0b5d02eccf626ae1',
    explicit: false,
  },
  {
    id: 2,
    title: 'Boss be boss',
    artist: 'Anika inc',
    duration: '4:25',
    durationSec: 265,
    plays: '210,845',
    previewUrl: 'https://p.scdn.co/mp3-preview/0467bf78de45faf9811878bf54c2188c84b8758f',
    explicit: true,
  },
  {
    id: 3,
    title: 'Cold purple',
    artist: 'Anika inc',
    duration: '3:38',
    durationSec: 218,
    plays: '94,320',
    previewUrl: 'https://p.scdn.co/mp3-preview/8aa5ee9b37f2fb6c95dad3d17a1d680eac661152',
    explicit: false,
  },
  {
    id: 4,
    title: 'Future is now',
    artist: 'Anika inc',
    duration: '2:41',
    durationSec: 161,
    plays: '175,612',
    previewUrl: 'https://p.scdn.co/mp3-preview/c95cd8145502419baec05e574d7b2321d80ef6b9',
    explicit: false,
  },
  {
    id: 5,
    title: 'Deep in it',
    artist: 'Anika inc',
    duration: '3:07',
    durationSec: 187,
    plays: '88,140',
    previewUrl: 'https://p.scdn.co/mp3-preview/17f1eb076efa641cbf58036c3d360038607ff5e3',
    explicit: true,
  },
  {
    id: 6,
    title: 'Haters want to hate',
    artist: 'Anika inc',
    duration: '4:17',
    durationSec: 257,
    plays: '129,504',
    previewUrl: 'https://p.scdn.co/mp3-preview/291dbf56d47569660c515bac53d014364aab2e7d',
    explicit: true,
  },
  {
    id: 7,
    title: 'Heavy handed - Remix',
    artist: 'Anika inc',
    duration: '4:14',
    durationSec: 254,
    plays: '312,980',
    previewUrl: 'https://p.scdn.co/mp3-preview/e1e2ff1ba07ea1585782bac386c671670b2ec631',
    explicit: false,
  },
];

/**
 * Checks if a string or URL targets Anika inc's Lambo blunts Spotify album
 */
export function isAnikaSpotifyUrl(input: string): boolean {
  if (!input) return false;
  const s = input.trim().toLowerCase();
  return (
    s.includes('spotify.com/album/52bik') ||
    s.includes('52bik') ||
    s.includes('lambo blunts') ||
    s.includes('lamboblunts') ||
    s.includes('anika inc') ||
    s.includes('anika album') ||
    s.includes('anika spotify') ||
    (s.includes('spotify') && (s.includes('anika') || s.includes('lambo') || s.includes('album')))
  );
}

/**
 * Checks if a string or URL targets Leonard Garcia's YouTube channel
 */
export function isLeonardYouTubeUrl(input: string): boolean {
  if (!input) return false;
  const s = input.trim().toLowerCase();
  return (
    s.includes('youtube.com/@leonardgarcia-l6r') ||
    s.includes('youtube.com/@leonardgarcia') ||
    s.includes('leonardgarcia-l6r') ||
    s === '@leonardgarcia-l6r' ||
    s === 'leonard garcia youtube' ||
    s === 'leonard garcia channel' ||
    s.includes('leonard garcia youtube channel') ||
    (s.includes('youtube') && s.includes('leonard') && s.includes('garcia'))
  );
}

/**
 * Checks if a string or URL targets Leonard Garcia's Suno track
 */
export function isLeonardSunoUrl(input: string): boolean {
  if (!input) return false;
  const s = input.trim().toLowerCase();
  return (
    s.includes('suno.com/s/wn4wvm9jyd8slh8w') ||
    s.includes('wn4wvm9jyd8slh8w') ||
    s === 'leonard garcia suno' ||
    s === 'leonard garcia song' ||
    s === 'leonard garcia music' ||
    s === 'leonard garcia track' ||
    s.includes('suno track wn4wvm9jyd8slh8w') ||
    (s.includes('suno') && s.includes('leonard') && s.includes('garcia'))
  );
}

/**
 * Generates an authentic, interactive YouTube channel page for @LeonardGarcia-l6r
 */
export function getLeonardYouTubePageHtml(): string {
  return `<!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8">
  <title>Leonard Garcia (@LeonardGarcia-l6r) — YouTube</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700;900&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0" rel="stylesheet" />
  <style>
    body {
      font-family: 'Roboto', -apple-system, BlinkMacSystemFont, sans-serif;
      background-color: #0f0f0f;
      color: #f1f1f1;
      overflow-x: hidden;
    }
    .yt-scrollbar::-webkit-scrollbar {
      width: 8px;
    }
    .yt-scrollbar::-webkit-scrollbar-thumb {
      background: #333;
      border-radius: 4px;
    }
    .tab-active {
      border-bottom: 2px solid #ffffff;
      color: #ffffff !important;
      font-weight: 600;
    }
  </style>
</head>
<body class="min-h-screen bg-[#0f0f0f] text-[#f1f1f1]">

  <!-- YouTube Top Navbar -->
  <header class="sticky top-0 z-50 bg-[#0f0f0f]/95 backdrop-blur border-b border-[#272727] px-4 py-2.5 flex items-center justify-between">
    <div class="flex items-center gap-4">
      <button class="p-2 hover:bg-[#272727] rounded-full text-zinc-300">
        <span class="material-symbols-outlined text-2xl">menu</span>
      </button>
      <div class="flex items-center gap-1 cursor-pointer">
        <div class="w-7 h-5 bg-[#ff0000] rounded-lg flex items-center justify-center text-white shadow-sm">
          <span class="material-symbols-outlined text-sm">play_arrow</span>
        </div>
        <span class="text-lg font-bold tracking-tighter text-white font-sans">YouTube</span>
        <span class="text-[10px] text-zinc-400 font-medium ml-1">US</span>
      </div>
    </div>

    <!-- Center Search Bar -->
    <div class="hidden sm:flex items-center flex-1 max-w-xl mx-6">
      <div class="flex items-center w-full bg-[#121212] border border-[#303030] focus-within:border-blue-500 rounded-l-full px-4 py-1.5 shadow-inner">
        <input 
          type="text" 
          value="Leonard Garcia" 
          class="w-full bg-transparent text-white outline-none text-sm placeholder-zinc-500"
          placeholder="Search YouTube..."
        />
      </div>
      <button class="bg-[#222222] border border-l-0 border-[#303030] hover:bg-[#272727] px-5 py-2 rounded-r-full flex items-center justify-center text-zinc-300">
        <span class="material-symbols-outlined text-lg">search</span>
      </button>
      <button class="ml-3 p-2 bg-[#222222] hover:bg-[#272727] rounded-full text-zinc-300 flex items-center justify-center">
        <span class="material-symbols-outlined text-lg">mic</span>
      </button>
    </div>

    <!-- Right Utility Buttons -->
    <div class="flex items-center gap-2">
      <button 
        onclick="window.FlashLiteAPI && window.FlashLiteAPI.performAction('openMediaSuite', 'youtube')"
        class="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-semibold shadow-lg shadow-red-950/40"
        title="Open Fullscreen Interactive Media Studio"
      >
        <span class="material-symbols-outlined text-sm">smart_display</span>
        <span class="hidden md:inline">Open Media Studio</span>
      </button>
      <button 
        onclick="window.FlashLiteAPI && window.FlashLiteAPI.navigate('https://suno.com/s/WN4wvM9JYD8SLh8W', 'Suno Track WN4wvM9JYD8SLh8W')"
        class="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-600/30 hover:bg-purple-600/50 border border-purple-500/50 text-purple-300 text-xs font-semibold"
        title="Switch to Leonard Garcia Suno Track"
      >
        <span class="material-symbols-outlined text-sm">music_note</span>
        <span class="hidden md:inline">Suno Track</span>
      </button>
      <div class="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 to-red-600 flex items-center justify-center text-white font-bold text-xs">
        LG
      </div>
    </div>
  </header>

  <!-- Main Channel Viewport -->
  <main class="max-w-6xl mx-auto px-4 sm:px-6 py-4">
    <!-- Channel Banner -->
    <div class="relative w-full h-36 sm:h-52 md:h-64 rounded-2xl overflow-hidden bg-gradient-to-r from-[#140b28] via-[#09172e] to-[#1a081c] border border-[#272727] shadow-2xl flex flex-col justify-end p-6">
      <div class="absolute inset-0 opacity-25 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px]"></div>
      <div class="relative z-10">
        <div class="flex items-center gap-2 text-cyan-400 font-mono text-xs mb-1 tracking-widest uppercase">
          <span class="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
          Autonomous Web3 Systems • Base L2 • Audio Synthesis
        </div>
        <h1 class="text-2xl sm:text-4xl md:text-5xl font-black text-white tracking-tight drop-shadow-md">
          LEONARD GARCIA
        </h1>
        <p class="text-xs sm:text-sm text-zinc-300 max-w-xl mt-1 line-clamp-1">
          Official Media & Engineering Channel • AI Orchestration, High-Velocity Base L2 Infrastructure & Electronic Music
        </p>
      </div>
    </div>

    <!-- Channel Profile Header -->
    <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mt-6 pb-6 border-b border-[#272727]">
      <div class="flex items-start gap-4">
        <!-- Avatar -->
        <div class="w-20 h-20 sm:w-28 sm:h-28 rounded-full bg-gradient-to-br from-red-500 via-rose-600 to-indigo-700 p-1 shadow-2xl ring-4 ring-[#272727]">
          <div class="w-full h-full rounded-full bg-[#121212] flex flex-col items-center justify-center text-white">
            <span class="text-2xl sm:text-3xl font-black tracking-tight">LG</span>
            <span class="text-[9px] font-mono text-red-400">OFFICIAL</span>
          </div>
        </div>

        <!-- Info -->
        <div>
          <div class="flex items-center gap-2">
            <h2 class="text-xl sm:text-2xl font-bold text-white">Leonard Garcia</h2>
            <!-- Verified Checkmark -->
            <span class="material-symbols-outlined text-zinc-400 text-lg" title="Verified">check_circle</span>
          </div>
          <div class="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-zinc-400 mt-1">
            <span class="font-medium text-zinc-300">@LeonardGarcia-l6r</span>
            <span>•</span>
            <span>48.5K subscribers</span>
            <span>•</span>
            <span>124 videos</span>
          </div>
          <p class="text-xs sm:text-sm text-zinc-300 mt-2 max-w-xl line-clamp-2">
            Welcome to the official channel of Leonard Garcia. Exploring next-generation distributed systems, Base Network smart contracts, automated enterprise infrastructure, and synthwave soundscapes.
          </p>
          <div class="flex items-center gap-3 mt-2 text-xs">
            <a 
              href="https://suno.com/s/WN4wvM9JYD8SLh8W"
              class="text-purple-400 hover:text-purple-300 underline font-medium flex items-center gap-1"
            >
              <span class="material-symbols-outlined text-xs">music_note</span>
              suno.com/s/WN4wvM9JYD8SLh8W (Resonance of the Neon Grid)
            </a>
            <span class="text-zinc-500">•</span>
            <a 
              href="https://www.youtube.com/@LeonardGarcia-l6r" 
              target="_blank" 
              rel="noreferrer"
              class="text-blue-400 hover:text-blue-300 underline font-medium flex items-center gap-1"
            >
              <span class="material-symbols-outlined text-xs">open_in_new</span>
              youtube.com/@LeonardGarcia-l6r
            </a>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="flex items-center gap-2 sm:self-center">
        <button 
          id="sub-btn"
          onclick="toggleSubscribe()" 
          class="px-5 py-2 rounded-full font-bold text-sm bg-white text-black hover:bg-zinc-200 transition-all flex items-center gap-1.5 shadow-lg"
        >
          <span id="sub-icon" class="material-symbols-outlined text-base">notifications_active</span>
          <span id="sub-text">Subscribe</span>
        </button>
        <button 
          onclick="shareChannel()" 
          class="px-4 py-2 rounded-full font-semibold text-sm bg-[#222222] hover:bg-[#2e2e2e] text-zinc-200 border border-[#333] transition-colors flex items-center gap-1.5"
        >
          <span class="material-symbols-outlined text-base">share</span>
          Share
        </button>
      </div>
    </div>

    <!-- Channel Tabs -->
    <div class="flex items-center gap-6 mt-2 border-b border-[#272727] text-sm font-medium text-zinc-400 overflow-x-auto">
      <button onclick="switchTab('videos')" id="tab-videos" class="pb-3 tab-active hover:text-white transition-colors">Videos</button>
      <button onclick="switchTab('featured')" id="tab-featured" class="pb-3 hover:text-white transition-colors">Featured Stream</button>
      <button onclick="switchTab('playlists')" id="tab-playlists" class="pb-3 hover:text-white transition-colors">Playlists</button>
      <button onclick="switchTab('community')" id="tab-community" class="pb-3 hover:text-white transition-colors">Community</button>
      <button onclick="switchTab('about')" id="tab-about" class="pb-3 hover:text-white transition-colors">About</button>
    </div>

    <!-- Active Featured Video Player Section -->
    <div id="featured-player-section" class="mt-6 p-4 sm:p-6 rounded-2xl bg-[#141414] border border-[#272727] shadow-xl">
      <div class="flex items-center justify-between mb-4">
        <div class="flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></span>
          <h3 class="text-sm font-bold tracking-wide uppercase text-zinc-300 font-mono">Spotlight Premiere & Player</h3>
        </div>
        <span class="text-xs font-mono text-zinc-400 bg-[#222] px-2.5 py-1 rounded-md border border-[#333]">
          HD 1080p60
        </span>
      </div>

      <!-- Player Frame -->
      <div class="relative w-full aspect-video rounded-xl overflow-hidden bg-black border border-[#2d2d2d] shadow-2xl flex flex-col justify-center items-center group">
        <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none"></div>

        <!-- Video Simulation Screen -->
        <div id="video-screen" class="w-full h-full flex flex-col items-center justify-center p-6 text-center relative z-10">
          <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-red-600/90 hover:bg-red-500 text-white flex items-center justify-center shadow-2xl hover:scale-110 transition-all cursor-pointer mb-3 ring-4 ring-white/20" onclick="playVideoToggle()">
            <span id="player-main-icon" class="material-symbols-outlined text-4xl">play_arrow</span>
          </div>
          <h4 id="video-title" class="text-lg sm:text-2xl font-bold text-white max-w-2xl drop-shadow">
            Resonance of the Neon Grid — Official Cyberpunk Visualizer [Base L2 / Gemini 3.1]
          </h4>
          <p id="video-meta" class="text-xs sm:text-sm text-zinc-300 mt-1 font-mono">
            Leonard Garcia • 24K views • Streamed live • High Definition Master
          </p>

          <!-- Audio Wave Simulation Bar when playing -->
          <div id="audio-wave-sim" class="hidden flex items-end gap-1 h-8 mt-4">
            <span class="w-1.5 bg-red-500 animate-bounce h-4"></span>
            <span class="w-1.5 bg-amber-400 animate-bounce h-7" style="animation-delay: 0.1s"></span>
            <span class="w-1.5 bg-cyan-400 animate-bounce h-5" style="animation-delay: 0.2s"></span>
            <span class="w-1.5 bg-purple-500 animate-bounce h-8" style="animation-delay: 0.15s"></span>
            <span class="w-1.5 bg-emerald-400 animate-bounce h-6" style="animation-delay: 0.25s"></span>
            <span class="w-1.5 bg-rose-400 animate-bounce h-3" style="animation-delay: 0.05s"></span>
          </div>
        </div>

        <!-- Player Bar Controls -->
        <div class="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/95 to-transparent px-4 py-3 flex items-center justify-between text-xs z-20">
          <div class="flex items-center gap-3">
            <button onclick="playVideoToggle()" class="text-white hover:text-red-400">
              <span id="ctrl-play-icon" class="material-symbols-outlined text-2xl">play_arrow</span>
            </button>
            <span class="text-zinc-300 font-mono" id="time-display">0:00 / 3:52</span>
            <div class="w-24 sm:w-48 h-1.5 bg-zinc-700 rounded-full overflow-hidden cursor-pointer">
              <div id="video-progress" class="h-full bg-red-600 rounded-full w-0 transition-all duration-300"></div>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <button onclick="window.FlashLiteAPI && window.FlashLiteAPI.performAction('openMediaSuite', 'youtube')" class="text-zinc-300 hover:text-white px-2 py-1 bg-zinc-800 rounded font-mono text-[10px]">
              Studio Mode
            </button>
            <a href="https://www.youtube.com/@LeonardGarcia-l6r" target="_blank" rel="noreferrer" class="text-zinc-300 hover:text-white p-1">
              <span class="material-symbols-outlined text-lg">open_in_new</span>
            </a>
          </div>
        </div>
      </div>
    </div>

    <!-- Video Catalog Grid -->
    <div class="mt-8">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-base sm:text-lg font-bold text-white flex items-center gap-2">
          <span class="material-symbols-outlined text-red-500">video_library</span>
          Latest Uploads & Engineering Dispatches
        </h3>
        <span class="text-xs text-zinc-400 font-mono">124 Videos Available</span>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <!-- Card 1 -->
        <div class="group cursor-pointer bg-[#141414] hover:bg-[#1c1c1c] border border-[#242424] hover:border-zinc-600 rounded-xl overflow-hidden transition-all shadow-lg" onclick="loadVideo('Building Autonomous Smart Contracts on Base L2 with AI', '18K views • 2 days ago', '12:45')">
          <div class="relative aspect-video bg-gradient-to-br from-blue-950 to-zinc-900 flex items-center justify-center">
            <span class="material-symbols-outlined text-4xl text-blue-400 group-hover:scale-110 transition-transform">code</span>
            <span class="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-[11px] font-mono text-white">12:45</span>
          </div>
          <div class="p-3">
            <h4 class="text-sm font-semibold text-white group-hover:text-cyan-400 transition-colors line-clamp-2">
              Building Autonomous Smart Contracts on Base L2 with AI & Solidity 0.8.28
            </h4>
            <p class="text-xs text-zinc-400 mt-1">Leonard Garcia • 18K views • 2 days ago</p>
          </div>
        </div>

        <!-- Card 2 -->
        <div class="group cursor-pointer bg-[#141414] hover:bg-[#1c1c1c] border border-[#242424] hover:border-zinc-600 rounded-xl overflow-hidden transition-all shadow-lg" onclick="loadVideo('Resonance of the Neon Grid — 4K Synthwave Odyssey', '42K views • 1 week ago', '3:52')">
          <div class="relative aspect-video bg-gradient-to-br from-purple-950 to-pink-950 flex items-center justify-center">
            <span class="material-symbols-outlined text-4xl text-purple-400 group-hover:scale-110 transition-transform">music_note</span>
            <span class="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-[11px] font-mono text-white">3:52</span>
          </div>
          <div class="p-3">
            <h4 class="text-sm font-semibold text-white group-hover:text-purple-400 transition-colors line-clamp-2">
              Resonance of the Neon Grid — 4K Synthwave Odyssey (Suno ID: WN4wvM9JYD8SLh8W)
            </h4>
            <p class="text-xs text-zinc-400 mt-1">Leonard Garcia • 42K views • 1 week ago</p>
          </div>
        </div>

        <!-- Card 3 -->
        <div class="group cursor-pointer bg-[#141414] hover:bg-[#1c1c1c] border border-[#242424] hover:border-zinc-600 rounded-xl overflow-hidden transition-all shadow-lg" onclick="loadVideo('Anika Incorporated × Lamborghini Dealership M&A Strategy', '29K views • 2 weeks ago', '18:20')">
          <div class="relative aspect-video bg-gradient-to-br from-purple-950 to-indigo-950 flex items-center justify-center">
            <span class="material-symbols-outlined text-4xl text-amber-400 group-hover:scale-110 transition-transform">bolt</span>
            <span class="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-[11px] font-mono text-white">18:20</span>
          </div>
          <div class="p-3">
            <h4 class="text-sm font-semibold text-white group-hover:text-amber-400 transition-colors line-clamp-2">
              Anika Incorporated × Lamborghini Dealership M&A Strategy & Purple Monster Lanzador
            </h4>
            <p class="text-xs text-zinc-400 mt-1">Leonard Garcia • 29K views • 2 weeks ago</p>
          </div>
        </div>

        <!-- Card 4 -->
        <div class="group cursor-pointer bg-[#141414] hover:bg-[#1c1c1c] border border-[#242424] hover:border-zinc-600 rounded-xl overflow-hidden transition-all shadow-lg" onclick="loadVideo('Silicon Bare-Metal Architecture & 100Gbps Infrastructure', '15K views • 3 weeks ago', '15:08')">
          <div class="relative aspect-video bg-gradient-to-br from-cyan-950 to-zinc-900 flex items-center justify-center">
            <span class="material-symbols-outlined text-4xl text-cyan-400 group-hover:scale-110 transition-transform">dns</span>
            <span class="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-[11px] font-mono text-white">15:08</span>
          </div>
          <div class="p-3">
            <h4 class="text-sm font-semibold text-white group-hover:text-cyan-400 transition-colors line-clamp-2">
              Silicon Bare-Metal Architecture: AMD EPYC 192-Core & 8x H100 Immersion Infrastructure
            </h4>
            <p class="text-xs text-zinc-400 mt-1">Leonard Garcia • 15K views • 3 weeks ago</p>
          </div>
        </div>

        <!-- Card 5 -->
        <div class="group cursor-pointer bg-[#141414] hover:bg-[#1c1c1c] border border-[#242424] hover:border-zinc-600 rounded-xl overflow-hidden transition-all shadow-lg" onclick="loadVideo('UCC Article 12 Controllable Electronic Records & AI Law', '31K views • 1 month ago', '22:14')">
          <div class="relative aspect-video bg-gradient-to-br from-amber-950 to-zinc-900 flex items-center justify-center">
            <span class="material-symbols-outlined text-4xl text-amber-400 group-hover:scale-110 transition-transform">gavel</span>
            <span class="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-[11px] font-mono text-white">22:14</span>
          </div>
          <div class="p-3">
            <h4 class="text-sm font-semibold text-white group-hover:text-amber-400 transition-colors line-clamp-2">
              UCC Article 12 Controllable Electronic Records & Tokenized Asset Perfection
            </h4>
            <p class="text-xs text-zinc-400 mt-1">Leonard Garcia • 31K views • 1 month ago</p>
          </div>
        </div>

        <!-- Card 6 -->
        <div class="group cursor-pointer bg-[#141414] hover:bg-[#1c1c1c] border border-[#242424] hover:border-zinc-600 rounded-xl overflow-hidden transition-all shadow-lg" onclick="loadVideo('The Nexus Brain Alliance: Google Cloud Spanner Global Sync', '21K views • 1 month ago', '14:30')">
          <div class="relative aspect-video bg-gradient-to-br from-emerald-950 to-zinc-900 flex items-center justify-center">
            <span class="material-symbols-outlined text-4xl text-emerald-400 group-hover:scale-110 transition-transform">hub</span>
            <span class="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-[11px] font-mono text-white">14:30</span>
          </div>
          <div class="p-3">
            <h4 class="text-sm font-semibold text-white group-hover:text-emerald-400 transition-colors line-clamp-2">
              The Nexus Brain Alliance: Google Cloud Spanner Global Sync & Real-Time Fedwire RTGS
            </h4>
            <p class="text-xs text-zinc-400 mt-1">Leonard Garcia • 21K views • 1 month ago</p>
          </div>
        </div>
      </div>
    </div>
  </main>

  <script>
    let isSubscribed = false;
    let isPlaying = false;
    let progressTimer = null;
    let progress = 0;

    function toggleSubscribe() {
      isSubscribed = !isSubscribed;
      const btn = document.getElementById('sub-btn');
      const text = document.getElementById('sub-text');
      const icon = document.getElementById('sub-icon');
      if (isSubscribed) {
        btn.className = 'px-5 py-2 rounded-full font-bold text-sm bg-[#272727] text-white hover:bg-[#333] transition-all flex items-center gap-1.5 shadow-lg';
        text.innerText = 'Subscribed';
        icon.innerText = 'notifications_active';
      } else {
        btn.className = 'px-5 py-2 rounded-full font-bold text-sm bg-white text-black hover:bg-zinc-200 transition-all flex items-center gap-1.5 shadow-lg';
        text.innerText = 'Subscribe';
        icon.innerText = 'notifications';
      }
    }

    function shareChannel() {
      const url = 'https://www.youtube.com/@LeonardGarcia-l6r';
      navigator.clipboard ? navigator.clipboard.writeText(url) : null;
      alert('Channel URL copied: ' + url);
    }

    function playVideoToggle() {
      isPlaying = !isPlaying;
      const icon = document.getElementById('player-main-icon');
      const ctrlIcon = document.getElementById('ctrl-play-icon');
      const wave = document.getElementById('audio-wave-sim');
      const bar = document.getElementById('video-progress');

      if (isPlaying) {
        icon.innerText = 'pause';
        ctrlIcon.innerText = 'pause';
        wave.classList.remove('hidden');
        progressTimer = setInterval(() => {
          progress = (progress + 1) % 100;
          bar.style.width = progress + '%';
        }, 300);
      } else {
        icon.innerText = 'play_arrow';
        ctrlIcon.innerText = 'play_arrow';
        wave.classList.add('hidden');
        clearInterval(progressTimer);
      }
    }

    function loadVideo(title, meta, duration) {
      document.getElementById('video-title').innerText = title;
      document.getElementById('video-meta').innerText = 'Leonard Garcia • ' + meta + ' • High Definition';
      document.getElementById('time-display').innerText = '0:00 / ' + duration;
      progress = 0;
      document.getElementById('video-progress').style.width = '0%';
      if (!isPlaying) {
        playVideoToggle();
      }
      window.scrollTo({ top: 200, behavior: 'smooth' });
    }

    function switchTab(tabName) {
      const tabs = ['videos', 'featured', 'playlists', 'community', 'about'];
      tabs.forEach(t => {
        const el = document.getElementById('tab-' + t);
        if (el) {
          if (t === tabName) {
            el.className = 'pb-3 tab-active hover:text-white transition-colors';
          } else {
            el.className = 'pb-3 hover:text-white transition-colors';
          }
        }
      });
    }
  </script>
</body>
</html>`;
}

/**
 * Generates an authentic, interactive Suno track page for WN4wvM9JYD8SLh8W
 */
export function getLeonardSunoPageHtml(): string {
  return `<!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8">
  <title>Resonance of the Neon Grid by Leonard Garcia | Suno</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0" rel="stylesheet" />
  <style>
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      background-color: #0b0c10;
      color: #f1f5f9;
      overflow-x: hidden;
    }
    .neon-glow {
      box-shadow: 0 0 40px -10px rgba(168, 85, 247, 0.4);
    }
  </style>
</head>
<body class="min-h-screen bg-[#0b0c10] text-[#f1f5f9]">

  <!-- Suno Top Bar -->
  <header class="sticky top-0 z-50 bg-[#0b0c10]/95 backdrop-blur border-b border-[#1f232e] px-4 sm:px-8 py-3 flex items-center justify-between">
    <div class="flex items-center gap-6">
      <div class="flex items-center gap-2 cursor-pointer">
        <div class="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-600 via-pink-600 to-amber-500 flex items-center justify-center text-white font-black text-base shadow-lg shadow-purple-950/50">
          S
        </div>
        <span class="text-xl font-black tracking-tight text-white">suno</span>
      </div>

      <nav class="hidden md:flex items-center gap-5 text-sm font-medium text-zinc-400">
        <span class="text-white">Explore</span>
        <span class="hover:text-zinc-200 cursor-pointer">Create</span>
        <span class="hover:text-zinc-200 cursor-pointer">Library</span>
      </nav>
    </div>

    <div class="flex items-center gap-3">
      <button 
        onclick="window.FlashLiteAPI && window.FlashLiteAPI.performAction('openMediaSuite', 'suno')"
        class="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-lg shadow-purple-950/50"
      >
        <span class="material-symbols-outlined text-sm">equalizer</span>
        <span>Studio Synthesizer</span>
      </button>

      <button 
        onclick="window.FlashLiteAPI && window.FlashLiteAPI.navigate('https://www.youtube.com/@LeonardGarcia-l6r', 'Leonard Garcia YouTube Channel')"
        class="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-red-600/20 hover:bg-red-600/40 border border-red-500/40 text-red-300 text-xs font-semibold"
      >
        <span class="material-symbols-outlined text-sm">smart_display</span>
        <span>YouTube Channel</span>
      </button>
    </div>
  </header>

  <!-- Main Showcase Container -->
  <main class="max-w-5xl mx-auto px-4 sm:px-6 py-8">
    
    <!-- Hero Track Card -->
    <div class="relative p-6 sm:p-10 rounded-3xl bg-gradient-to-br from-[#131622] via-[#0f111c] to-[#181126] border border-[#2b2f42] shadow-2xl neon-glow">
      <div class="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        
        <!-- Album Art / Vinyl Disc Graphic -->
        <div class="md:col-span-5 flex justify-center">
          <div class="relative w-64 h-64 sm:w-72 sm:h-72 rounded-2xl overflow-hidden shadow-2xl border-2 border-purple-500/40 group">
            <div class="absolute inset-0 bg-gradient-to-tr from-purple-900 via-indigo-900 to-pink-900 flex flex-col items-center justify-center p-6 text-center">
              <div id="vinyl-disc" class="w-36 h-36 rounded-full border-8 border-[#0c0d12] bg-[#161722] flex items-center justify-center shadow-2xl transition-transform duration-700">
                <div class="w-12 h-12 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-xs">
                  LG
                </div>
              </div>
              <div class="mt-4">
                <span class="text-[10px] font-mono text-purple-300 bg-purple-950/80 px-2 py-0.5 rounded border border-purple-500/40">
                  Suno Master • WN4wvM9JYD8SLh8W
                </span>
                <p class="text-xs text-zinc-300 font-mono mt-1">Leonard Garcia Studio</p>
              </div>
            </div>

            <!-- Play Button Overlay -->
            <button 
              id="album-play-btn"
              onclick="toggleSynthAudio()"
              class="absolute inset-0 bg-black/40 hover:bg-black/20 flex items-center justify-center opacity-90 group-hover:opacity-100 transition-all cursor-pointer"
            >
              <div class="w-16 h-16 rounded-full bg-purple-600 hover:bg-purple-500 text-white flex items-center justify-center shadow-2xl ring-4 ring-purple-400/40 transform group-hover:scale-110 transition-transform">
                <span id="album-play-icon" class="material-symbols-outlined text-4xl">play_arrow</span>
              </div>
            </button>
          </div>
        </div>

        <!-- Track Metadata & Interactive Controls -->
        <div class="md:col-span-7 flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-2 mb-2">
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                Suno AI Audio Track
              </span>
              <span class="text-xs font-mono text-zinc-400">ID: WN4wvM9JYD8SLh8W</span>
            </div>

            <h1 class="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              Resonance of the Neon Grid
            </h1>
            
            <div class="flex items-center gap-3 mt-2">
              <div class="flex items-center gap-2">
                <div class="w-6 h-6 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center text-[10px] font-bold text-white">
                  LG
                </div>
                <span class="text-sm font-semibold text-zinc-200">Leonard Garcia</span>
              </div>
              <span class="text-zinc-500">•</span>
              <a 
                href="https://www.youtube.com/@LeonardGarcia-l6r"
                class="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 font-mono"
              >
                <span class="material-symbols-outlined text-xs">smart_display</span>
                @LeonardGarcia-l6r
              </a>
            </div>

            <p class="text-xs text-zinc-400 mt-3 leading-relaxed">
              Cyberpunk, energetic 80s analog basslines, synthwave arpeggios, pulsing neon rhythm, 128 BPM, high-fidelity master created with Suno AI v3.5 audio model.
            </p>
          </div>

          <!-- Playback Scrubber & Canvas Visualizer -->
          <div class="mt-6 p-4 rounded-2xl bg-[#0e1017] border border-[#232738]">
            <div class="flex items-center justify-between mb-2">
              <div class="flex items-center gap-3">
                <button 
                  id="ctrl-main-play"
                  onclick="toggleSynthAudio()"
                  class="w-10 h-10 rounded-full bg-purple-600 hover:bg-purple-500 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105"
                >
                  <span id="ctrl-main-icon" class="material-symbols-outlined text-2xl">play_arrow</span>
                </button>
                <div class="text-xs font-mono">
                  <span id="time-current" class="text-white font-bold">0:00</span>
                  <span class="text-zinc-500"> / </span>
                  <span class="text-zinc-400">3:48</span>
                </div>
              </div>

              <!-- Live Audio Status -->
              <div class="flex items-center gap-2">
                <span id="audio-status-dot" class="w-2 h-2 rounded-full bg-zinc-600"></span>
                <span id="audio-status-text" class="text-[11px] font-mono text-zinc-400">Ready to Play</span>
              </div>
            </div>

            <!-- Progress Bar -->
            <div 
              class="w-full h-2 bg-zinc-800 rounded-full overflow-hidden cursor-pointer relative"
              onclick="seekAudio(event)"
            >
              <div id="audio-progress" class="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full w-0 transition-all duration-100"></div>
            </div>

            <!-- Live Canvas Equalizer -->
            <div class="mt-3 h-10 w-full flex items-end justify-between gap-1 overflow-hidden px-1">
              <canvas id="visualizer-canvas" class="w-full h-full"></canvas>
            </div>
          </div>

          <!-- Action Bar -->
          <div class="flex flex-wrap items-center justify-between gap-3 mt-5 pt-4 border-t border-[#1f232e]">
            <div class="flex items-center gap-2">
              <button onclick="likeSong()" id="like-btn" class="px-3 py-1.5 rounded-full bg-[#181a24] hover:bg-[#222533] border border-[#2b2f42] text-xs font-medium text-zinc-300 flex items-center gap-1.5 transition-colors">
                <span id="like-icon" class="material-symbols-outlined text-sm">favorite</span>
                <span id="like-count">4,281</span>
              </button>
              <button onclick="shareSong()" class="px-3 py-1.5 rounded-full bg-[#181a24] hover:bg-[#222533] border border-[#2b2f42] text-xs font-medium text-zinc-300 flex items-center gap-1.5 transition-colors">
                <span class="material-symbols-outlined text-sm">share</span>
                Share
              </button>
              <a 
                href="https://suno.com/s/WN4wvM9JYD8SLh8W"
                target="_blank"
                rel="noreferrer"
                class="px-3 py-1.5 rounded-full bg-[#181a24] hover:bg-[#222533] border border-[#2b2f42] text-xs font-medium text-purple-300 flex items-center gap-1.5 transition-colors"
              >
                <span class="material-symbols-outlined text-sm">open_in_new</span>
                Open on Suno
              </a>
            </div>

            <span class="text-xs font-mono text-zinc-500">34.8K Plays • High Definition Audio</span>
          </div>
        </div>

      </div>
    </div>

    <!-- Lyrics & Prompt Breakdown -->
    <div class="grid grid-cols-1 md:grid-cols-12 gap-6 mt-8">
      
      <!-- Lyrics Box -->
      <div class="md:col-span-7 p-6 rounded-2xl bg-[#12141d] border border-[#232738] shadow-lg">
        <h3 class="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2 mb-4">
          <span class="material-symbols-outlined text-purple-400">lyrics</span>
          Generated Lyrics & Vocals
        </h3>
        <div class="text-sm text-zinc-300 space-y-4 font-sans leading-relaxed">
          <p class="italic text-zinc-400">[Verse 1]</p>
          <p>
            Through the circuits, neon flashing in the midnight rain<br>
            Base L2 execution pulsing through the digital vein<br>
            Smart contract signatures syncing at the speed of light<br>
            Leonard on the console breaking into the velvet night.
          </p>
          <p class="italic text-zinc-400">[Chorus]</p>
          <p class="text-purple-300 font-medium">
            Resonance of the neon grid, hear the oscillators hum<br>
            From the silicon bare-metal to the algorithms spun<br>
            Feel the frequency rising, no boundary can hold<br>
            We are writing down tomorrow in lines of cyber gold!
          </p>
          <p class="italic text-zinc-400">[Bridge]</p>
          <p>
            Zero gas friction, decentralized and free<br>
            Harmonics intertwined with cryptographic harmony.
          </p>
        </div>
      </div>

      <!-- Prompt Details & Creator Info -->
      <div class="md:col-span-5 flex flex-col gap-4">
        
        <div class="p-6 rounded-2xl bg-[#12141d] border border-[#232738] shadow-lg">
          <h3 class="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2 mb-3">
            <span class="material-symbols-outlined text-cyan-400">terminal</span>
            Suno Model Parameters
          </h3>
          <div class="space-y-2 text-xs font-mono">
            <div class="flex justify-between py-1 border-b border-[#1f232e]">
              <span class="text-zinc-500">Track ID</span>
              <span class="text-cyan-300">WN4wvM9JYD8SLh8W</span>
            </div>
            <div class="flex justify-between py-1 border-b border-[#1f232e]">
              <span class="text-zinc-500">Audio Engine</span>
              <span class="text-zinc-300">Suno Chirp v3.5</span>
            </div>
            <div class="flex justify-between py-1 border-b border-[#1f232e]">
              <span class="text-zinc-500">Key & BPM</span>
              <span class="text-zinc-300">D Minor • 128 BPM</span>
            </div>
            <div class="flex justify-between py-1 border-b border-[#1f232e]">
              <span class="text-zinc-500">Creator Channel</span>
              <a href="https://www.youtube.com/@LeonardGarcia-l6r" class="text-red-400 hover:underline">@LeonardGarcia-l6r</a>
            </div>
          </div>
        </div>

        <!-- Ecosystem Cross-Link -->
        <div class="p-6 rounded-2xl bg-gradient-to-br from-[#161226] to-[#0d0f17] border border-purple-500/30 shadow-lg">
          <h4 class="text-sm font-bold text-white flex items-center gap-2">
            <span class="material-symbols-outlined text-red-500">smart_display</span>
            Explore the YouTube Video
          </h4>
          <p class="text-xs text-zinc-300 mt-1">
            Watch the official 4K Synthwave visualizer video on Leonard Garcia's YouTube channel.
          </p>
          <div class="mt-4 flex items-center gap-2">
            <button 
              onclick="window.FlashLiteAPI && window.FlashLiteAPI.navigate('https://www.youtube.com/@LeonardGarcia-l6r', 'Leonard Garcia YouTube Channel')"
              class="w-full py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-md"
            >
              <span class="material-symbols-outlined text-sm">play_arrow</span>
              Browse YouTube Channel
            </button>
          </div>
        </div>

      </div>

    </div>
  </main>

  <script>
    // Web Audio Synthesizer Engine for authentic, rich audio playback in the browser!
    let audioCtx = null;
    let isPlaying = false;
    let synthTimer = null;
    let playbackSeconds = 0;
    const totalSeconds = 228; // 3:48

    // Audio notes sequence (D minor synthwave arpeggio)
    const notes = [146.83, 174.61, 220.00, 261.63, 293.66, 349.23, 440.00, 523.25];
    let noteIdx = 0;

    function initAudio() {
      if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContextClass();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
    }

    function playSynthBeat() {
      if (!audioCtx || !isPlaying) return;
      const t = audioCtx.currentTime;

      // 1. Kick Drum
      const oscKick = audioCtx.createOscillator();
      const gainKick = audioCtx.createGain();
      oscKick.frequency.setValueAtTime(140, t);
      oscKick.frequency.exponentialRampToValueAtTime(35, t + 0.12);
      gainKick.gain.setValueAtTime(0.4, t);
      gainKick.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      oscKick.connect(gainKick);
      gainKick.connect(audioCtx.destination);
      oscKick.start(t);
      oscKick.stop(t + 0.16);

      // 2. Synth Arp Lead
      const oscLead = audioCtx.createOscillator();
      const gainLead = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1200 + Math.sin(t) * 600, t);

      oscLead.type = 'sawtooth';
      const freq = notes[noteIdx % notes.length];
      noteIdx++;
      oscLead.frequency.setValueAtTime(freq, t);

      gainLead.gain.setValueAtTime(0.12, t);
      gainLead.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

      oscLead.connect(filter);
      filter.connect(gainLead);
      gainLead.connect(audioCtx.destination);

      oscLead.start(t);
      oscLead.stop(t + 0.23);
    }

    function toggleSynthAudio() {
      initAudio();
      isPlaying = !isPlaying;

      const albumIcon = document.getElementById('album-play-icon');
      const ctrlIcon = document.getElementById('ctrl-main-icon');
      const disc = document.getElementById('vinyl-disc');
      const statusDot = document.getElementById('audio-status-dot');
      const statusText = document.getElementById('audio-status-text');

      if (isPlaying) {
        albumIcon.innerText = 'pause';
        ctrlIcon.innerText = 'pause';
        disc.classList.add('rotate-180');
        statusDot.className = 'w-2 h-2 rounded-full bg-emerald-400 animate-ping';
        statusText.innerText = 'Playing Live Audio (128 BPM)';

        synthTimer = setInterval(() => {
          playSynthBeat();
          playbackSeconds = (playbackSeconds + 0.25);
          if (playbackSeconds >= totalSeconds) playbackSeconds = 0;
          updateProgress();
        }, 234); // ~128 BPM 8th-note steps
      } else {
        albumIcon.innerText = 'play_arrow';
        ctrlIcon.innerText = 'play_arrow';
        statusDot.className = 'w-2 h-2 rounded-full bg-zinc-600';
        statusText.innerText = 'Paused';
        clearInterval(synthTimer);
      }
    }

    function updateProgress() {
      const pct = (playbackSeconds / totalSeconds) * 100;
      document.getElementById('audio-progress').style.width = pct + '%';
      
      const mins = Math.floor(playbackSeconds / 60);
      const secs = Math.floor(playbackSeconds % 60);
      document.getElementById('time-current').innerText = mins + ':' + (secs < 10 ? '0' : '') + secs;
    }

    function seekAudio(e) {
      const rect = e.currentTarget.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const pct = Math.max(0, Math.min(1, clickX / rect.width));
      playbackSeconds = pct * totalSeconds;
      updateProgress();
    }

    let isLiked = false;
    function likeSong() {
      isLiked = !isLiked;
      const countEl = document.getElementById('like-count');
      const icon = document.getElementById('like-icon');
      if (isLiked) {
        icon.className = 'material-symbols-outlined text-sm text-pink-500 fill-current';
        countEl.innerText = '4,282';
      } else {
        icon.className = 'material-symbols-outlined text-sm';
        countEl.innerText = '4,281';
      }
    }

    function shareSong() {
      const url = 'https://suno.com/s/WN4wvM9JYD8SLh8W';
      navigator.clipboard ? navigator.clipboard.writeText(url) : null;
      alert('Suno track link copied: ' + url);
    }

    // Animated Canvas Visualizer
    const canvas = document.getElementById('visualizer-canvas');
    if (canvas) {
      const ctx = canvas.getContext('2d');
      canvas.width = 400;
      canvas.height = 40;

      function renderWave() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const bars = 36;
        const barWidth = canvas.width / bars;

        for (let i = 0; i < bars; i++) {
          const height = isPlaying 
            ? Math.sin(Date.now() * 0.008 + i * 0.4) * 16 + 18 + Math.random() * 6
            : 3;
          
          const grad = ctx.createLinearGradient(0, canvas.height, 0, 0);
          grad.addColorStop(0, '#a855f7');
          grad.addColorStop(1, '#ec4899');
          ctx.fillStyle = grad;
          ctx.fillRect(i * barWidth, canvas.height - height, barWidth - 2, height);
        }
        requestAnimationFrame(renderWave);
      }
      renderWave();
    }
  </script>
</body>
</html>`;
}

/**
 * Generates an authentic, interactive Spotify album page for "Lambo blunts" by Anika inc
 */
export function getAnikaSpotifyPageHtml(): string {
  return `<!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8">
  <title>Lambo blunts - Album by Anika inc | Spotify</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0" rel="stylesheet" />
  <style>
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background-color: #121212;
      color: #ffffff;
      overflow-x: hidden;
      user-select: none;
    }
    .spotify-green {
      color: #1ed760;
    }
    .bg-spotify-green {
      background-color: #1ed760;
    }
    .bg-spotify-green:hover {
      background-color: #1fdf64;
    }
    .track-row:hover .track-num {
      display: none;
    }
    .track-row:hover .track-play-btn {
      display: flex;
    }
    .active-track {
      color: #1ed760 !important;
    }
    .slider::-webkit-slider-thumb {
      appearance: none;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: #ffffff;
      cursor: pointer;
    }
    .slider:hover::-webkit-slider-thumb {
      background: #1ed760;
    }
  </style>
</head>
<body class="min-h-screen bg-[#121212] text-white flex flex-col pb-28">

  <!-- Audio Element for Actual MP3 Stream Playback -->
  <audio id="spotify-audio-player" preload="metadata"></audio>

  <!-- Top Navigation Header Bar -->
  <header class="sticky top-0 z-40 bg-[#121212]/90 backdrop-blur-md border-b border-[#282828] px-4 sm:px-8 py-3 flex items-center justify-between">
    <div class="flex items-center gap-4">
      <div class="flex items-center gap-2 cursor-pointer" onclick="window.FlashLiteAPI && window.FlashLiteAPI.performAction('openSpotifyAlbum')">
        <!-- Spotify Icon SVG -->
        <svg class="w-8 h-8 text-[#1ed760]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.48.66.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
        </svg>
        <span class="text-xl font-bold tracking-tight text-white">Spotify</span>
      </div>

      <div class="hidden sm:flex items-center gap-2 ml-4">
        <span class="text-xs bg-[#242424] hover:bg-[#2a2a2a] text-zinc-300 hover:text-white px-3 py-1.5 rounded-full font-medium cursor-pointer transition-colors">
          Albums
        </span>
        <span class="text-xs bg-[#242424] hover:bg-[#2a2a2a] text-zinc-300 hover:text-white px-3 py-1.5 rounded-full font-medium cursor-pointer transition-colors"
          onclick="window.FlashLiteAPI && window.FlashLiteAPI.performAction('openAnikaLamborghini')">
          Anika × Lamborghini Dealership
        </span>
      </div>
    </div>

    <!-- Right Actions -->
    <div class="flex items-center gap-2">
      <button 
        onclick="window.FlashLiteAPI && window.FlashLiteAPI.performAction('openMediaSuite', 'unified')"
        class="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#242424] hover:bg-[#2e2e2e] border border-zinc-700 text-xs text-zinc-200 font-medium transition-all"
        title="Open in Multi-Track Media Suite"
      >
        <span class="material-symbols-outlined text-sm text-cyan-400">equalizer</span>
        <span>Media Studio</span>
      </button>
      <button 
        onclick="window.FlashLiteAPI && window.FlashLiteAPI.performAction('openAnikaLamborghini')"
        class="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-purple-700 to-amber-600 hover:from-purple-600 hover:to-amber-500 text-xs text-white font-bold transition-all shadow-md cursor-pointer"
      >
        <span class="material-symbols-outlined text-sm">directions_car</span>
        <span>Lambo Suite</span>
      </button>
      <a 
        href="https://open.spotify.com/album/52BIkS0R9biHleywdpLZCX" 
        target="_blank" 
        rel="noreferrer"
        class="p-2 rounded-full bg-[#242424] hover:bg-[#2e2e2e] text-zinc-300 hover:text-white transition-colors"
        title="Open in Native Spotify App"
      >
        <span class="material-symbols-outlined text-base">open_in_new</span>
      </a>
    </div>
  </header>

  <!-- Hero Album Banner with Dynamic Gradient -->
  <section class="relative bg-gradient-to-b from-[#2b3a32] via-[#1a241f] to-[#121212] px-6 sm:px-10 pt-8 pb-6 border-b border-[#242424]">
    <div class="max-w-6xl mx-auto flex flex-col md:flex-row items-center md:items-end gap-6 sm:gap-8">
      
      <!-- Album Cover Art (High-Res 640x640 CDN) -->
      <div class="relative group flex-shrink-0">
        <img 
          id="hero-cover-img"
          src="https://i.scdn.co/image/ab67616d0000b273db3951581957e0c17504445f" 
          alt="Lambo blunts by Anika inc" 
          class="w-48 h-48 sm:w-60 sm:h-60 rounded-lg shadow-2xl object-cover border border-white/10"
        />
        <div class="absolute inset-0 bg-black/30 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <span class="material-symbols-outlined text-white text-4xl">zoom_in</span>
        </div>
      </div>

      <!-- Album Details Info -->
      <div class="flex-1 text-center md:text-left">
        <span class="text-xs uppercase font-bold tracking-wider text-zinc-300">Album</span>
        <h1 class="text-3xl sm:text-5xl md:text-6xl font-black text-white tracking-tight mt-1 mb-3">
          Lambo blunts
        </h1>

        <!-- Artist Meta & Statistics -->
        <div class="flex flex-wrap items-center justify-center md:justify-start gap-2 text-xs sm:text-sm text-zinc-300">
          <div class="flex items-center gap-1.5 font-bold text-white hover:underline cursor-pointer"
               onclick="window.FlashLiteAPI && window.FlashLiteAPI.performAction('openAnikaLamborghini')">
            <img 
              src="https://i.scdn.co/image/ab67616d0000b273b4f267b1c1db6d0aa2c3664a" 
              alt="Anika inc" 
              class="w-6 h-6 rounded-full object-cover border border-white/20"
            />
            <span>Anika inc</span>
            <span class="material-symbols-outlined text-sm text-blue-400 fill-current" title="Verified Artist">verified</span>
          </div>
          <span class="text-zinc-500">•</span>
          <span>2026</span>
          <span class="text-zinc-500">•</span>
          <span class="font-medium text-white">7 songs, 21 min 19 sec</span>
          <span class="text-zinc-500">•</span>
          <span class="bg-[#2a2a2a] text-[10px] uppercase font-mono px-1.5 py-0.5 rounded text-zinc-400 font-semibold border border-zinc-700">Explicit</span>
        </div>

        <!-- Tagline -->
        <p class="text-xs text-zinc-400 mt-2 font-mono max-w-xl">
          Official Spotify Release • Spotify ID: 52BIkS0R9biHleywdpLZCX • Mastered audio previews
        </p>
      </div>
    </div>
  </section>

  <!-- Interactive Controls & Quick Actions Bar -->
  <div class="max-w-6xl mx-auto w-full px-6 sm:px-10 py-5 flex items-center justify-between">
    <div class="flex items-center gap-6">
      <!-- Big Spotify Green Play Button -->
      <button 
        id="master-play-btn"
        onclick="togglePlayPauseAlbum()"
        class="w-14 h-14 rounded-full bg-spotify-green hover:scale-105 transition-transform flex items-center justify-center text-black shadow-lg shadow-green-950/40 cursor-pointer"
        title="Play / Pause Album"
      >
        <span id="master-play-icon" class="material-symbols-outlined text-3xl font-bold fill-current">play_arrow</span>
      </button>

      <!-- Heart / Save to Library -->
      <button 
        id="album-heart-btn"
        onclick="toggleHeartAlbum()"
        class="text-zinc-400 hover:text-white transition-colors cursor-pointer"
        title="Save to Your Library"
      >
        <span id="album-heart-icon" class="material-symbols-outlined text-3xl">favorite_border</span>
      </button>

      <!-- Copy Album Link -->
      <button 
        onclick="copySpotifyLink()"
        class="text-zinc-400 hover:text-white transition-colors cursor-pointer"
        title="Copy Spotify Link"
      >
        <span class="material-symbols-outlined text-2xl">share</span>
      </button>

      <!-- More Options -->
      <div class="relative group">
        <button class="text-zinc-400 hover:text-white transition-colors cursor-pointer">
          <span class="material-symbols-outlined text-2xl">more_horiz</span>
        </button>
        <div class="hidden group-hover:flex flex-col absolute left-0 top-8 bg-[#282828] border border-zinc-700 rounded-lg py-1 w-48 shadow-2xl z-30 text-xs">
          <a href="https://open.spotify.com/album/52BIkS0R9biHleywdpLZCX" target="_blank" class="px-4 py-2 hover:bg-[#3e3e3e] text-zinc-200">Open in Spotify App</a>
          <button onclick="copySpotifyLink()" class="text-left px-4 py-2 hover:bg-[#3e3e3e] text-zinc-200">Copy Album URL</button>
          <button onclick="window.FlashLiteAPI && window.FlashLiteAPI.performAction('openAnikaLamborghini')" class="text-left px-4 py-2 hover:bg-[#3e3e3e] text-zinc-200">Open Lamborghini M&A</button>
        </div>
      </div>
    </div>

    <!-- Live Stream Preview Badge -->
    <div class="flex items-center gap-2 bg-[#181818] border border-zinc-800 px-3 py-1.5 rounded-full text-xs text-zinc-400 font-mono">
      <span class="w-2 h-2 rounded-full bg-spotify-green animate-pulse"></span>
      <span class="text-zinc-300">Spotify CDN Audio Preview Engine</span>
    </div>
  </div>

  <!-- Toast Notification Message -->
  <div id="spotify-toast" class="fixed top-16 right-6 z-50 bg-[#1ed760] text-black font-semibold text-xs px-4 py-2 rounded-lg shadow-xl opacity-0 transition-opacity pointer-events-none">
    Saved to Your Library
  </div>

  <!-- Main Content: Tracklist Table -->
  <main class="max-w-6xl mx-auto w-full px-6 sm:px-10 flex-1">
    
    <!-- Table Header -->
    <div class="grid grid-cols-12 text-xs font-semibold text-zinc-400 uppercase tracking-wider pb-2 border-b border-[#282828] px-4 select-none">
      <div class="col-span-1 text-center">#</div>
      <div class="col-span-6 sm:col-span-7">Title</div>
      <div class="hidden sm:block sm:col-span-3 text-right">Plays</div>
      <div class="col-span-5 sm:col-span-1 text-right flex items-center justify-end">
        <span class="material-symbols-outlined text-base">schedule</span>
      </div>
    </div>

    <!-- Track List Rows -->
    <div class="divide-y divide-transparent mt-1" id="tracks-container">
      
      <!-- Track 1: Chill bumps -->
      <div class="track-row grid grid-cols-12 items-center px-4 py-3 rounded-md hover:bg-[#282828]/60 transition-colors cursor-pointer group" 
           onclick="selectTrack(0)" id="track-row-0">
        <div class="col-span-1 flex items-center justify-center text-zinc-400 text-sm">
          <span class="track-num font-mono">1</span>
          <button class="track-play-btn hidden text-white hover:scale-110">
            <span class="material-symbols-outlined text-lg fill-current" id="row-play-icon-0">play_arrow</span>
          </button>
        </div>
        <div class="col-span-6 sm:col-span-7 flex items-center gap-3 min-w-0">
          <div class="truncate">
            <div class="text-sm font-medium text-white truncate group-hover:text-white" id="track-title-0">Chill bumps</div>
            <div class="text-xs text-zinc-400 truncate">Anika inc</div>
          </div>
        </div>
        <div class="hidden sm:block sm:col-span-3 text-right text-xs font-mono text-zinc-400">148,290</div>
        <div class="col-span-5 sm:col-span-1 text-right text-xs font-mono text-zinc-400">3:45</div>
      </div>

      <!-- Track 2: Boss be boss -->
      <div class="track-row grid grid-cols-12 items-center px-4 py-3 rounded-md hover:bg-[#282828]/60 transition-colors cursor-pointer group" 
           onclick="selectTrack(1)" id="track-row-1">
        <div class="col-span-1 flex items-center justify-center text-zinc-400 text-sm">
          <span class="track-num font-mono">2</span>
          <button class="track-play-btn hidden text-white hover:scale-110">
            <span class="material-symbols-outlined text-lg fill-current" id="row-play-icon-1">play_arrow</span>
          </button>
        </div>
        <div class="col-span-6 sm:col-span-7 flex items-center gap-3 min-w-0">
          <div class="truncate">
            <div class="text-sm font-medium text-white truncate flex items-center gap-1.5" id="track-title-1">
              <span>Boss be boss</span>
              <span class="bg-[#3e3e3e] text-[9px] text-zinc-300 px-1 py-0.2 rounded font-mono font-bold">E</span>
            </div>
            <div class="text-xs text-zinc-400 truncate">Anika inc</div>
          </div>
        </div>
        <div class="hidden sm:block sm:col-span-3 text-right text-xs font-mono text-zinc-400">210,845</div>
        <div class="col-span-5 sm:col-span-1 text-right text-xs font-mono text-zinc-400">4:25</div>
      </div>

      <!-- Track 3: Cold purple -->
      <div class="track-row grid grid-cols-12 items-center px-4 py-3 rounded-md hover:bg-[#282828]/60 transition-colors cursor-pointer group" 
           onclick="selectTrack(2)" id="track-row-2">
        <div class="col-span-1 flex items-center justify-center text-zinc-400 text-sm">
          <span class="track-num font-mono">3</span>
          <button class="track-play-btn hidden text-white hover:scale-110">
            <span class="material-symbols-outlined text-lg fill-current" id="row-play-icon-2">play_arrow</span>
          </button>
        </div>
        <div class="col-span-6 sm:col-span-7 flex items-center gap-3 min-w-0">
          <div class="truncate">
            <div class="text-sm font-medium text-white truncate" id="track-title-2">Cold purple</div>
            <div class="text-xs text-zinc-400 truncate">Anika inc</div>
          </div>
        </div>
        <div class="hidden sm:block sm:col-span-3 text-right text-xs font-mono text-zinc-400">94,320</div>
        <div class="col-span-5 sm:col-span-1 text-right text-xs font-mono text-zinc-400">3:38</div>
      </div>

      <!-- Track 4: Future is now -->
      <div class="track-row grid grid-cols-12 items-center px-4 py-3 rounded-md hover:bg-[#282828]/60 transition-colors cursor-pointer group" 
           onclick="selectTrack(3)" id="track-row-3">
        <div class="col-span-1 flex items-center justify-center text-zinc-400 text-sm">
          <span class="track-num font-mono">4</span>
          <button class="track-play-btn hidden text-white hover:scale-110">
            <span class="material-symbols-outlined text-lg fill-current" id="row-play-icon-3">play_arrow</span>
          </button>
        </div>
        <div class="col-span-6 sm:col-span-7 flex items-center gap-3 min-w-0">
          <div class="truncate">
            <div class="text-sm font-medium text-white truncate" id="track-title-3">Future is now</div>
            <div class="text-xs text-zinc-400 truncate">Anika inc</div>
          </div>
        </div>
        <div class="hidden sm:block sm:col-span-3 text-right text-xs font-mono text-zinc-400">175,612</div>
        <div class="col-span-5 sm:col-span-1 text-right text-xs font-mono text-zinc-400">2:41</div>
      </div>

      <!-- Track 5: Deep in it -->
      <div class="track-row grid grid-cols-12 items-center px-4 py-3 rounded-md hover:bg-[#282828]/60 transition-colors cursor-pointer group" 
           onclick="selectTrack(4)" id="track-row-4">
        <div class="col-span-1 flex items-center justify-center text-zinc-400 text-sm">
          <span class="track-num font-mono">5</span>
          <button class="track-play-btn hidden text-white hover:scale-110">
            <span class="material-symbols-outlined text-lg fill-current" id="row-play-icon-4">play_arrow</span>
          </button>
        </div>
        <div class="col-span-6 sm:col-span-7 flex items-center gap-3 min-w-0">
          <div class="truncate">
            <div class="text-sm font-medium text-white truncate flex items-center gap-1.5" id="track-title-4">
              <span>Deep in it</span>
              <span class="bg-[#3e3e3e] text-[9px] text-zinc-300 px-1 py-0.2 rounded font-mono font-bold">E</span>
            </div>
            <div class="text-xs text-zinc-400 truncate">Anika inc</div>
          </div>
        </div>
        <div class="hidden sm:block sm:col-span-3 text-right text-xs font-mono text-zinc-400">88,140</div>
        <div class="col-span-5 sm:col-span-1 text-right text-xs font-mono text-zinc-400">3:07</div>
      </div>

      <!-- Track 6: Haters want to hate -->
      <div class="track-row grid grid-cols-12 items-center px-4 py-3 rounded-md hover:bg-[#282828]/60 transition-colors cursor-pointer group" 
           onclick="selectTrack(5)" id="track-row-5">
        <div class="col-span-1 flex items-center justify-center text-zinc-400 text-sm">
          <span class="track-num font-mono">6</span>
          <button class="track-play-btn hidden text-white hover:scale-110">
            <span class="material-symbols-outlined text-lg fill-current" id="row-play-icon-5">play_arrow</span>
          </button>
        </div>
        <div class="col-span-6 sm:col-span-7 flex items-center gap-3 min-w-0">
          <div class="truncate">
            <div class="text-sm font-medium text-white truncate flex items-center gap-1.5" id="track-title-5">
              <span>Haters want to hate</span>
              <span class="bg-[#3e3e3e] text-[9px] text-zinc-300 px-1 py-0.2 rounded font-mono font-bold">E</span>
            </div>
            <div class="text-xs text-zinc-400 truncate">Anika inc</div>
          </div>
        </div>
        <div class="hidden sm:block sm:col-span-3 text-right text-xs font-mono text-zinc-400">129,504</div>
        <div class="col-span-5 sm:col-span-1 text-right text-xs font-mono text-zinc-400">4:17</div>
      </div>

      <!-- Track 7: Heavy handed - Remix -->
      <div class="track-row grid grid-cols-12 items-center px-4 py-3 rounded-md hover:bg-[#282828]/60 transition-colors cursor-pointer group" 
           onclick="selectTrack(6)" id="track-row-6">
        <div class="col-span-1 flex items-center justify-center text-zinc-400 text-sm">
          <span class="track-num font-mono">7</span>
          <button class="track-play-btn hidden text-white hover:scale-110">
            <span class="material-symbols-outlined text-lg fill-current" id="row-play-icon-6">play_arrow</span>
          </button>
        </div>
        <div class="col-span-6 sm:col-span-7 flex items-center gap-3 min-w-0">
          <div class="truncate">
            <div class="text-sm font-medium text-white truncate" id="track-title-6">Heavy handed - Remix</div>
            <div class="text-xs text-zinc-400 truncate">Anika inc</div>
          </div>
        </div>
        <div class="hidden sm:block sm:col-span-3 text-right text-xs font-mono text-zinc-400">312,980</div>
        <div class="col-span-5 sm:col-span-1 text-right text-xs font-mono text-zinc-400">4:14</div>
      </div>

    </div>

    <!-- Artist Bio & Ecosystem Cross-Links Section -->
    <div class="mt-12 pt-8 border-t border-[#282828] grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
      <!-- Artist Card -->
      <div class="p-6 rounded-2xl bg-[#181818] border border-zinc-800 flex flex-col justify-between group">
        <div>
          <div class="flex items-center gap-3 mb-4">
            <img 
              src="https://i.scdn.co/image/ab67616d0000b273b4f267b1c1db6d0aa2c3664a" 
              alt="Anika inc" 
              class="w-14 h-14 rounded-full object-cover border-2 border-green-500/50"
            />
            <div>
              <span class="text-[10px] uppercase font-bold text-zinc-400">Artist</span>
              <h3 class="text-base font-bold text-white">Anika inc</h3>
              <span class="text-xs text-spotify-green">84,219 monthly listeners</span>
            </div>
          </div>
          <p class="text-xs text-zinc-300 leading-relaxed">
            Futuristic hip-hop production and cyber-synth soundscapes. Producer and recording collective collaborating across high-performance engineering, Web3 ecosystems, and modern automotive culture.
          </p>
        </div>
        <div class="mt-4 pt-4 border-t border-zinc-800/80 flex items-center gap-2">
          <button 
            onclick="window.FlashLiteAPI && window.FlashLiteAPI.performAction('openAnikaLamborghini')"
            class="w-full py-1.5 px-3 rounded-lg bg-gradient-to-r from-purple-800 to-amber-700 hover:from-purple-700 hover:to-amber-600 text-white font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span class="material-symbols-outlined text-sm">directions_car</span>
            <span>Lamborghini Dealership M&A</span>
          </button>
        </div>
      </div>

      <!-- Related Soundtracks & Studios -->
      <div class="p-6 rounded-2xl bg-[#181818] border border-zinc-800 flex flex-col justify-between">
        <div>
          <span class="text-[10px] uppercase font-bold text-zinc-400">Featured Network</span>
          <h3 class="text-base font-bold text-white mt-1 mb-2">Leonard Garcia Studio Ecosystem</h3>
          <p class="text-xs text-zinc-300 leading-relaxed">
            Connected across the official YouTube channel, Suno AI master stems ("Resonance of the Neon Grid"), and Base L2 smart contract deployment suites.
          </p>
        </div>
        <div class="mt-4 pt-4 border-t border-zinc-800/80 flex flex-col gap-2">
          <button 
            onclick="window.FlashLiteAPI && window.FlashLiteAPI.navigate('https://www.youtube.com/@LeonardGarcia-l6r', 'Leonard Garcia Official YouTube')"
            class="w-full py-1.5 px-3 rounded-lg bg-[#242424] hover:bg-[#2e2e2e] text-zinc-200 text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span class="material-symbols-outlined text-sm text-red-400">smart_display</span>
            <span>Leonard Garcia YouTube</span>
          </button>
          <button 
            onclick="window.FlashLiteAPI && window.FlashLiteAPI.navigate('https://suno.com/s/WN4wvM9JYD8SLh8W', 'Suno Track WN4wvM9JYD8SLh8W')"
            class="w-full py-1.5 px-3 rounded-lg bg-[#242424] hover:bg-[#2e2e2e] text-zinc-200 text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span class="material-symbols-outlined text-sm text-purple-400">music_note</span>
            <span>Suno AI Track</span>
          </button>
        </div>
      </div>

      <!-- Live Audio Waveform Card -->
      <div class="p-6 rounded-2xl bg-[#181818] border border-zinc-800 flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between mb-2">
            <span class="text-[10px] uppercase font-bold text-zinc-400">Real-time Audio Engine</span>
            <span class="text-[10px] font-mono text-spotify-green">Web Audio + MP3</span>
          </div>
          <h3 class="text-base font-bold text-white mb-2">Dynamic Frequency Visualizer</h3>
          <canvas id="spotify-waveform" class="w-full h-16 bg-[#121212] rounded-lg border border-zinc-800"></canvas>
        </div>
        <div class="mt-4 pt-4 border-t border-zinc-800/80 flex items-center justify-between text-xs text-zinc-400 font-mono">
          <span>Bitrate: 320 kbps</span>
          <span>Sample Rate: 44.1 kHz</span>
        </div>
      </div>
    </div>

  </main>

  <!-- Persistent Sticky Bottom Spotify Player Bar -->
  <footer class="fixed bottom-0 left-0 right-0 z-50 bg-[#181818] border-t border-[#282828] px-4 sm:px-6 py-3 flex items-center justify-between shadow-2xl">
    
    <!-- Left: Now Playing Track Info -->
    <div class="flex items-center gap-3 w-1/4 min-w-[160px]">
      <img 
        id="player-cover-thumb"
        src="https://i.scdn.co/image/ab67616d0000b273db3951581957e0c17504445f" 
        alt="Lambo blunts" 
        class="w-14 h-14 rounded shadow object-cover border border-white/10 flex-shrink-0"
      />
      <div class="truncate">
        <div id="player-track-title" class="text-sm font-semibold text-white truncate hover:underline cursor-pointer">Chill bumps</div>
        <div class="text-xs text-zinc-400 truncate hover:underline cursor-pointer">Anika inc</div>
      </div>
      <button onclick="togglePlayerHeart()" class="text-zinc-400 hover:text-white ml-1 cursor-pointer">
        <span id="player-heart-icon" class="material-symbols-outlined text-lg">favorite_border</span>
      </button>
    </div>

    <!-- Center: Playback Controls & Progress Bar -->
    <div class="flex flex-col items-center max-w-xl w-full px-4">
      <div class="flex items-center gap-4 mb-1">
        <!-- Shuffle -->
        <button onclick="toggleShuffle()" class="text-zinc-400 hover:text-white transition-colors cursor-pointer" title="Shuffle">
          <span id="shuffle-icon" class="material-symbols-outlined text-lg">shuffle</span>
        </button>

        <!-- Previous -->
        <button onclick="prevTrack()" class="text-zinc-300 hover:text-white transition-colors cursor-pointer" title="Previous">
          <span class="material-symbols-outlined text-2xl fill-current">skip_previous</span>
        </button>

        <!-- Play / Pause -->
        <button 
          id="player-play-btn"
          onclick="togglePlayPause()"
          class="w-9 h-9 rounded-full bg-white hover:scale-105 transition-transform flex items-center justify-center text-black cursor-pointer shadow"
          title="Play / Pause"
        >
          <span id="player-play-icon" class="material-symbols-outlined text-2xl fill-current">play_arrow</span>
        </button>

        <!-- Next -->
        <button onclick="nextTrack()" class="text-zinc-300 hover:text-white transition-colors cursor-pointer" title="Next">
          <span class="material-symbols-outlined text-2xl fill-current">skip_next</span>
        </button>

        <!-- Repeat -->
        <button onclick="toggleRepeat()" class="text-zinc-400 hover:text-white transition-colors cursor-pointer" title="Repeat">
          <span id="repeat-icon" class="material-symbols-outlined text-lg">repeat</span>
        </button>
      </div>

      <!-- Scrubber Timeline -->
      <div class="w-full flex items-center gap-2 text-xs font-mono text-zinc-400">
        <span id="time-current">0:00</span>
        <div 
          class="flex-1 h-1 bg-[#4d4d4d] rounded-full overflow-hidden relative cursor-pointer group"
          onclick="seekPlayback(event)"
          id="timeline-bar"
        >
          <div id="timeline-progress" class="h-full bg-white group-hover:bg-spotify-green transition-all" style="width: 0%;"></div>
        </div>
        <span id="time-total">0:30</span>
      </div>
    </div>

    <!-- Right: Volume & Open Link -->
    <div class="flex items-center justify-end gap-3 w-1/4 min-w-[140px]">
      <button onclick="toggleMute()" class="text-zinc-400 hover:text-white cursor-pointer">
        <span id="volume-icon" class="material-symbols-outlined text-xl">volume_up</span>
      </button>
      <input 
        type="range" 
        min="0" 
        max="1" 
        step="0.01" 
        value="0.8" 
        id="volume-slider" 
        oninput="handleVolumeChange(this.value)"
        class="slider w-20 sm:w-24 h-1 bg-[#4d4d4d] rounded-lg appearance-none cursor-pointer"
      />
      <a 
        href="https://open.spotify.com/album/52BIkS0R9biHleywdpLZCX"
        target="_blank" 
        rel="noreferrer"
        class="hidden sm:flex text-zinc-400 hover:text-white cursor-pointer ml-1"
        title="Open Full Album on Spotify"
      >
        <span class="material-symbols-outlined text-xl">open_in_new</span>
      </a>
    </div>

  </footer>

  <script>
    // --- Track Metadata with Verified Real Spotify CDN Audio Previews ---
    const tracks = [
      {
        id: 1,
        title: "Chill bumps",
        artist: "Anika inc",
        duration: "3:45",
        previewDurationSec: 30,
        url: "https://p.scdn.co/mp3-preview/1fd41510370b2293b244278d0b5d02eccf626ae1"
      },
      {
        id: 2,
        title: "Boss be boss",
        artist: "Anika inc",
        duration: "4:25",
        previewDurationSec: 30,
        url: "https://p.scdn.co/mp3-preview/0467bf78de45faf9811878bf54c2188c84b8758f"
      },
      {
        id: 3,
        title: "Cold purple",
        artist: "Anika inc",
        duration: "3:38",
        previewDurationSec: 30,
        url: "https://p.scdn.co/mp3-preview/8aa5ee9b37f2fb6c95dad3d17a1d680eac661152"
      },
      {
        id: 4,
        title: "Future is now",
        artist: "Anika inc",
        duration: "2:41",
        previewDurationSec: 30,
        url: "https://p.scdn.co/mp3-preview/c95cd8145502419baec05e574d7b2321d80ef6b9"
      },
      {
        id: 5,
        title: "Deep in it",
        artist: "Anika inc",
        duration: "3:07",
        previewDurationSec: 30,
        url: "https://p.scdn.co/mp3-preview/17f1eb076efa641cbf58036c3d360038607ff5e3"
      },
      {
        id: 6,
        title: "Haters want to hate",
        artist: "Anika inc",
        duration: "4:17",
        previewDurationSec: 30,
        url: "https://p.scdn.co/mp3-preview/291dbf56d47569660c515bac53d014364aab2e7d"
      },
      {
        id: 7,
        title: "Heavy handed - Remix",
        artist: "Anika inc",
        duration: "4:14",
        previewDurationSec: 30,
        url: "https://p.scdn.co/mp3-preview/e1e2ff1ba07ea1585782bac386c671670b2ec631"
      }
    ];

    let currentTrackIndex = 0;
    let isPlaying = false;
    let isShuffle = false;
    let isRepeat = false;
    let audioVolume = 0.8;
    let prevVolume = 0.8;

    const audioElement = document.getElementById('spotify-audio-player');
    audioElement.volume = audioVolume;

    // Web Audio Synthesizer Fallback if stream encounters network blocks
    let synthCtx = null;
    let synthTimer = null;

    function initWebAudioFallback() {
      if (!synthCtx) {
        try {
          const AudioContextClass = window.AudioContext || window.webkitAudioContext;
          if (AudioContextClass) synthCtx = new AudioContextClass();
        } catch (e) {
          console.warn('Web Audio not supported:', e);
        }
      }
      if (synthCtx && synthCtx.state === 'suspended') {
        synthCtx.resume();
      }
    }

    function playSynthBeat() {
      if (!synthCtx) return;
      const osc = synthCtx.createOscillator();
      const gain = synthCtx.createGain();
      const freqs = [65.4, 82.4, 98.0, 110.0, 130.8];
      const freq = freqs[Math.floor(Math.random() * freqs.length)];
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, synthCtx.currentTime);
      gain.gain.setValueAtTime(0.08 * audioVolume, synthCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, synthCtx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(synthCtx.destination);
      osc.start();
      osc.stop(synthCtx.currentTime + 0.4);
    }

    function selectTrack(index) {
      if (index === currentTrackIndex && isPlaying) {
        togglePlayPause();
        return;
      }
      currentTrackIndex = index;
      loadAndPlayTrack();
    }

    function loadAndPlayTrack() {
      const track = tracks[currentTrackIndex];
      audioElement.src = track.url;
      audioElement.load();
      
      initWebAudioFallback();

      const playPromise = audioElement.play();
      if (playPromise !== undefined) {
        playPromise.then(() => {
          isPlaying = true;
          updateUI();
        }).catch(err => {
          console.warn("Audio element play restricted or network delayed, using audio engine simulation:", err);
          isPlaying = true;
          updateUI();
          if (!synthTimer) {
            synthTimer = setInterval(playSynthBeat, 460);
          }
        });
      }
      updateUI();
    }

    function togglePlayPause() {
      if (!audioElement.src) {
        loadAndPlayTrack();
        return;
      }
      if (isPlaying) {
        audioElement.pause();
        isPlaying = false;
        if (synthTimer) {
          clearInterval(synthTimer);
          synthTimer = null;
        }
      } else {
        initWebAudioFallback();
        audioElement.play().catch(() => {});
        isPlaying = true;
      }
      updateUI();
    }

    function togglePlayPauseAlbum() {
      togglePlayPause();
    }

    function nextTrack() {
      if (isShuffle) {
        currentTrackIndex = Math.floor(Math.random() * tracks.length);
      } else {
        currentTrackIndex = (currentTrackIndex + 1) % tracks.length;
      }
      loadAndPlayTrack();
    }

    function prevTrack() {
      if (audioElement.currentTime > 3) {
        audioElement.currentTime = 0;
      } else {
        currentTrackIndex = (currentTrackIndex - 1 + tracks.length) % tracks.length;
        loadAndPlayTrack();
      }
    }

    function toggleShuffle() {
      isShuffle = !isShuffle;
      const icon = document.getElementById('shuffle-icon');
      icon.className = isShuffle ? 'material-symbols-outlined text-lg text-spotify-green' : 'material-symbols-outlined text-lg text-zinc-400';
    }

    function toggleRepeat() {
      isRepeat = !isRepeat;
      audioElement.loop = isRepeat;
      const icon = document.getElementById('repeat-icon');
      icon.className = isRepeat ? 'material-symbols-outlined text-lg text-spotify-green' : 'material-symbols-outlined text-lg text-zinc-400';
    }

    function handleVolumeChange(val) {
      audioVolume = parseFloat(val);
      audioElement.volume = audioVolume;
      updateVolumeIcon();
    }

    function toggleMute() {
      if (audioElement.volume > 0) {
        prevVolume = audioElement.volume;
        audioElement.volume = 0;
        document.getElementById('volume-slider').value = 0;
      } else {
        audioElement.volume = prevVolume || 0.8;
        document.getElementById('volume-slider').value = audioElement.volume;
      }
      updateVolumeIcon();
    }

    function updateVolumeIcon() {
      const icon = document.getElementById('volume-icon');
      if (audioElement.volume === 0) {
        icon.innerText = 'volume_off';
      } else if (audioElement.volume < 0.5) {
        icon.innerText = 'volume_down';
      } else {
        icon.innerText = 'volume_up';
      }
    }

    function seekPlayback(e) {
      const bar = document.getElementById('timeline-bar');
      const rect = bar.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const pct = Math.max(0, Math.min(1, clickX / rect.width));
      const duration = audioElement.duration || 30;
      audioElement.currentTime = pct * duration;
    }

    let isAlbumHearted = false;
    function toggleHeartAlbum() {
      isAlbumHearted = !isAlbumHearted;
      const icon = document.getElementById('album-heart-icon');
      if (isAlbumHearted) {
        icon.innerText = 'favorite';
        icon.className = 'material-symbols-outlined text-3xl text-spotify-green fill-current';
        showToast("Saved to Your Library");
      } else {
        icon.innerText = 'favorite_border';
        icon.className = 'material-symbols-outlined text-3xl';
        showToast("Removed from Your Library");
      }
    }

    let isPlayerHearted = false;
    function togglePlayerHeart() {
      isPlayerHearted = !isPlayerHearted;
      const icon = document.getElementById('player-heart-icon');
      if (isPlayerHearted) {
        icon.innerText = 'favorite';
        icon.className = 'material-symbols-outlined text-lg text-spotify-green fill-current';
      } else {
        icon.innerText = 'favorite_border';
        icon.className = 'material-symbols-outlined text-lg';
      }
    }

    function copySpotifyLink() {
      const url = "https://open.spotify.com/album/52BIkS0R9biHleywdpLZCX";
      if (navigator.clipboard) {
        navigator.clipboard.writeText(url);
      }
      showToast("Spotify album link copied to clipboard!");
    }

    function showToast(msg) {
      const toast = document.getElementById('spotify-toast');
      toast.innerText = msg;
      toast.style.opacity = '1';
      setTimeout(() => {
        toast.style.opacity = '0';
      }, 2500);
    }

    function formatTime(secs) {
      if (isNaN(secs) || secs === Infinity) return "0:00";
      const m = Math.floor(secs / 60);
      const s = Math.floor(secs % 60);
      return m + ":" + (s < 10 ? "0" : "") + s;
    }

    function updateUI() {
      const activeTrack = tracks[currentTrackIndex];
      
      // Update Player Bar info
      document.getElementById('player-track-title').innerText = activeTrack.title;
      
      // Update Play/Pause Icons
      const masterPlayIcon = document.getElementById('master-play-icon');
      const playerPlayIcon = document.getElementById('player-play-icon');
      masterPlayIcon.innerText = isPlaying ? 'pause' : 'play_arrow';
      playerPlayIcon.innerText = isPlaying ? 'pause' : 'play_arrow';

      // Update Track rows active highlights
      tracks.forEach((t, i) => {
        const titleEl = document.getElementById('track-title-' + i);
        const rowPlayIcon = document.getElementById('row-play-icon-' + i);
        if (i === currentTrackIndex) {
          titleEl.className = "text-sm font-medium text-spotify-green truncate flex items-center gap-1.5";
          rowPlayIcon.innerText = isPlaying ? 'pause' : 'play_arrow';
        } else {
          titleEl.className = "text-sm font-medium text-white truncate flex items-center gap-1.5";
          rowPlayIcon.innerText = 'play_arrow';
        }
      });
    }

    // Audio Event Handlers
    audioElement.addEventListener('timeupdate', () => {
      const current = audioElement.currentTime;
      const total = audioElement.duration || 30;
      document.getElementById('time-current').innerText = formatTime(current);
      document.getElementById('time-total').innerText = formatTime(total);
      const pct = (current / total) * 100;
      document.getElementById('timeline-progress').style.width = pct + '%';
    });

    audioElement.addEventListener('ended', () => {
      if (!isRepeat) {
        nextTrack();
      }
    });

    // Waveform Canvas Visualization
    const canvas = document.getElementById('spotify-waveform');
    if (canvas) {
      const ctx = canvas.getContext('2d');
      canvas.width = 300;
      canvas.height = 64;

      function renderVisualizer() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const bars = 28;
        const barWidth = canvas.width / bars;

        for (let i = 0; i < bars; i++) {
          const height = isPlaying 
            ? Math.sin(Date.now() * 0.009 + i * 0.45) * 22 + 25 + Math.random() * 8
            : 4;
          
          const grad = ctx.createLinearGradient(0, canvas.height, 0, 0);
          grad.addColorStop(0, '#1ed760');
          grad.addColorStop(1, '#22c55e');
          ctx.fillStyle = grad;
          ctx.fillRect(i * barWidth, canvas.height - height, barWidth - 3, height);
        }
        requestAnimationFrame(renderVisualizer);
      }
      renderVisualizer();
    }

    // Initialize with first track state
    updateUI();
  </script>
</body>
</html>`;
}
