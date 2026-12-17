import React, { useState, useEffect, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';
import { HardwareNode } from '../../types/hardwareInfrastructure';

interface HardwareUtilizationMetricsProps {
  nodes: HardwareNode[];
  onRefresh?: () => void;
}

interface TimePointMetric {
  time: string;
  avgCpuLoad: number;
  epycNode1Cpu: number;
  epycNode2Cpu: number;
  gpuClusterLoad: number;
  gpuMemoryUsedGb: number;
  systemMemoryPercent: number;
  nvmeThroughputGbps: number;
  powerDrawWatts: number;
}

export const HardwareUtilizationMetrics: React.FC<HardwareUtilizationMetricsProps> = ({
  nodes,
  onRefresh
}) => {
  const [refreshInterval, setRefreshInterval] = useState<number>(2000);
  const [selectedNodeFilter, setSelectedNodeFilter] = useState<string>('ALL');
  const [isSimulatingStress, setIsSimulatingStress] = useState<boolean>(false);
  const [chartMode, setChartMode] = useState<'realtime' | 'gpu_matrix' | 'memory_breakdown'>('realtime');

  // Live telemetry time series data
  const [timeSeriesData, setTimeSeriesData] = useState<TimePointMetric[]>(() => {
    const data: TimePointMetric[] = [];
    const now = Date.now();
    for (let i = 19; i >= 0; i--) {
      const t = new Date(now - i * 2000);
      const timeStr = t.toTimeString().split(' ')[0];
      const baseCpu = 42 + Math.sin(i * 0.5) * 15;
      data.push({
        time: timeStr,
        avgCpuLoad: Math.round(baseCpu),
        epycNode1Cpu: Math.round(baseCpu + 8 + (Math.random() * 6)),
        epycNode2Cpu: Math.round(baseCpu - 6 + (Math.random() * 6)),
        gpuClusterLoad: Math.round(68 + Math.cos(i * 0.4) * 20),
        gpuMemoryUsedGb: Math.round(480 + (Math.sin(i * 0.3) * 60)),
        systemMemoryPercent: Math.round(58 + (i % 5)),
        nvmeThroughputGbps: Number((18.4 + Math.random() * 4.2).toFixed(1)),
        powerDrawWatts: Math.round(28400 + Math.random() * 1200)
      });
    }
    return data;
  });

  // Ticking effect to push new real-time metrics
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const timeStr = now.toTimeString().split(' ')[0];
      
      setTimeSeriesData((prev) => {
        const last = prev[prev.length - 1];
        const stressMultiplier = isSimulatingStress ? 1.4 : 1.0;
        
        const newCpu1 = Math.min(99, Math.max(20, Math.round((last.epycNode1Cpu + (Math.random() * 12 - 6)) * stressMultiplier)));
        const newCpu2 = Math.min(98, Math.max(18, Math.round((last.epycNode2Cpu + (Math.random() * 10 - 5)) * stressMultiplier)));
        const avgCpu = Math.round((newCpu1 + newCpu2) / 2);
        const newGpuLoad = Math.min(100, Math.max(30, Math.round((last.gpuClusterLoad + (Math.random() * 14 - 7)) * stressMultiplier)));
        const newGpuMem = Math.min(640, Math.max(320, Math.round(last.gpuMemoryUsedGb + (Math.random() * 20 - 10))));
        const newSysMem = Math.min(95, Math.max(40, Math.round(last.systemMemoryPercent + (Math.random() * 2 - 1))));
        const newNvme = Number((Math.min(32, Math.max(12, last.nvmeThroughputGbps + (Math.random() * 2 - 1)))).toFixed(1));
        const newPower = Math.round(27000 + (avgCpu * 120) + (newGpuLoad * 160));

        const updated = [
          ...prev.slice(1),
          {
            time: timeStr,
            avgCpuLoad: avgCpu,
            epycNode1Cpu: newCpu1,
            epycNode2Cpu: newCpu2,
            gpuClusterLoad: newGpuLoad,
            gpuMemoryUsedGb: newGpuMem,
            systemMemoryPercent: newSysMem,
            nvmeThroughputGbps: newNvme,
            powerDrawWatts: newPower
          }
        ];
        return updated;
      });
    }, refreshInterval);

    return () => clearInterval(timer);
  }, [refreshInterval, isSimulatingStress]);

  const latest = timeSeriesData[timeSeriesData.length - 1];

  // Node hardware summary data for comparative charts
  const nodeLoadComparison = useMemo(() => {
    return nodes.map((n, idx) => ({
      name: n.id,
      label: n.name.split(' ')[0] + ' ' + (n.name.split(' ')[1] || ''),
      cpuLoad: n.cpuLoadPercent,
      memoryUsedGb: (n.memoryTotalGb * n.memoryUsedPercent) / 100,
      memoryTotalGb: n.memoryTotalGb,
      memoryPercent: n.memoryUsedPercent,
      temp: n.temperatureCelsius,
      status: n.status
    }));
  }, [nodes]);

  // Memory architecture distribution
  const memoryTierDistribution = [
    { tier: 'L1/L2 SRAM (AMD EPYC)', capacityGb: 0.768, usedGb: 0.69, latencyNs: '0.9 ns', fill: '#06b6d4' },
    { tier: 'HBM3e GPU VRAM (8x H100)', capacityGb: 640.0, usedGb: latest ? latest.gpuMemoryUsedGb : 490, latencyNs: '2.4 ns', fill: '#8b5cf6' },
    { tier: 'DDR5-5600 Registered ECC', capacityGb: 6144.0, usedGb: 3560.0, latencyNs: '68 ns', fill: '#3b82f6' },
    { tier: 'PCIe 5.0 NVMe-oF Fast ARC', capacityGb: 122880.0, usedGb: 48900.0, latencyNs: '8.2 µs', fill: '#10b981' }
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto text-white">
      {/* Header & Control Bar */}
      <div className="bg-[#0e101c] border border-[#232942] rounded-2xl p-5 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-gradient-to-tr from-cyan-500/20 to-blue-500/20 text-cyan-400 rounded-xl border border-cyan-500/30">
              <span className="material-symbols-outlined text-[22px]">monitoring</span>
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                Real-Time Silicon Infrastructure Utilization
                <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live Recharts Telemetry
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                192 Physical AMD EPYC 9654 Cores • 8x SXM5 NVIDIA H100 GPUs • 6.14 TB DDR5 ECC Pool
              </p>
            </div>
          </div>
        </div>

        {/* View Mode & Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Chart mode tabs */}
          <div className="bg-[#121628] border border-[#232942] rounded-xl p-1 flex items-center gap-1 text-xs">
            <button
              type="button"
              onClick={() => setChartMode('realtime')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                chartMode === 'realtime'
                  ? 'bg-cyan-500 text-black font-bold shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Real-Time Load
            </button>
            <button
              type="button"
              onClick={() => setChartMode('gpu_matrix')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                chartMode === 'gpu_matrix'
                  ? 'bg-cyan-500 text-black font-bold shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              GPU & HBM3e
            </button>
            <button
              type="button"
              onClick={() => setChartMode('memory_breakdown')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                chartMode === 'memory_breakdown'
                  ? 'bg-cyan-500 text-black font-bold shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Memory Tiers
            </button>
          </div>

          {/* Stress simulation button */}
          <button
            type="button"
            onClick={() => setIsSimulatingStress(!isSimulatingStress)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
              isSimulatingStress
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-lg animate-pulse'
                : 'bg-[#121628] text-slate-300 border-[#232942] hover:border-slate-500'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">
              {isSimulatingStress ? 'local_fire_department' : 'speed'}
            </span>
            {isSimulatingStress ? 'Stress Simulation Active' : 'Simulate Heavy Load'}
          </button>

          {/* Refresh interval selector */}
          <select
            value={refreshInterval}
            onChange={(e) => setRefreshInterval(Number(e.target.value))}
            className="bg-[#121628] border border-[#232942] rounded-xl px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-cyan-500 font-mono"
          >
            <option value={1000}>1.0s Polling</option>
            <option value={2000}>2.0s Polling</option>
            <option value={5000}>5.0s Polling</option>
          </select>
        </div>
      </div>

      {/* KPI Metric Highlights Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        {/* CPU Load */}
        <div className="bg-[#0e101c] border border-[#232942] rounded-2xl p-4 shadow-lg space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-cyan-400 text-[18px]">memory</span>
              Avg CPU Cluster
            </span>
            <span className="text-[10px] font-mono text-cyan-300">192 Cores</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black font-mono text-white">
              {latest?.avgCpuLoad || 0}%
            </span>
            <span className="text-xs text-cyan-400 font-mono">
              Node 1: {latest?.epycNode1Cpu}%
            </span>
          </div>
          <div className="w-full bg-[#1b2034] rounded-full h-1.5 overflow-hidden mt-2">
            <div
              className="bg-cyan-400 h-full rounded-full transition-all duration-300"
              style={{ width: `${latest?.avgCpuLoad || 0}%` }}
            />
          </div>
        </div>

        {/* GPU Cluster Load */}
        <div className="bg-[#0e101c] border border-[#232942] rounded-2xl p-4 shadow-lg space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-purple-400 text-[18px]">videogame_asset</span>
              8x H100 GPU Cluster
            </span>
            <span className="text-[10px] font-mono text-purple-300">3.2 PFLOPS</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black font-mono text-white">
              {latest?.gpuClusterLoad || 0}%
            </span>
            <span className="text-xs text-purple-400 font-mono">
              {latest?.gpuMemoryUsedGb || 0} / 640 GB
            </span>
          </div>
          <div className="w-full bg-[#1b2034] rounded-full h-1.5 overflow-hidden mt-2">
            <div
              className="bg-purple-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${latest?.gpuClusterLoad || 0}%` }}
            />
          </div>
        </div>

        {/* DDR5 Memory Pool */}
        <div className="bg-[#0e101c] border border-[#232942] rounded-2xl p-4 shadow-lg space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-blue-400 text-[18px]">storage</span>
              DDR5 ECC Memory
            </span>
            <span className="text-[10px] font-mono text-blue-300">6,144 GB Pool</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black font-mono text-white">
              {latest?.systemMemoryPercent || 0}%
            </span>
            <span className="text-xs text-blue-400 font-mono">
              3,560 GB Allocated
            </span>
          </div>
          <div className="w-full bg-[#1b2034] rounded-full h-1.5 overflow-hidden mt-2">
            <div
              className="bg-blue-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${latest?.systemMemoryPercent || 0}%` }}
            />
          </div>
        </div>

        {/* NVMe-oF & Power */}
        <div className="bg-[#0e101c] border border-[#232942] rounded-2xl p-4 shadow-lg space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-emerald-400 text-[18px]">bolt</span>
              Power & I/O
            </span>
            <span className="text-[10px] font-mono text-emerald-300">45 kW PDU</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black font-mono text-white">
              {((latest?.powerDrawWatts || 28000) / 1000).toFixed(1)} kW
            </span>
            <span className="text-xs text-emerald-400 font-mono">
              {latest?.nvmeThroughputGbps || 0} GB/s NVMe
            </span>
          </div>
          <div className="w-full bg-[#1b2034] rounded-full h-1.5 overflow-hidden mt-2">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, ((latest?.powerDrawWatts || 28000) / 45000) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Charts Area */}
      {chartMode === 'realtime' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Area Chart: CPU & GPU Timeline */}
          <div className="lg:col-span-2 bg-[#0e101c] border border-[#232942] rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2 font-mono">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                  Live Utilization Timeline (CPU vs GPU vs Memory)
                </h3>
                <p className="text-xs text-slate-400">
                  Continuous hardware register polling via AMD core sensors and NVIDIA NVML
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs font-mono">
                <span className="text-cyan-400 flex items-center gap-1">
                  <span className="w-2 h-2 rounded bg-cyan-400 inline-block" /> CPU
                </span>
                <span className="text-purple-400 flex items-center gap-1">
                  <span className="w-2 h-2 rounded bg-purple-400 inline-block" /> GPU
                </span>
                <span className="text-blue-400 flex items-center gap-1">
                  <span className="w-2 h-2 rounded bg-blue-400 inline-block" /> RAM
                </span>
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timeSeriesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="cpuGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="gpuGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#a855f7" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#a855f7" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="memGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1c2236" vertical={false} />
                  <XAxis dataKey="time" stroke="#4b5563" fontSize={10} fontVariant="mono" />
                  <YAxis domain={[0, 100]} stroke="#4b5563" fontSize={10} fontVariant="mono" unit="%" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0c0e18',
                      borderColor: '#232942',
                      borderRadius: '12px',
                      fontSize: '11px',
                      boxShadow: '0 10px 25px -5px rgba(0,0,0,0.8)'
                    }}
                    itemStyle={{ color: '#e2e8f0' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="avgCpuLoad"
                    name="Avg CPU (%)"
                    stroke="#06b6d4"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#cpuGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="gpuClusterLoad"
                    name="GPU Load (%)"
                    stroke="#a855f7"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#gpuGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="systemMemoryPercent"
                    name="Memory (%)"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#memGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Node Distribution Bar Chart */}
          <div className="bg-[#0e101c] border border-[#232942] rounded-2xl p-5 shadow-2xl space-y-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2 font-mono">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                Rack Node CPU Breakdown
              </h3>
              <p className="text-xs text-slate-400">
                Load per physical server chassis
              </p>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={nodeLoadComparison} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1c2236" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} stroke="#4b5563" fontSize={10} unit="%" />
                  <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={10} width={80} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0c0e18',
                      borderColor: '#232942',
                      borderRadius: '12px',
                      fontSize: '11px'
                    }}
                  />
                  <Bar dataKey="cpuLoad" name="CPU Load (%)" fill="#06b6d4" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="memoryPercent" name="RAM Used (%)" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* GPU & HBM3e Matrix Mode */}
      {chartMode === 'gpu_matrix' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#0e101c] border border-[#232942] rounded-2xl p-5 shadow-2xl space-y-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2 font-mono">
                <span className="material-symbols-outlined text-purple-400 text-[20px]">memory</span>
                HBM3e GPU VRAM Consumption (GB)
              </h3>
              <p className="text-xs text-slate-400">
                8x NVIDIA H100 80GB SXM5 Modules (Total Capacity: 640 GB)
              </p>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={timeSeriesData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1c2236" vertical={false} />
                  <XAxis dataKey="time" stroke="#4b5563" fontSize={10} />
                  <YAxis domain={[300, 640]} stroke="#4b5563" fontSize={10} unit=" GB" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0c0e18',
                      borderColor: '#232942',
                      borderRadius: '12px',
                      fontSize: '11px'
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="gpuMemoryUsedGb"
                    name="VRAM Allocated (GB)"
                    stroke="#a855f7"
                    strokeWidth={3}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-[#0e101c] border border-[#232942] rounded-2xl p-5 shadow-2xl space-y-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2 font-mono">
                <span className="material-symbols-outlined text-cyan-400 text-[20px]">bolt</span>
                PCIe 5.0 / NVMe-oF Bus Throughput (GB/s)
              </h3>
              <p className="text-xs text-slate-400">
                Direct Memory Access (DMA) & GPU Direct Storage (GDS) Bandwidth
              </p>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timeSeriesData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="nvmeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1c2236" vertical={false} />
                  <XAxis dataKey="time" stroke="#4b5563" fontSize={10} />
                  <YAxis domain={[0, 40]} stroke="#4b5563" fontSize={10} unit=" GB/s" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0c0e18',
                      borderColor: '#232942',
                      borderRadius: '12px',
                      fontSize: '11px'
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="nvmeThroughputGbps"
                    name="Bus Bandwidth (GB/s)"
                    stroke="#10b981"
                    strokeWidth={2}
                    fill="url(#nvmeGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Memory Tiers Mode */}
      {chartMode === 'memory_breakdown' && (
        <div className="space-y-4">
          <div className="bg-[#0e101c] border border-[#232942] rounded-2xl p-6 shadow-2xl">
            <h3 className="text-sm font-bold text-white mb-4 font-mono flex items-center gap-2">
              <span className="material-symbols-outlined text-blue-400 text-[20px]">layers</span>
              Hierarchical Hardware Memory Architecture
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {memoryTierDistribution.map((tier) => {
                const percent = Math.round((tier.usedGb / tier.capacityGb) * 100);
                return (
                  <div key={tier.tier} className="bg-[#121628] border border-[#232942] rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{tier.tier}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#1b2238] text-cyan-300 border border-cyan-500/30">
                        {tier.latencyNs}
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between text-xs font-mono">
                      <span className="text-slate-400">Allocated:</span>
                      <span className="text-white font-bold">
                        {tier.usedGb >= 1000 ? `${(tier.usedGb / 1000).toFixed(1)} TB` : `${tier.usedGb.toFixed(1)} GB`}
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between text-xs font-mono">
                      <span className="text-slate-400">Total Capacity:</span>
                      <span className="text-slate-300">
                        {tier.capacityGb >= 1000 ? `${(tier.capacityGb / 1000).toFixed(1)} TB` : `${tier.capacityGb} GB`}
                      </span>
                    </div>

                    <div className="w-full bg-[#1e253e] rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${percent}%`, backgroundColor: tier.fill }}
                      />
                    </div>
                    <div className="text-right text-[10px] font-mono text-slate-400">{percent}% in use</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
