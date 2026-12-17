import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Cpu,
  Zap,
  Activity,
  Server,
  Key,
  Database,
  ArrowRightLeft,
  Lock,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  FileCode2,
  Terminal,
  Clock,
  Layers,
  Sparkles,
  Search,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Fingerprint
} from 'lucide-react';
import { apexBankingCoreService } from '../../services/apexBankingCoreService';
import {
  ApexBankingTelemetrySummary,
  QuantumInterbankRail,
  AtomicSettlementOrder,
  FpgaMatchingOrderBookItem,
  ZkComplianceProof,
  HsmEnclavePartition,
  AlgorithmicLiquidityCorridor
} from '../../types/apexBankingCore';

interface ApexBankingCoreSuiteProps {
  onOpenSolidityHub?: () => void;
  onOpenXmlValidator?: () => void;
  onOpenClosedLoopBanking?: () => void;
}

export const ApexBankingCoreSuite: React.FC<ApexBankingCoreSuiteProps> = ({
  onOpenSolidityHub,
  onOpenXmlValidator,
  onOpenClosedLoopBanking
}) => {
  const [telemetry, setTelemetry] = useState<ApexBankingTelemetrySummary | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<'atomic_settlement' | 'post_quantum_hsm' | 'fpga_matching' | 'zk_compliance' | 'iso_streaming' | 'liquidity_corridors'>('atomic_settlement');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Settlement Form State
  const [settlementType, setSettlementType] = useState<'DvP' | 'PvP'>('DvP');
  const [legAAsset, setLegAAsset] = useState<string>('US Treasury Bills (Tokenized Custody)');
  const [legAAmount, setLegAAmount] = useState<number>(25000000);
  const [legBAsset, setLegBAsset] = useState<string>('USD Fed Central Bank Digital Reserves');
  const [legBAmount, setLegBAmount] = useState<number>(24906250);
  const [selectedRail, setSelectedRail] = useState<string>('ATOMIC_DVP_TREASURY_SWAP');
  const [isExecutingSettlement, setIsExecutingSettlement] = useState<boolean>(false);
  const [settlementSuccessNotice, setSettlementSuccessNotice] = useState<string | null>(null);

  // ZK Proof Prover State
  const [zkCircuitType, setZkCircuitType] = useState<'OFAC_SANCTION_EXCLUSION' | 'BASEL_III_CAPITAL_ADEQUACY' | 'FINCEN_THRESHOLD_VERIFIER' | 'SOLVENCY_RESERVE_PROOF'>('BASEL_III_CAPITAL_ADEQUACY');
  const [isProvingZk, setIsProvingZk] = useState<boolean>(false);

  // FPGA Order Matcher State
  const [orderSymbol, setOrderSymbol] = useState<string>('USD_ON_RRP_FED');
  const [orderVolume, setOrderVolume] = useState<number>(50000000);
  const [isMatchingFpga, setIsMatchingFpga] = useState<boolean>(false);

  useEffect(() => {
    loadData();
    const interval = setInterval(() => {
      loadData();
    }, 12000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const data = await apexBankingCoreService.getTelemetry();
      setTelemetry(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExecuteSettlement = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsExecutingSettlement(true);
    setSettlementSuccessNotice(null);
    try {
      const res = await apexBankingCoreService.executeAtomicSettlement({
        settlementType,
        sourceEntity: 'Garcia Garcia Institutional Trust / Anika Inc.',
        targetEntity: 'Federal Reserve Master Account #121000358',
        legAAsset,
        legAAmount,
        legBAsset,
        legBAmount,
        rail: selectedRail
      });
      setSettlementSuccessNotice(res.message);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Settlement execution failed');
    } finally {
      setIsExecutingSettlement(false);
    }
  };

  const handleRunZkProof = async () => {
    setIsProvingZk(true);
    try {
      await apexBankingCoreService.runZkComplianceProof(zkCircuitType);
      loadData();
    } catch (err: any) {
      alert(err.message || 'ZK proof generation failed');
    } finally {
      setIsProvingZk(false);
    }
  };

  const handleTriggerFpgaMatch = async () => {
    setIsMatchingFpga(true);
    try {
      await apexBankingCoreService.triggerFpgaOrderMatch(orderSymbol, orderVolume);
      loadData();
    } catch (err: any) {
      alert(err.message || 'FPGA Order match failed');
    } finally {
      setIsMatchingFpga(false);
    }
  };

  if (isLoading || !telemetry) {
    return (
      <div className="p-12 text-center text-slate-400 font-mono text-sm flex flex-col items-center gap-3">
        <RefreshCw className="w-6 h-6 animate-spin text-cyan-400" />
        <span>Initializing Apex Quantum Banking Core & Microsecond RTGS Engine...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Institutional Mission Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#0d1020] via-[#121630] to-[#0a0d18] border border-cyan-500/30 relative overflow-hidden shadow-2xl">
        <div className="absolute -right-10 -bottom-10 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-950 border border-cyan-400 text-cyan-300">
                POST-QUANTUM FIPS 203/204
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-950 border border-emerald-400 text-emerald-300">
                FPGA DETERMINISTIC &lt;500µs RTGS
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-purple-950 border border-purple-400 text-purple-300">
                FIPS 140-3 LEVEL 4 HSM
              </span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-3">
              <Zap className="w-7 h-7 text-cyan-400 animate-pulse" />
              APEX QUANTUM BANKING CORE &bull; INSTITUTIONAL FINANCIAL ENGINE
            </h1>
            <p className="text-xs text-slate-300 max-w-4xl leading-relaxed">
              Wholesale interbank liquidity architecture operating at sub-millisecond atomic clearing. Standardized on Post-Quantum ML-KEM/ML-DSA cryptographic encapsulation, Solarflare EF_VI FPGA kernel-bypass order books, continuous PvP/DvP delivery versus payment, and zero-knowledge regulatory attestation circuits.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenSolidityHub && (
              <button
                onClick={onOpenSolidityHub}
                className="px-3 py-2 bg-[#1b223c] hover:bg-[#252f52] text-cyan-300 font-mono text-xs rounded-xl border border-cyan-500/30 transition flex items-center gap-1.5 cursor-pointer"
              >
                <FileCode2 className="w-3.5 h-3.5 text-cyan-400" />
                <span>Solidity IR Compiler</span>
              </button>
            )}
            {onOpenXmlValidator && (
              <button
                onClick={onOpenXmlValidator}
                className="px-3 py-2 bg-[#1b223c] hover:bg-[#252f52] text-emerald-300 font-mono text-xs rounded-xl border border-emerald-500/30 transition flex items-center gap-1.5 cursor-pointer"
              >
                <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                <span>ISO 20022 XML Rail</span>
              </button>
            )}
            {onOpenClosedLoopBanking && (
              <button
                onClick={onOpenClosedLoopBanking}
                className="px-3 py-2 bg-[#1b223c] hover:bg-[#252f52] text-amber-300 font-mono text-xs rounded-xl border border-amber-500/30 transition flex items-center gap-1.5 cursor-pointer"
              >
                <Database className="w-3.5 h-3.5 text-amber-400" />
                <span>Closed-Loop Ledger</span>
              </button>
            )}
          </div>
        </div>

        {/* 6 Key Architecture Telemetry Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 pt-6 border-t border-slate-800/80">
          <div className="p-3 bg-[#0a0d18]/80 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 font-mono uppercase block">Total Core Liquidity</span>
            <span className="text-base font-black text-white font-mono tracking-tight">
              ${(telemetry.totalInstitutionalLiquidityUsd / 1e9).toFixed(2)}B USD
            </span>
            <span className="text-[9px] text-emerald-400 block mt-0.5">Tier-1 Capital Reserves</span>
          </div>

          <div className="p-3 bg-[#0a0d18]/80 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 font-mono uppercase block">Settlement Finality</span>
            <span className="text-base font-black text-cyan-300 font-mono tracking-tight">
              {telemetry.averageSettlementLatencyUs} µs
            </span>
            <span className="text-[9px] text-cyan-400 block mt-0.5">Deterministic Sub-ms</span>
          </div>

          <div className="p-3 bg-[#0a0d18]/80 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 font-mono uppercase block">Atomic Cleared</span>
            <span className="text-base font-black text-emerald-300 font-mono tracking-tight">
              {telemetry.subMillisecondSettlementCount.toLocaleString()}
            </span>
            <span className="text-[9px] text-slate-400 block mt-0.5">Zero Counterparty Risk</span>
          </div>

          <div className="p-3 bg-[#0a0d18]/80 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 font-mono uppercase block">Post-Quantum Shield</span>
            <span className="text-base font-black text-purple-300 font-mono tracking-tight">
              {telemetry.postQuantumShieldedPercent}%
            </span>
            <span className="text-[9px] text-purple-400 block mt-0.5">ML-KEM / ML-DSA</span>
          </div>

          <div className="p-3 bg-[#0a0d18]/80 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 font-mono uppercase block">HSM Security Level</span>
            <span className="text-base font-black text-amber-300 font-mono tracking-tight">
              FIPS 140-3 L4
            </span>
            <span className="text-[9px] text-amber-400 block mt-0.5">Hardware Zeroize Active</span>
          </div>

          <div className="p-3 bg-[#0a0d18]/80 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 font-mono uppercase block">zk-Compliance Circuits</span>
            <span className="text-base font-black text-teal-300 font-mono tracking-tight">
              {telemetry.zkCircuitVerifierCount} Active
            </span>
            <span className="text-[9px] text-teal-400 block mt-0.5">Groth16 / Plonk Verify</span>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Tabs across the 6 Frontiers of Banking Technology */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-800">
        {[
          { id: 'atomic_settlement', label: '1. Atomic PvP / DvP Settlement', icon: ArrowRightLeft },
          { id: 'post_quantum_hsm', label: '2. Post-Quantum Lattice & HSM L4', icon: Key },
          { id: 'fpga_matching', label: '3. FPGA Kernel-Bypass Matching Engine', icon: Cpu },
          { id: 'zk_compliance', label: '4. Zero-Knowledge Compliance Circuits', icon: ShieldCheck },
          { id: 'iso_streaming', label: '5. ISO 20022 High-Throughput Rails', icon: Activity },
          { id: 'liquidity_corridors', label: '6. Algorithmic Liquidity Routing (ALR)', icon: TrendingUp },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-cyan-950/80 border border-cyan-400 text-cyan-300 shadow-md shadow-cyan-950/40'
                  : 'bg-[#101322] border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-[#161a2e]'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: ATOMIC PVP / DVP SETTLEMENT ENGINE */}
      {activeSubTab === 'atomic_settlement' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Settlement Initiator Console */}
          <div className="lg:col-span-5 p-6 rounded-2xl bg-[#0f1222] border border-slate-800 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ArrowRightLeft className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wide">
                  Atomic DvP / PvP Settlement Terminal
                </h3>
              </div>
              <span className="px-2 py-0.5 text-[10px] font-mono bg-cyan-950 border border-cyan-400/40 text-cyan-300 rounded">
                Simultaneous Delivery
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Executes continuous delivery-versus-payment (DvP) or payment-versus-payment (PvP) in a single cryptographic state transition. Eliminates settlement counterparty risk without escrow freeze intermediaries.
            </p>

            <form onSubmit={handleExecuteSettlement} className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSettlementType('DvP')}
                  className={`py-2 px-3 rounded-lg text-xs font-mono font-bold border transition cursor-pointer ${
                    settlementType === 'DvP'
                      ? 'bg-cyan-900/60 border-cyan-400 text-cyan-200'
                      : 'bg-[#0a0d18] border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  DvP (Delivery vs Payment)
                </button>
                <button
                  type="button"
                  onClick={() => setSettlementType('PvP')}
                  className={`py-2 px-3 rounded-lg text-xs font-mono font-bold border transition cursor-pointer ${
                    settlementType === 'PvP'
                      ? 'bg-cyan-900/60 border-cyan-400 text-cyan-200'
                      : 'bg-[#0a0d18] border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  PvP (Payment vs Payment)
                </button>
              </div>

              {/* Leg A */}
              <div className="p-3 bg-[#0a0d18] rounded-xl border border-slate-850 space-y-2">
                <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold block">
                  Leg A (Delivered Asset)
                </span>
                <input
                  type="text"
                  value={legAAsset}
                  onChange={(e) => setLegAAsset(e.target.value)}
                  className="w-full bg-[#13172b] border border-slate-750 rounded-lg px-3 py-1.5 text-xs text-white font-mono focus:border-cyan-400 outline-none"
                  placeholder="Asset identifier"
                />
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400 font-mono">Units:</span>
                  <input
                    type="number"
                    value={legAAmount}
                    onChange={(e) => setLegAAmount(parseFloat(e.target.value) || 0)}
                    className="flex-1 bg-[#13172b] border border-slate-750 rounded-lg px-3 py-1.5 text-xs text-emerald-300 font-mono focus:border-cyan-400 outline-none"
                  />
                </div>
              </div>

              {/* Leg B */}
              <div className="p-3 bg-[#0a0d18] rounded-xl border border-slate-850 space-y-2">
                <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold block">
                  Leg B (Counterparty Consideration)
                </span>
                <input
                  type="text"
                  value={legBAsset}
                  onChange={(e) => setLegBAsset(e.target.value)}
                  className="w-full bg-[#13172b] border border-slate-750 rounded-lg px-3 py-1.5 text-xs text-white font-mono focus:border-cyan-400 outline-none"
                  placeholder="Consideration asset identifier"
                />
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400 font-mono">Amount ($):</span>
                  <input
                    type="number"
                    value={legBAmount}
                    onChange={(e) => setLegBAmount(parseFloat(e.target.value) || 0)}
                    className="flex-1 bg-[#13172b] border border-slate-750 rounded-lg px-3 py-1.5 text-xs text-cyan-300 font-mono focus:border-cyan-400 outline-none"
                  />
                </div>
              </div>

              {/* Clearing Rail */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase">Settlement Execution Rail</label>
                <select
                  value={selectedRail}
                  onChange={(e) => setSelectedRail(e.target.value)}
                  className="w-full bg-[#0a0d18] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white font-mono focus:border-cyan-400 outline-none"
                >
                  <option value="ATOMIC_DVP_TREASURY_SWAP">Fedwire Securities + FedNow Master RTGS</option>
                  <option value="ATOMIC_PVP_CONTINUOUS_FX">CLS Continuous Linked Settlement (EUR/USD)</option>
                  <option value="BASE_L2_CONTROLLABLE_RECORD">Base L2 UCC Article 12 Controllable Record</option>
                  <option value="CHIPS_NET_SETTLEMENT_L2">CHIPS Continuous Real-Time Multilateral Netting</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={isExecutingSettlement}
                className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-mono text-xs font-bold rounded-xl shadow-lg shadow-cyan-950/60 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isExecutingSettlement ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Clearing Microsecond Atomic State...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    <span>Execute Atomic {settlementType} Clearing (&lt;500µs)</span>
                  </>
                )}
              </button>

              {settlementSuccessNotice && (
                <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 text-xs font-mono flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{settlementSuccessNotice}</span>
                </div>
              )}
            </form>
          </div>

          {/* Real-Time Settlement Journal */}
          <div className="lg:col-span-7 p-6 rounded-2xl bg-[#0f1222] border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-emerald-400" />
                <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wide">
                  Live Deterministic Settlement Feed
                </h3>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">
                Microsecond Latency Recorded
              </span>
            </div>

            <div className="space-y-3">
              {telemetry.recentSettlements.map((item) => (
                <div
                  key={item.orderId}
                  className="p-4 rounded-xl bg-[#0a0d18] border border-slate-800 hover:border-slate-700 transition space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-cyan-950 text-cyan-300 border border-cyan-500/40 rounded">
                        {item.settlementType}
                      </span>
                      <span className="text-xs font-mono font-bold text-white">
                        {item.orderId}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                        {item.executionLatencyUs} µs
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        FINALIZED
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs font-mono pt-1 border-t border-slate-850">
                    <div>
                      <span className="text-[10px] text-slate-500 block">Leg A (Asset)</span>
                      <span className="text-slate-200">{item.legAAsset}</span>
                      <span className="text-emerald-400 block font-bold">
                        {item.legAAmount.toLocaleString()} Units
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Leg B (Settled)</span>
                      <span className="text-slate-200">{item.legBAsset}</span>
                      <span className="text-cyan-300 block font-bold">
                        ${item.legBAmount.toLocaleString()} USD
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-850 flex flex-wrap items-center justify-between text-[10px] font-mono text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <Lock className="w-3 h-3 text-purple-400" />
                      <span>Sig: {item.postQuantumSignature}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3 h-3 text-teal-400" />
                      <span>zk-Proof: {item.zkProofComplianceHash.slice(0, 18)}...</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: POST-QUANTUM LATTICE & HSM ENCLAVE CLUSTER */}
      {activeSubTab === 'post_quantum_hsm' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {telemetry.hsmPartitions.map((hsm) => (
              <div
                key={hsm.partitionId}
                className="p-6 rounded-2xl bg-[#0f1222] border border-slate-800 space-y-4 relative overflow-hidden"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Key className="w-5 h-5 text-purple-400" />
                    <h3 className="text-sm font-bold text-white font-mono">
                      {hsm.partitionId}
                    </h3>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-purple-950 text-purple-300 border border-purple-500/40">
                    {hsm.fipsCertification.split(' ')[0]} L4
                  </span>
                </div>

                <div className="space-y-2 text-xs font-mono">
                  <div className="p-3 bg-[#0a0d18] rounded-xl border border-slate-850">
                    <span className="text-[10px] text-slate-500 block uppercase">Hardware Appliance</span>
                    <span className="text-slate-200 font-bold">{hsm.hardwareModel}</span>
                  </div>

                  <div className="p-3 bg-[#0a0d18] rounded-xl border border-slate-850">
                    <span className="text-[10px] text-slate-500 block uppercase">Security Domain & Quorum</span>
                    <span className="text-cyan-300 font-bold">{hsm.securityDomain}</span>
                    <span className="text-[11px] text-slate-400 block mt-0.5">{hsm.mpcQuorumThreshold}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2.5 bg-[#0a0d18] rounded-xl border border-slate-850">
                      <span className="text-[9px] text-slate-500 block uppercase">Dilithium ML-DSA Keys</span>
                      <span className="text-emerald-400 font-bold">{hsm.activeDilithiumKeys} Active Pairs</span>
                    </div>
                    <div className="p-2.5 bg-[#0a0d18] rounded-xl border border-slate-850">
                      <span className="text-[9px] text-slate-500 block uppercase">Health Status</span>
                      <span className="text-emerald-400 font-bold">{hsm.lastHealthCheck}</span>
                    </div>
                  </div>

                  <div className="p-3 bg-[#0a0d18] rounded-xl border border-slate-850 space-y-1">
                    <span className="text-[10px] text-slate-500 block uppercase">Quantum Entropy Source</span>
                    <span className="text-amber-300">{hsm.quantumRngEntropySource}</span>
                    <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Tamper Protection: {hsm.tamperResponseSensors}</span>
                    </div>
                  </div>

                  <div className="p-2.5 bg-[#0a0d18] rounded-xl border border-slate-850">
                    <span className="text-[9px] text-slate-500 block uppercase">PCR Enclave Measurement (SHA-384)</span>
                    <span className="text-[10px] text-slate-300 break-all">{hsm.attestationMeasurementSha384}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="p-5 rounded-2xl bg-[#0f1222] border border-cyan-500/20 space-y-3">
            <h4 className="text-xs font-mono font-bold text-cyan-300 uppercase flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              Post-Quantum Cryptographic Specification (NIST FIPS 203 / FIPS 204 Standard)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono text-slate-300">
              <div className="p-3 bg-[#0a0d18] rounded-xl border border-slate-800">
                <span className="text-cyan-400 font-bold block">FIPS 203 (ML-KEM-1024)</span>
                <p className="text-[11px] text-slate-400 mt-1">
                  Module-Lattice Key Encapsulation Mechanism providing Category 5 quantum security against Shor’s & Grover’s quantum polynomial-time attacks.
                </p>
              </div>
              <div className="p-3 bg-[#0a0d18] rounded-xl border border-slate-800">
                <span className="text-emerald-400 font-bold block">FIPS 204 (ML-DSA-87)</span>
                <p className="text-[11px] text-slate-400 mt-1">
                  Module-Lattice Digital Signature Algorithm for RTGS pacs.008/pacs.009 wholesale interbank wire attestation with zero reliance on RSA or Secp256k1 curves.
                </p>
              </div>
              <div className="p-3 bg-[#0a0d18] rounded-xl border border-slate-800">
                <span className="text-purple-400 font-bold block">FIPS 205 (SLH-DSA)</span>
                <p className="text-[11px] text-slate-400 mt-1">
                  Stateless Hash-Based Digital Signature Algorithm utilized for long-term cold custody and autonomous bank charter notarization.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: FPGA KERNEL-BYPASS MATCHING ENGINE */}
      {activeSubTab === 'fpga_matching' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Order Book Depth */}
          <div className="lg:col-span-8 p-6 rounded-2xl bg-[#0f1222] border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wide">
                  Solarflare EF_VI FPGA Sub-Microsecond Order Book
                </h3>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-400/40">
                Kernel Bypass Direct DMA
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Bids */}
              <div className="space-y-2">
                <span className="text-xs font-mono font-bold text-emerald-400 flex items-center justify-between">
                  <span>BIDS (LIQUIDITY BUYERS)</span>
                  <span className="text-[10px] text-slate-500">Latency &lt;900ns</span>
                </span>
                <div className="space-y-2">
                  {telemetry.orderBookBids.map((bid) => (
                    <div
                      key={bid.orderId}
                      className="p-3 rounded-xl bg-[#0a0d18] border border-emerald-900/40 space-y-1 font-mono text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-white font-bold">{bid.symbol}</span>
                        <span className="text-emerald-400 font-bold">${bid.price}</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>${(bid.volumeUsd / 1e6).toFixed(1)}M USD</span>
                        <span className="text-cyan-400">{bid.latencyNs} ns</span>
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">
                        {bid.counterparty}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Asks */}
              <div className="space-y-2">
                <span className="text-xs font-mono font-bold text-rose-400 flex items-center justify-between">
                  <span>ASKS (LIQUIDITY PROVIDERS)</span>
                  <span className="text-[10px] text-slate-500">Latency &lt;900ns</span>
                </span>
                <div className="space-y-2">
                  {telemetry.orderBookAsks.map((ask) => (
                    <div
                      key={ask.orderId}
                      className="p-3 rounded-xl bg-[#0a0d18] border border-rose-900/40 space-y-1 font-mono text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-white font-bold">{ask.symbol}</span>
                        <span className="text-rose-400 font-bold">${ask.price}</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>${(ask.volumeUsd / 1e6).toFixed(1)}M USD</span>
                        <span className="text-cyan-400">{ask.latencyNs} ns</span>
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">
                        {ask.counterparty}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Trigger Match Control */}
          <div className="lg:col-span-4 p-6 rounded-2xl bg-[#0f1222] border border-slate-800 space-y-5">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" />
              <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wide">
                Hardware Matching Injector
              </h3>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed font-mono">
              Directly routes institutional orders through the AMD Xilinx UltraScale+ FPGA hardware matching engine over Solarflare OpenOnload network stacks.
            </p>

            <div className="space-y-3 font-mono text-xs">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase">Liquidity Pair</label>
                <select
                  value={orderSymbol}
                  onChange={(e) => setOrderSymbol(e.target.value)}
                  className="w-full bg-[#0a0d18] border border-slate-800 rounded-lg px-3 py-2 text-white outline-none focus:border-cyan-400"
                >
                  <option value="USD_ON_RRP_FED">USD_ON_RRP_FED (Fed Reverse Repo 5.25%)</option>
                  <option value="BASE_L2_LIQUIDITY_POOL">BASE_L2_LIQUIDITY_POOL (UCC Article 12)</option>
                  <option value="EUR_USD_PVP_SWAP">EUR_USD_PVP_SWAP (CLS Real-Time FX)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase">Volume ($ USD)</label>
                <input
                  type="number"
                  value={orderVolume}
                  onChange={(e) => setOrderVolume(parseFloat(e.target.value) || 0)}
                  className="w-full bg-[#0a0d18] border border-slate-800 rounded-lg px-3 py-2 text-emerald-300 outline-none focus:border-cyan-400"
                />
              </div>

              <button
                type="button"
                onClick={handleTriggerFpgaMatch}
                disabled={isMatchingFpga}
                className="w-full py-3 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-mono font-bold rounded-xl shadow-lg transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isMatchingFpga ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Matching via FPGA DMA...</span>
                  </>
                ) : (
                  <>
                    <Cpu className="w-4 h-4" />
                    <span>Trigger FPGA Match (&lt;850ns)</span>
                  </>
                )}
              </button>
            </div>

            <div className="p-3.5 bg-[#0a0d18] rounded-xl border border-slate-800 space-y-1.5 text-xs font-mono">
              <span className="text-[10px] text-cyan-400 font-bold uppercase block">Technical Specs</span>
              <div className="flex justify-between text-slate-400">
                <span>Architecture:</span>
                <span className="text-white">AMD Xilinx Vivado HLS</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Network Protocol:</span>
                <span className="text-white">FIX 5.0 SP2 Binary / ITCH</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Kernel Jitter:</span>
                <span className="text-emerald-400">&lt; 15 nanoseconds</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ZERO-KNOWLEDGE COMPLIANCE CIRCUITS */}
      {activeSubTab === 'zk_compliance' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 p-6 rounded-2xl bg-[#0f1222] border border-slate-800 space-y-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-teal-400" />
              <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wide">
                zk-Compliance Prover &amp; Verifier
              </h3>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed font-mono">
              Cryptographically proves OFAC sanctions non-membership, Basel III/IV Tier-1 solvency capital ratios, and FinCEN SAR threshold limits using zk-SNARK circuits without revealing proprietary balance sheets or counterparty identities.
            </p>

            <div className="space-y-3 font-mono text-xs">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase">Verification Circuit</label>
                <select
                  value={zkCircuitType}
                  onChange={(e) => setZkCircuitType(e.target.value as any)}
                  className="w-full bg-[#0a0d18] border border-slate-800 rounded-lg px-3 py-2 text-white outline-none focus:border-teal-400"
                >
                  <option value="BASEL_III_CAPITAL_ADEQUACY">Basel III / IV Capital Adequacy (CET1 &gt; 12.5%)</option>
                  <option value="OFAC_SANCTION_EXCLUSION">OFAC Sanction Exclusion (Merkle Tree Membership Proof)</option>
                  <option value="SOLVENCY_RESERVE_PROOF">Proof of Solvency (Assets &gt; Liabilities Cryptographic Sum)</option>
                  <option value="FINCEN_THRESHOLD_VERIFIER">FinCEN Automated CTR / SAR Threshold Circuit</option>
                </select>
              </div>

              <button
                type="button"
                onClick={handleRunZkProof}
                disabled={isProvingZk}
                className="w-full py-3 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-mono font-bold rounded-xl shadow-lg transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isProvingZk ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Generating zk-SNARK Groth16 Proof...</span>
                  </>
                ) : (
                  <>
                    <Fingerprint className="w-4 h-4" />
                    <span>Generate &amp; Verify zk-Proof</span>
                  </>
                )}
              </button>
            </div>

            <div className="p-4 bg-[#0a0d18] rounded-xl border border-teal-900/30 space-y-2 text-xs font-mono">
              <div className="text-teal-300 font-bold uppercase text-[10px]">Zero-Knowledge Privacy Guarantee</div>
              <p className="text-[11px] text-slate-400">
                The verifier learns only a single boolean bit: TRUE (institution conforms to statutory threshold) or FALSE. No account numbers, balances, or transaction memos are disclosed.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 p-6 rounded-2xl bg-[#0f1222] border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-teal-400" />
                <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wide">
                  Verified Cryptographic Proof Registry
                </h3>
              </div>
              <span className="text-[10px] font-mono text-emerald-400">
                All Proofs Verified
              </span>
            </div>

            <div className="space-y-3">
              {telemetry.zkProofs.map((proof) => (
                <div
                  key={proof.proofId}
                  className="p-4 rounded-xl bg-[#0a0d18] border border-slate-800 hover:border-teal-500/40 transition space-y-2.5 font-mono text-xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-teal-950 text-teal-300 border border-teal-500/40 rounded">
                        {proof.circuitType}
                      </span>
                      <span className="text-white font-bold">{proof.proofId}</span>
                    </div>
                    <span className="text-[10px] text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-500/30">
                      {proof.provingTimeMs} ms Proving Time
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300 pt-1 border-t border-slate-850">
                    <div>
                      <span className="text-[10px] text-slate-500 block">Solvency / Capital Verified:</span>
                      <span className="text-emerald-400 font-bold">{proof.publicInputs.minimumSolvencyRatio}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Sanctions Exclusion Root:</span>
                      <span className="text-slate-400 truncate block">{proof.publicInputs.sanctionedListRootMerkle}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-850 flex items-center justify-between text-[10px] text-slate-400">
                    <span>Key: {proof.verificationKeyHash}</span>
                    <span className="text-teal-300 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" />
                      {proof.verifierStatus}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: ISO 20022 HIGH-THROUGHPUT RAILS */}
      {activeSubTab === 'iso_streaming' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {telemetry.activeRails.map((rail) => (
            <div
              key={rail.railId}
              className="p-6 rounded-2xl bg-[#0f1222] border border-slate-800 space-y-4 font-mono"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-cyan-400" />
                  <h3 className="text-sm font-bold text-white">{rail.name}</h3>
                </div>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-cyan-950 text-cyan-300 border border-cyan-400/40 rounded">
                  {rail.throughputTps.toLocaleString()} TPS
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="p-3 bg-[#0a0d18] rounded-xl border border-slate-850">
                  <span className="text-[10px] text-slate-500 uppercase block">Operator &amp; Standard</span>
                  <span className="text-slate-200 font-bold">{rail.operator}</span>
                  <span className="text-[11px] text-slate-400 block mt-0.5">{rail.protocolStandard}</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 bg-[#0a0d18] rounded-xl border border-slate-850">
                    <span className="text-[9px] text-slate-500 uppercase block">Deterministic Latency</span>
                    <span className="text-emerald-400 font-bold">{rail.deterministicLatencyUs} µs</span>
                  </div>
                  <div className="p-2.5 bg-[#0a0d18] rounded-xl border border-slate-850">
                    <span className="text-[9px] text-slate-500 uppercase block">Daily Volume</span>
                    <span className="text-cyan-300 font-bold">${(rail.dailyVolumeUsd / 1e9).toFixed(2)}B USD</span>
                  </div>
                </div>

                <div className="p-3 bg-[#0a0d18] rounded-xl border border-slate-850">
                  <span className="text-[10px] text-slate-500 uppercase block">Post-Quantum Cipher</span>
                  <span className="text-purple-300 font-bold">{rail.quantumEncryption}</span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[10px] text-slate-500 mr-1">MX Payloads:</span>
                  {rail.isoMessageTypes.map((msg) => (
                    <span
                      key={msg}
                      className="px-2 py-0.5 rounded bg-[#151930] border border-slate-700 text-slate-300 text-[10px]"
                    >
                      {msg}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 6: ALGORITHMIC LIQUIDITY ROUTING (ALR) */}
      {activeSubTab === 'liquidity_corridors' && (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-[#0f1222] border border-slate-800 space-y-4 font-mono">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wide">
                  Autonomous Liquidity Routing &amp; Spread Optimization Corridors
                </h3>
              </div>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/40 rounded">
                Dynamic Arbitrage Engine Active
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Continuously balances institutional liquidity between Federal Reserve Central Bank accounts, Base L2 tokenized cash equivalents, and European TARGET2 corridors to harvest microsecond yield spreads and minimize slippage.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {telemetry.liquidityCorridors.map((corr) => (
                <div
                  key={corr.corridorId}
                  className="p-4 rounded-xl bg-[#0a0d18] border border-slate-800 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{corr.corridorId}</span>
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/40 rounded">
                      {corr.status}
                    </span>
                  </div>

                  <div className="text-xs text-cyan-300 font-bold">{corr.pair}</div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300">
                    <div className="p-2 bg-[#12162a] rounded-lg">
                      <span className="text-[10px] text-slate-500 block">Spread:</span>
                      <span className="text-emerald-400 font-bold">{corr.currentSpreadBps} bps</span>
                    </div>
                    <div className="p-2 bg-[#12162a] rounded-lg">
                      <span className="text-[10px] text-slate-500 block">Rebalance Trigger:</span>
                      <span className="text-white">${(corr.automatedRebalanceTriggerUsd / 1e6).toFixed(0)}M USD</span>
                    </div>
                  </div>

                  <div className="p-2.5 bg-[#12162a] rounded-lg flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Daily Optimizations:</span>
                    <span className="text-emerald-400 font-bold">+${corr.dailyArbitrageOptimizationUsd.toLocaleString()} USD</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
