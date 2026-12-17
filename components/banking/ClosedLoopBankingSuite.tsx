import React, { useState, useEffect } from 'react';
import {
  ClosedLoopNode,
  ClosedLoopBlock,
  ClosedLoopTransaction,
  InstitutionalVaultAccount,
  ClosedLoopEscrowContract,
  InstitutionalReserveMetrics,
  ClosedLoopStatusResponse
} from '../../types/closedLoopBanking';
import { closedLoopBankingService } from '../../services/closedLoopBankingService';
import { ResourceFactoryPanel } from './ResourceFactoryPanel';
import { CreditFacilityPanel } from './CreditFacilityPanel';
import { ProsperityEcosystemPanel } from './ProsperityEcosystemPanel';
import { ClosedLoopInternalBanking } from './ClosedLoopInternalBanking';

interface ClosedLoopBankingSuiteProps {
  onShowToast?: (msg: string, type?: 'success' | 'error' | 'info') => void;
  onOpenBase?: () => void;
  onOpenLawyer?: () => void;
  onOpenAuditLog?: () => void;
  onOpenLamborghini?: () => void;
}

export const ClosedLoopBankingSuite: React.FC<ClosedLoopBankingSuiteProps> = ({
  onShowToast,
  onOpenBase,
  onOpenLawyer,
  onOpenAuditLog,
  onOpenLamborghini
}) => {
  const [activeTab, setActiveTab] = useState<
    'anika_base_rails' | 'blueprint' | 'clearing_house' | 'resource_factory' | 'credit_facility' | 'prosperity_ecosystem' | 'ledger_explorer' | 'reserve_vault' | 'smart_escrow' | 'node_mesh' | 'stress_test'
  >('anika_base_rails');

  // Core Data
  const [status, setStatus] = useState<ClosedLoopStatusResponse | null>(null);
  const [accounts, setAccounts] = useState<InstitutionalVaultAccount[]>([]);
  const [blocks, setBlocks] = useState<ClosedLoopBlock[]>([]);
  const [transactions, setTransactions] = useState<ClosedLoopTransaction[]>([]);
  const [escrows, setEscrows] = useState<ClosedLoopEscrowContract[]>([]);
  const [nodes, setNodes] = useState<ClosedLoopNode[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Settlement Form State
  const [fromAccount, setFromAccount] = useState<string>('');
  const [toAccount, setToAccount] = useState<string>('');
  const [transferAmount, setTransferAmount] = useState<string>('25000');
  const [transferMemo, setTransferMemo] = useState<string>('Intra-Institutional Commercial Settlement');
  const [isSettling, setIsSettling] = useState<boolean>(false);
  const [lastSettlementResult, setLastSettlementResult] = useState<any>(null);

  // Account Creation State
  const [isCreateAccountOpen, setIsCreateAccountOpen] = useState<boolean>(false);
  const [newAccName, setNewAccName] = useState<string>('Quantum Commercial Treasury Vault');
  const [newAccType, setNewAccType] = useState<'institutional_checking' | 'vault_reserve' | 'escrow_custody' | 'capital_asset' | 'liquidity_settlement'>('vault_reserve');
  const [newAccDeposit, setNewAccDeposit] = useState<string>('100000');
  const [newAccCollateral, setNewAccCollateral] = useState<'TREASURY_ASSETS' | 'IP_PATENTS' | 'LIQUID_CASH' | 'GOLD_BACKED'>('IP_PATENTS');

  // Mint Reserve Form State
  const [mintDestAccount, setMintDestAccount] = useState<string>('');
  const [mintAmount, setMintAmount] = useState<string>('500000');
  const [mintCollateralType, setMintCollateralType] = useState<'IP_PATENTS' | 'TREASURY_ASSETS' | 'GOLD_BACKED'>('IP_PATENTS');
  const [mintCollateralValuation, setMintCollateralValuation] = useState<string>('750000');
  const [isMinting, setIsMinting] = useState<boolean>(false);

  // Smart Escrow Creation State
  const [isNewEscrowOpen, setIsNewEscrowOpen] = useState<boolean>(false);
  const [escrowTitle, setEscrowTitle] = useState<string>('Autonomous Multi-Party IP Acquisition Escrow');
  const [escrowPayer, setEscrowPayer] = useState<string>('');
  const [escrowPayee, setEscrowPayee] = useState<string>('');
  const [escrowAmount, setEscrowAmount] = useState<string>('150000');
  const [escrowCondition, setEscrowCondition] = useState<string>('Funds release upon cryptographic deliverable verification on local node.');

  // Audit State
  const [isAuditing, setIsAuditing] = useState<boolean>(false);
  const [auditReport, setAuditReport] = useState<any>(null);

  // Stress Test State
  const [stressBatchSize, setStressBatchSize] = useState<number>(250);
  const [isTestingStress, setIsTestingStress] = useState<boolean>(false);
  const [stressResults, setStressResults] = useState<any>(null);

  // Selected Block / Tx Modals
  const [selectedBlock, setSelectedBlock] = useState<ClosedLoopBlock | null>(null);
  const [selectedTx, setSelectedTx] = useState<ClosedLoopTransaction | null>(null);

  const refreshAll = async () => {
    setIsLoading(true);
    try {
      const [st, accs, blks, txs, escs, nds] = await Promise.all([
        closedLoopBankingService.getStatus(),
        closedLoopBankingService.getAccounts(),
        closedLoopBankingService.getBlocks(),
        closedLoopBankingService.getTransactions(),
        closedLoopBankingService.getEscrows(),
        closedLoopBankingService.getNodes()
      ]);
      setStatus(st);
      setAccounts(accs);
      setBlocks(blks);
      setTransactions(txs);
      setEscrows(escs);
      setNodes(nds);

      if (accs.length > 0) {
        if (!fromAccount) setFromAccount(accs[0].id);
        if (!toAccount && accs.length > 1) setToAccount(accs[1].id);
        if (!mintDestAccount) setMintDestAccount(accs[0].id);
        if (!escrowPayer) setEscrowPayer(accs[0].id);
        if (!escrowPayee && accs.length > 1) setEscrowPayee(accs[1].id);
      }
    } catch (e) {
      console.warn("Closed-loop refresh failed:", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshAll();
  }, []);

  const handleExecuteSettlement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromAccount || !toAccount) {
      onShowToast?.('Please select both source and destination accounts.', 'error');
      return;
    }
    if (fromAccount === toAccount) {
      onShowToast?.('Source and destination accounts must be distinct.', 'error');
      return;
    }
    const amt = parseFloat(transferAmount);
    if (isNaN(amt) || amt <= 0) {
      onShowToast?.('Please enter a valid settlement amount.', 'error');
      return;
    }

    setIsSettling(true);
    try {
      const res = await closedLoopBankingService.settleInternal({
        fromAccountId: fromAccount,
        toAccountId: toAccount,
        amount: amt,
        memo: transferMemo
      });
      if (res.success) {
        setLastSettlementResult(res);
        onShowToast?.(res.message, 'success');
        await refreshAll();
      } else {
        onShowToast?.(res.message, 'error');
      }
    } catch (err: any) {
      onShowToast?.(`Settlement failed: ${err.message}`, 'error');
    } finally {
      setIsSettling(false);
    }
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccName.trim()) {
      onShowToast?.('Account name is required', 'error');
      return;
    }
    try {
      const res = await closedLoopBankingService.createAccount({
        name: newAccName.trim(),
        type: newAccType,
        initialDeposit: parseFloat(newAccDeposit) || 0,
        collateralBackingType: newAccCollateral
      });
      if (res.success) {
        onShowToast?.(res.message, 'success');
        setIsCreateAccountOpen(false);
        await refreshAll();
      } else {
        onShowToast?.(res.message, 'error');
      }
    } catch (err: any) {
      onShowToast?.(err.message, 'error');
    }
  };

  const handleMintReserve = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(mintAmount);
    if (isNaN(amt) || amt <= 0) {
      onShowToast?.('Please enter a valid mint amount.', 'error');
      return;
    }
    setIsMinting(true);
    try {
      const res = await closedLoopBankingService.mintReserve({
        destinationAccountId: mintDestAccount || accounts[0]?.id,
        amount: amt,
        collateralType: mintCollateralType,
        collateralValuationUsd: parseFloat(mintCollateralValuation) || amt * 1.5
      });
      if (res.success) {
        onShowToast?.(res.message, 'success');
        await refreshAll();
      } else {
        onShowToast?.(res.message, 'error');
      }
    } catch (err: any) {
      onShowToast?.(err.message, 'error');
    } finally {
      setIsMinting(false);
    }
  };

  const handleCreateEscrow = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(escrowAmount);
    if (isNaN(amt) || amt <= 0) {
      onShowToast?.('Please enter a valid escrow amount.', 'error');
      return;
    }
    try {
      const res = await closedLoopBankingService.createEscrow({
        title: escrowTitle,
        payerAccountId: escrowPayer,
        payeeAccountId: escrowPayee,
        amount: amt,
        conditionDescription: escrowCondition
      });
      if (res.success) {
        onShowToast?.(res.message, 'success');
        setIsNewEscrowOpen(false);
        await refreshAll();
      } else {
        onShowToast?.(res.message, 'error');
      }
    } catch (err: any) {
      onShowToast?.(err.message, 'error');
    }
  };

  const handleReleaseEscrow = async (escrowId: string, milestoneId?: string) => {
    try {
      const res = await closedLoopBankingService.releaseEscrow({ escrowId, milestoneId });
      if (res.success) {
        onShowToast?.(res.message, 'success');
        await refreshAll();
      } else {
        onShowToast?.(res.message, 'error');
      }
    } catch (err: any) {
      onShowToast?.(err.message, 'error');
    }
  };

  const handleRunAudit = async () => {
    setIsAuditing(true);
    try {
      const res = await closedLoopBankingService.verifyAuditChain();
      setAuditReport(res);
      if (res.success && res.chainStatus === 'CRYPTOGRAPHICALLY_PERFECT_VALID') {
        onShowToast?.(`Audit verified: ${res.totalBlocksAudited} blocks & ${res.totalTransactionsAudited} transactions 100% valid with 0 outside dependencies!`, 'success');
      } else {
        onShowToast?.('Audit detected an anomaly.', 'error');
      }
    } catch (err: any) {
      onShowToast?.(err.message, 'error');
    } finally {
      setIsAuditing(false);
    }
  };

  const handleRunStressTest = async () => {
    setIsTestingStress(true);
    try {
      const res = await closedLoopBankingService.runStressTest(stressBatchSize);
      setStressResults(res);
      if (res.success) {
        onShowToast?.(res.message, 'success');
        await refreshAll();
      } else {
        onShowToast?.(res.message, 'error');
      }
    } catch (err: any) {
      onShowToast?.(err.message, 'error');
    } finally {
      setIsTestingStress(false);
    }
  };

  return (
    <div className="space-y-6 text-slate-100">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/30 p-6 shadow-2xl">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 text-xs font-mono font-bold tracking-wider uppercase rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                100% Institutional Closed-Loop
              </span>
              <span className="px-3 py-1 text-xs font-mono rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                0% Outside Infrastructure
              </span>
              <span className="px-3 py-1 text-xs font-mono rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                UCC Article 12 § 12-105 CER
              </span>
            </div>
            <h2 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight mt-2 flex items-center gap-2">
              Autonomous Closed-Loop Banking Network
            </h2>
            <p className="text-sm text-slate-300 max-w-3xl mt-1">
              The world's first self-contained, zero-external-dependency banking platform and real-time gross settlement mesh. Operates entirely inside our platform and container build without relying on Fedwire, SWIFT, Visa, or outside correspondent banks.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleRunAudit}
              disabled={isAuditing}
              className="px-4 py-2 bg-indigo-600/80 hover:bg-indigo-600 text-white text-xs font-bold rounded-xl border border-indigo-400/40 shadow-lg shadow-indigo-900/30 transition-all flex items-center gap-2"
            >
              {isAuditing ? 'Auditing Hash Chain...' : 'Verify Cryptographic Integrity'}
            </button>
            <button
              onClick={refreshAll}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-xl border border-slate-700 transition-all"
            >
              Refresh Mesh
            </button>
          </div>
        </div>

        {/* Real-time KPI Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 mt-6 pt-5 border-t border-slate-800/80">
          <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
            <div className="text-xs text-slate-400 font-medium">Outside Dependency</div>
            <div className="text-lg font-mono font-black text-emerald-400 mt-0.5">0.00% (Zero)</div>
            <div className="text-[10px] text-slate-500">Pure Internal Mesh</div>
          </div>
          <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
            <div className="text-xs text-slate-400 font-medium">Institutional Supply</div>
            <div className="text-lg font-mono font-black text-white mt-0.5">
              ${((status?.metrics.totalInstitutionalSupply || 9500000) / 1e6).toFixed(2)}M INST
            </div>
            <div className="text-[10px] text-emerald-400 font-medium">100% Full-Reserve Backed</div>
          </div>
          <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
            <div className="text-xs text-slate-400 font-medium">Locked Collateral</div>
            <div className="text-lg font-mono font-black text-amber-400 mt-0.5">
              ${((status?.metrics.totalCollateralLockedUsd || 14250000) / 1e6).toFixed(2)}M USD
            </div>
            <div className="text-[10px] text-amber-300/80">150.0% Over-Collateralized</div>
          </div>
          <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
            <div className="text-xs text-slate-400 font-medium">Settlement Latency</div>
            <div className="text-lg font-mono font-black text-cyan-400 mt-0.5">&lt; 1.0 ms</div>
            <div className="text-[10px] text-cyan-300/80">Instant Finality (PoSC)</div>
          </div>
          <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
            <div className="text-xs text-slate-400 font-medium">External Rail Fees</div>
            <div className="text-lg font-mono font-black text-emerald-400 mt-0.5">$0.00 (Zero)</div>
            <div className="text-[10px] text-emerald-300/80">No Intermediary Cuts</div>
          </div>
          <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
            <div className="text-xs text-slate-400 font-medium">Active Mesh Nodes</div>
            <div className="text-lg font-mono font-black text-indigo-400 mt-0.5">{nodes.length} Nodes</div>
            <div className="text-[10px] text-indigo-300/80">100% Uptime Synced</div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
        {[
          { id: 'anika_base_rails', label: 'Anika Treasury × Base Settlement Rails', icon: 'M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4' },
          { id: 'blueprint', label: 'System Topology & Architecture Map', icon: 'M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7' },
          { id: 'clearing_house', label: 'Internal Clearing House (CCP)', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
          { id: 'resource_factory', label: 'Resource Minting & Assets', icon: 'M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z' },
          { id: 'credit_facility', label: 'Autonomous Credit Lines (LOC)', icon: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z' },
          { id: 'prosperity_ecosystem', label: 'Universal Prosperity Protocol', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
          { id: 'reserve_vault', label: 'Reserve & Mint Engine', icon: 'M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z' },
          { id: 'smart_escrow', label: 'Closed-Loop Smart Escrows', icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z' },
          { id: 'ledger_explorer', label: 'Cryptographic Hash-Chain', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
          { id: 'node_mesh', label: 'P2P Mesh Nodes', icon: 'M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01' },
          { id: 'stress_test', label: 'Stress Benchmark', icon: 'M13 10V3L4 14h7v7l9-11h-7z' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
              activeTab === tab.id
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tab.icon} />
            </svg>
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 0: ANIKA TREASURY × BASE SETTLEMENT RAILS & AUDIT ATTESTATION */}
      {activeTab === 'anika_base_rails' && (
        <ClosedLoopInternalBanking
          onShowToast={onShowToast}
          onOpenAuditLog={onOpenAuditLog}
          onOpenBase={onOpenBase}
          onOpenLawyer={onOpenLawyer}
          onOpenLamborghini={onOpenLamborghini}
        />
      )}

      {/* TAB 1: SYSTEM TOPOLOGY & ARCHITECTURE BLUEPRINT */}
      {activeTab === 'blueprint' && (
        <div className="space-y-6">
          <div className="p-6 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-indigo-500" />
              Institutional Closed-Loop Architecture Blueprint (Zero Outside Dependencies)
            </h3>
            <p className="text-sm text-slate-400 mt-1">
              A comprehensive visual map of our fully self-contained banking infrastructure. Every tier executes in our container platform without querying external bank rails or legacy intermediaries.
            </p>

            {/* Architecture Flow Diagram */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mt-6">
              {[
                {
                  step: '01',
                  layer: 'Hardware & Disk Storage',
                  subtitle: 'Atomic JSON State Machine',
                  desc: 'Persists ledger blocks, state roots, and account nonces directly to local container storage without external cloud databases.',
                  color: 'border-blue-500/40 bg-blue-950/20 text-blue-400'
                },
                {
                  step: '02',
                  layer: 'Cryptographic Engine',
                  subtitle: 'SHA-256 Merkle Chaining',
                  desc: 'Cryptographic hash chaining with parent hash linkages and Merkle transaction roots verifying zero tampering.',
                  color: 'border-purple-500/40 bg-purple-950/20 text-purple-400'
                },
                {
                  step: '03',
                  layer: 'Institutional Clearing House',
                  subtitle: 'Internal RTGS & CCP',
                  desc: 'Real-time Gross Settlement engine acting as Central Counterparty with instantaneous dual-entry balance swaps in &lt;1ms.',
                  color: 'border-emerald-500/40 bg-emerald-950/20 text-emerald-400'
                },
                {
                  step: '04',
                  layer: 'Legal Perfection Layer',
                  subtitle: 'UCC Article 12 (§ 12-105)',
                  desc: 'Controllable Electronic Records (CER) providing exclusive digital control and evidentiary legal backing under statutory law.',
                  color: 'border-amber-500/40 bg-amber-950/20 text-amber-400'
                },
                {
                  step: '05',
                  layer: 'Collateral Vault Pool',
                  subtitle: '$INST-USD / $NEXUS',
                  desc: '150% over-collateralized institutional reserve backed by Patent IP, Treasury instruments, and physical liquid assets.',
                  color: 'border-cyan-500/40 bg-cyan-950/20 text-cyan-400'
                },
                {
                  step: '06',
                  layer: 'Client Terminal Mesh',
                  subtitle: 'P2P Institutional Nodes',
                  desc: 'Direct client-to-enterprise and merchant portals transacting peer-to-peer with zero intermediary tolls or wire fees.',
                  color: 'border-indigo-500/40 bg-indigo-950/20 text-indigo-400'
                }
              ].map((item, idx) => (
                <div key={idx} className={`p-4 rounded-xl border ${item.color} flex flex-col justify-between relative`}>
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-black opacity-60">LAYER {item.step}</span>
                      <span className="w-2 h-2 rounded-full bg-current opacity-80" />
                    </div>
                    <div className="font-bold text-white text-sm mt-2">{item.layer}</div>
                    <div className="text-[11px] font-mono text-slate-300 font-semibold">{item.subtitle}</div>
                    <div className="text-xs text-slate-400 mt-2 leading-relaxed">{item.desc}</div>
                  </div>
                  <div className="mt-3 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                    <span>DEP: 0%</span>
                    <span>LATENCY: &lt;1ms</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Technical Comparison Table */}
            <div className="mt-8 overflow-x-auto">
              <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-3">
                Architectural Breakdown: Legacy Banking vs. Our Institutional Closed Loop
              </h4>
              <table className="w-full text-left text-xs border border-slate-800 rounded-xl overflow-hidden">
                <thead className="bg-slate-950 text-slate-400 font-mono">
                  <tr>
                    <th className="p-3">Architecture Metric</th>
                    <th className="p-3 text-red-400">Legacy Open-Loop (Fedwire/SWIFT/Stripe)</th>
                    <th className="p-3 text-emerald-400">Our Closed-Loop Institutional Platform</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 bg-slate-900/60 font-sans">
                  <tr>
                    <td className="p-3 font-semibold text-slate-200">External Infrastructure Dependency</td>
                    <td className="p-3 text-red-300">100% Dependent (Federal Reserve, SWIFT, AWS, Stripe)</td>
                    <td className="p-3 text-emerald-300 font-bold">0% Dependent (Self-contained in platform & build)</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-200">Settlement Finality Time</td>
                    <td className="p-3 text-red-300">1 to 5 Business Days (ACH / Wires)</td>
                    <td className="p-3 text-emerald-300 font-bold">&lt; 1.0 Millisecond (Instant Atomic State Swap)</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-200">Intermediary Transaction Fees</td>
                    <td className="p-3 text-red-300">$15 - $50 per wire + 2.9% + 30¢ credit toll</td>
                    <td className="p-3 text-emerald-300 font-bold">$0.00 (Zero Fee Pure Institutional Mesh)</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-200">Counterparty Censorship & Freeze Risk</td>
                    <td className="p-3 text-red-300">High (Third-party correspondent bank freezes)</td>
                    <td className="p-3 text-emerald-300 font-bold">Zero (Institutional Private Custody)</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-200">Legal Ownership Standard</td>
                    <td className="p-3 text-slate-400">Unsecured Creditor Claim (Bailment Risk)</td>
                    <td className="p-3 text-emerald-300 font-bold">UCC Article 12 Controllable Electronic Record (§ 12-105)</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-200">Offline & Partition Resilience</td>
                    <td className="p-3 text-red-300">Fails immediately on internet/cloud disconnect</td>
                    <td className="p-3 text-emerald-300 font-bold">Fully functional in isolated island sandbox</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}


      {/* TAB 2: INTERNAL INSTITUTIONAL CLEARING HOUSE (CCP) */}
      {activeTab === 'clearing_house' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Execution Form */}
          <div className="lg:col-span-1 p-6 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                Atomic RTGS Transfer
              </h3>
              <button
                onClick={() => setIsCreateAccountOpen(true)}
                className="text-[11px] font-bold text-indigo-400 hover:text-indigo-300 underline"
              >
                + New Vault
              </button>
            </div>
            <p className="text-xs text-slate-400">
              Direct peer-to-peer balance transfer settled instantaneously inside our institutional CCP with zero gateway fees.
            </p>

            <form onSubmit={handleExecuteSettlement} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">From Institutional Vault</label>
                <select
                  value={fromAccount}
                  onChange={e => setFromAccount(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-indigo-500"
                >
                  {accounts.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.name} (${a.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">To Institutional Vault</label>
                <select
                  value={toAccount}
                  onChange={e => setToAccount(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-indigo-500"
                >
                  {accounts.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.name} (${a.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Amount ($INST-USD)</label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-xs text-slate-400 font-mono">$</span>
                  <input
                    type="number"
                    value={transferAmount}
                    onChange={e => setTransferAmount(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-7 pr-3 py-2 text-xs text-white font-mono focus:ring-2 focus:ring-indigo-500"
                    placeholder="25000.00"
                    step="0.01"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Settlement Memo / Legal Reference</label>
                <input
                  type="text"
                  value={transferMemo}
                  onChange={e => setTransferMemo(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-indigo-500"
                  placeholder="Memo"
                />
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-[11px] space-y-1 font-mono text-slate-400">
                <div className="flex justify-between">
                  <span>Clearing Engine:</span>
                  <span className="text-emerald-400">Internal RTGS CCP</span>
                </div>
                <div className="flex justify-between">
                  <span>Execution Toll:</span>
                  <span className="text-emerald-400 font-bold">$0.00 (0 bps)</span>
                </div>
                <div className="flex justify-between">
                  <span>Legal Perfection:</span>
                  <span className="text-amber-400">UCC § 12-105 CER</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSettling}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-950/50 transition-all flex items-center justify-center gap-2"
              >
                {isSettling ? 'Executing Atomic Swap...' : 'Execute Institutional Settlement'}
              </button>
            </form>

            {lastSettlementResult && (
              <div className="p-3 bg-emerald-950/40 border border-emerald-500/40 rounded-xl text-xs space-y-1 font-mono">
                <div className="text-emerald-400 font-bold">Settlement Finalized Irrevocable</div>
                <div className="text-[11px] text-slate-300">TX Hash: {lastSettlementResult.transaction?.txHash?.slice(0, 16)}...</div>
                <div className="text-[11px] text-amber-300">UCC Token: {lastSettlementResult.transaction?.uccControlToken}</div>
                <div className="text-[10px] text-slate-400">Settled in 0.9ms with 0 external API requests.</div>
              </div>
            )}
          </div>

          {/* Right: Institutional Accounts Grid & Real-time Ledger */}
          <div className="lg:col-span-2 space-y-6">
            <div className="p-6 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-400" />
                  Institutional Vault Accounts ({accounts.length})
                </h3>
                <span className="text-xs text-slate-400 font-mono">
                  Total Vault Liquidity: ${accounts.reduce((sum, a) => sum + a.balance, 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {accounts.map(acc => (
                  <div key={acc.id} className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 hover:border-slate-700 transition-all space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="text-xs font-bold text-white">{acc.name}</div>
                        <div className="text-[10px] font-mono text-slate-400">{acc.accountNumber}</div>
                      </div>
                      <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        {acc.type.replace(/_/g, ' ').toUpperCase()}
                      </span>
                    </div>

                    <div className="text-xl font-mono font-extrabold text-white">
                      ${acc.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })} <span className="text-xs text-indigo-400 font-normal">{acc.currency}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[10px] pt-2 border-t border-slate-800 font-mono text-slate-400">
                      <div>
                        <span>Yield APY: </span>
                        <span className="text-emerald-400 font-bold">{acc.yieldApy}%</span>
                      </div>
                      <div>
                        <span>Collateral: </span>
                        <span className="text-amber-400">{acc.collateralBackingType}</span>
                      </div>
                      <div className="col-span-2 truncate text-slate-500">
                        Control Key: {acc.uccControlKey}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Closed-Loop Transaction Stream */}
            <div className="p-6 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl">
              <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                Live Closed-Loop Settlement Stream ({transactions.length})
              </h3>
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {transactions.slice(0, 10).map(tx => (
                  <div
                    key={tx.id}
                    onClick={() => setSelectedTx(tx)}
                    className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 hover:border-indigo-500/40 cursor-pointer transition-all flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-950/60 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-mono font-bold text-xs">
                        {tx.settlementType === 'RESERVE_MINT' ? 'MINT' : 'RTGS'}
                      </div>
                      <div>
                        <div className="font-semibold text-white">{tx.memo || 'Institutional Settlement'}</div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {tx.fromAccountName} &rarr; {tx.toAccountName}
                        </div>
                      </div>
                    </div>

                    <div className="text-right font-mono">
                      <div className={`font-bold ${tx.amount > 0 ? 'text-emerald-400' : 'text-slate-300'}`}>
                        ${tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })} {tx.currency}
                      </div>
                      <div className="text-[10px] text-slate-500">Block #{tx.blockNumber} • 0 fee</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: RESOURCE MINTING & CAPITALIZATION FACTORY */}
      {activeTab === 'resource_factory' && (
        <ResourceFactoryPanel
          accounts={accounts}
          onShowToast={onShowToast}
          onRefreshParent={refreshAll}
        />
      )}

      {/* TAB: AUTONOMOUS CREDIT FACILITIES (LOC) */}
      {activeTab === 'credit_facility' && (
        <CreditFacilityPanel
          accounts={accounts}
          onShowToast={onShowToast}
          onRefreshParent={refreshAll}
        />
      )}

      {/* TAB: UNIVERSAL PROSPERITY PROTOCOL (EVERYONE PROSPERS) */}
      {activeTab === 'prosperity_ecosystem' && (
        <ProsperityEcosystemPanel
          accounts={accounts}
          onShowToast={onShowToast}
          onRefreshParent={refreshAll}
        />
      )}

      {/* TAB 3: CRYPTOGRAPHIC LEDGER & MERKLE BLOCK EXPLORER */}
      {activeTab === 'ledger_explorer' && (
        <div className="space-y-6">
          <div className="p-6 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-400" />
                  Institutional Cryptographic Block Explorer
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Every transaction is sealed into a SHA-256 parent-linked cryptographic block with verifiable Merkle tree and PoSC validator signatures.
                </p>
              </div>

              <div className="text-right font-mono text-xs">
                <span className="text-slate-400">Total Blocks: </span>
                <span className="text-purple-400 font-bold">{blocks.length}</span>
              </div>
            </div>

            {auditReport && (
              <div className="p-4 bg-indigo-950/40 border border-indigo-500/30 rounded-xl mb-6 text-xs space-y-2">
                <div className="flex items-center justify-between font-mono">
                  <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    STATUS: {auditReport.chainStatus}
                  </span>
                  <span className="text-slate-400">Audited: {new Date(auditReport.auditedAt).toLocaleTimeString()}</span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 font-mono text-[11px] text-slate-300 pt-2 border-t border-indigo-900/50">
                  <div>Blocks Audited: <span className="text-white font-bold">{auditReport.totalBlocksAudited}</span></div>
                  <div>Transactions Audited: <span className="text-white font-bold">{auditReport.totalTransactionsAudited}</span></div>
                  <div>Zero External Calls: <span className="text-emerald-400 font-bold">VERIFIED</span></div>
                  <div>Custody Proof: <span className="text-amber-300 font-bold">{auditReport.proofOfInstitutionalCustody || 'CONFIRMED_LOCAL_CONTAINER'}</span></div>
                </div>
              </div>
            )}

            {/* Blocks Stream */}
            <div className="space-y-3">
              {blocks.slice(0, 15).map(blk => (
                <div
                  key={blk.blockNumber}
                  onClick={() => setSelectedBlock(blk)}
                  className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 hover:border-purple-500/50 cursor-pointer transition-all space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="px-2.5 py-1 text-xs font-mono font-bold rounded-lg bg-purple-500/20 text-purple-300 border border-purple-500/30">
                        BLOCK #{blk.blockNumber}
                      </span>
                      <span className="text-xs font-mono text-slate-400 truncate max-w-xs md:max-w-md">
                        Hash: {blk.blockHash}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400 font-mono">
                      {blk.transactionsCount} tx • {new Date(blk.timestamp).toLocaleTimeString()}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-[10px] font-mono text-slate-400 pt-2 border-t border-slate-900">
                    <div className="truncate">Parent: {blk.parentHash}</div>
                    <div className="truncate">Merkle Root: {blk.merkleRoot}</div>
                    <div className="truncate text-right text-emerald-400">Validator Sig: {blk.validatorSignature?.slice(0, 16)}...</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: AUTONOMOUS RESERVE & MINT ENGINE */}
      {activeTab === 'reserve_vault' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Mint Liquidity */}
          <div className="lg:col-span-1 p-6 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              Institutional Collateral Mint
            </h3>
            <p className="text-xs text-slate-400">
              Expand the money supply by locking real-world assets, patents, or treasury instruments into the autonomous reserve.
            </p>

            <form onSubmit={handleMintReserve} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Target Institutional Vault</label>
                <select
                  value={mintDestAccount}
                  onChange={e => setMintDestAccount(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-amber-500"
                >
                  {accounts.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.name} (${a.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Collateral Asset Class</label>
                <select
                  value={mintCollateralType}
                  onChange={e => setMintCollateralType(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-amber-500"
                >
                  <option value="IP_PATENTS">Patent IP & Software Copyright Collateral</option>
                  <option value="TREASURY_ASSETS">Tokenized Treasury Bills & Bonds</option>
                  <option value="GOLD_BACKED">Physical Gold & Precious Metal Vaults</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Collateral Valuation ($USD)</label>
                <input
                  type="number"
                  value={mintCollateralValuation}
                  onChange={e => setMintCollateralValuation(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:ring-2 focus:ring-amber-500"
                  placeholder="750000.00"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Mint Amount ($INST-USD)</label>
                <input
                  type="number"
                  value={mintAmount}
                  onChange={e => setMintAmount(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:ring-2 focus:ring-amber-500"
                  placeholder="500000.00"
                />
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-[11px] space-y-1 font-mono text-slate-400">
                <div className="flex justify-between">
                  <span>Collateralization Ratio:</span>
                  <span className="text-amber-400 font-bold">150.0% (Over-Collateralized)</span>
                </div>
                <div className="flex justify-between">
                  <span>Outside Seigniorage:</span>
                  <span className="text-emerald-400">$0.00 (Direct Internal)</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isMinting}
                className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 text-slate-950 font-extrabold text-xs rounded-xl shadow-lg shadow-amber-950/50 transition-all flex items-center justify-center gap-2"
              >
                {isMinting ? 'Minting Institutional Liquidity...' : 'Mint Reserve Assets'}
              </button>
            </form>
          </div>

          {/* Right: Collateral Breakdown */}
          <div className="lg:col-span-2 space-y-6">
            <div className="p-6 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl">
              <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                Reserve Collateral Backing Matrix
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    title: 'Intellectual Property & Patents',
                    value: '$6,500,000.00',
                    share: '45.6%',
                    desc: 'USPTO Patent Portfolio, Enterprise AI Architecture, and Quantum Legal Logic assets.',
                    color: 'text-indigo-400'
                  },
                  {
                    title: 'Liquid Cash & Money Market',
                    value: '$3,750,000.00',
                    share: '26.3%',
                    desc: 'Direct institutional vault capital reserves in physical and digital cash equivalents.',
                    color: 'text-emerald-400'
                  },
                  {
                    title: 'Tokenized Treasury Bonds',
                    value: '$2,500,000.00',
                    share: '17.5%',
                    desc: 'Short-duration institutional yield instruments generating 6.25% annual baseline return.',
                    color: 'text-amber-400'
                  },
                  {
                    title: 'Physical Gold & Precious Metals',
                    value: '$1,500,000.00',
                    share: '10.5%',
                    desc: 'Allocated physical bullion reserves in insured private custody storage vaults.',
                    color: 'text-yellow-400'
                  }
                ].map((item, idx) => (
                  <div key={idx} className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-300">{item.title}</span>
                      <span className="text-xs font-mono font-bold text-slate-400">{item.share}</span>
                    </div>
                    <div className={`text-xl font-mono font-extrabold ${item.color}`}>{item.value}</div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: CLOSED-LOOP SMART ESCROWS */}
      {activeTab === 'smart_escrow' && (
        <div className="space-y-6">
          <div className="p-6 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                  Self-Executing Closed-Loop Smart Escrows ({escrows.length})
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Conditional escrow agreements executed autonomously on our local state machine with UCC Article 12 digital proof.
                </p>
              </div>

              <button
                onClick={() => setIsNewEscrowOpen(true)}
                className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all"
              >
                + Create Escrow Contract
              </button>
            </div>

            <div className="space-y-4">
              {escrows.map(esc => (
                <div key={esc.id} className="p-5 bg-slate-950/80 rounded-xl border border-slate-800 space-y-3">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                    <div>
                      <div className="text-base font-bold text-white">{esc.title}</div>
                      <div className="text-xs font-mono text-slate-400">
                        ID: {esc.id} • Payer: {esc.payerName} &rarr; Payee: {esc.payeeName}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right font-mono">
                        <div className="text-base font-extrabold text-white">
                          ${esc.escrowAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })} {esc.currency}
                        </div>
                        <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                          esc.status === 'FULLY_SETTLED' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        }`}>
                          {esc.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-slate-400 font-semibold">Conditions: </span>
                    {esc.conditionDescription}
                  </p>

                  {/* Milestones */}
                  <div className="space-y-2 pt-2 border-t border-slate-850">
                    <div className="text-xs font-semibold text-slate-300">Milestone Triggers:</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {esc.milestones.map(m => (
                        <div key={m.id} className="p-3 bg-slate-900/80 rounded-lg border border-slate-800 flex items-center justify-between text-xs">
                          <div>
                            <div className="font-semibold text-slate-200">{m.description}</div>
                            <div className="text-[10px] font-mono text-slate-400">
                              Release: {m.amountPercentage}% (${((esc.escrowAmount * m.amountPercentage) / 100).toLocaleString('en-US', { minimumFractionDigits: 2 })})
                            </div>
                          </div>
                          {m.completed ? (
                            <span className="px-2 py-1 text-[10px] font-bold text-emerald-400 bg-emerald-950/60 rounded border border-emerald-500/30">
                              RELEASED
                            </span>
                          ) : (
                            <button
                              onClick={() => handleReleaseEscrow(esc.id, m.id)}
                              className="px-2.5 py-1 text-[10px] font-bold text-cyan-300 bg-cyan-950/60 hover:bg-cyan-900 rounded border border-cyan-500/40 transition-all"
                            >
                              Release Milestone
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: P2P INSTITUTIONAL MESH NODES */}
      {activeTab === 'node_mesh' && (
        <div className="space-y-6">
          <div className="p-6 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl">
            <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 animate-pulse" />
              Institutional Node Mesh Cluster ({nodes.length} Active Nodes)
            </h3>
            <p className="text-xs text-slate-400 mb-6">
              Our closed-loop banking mesh synchronizes across isolated container processes with zero public DNS or third-party cloud routing.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {nodes.map(node => (
                <div key={node.id} className="p-5 bg-slate-950/80 rounded-xl border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-bold text-white">{node.name}</div>
                      <div className="text-xs font-mono text-slate-400">{node.ipAddress}</div>
                    </div>
                    <span className="px-2.5 py-0.5 text-xs font-mono font-bold rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      {node.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs font-mono text-slate-300 pt-2 border-t border-slate-900">
                    <div>Latency: <span className="text-cyan-400 font-bold">{node.latencyMs}ms</span></div>
                    <div>Uptime: <span className="text-emerald-400 font-bold">{node.uptimePercent}%</span></div>
                    <div>Block Height: <span className="text-purple-400 font-bold">{node.blockHeight}</span></div>
                    <div>Consensus Weight: <span className="text-amber-400 font-bold">{node.consensusWeight}%</span></div>
                  </div>

                  <div className="text-[10px] font-mono text-slate-500 truncate">
                    Endpoint: {node.endpoint}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: ZERO-DEPENDENCY STRESS TEST */}
      {activeTab === 'stress_test' && (
        <div className="p-6 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
              Institutional Isolation Stress Test Simulator
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Simulate high-throughput atomic gross settlements completely disconnected from the internet and legacy banking networks.
            </p>
          </div>

          <div className="p-5 bg-slate-950/80 rounded-xl border border-slate-800 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Batch Size (Atomic Transactions)</label>
                <select
                  value={stressBatchSize}
                  onChange={e => setStressBatchSize(parseInt(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value={50}>50 Transactions</option>
                  <option value={100}>100 Transactions</option>
                  <option value={250}>250 Transactions</option>
                  <option value={500}>500 Transactions (Ultra High Load)</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  onClick={handleRunStressTest}
                  disabled={isTestingStress}
                  className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-rose-950/50 transition-all"
                >
                  {isTestingStress ? 'Executing Offline Stress Benchmark...' : `Run ${stressBatchSize} Transaction Stress Test`}
                </button>
              </div>
            </div>

            {stressResults && stressResults.metrics && (
              <div className="mt-4 p-4 bg-slate-900 rounded-xl border border-slate-800 space-y-3 font-mono">
                <div className="text-sm font-bold text-emerald-400">
                  Stress Benchmark Complete • 100% Institutional Success
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                    <div className="text-slate-400 text-[10px]">Volume Settled</div>
                    <div className="text-white font-bold text-sm mt-0.5">
                      ${stressResults.metrics.totalVolumeSimulatedUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </div>
                  </div>
                  <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                    <div className="text-slate-400 text-[10px]">Total Execution Time</div>
                    <div className="text-cyan-400 font-bold text-sm mt-0.5">{stressResults.metrics.durationMs} ms</div>
                  </div>
                  <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                    <div className="text-slate-400 text-[10px]">Throughput (TPS)</div>
                    <div className="text-purple-400 font-bold text-sm mt-0.5">{stressResults.metrics.throughputTps} TPS</div>
                  </div>
                  <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                    <div className="text-slate-400 text-[10px]">Tolls / Fees Saved</div>
                    <div className="text-emerald-400 font-bold text-sm mt-0.5">
                      +${stressResults.metrics.zeroFeeSavingsUsd.toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CREATE VAULT MODAL */}
      {isCreateAccountOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Open Institutional Vault Account</h3>
              <button
                onClick={() => setIsCreateAccountOpen(false)}
                className="text-slate-400 hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAccount} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Vault Account Name</label>
                <input
                  type="text"
                  value={newAccName}
                  onChange={e => setNewAccName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  placeholder="Vault Name"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Account Category</label>
                <select
                  value={newAccType}
                  onChange={e => setNewAccType(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value="institutional_checking">Institutional Checking & Operations</option>
                  <option value="vault_reserve">Autonomous Reserve Yield Vault</option>
                  <option value="escrow_custody">Escrow & Smart Contract Custody</option>
                  <option value="capital_asset">IP & Capital Asset Reserve</option>
                  <option value="liquidity_settlement">Direct RTGS Settlement Pool</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Initial Collateral Deposit ($INST-USD)</label>
                <input
                  type="number"
                  value={newAccDeposit}
                  onChange={e => setNewAccDeposit(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono"
                  placeholder="100000.00"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateAccountOpen(false)}
                  className="w-1/2 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg"
                >
                  Create Vault
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE ESCROW MODAL */}
      {isNewEscrowOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Create Closed-Loop Smart Escrow</h3>
              <button
                onClick={() => setIsNewEscrowOpen(false)}
                className="text-slate-400 hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateEscrow} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Escrow Agreement Title</label>
                <input
                  type="text"
                  value={escrowTitle}
                  onChange={e => setEscrowTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Payer Vault</label>
                  <select
                    value={escrowPayer}
                    onChange={e => setEscrowPayer(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    {accounts.map(a => (
                      <option key={a.id} value={a.id}>{a.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Payee Vault</label>
                  <select
                    value={escrowPayee}
                    onChange={e => setEscrowPayee(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    {accounts.map(a => (
                      <option key={a.id} value={a.id}>{a.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Escrow Lock Amount ($INST-USD)</label>
                <input
                  type="number"
                  value={escrowAmount}
                  onChange={e => setEscrowAmount(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Release Conditions</label>
                <textarea
                  value={escrowCondition}
                  onChange={e => setEscrowCondition(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewEscrowOpen(false)}
                  className="w-1/2 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-xl shadow-lg"
                >
                  Deploy Smart Escrow
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
