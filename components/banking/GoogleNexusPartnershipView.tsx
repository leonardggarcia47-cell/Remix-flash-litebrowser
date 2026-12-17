import React, { useState, useEffect } from 'react';
import {
  GoogleNexusPartnershipState,
  JointLiquidityPool,
  CrossSystemSettlement,
  NexusSynapseActivity,
} from '../../types/nexusGoogleFinancial';
import { nexusGoogleFinancialService } from '../../services/nexusGoogleFinancialService';

interface GoogleNexusPartnershipViewProps {
  onShowToast: (msg: string, type: 'success' | 'error' | 'info') => void;
  onRefreshParent?: () => void;
}

export const GoogleNexusPartnershipView: React.FC<GoogleNexusPartnershipViewProps> = ({
  onShowToast,
  onRefreshParent,
}) => {
  const [partnershipState, setPartnershipState] = useState<GoogleNexusPartnershipState>(
    nexusGoogleFinancialService.getState()
  );
  const [activeSubTab, setActiveSubTab] = useState<
    'topology' | 'neural_agents' | 'liquidity_pools' | 'settlement_bridge' | 'governance'
  >('topology');

  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizationResult, setOptimizationResult] = useState<any | null>(null);

  // Settlement Form State
  const [settleSource, setSettleSource] = useState<CrossSystemSettlement['sourceSystem']>('Google_Cloud_Spanner');
  const [settleDest, setSettleDest] = useState<CrossSystemSettlement['destinationSystem']>('Nexus_Brain_Matrix');
  const [settleAmount, setSettleAmount] = useState<string>('5000000');
  const [settleCurrency, setSettleCurrency] = useState<string>('USD');
  const [settleMemo, setSettleMemo] = useState<string>('Joint Liquidity Rail Inter-system Sync');
  const [isExecutingSettlement, setIsExecutingSettlement] = useState<boolean>(false);

  // Deposit Form State for Liquidity Pool
  const [selectedPoolForDeposit, setSelectedPoolForDeposit] = useState<JointLiquidityPool | null>(null);
  const [depositAmount, setDepositAmount] = useState<string>('1000000');
  const [depositSource, setDepositSource] = useState<'google_treasury' | 'nexus_brain'>('google_treasury');

  // Stress Test State
  const [isStressTesting, setIsStressTesting] = useState(false);
  const [stressResult, setStressResult] = useState<any | null>(null);

  // Certificate Modal
  const [showCertModal, setShowCertModal] = useState(false);
  const [certMarkdown, setCertMarkdown] = useState('');

  useEffect(() => {
    const unsub = nexusGoogleFinancialService.subscribe((state) => {
      setPartnershipState(state);
    });
    return () => {
      unsub();
    };
  }, []);

  const handleRunOptimization = async () => {
    setIsOptimizing(true);
    try {
      const res = await nexusGoogleFinancialService.runAutonomousOptimizationCycle();
      setOptimizationResult(res);
      onShowToast(
        `Nexus Brain Optimization Complete! Harvested +$${res.yieldHarvestedUsd.toLocaleString()} & Reallocated $${(res.rebalancedUsd / 1000000).toFixed(1)}M`,
        'success'
      );
      if (onRefreshParent) onRefreshParent();
    } catch (e: any) {
      onShowToast(e.message || 'Optimization failed', 'error');
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleExecuteSettlement = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(settleAmount);
    if (isNaN(amt) || amt <= 0) {
      onShowToast('Please enter a valid settlement amount', 'error');
      return;
    }

    setIsExecutingSettlement(true);
    try {
      const res = await nexusGoogleFinancialService.executeBilateralSettlement({
        sourceSystem: settleSource,
        destinationSystem: settleDest,
        amountUsd: amt,
        currency: settleCurrency,
        memo: settleMemo,
      });

      if (res.success) {
        onShowToast(res.message, 'success');
        setSettleAmount('5000000');
        if (onRefreshParent) onRefreshParent();
      } else {
        onShowToast(res.message, 'error');
      }
    } catch (e: any) {
      onShowToast(e.message || 'Settlement failed', 'error');
    } finally {
      setIsExecutingSettlement(false);
    }
  };

  const handleDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPoolForDeposit) return;
    const amt = parseFloat(depositAmount);
    if (isNaN(amt) || amt <= 0) {
      onShowToast('Please enter a valid deposit amount', 'error');
      return;
    }

    const res = await nexusGoogleFinancialService.depositToJointPool(
      selectedPoolForDeposit.id,
      amt,
      depositSource
    );
    if (res.success) {
      onShowToast(res.message, 'success');
      setSelectedPoolForDeposit(null);
      setDepositAmount('1000000');
      if (onRefreshParent) onRefreshParent();
    } else {
      onShowToast(res.message, 'error');
    }
  };

  const handleHarvestYield = async (poolId: string) => {
    const res = await nexusGoogleFinancialService.harvestPoolYield(poolId);
    if (res.success) {
      onShowToast(res.message, 'success');
      if (onRefreshParent) onRefreshParent();
    } else {
      onShowToast(res.message, 'info');
    }
  };

  const handleRunStressTest = (scenario: 'flash_crash' | 'quantum_decryption_threat' | 'fx_liquidity_freeze') => {
    setIsStressTesting(true);
    setTimeout(() => {
      const res = nexusGoogleFinancialService.runQuantumStressTest(scenario);
      setStressResult(res);
      setIsStressTesting(false);
      onShowToast(`Stress Test "${res.scenarioName}" completed with ${res.resilienceScore}% resilience!`, 'success');
    }, 800);
  };

  const handleViewCertificate = () => {
    const md = nexusGoogleFinancialService.generatePartnershipCertificateMarkdown();
    setCertMarkdown(md);
    setShowCertModal(true);
  };

  const handleDownloadCertificate = () => {
    const md = nexusGoogleFinancialService.generatePartnershipCertificateMarkdown();
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `google_nexus_partnership_certificate_${new Date().toISOString().split('T')[0]}.md`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast('Downloaded Official Strategic Alliance Certificate (.md)', 'success');
  };

  const s = partnershipState;

  return (
    <div className="space-y-6 animate-fade-in text-zinc-100">
      {/* Alliance Banner & Executive Summary */}
      <div className="relative overflow-hidden p-6 rounded-3xl bg-gradient-to-br from-[#0c1427] via-[#10172e] to-[#1c122c] border border-cyan-500/30 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-cyan-500/10 via-purple-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-400 p-0.5 shadow-lg shadow-cyan-900/40 flex items-center justify-center">
              <div className="w-full h-full bg-[#0c1020] rounded-2xl flex items-center justify-center">
                <span className="material-symbols-outlined text-[32px] text-cyan-400">hub</span>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-extrabold text-white tracking-tight">
                  Google Financial System × The Nexus Brain
                </h2>
                <span className="px-2.5 py-0.5 text-xs font-mono font-bold rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 animate-pulse">
                  Bilateral Institutional Alliance
                </span>
                <span className="px-2.5 py-0.5 text-xs font-mono font-bold rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                  {s.status}
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-1 max-w-2xl leading-relaxed">
                Autonomous Quantum-Resistant Neural Liquidity Matrix connecting Google Cloud Spanner Global Ledgers, Google Treasury Direct, Base Layer-2 Instant Clearing, and The Nexus Brain Cognitive Multi-Agent Core.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={handleRunOptimization}
              disabled={isOptimizing}
              className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-cyan-600 via-indigo-600 to-purple-600 hover:from-cyan-500 hover:via-indigo-500 hover:to-purple-500 text-white text-xs font-bold rounded-xl transition shadow-lg shadow-indigo-900/40 cursor-pointer disabled:opacity-50"
            >
              <span className={`material-symbols-outlined text-[18px] ${isOptimizing ? 'animate-spin' : ''}`}>
                {isOptimizing ? 'sync' : 'psychology'}
              </span>
              {isOptimizing ? 'Neural Synapses Computing...' : 'Run Autonomous AI Optimization'}
            </button>
            <button
              onClick={handleViewCertificate}
              className="flex items-center gap-1.5 px-3.5 py-2.5 bg-[#171b2d] hover:bg-[#232842] border border-[#2e3556] text-cyan-300 text-xs font-semibold rounded-xl transition cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">verified</span>
              Alliance Certificate
            </button>
          </div>
        </div>

        {/* Global Partnership KPI Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 mt-6 pt-6 border-t border-white/10">
          <div className="p-3 bg-black/30 backdrop-blur rounded-xl border border-white/5">
            <div className="text-[11px] text-zinc-400 font-medium">Bilateral Facility</div>
            <div className="text-base font-extrabold text-cyan-300 mt-0.5">
              ${(s.bilateralLiquidityTotalUsd / 1000000000).toFixed(3)}B
            </div>
            <div className="text-[10px] text-zinc-500 mt-0.5">50/50 Joint Institutional Vaults</div>
          </div>

          <div className="p-3 bg-black/30 backdrop-blur rounded-xl border border-white/5">
            <div className="text-[11px] text-zinc-400 font-medium">Google Allocation</div>
            <div className="text-base font-extrabold text-blue-400 mt-0.5">
              ${(s.googleContributionUsd / 1000000000).toFixed(3)}B
            </div>
            <div className="text-[10px] text-blue-400/80 mt-0.5">Cloud Spanner + Treasury</div>
          </div>

          <div className="p-3 bg-black/30 backdrop-blur rounded-xl border border-white/5">
            <div className="text-[11px] text-zinc-400 font-medium">Nexus Brain Reserve</div>
            <div className="text-base font-extrabold text-purple-400 mt-0.5">
              ${(s.nexusBrainContributionUsd / 1000000000).toFixed(3)}B
            </div>
            <div className="text-[10px] text-purple-400/80 mt-0.5">Neural Vaults & Base L2</div>
          </div>

          <div className="p-3 bg-black/30 backdrop-blur rounded-xl border border-white/5">
            <div className="text-[11px] text-zinc-400 font-medium">Consensus Latency</div>
            <div className="text-base font-extrabold text-emerald-400 mt-0.5">
              {s.averageConsensusLatencyMs} ms
            </div>
            <div className="text-[10px] text-emerald-500 mt-0.5">Sub-millisecond Paxos</div>
          </div>

          <div className="p-3 bg-black/30 backdrop-blur rounded-xl border border-white/5">
            <div className="text-[11px] text-zinc-400 font-medium">Uptime SLA</div>
            <div className="text-base font-extrabold text-white mt-0.5">
              {s.uptimeSlaPercent}%
            </div>
            <div className="text-[10px] text-zinc-500 mt-0.5">Multi-region Enterprise Cluster</div>
          </div>

          <div className="p-3 bg-black/30 backdrop-blur rounded-xl border border-white/5">
            <div className="text-[11px] text-zinc-400 font-medium">Quantum Score</div>
            <div className="text-base font-extrabold text-teal-300 mt-0.5">
              {s.quantumResistanceScore}%
            </div>
            <div className="text-[10px] text-teal-400 mt-0.5">NIST ML-KEM Lattice</div>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-[#23263b] pb-2 overflow-x-auto custom-scrollbar">
        {[
          { id: 'topology', label: 'Neural Matrix & Spanner Topology', icon: 'account_tree' },
          { id: 'neural_agents', label: 'The Nexus Brain Multi-Agents', icon: 'psychology' },
          { id: 'liquidity_pools', label: 'Joint Liquidity Pools & Yield', icon: 'water_drop' },
          { id: 'settlement_bridge', label: 'Cross-System Settlement & Quantum Bridge', icon: 'speed' },
          { id: 'governance', label: 'Bilateral Co-Governance & SLA', icon: 'policy' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id as any)}
            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-bold rounded-xl transition whitespace-nowrap cursor-pointer ${
              activeSubTab === tab.id
                ? 'bg-gradient-to-r from-cyan-600/30 to-blue-600/30 text-cyan-300 border border-cyan-500/50 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#161826]'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* SUB-TAB 1: Topology & Spanner Nodes */}
      {activeSubTab === 'topology' && (
        <div className="space-y-6">
          {/* Live Synaptic Activity Feed & Node Status */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Google Spanner Distributed Nodes */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-blue-400">dns</span>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    Google Cloud Spanner Global Financial Ledger Nodes
                  </h3>
                </div>
                <span className="text-xs text-zinc-400 font-mono">
                  {s.googleNodes.length} Nodes Active • Zero Clock-Skew
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {s.googleNodes.map((node) => (
                  <div
                    key={node.id}
                    className="p-4 rounded-2xl bg-[#121420] border border-[#23263b] hover:border-blue-500/40 transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-blue-300">{node.id}</span>
                        <span className="px-2 py-0.5 text-[10px] font-mono font-semibold rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                          {node.status}
                        </span>
                      </div>
                      <div className="text-xs text-zinc-300 font-semibold mt-1">{node.location}</div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-white/5 text-[11px]">
                      <div>
                        <span className="text-zinc-500 block">Latency</span>
                        <span className="font-mono text-emerald-400 font-bold">{node.spannerLatencyMs}ms</span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block">TPU Load</span>
                        <span className="font-mono text-cyan-300 font-bold">{node.tpuClusterLoadPercent}%</span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block">Throughput</span>
                        <span className="font-mono text-purple-400 font-bold">{node.throughputTps / 1000}k TPS</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Live Synaptic Event Stream */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-purple-400">bolt</span>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    Live Synapse Pulses
                  </h3>
                </div>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              </div>

              <div className="p-4 rounded-2xl bg-[#0e1019] border border-[#23263b] h-[340px] overflow-y-auto custom-scrollbar space-y-3">
                {s.recentSynapses.map((syn) => (
                  <div
                    key={syn.id}
                    className="p-2.5 rounded-xl bg-[#151827] border border-[#23263b] text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between text-[10px] text-zinc-400 font-mono">
                      <span className="text-cyan-400 font-semibold">{syn.actionType}</span>
                      <span>{syn.executionTimeUs}µs</span>
                    </div>
                    <div className="text-zinc-200 text-xs font-medium">{syn.payloadSummary}</div>
                    <div className="text-[10px] text-zinc-500 flex items-center justify-between">
                      <span>{syn.sourceNode} → {syn.targetNode}</span>
                      {syn.deltaUsd ? (
                        <span className="text-emerald-400 font-mono font-bold">+${syn.deltaUsd.toLocaleString()}</span>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: The Nexus Brain Multi-Agents */}
      {activeSubTab === 'neural_agents' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 rounded-2xl bg-[#121420] border border-[#23263b]">
            <div>
              <h3 className="text-base font-extrabold text-white">The Nexus Brain Autonomous Cognitive Neural Matrix</h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                5 specialized multi-agent neural intelligences operating in microsecond loops over Google Financial System mutation pipelines.
              </p>
            </div>
            <button
              onClick={handleRunOptimization}
              disabled={isOptimizing}
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold rounded-xl transition shadow cursor-pointer disabled:opacity-50 flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[16px]">psychology</span>
              Trigger Global Rebalance
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {s.nexusAgents.map((agent) => (
              <div
                key={agent.id}
                className="p-5 rounded-2xl bg-[#121420] border border-[#23263b] flex flex-col justify-between space-y-4 hover:border-purple-500/40 transition"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
                        style={{ backgroundColor: `${agent.accentColor}25`, border: `1px solid ${agent.accentColor}60` }}
                      >
                        <span className="material-symbols-outlined text-[22px]" style={{ color: agent.accentColor }}>
                          {agent.avatarIcon}
                        </span>
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">{agent.name}</h4>
                        <span className="text-[11px] text-zinc-400 block">{agent.role}</span>
                      </div>
                    </div>
                    <span
                      className="px-2 py-0.5 text-[10px] font-mono font-bold rounded"
                      style={{
                        backgroundColor: `${agent.accentColor}20`,
                        color: agent.accentColor,
                        border: `1px solid ${agent.accentColor}40`,
                      }}
                    >
                      {agent.status}
                    </span>
                  </div>

                  <p className="text-xs text-zinc-300 mt-3 leading-relaxed">{agent.specialization}</p>

                  <div className="p-3 rounded-xl bg-[#0a0b12] border border-white/5 mt-3 space-y-1.5">
                    <div className="text-[10px] text-zinc-400 font-mono uppercase tracking-wider">Latest Cognitive Output</div>
                    <div className="text-xs text-zinc-200 italic font-mono leading-relaxed">
                      "{agent.recentReasoning}"
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/5 text-[11px]">
                  <div>
                    <span className="text-zinc-500 block">Confidence</span>
                    <span className="font-mono text-emerald-400 font-bold">{agent.confidenceScore}%</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block">24h Ops</span>
                    <span className="font-mono text-cyan-300 font-bold">{(agent.operations24h / 1000).toFixed(1)}k</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block">Accuracy</span>
                    <span className="font-mono text-purple-400 font-bold">{agent.accuracyRate}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: Joint Liquidity Pools & Vaults */}
      {activeSubTab === 'liquidity_pools' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 rounded-2xl bg-[#121420] border border-[#23263b]">
            <div>
              <h3 className="text-base font-extrabold text-white">Google & Nexus Joint Liquidity Pools</h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Bilateral capital reserves deployed across US Treasury T-Bills, Base L2 high-speed clearing, and institutional FX pools.
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs text-zinc-400 block">Total Joint Reserves</span>
              <span className="text-lg font-black text-cyan-400 font-mono">
                ${(s.bilateralLiquidityTotalUsd / 1000000000).toFixed(3)} Billion USD
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {s.liquidityPools.map((pool) => (
              <div
                key={pool.id}
                className="p-5 rounded-2xl bg-[#121420] border border-[#23263b] flex flex-col justify-between space-y-4 hover:border-cyan-500/40 transition"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-white">{pool.name}</h4>
                      <span className="text-xs text-cyan-400 font-mono font-semibold">{pool.assetPair}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                        {pool.apyPercent}% APY
                      </span>
                      <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-purple-500/10 text-purple-300 border border-purple-500/30">
                        {pool.riskRating}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-zinc-400 mt-2">{pool.underlyingCollateral}</p>

                  <div className="grid grid-cols-2 gap-3 mt-4 p-3 rounded-xl bg-[#0b0d16] border border-white/5 text-xs">
                    <div>
                      <span className="text-zinc-500 block text-[11px]">Total Liquidity</span>
                      <span className="text-white font-bold font-mono text-sm">
                        ${(pool.totalLiquidityUsd / 1000000).toFixed(1)}M
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block text-[11px]">Daily Yield</span>
                      <span className="text-emerald-400 font-bold font-mono text-sm">
                        +${pool.dailyYieldEarnedUsd.toLocaleString()}/day
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block text-[11px]">Google Share</span>
                      <span className="text-blue-300 font-bold font-mono">
                        ${(pool.googleShareUsd / 1000000).toFixed(1)}M ({( (pool.googleShareUsd / pool.totalLiquidityUsd) * 100 ).toFixed(0)}%)
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block text-[11px]">Nexus Brain Share</span>
                      <span className="text-purple-300 font-bold font-mono">
                        ${(pool.nexusBrainShareUsd / 1000000).toFixed(1)}M ({( (pool.nexusBrainShareUsd / pool.totalLiquidityUsd) * 100 ).toFixed(0)}%)
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-white/5">
                  <button
                    onClick={() => {
                      setSelectedPoolForDeposit(pool);
                      setDepositAmount('5000000');
                    }}
                    className="flex-1 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold rounded-xl transition cursor-pointer"
                  >
                    Deposit Capital
                  </button>
                  <button
                    onClick={() => handleHarvestYield(pool.id)}
                    className="flex-1 py-2 bg-[#1b1f33] hover:bg-[#252b47] border border-[#2f375a] text-emerald-400 text-xs font-bold rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[16px]">redeem</span>
                    Harvest (${(pool.unclaimedYieldUsd / 1000).toFixed(1)}k)
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 4: Cross-System Settlement & Quantum Bridge */}
      {activeSubTab === 'settlement_bridge' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 1 Col: Initiate Settlement */}
            <div className="p-5 rounded-2xl bg-[#121420] border border-[#23263b] space-y-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-cyan-400">sync_alt</span>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Execute Bilateral Settlement</h3>
              </div>
              <p className="text-xs text-zinc-400">
                Instant clearing across Google Cloud Spanner Paxos ledger and The Nexus Brain neural consensus.
              </p>

              <form onSubmit={handleExecuteSettlement} className="space-y-3">
                <div>
                  <label className="text-[11px] text-zinc-400 block mb-1">Source System Rail</label>
                  <select
                    value={settleSource}
                    onChange={(e) => setSettleSource(e.target.value as any)}
                    className="w-full bg-[#0a0b12] border border-[#2e334d] text-xs text-white rounded-xl p-2.5 outline-none focus:border-cyan-500"
                  >
                    <option value="Google_Cloud_Spanner">Google Cloud Spanner (Global Ledger)</option>
                    <option value="Google_Treasury_Direct">Google Treasury Direct Vault</option>
                    <option value="Nexus_Brain_Matrix">The Nexus Brain Autonomous Matrix</option>
                    <option value="Base_L2_Vault">Base Layer-2 Settlement Bridge</option>
                    <option value="Fedwire_Reserve">Fedwire Federal Reserve Window</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] text-zinc-400 block mb-1">Destination System Rail</label>
                  <select
                    value={settleDest}
                    onChange={(e) => setSettleDest(e.target.value as any)}
                    className="w-full bg-[#0a0b12] border border-[#2e334d] text-xs text-white rounded-xl p-2.5 outline-none focus:border-cyan-500"
                  >
                    <option value="Nexus_Brain_Matrix">The Nexus Brain Autonomous Matrix</option>
                    <option value="Google_Cloud_Spanner">Google Cloud Spanner (Global Ledger)</option>
                    <option value="Google_Treasury_Direct">Google Treasury Direct Vault</option>
                    <option value="Base_L2_Vault">Base Layer-2 Settlement Bridge</option>
                    <option value="Fedwire_Reserve">Fedwire Federal Reserve Window</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] text-zinc-400 block mb-1">Settlement Amount (USD)</label>
                  <input
                    type="number"
                    value={settleAmount}
                    onChange={(e) => setSettleAmount(e.target.value)}
                    placeholder="e.g. 5000000"
                    className="w-full bg-[#0a0b12] border border-[#2e334d] text-xs text-white rounded-xl p-2.5 outline-none focus:border-cyan-500 font-mono"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-zinc-400 block mb-1">Protocol Memo / Purpose</label>
                  <input
                    type="text"
                    value={settleMemo}
                    onChange={(e) => setSettleMemo(e.target.value)}
                    className="w-full bg-[#0a0b12] border border-[#2e334d] text-xs text-white rounded-xl p-2.5 outline-none focus:border-cyan-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isExecutingSettlement}
                  className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold rounded-xl transition shadow-lg cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-[18px]">bolt</span>
                  {isExecutingSettlement ? 'Executing Quantum Settlement...' : 'Dispatch Instant Settlement'}
                </button>
              </form>
            </div>

            {/* Right 2 Cols: Settlement Ledger History */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-emerald-400">history_edu</span>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    Recent Cross-System Settlement Stream
                  </h3>
                </div>
                <span className="text-xs text-zinc-400 font-mono">{s.settlements.length} Finalized Logs</span>
              </div>

              <div className="p-4 rounded-2xl bg-[#0e1019] border border-[#23263b] h-[420px] overflow-y-auto custom-scrollbar space-y-3">
                {s.settlements.map((tx) => (
                  <div
                    key={tx.id}
                    className="p-3.5 rounded-xl bg-[#141726] border border-[#242842] hover:border-cyan-500/40 transition space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-cyan-300">{tx.id}</span>
                        <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                          {tx.status} ({tx.settlementSpeedMs}ms)
                        </span>
                      </div>
                      <span className="text-sm font-bold text-white font-mono">
                        ${tx.amountUsd.toLocaleString()} {tx.currency}
                      </span>
                    </div>

                    <div className="text-xs text-zinc-300 font-medium">
                      {tx.sourceSystem.replace(/_/g, ' ')} → {tx.destinationSystem.replace(/_/g, ' ')}
                    </div>
                    <div className="text-[11px] text-zinc-400">{tx.notes}</div>

                    <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[10px] text-zinc-500 font-mono">
                      <span>Auth: {tx.agentAuthorizer}</span>
                      <span className="truncate max-w-[200px]" title={tx.txHash}>
                        Hash: {tx.txHash.substring(0, 16)}...
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 5: Bilateral Co-Governance & SLA */}
      {activeSubTab === 'governance' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Governance Rules */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-purple-400">gavel</span>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    Partnership Bilateral Governance Rules
                  </h3>
                </div>
                <span className="text-xs text-zinc-400 font-mono">50/50 Equal Consensus</span>
              </div>

              <div className="space-y-3">
                {s.governanceRules.map((rule) => (
                  <div
                    key={rule.id}
                    className="p-4 rounded-2xl bg-[#121420] border border-[#23263b] space-y-2"
                  >
                    <div className="flex items-start justify-between">
                      <h4 className="text-sm font-bold text-white">{rule.parameterName}</h4>
                      <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                        {rule.status}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400">{rule.description}</p>
                    <div className="flex items-center justify-between pt-2 border-t border-white/5 text-xs">
                      <div>
                        <span className="text-zinc-500 block text-[10px]">Current Enforced Value</span>
                        <span className="text-cyan-300 font-mono font-bold">{rule.currentValue}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-zinc-500 block text-[10px]">Vote Split</span>
                        <span className="text-zinc-300 font-mono">
                          Google: {rule.googleVoteWeight}% | Nexus: {rule.nexusBrainVoteWeight}%
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right 1 Col: Quantum & Macro Stress Testing Runner */}
            <div className="p-5 rounded-2xl bg-[#121420] border border-[#23263b] space-y-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-red-400">crisis_alert</span>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Quantum & Macro Stress Test
                </h3>
              </div>
              <p className="text-xs text-zinc-400">
                Run simulated macro-financial flash crashes, quantum decryption vectors, and cross-border liquidity freezes.
              </p>

              <div className="space-y-2">
                <button
                  onClick={() => handleRunStressTest('flash_crash')}
                  disabled={isStressTesting}
                  className="w-full text-left p-3 rounded-xl bg-[#171a2a] hover:bg-[#20253b] border border-[#292f4c] text-xs font-semibold text-zinc-200 transition cursor-pointer flex items-center justify-between"
                >
                  <span>1. Global Flash Crash (-38% in 120s)</span>
                  <span className="material-symbols-outlined text-[16px] text-amber-400">play_arrow</span>
                </button>

                <button
                  onClick={() => handleRunStressTest('quantum_decryption_threat')}
                  disabled={isStressTesting}
                  className="w-full text-left p-3 rounded-xl bg-[#171a2a] hover:bg-[#20253b] border border-[#292f4c] text-xs font-semibold text-zinc-200 transition cursor-pointer flex items-center justify-between"
                >
                  <span>2. Quantum Shor's Decryption Threat</span>
                  <span className="material-symbols-outlined text-[16px] text-cyan-400">play_arrow</span>
                </button>

                <button
                  onClick={() => handleRunStressTest('fx_liquidity_freeze')}
                  disabled={isStressTesting}
                  className="w-full text-left p-3 rounded-xl bg-[#171a2a] hover:bg-[#20253b] border border-[#292f4c] text-xs font-semibold text-zinc-200 transition cursor-pointer flex items-center justify-between"
                >
                  <span>3. Global FX Pipeline Freeze</span>
                  <span className="material-symbols-outlined text-[16px] text-purple-400">play_arrow</span>
                </button>
              </div>

              {stressResult && (
                <div className="p-4 rounded-xl bg-[#090b14] border border-emerald-500/30 space-y-2 text-xs animate-slide-down">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">{stressResult.scenarioName}</span>
                    <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-emerald-500/20 text-emerald-400">
                      {stressResult.status}
                    </span>
                  </div>
                  <div className="text-zinc-300">
                    Resilience Score: <strong className="text-emerald-400">{stressResult.resilienceScore}%</strong> • Recovery:{' '}
                    <strong className="text-cyan-400">{stressResult.recoveryTimeMs}ms</strong>
                  </div>
                  <ul className="text-[11px] text-zinc-400 list-disc pl-4 space-y-1">
                    {stressResult.actionsTaken.map((act: string, idx: number) => (
                      <li key={idx}>{act}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Deposit Modal */}
      {selectedPoolForDeposit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 rounded-2xl bg-[#121420] border border-cyan-500/40 shadow-2xl text-white space-y-4 animate-scale-up">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Deposit to {selectedPoolForDeposit.name}</h3>
              <button
                onClick={() => setSelectedPoolForDeposit(null)}
                className="text-zinc-400 hover:text-white"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleDepositSubmit} className="space-y-3 text-xs">
              <div>
                <label className="text-zinc-400 block mb-1">Capital Funding Source</label>
                <select
                  value={depositSource}
                  onChange={(e) => setDepositSource(e.target.value as any)}
                  className="w-full bg-[#0a0b12] border border-[#2e334d] text-white rounded-xl p-2.5"
                >
                  <option value="google_treasury">Google Financial System (Treasury Direct)</option>
                  <option value="nexus_brain">The Nexus Brain Autonomous Matrix</option>
                </select>
              </div>

              <div>
                <label className="text-zinc-400 block mb-1">Deposit Amount (USD)</label>
                <input
                  type="number"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="w-full bg-[#0a0b12] border border-[#2e334d] text-white rounded-xl p-2.5 font-mono"
                />
              </div>

              <div className="p-3 rounded-xl bg-[#0b0d16] text-[11px] text-zinc-400 space-y-1">
                <div>Current Pool APY: <strong className="text-emerald-400">{selectedPoolForDeposit.apyPercent}%</strong></div>
                <div>Risk Rating: <strong className="text-purple-400">{selectedPoolForDeposit.riskRating}</strong></div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedPoolForDeposit(null)}
                  className="flex-1 py-2.5 bg-[#1e2238] text-zinc-300 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-bold rounded-xl"
                >
                  Confirm Deposit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Alliance Certificate Modal */}
      {showCertModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="w-full max-w-2xl max-h-[85vh] p-6 rounded-3xl bg-[#0f121e] border border-cyan-500/40 shadow-2xl text-white flex flex-col justify-between space-y-4 animate-scale-up">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-cyan-400 text-[24px]">verified</span>
                <h3 className="text-base font-bold">Official Strategic Alliance Certificate</h3>
              </div>
              <button
                onClick={() => setShowCertModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-4 rounded-xl bg-[#080911] border border-white/5 font-mono text-xs text-zinc-300 overflow-y-auto max-h-[50vh] whitespace-pre-wrap">
              {certMarkdown}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
              <button
                onClick={handleDownloadCertificate}
                className="px-4 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">download</span>
                Download Certificate (.md)
              </button>
              <button
                onClick={() => setShowCertModal(false)}
                className="px-4 py-2.5 bg-[#1f243c] hover:bg-[#2c3355] text-zinc-300 text-xs font-semibold rounded-xl transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
