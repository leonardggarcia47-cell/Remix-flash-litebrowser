import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  Cell,
} from 'recharts';
import { CryptoHistoricalMetrics, CryptoHistoricalPoint, CryptoPortfolioSummary } from '../types/banking';
import { cryptoPortfolioService } from '../services/cryptoPortfolioService';

interface CryptoHistoricalPerformanceChartProps {
  walletAddress: string;
  summary: CryptoPortfolioSummary | null;
  onRefresh?: () => void;
}

type ChartViewMode = 'valuation' | 'allocation' | 'daily_pnl' | 'eth_growth';
type TimeframeOption = '7d' | '14d' | '30d' | '90d';

export const CryptoHistoricalPerformanceChart: React.FC<CryptoHistoricalPerformanceChartProps> = ({
  walletAddress,
  summary,
}) => {
  const [timeframe, setTimeframe] = useState<TimeframeOption>('30d');
  const [viewMode, setViewMode] = useState<ChartViewMode>('valuation');
  const [hoveredPoint, setHoveredPoint] = useState<CryptoHistoricalPoint | null>(null);

  // Compute metrics and points based on current wallet and summary
  const metrics: CryptoHistoricalMetrics = useMemo(() => {
    return cryptoPortfolioService.getHistoricalPerformance(walletAddress, timeframe, summary);
  }, [walletAddress, timeframe, summary]);

  const activePoint = hoveredPoint || (metrics.points.length > 0 ? metrics.points[metrics.points.length - 1] : null);

  const isPositivePeriod = metrics.totalChangeUsd >= 0;

  // Formatting helpers
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: val >= 1000 ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(val);
  };

  const formatShortCurrency = (val: number) => {
    if (val >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `$${(val / 1000).toFixed(1)}k`;
    return `$${val.toFixed(0)}`;
  };

  return (
    <div className="bg-[#0f1222] border border-[#222842] rounded-2xl p-5 shadow-xl transition-all">
      {/* Chart Header & Control Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#1b2038]">
        {/* Left: Active/Hovered Metric Readout */}
        <div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-blue-400 text-[20px]">ssid_chart</span>
            <h3 className="text-sm font-semibold text-white tracking-wide">
              Historical Portfolio Performance
            </h3>
            <span className="px-2 py-0.5 bg-blue-500/10 border border-blue-500/30 text-blue-300 text-[10px] font-mono rounded-full">
              Base L2 Daily On-Chain
            </span>
          </div>

          <div className="mt-2 flex flex-wrap items-baseline gap-3">
            <span className="text-2xl font-bold font-mono text-white tracking-tight">
              {activePoint ? formatCurrency(activePoint.totalUsd) : formatCurrency(metrics.endValueUsd)}
            </span>

            <div
              className={`flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-md font-mono ${
                (activePoint ? activePoint.dailyChangeUsd : metrics.totalChangeUsd) >= 0
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                  : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
              }`}
            >
              <span className="material-symbols-outlined text-[14px]">
                {(activePoint ? activePoint.dailyChangeUsd : metrics.totalChangeUsd) >= 0
                  ? 'trending_up'
                  : 'trending_down'}
              </span>
              <span>
                {hoveredPoint ? (
                  <>
                    {hoveredPoint.dailyChangeUsd >= 0 ? '+' : ''}
                    {formatCurrency(hoveredPoint.dailyChangeUsd)} ({hoveredPoint.dailyChangePercent >= 0 ? '+' : ''}
                    {hoveredPoint.dailyChangePercent}%)
                  </>
                ) : (
                  <>
                    {metrics.totalChangeUsd >= 0 ? '+' : ''}
                    {formatCurrency(metrics.totalChangeUsd)} ({metrics.totalChangePercent >= 0 ? '+' : ''}
                    {metrics.totalChangePercent}%)
                  </>
                )}
              </span>
              <span className="text-[10px] text-zinc-400 font-normal">
                {hoveredPoint ? `(${hoveredPoint.date})` : `(${timeframe.toUpperCase()})`}
              </span>
            </div>

            {activePoint && (
              <span className="text-xs text-zinc-400 font-mono hidden sm:inline">
                ≈ {activePoint.ethBalance.toFixed(4)} ETH
              </span>
            )}
          </div>
        </div>

        {/* Right: Controls (View Mode & Timeframe) */}
        <div className="flex flex-wrap items-center gap-2">
          {/* View Mode Pills */}
          <div className="flex items-center p-1 bg-[#15192e] border border-[#272e4e] rounded-xl text-xs">
            <button
              onClick={() => setViewMode('valuation')}
              className={`px-2.5 py-1 rounded-lg font-medium transition ${
                viewMode === 'valuation'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
              title="Total Portfolio Valuation Over Time"
            >
              Valuation
            </button>
            <button
              onClick={() => setViewMode('allocation')}
              className={`px-2.5 py-1 rounded-lg font-medium transition ${
                viewMode === 'allocation'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
              title="Stacked Asset Category Breakdown"
            >
              Allocation
            </button>
            <button
              onClick={() => setViewMode('daily_pnl')}
              className={`px-2.5 py-1 rounded-lg font-medium transition ${
                viewMode === 'daily_pnl'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
              title="Daily Profit & Loss Bar Volume"
            >
              Daily P&L
            </button>
            <button
              onClick={() => setViewMode('eth_growth')}
              className={`px-2.5 py-1 rounded-lg font-medium transition ${
                viewMode === 'eth_growth'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
              title="ETH Balance vs USD Valuation"
            >
              ETH Accumulation
            </button>
          </div>

          {/* Timeframe Selector (7D, 14D, 30D, 90D) */}
          <div className="flex items-center p-1 bg-[#15192e] border border-[#272e4e] rounded-xl text-xs">
            {(['7d', '14d', '30d', '90d'] as TimeframeOption[]).map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-2.5 py-1 rounded-lg font-mono font-medium uppercase transition ${
                  timeframe === tf
                    ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Chart Area */}
      <div className="mt-4 h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {viewMode === 'valuation' ? (
            <AreaChart
              data={metrics.points}
              onMouseMove={(e: any) => {
                if (e && e.activePayload && e.activePayload.length > 0) {
                  setHoveredPoint(e.activePayload[0].payload);
                }
              }}
              onMouseLeave={() => setHoveredPoint(null)}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="cryptoValuationGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor={isPositivePeriod ? '#10B981' : '#3B82F6'}
                    stopOpacity={0.35}
                  />
                  <stop
                    offset="95%"
                    stopColor={isPositivePeriod ? '#10B981' : '#3B82F6'}
                    stopOpacity={0.0}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1d233c" vertical={false} />
              <XAxis
                dataKey="date"
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                dy={6}
              />
              <YAxis
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={formatShortCurrency}
                domain={['auto', 'auto']}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data: CryptoHistoricalPoint = payload[0].payload;
                    return (
                      <div className="bg-[#121629] border border-[#2f385c] rounded-xl p-3 shadow-2xl text-xs space-y-1 font-mono">
                        <div className="flex items-center justify-between gap-3 text-zinc-400 font-sans border-b border-[#222842] pb-1">
                          <span className="font-semibold text-white">{data.date}</span>
                          <span>{data.fullDate}</span>
                        </div>
                        <div className="flex justify-between gap-4 pt-1">
                          <span className="text-zinc-400 font-sans">Total Value:</span>
                          <span className="text-emerald-400 font-bold">{formatCurrency(data.totalUsd)}</span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-zinc-400 font-sans">ETH Holdings:</span>
                          <span className="text-blue-300">
                            {data.ethBalance.toFixed(4)} ETH ({formatCurrency(data.ethValueUsd)})
                          </span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-zinc-400 font-sans">Stablecoins:</span>
                          <span className="text-green-300">{formatCurrency(data.stablecoinsUsd)}</span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-zinc-400 font-sans">Daily Change:</span>
                          <span className={data.dailyChangeUsd >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                            {data.dailyChangeUsd >= 0 ? '+' : ''}
                            {formatCurrency(data.dailyChangeUsd)} ({data.dailyChangePercent}%)
                          </span>
                        </div>
                        <div className="flex justify-between gap-4 text-[10px] text-zinc-500 pt-1 border-t border-[#1b2038]">
                          <span>Base Tx Count: {data.txCount}</span>
                          <span>Avg Gas: {data.gasSpentGwei} Gwei</span>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="totalUsd"
                stroke={isPositivePeriod ? '#10B981' : '#3B82F6'}
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#cryptoValuationGradient)"
              />
            </AreaChart>
          ) : viewMode === 'allocation' ? (
            <AreaChart
              data={metrics.points}
              onMouseMove={(e: any) => {
                if (e && e.activePayload && e.activePayload.length > 0) {
                  setHoveredPoint(e.activePayload[0].payload);
                }
              }}
              onMouseLeave={() => setHoveredPoint(null)}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="gradEth" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.3} />
                </linearGradient>
                <linearGradient id="gradStables" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0.3} />
                </linearGradient>
                <linearGradient id="gradDefi" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.3} />
                </linearGradient>
                <linearGradient id="gradOther" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.3} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1d233c" vertical={false} />
              <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} dy={6} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} tickFormatter={formatShortCurrency} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const d: CryptoHistoricalPoint = payload[0].payload;
                    return (
                      <div className="bg-[#121629] border border-[#2f385c] rounded-xl p-3 shadow-2xl text-xs space-y-1.5 font-mono">
                        <div className="text-white font-sans font-semibold border-b border-[#222842] pb-1">
                          {d.date} Allocation Stack
                        </div>
                        <div className="flex justify-between gap-4 text-blue-400">
                          <span>ETH:</span>
                          <span>{formatCurrency(d.ethValueUsd)}</span>
                        </div>
                        <div className="flex justify-between gap-4 text-emerald-400">
                          <span>Stablecoins:</span>
                          <span>{formatCurrency(d.stablecoinsUsd)}</span>
                        </div>
                        <div className="flex justify-between gap-4 text-purple-400">
                          <span>DeFi Tokens:</span>
                          <span>{formatCurrency(d.defiUsd)}</span>
                        </div>
                        <div className="flex justify-between gap-4 text-amber-400">
                          <span>Other / Memes:</span>
                          <span>{formatCurrency(d.otherTokensUsd)}</span>
                        </div>
                        <div className="flex justify-between gap-4 pt-1 border-t border-[#1e243d] text-white font-bold">
                          <span>Total:</span>
                          <span>{formatCurrency(d.totalUsd)}</span>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area type="monotone" dataKey="ethValueUsd" stackId="1" stroke="#3B82F6" fill="url(#gradEth)" />
              <Area type="monotone" dataKey="stablecoinsUsd" stackId="1" stroke="#10B981" fill="url(#gradStables)" />
              <Area type="monotone" dataKey="defiUsd" stackId="1" stroke="#8B5CF6" fill="url(#gradDefi)" />
              <Area type="monotone" dataKey="otherTokensUsd" stackId="1" stroke="#F59E0B" fill="url(#gradOther)" />
            </AreaChart>
          ) : viewMode === 'daily_pnl' ? (
            <BarChart
              data={metrics.points}
              onMouseMove={(e: any) => {
                if (e && e.activePayload && e.activePayload.length > 0) {
                  setHoveredPoint(e.activePayload[0].payload);
                }
              }}
              onMouseLeave={() => setHoveredPoint(null)}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1d233c" vertical={false} />
              <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} dy={6} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} tickFormatter={formatShortCurrency} />
              <ReferenceLine y={0} stroke="#475569" strokeWidth={1} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const d: CryptoHistoricalPoint = payload[0].payload;
                    return (
                      <div className="bg-[#121629] border border-[#2f385c] rounded-xl p-3 shadow-2xl text-xs space-y-1 font-mono">
                        <div className="text-white font-sans font-semibold">{d.date} Net Daily Change</div>
                        <div className={`font-bold ${d.dailyChangeUsd >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {d.dailyChangeUsd >= 0 ? '+' : ''}
                          {formatCurrency(d.dailyChangeUsd)} ({d.dailyChangePercent >= 0 ? '+' : ''}
                          {d.dailyChangePercent}%)
                        </div>
                        <div className="text-zinc-400 text-[11px]">EOD Balance: {formatCurrency(d.totalUsd)}</div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="dailyChangeUsd" radius={[4, 4, 0, 0]}>
                {metrics.points.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.dailyChangeUsd >= 0 ? '#10B981' : '#EF4444'}
                    fillOpacity={0.85}
                  />
                ))}
              </Bar>
            </BarChart>
          ) : (
            <LineChart
              data={metrics.points}
              onMouseMove={(e: any) => {
                if (e && e.activePayload && e.activePayload.length > 0) {
                  setHoveredPoint(e.activePayload[0].payload);
                }
              }}
              onMouseLeave={() => setHoveredPoint(null)}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1d233c" vertical={false} />
              <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} dy={6} />
              <YAxis yAxisId="left" stroke="#3B82F6" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="#10B981"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={formatShortCurrency}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const d: CryptoHistoricalPoint = payload[0].payload;
                    return (
                      <div className="bg-[#121629] border border-[#2f385c] rounded-xl p-3 shadow-2xl text-xs space-y-1 font-mono">
                        <div className="text-white font-sans font-semibold">{d.date}</div>
                        <div className="text-blue-400">ETH Balance: {d.ethBalance.toFixed(4)} ETH</div>
                        <div className="text-emerald-400">USD Valuation: {formatCurrency(d.totalUsd)}</div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Line yAxisId="left" type="monotone" dataKey="ethBalance" stroke="#3B82F6" strokeWidth={2} dot={false} />
              <Line yAxisId="right" type="monotone" dataKey="totalUsd" stroke="#10B981" strokeWidth={2} dot={false} />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* 30-Day Key Analytical Performance Cards */}
      <div className="mt-4 pt-4 border-t border-[#1b2038] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
        {/* Metric 1: Period Return */}
        <div className="p-2.5 bg-[#14182b] border border-[#222845] rounded-xl flex flex-col justify-between">
          <span className="text-zinc-400 text-[11px] font-medium">{timeframe.toUpperCase()} Return</span>
          <div className="mt-1">
            <span
              className={`font-mono font-bold text-sm ${
                metrics.totalChangePercent >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {metrics.totalChangePercent >= 0 ? '+' : ''}
              {metrics.totalChangePercent}%
            </span>
            <div className="text-[10px] text-zinc-400 font-mono">
              {metrics.totalChangeUsd >= 0 ? '+' : ''}
              {formatCurrency(metrics.totalChangeUsd)}
            </div>
          </div>
        </div>

        {/* Metric 2: Period High */}
        <div className="p-2.5 bg-[#14182b] border border-[#222845] rounded-xl flex flex-col justify-between">
          <span className="text-zinc-400 text-[11px] font-medium">{timeframe.toUpperCase()} High</span>
          <div className="mt-1">
            <span className="font-mono font-bold text-sm text-cyan-400">
              {formatCurrency(metrics.highValueUsd)}
            </span>
            <div className="text-[10px] text-zinc-400 font-mono">{metrics.highDate}</div>
          </div>
        </div>

        {/* Metric 3: Period Low */}
        <div className="p-2.5 bg-[#14182b] border border-[#222845] rounded-xl flex flex-col justify-between">
          <span className="text-zinc-400 text-[11px] font-medium">{timeframe.toUpperCase()} Low</span>
          <div className="mt-1">
            <span className="font-mono font-bold text-sm text-zinc-300">
              {formatCurrency(metrics.lowValueUsd)}
            </span>
            <div className="text-[10px] text-zinc-400 font-mono">{metrics.lowDate}</div>
          </div>
        </div>

        {/* Metric 4: Win Rate Days */}
        <div className="p-2.5 bg-[#14182b] border border-[#222845] rounded-xl flex flex-col justify-between">
          <span className="text-zinc-400 text-[11px] font-medium">Positive Days</span>
          <div className="mt-1">
            <span className="font-mono font-bold text-sm text-emerald-400">
              {metrics.winRatePercent}%
            </span>
            <div className="text-[10px] text-zinc-400 font-mono">
              {metrics.positiveDays}G / {metrics.negativeDays}R
            </div>
          </div>
        </div>

        {/* Metric 5: Max Drawdown */}
        <div className="p-2.5 bg-[#14182b] border border-[#222845] rounded-xl flex flex-col justify-between">
          <span className="text-zinc-400 text-[11px] font-medium">Max Drawdown</span>
          <div className="mt-1">
            <span className="font-mono font-bold text-sm text-rose-400">
              -{metrics.maxDrawdownPercent}%
            </span>
            <div className="text-[10px] text-zinc-400 font-mono">Risk metric</div>
          </div>
        </div>

        {/* Metric 6: Base L2 Gas Efficiency */}
        <div className="p-2.5 bg-[#14182b] border border-[#222845] rounded-xl flex flex-col justify-between">
          <span className="text-zinc-400 text-[11px] font-medium">Base L2 Gas Savings</span>
          <div className="mt-1">
            <span className="font-mono font-bold text-sm text-blue-400">
              ~99.2%
            </span>
            <div className="text-[10px] text-emerald-400 font-mono">~$418 vs L1</div>
          </div>
        </div>
      </div>
    </div>
  );
};
