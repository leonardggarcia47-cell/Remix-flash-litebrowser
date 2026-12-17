import React, { useState } from 'react';
import { HardwareNode } from '../../types/hardwareInfrastructure';
import { hardwareInfrastructureService } from '../../services/hardwareInfrastructureService';

interface BareMetalNodeInspectorProps {
  node: HardwareNode;
  onRefresh: () => void;
}

export const BareMetalNodeInspector: React.FC<BareMetalNodeInspectorProps> = ({
  node,
  onRefresh
}) => {
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [customCommand, setCustomCommand] = useState('');
  const [commandOutput, setCommandOutput] = useState<string | null>(null);

  const handleRunStressTest = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      const res = await hardwareInfrastructureService.runHardwareStressTest(node.id);
      setTestResult(res);
      onRefresh();
    } catch (e) {
      setTestResult('Test failed: ' + String(e));
    } finally {
      setIsTesting(false);
    }
  };

  const handleExecuteCommand = () => {
    if (!customCommand.trim()) return;
    const callerType = node.category === 'EVM_SOLC_CORE'
      ? 'EVM_SOLC'
      : node.category === 'BANKING_HSM_GATEWAY'
      ? 'BANKING_RTGS'
      : node.category === 'LEGAL_NEURAL_CLUSTER'
      ? 'LEGAL_ORACLE'
      : node.category === 'REALESTATE_IOT_DRONE'
      ? 'REAL_ESTATE_ACQ'
      : 'STORAGE_FABRIC';

    const job = hardwareInfrastructureService.executeHardwareJob(node.id, customCommand, callerType);
    setCommandOutput(`[${job.timestamp}] Job ${job.jobId} Executed in ${job.executionLatencyMs}ms:\n${job.telemetryLog}`);
    setCustomCommand('');
    onRefresh();
  };

  return (
    <div className="bg-[#0e101c] border border-[#232942] rounded-2xl p-6 text-white space-y-6 shadow-2xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#1e2338]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-cyan-400 bg-cyan-950/80 border border-cyan-500/40 px-2 py-0.5 rounded">
              {node.rackLocation}
            </span>
            <span className="text-xs font-mono text-emerald-400 bg-emerald-950/80 border border-emerald-500/40 px-2 py-0.5 rounded font-bold">
              ID: {node.id}
            </span>
          </div>
          <h2 className="text-lg font-bold text-white mt-1">{node.name}</h2>
          <p className="text-xs text-slate-400 mt-0.5">{node.subsystemAssigned}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isTesting}
            onClick={handleRunStressTest}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black font-bold rounded-xl text-xs shadow transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">speed</span>
            {isTesting ? 'Benchmarking Bare-Metal...' : 'Run Silicon Stress Test'}
          </button>
        </div>
      </div>

      {/* Real-Time Hardware Gauges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-[#141828] border border-[#232942] rounded-xl p-3">
          <div className="text-[10px] text-slate-400 uppercase tracking-wider">CPU Core Utilization</div>
          <div className="text-xl font-mono font-black text-cyan-400 mt-0.5">
            {node.cpuLoadPercent.toFixed(1)}%
          </div>
          <div className="w-full bg-[#090b14] h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-cyan-400 rounded-full"
              style={{ width: `${node.cpuLoadPercent}%` }}
            />
          </div>
        </div>

        <div className="bg-[#141828] border border-[#232942] rounded-xl p-3">
          <div className="text-[10px] text-slate-400 uppercase tracking-wider">ECC Memory Allocation</div>
          <div className="text-xl font-mono font-black text-purple-400 mt-0.5">
            {node.memoryLoadPercent.toFixed(1)}%
          </div>
          <div className="w-full bg-[#090b14] h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-purple-400 rounded-full"
              style={{ width: `${node.memoryLoadPercent}%` }}
            />
          </div>
        </div>

        <div className="bg-[#141828] border border-[#232942] rounded-xl p-3">
          <div className="text-[10px] text-slate-400 uppercase tracking-wider">Die Core Temperature</div>
          <div className="text-xl font-mono font-black text-emerald-400 mt-0.5">
            {node.temperatureCelsius}°C
          </div>
          <div className="text-[10px] text-slate-400 mt-1">Immersion Cooled</div>
        </div>

        <div className="bg-[#141828] border border-[#232942] rounded-xl p-3">
          <div className="text-[10px] text-slate-400 uppercase tracking-wider">Node Power Draw</div>
          <div className="text-xl font-mono font-black text-amber-400 mt-0.5">
            {node.powerDrawWatts} W
          </div>
          <div className="text-[10px] text-slate-400 mt-1">{node.fanSpeedRpm} RPM Fans</div>
        </div>
      </div>

      {/* Hardware Spec Sheets */}
      <div className="bg-[#111422] border border-[#1f2438] rounded-xl p-4 space-y-3 text-xs">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[16px] text-cyan-400">memory</span>
          Physical Bare-Metal Specifications
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-300">
          <div className="p-2.5 bg-[#090b14] rounded-lg border border-[#1a1f33]">
            <span className="text-slate-500 font-mono text-[10px] block">Processor / Compute:</span>
            <span className="font-semibold text-white">{node.processor}</span>
          </div>

          <div className="p-2.5 bg-[#090b14] rounded-lg border border-[#1a1f33]">
            <span className="text-slate-500 font-mono text-[10px] block">RAM / Cache:</span>
            <span className="font-semibold text-white">{node.memory}</span>
          </div>

          <div className="p-2.5 bg-[#090b14] rounded-lg border border-[#1a1f33]">
            <span className="text-slate-500 font-mono text-[10px] block">Hardware Accelerator / ASIC / FPGA:</span>
            <span className="font-semibold text-cyan-300">{node.accelerator}</span>
          </div>

          <div className="p-2.5 bg-[#090b14] rounded-lg border border-[#1a1f33]">
            <span className="text-slate-500 font-mono text-[10px] block">Direct Attached Storage (DAS):</span>
            <span className="font-semibold text-white">{node.storage}</span>
          </div>

          <div className="p-2.5 bg-[#090b14] rounded-lg border border-[#1a1f33] sm:col-span-2">
            <span className="text-slate-500 font-mono text-[10px] block">Network Fabric Interface:</span>
            <span className="font-semibold text-emerald-300">{node.networkInterface}</span>
          </div>
        </div>
      </div>

      {/* Active Workload Banner */}
      <div className="p-3.5 bg-gradient-to-r from-[#141829] to-[#0c0e18] rounded-xl border border-cyan-500/30 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-ping" />
          <div>
            <div className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">
              Live Hardware Workload
            </div>
            <div className="text-xs font-bold text-white mt-0.5">{node.activeWorkload}</div>
          </div>
        </div>
        <div className="text-right text-[11px] font-mono text-slate-400">
          Uptime: {(node.uptimeSeconds / 86400).toFixed(1)} Days
        </div>
      </div>

      {/* Stress test output notification */}
      {testResult && (
        <div className="p-3 bg-emerald-950/60 border border-emerald-500/40 rounded-xl text-xs text-emerald-300 font-mono flex items-start gap-2">
          <span className="material-symbols-outlined text-[18px] shrink-0 text-emerald-400">check_circle</span>
          <span>{testResult}</span>
        </div>
      )}

      {/* Manual Hardware Execution Shell */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[16px] text-purple-400">terminal</span>
          Direct Bare-Metal Instruction Dispatcher
        </label>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={customCommand}
            onChange={(e) => setCustomCommand(e.target.value)}
            placeholder={`e.g. solc --optimize --bin Token.sol, HSM_SIGN_WIRE(), or GPU_INFER_TENSOR()`}
            className="flex-1 bg-[#121628] border border-[#232942] rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:border-cyan-500"
          />
          <button
            type="button"
            onClick={handleExecuteCommand}
            className="px-4 py-2.5 bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-400 hover:to-indigo-400 text-white font-bold rounded-xl text-xs shadow cursor-pointer transition-all shrink-0"
          >
            Dispatch to Silicon
          </button>
        </div>

        {commandOutput && (
          <pre className="p-3 bg-[#080910] border border-[#1e2338] rounded-xl text-[11px] font-mono text-cyan-300 whitespace-pre-wrap leading-relaxed shadow-inner">
            {commandOutput}
          </pre>
        )}
      </div>
    </div>
  );
};
