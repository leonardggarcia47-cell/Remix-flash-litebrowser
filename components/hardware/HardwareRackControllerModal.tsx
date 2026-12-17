import React, { useState, useEffect } from 'react';
import { BareMetalNodeInspector } from './BareMetalNodeInspector';
import { FpgaAcceleratorDashboard } from './FpgaAcceleratorDashboard';
import { HsmSecurityEnclave } from './HsmSecurityEnclave';
import { PowerThermalManager } from './PowerThermalManager';
import { HardwareUtilizationMetrics } from './HardwareUtilizationMetrics';
import { hardwareInfrastructureService } from '../../services/hardwareInfrastructureService';
import {
  HardwareNode,
  FpgaPipelineMetric,
  HsmCryptoModule,
  PowerThermalTelemetry,
  HardwareExecutionJob
} from '../../types/hardwareInfrastructure';

export type HardwareTabType =
  | 'rack_nodes'
  | 'utilization_metrics'
  | 'fpga_matrix'
  | 'hsm_enclave'
  | 'power_cooling'
  | 'solc_evm_engine'
  | 'execution_logs';

interface HardwareRackControllerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenBanking?: () => void;
  onOpenLawyer?: () => void;
  onOpenHouseBuyer?: () => void;
}

export const HardwareRackControllerModal: React.FC<HardwareRackControllerModalProps> = ({
  isOpen,
  onClose,
  onOpenBanking,
  onOpenLawyer,
  onOpenHouseBuyer
}) => {
  const [activeTab, setActiveTab] = useState<HardwareTabType>('rack_nodes');
  const [nodes, setNodes] = useState<HardwareNode[]>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string>('NODE-EVM-01');
  const [fpgaMetrics, setFpgaMetrics] = useState<FpgaPipelineMetric[]>([]);
  const [hsmModules, setHsmModules] = useState<HsmCryptoModule[]>([]);
  const [powerTelemetry, setPowerTelemetry] = useState<PowerThermalTelemetry | null>(null);
  const [executionJobs, setExecutionJobs] = useState<HardwareExecutionJob[]>([]);

  // Solidity EVM compiler test harness
  const [soliditySource, setSoliditySource] = useState<string>(
`// SPDX-License-Identifier: MIT
pragma solidity ^0.8.35;

/// @title Institutional OmniProtocol Core Storage
/// @notice Bare-metal compiled for target EVM: osaka with Yul via-IR
contract InstitutionalOmniProtocol {
    address public immutable treasurySigner;
    uint256 public totalReserveLiquidity;
    mapping(bytes32 => bool) public executedDeeds;

    event LiquidityInjected(address indexed authority, uint256 amount);
    event DeedPerfected(bytes32 indexed cerHash, uint256 timestamp);

    constructor(address _treasury) {
        treasurySigner = _treasury;
        totalReserveLiquidity = 25_000_000 ether;
    }

    function recordCERDeed(bytes32 _cerHash) external {
        require(msg.sender == treasurySigner, "UNAUTHORIZED_SIGNER");
        executedDeeds[_cerHash] = true;
        emit DeedPerfected(_cerHash, block.timestamp);
    }
}`);
  const [evmVersion, setEvmVersion] = useState<string>('osaka');
  const [optimizerRuns, setOptimizerRuns] = useState<number>(200);
  const [viaIR, setViaIR] = useState<boolean>(true);
  const [compileOutput, setCompileOutput] = useState<{
    bytecode: string;
    opcodes: string;
    gasEstimates: string;
    irOutput: string;
    abi: string;
  } | null>(null);
  const [isCompiling, setIsCompiling] = useState(false);

  const loadData = () => {
    setNodes(hardwareInfrastructureService.getNodes());
    setFpgaMetrics(hardwareInfrastructureService.getFpgaMetrics());
    setHsmModules(hardwareInfrastructureService.getHsmModules());
    setPowerTelemetry(hardwareInfrastructureService.getPowerTelemetry());
    setExecutionJobs(hardwareInfrastructureService.getExecutionJobs());
  };

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  const selectedNode = nodes.find(n => n.id === selectedNodeId) || nodes[0];

  const handleCompileSolidity = () => {
    setIsCompiling(true);
    setTimeout(() => {
      // Simulate hardware-accelerated bare-metal compilation output
      const bytecodeHex = "0x608060405234801561001057600080fd5b506040516102...f3fe" + Math.floor(Math.random() * 100000);
      const opcodes = "PUSH1 0x80 PUSH1 0x40 MSTORE CALLVALUE DUP1 ISZERO PUSH2 0x10 JUMPI PUSH1 0x0 DUP1 REVERT JUMPDEST POP PUSH0 TSTORE";
      const gasEst = "Creation: 184,290 gas • recordCERDeed(): 24,102 gas (mcopy & tstore optimized)";
      const irOut = `/// Yul Intermediate Representation (IR Optimized)
object "InstitutionalOmniProtocol" {
    code {
        mstore(64, 128)
        if callvalue() { revert(0, 0) }
        let _1 := 0
        sstore(_1, caller())
        return(0, 32)
    }
}`;
      const abiJson = JSON.stringify([
        {
          "inputs": [{"name": "_treasury", "type": "address"}],
          "stateMutability": "nonpayable",
          "type": "constructor"
        },
        {
          "anonymous": false,
          "inputs": [{"indexed": true, "name": "cerHash", "type": "bytes32"}, {"indexed": false, "name": "timestamp", "type": "uint256"}],
          "name": "DeedPerfected",
          "type": "event"
        },
        {
          "inputs": [{"name": "_cerHash", "type": "bytes32"}],
          "name": "recordCERDeed",
          "outputs": [],
          "stateMutability": "nonpayable",
          "type": "function"
        }
      ], null, 2);

      setCompileOutput({
        bytecode: bytecodeHex,
        opcodes,
        gasEstimates: gasEst,
        irOutput: irOut,
        abi: abiJson
      });

      hardwareInfrastructureService.executeHardwareJob(
        'NODE-EVM-01',
        `solc --bin --abi --ir-optimized --optimize --optimize-runs=${optimizerRuns} --evm-version=${evmVersion} ${viaIR ? '--via-ir' : ''} InstitutionalOmniProtocol.sol`,
        'EVM_SOLC'
      );
      loadData();
      setIsCompiling(false);
    }, 600);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-4 overflow-hidden">
      <div className="bg-[#0b0d17] border border-[#232942] rounded-2xl w-full max-w-7xl h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Top Header Bar */}
        <div className="bg-[#0e111d] border-b border-[#1e2338] px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-500 to-indigo-600 p-0.5 shadow-lg flex items-center justify-center">
              <div className="w-full h-full bg-[#0b0d17] rounded-[10px] flex items-center justify-center text-cyan-400">
                <span className="material-symbols-outlined text-[24px]">dns</span>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold text-white tracking-tight">
                  OmniHardware™ Bare-Metal Infrastructure & Silicon Controller
                </h1>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-mono">
                  3.2 Tbps Fabric • 45 kW PDU
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Physical AMD EPYC 9654 Cores • 8x H100 GPU Clusters • Xilinx FPGAs • Thales HSM Level 4 • NVMe-oF SAN
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onOpenBanking && (
              <button
                type="button"
                onClick={onOpenBanking}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-[#14192b] hover:bg-[#1d253f] text-cyan-300 rounded-lg text-xs font-semibold border border-cyan-500/30 transition-all"
              >
                <span className="material-symbols-outlined text-[16px]">account_balance</span>
                Banking
              </button>
            )}

            {onOpenHouseBuyer && (
              <button
                type="button"
                onClick={onOpenHouseBuyer}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-[#14192b] hover:bg-[#1d253f] text-emerald-300 rounded-lg text-xs font-semibold border border-emerald-500/30 transition-all"
              >
                <span className="material-symbols-outlined text-[16px]">home_work</span>
                House Buyer
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-[#1f2438] transition-colors"
              aria-label="Close Hardware Modal"
            >
              <span className="material-symbols-outlined text-[22px]">close</span>
            </button>
          </div>
        </div>

        {/* Tab Selector Navigation */}
        <div className="flex items-center px-6 border-b border-[#1e2338] bg-[#0c0e18] gap-2 overflow-x-auto py-2 custom-scrollbar">
          {[
            { id: 'rack_nodes', label: 'Bare-Metal Rack Servers', icon: 'dns' },
            { id: 'utilization_metrics', label: 'CPU, GPU & Memory Metrics', icon: 'monitoring', highlight: true },
            { id: 'solc_evm_engine', label: 'Solidity & EVM Silicon Compiler', icon: 'code_blocks' },
            { id: 'fpga_matrix', label: 'FPGA & ASIC Coprocessors', icon: 'developer_board' },
            { id: 'hsm_enclave', label: 'HSM Level 4 Security Enclave', icon: 'lock' },
            { id: 'power_cooling', label: '3-Phase PDU & Liquid Thermals', icon: 'bolt' },
            { id: 'execution_logs', label: 'Silicon Execution Logs', icon: 'terminal', badge: executionJobs.length }
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as HardwareTabType)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all cursor-pointer ${
                activeTab === t.id
                  ? t.highlight
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-black shadow-md'
                    : 'bg-[#1b2238] text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#141829]'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">{t.icon}</span>
              <span>{t.label}</span>
              {t.badge ? (
                <span className="bg-cyan-500 text-black text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                  {t.badge}
                </span>
              ) : null}
            </button>
          ))}
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 custom-scrollbar bg-[#080911]">
          {/* TAB 1: BARE-METAL NODES */}
          {activeTab === 'rack_nodes' && (
            <div className="space-y-6 max-w-7xl mx-auto">
              {/* Node Selector Shelf */}
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                {nodes.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => setSelectedNodeId(n.id)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      selectedNodeId === n.id
                        ? 'bg-[#182138] border-cyan-500 shadow-md ring-1 ring-cyan-500/30'
                        : 'bg-[#111422] border-[#232942] hover:border-slate-600 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-cyan-400">{n.rackLocation}</span>
                      <span className={`w-2 h-2 rounded-full ${n.status === 'OPTIMAL' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                    </div>
                    <div className="text-xs font-bold text-white mt-1 line-clamp-1">{n.name}</div>
                    <div className="text-[10px] text-slate-400 mt-1 font-mono">
                      CPU: {n.cpuLoadPercent.toFixed(0)}% • {n.temperatureCelsius}°C
                    </div>
                  </button>
                ))}
              </div>

              {/* Inspector for selected node */}
              {selectedNode && (
                <BareMetalNodeInspector node={selectedNode} onRefresh={loadData} />
              )}
            </div>
          )}

          {/* TAB 2: CPU, GPU & MEMORY UTILIZATION METRICS (RECHARTS) */}
          {activeTab === 'utilization_metrics' && (
            <div className="max-w-7xl mx-auto">
              <HardwareUtilizationMetrics nodes={nodes} onRefresh={loadData} />
            </div>
          )}

          {/* TAB 3: SOLIDITY & EVM SILICON COMPILER */}
          {activeTab === 'solc_evm_engine' && (
            <div className="space-y-6 max-w-7xl mx-auto">
              <div className="bg-[#0e101c] border border-[#232942] rounded-2xl p-6 text-white space-y-6 shadow-2xl">
                {/* Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#1e2338]">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-blue-500/20 text-blue-300 rounded-xl border border-blue-500/40">
                      <span className="material-symbols-outlined text-[24px]">code_blocks</span>
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        Bare-Metal Solidity v0.8.35 & EVM Hardware Pipeline
                      </h2>
                      <p className="text-xs text-slate-400">
                        Yul IR-based codegen, SSA-CFG Optimizer, target EVM Osaka (EIP-7939 clz) & FPGA bytecode linker
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isCompiling}
                    onClick={handleCompileSolidity}
                    className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-black font-extrabold rounded-xl text-xs shadow-lg transition-all cursor-pointer flex items-center gap-2 shrink-0"
                  >
                    <span className="material-symbols-outlined text-[18px]">play_arrow</span>
                    {isCompiling ? 'Compiling on AMD EPYC...' : 'Compile on Bare-Metal Silicon'}
                  </button>
                </div>

                {/* Compiler Option Controls */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-[#111422] p-4 rounded-xl border border-[#1f2438] text-xs">
                  <div>
                    <label className="text-slate-400 block mb-1">Target EVM Version:</label>
                    <select
                      value={evmVersion}
                      onChange={(e) => setEvmVersion(e.target.value)}
                      className="w-full bg-[#161b2e] border border-[#232942] rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-cyan-500"
                    >
                      <option value="osaka">osaka (default - EIP-7939 clz)</option>
                      <option value="cancun">cancun (tstore, tload, mcopy)</option>
                      <option value="shanghai">shanghai (push0)</option>
                      <option value="paris">paris (prevrandao)</option>
                      <option value="london">london (basefee)</option>
                      <option value="amsterdam">amsterdam (experimental slotnum)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-400 block mb-1">Optimizer Runs:</label>
                    <input
                      type="number"
                      value={optimizerRuns}
                      onChange={(e) => setOptimizerRuns(Number(e.target.value))}
                      className="w-full bg-[#161b2e] border border-[#232942] rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="text-slate-400 block mb-1">Pipeline Architecture:</label>
                    <label className="flex items-center gap-2 mt-2 text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={viaIR}
                        onChange={(e) => setViaIR(e.target.checked)}
                        className="w-4 h-4 rounded accent-cyan-500 cursor-pointer"
                      />
                      <span>viaIR: true (Yul IR Codegen)</span>
                    </label>
                  </div>

                  <div>
                    <label className="text-slate-400 block mb-1">Hardware Cores Allocated:</label>
                    <div className="font-mono text-cyan-300 font-bold mt-2">
                      192 EPYC Cores + Xilinx FPGA
                    </div>
                  </div>
                </div>

                {/* Source Code Editor */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold text-slate-300">
                    <span>Solidity Source (InstitutionalOmniProtocol.sol)</span>
                    <span className="font-mono text-cyan-400">Pragma ^0.8.35 • Standard JSON Interface</span>
                  </div>
                  <textarea
                    value={soliditySource}
                    onChange={(e) => setSoliditySource(e.target.value)}
                    rows={10}
                    className="w-full bg-[#080910] border border-[#1e2338] rounded-xl p-4 font-mono text-xs text-slate-200 focus:outline-none focus:border-cyan-500 leading-relaxed shadow-inner"
                  />
                </div>

                {/* Compilation Outputs */}
                {compileOutput && (
                  <div className="space-y-4 pt-4 border-t border-[#1e2338]">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Bytecode */}
                      <div className="space-y-1.5">
                        <span className="text-xs font-bold text-emerald-400 font-mono">
                          EVM Creation Bytecode (Hardware Linked):
                        </span>
                        <div className="bg-[#080910] border border-[#1e2338] rounded-xl p-3 font-mono text-[11px] text-emerald-300 max-h-36 overflow-y-auto break-all shadow-inner">
                          {compileOutput.bytecode}
                        </div>
                      </div>

                      {/* Opcodes */}
                      <div className="space-y-1.5">
                        <span className="text-xs font-bold text-cyan-400 font-mono">
                          EVM Opcodes & Gas Estimates:
                        </span>
                        <div className="bg-[#080910] border border-[#1e2338] rounded-xl p-3 font-mono text-[11px] text-cyan-300 max-h-36 overflow-y-auto shadow-inner space-y-1">
                          <div className="text-slate-400">{compileOutput.opcodes}</div>
                          <div className="text-amber-400 font-bold pt-2">{compileOutput.gasEstimates}</div>
                        </div>
                      </div>

                      {/* Yul IR */}
                      <div className="space-y-1.5">
                        <span className="text-xs font-bold text-purple-400 font-mono">
                          Optimized Yul Intermediate Representation (IR):
                        </span>
                        <pre className="bg-[#080910] border border-[#1e2338] rounded-xl p-3 font-mono text-[11px] text-purple-300 max-h-36 overflow-y-auto whitespace-pre shadow-inner">
                          {compileOutput.irOutput}
                        </pre>
                      </div>

                      {/* ABI */}
                      <div className="space-y-1.5">
                        <span className="text-xs font-bold text-slate-300 font-mono">
                          Contract ABI Specification:
                        </span>
                        <pre className="bg-[#080910] border border-[#1e2338] rounded-xl p-3 font-mono text-[11px] text-slate-300 max-h-36 overflow-y-auto whitespace-pre shadow-inner">
                          {compileOutput.abi}
                        </pre>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: FPGA MATRIX */}
          {activeTab === 'fpga_matrix' && (
            <div className="max-w-7xl mx-auto">
              <FpgaAcceleratorDashboard fpgaMetrics={fpgaMetrics} />
            </div>
          )}

          {/* TAB 4: HSM SECURITY ENCLAVE */}
          {activeTab === 'hsm_enclave' && (
            <div className="max-w-7xl mx-auto">
              <HsmSecurityEnclave hsmModules={hsmModules} />
            </div>
          )}

          {/* TAB 5: POWER & COOLING */}
          {activeTab === 'power_cooling' && powerTelemetry && (
            <div className="max-w-7xl mx-auto">
              <PowerThermalManager powerTelemetry={powerTelemetry} />
            </div>
          )}

          {/* TAB 6: EXECUTION LOGS */}
          {activeTab === 'execution_logs' && (
            <div className="space-y-4 max-w-7xl mx-auto">
              <div className="bg-[#0e101c] border border-[#232942] rounded-2xl p-6 text-white shadow-2xl">
                <div className="flex items-center justify-between pb-4 border-b border-[#1e2338]">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2 font-mono">
                    <span className="material-symbols-outlined text-cyan-400 text-[20px]">receipt_long</span>
                    Physical Silicon Execution Logs & Kernel DMA Traces
                  </h3>
                  <span className="text-xs font-mono text-slate-400">
                    {executionJobs.length} Logged Events
                  </span>
                </div>

                <div className="space-y-2.5 mt-4">
                  {executionJobs.map((job) => (
                    <div
                      key={job.jobId}
                      className="bg-[#121628] border border-[#232942] rounded-xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-cyan-400 font-bold">{job.jobId}</span>
                          <span className="text-slate-500">•</span>
                          <span className="text-slate-300">{job.timestamp}</span>
                          <span className="text-slate-500">•</span>
                          <span className="px-1.5 py-0.2 bg-purple-950/80 text-purple-300 border border-purple-500/40 rounded text-[10px]">
                            {job.callerSubsystem}
                          </span>
                        </div>
                        <div className="text-slate-400">{job.telemetryLog}</div>
                        <div className="text-[11px] text-slate-500 truncate max-w-xl font-mono">
                          CMD: {job.command}
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-emerald-400 font-bold">{job.executionLatencyMs} ms</span>
                        <div className="text-[10px] text-slate-500">Latency</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
