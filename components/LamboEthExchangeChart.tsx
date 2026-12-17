import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

export interface PricePoint {
  timestamp: number;
  timeStr: string;
  priceEth: number;     // 1 LAMBO in Base ETH
  priceUsd: number;     // 1 LAMBO in USD equivalent (assuming ETH ~$3,300)
  volume: number;
  volatility: number;   // volatility index
}

interface LamboEthExchangeChartProps {
  ethUsdRate?: number;
  totalMined?: number;
}

export const LamboEthExchangeChart: React.FC<LamboEthExchangeChartProps> = ({
  ethUsdRate = 3320,
  totalMined = 0,
}) => {
  const [timeframe, setTimeframe] = useState<'1M' | '5M' | '15M' | '1H' | '24H'>('5M');
  const [viewMode, setViewMode] = useState<'lambo_eth' | 'eth_lambo'>('lambo_eth');
  const [isLiveStreaming, setIsLiveStreaming] = useState<boolean>(true);
  
  // Base initial rate: 1 LAMBO = ~0.0004150 Base ETH
  const baseRateRef = useRef<number>(0.0004150);

  // Generate historical initial dataset
  const generateInitialData = (): PricePoint[] => {
    const points: PricePoint[] = [];
    const count = 30;
    const now = Date.now();
    let currentPrice = baseRateRef.current;

    for (let i = count; i >= 0; i--) {
      const t = now - i * 4000;
      // Random walk with mean reversion
      const delta = (Math.random() - 0.49) * 0.000008;
      currentPrice = Math.max(0.00025, currentPrice + delta);
      const usd = currentPrice * ethUsdRate;
      const vol = Math.floor(5000 + Math.random() * 25000);
      const d = new Date(t);
      const timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

      points.push({
        timestamp: t,
        timeStr,
        priceEth: Number(currentPrice.toFixed(7)),
        priceUsd: Number(usd.toFixed(4)),
        volume: vol,
        volatility: Number((Math.abs(delta / currentPrice) * 1000).toFixed(2)),
      });
    }
    return points;
  };

  const [data, setData] = useState<PricePoint[]>(generateInitialData);

  // Live real-time update loop
  useEffect(() => {
    if (!isLiveStreaming) return;

    const interval = setInterval(() => {
      setData(prevData => {
        const lastPoint = prevData[prevData.length - 1];
        const prevPrice = lastPoint ? lastPoint.priceEth : baseRateRef.current;
        
        // Realistic volatility wave calculation
        const noise = (Math.random() - 0.488) * 0.000006;
        // Mild trend oscillator
        const wave = Math.sin(Date.now() / 15000) * 0.000002;
        const newPrice = Math.max(0.00020, Number((prevPrice + noise + wave).toFixed(7)));
        const newUsd = Number((newPrice * ethUsdRate).toFixed(4));
        const now = Date.now();
        const d = new Date(now);
        const timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const deltaPct = Math.abs((newPrice - prevPrice) / prevPrice) * 100;

        const newPoint: PricePoint = {
          timestamp: now,
          timeStr,
          priceEth: newPrice,
          priceUsd: newUsd,
          volume: Math.floor(8000 + Math.random() * 32000),
          volatility: Number(deltaPct.toFixed(2)),
        };

        // Keep last 35 data points
        const updated = [...prevData.slice(-34), newPoint];
        return updated;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [isLiveStreaming, ethUsdRate]);

  // Derived current metrics
  const latest = data[data.length - 1] || {
    priceEth: 0.000415,
    priceUsd: 1.38,
    volatility: 1.2,
    volume: 15400,
  };

  const firstPoint = data[0] || latest;
  const priceChange = latest.priceEth - firstPoint.priceEth;
  const priceChangePct = ((priceChange / (firstPoint.priceEth || 1)) * 100);
  const isPositive = priceChange >= 0;

  const minPrice = useMemo(() => Math.min(...data.map(d => d.priceEth)), [data]);
  const maxPrice = useMemo(() => Math.max(...data.map(d => d.priceEth)), [data]);
  const avgVolatility = useMemo(() => {
    if (!data.length) return '0.00';
    const sum = data.reduce((acc, curr) => acc + curr.volatility, 0);
    return (sum / data.length).toFixed(2);
  }, [data]);

  // Inverse rate (ETH to LAMBO)
  const ethToLamboRate = latest.priceEth > 0 ? (1 / latest.priceEth).toFixed(2) : '2409.64';

  // Value of user's mined balance
  const minedValueEth = (totalMined * latest.priceEth).toFixed(4);
  const minedValueUsd = (Number(minedValueEth) * ethUsdRate).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <div className="bg-[#121320] border border-[#262942] rounded-3xl p-5 sm:p-6 space-y-6 shadow-xl relative overflow-hidden">
      {/* Background Subtle Gradient */}
      <div className="absolute top-0 right-1/4 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header & Live Exchange Metrics */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#202339]">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="text-xs uppercase font-extrabold tracking-wider text-blue-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
              Base L2 Live DEX Pair: LAMBO / Base ETH
            </span>
            <span className="px-2 py-0.5 rounded-md bg-yellow-500/10 text-yellow-300 border border-yellow-500/20 text-[10px] font-bold">
              Automated Market Maker (AMM)
            </span>
            <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-[10px] font-mono">
              Oracle Live Feed
            </span>
          </div>

          <div className="flex items-baseline gap-3 flex-wrap">
            <div className="text-2xl sm:text-3xl font-mono font-extrabold text-white">
              {viewMode === 'lambo_eth' ? (
                <>
                  {latest.priceEth.toFixed(7)}{' '}
                  <span className="text-sm font-normal text-blue-400">Base ETH</span>
                </>
              ) : (
                <>
                  {Number(ethToLamboRate).toLocaleString()}{' '}
                  <span className="text-sm font-normal text-yellow-400">LAMBO / ETH</span>
                </>
              )}
            </div>

            <div
              className={`flex items-center gap-1 text-xs font-mono font-bold px-2.5 py-1 rounded-lg ${
                isPositive
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                  : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
              }`}
            >
              <span className="material-symbols-outlined text-[14px]">
                {isPositive ? 'trending_up' : 'trending_down'}
              </span>
              <span>
                {isPositive ? '+' : ''}
                {priceChangePct.toFixed(2)}% ({isPositive ? '+' : ''}
                {priceChange.toFixed(7)} ETH)
              </span>
            </div>

            <div className="text-xs text-zinc-400 font-mono">
              ≈ ${latest.priceUsd.toFixed(4)} USD per LAMBO
            </div>
          </div>
        </div>

        {/* View Switches & Toggles */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Pair Inverter */}
          <button
            onClick={() => setViewMode(prev => (prev === 'lambo_eth' ? 'eth_lambo' : 'lambo_eth'))}
            className="px-3 py-1.5 rounded-xl bg-[#191b2b] hover:bg-[#22253b] text-zinc-300 border border-[#2b2f4a] text-xs font-bold transition flex items-center gap-1.5"
            title="Invert Exchange Rate Pair"
          >
            <span className="material-symbols-outlined text-[15px]">swap_horiz</span>
            <span>{viewMode === 'lambo_eth' ? 'Show ETH/LAMBO' : 'Show LAMBO/ETH'}</span>
          </button>

          {/* Timeframe selector */}
          <div className="flex items-center bg-[#0d0e17] border border-[#24273d] rounded-xl p-0.5 text-[11px] font-bold">
            {(['1M', '5M', '15M', '1H', '24H'] as const).map(tf => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-2.5 py-1 rounded-lg transition ${
                  timeframe === tf
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          {/* Live Feed Toggle */}
          <button
            onClick={() => setIsLiveStreaming(p => !p)}
            className={`p-2 rounded-xl border text-xs font-bold transition flex items-center gap-1 ${
              isLiveStreaming
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : 'bg-zinc-800 text-zinc-400 border-zinc-700'
            }`}
            title={isLiveStreaming ? 'Live Stream Active (Click to Pause)' : 'Paused (Click to Stream)'}
          >
            <span className="material-symbols-outlined text-[16px]">
              {isLiveStreaming ? 'sensors' : 'sensors_off'}
            </span>
          </button>
        </div>
      </div>

      {/* Volatility Trend Line / Area Chart */}
      <div className="w-full h-64 sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
            <defs>
              <linearGradient id="lamboPriceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={isPositive ? '#10b981' : '#3b82f6'} stopOpacity={0.35} />
                <stop offset="95%" stopColor={isPositive ? '#10b981' : '#3b82f6'} stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#1f2238" vertical={false} />

            <XAxis
              dataKey="timeStr"
              stroke="#52577a"
              fontSize={10}
              tickLine={false}
              axisLine={{ stroke: '#22253b' }}
              minTickGap={20}
            />

            <YAxis
              domain={['dataMin - 0.00001', 'dataMax + 0.00001']}
              stroke="#52577a"
              fontSize={10}
              tickLine={false}
              axisLine={{ stroke: '#22253b' }}
              tickFormatter={(v: number) => v.toFixed(6)}
            />

            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const pt = payload[0].payload as PricePoint;
                  return (
                    <div className="bg-[#0b0d17]/95 border border-[#2b2e47] p-3 rounded-2xl shadow-2xl backdrop-blur-md space-y-1 text-xs font-mono">
                      <div className="text-zinc-400 text-[10px] pb-1 border-b border-[#1c1e30]">
                        {pt.timeStr} (Base Network Block)
                      </div>
                      <div className="text-white font-bold flex justify-between gap-4">
                        <span className="text-zinc-400">Rate:</span>
                        <span className="text-blue-300">{pt.priceEth.toFixed(7)} ETH</span>
                      </div>
                      <div className="text-white flex justify-between gap-4">
                        <span className="text-zinc-400">USD Approx:</span>
                        <span className="text-emerald-400">${pt.priceUsd.toFixed(4)}</span>
                      </div>
                      <div className="text-white flex justify-between gap-4">
                        <span className="text-zinc-400">Volume:</span>
                        <span className="text-yellow-400">{pt.volume.toLocaleString()} LAMBO</span>
                      </div>
                      <div className="text-white flex justify-between gap-4">
                        <span className="text-zinc-400">Volatility:</span>
                        <span className="text-purple-400">±{pt.volatility}%</span>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />

            <Area
              type="monotone"
              dataKey="priceEth"
              stroke={isPositive ? '#10b981' : '#3b82f6'}
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#lamboPriceGradient)"
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Volatility & Liquidity Statistics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
        {/* Metric 1: 24h High */}
        <div className="p-3 bg-[#0c0d16] border border-[#202339] rounded-2xl space-y-0.5">
          <span className="text-[10px] uppercase font-bold text-zinc-400 block tracking-wider">Range High</span>
          <div className="text-xs sm:text-sm font-mono font-bold text-emerald-400">
            {maxPrice.toFixed(7)} <span className="text-[10px] text-zinc-500">ETH</span>
          </div>
        </div>

        {/* Metric 2: 24h Low */}
        <div className="p-3 bg-[#0c0d16] border border-[#202339] rounded-2xl space-y-0.5">
          <span className="text-[10px] uppercase font-bold text-zinc-400 block tracking-wider">Range Low</span>
          <div className="text-xs sm:text-sm font-mono font-bold text-rose-400">
            {minPrice.toFixed(7)} <span className="text-[10px] text-zinc-500">ETH</span>
          </div>
        </div>

        {/* Metric 3: Volatility Index */}
        <div className="p-3 bg-[#0c0d16] border border-[#202339] rounded-2xl space-y-0.5">
          <span className="text-[10px] uppercase font-bold text-zinc-400 block tracking-wider">Volatility Index</span>
          <div className="text-xs sm:text-sm font-mono font-bold text-purple-300 flex items-center gap-1">
            <span>±{avgVolatility}%</span>
            <span className="text-[9px] px-1 bg-purple-500/20 text-purple-300 rounded">Moderate</span>
          </div>
        </div>

        {/* Metric 4: Your Mined Holdings Value */}
        <div className="p-3 bg-[#0c0d16] border border-[#202339] rounded-2xl space-y-0.5">
          <span className="text-[10px] uppercase font-bold text-yellow-400 block tracking-wider">Mined Yield Value</span>
          <div className="text-xs sm:text-sm font-mono font-bold text-yellow-300">
            {minedValueEth} <span className="text-[10px] text-zinc-400">ETH (~${minedValueUsd})</span>
          </div>
        </div>
      </div>
    </div>
  );
};
