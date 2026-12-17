import React from 'react';
import { FpgaPipelineMetric } from '../../types/hardwareInfrastructure';

interface FpgaAcceleratorDashboardProps {
  fpgaMetrics: FpgaPipelineMetric[];
}

export const FpgaAcceleratorDashboard: React.FC<FpgaAcceleratorDashboardProps> = ({
  fpgaMetrics
}) => {
  return (
    <div className="bg-[#0e101c] border border-[#232942] rounded-2xl p-6 text-white space-y-6 shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#1e2338]">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-cyan-500/20 text-cyan-300 rounded-xl border border-cyan-500/40">
            <span className="material-symbols-outlined text-[24px]">developer_board</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              High-Throughput FPGA & ASIC Coprocessor Matrix
            </h2>
            <p className="text-xs text-slate-400">
              Sub-nanosecond hardware acceleration for EVM opcodes, ISO 20022 wire XML parsing & cryptographic signatures
            </p>
          </div>
        </div>

        <div className="text-right font-mono text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 px-3 py-1.5 rounded-xl">
          AMD Xilinx U55C Active • 0 Dropped Packets
        </div>
      </div>

      {/* Grid of FPGA Coprocessors */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {fpgaMetrics.map((fpga) => (
          <div
            key={fpga.id}
            className="bg-[#131728] border border-[#232942] hover:border-cyan-500/50 rounded-2xl p-4.5 space-y-4 shadow-lg transition-all"
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/80 border border-cyan-500/40 px-2 py-0.5 rounded">
                  {fpga.id}
                </span>
                <h3 className="text-sm font-bold text-white mt-1.5 line-clamp-1">
                  {fpga.pipelineName}
                </h3>
              </div>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping shrink-0" />
            </div>

            <p className="text-xs text-slate-400 min-h-[36px]">{fpga.purpose}</p>

            {/* Metrics */}
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-2 bg-[#090b14] rounded-lg border border-[#1b2034]">
                <span className="text-[10px] text-slate-500 block">Clock Frequency:</span>
                <span className="text-emerald-400 font-bold">{fpga.clockFrequencyMhz} MHz</span>
              </div>
              <div className="p-2 bg-[#090b14] rounded-lg border border-[#1b2034]">
                <span className="text-[10px] text-slate-500 block">Hardware Latency:</span>
                <span className="text-cyan-300 font-bold">{fpga.latencyNanoseconds} ns</span>
              </div>
              <div className="p-2 bg-[#090b14] rounded-lg border border-[#1b2034]">
                <span className="text-[10px] text-slate-500 block">Throughput Ops:</span>
                <span className="text-purple-300 font-bold">{(fpga.throughputOpsSec / 1_000_000).toFixed(1)}M ops/s</span>
              </div>
              <div className="p-2 bg-[#090b14] rounded-lg border border-[#1b2034]">
                <span className="text-[10px] text-slate-500 block">DSP Slices:</span>
                <span className="text-amber-300 font-bold">{fpga.dspSlicesUsed} units</span>
              </div>
            </div>

            {/* Logic Bars */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[10px] font-mono text-slate-400">
                <span>Logic Fabric: {fpga.logicUtilizationPercent}%</span>
                <span>BRAM: {fpga.bramUtilizationPercent}%</span>
              </div>
              <div className="w-full bg-[#080910] h-1.5 rounded-full overflow-hidden flex gap-0.5">
                <div
                  className="bg-cyan-400 h-full rounded-l-full"
                  style={{ width: `${fpga.logicUtilizationPercent}%` }}
                />
                <div
                  className="bg-purple-400 h-full rounded-r-full"
                  style={{ width: `${fpga.bramUtilizationPercent}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Direct PCIe DMA Diagram */}
      <div className="bg-[#121626] border border-cyan-500/30 rounded-2xl p-5 space-y-3">
        <h4 className="text-xs font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px]">alt_route</span>
          Zero-Copy DMA & Kernel Bypass Architecture
        </h4>
        <p className="text-xs text-slate-300 leading-relaxed">
          The host CPU bypasses OS kernel network stacks using DPDK (Data Plane Development Kit) and SPDK (Storage Performance Development Kit). Raw ISO 20022 wire messages and EVM contract bytecodes stream directly into the FPGA registers via PCIe 5.0 x16 lanes in under 15 nanoseconds.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] font-mono text-slate-400">
          <div className="p-2.5 bg-[#090b14] rounded-xl border border-[#1d2238]">
            • Host-to-Card Bandwidth: <span className="text-white font-bold">64 GB/s Full-Duplex</span>
          </div>
          <div className="p-2.5 bg-[#090b14] rounded-xl border border-[#1d2238]">
            • Queue Depth: <span className="text-emerald-400 font-bold">65,536 Parallel Ring Buffers</span>
          </div>
          <div className="p-2.5 bg-[#090b14] rounded-xl border border-[#1d2238]">
            • FPGA Core Jitter: <span className="text-cyan-300 font-bold">&lt; 0.05 Nanoseconds</span>
          </div>
        </div>
      </div>
    </div>
  );
};
