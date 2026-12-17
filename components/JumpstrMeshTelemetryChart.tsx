import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import { JUMPSTR_NODES, JumpstrNode } from './JumpstrMeshPanel';

type ChartMetricMode = 'latency' | 'volume' | 'heartbeat';

export const JumpstrMeshTelemetryChart: React.FC = () => {
  const [metricMode, setMetricMode] = useState<ChartMetricMode>('latency');
  const [selectedKindFilter, setSelectedKindFilter] = useState<string>('All');

  // Node kinds for filtering
  const kinds = [
    'All',
    'Central bank',
    'Clearinghouse',
    'Custody / settlement',
    'Messaging',
    'Correspondent',
    'CSD / ICSD',
    'FX settlement',
    'Distributed ledger',
    'IP registry',
    'Regulator',
  ];

  // Filtered nodes for bar chart
  const filteredNodes = useMemo(() => {
    return JUMPSTR_NODES.filter(
      n => selectedKindFilter === 'All' || n.kind === selectedKindFilter
    ).map(n => ({
      code: n.code,
      name: n.name,
      latency: n.latencyMs,
      kind: n.kind,
      status: n.status,
      // Parse volume string (e.g. "1.8T" -> 1800, "2.4B" -> 2.4, "—" -> 0)
      numericVolume: (() => {
        if (n.volume.includes('T')) return parseFloat(n.volume) * 1000;
        if (n.volume.includes('B')) return parseFloat(n.volume);
        return 0.5;
      })(),
      volumeLabel: n.volume,
    }));
  }, [selectedKindFilter]);

  // Simulated live heartbeat timeline data (past 12 blocks/ticks)
  const heartbeatData = useMemo(() => {
    const times = ['10:40:00', '10:40:05', '10:40:10', '10:40:15', '10:40:20', '10:40:25', '10:40:30', '10:40:35', '10:40:40', '10:40:45', '10:40:50', '10:40:55'];
    return times.map((t, i) => ({
      timestamp: t,
      avgLatency: Math.round(65 + Math.sin(i * 0.8) * 12 + (Math.random() * 6 - 3)),
      activeNodes: 21 + (i % 2),
      tps: Math.round(42500 + Math.cos(i * 0.5) * 4100),
      meshStability: Number((99.85 + Math.random() * 0.14).toFixed(2)),
    }));
  }, []);

  return (
    <div className="bg-[#0f1222] border border-[#212745] rounded-2xl p-5 shadow-xl space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#1b2038]">
        <div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-cyan-400 text-[20px]">hub</span>
            <h3 className="text-sm font-semibold text-white tracking-wide">
              Institutional Mesh Live Telemetry & Latency Matrix
            </h3>
            <span className="px-2 py-0.5 bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-[10px] font-mono rounded-full">
              23 Active Nodes
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Real-time round-trip latency, bilateral volume throughput, and lattice heartbeat across global settlement rails.
          </p>
        </div>

        {/* View Mode & Filter Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Mode Tabs */}
          <div className="flex items-center p-1 bg-[#15192e] border border-[#272e4e] rounded-xl text-xs">
            <button
              onClick={() => setMetricMode('latency')}
              className={`px-3 py-1.5 rounded-lg font-medium transition ${
                metricMode === 'latency'
                  ? 'bg-cyan-600 text-white shadow-md shadow-cyan-950/40'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Latency (ms)
            </button>
            <button
              onClick={() => setMetricMode('volume')}
              className={`px-3 py-1.5 rounded-lg font-medium transition ${
                metricMode === 'volume'
                  ? 'bg-cyan-600 text-white shadow-md shadow-cyan-950/40'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Volume (Billions $)
            </button>
            <button
              onClick={() => setMetricMode('heartbeat')}
              className={`px-3 py-1.5 rounded-lg font-medium transition ${
                metricMode === 'heartbeat'
                  ? 'bg-cyan-600 text-white shadow-md shadow-cyan-950/40'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Lattice Heartbeat
            </button>
          </div>
        </div>
      </div>

      {/* Sub-Filter for Node Kind (if latency or volume mode) */}
      {metricMode !== 'heartbeat' && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          <span className="text-zinc-500 font-mono text-[11px] mr-1">Filter Kind:</span>
          {kinds.map(k => (
            <button
              key={k}
              onClick={() => setSelectedKindFilter(k)}
              className={`px-2.5 py-1 rounded-lg font-medium whitespace-nowrap transition text-[11px] ${
                selectedKindFilter === k
                  ? 'bg-zinc-200 text-black font-semibold'
                  : 'bg-[#15192e] text-zinc-400 hover:text-zinc-200 border border-[#252c4a]'
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      )}

      {/* Chart Display Container */}
      <div className="h-72 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          {metricMode === 'latency' ? (
            <BarChart data={filteredNodes} margin={{ top: 10, right: 10, left: -15, bottom: 25 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1b2038" vertical={false} />
              <XAxis
                dataKey="code"
                stroke="#64748b"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                interval={0}
                angle={-30}
                textAnchor="end"
                dy={8}
              />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} unit=" ms" />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-[#13172e] border border-[#2e375c] rounded-xl p-3 shadow-2xl text-xs space-y-1 font-mono">
                        <div className="text-white font-bold flex items-center justify-between gap-3 border-b border-[#202746] pb-1">
                          <span>{data.code}</span>
                          <span className="text-cyan-300">{data.status}</span>
                        </div>
                        <div className="text-zinc-300 font-sans font-medium">{data.name}</div>
                        <div className="flex justify-between gap-4 pt-1">
                          <span className="text-zinc-400">Kind:</span>
                          <span className="text-zinc-200">{data.kind}</span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-zinc-400">Round-Trip Latency:</span>
                          <span className="text-emerald-400 font-bold">{data.latency} ms</span>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="latency" radius={[4, 4, 0, 0]}>
                {filteredNodes.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.latency > 150 ? '#F59E0B' : entry.latency > 80 ? '#3B82F6' : '#10B981'}
                    fillOpacity={0.85}
                  />
                ))}
              </Bar>
            </BarChart>
          ) : metricMode === 'volume' ? (
            <BarChart data={filteredNodes} margin={{ top: 10, right: 10, left: -10, bottom: 25 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1b2038" vertical={false} />
              <XAxis
                dataKey="code"
                stroke="#64748b"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                interval={0}
                angle={-30}
                textAnchor="end"
                dy={8}
              />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} tickFormatter={v => `$${v}B`} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-[#13172e] border border-[#2e375c] rounded-xl p-3 shadow-2xl text-xs space-y-1 font-mono">
                        <div className="text-white font-bold flex items-center justify-between gap-3 border-b border-[#202746] pb-1">
                          <span>{data.code}</span>
                          <span className="text-emerald-400">{data.volumeLabel}</span>
                        </div>
                        <div className="text-zinc-300 font-sans">{data.name}</div>
                        <div className="flex justify-between gap-4 pt-1">
                          <span className="text-zinc-400">Notional Volume:</span>
                          <span className="text-cyan-400 font-bold">${data.numericVolume}B USD</span>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="numericVolume" fill="#8B5CF6" fillOpacity={0.85} radius={[4, 4, 0, 0]} />
            </BarChart>
          ) : (
            <AreaChart data={heartbeatData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id="heartbeatGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1b2038" vertical={false} />
              <XAxis dataKey="timestamp" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} dy={6} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} domain={['auto', 'auto']} unit=" ms" />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const d = payload[0].payload;
                    return (
                      <div className="bg-[#13172e] border border-[#2e375c] rounded-xl p-3 shadow-2xl text-xs space-y-1 font-mono">
                        <div className="text-white font-bold border-b border-[#202746] pb-1">
                          Mesh Heartbeat • {d.timestamp}
                        </div>
                        <div className="flex justify-between gap-4 text-cyan-400 pt-1">
                          <span>Avg Lattice Latency:</span>
                          <span className="font-bold">{d.avgLatency} ms</span>
                        </div>
                        <div className="flex justify-between gap-4 text-emerald-400">
                          <span>Active Nodes:</span>
                          <span>{d.activeNodes} / 23</span>
                        </div>
                        <div className="flex justify-between gap-4 text-purple-300">
                          <span>Transactions / Sec:</span>
                          <span>{d.tps.toLocaleString()} TPS</span>
                        </div>
                        <div className="flex justify-between gap-4 text-zinc-300">
                          <span>Consensus Stability:</span>
                          <span>{d.meshStability}%</span>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area type="monotone" dataKey="avgLatency" stroke="#06B6D4" strokeWidth={2.5} fillOpacity={1} fill="url(#heartbeatGrad)" />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Summary Footer Badges */}
      <div className="pt-3 border-t border-[#1b2038] grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
        <div className="p-2.5 bg-[#13172c] border border-[#222948] rounded-xl">
          <span className="text-[10px] text-zinc-500 block">OPTIMAL LATENCY</span>
          <span className="text-emerald-400 font-bold text-sm mt-0.5 block">12 ms (Canton)</span>
        </div>
        <div className="p-2.5 bg-[#13172c] border border-[#222948] rounded-xl">
          <span className="text-[10px] text-zinc-500 block">PEAK VOLUME NODE</span>
          <span className="text-cyan-400 font-bold text-sm mt-0.5 block">CLS ($6.4T)</span>
        </div>
        <div className="p-2.5 bg-[#13172c] border border-[#222948] rounded-xl">
          <span className="text-[10px] text-zinc-500 block">CONSENSUS SYNC</span>
          <span className="text-purple-400 font-bold text-sm mt-0.5 block">99.98% SLA</span>
        </div>
        <div className="p-2.5 bg-[#13172c] border border-[#222948] rounded-xl">
          <span className="text-[10px] text-zinc-500 block">ENCRYPTION FABRIC</span>
          <span className="text-white font-bold text-sm mt-0.5 block">TLS 1.3 / ZK</span>
        </div>
      </div>
    </div>
  );
};
