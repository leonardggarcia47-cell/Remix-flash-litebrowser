import { Breadcrumb } from '../types';

export const COINBASE_REFERRAL_URL = 'https://coinbase.com/join/ZNY2NZL?src=android-share';
export const COINBASE_REFERRAL_CODE = 'ZNY2NZL';
export const AISTUDIO_APPLET_URL = 'https://aistudio.google.com/apps/7924344e-9d81-4cc2-88fe-245679d3c50d?showPreview=true';
export const AISTUDIO_APPLET_ID = '7924344e-9d81-4cc2-88fe-245679d3c50d';
export const MASTER_WALLET_ADDRESS = '0x2E85106E70B556bc88dd36131A2650b1bd81dF16';

/**
 * Checks if a string or URL targets Leonard Garcia's Coinbase referral link
 */
export function isCoinbaseReferralUrl(input: string): boolean {
  if (!input) return false;
  const s = input.trim().toLowerCase();
  return (
    s.includes('coinbase.com/join/zny2nzl') ||
    s.includes('zny2nzl') ||
    s === 'coinbase' ||
    s === 'coinbase referral' ||
    s === 'coinbase join' ||
    s === 'leonard garcia coinbase' ||
    s.includes('coinbase.com/join') ||
    (s.includes('coinbase') && s.includes('referral'))
  );
}

/**
 * Checks if a string or URL targets the AI Studio Applet URL
 */
export function isAiStudioAppletUrl(input: string): boolean {
  if (!input) return false;
  const s = input.trim().toLowerCase();
  return (
    s.includes('aistudio.google.com/apps/7924344e-9d81-4cc2-88fe-245679d3c50d') ||
    s.includes('7924344e-9d81-4cc2-88fe-245679d3c50d') ||
    s === 'ai studio' ||
    s === 'aistudio' ||
    s === 'google ai studio' ||
    s === 'applet preview' ||
    s.includes('aistudio.google.com/apps')
  );
}

/**
 * Checks if the prompt contains both URLs concatenated or provided together
 */
export function isCombinedCoinbaseAiStudioPrompt(input: string): boolean {
  if (!input) return false;
  const s = input.trim().toLowerCase();
  return (
    (s.includes('aistudio.google.com') || s.includes('7924344e')) &&
    (s.includes('coinbase.com') || s.includes('zny2nzl'))
  );
}

/**
 * Generates an authentic, high-converting Coinbase VIP Portal & On-Ramp page
 */
export function getCoinbasePortalPageHtml(): string {
  return `<!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8">
  <title>Coinbase — Leonard Garcia VIP Referral & Base Gateway</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600;700&display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0" rel="stylesheet" />
  <style>
    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      background-color: #0a0b0d;
      color: #ffffff;
    }
    .cb-blue { background-color: #0052ff; }
    .cb-blue-hover:hover { background-color: #0045d8; }
    .text-cb-blue { color: #0052ff; }
    .border-cb-blue { border-color: #0052ff; }
  </style>
</head>
<body class="min-h-screen bg-[#0a0b0d] text-white selection:bg-[#0052ff] selection:text-white">

  <!-- Coinbase Top Header -->
  <header class="sticky top-0 z-50 bg-[#0a0b0d]/90 backdrop-blur-md border-b border-[#1e2025] px-6 py-3.5 flex items-center justify-between">
    <div class="flex items-center gap-3">
      <div class="w-8 h-8 rounded-full bg-[#0052ff] flex items-center justify-center font-black text-white text-base shadow-lg shadow-blue-500/20">
        C
      </div>
      <div>
        <div class="flex items-center gap-2">
          <span class="text-lg font-black tracking-tight text-white">coinbase</span>
          <span class="px-2 py-0.5 rounded-full text-[10px] font-mono bg-blue-500/20 text-blue-400 border border-blue-500/40">
            OFFICIAL REFERRAL
          </span>
        </div>
        <div class="text-[11px] font-mono text-zinc-400">
          Invited by <strong class="text-white">Leonard Garcia</strong> (Code: <span class="text-blue-400 font-bold">ZNY2NZL</span>)
        </div>
      </div>
    </div>

    <div class="flex items-center gap-3">
      <a 
        href="${COINBASE_REFERRAL_URL}" 
        target="_blank" 
        rel="noopener noreferrer"
        class="px-4 py-2 rounded-xl bg-[#0052ff] hover:bg-[#0045d8] text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-blue-600/30 transition transform hover:-translate-y-0.5"
      >
        <span>Claim Free Crypto Bonus</span>
        <span class="material-symbols-outlined text-sm">arrow_forward</span>
      </a>
    </div>
  </header>

  <!-- Main Hero Banner -->
  <main class="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
    <div class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0d1424] via-[#0f172a] to-[#0a0b0d] border border-blue-500/40 p-8 sm:p-10 shadow-2xl">
      <div class="absolute -top-24 -right-24 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none"></div>
      
      <div class="relative z-10 max-w-2xl space-y-4">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs font-mono font-semibold">
          <span class="w-2 h-2 rounded-full bg-blue-400 animate-ping"></span>
          BASE L2 NATIVE FIAT ON-RAMP & PRIME PORTAL
        </div>
        
        <h1 class="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
          Join Coinbase with <br />
          <span class="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-300">
            Leonard Garcia's VIP Link
          </span>
        </h1>

        <p class="text-sm sm:text-base text-zinc-300 leading-relaxed">
          Create an account on the world's most trusted cryptocurrency platform. Get free Bitcoin or crypto on your first trade, zero-fee direct on-ramps to Coinbase Base Layer-2, and institutional-grade custody.
        </p>

        <!-- Referral Link Display & Copy Action -->
        <div class="p-4 rounded-2xl bg-[#0a0b0d]/80 border border-[#262b36] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div class="space-y-0.5">
            <span class="text-[10px] uppercase font-mono text-zinc-400 tracking-wider">YOUR EXCLUSIVE REFERRAL URL</span>
            <div class="font-mono text-xs sm:text-sm text-blue-400 font-bold break-all select-all">
              ${COINBASE_REFERRAL_URL}
            </div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button 
              onclick="navigator.clipboard.writeText('${COINBASE_REFERRAL_URL}'); alert('Copied Coinbase Referral Link: ${COINBASE_REFERRAL_URL}');"
              class="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-mono text-xs font-bold transition flex items-center gap-1.5 cursor-pointer border border-zinc-700"
            >
              <span class="material-symbols-outlined text-sm">content_copy</span>
              <span>Copy Link</span>
            </button>
            <a 
              href="${COINBASE_REFERRAL_URL}" 
              target="_blank" 
              rel="noopener noreferrer"
              class="px-5 py-2 rounded-xl bg-[#0052ff] hover:bg-[#0045d8] text-white font-bold text-xs transition flex items-center gap-1.5 shadow-lg shadow-blue-500/20"
            >
              <span>Open on Coinbase</span>
              <span class="material-symbols-outlined text-sm">open_in_new</span>
            </a>
          </div>
        </div>
      </div>
    </div>

    <!-- Feature Grid -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
      <!-- Card 1: Base Layer-2 Integration -->
      <div class="p-6 rounded-2xl bg-[#111318] border border-[#1e222d] space-y-3">
        <div class="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold">
          <span class="material-symbols-outlined">layers</span>
        </div>
        <h3 class="text-base font-bold text-white">Base Layer-2 Sequencer</h3>
        <p class="text-xs text-zinc-400 leading-relaxed">
          Base was created by Coinbase. Transfer funds, withdraw ETH and USDC directly to Base L2 with sub-cent gas fees.
        </p>
        <div class="pt-2">
          <span class="text-[11px] font-mono text-blue-400 font-semibold">Chain ID: 8453 (Mainnet)</span>
        </div>
      </div>

      <!-- Card 2: Master Target Treasury Wallet -->
      <div class="p-6 rounded-2xl bg-[#111318] border border-[#1e222d] space-y-3">
        <div class="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold">
          <span class="material-symbols-outlined">account_balance_wallet</span>
        </div>
        <h3 class="text-base font-bold text-white">Direct Treasury Ingress</h3>
        <p class="text-xs text-zinc-400 leading-relaxed">
          Easily fund the Anika Incorporated Master Target Wallet on Base Mainnet directly from your Coinbase balance.
        </p>
        <div class="pt-2 font-mono text-[10px] text-zinc-400 break-all select-all">
          ${MASTER_WALLET_ADDRESS}
        </div>
      </div>

      <!-- Card 3: Free Crypto Sign-up Bonus -->
      <div class="p-6 rounded-2xl bg-[#111318] border border-[#1e222d] space-y-3">
        <div class="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold">
          <span class="material-symbols-outlined">card_giftcard</span>
        </div>
        <h3 class="text-base font-bold text-white">Invite Bonus Reward</h3>
        <p class="text-xs text-zinc-400 leading-relaxed">
          When you sign up using code <strong class="text-amber-400">ZNY2NZL</strong> and buy or sell crypto, both you and Leonard receive a crypto reward.
        </p>
        <div class="pt-2">
          <span class="text-[11px] font-mono text-amber-300 font-bold">Referral Code: ZNY2NZL</span>
        </div>
      </div>
    </div>

    <!-- Connected Applet Live Preview Reference -->
    <div class="p-6 rounded-2xl bg-gradient-to-r from-purple-950/40 via-indigo-950/40 to-slate-900 border border-purple-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div class="space-y-1">
        <div class="flex items-center gap-2">
          <span class="material-symbols-outlined text-purple-400 text-lg">auto_awesome</span>
          <h4 class="text-sm font-bold text-white">Google AI Studio Applet Live Preview</h4>
        </div>
        <p class="text-xs text-zinc-400 font-mono">
          Applet ID: ${AISTUDIO_APPLET_ID} • Powered by Gemini 3.8 Flash
        </p>
      </div>

      <div class="flex items-center gap-2">
        <button 
          onclick="navigator.clipboard.writeText('${AISTUDIO_APPLET_URL}'); alert('Copied AI Studio Applet URL: ${AISTUDIO_APPLET_URL}');"
          class="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-mono text-zinc-300 border border-zinc-700 transition"
        >
          Copy Applet Link
        </button>
        <a 
          href="${AISTUDIO_APPLET_URL}" 
          target="_blank" 
          rel="noopener noreferrer"
          class="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-xs font-bold text-white transition flex items-center gap-1 shadow"
        >
          <span>Open AI Studio</span>
          <span class="material-symbols-outlined text-xs">open_in_new</span>
        </a>
      </div>
    </div>

    <!-- Quick Navigation Shortcuts within Browser -->
    <div class="text-center pt-4">
      <p class="text-xs text-zinc-500">
        You are browsing inside Remix Flash-Lite Browser. You can also explore the Base Network Panel, Crypto Portfolio, and Closed-Loop Banking from the top bar.
      </p>
    </div>
  </main>
</body>
</html>`;
}

/**
 * Generates an interactive Google AI Studio Applet Inspection & Launch page
 */
export function getAiStudioPreviewPageHtml(): string {
  return `<!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8">
  <title>Google AI Studio — Applet 7924344e Live Preview</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0" rel="stylesheet" />
  <style>
    body { font-family: 'Roboto', sans-serif; background-color: #131314; color: #e3e3e3; }
  </style>
</head>
<body class="min-h-screen bg-[#131314] text-[#e3e3e3]">
  <header class="bg-[#1e1f20] border-b border-[#313335] px-6 py-3.5 flex items-center justify-between">
    <div class="flex items-center gap-3">
      <div class="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 via-purple-600 to-amber-500 flex items-center justify-center text-white font-bold">
        <span class="material-symbols-outlined text-lg">auto_awesome</span>
      </div>
      <div>
        <h1 class="text-sm font-bold text-white">Google AI Studio Build</h1>
        <p class="text-[11px] font-mono text-zinc-400">Applet: ${AISTUDIO_APPLET_ID}</p>
      </div>
    </div>

    <div class="flex items-center gap-2">
      <a 
        href="${AISTUDIO_APPLET_URL}" 
        target="_blank" 
        rel="noopener noreferrer"
        class="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 shadow"
      >
        <span>Open in AI Studio</span>
        <span class="material-symbols-outlined text-sm">open_in_new</span>
      </a>
    </div>
  </header>

  <main class="max-w-4xl mx-auto px-6 py-8 space-y-6">
    <div class="p-6 rounded-2xl bg-[#1e1f20] border border-[#313335] space-y-4">
      <div class="flex items-center justify-between">
        <span class="px-2.5 py-1 rounded-full text-xs font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
          ● RUNNING LIVE
        </span>
        <span class="text-xs font-mono text-zinc-400">Parameter: ?showPreview=true</span>
      </div>

      <h2 class="text-2xl font-bold text-white">Remix Flash-Lite Browser</h2>
      <p class="text-xs text-zinc-300">
        AI-native streaming browser generating real-time web experiences, full Web3 smart contract tooling on Base L2, closed-loop financial banking, and supercar telemetry.
      </p>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
        <div class="p-3 rounded-xl bg-[#131314] border border-[#2b2c2e]">
          <span class="text-[10px] font-mono text-zinc-400">COINBASE VIP REFERRAL LINK</span>
          <div class="text-xs font-mono text-blue-400 font-bold truncate mt-1">
            ${COINBASE_REFERRAL_URL}
          </div>
        </div>
        <div class="p-3 rounded-xl bg-[#131314] border border-[#2b2c2e]">
          <span class="text-[10px] font-mono text-zinc-400">REFERRAL CODE</span>
          <div class="text-xs font-mono text-amber-400 font-bold mt-1">
            ${COINBASE_REFERRAL_CODE} (Leonard Garcia)
          </div>
        </div>
      </div>

      <div class="pt-2 flex flex-wrap gap-2">
        <a 
          href="${COINBASE_REFERRAL_URL}" 
          target="_blank" 
          rel="noopener noreferrer"
          class="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5"
        >
          <span>Open Coinbase Invite</span>
          <span class="material-symbols-outlined text-sm">arrow_outward</span>
        </a>
        <button 
          onclick="navigator.clipboard.writeText('${AISTUDIO_APPLET_URL}'); alert('Copied Live Preview Link!');"
          class="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-xs border border-zinc-700"
        >
          Copy Shareable URL
        </button>
      </div>
    </div>
  </main>
</body>
</html>`;
}
