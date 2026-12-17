import React, { useState, useEffect } from 'react';
import { BankAccount } from '../../types/banking';

export interface ClearingNode {
  id: string;
  name: string;
  code: string;
  network: string;
  status: 'ONLINE' | 'DEGRADED' | 'MAINTENANCE' | 'SYNCING';
  tps: number;
  latencyMs: number;
  queueDepth: number;
  settled24hUsd: number;
  protocol: string;
  uptime: number;
  location: string;
}

export interface SmartContractSettlement {
  id: string;
  txHash: string;
  contractName: string;
  counterparty: string;
  amountUsd: number;
  asset: string;
  status: 'AUTO_EXECUTING' | 'PENDING_CLEARING' | 'MANUAL_HOLD' | 'SETTLED' | 'REJECTED';
  riskScore: number; // 0-100
  automatedDecision: 'APPROVE' | 'FLAG_REVIEW' | 'OPTIMIZE_ROUTING' | 'EXECUTE_SPLIT';
  overrideReason?: string;
  settlementRail: 'BASE_L2' | 'FEDNOW' | 'SWIFT_GPI' | 'DTCC_FAST' | 'ISO20022';
  timestamp: string;
  collateralRatio: number; // e.g. 140%
  gasEstimatedGwei: number;
}

export interface EconomicGrowthMetric {
  metric: string;
  value: string;
  change: string;
  trend: 'UP' | 'DOWN' | 'STABLE';
  description: string;
}

interface AgenticNexusDashboardProps {
  accounts: BankAccount[];
  onRefresh?: () => void;
  onShowToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export const AgenticNexusDashboard: React.FC<AgenticNexusDashboardProps> = ({
  accounts,
  onRefresh,
  onShowToast,
}) => {
  // Global Engine Controls
  const [isAutomatedEngineActive, setIsAutomatedEngineActive] = useState<boolean>(true);
  const [executionSpeed, setExecutionSpeed] = useState<'REALTIME' | 'BATCH_30S' | 'DEFENSIVE_HOLD'>('REALTIME');
  const [minCollateralThreshold, setMinCollateralThreshold] = useState<number>(120);

  // Selected Settlement for Inspector / Override Modal
  const [selectedSettlement, setSelectedSettlement] = useState<SmartContractSettlement | null>(null);
  const [overrideNote, setOverrideNote] = useState<string>('');

  // Search & Filter
  const [filterRail, setFilterRail] = useState<string>('ALL');
  const [searchFilter, setSearchFilter] = useState<string>('');

  // Live Nodes
  const [nodes, setNodes] = useState<ClearingNode[]>([
    {
      id: 'node-fednow-01',
      name: 'FedNow Core Instant Node',
      code: 'FN-US-EAST',
      network: 'Federal Reserve Financial Services',
      status: 'ONLINE',
      tps: 3420,
      latencyMs: 14,
      queueDepth: 18,
      settled24hUsd: 1485000000,
      protocol: 'ISO 20022 / pacs.008',
      uptime: 99.998,
      location: 'Richmond, VA'
    },
    {
      id: 'node-base-02',
      name: 'Base L2 Settlement Sequencer',
      code: 'BASE-ROLLUP-09',
      network: 'Coinbase Base Layer-2',
      status: 'ONLINE',
      tps: 8940,
      latencyMs: 8,
      queueDepth: 42,
      settled24hUsd: 875200000,
      protocol: 'OP Stack / EVM Rollup',
      uptime: 99.995,
      location: 'Global Anycast'
    },
    {
      id: 'node-dtcc-03',
      name: 'DTCC T+0 Digital Asset Custody Relay',
      code: 'DTCC-INST-44',
      network: 'DTCC Institutional Clearing',
      status: 'ONLINE',
      tps: 1850,
      latencyMs: 22,
      queueDepth: 7,
      settled24hUsd: 2150000000,
      protocol: 'FIX 5.0 SP2 / FAST',
      uptime: 99.999,
      location: 'New York, NY'
    },
    {
      id: 'node-swift-04',
      name: 'SWIFT gpi Universal Multi-Currency Router',
      code: 'SWIFT-GPI-EU1',
      network: 'SWIFT Interbank Messaging',
      status: 'ONLINE',
      tps: 1200,
      latencyMs: 45,
      queueDepth: 29,
      settled24hUsd: 3420000000,
      protocol: 'SWIFT MT103 / MX ISO',
      uptime: 99.989,
      location: 'Brussels, Belgium'
    },
    {
      id: 'node-tips-05',
      name: 'Eurosystem TIPS Real-Time Relay',
      code: 'ECB-TIPS-01',
      network: 'European Central Bank (TARGET)',
      status: 'ONLINE',
      tps: 2100,
      latencyMs: 28,
      queueDepth: 12,
      settled24hUsd: 1680000000,
      protocol: 'SEPA Instant / EPC',
      uptime: 99.994,
      location: 'Frankfurt, Germany'
    }
  ]);

  // Live Smart Contract Settlements
  const [settlements, setSettlements] = useState<SmartContractSettlement[]>([
    {
      id: 'SET-9941',
      txHash: '0x8a91c84f18d73b22e1189ac003892fb719a4e32d18471c990234abcc94018f21',
      contractName: 'Autonomous Treasury Tri-Party Repo',
      counterparty: 'Goldman Sachs Asset Management',
      amountUsd: 45000000,
      asset: 'USDC / US-TBILL Tokenized',
      status: 'AUTO_EXECUTING',
      riskScore: 8,
      automatedDecision: 'APPROVE',
      settlementRail: 'BASE_L2',
      timestamp: 'Just now',
      collateralRatio: 145,
      gasEstimatedGwei: 12
    },
    {
      id: 'SET-9942',
      txHash: '0x3310b892a01f78e13d94ca1e98bb4f201089ad87489586ac83b1940175b90218',
      contractName: 'Institutional Commercial Paper DvP',
      counterparty: 'BlackRock Fixed Income Liquidity',
      amountUsd: 125000000,
      asset: 'USD / Commercial Paper Tier 1',
      status: 'PENDING_CLEARING',
      riskScore: 14,
      automatedDecision: 'APPROVE',
      settlementRail: 'FEDNOW',
      timestamp: '1 min ago',
      collateralRatio: 155,
      gasEstimatedGwei: 16
    },
    {
      id: 'SET-9943',
      txHash: '0x712fae498c11099238faec9910384aa128394bc1892019488bcfae1903487192',
      contractName: 'Cross-Border Multi-Asset FX Arbitrage Settlement',
      counterparty: 'BNP Paribas Institutional Markets',
      amountUsd: 18500000,
      asset: 'EUR/USD FX Swap Token',
      status: 'MANUAL_HOLD',
      riskScore: 68,
      automatedDecision: 'FLAG_REVIEW',
      overrideReason: 'Spread anomaly detected: 14 bps above 30-day moving median',
      settlementRail: 'SWIFT_GPI',
      timestamp: '3 mins ago',
      collateralRatio: 118,
      gasEstimatedGwei: 28
    },
    {
      id: 'SET-9944',
      txHash: '0xbc94018274aefb1903487611029384759281aefca901824791847192847a9821',
      contractName: 'Collateralized Patent Rights Escrow Release',
      counterparty: 'Apex Quantum Technologies LLC',
      amountUsd: 3200000,
      asset: 'USD Cashier Escrow Token',
      status: 'AUTO_EXECUTING',
      riskScore: 12,
      automatedDecision: 'APPROVE',
      settlementRail: 'BASE_L2',
      timestamp: '5 mins ago',
      collateralRatio: 180,
      gasEstimatedGwei: 9
    },
    {
      id: 'SET-9945',
      txHash: '0x94817a02b48719c8375928174019385719384758193847192837491827364819',
      contractName: 'Automated Overnight Liquidity Sweep',
      counterparty: 'J.P. Morgan Chase Liquidity Direct',
      amountUsd: 88400000,
      asset: 'USD Cash Sweep Protocol',
      status: 'SETTLED',
      riskScore: 4,
      automatedDecision: 'APPROVE',
      settlementRail: 'FEDNOW',
      timestamp: '12 mins ago',
      collateralRatio: 160,
      gasEstimatedGwei: 14
    }
  ]);

  // Economic Metrics
  const economicMetrics: EconomicGrowthMetric[] = [
    {
      metric: 'Real-Time Clearing Throughput',
      value: '$9.58B / 24h',
      change: '+19.4%',
      trend: 'UP',
      description: 'Aggregate cleared volume across active interbank nodes'
    },
    {
      metric: 'Mean Interbank Settlement Latency',
      value: '18.4 ms',
      change: '-62.5%',
      trend: 'UP',
      description: 'Zero-slippage atomic finality vs legacy T+2 day clearing'
    },
    {
      metric: 'Autonomous Arbitrage & Savings',
      value: '$4.28M saved',
      change: '+34.1%',
      trend: 'UP',
      description: 'Optimized routing gas and execution slippage capture'
    },
    {
      metric: 'System Health & Redundancy Score',
      value: '99.996%',
      change: 'STABLE',
      trend: 'STABLE',
      description: 'Zero consensus forks or failed interbank handshakes'
    }
  ];

  // Simulation: Trigger Liquidity Stress Test / Batch
  const handleSimulateCycle = () => {
    onShowToast('Executing simulated interbank clearing cycle and liquidity rebalance...', 'info');
    
    setTimeout(() => {
      const newSettlement: SmartContractSettlement = {
        id: `SET-${Math.floor(1000 + Math.random() * 9000)}`,
        txHash: `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`,
        contractName: 'Simulated High-Frequency Liquidity Bridge',
        counterparty: 'Citadel Securities Institutional',
        amountUsd: Math.floor(5000000 + Math.random() * 45000000),
        asset: 'USDC / Tokenized Treasury Note',
        status: isAutomatedEngineActive ? 'AUTO_EXECUTING' : 'MANUAL_HOLD',
        riskScore: Math.floor(5 + Math.random() * 30),
        automatedDecision: isAutomatedEngineActive ? 'APPROVE' : 'FLAG_REVIEW',
        settlementRail: 'BASE_L2',
        timestamp: 'Just now',
        collateralRatio: 138,
        gasEstimatedGwei: 11
      };

      setSettlements(prev => [newSettlement, ...prev]);
      onShowToast('New smart contract settlement cleared and processed successfully.', 'success');
    }, 1200);
  };

  // Manual Overrides
  const handleApproveSettlement = (id: string) => {
    setSettlements(prev =>
      prev.map(s => (s.id === id ? { ...s, status: 'SETTLED', overrideReason: overrideNote || 'Approved via manual operator override' } : s))
    );
    setSelectedSettlement(null);
    setOverrideNote('');
    onShowToast(`Settlement ${id} manually approved and broadcast to interbank network.`, 'success');
  };

  const handleRejectSettlement = (id: string) => {
    setSettlements(prev =>
      prev.map(s => (s.id === id ? { ...s, status: 'REJECTED', overrideReason: overrideNote || 'Rejected by authorized risk operator' } : s))
    );
    setSelectedSettlement(null);
    setOverrideNote('');
    onShowToast(`Settlement ${id} rejected and collateral refunded.`, 'info');
  };

  const handleToggleHold = (id: string) => {
    setSettlements(prev =>
      prev.map(s => {
        if (s.id === id) {
          const nextStatus = s.status === 'MANUAL_HOLD' ? 'AUTO_EXECUTING' : 'MANUAL_HOLD';
          return { ...s, status: nextStatus, overrideReason: 'Status toggled by operator' };
        }
        return s;
      })
    );
    onShowToast(`Settlement ${id} state updated.`, 'info');
  };

  const filteredSettlements = settlements.filter(s => {
    const matchRail = filterRail === 'ALL' || s.settlementRail === filterRail;
    const matchSearch =
      s.contractName.toLowerCase().includes(searchFilter.toLowerCase()) ||
      s.counterparty.toLowerCase().includes(searchFilter.toLowerCase()) ||
      s.txHash.toLowerCase().includes(searchFilter.toLowerCase()) ||
      s.id.toLowerCase().includes(searchFilter.toLowerCase());
    return matchRail && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* TOP HERO HEADER */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-[#0c1326] via-[#101b38] to-[#1a122e] border border-cyan-500/40 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-full bg-gradient-to-l from-cyan-500/10 via-purple-500/10 to-transparent pointer-events-none" />
        
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-purple-600 p-0.5 flex items-center justify-center shadow-lg shadow-cyan-900/40">
              <div className="w-full h-full bg-[#090d1c] rounded-[14px] flex items-center justify-center">
                <span className="material-symbols-outlined text-3xl text-cyan-400">hub</span>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-xl font-black text-white tracking-tight">
                  Agentic Nexus Clearing & Economic Telemetry
                </h2>
                <span className="px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                  Autonomous Orchestration Node
                </span>
                <span className="px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                  Multi-Rail Online
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-1 max-w-2xl leading-relaxed">
                Autonomous real-time transaction clearing, smart contract settlement coordination, and interbank liquidity optimization across FedNow, Base L2, and ISO 20022 rails with full manual oversight.
              </p>
            </div>
          </div>

          {/* Engine Status Controls */}
          <div className="flex items-center gap-3 bg-[#0a0e20]/80 p-2.5 rounded-2xl border border-[#212b4e]">
            <div className="flex flex-col text-right pr-2 border-r border-white/10">
              <span className="text-[10px] font-mono text-zinc-400 uppercase">Engine Governance</span>
              <span className={`text-xs font-mono font-bold ${isAutomatedEngineActive ? 'text-cyan-400' : 'text-amber-400'}`}>
                {isAutomatedEngineActive ? 'AUTONOMOUS ACTIVE' : 'MANUAL OVERRIDE ONLY'}
              </span>
            </div>

            <button
              onClick={() => {
                const next = !isAutomatedEngineActive;
                setIsAutomatedEngineActive(next);
                onShowToast(
                  next
                    ? 'Autonomous settlement engine engaged. Smart contract transactions will execute automatically according to policy.'
                    : 'Autonomous engine suspended. All incoming smart contract settlements will require manual operator confirmation.',
                  next ? 'success' : 'info'
                );
              }}
              className={`px-3.5 py-2 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-md ${
                isAutomatedEngineActive
                  ? 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-900/30'
                  : 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-900/30'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">
                {isAutomatedEngineActive ? 'pause_circle' : 'play_circle'}
              </span>
              {isAutomatedEngineActive ? 'Pause Engine' : 'Resume Engine'}
            </button>

            <button
              onClick={handleSimulateCycle}
              className="px-3 py-2 bg-[#17203b] hover:bg-[#202c52] border border-[#2d3e75] text-zinc-200 text-xs font-semibold rounded-xl transition flex items-center gap-1.5 shadow cursor-pointer"
              title="Trigger simulated settlement cycle"
            >
              <span className="material-symbols-outlined text-[16px] text-cyan-400">bolt</span>
              Simulate Inflow
            </button>
          </div>
        </div>
      </div>

      {/* MACRO-ECONOMIC & SYSTEM GROWTH TELEMETRY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {economicMetrics.map((item, idx) => (
          <div
            key={idx}
            className="p-5 rounded-2xl bg-gradient-to-br from-[#12162a] to-[#0c0f1d] border border-[#232d52] relative overflow-hidden shadow-lg"
          >
            <div className="flex items-center justify-between text-zinc-400 mb-2">
              <span className="text-xs font-mono font-medium">{item.metric}</span>
              <span
                className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-md ${
                  item.trend === 'UP'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/20'
                }`}
              >
                {item.change}
              </span>
            </div>
            <div className="text-2xl font-black text-white font-mono tracking-tight">{item.value}</div>
            <div className="text-[11px] text-zinc-400 mt-2 line-clamp-1">{item.description}</div>
          </div>
        ))}
      </div>

      {/* INTERBANK CLEARING NODES GRID */}
      <div className="p-6 bg-[#101426] border border-[#20294d] rounded-3xl space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
              <span className="material-symbols-outlined text-cyan-400 text-[18px]">dns</span>
              Active Interbank Clearing Nodes & Relays ({nodes.length})
            </h3>
            <p className="text-xs text-zinc-400">Real-time throughput, latency telemetry, and gateway health across institutional networks</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-400 font-mono">Cluster Latency: <strong className="text-emerald-400">23.4 ms</strong></span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3.5 pt-2">
          {nodes.map(node => (
            <div
              key={node.id}
              className="p-4 rounded-2xl bg-[#0b0e1c] border border-[#1b2344] hover:border-cyan-500/40 transition space-y-3 shadow"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-cyan-300 font-bold px-1.5 py-0.5 rounded bg-cyan-950/60 border border-cyan-800/40">
                  {node.code}
                </span>
                <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  {node.status}
                </span>
              </div>

              <div>
                <div className="text-xs font-bold text-white truncate" title={node.name}>{node.name}</div>
                <div className="text-[10px] text-zinc-400 font-mono truncate">{node.network}</div>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-white/5 text-[11px] font-mono">
                <div className="flex justify-between text-zinc-400">
                  <span>Throughput:</span>
                  <span className="text-white font-bold">{node.tps.toLocaleString()} TPS</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Latency:</span>
                  <span className="text-cyan-400 font-bold">{node.latencyMs} ms</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>24h Cleared:</span>
                  <span className="text-emerald-400 font-bold">${(node.settled24hUsd / 1000000).toFixed(1)}M</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SMART CONTRACT SETTLEMENTS & MANUAL OVERRIDE CONSOLE */}
      <div className="p-6 bg-[#101426] border border-[#20294d] rounded-3xl space-y-5 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-purple-400 text-[20px]">account_tree</span>
              Smart Contract Settlement Pipeline & Manual Override Console
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Review real-time smart contract executions, evaluate collateralization thresholds, and execute manual interventions.
            </p>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-2.5 top-2 text-[16px] text-zinc-400">search</span>
              <input
                type="text"
                value={searchFilter}
                onChange={e => setSearchFilter(e.target.value)}
                placeholder="Search contracts or hashes..."
                className="pl-8 pr-3 py-1.5 rounded-xl bg-[#090c17] border border-[#1e2647] text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            <select
              value={filterRail}
              onChange={e => setFilterRail(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-[#090c17] border border-[#1e2647] text-xs text-zinc-300 focus:outline-none focus:border-cyan-400"
            >
              <option value="ALL">All Clearing Rails</option>
              <option value="BASE_L2">Base L2 On-Chain</option>
              <option value="FEDNOW">FedNow Instant</option>
              <option value="SWIFT_GPI">SWIFT gpi</option>
              <option value="DTCC_FAST">DTCC Fast Relay</option>
            </select>
          </div>
        </div>

        {/* Settlements Table */}
        <div className="overflow-x-auto rounded-2xl border border-[#1b2344] bg-[#090c17]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0e1222] text-zinc-400 font-mono text-[11px] uppercase tracking-wider border-b border-[#1b2344]">
              <tr>
                <th className="py-3 px-4">Contract / Settlement ID</th>
                <th className="py-3 px-4">Counterparty</th>
                <th className="py-3 px-4">Volume & Asset</th>
                <th className="py-3 px-4">Rail</th>
                <th className="py-3 px-4">Collateral & Gas</th>
                <th className="py-3 px-4">Status & Decision</th>
                <th className="py-3 px-4 text-right">Actions / Override</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-mono">
              {filteredSettlements.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-zinc-500 text-xs">
                    No active settlements matching current criteria.
                  </td>
                </tr>
              ) : (
                filteredSettlements.map(item => (
                  <tr key={item.id} className="hover:bg-white/[0.02] transition">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white text-xs">{item.contractName}</div>
                      <div className="text-[10px] text-zinc-500 flex items-center gap-1">
                        <span>{item.id}</span>
                        <span>•</span>
                        <span className="truncate max-w-[120px]">{item.txHash}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-sans text-xs text-zinc-300">
                      {item.counterparty}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white">${item.amountUsd.toLocaleString()}</div>
                      <div className="text-[10px] text-zinc-400">{item.asset}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/10 text-purple-300 border border-purple-500/30">
                        {item.settlementRail}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className={`font-bold ${item.collateralRatio < minCollateralThreshold ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {item.collateralRatio}% Collateral
                      </div>
                      <div className="text-[10px] text-zinc-500">{item.gasEstimatedGwei} Gwei</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-col gap-1">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase w-fit ${
                          item.status === 'SETTLED' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                          item.status === 'AUTO_EXECUTING' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' :
                          item.status === 'MANUAL_HOLD' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                          item.status === 'REJECTED' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                          'bg-zinc-700/30 text-zinc-300'
                        }`}>
                          {item.status.replace('_', ' ')}
                        </span>
                        {item.overrideReason && (
                          <span className="text-[9px] text-amber-300/80 font-sans italic truncate max-w-[160px]" title={item.overrideReason}>
                            {item.overrideReason}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5 font-sans">
                        <button
                          onClick={() => setSelectedSettlement(item)}
                          className="px-2.5 py-1 bg-[#1a2342] hover:bg-[#253260] border border-[#2d3e75] text-cyan-300 rounded-lg text-xs font-semibold transition cursor-pointer"
                        >
                          Inspect & Override
                        </button>
                        <button
                          onClick={() => handleToggleHold(item.id)}
                          className={`p-1 rounded-lg border transition cursor-pointer ${
                            item.status === 'MANUAL_HOLD'
                              ? 'bg-amber-500/20 border-amber-500/40 text-amber-300 hover:bg-amber-500/30'
                              : 'bg-[#14192b] border-[#222b49] text-zinc-400 hover:text-white'
                          }`}
                          title={item.status === 'MANUAL_HOLD' ? 'Release Hold' : 'Place on Hold'}
                        >
                          <span className="material-symbols-outlined text-[16px]">
                            {item.status === 'MANUAL_HOLD' ? 'lock_open' : 'lock'}
                          </span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* INSPECT & MANUAL OVERRIDE MODAL */}
      {selectedSettlement && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-2xl bg-[#0f1324] border border-[#28355c] rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl text-zinc-100 relative">
            <div className="flex items-center justify-between pb-4 border-b border-[#1e284a]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-purple-600 flex items-center justify-center text-white">
                  <span className="material-symbols-outlined text-[22px]">gavel</span>
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    Manual Override & Settlement Authority Console
                  </h3>
                  <p className="text-xs text-zinc-400 font-mono">
                    Contract ID: <span className="text-cyan-300">{selectedSettlement.id}</span>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedSettlement(null)}
                className="w-8 h-8 rounded-xl bg-[#1a213b] hover:bg-[#252f54] text-zinc-400 hover:text-white flex items-center justify-center transition"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            {/* Overview Details */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#090c17] p-4 rounded-2xl border border-[#1b2344] font-mono text-xs">
              <div>
                <span className="text-[10px] text-zinc-500 block uppercase">Principal Value</span>
                <span className="text-white font-bold text-sm">${selectedSettlement.amountUsd.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 block uppercase">Settlement Rail</span>
                <span className="text-purple-300 font-bold">{selectedSettlement.settlementRail}</span>
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 block uppercase">Collateral Ratio</span>
                <span className="text-emerald-400 font-bold">{selectedSettlement.collateralRatio}%</span>
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 block uppercase">Risk Score</span>
                <span className="text-amber-400 font-bold">{selectedSettlement.riskScore}/100</span>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <label className="text-zinc-400 font-mono block">TRANSACTION HASH</label>
              <div className="p-2.5 bg-[#090c17] rounded-xl border border-[#1b2344] font-mono text-[11px] text-zinc-300 break-all">
                {selectedSettlement.txHash}
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <label className="text-zinc-400 font-mono block">OPERATOR OVERRIDE JUSTIFICATION / NOTE</label>
              <textarea
                value={overrideNote}
                onChange={e => setOverrideNote(e.target.value)}
                placeholder="Specify audit rationale for approving or rolling back this automated smart contract settlement..."
                rows={3}
                className="w-full p-3 bg-[#090c17] border border-[#1b2344] rounded-xl text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-cyan-400 font-sans"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
              <button
                onClick={() => handleRejectSettlement(selectedSettlement.id)}
                className="w-full sm:w-auto px-5 py-2.5 bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/40 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">block</span>
                Reject & Rollback Settlement
              </button>
              <button
                onClick={() => handleApproveSettlement(selectedSettlement.id)}
                className="w-full sm:w-auto px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-emerald-900/30 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">verified</span>
                Authorize Immediate Execution
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
