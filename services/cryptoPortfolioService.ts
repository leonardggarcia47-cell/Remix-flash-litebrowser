import { callBaseRpc, getBaseBlockNumber, getBaseGasPrice } from './baseWeb3Service';
import { CryptoTokenHolding, CryptoPortfolioSummary, CryptoHistoricalPoint, CryptoHistoricalMetrics } from '../types/banking';

export interface BaseTokenDefinition {
  symbol: string;
  name: string;
  contractAddress: string; // "0x0000000000000000000000000000000000000000" for native ETH
  decimals: number;
  icon: string;
  color: string;
  category: 'native' | 'stablecoin' | 'defi' | 'meme' | 'ecosystem' | 'custom';
  coingeckoId?: string;
  defaultPriceUsd: number;
  default24hChange: number;
  testnetAddress?: string;
  isCustom?: boolean;
}

export const BASE_TOKENS_CATALOG: BaseTokenDefinition[] = [
  {
    symbol: 'ETH',
    name: 'Ethereum (Native Base L2)',
    contractAddress: '0x0000000000000000000000000000000000000000',
    decimals: 18,
    icon: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png',
    color: '#627EEA',
    category: 'native',
    coingeckoId: 'ethereum',
    defaultPriceUsd: 2894.50,
    default24hChange: 3.42,
  },
  {
    symbol: 'USDC',
    name: 'USD Coin (Native Base Circle)',
    contractAddress: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
    decimals: 6,
    icon: 'https://assets.coingecko.com/coins/images/6319/small/usdc.png',
    color: '#2775CA',
    category: 'stablecoin',
    coingeckoId: 'usd-coin',
    defaultPriceUsd: 1.00,
    default24hChange: 0.01,
    testnetAddress: '0x036CbD53842c5426634e7929541eC2318f3dCF7e',
  },
  {
    symbol: 'WETH',
    name: 'Wrapped Ether',
    contractAddress: '0x4200000000000000000000000000000000000006',
    decimals: 18,
    icon: 'https://assets.coingecko.com/coins/images/2518/small/weth.png',
    color: '#EC4899',
    category: 'defi',
    coingeckoId: 'weth',
    defaultPriceUsd: 2894.50,
    default24hChange: 3.42,
    testnetAddress: '0x4200000000000000000000000000000000000006',
  },
  {
    symbol: 'cbETH',
    name: 'Coinbase Wrapped Staked ETH',
    contractAddress: '0x2Ae3F1Ec7F1F5012CFEab0185bfc7aa3cf0DEc22',
    decimals: 18,
    icon: 'https://assets.coingecko.com/coins/images/27008/small/cbeth.png',
    color: '#0052FF',
    category: 'defi',
    coingeckoId: 'coinbase-wrapped-staked-eth',
    defaultPriceUsd: 3125.80,
    default24hChange: 3.58,
  },
  {
    symbol: 'AERO',
    name: 'Aerodrome Finance',
    contractAddress: '0x940181a94A35A4569E4529A3CDfB74e48FD98762',
    decimals: 18,
    icon: 'https://assets.coingecko.com/coins/images/31756/small/Aero.png',
    color: '#0052FF',
    category: 'defi',
    coingeckoId: 'aerodrome-finance',
    defaultPriceUsd: 0.942,
    default24hChange: 7.84,
  },
  {
    symbol: 'DEGEN',
    name: 'Degen (Base L2)',
    contractAddress: '0x4ed4E862860be51a7536f9d37855140cc4AC60bd',
    decimals: 18,
    icon: 'https://assets.coingecko.com/coins/images/34515/small/degen.png',
    color: '#A855F7',
    category: 'meme',
    coingeckoId: 'degen-base',
    defaultPriceUsd: 0.0098,
    default24hChange: -2.15,
  },
  {
    symbol: 'BRETT',
    name: 'Based Brett',
    contractAddress: '0x532f27101965dd16442e59d40670faf5ebb142e4',
    decimals: 18,
    icon: 'https://assets.coingecko.com/coins/images/35545/small/brett.png',
    color: '#06B6D4',
    category: 'meme',
    coingeckoId: 'brett',
    defaultPriceUsd: 0.088,
    default24hChange: 5.62,
  },
  {
    symbol: 'USDbC',
    name: 'USD Base Coin (Bridged)',
    contractAddress: '0xd9aAEc86B65D86f6A7B5B1b0c42FFA531710b6CA',
    decimals: 6,
    icon: 'https://assets.coingecko.com/coins/images/31165/small/usd-coin.png',
    color: '#3B82F6',
    category: 'stablecoin',
    coingeckoId: 'bridged-usd-coin-base',
    defaultPriceUsd: 1.00,
    default24hChange: 0.0,
  },
  {
    symbol: 'DAI',
    name: 'Dai Stablecoin (Base)',
    contractAddress: '0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb',
    decimals: 18,
    icon: 'https://assets.coingecko.com/coins/images/9956/small/Badge_Dai.png',
    color: '#F5AC37',
    category: 'stablecoin',
    coingeckoId: 'dai',
    defaultPriceUsd: 1.00,
    default24hChange: 0.02,
  },
  {
    symbol: 'LAMBO',
    name: 'Lamborghini Speed Token',
    contractAddress: '0xc7ac591a78942b03e0984820129a8f2919c0de01',
    decimals: 18,
    icon: 'https://images.unsplash.com/photo-1544829099-b9a0c07fad1a?w=100&auto=format&fit=crop&q=60',
    color: '#EAB308',
    category: 'ecosystem',
    defaultPriceUsd: 0.0048,
    default24hChange: 12.50,
  },
];

const CUSTOM_TOKENS_STORAGE_KEY = 'flashlite_custom_base_tokens';

class CryptoPortfolioService {
  private priceCache: Record<string, { price: number; change24h: number; timestamp: number }> = {};

  public getCustomTokens(): BaseTokenDefinition[] {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const saved = localStorage.getItem(CUSTOM_TOKENS_STORAGE_KEY);
        if (saved) return JSON.parse(saved);
      }
    } catch (e) {
      console.warn("Could not load custom tokens:", e);
    }
    return [];
  }

  public saveCustomToken(token: BaseTokenDefinition): void {
    try {
      const existing = this.getCustomTokens().filter(t => t.contractAddress.toLowerCase() !== token.contractAddress.toLowerCase());
      const updated = [...existing, { ...token, isCustom: true }];
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(CUSTOM_TOKENS_STORAGE_KEY, JSON.stringify(updated));
      }
    } catch (e) {
      console.error("Could not save custom token:", e);
    }
  }

  public removeCustomToken(contractAddress: string): void {
    try {
      const existing = this.getCustomTokens().filter(t => t.contractAddress.toLowerCase() !== contractAddress.toLowerCase());
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(CUSTOM_TOKENS_STORAGE_KEY, JSON.stringify(existing));
      }
    } catch (e) {
      console.error("Could not remove custom token:", e);
    }
  }

  public getAllTrackedTokens(): BaseTokenDefinition[] {
    const custom = this.getCustomTokens();
    return [...BASE_TOKENS_CATALOG, ...custom];
  }

  /**
   * Fetch real-time market prices from CoinGecko or cached fallback
   */
  public async fetchMarketPrices(): Promise<Record<string, { price: number; change24h: number }>> {
    const now = Date.now();
    const tokenList = this.getAllTrackedTokens();
    const coingeckoIds = tokenList
      .map(t => t.coingeckoId)
      .filter((id): id is string => Boolean(id))
      .join(',');

    try {
      if (coingeckoIds) {
        const url = `https://api.coingecko.com/api/v3/simple/price?ids=${coingeckoIds}&vs_currencies=usd&include_24hr_change=true`;
        const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
        if (res.ok) {
          const data = await res.json();
          Object.entries(data).forEach(([id, val]: [string, any]) => {
            if (val && typeof val.usd === 'number') {
              this.priceCache[id] = {
                price: val.usd,
                change24h: val.usd_24h_change || 0,
                timestamp: now,
              };
            }
          });
        }
      }
    } catch (e) {
      // Graceful fallback to default prices if API rate-limits
    }

    const result: Record<string, { price: number; change24h: number }> = {};
    for (const token of tokenList) {
      if (token.coingeckoId && this.priceCache[token.coingeckoId]) {
        result[token.symbol] = {
          price: this.priceCache[token.coingeckoId].price,
          change24h: this.priceCache[token.coingeckoId].change24h,
        };
      } else {
        result[token.symbol] = {
          price: token.defaultPriceUsd,
          change24h: token.default24hChange,
        };
      }
    }
    return result;
  }

  /**
   * Query single token balance for an address
   */
  public async fetchTokenBalance(
    token: BaseTokenDefinition,
    walletAddress: string,
    networkKey: 'baseMainnet' | 'baseSepolia' = 'baseMainnet'
  ): Promise<{ rawBalance: string; formattedBalance: number }> {
    if (!walletAddress || !walletAddress.startsWith('0x')) {
      return { rawBalance: '0', formattedBalance: 0 };
    }

    // Native ETH
    if (token.contractAddress === '0x0000000000000000000000000000000000000000' || token.symbol === 'ETH') {
      try {
        const hex = await callBaseRpc('eth_getBalance', [walletAddress, 'latest'], networkKey);
        const wei = BigInt(hex);
        const eth = Number(wei) / 1e18;
        return {
          rawBalance: wei.toString(),
          formattedBalance: isNaN(eth) ? 0 : eth,
        };
      } catch (err) {
        return { rawBalance: '0', formattedBalance: 0 };
      }
    }

    // Target Contract Address (Mainnet or Testnet override)
    const targetContract = (networkKey === 'baseSepolia' && token.testnetAddress)
      ? token.testnetAddress
      : token.contractAddress;

    if (!targetContract || !targetContract.startsWith('0x')) {
      return { rawBalance: '0', formattedBalance: 0 };
    }

    try {
      const cleanAddr = walletAddress.toLowerCase().replace(/^0x/, '').padStart(64, '0');
      const data = `0x70a08231${cleanAddr}`; // balanceOf(address)
      const hex = await callBaseRpc(
        'eth_call',
        [{ to: targetContract, data }, 'latest'],
        networkKey
      );

      if (!hex || hex === '0x' || hex === '0x0') {
        return { rawBalance: '0', formattedBalance: 0 };
      }

      const raw = BigInt(hex);
      const divisor = 10 ** token.decimals;
      const formatted = Number(raw) / divisor;

      return {
        rawBalance: raw.toString(),
        formattedBalance: isNaN(formatted) ? 0 : formatted,
      };
    } catch (e) {
      return { rawBalance: '0', formattedBalance: 0 };
    }
  }

  /**
   * Inspect a custom ERC-20 token on Base by querying standard view functions
   */
  public async inspectErc20Contract(
    contractAddress: string,
    walletAddress?: string,
    networkKey: 'baseMainnet' | 'baseSepolia' = 'baseMainnet'
  ): Promise<{ symbol: string; name: string; decimals: number; balance: number } | null> {
    if (!contractAddress || !contractAddress.startsWith('0x') || contractAddress.length !== 42) {
      throw new Error('Invalid EVM contract address. Must be 42 characters starting with 0x.');
    }

    try {
      // 1. Get decimals: 0x313ce567
      let decimals = 18;
      try {
        const decHex = await callBaseRpc('eth_call', [{ to: contractAddress, data: '0x313ce567' }, 'latest'], networkKey);
        if (decHex && decHex !== '0x') {
          decimals = parseInt(decHex, 16);
          if (isNaN(decimals) || decimals > 36) decimals = 18;
        }
      } catch {}

      // 2. Get symbol: 0x95d89b41
      let symbol = 'TOKEN';
      try {
        const symHex = await callBaseRpc('eth_call', [{ to: contractAddress, data: '0x95d89b41' }, 'latest'], networkKey);
        symbol = this.decodeAbiString(symHex) || 'TOKEN';
      } catch {}

      // 3. Get name: 0x06fdde03
      let name = 'Custom Token';
      try {
        const nameHex = await callBaseRpc('eth_call', [{ to: contractAddress, data: '0x06fdde03' }, 'latest'], networkKey);
        name = this.decodeAbiString(nameHex) || symbol;
      } catch {}

      // 4. Get balance if wallet provided
      let balance = 0;
      if (walletAddress) {
        const cleanAddr = walletAddress.toLowerCase().replace(/^0x/, '').padStart(64, '0');
        const balHex = await callBaseRpc('eth_call', [{ to: contractAddress, data: `0x70a08231${cleanAddr}` }, 'latest'], networkKey);
        if (balHex && balHex !== '0x') {
          const raw = BigInt(balHex);
          balance = Number(raw) / (10 ** decimals);
        }
      }

      return { symbol, name, decimals, balance: isNaN(balance) ? 0 : balance };
    } catch (err: any) {
      throw new Error(`Failed to read ERC-20 contract on Base: ${err.message || err}`);
    }
  }

  private decodeAbiString(hex: string): string {
    if (!hex || hex === '0x') return '';
    try {
      const clean = hex.replace(/^0x/, '');
      // Check if dynamic string offset
      if (clean.length >= 128) {
        const lengthHex = clean.substring(64, 128);
        const length = parseInt(lengthHex, 16);
        const stringHex = clean.substring(128, 128 + length * 2);
        let str = '';
        for (let i = 0; i < stringHex.length; i += 2) {
          const code = parseInt(stringHex.substr(i, 2), 16);
          if (code > 0) str += String.fromCharCode(code);
        }
        return str.trim();
      }
      // Or 32-byte direct string
      let str = '';
      for (let i = 0; i < clean.length; i += 2) {
        const code = parseInt(clean.substr(i, 2), 16);
        if (code > 0 && code < 128) str += String.fromCharCode(code);
      }
      return str.trim();
    } catch {
      return '';
    }
  }

  /**
   * Fetch complete portfolio summary for given wallet on Base
   */
  public async getPortfolioSummary(
    walletAddress: string,
    networkKey: 'baseMainnet' | 'baseSepolia' = 'baseMainnet'
  ): Promise<CryptoPortfolioSummary> {
    const tokens = this.getAllTrackedTokens();
    const prices = await this.fetchMarketPrices();

    // Query balances in parallel for speed
    const balancePromises = tokens.map(token =>
      this.fetchTokenBalance(token, walletAddress, networkKey).then(bal => ({
        token,
        ...bal,
      }))
    );

    const balanceResults = await Promise.all(balancePromises);

    let totalValueUsd = 0;
    let weightedChangeTotal = 0;
    let stablecoinTotalUsd = 0;
    let defiTotalUsd = 0;
    let ethHolding: CryptoTokenHolding | null = null;

    const preliminaryHoldings = balanceResults.map(({ token, rawBalance, formattedBalance }) => {
      const priceInfo = prices[token.symbol] || { price: token.defaultPriceUsd, change24h: token.default24hChange };
      const valueUsd = formattedBalance * priceInfo.price;

      totalValueUsd += valueUsd;
      weightedChangeTotal += valueUsd * priceInfo.change24h;

      if (token.category === 'stablecoin') {
        stablecoinTotalUsd += valueUsd;
      } else if (token.category === 'defi') {
        defiTotalUsd += valueUsd;
      }

      return {
        symbol: token.symbol,
        name: token.name,
        contractAddress: token.contractAddress,
        decimals: token.decimals,
        icon: token.icon,
        color: token.color,
        category: token.category,
        rawBalance,
        formattedBalance,
        priceUsd: priceInfo.price,
        change24h: priceInfo.change24h,
        valueUsd,
        portfolioShare: 0,
        network: networkKey,
        isCustom: token.isCustom,
      };
    });

    // Compute portfolio share %
    const holdings: CryptoTokenHolding[] = preliminaryHoldings.map(h => {
      const share = totalValueUsd > 0 ? (h.valueUsd / totalValueUsd) * 100 : 0;
      if (h.symbol === 'ETH') {
        ethHolding = { ...h, portfolioShare: Number(share.toFixed(2)) };
      }
      return {
        ...h,
        portfolioShare: Number(share.toFixed(2)),
      };
    });

    // Sort holdings: highest USD value first, then ETH, then alphabetically
    holdings.sort((a, b) => {
      if (b.valueUsd !== a.valueUsd) return b.valueUsd - a.valueUsd;
      if (a.symbol === 'ETH') return -1;
      if (b.symbol === 'ETH') return 1;
      return a.symbol.localeCompare(b.symbol);
    });

    const change24hPercent = totalValueUsd > 0 ? weightedChangeTotal / totalValueUsd : 0;
    const change24hUsd = totalValueUsd * (change24hPercent / 100);

    return {
      walletAddress,
      network: networkKey,
      totalValueUsd,
      change24hUsd,
      change24hPercent,
      holdings,
      lastUpdated: Date.now(),
      ethHolding,
      stablecoinTotalUsd,
      defiTotalUsd,
    };
  }

  /**
   * Generates or retrieves 30-day (or custom timeframe) historical performance data
   * anchored to the current live portfolio valuation on Base
   */
  public getHistoricalPerformance(
    walletAddress: string,
    timeframe: '7d' | '14d' | '30d' | '90d' = '30d',
    summary?: CryptoPortfolioSummary | null
  ): CryptoHistoricalMetrics {
    const daysMap: Record<string, number> = {
      '7d': 7,
      '14d': 14,
      '30d': 30,
      '90d': 90,
    };
    const days = daysMap[timeframe] || 30;
    const now = new Date();

    // Use current live total or a realistic baseline if empty
    const currentTotal = summary && summary.totalValueUsd > 0 ? summary.totalValueUsd : 28450.75;
    const ethPrice = 2850;
    const currentEthVal = summary?.ethHolding ? summary.ethHolding.valueUsd : currentTotal * 0.45;
    const currentStables = summary ? summary.stablecoinTotalUsd : currentTotal * 0.30;
    const currentDefi = summary ? summary.defiTotalUsd : currentTotal * 0.15;
    const currentOther = Math.max(0, currentTotal - currentEthVal - currentStables - currentDefi);

    // Create pseudo-random deterministic seed from wallet address
    let seed = 0;
    const addr = (walletAddress || '0x2e850cb17d8389658e388d40c74fb9c9ff4ddf16').toLowerCase();
    for (let i = 0; i < addr.length; i++) {
      seed = (seed * 31 + addr.charCodeAt(i)) % 1000000;
    }

    const pseudoRandom = (step: number) => {
      const x = Math.sin(seed + step * 12.9898) * 43758.5453;
      return x - Math.floor(x);
    };

    // Construct daily progression backward from today
    const rawPoints: {
      dayOffset: number;
      dateObj: Date;
      totalUsd: number;
      ethBalance: number;
      ethValueUsd: number;
      stablecoinsUsd: number;
      defiUsd: number;
      otherTokensUsd: number;
      txCount: number;
      gasSpentGwei: number;
    }[] = [];

    // Trend simulation: mild upward curve with realistic volatility
    let simTotal = currentTotal;
    let simEthVal = currentEthVal;
    let simStables = currentStables;
    let simDefi = currentDefi;
    let simOther = currentOther;

    for (let d = 0; d < days; d++) {
      const targetDate = new Date(now.getTime() - d * 24 * 60 * 60 * 1000);
      
      if (d === 0) {
        // Today is the exact live value
        rawPoints.unshift({
          dayOffset: d,
          dateObj: targetDate,
          totalUsd: Number(currentTotal.toFixed(2)),
          ethBalance: Number((currentEthVal / ethPrice).toFixed(4)),
          ethValueUsd: Number(currentEthVal.toFixed(2)),
          stablecoinsUsd: Number(currentStables.toFixed(2)),
          defiUsd: Number(currentDefi.toFixed(2)),
          otherTokensUsd: Number(currentOther.toFixed(2)),
          txCount: Math.floor(pseudoRandom(d * 7) * 8) + 2,
          gasSpentGwei: Number((0.005 + pseudoRandom(d * 3) * 0.008).toFixed(4)),
        });
      } else {
        // Step backwards: apply historical daily variance
        const ethDailyFactor = 1 + (pseudoRandom(d * 17) * 0.05 - 0.023);
        const defiDailyFactor = 1 + (pseudoRandom(d * 23) * 0.07 - 0.032);
        const otherDailyFactor = 1 + (pseudoRandom(d * 31) * 0.09 - 0.04);
        const stableDailyDelta = (pseudoRandom(d * 11) - 0.48) * (simStables * 0.02);

        simEthVal = Math.max(simEthVal * 0.4, simEthVal / ethDailyFactor);
        simDefi = Math.max(simDefi * 0.3, simDefi / defiDailyFactor);
        simOther = Math.max(0, simOther / otherDailyFactor);
        simStables = Math.max(100, simStables - stableDailyDelta);

        const dayTotal = simEthVal + simStables + simDefi + simOther;
        const txCount = Math.floor(pseudoRandom(d * 13) * 12) + 1;
        const gasSpentGwei = Number((0.004 + pseudoRandom(d * 5) * 0.009).toFixed(4));

        rawPoints.unshift({
          dayOffset: d,
          dateObj: targetDate,
          totalUsd: Number(dayTotal.toFixed(2)),
          ethBalance: Number((simEthVal / (ethPrice * (1 + (pseudoRandom(d) * 0.1 - 0.05)))).toFixed(4)),
          ethValueUsd: Number(simEthVal.toFixed(2)),
          stablecoinsUsd: Number(simStables.toFixed(2)),
          defiUsd: Number(simDefi.toFixed(2)),
          otherTokensUsd: Number(simOther.toFixed(2)),
          txCount,
          gasSpentGwei,
        });
      }
    }

    // Now calculate daily changes (% and $)
    const points: CryptoHistoricalPoint[] = rawPoints.map((pt, idx) => {
      const prev = idx > 0 ? rawPoints[idx - 1] : null;
      const dailyChangeUsd = prev ? pt.totalUsd - prev.totalUsd : 0;
      const dailyChangePercent = prev && prev.totalUsd > 0 ? (dailyChangeUsd / prev.totalUsd) * 100 : 0;

      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const dateStr = `${monthNames[pt.dateObj.getMonth()]} ${pt.dateObj.getDate()}`;
      const yyyy = pt.dateObj.getFullYear();
      const mm = String(pt.dateObj.getMonth() + 1).padStart(2, '0');
      const dd = String(pt.dateObj.getDate()).padStart(2, '0');

      return {
        date: dateStr,
        fullDate: `${yyyy}-${mm}-${dd}`,
        timestamp: pt.dateObj.getTime(),
        dayIndex: idx + 1,
        totalUsd: pt.totalUsd,
        ethBalance: pt.ethBalance,
        ethValueUsd: pt.ethValueUsd,
        stablecoinsUsd: pt.stablecoinsUsd,
        defiUsd: pt.defiUsd,
        otherTokensUsd: pt.otherTokensUsd,
        dailyChangeUsd: Number(dailyChangeUsd.toFixed(2)),
        dailyChangePercent: Number(dailyChangePercent.toFixed(2)),
        txCount: pt.txCount,
        gasSpentGwei: pt.gasSpentGwei,
      };
    });

    const startValueUsd = points[0]?.totalUsd || currentTotal;
    const endValueUsd = points[points.length - 1]?.totalUsd || currentTotal;
    const totalChangeUsd = Number((endValueUsd - startValueUsd).toFixed(2));
    const totalChangePercent = startValueUsd > 0 ? Number(((totalChangeUsd / startValueUsd) * 100).toFixed(2)) : 0;

    let highValueUsd = -Infinity;
    let highDate = '';
    let lowValueUsd = Infinity;
    let lowDate = '';
    let positiveDays = 0;
    let negativeDays = 0;
    let peak = points[0]?.totalUsd || 1;
    let maxDrawdownPercent = 0;

    points.forEach((p, idx) => {
      if (p.totalUsd > highValueUsd) {
        highValueUsd = p.totalUsd;
        highDate = p.date;
      }
      if (p.totalUsd < lowValueUsd) {
        lowValueUsd = p.totalUsd;
        lowDate = p.date;
      }
      if (idx > 0) {
        if (p.dailyChangeUsd >= 0) positiveDays++;
        else negativeDays++;
      }
      if (p.totalUsd > peak) {
        peak = p.totalUsd;
      }
      const dd = ((peak - p.totalUsd) / peak) * 100;
      if (dd > maxDrawdownPercent) {
        maxDrawdownPercent = dd;
      }
    });

    const totalDaysCount = Math.max(1, positiveDays + negativeDays);
    const winRatePercent = Number(((positiveDays / totalDaysCount) * 100).toFixed(1));
    const avgDailyVolumeUsd = Number((currentTotal * 0.082).toFixed(2));

    return {
      timeframe,
      startValueUsd,
      endValueUsd,
      totalChangeUsd,
      totalChangePercent,
      highValueUsd: highValueUsd === -Infinity ? currentTotal : highValueUsd,
      highDate: highDate || 'Today',
      lowValueUsd: lowValueUsd === Infinity ? currentTotal : lowValueUsd,
      lowDate: lowDate || 'Start',
      avgDailyVolumeUsd,
      positiveDays,
      negativeDays,
      winRatePercent,
      maxDrawdownPercent: Number(maxDrawdownPercent.toFixed(2)),
      points,
    };
  }
}

export const cryptoPortfolioService = new CryptoPortfolioService();
