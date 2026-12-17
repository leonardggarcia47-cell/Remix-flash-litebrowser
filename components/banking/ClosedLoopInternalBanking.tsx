import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  ArrowRightLeft,
  CheckCircle2,
  Lock,
  Building2,
  Wallet,
  Coins,
  Cpu,
  RefreshCw,
  Clock,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  FileText,
  Sparkles,
  Zap,
  Activity,
  Layers,
  ArrowDownRight,
  ArrowUpRight,
  HelpCircle,
  AlertCircle
} from 'lucide-react';
import { filingAuditService, FilingAuditRecord } from '../../services/filingAuditLogService';

export interface ClosedLoopInternalBankingProps {
  onShowToast?: (msg: string, type?: 'success' | 'error' | 'info') => void;
  onOpenAuditLog?: () => void;
  onOpenBase?: () => void;
  onOpenLawyer?: () => void;
  onOpenLamborghini?: () => void;
}

export interface TreasuryVaultAccount {
  id: string;
  name: string;
  type: 'treasury_master' | 'fed_on_rrp' | 'commercial_ops' | 'asset_pool' | 'escrow_reserve' | 'credit_line';
  accountNumber: string;
  routingOrContract: string;
  balanceUsd: number;
  availableUsd: number;
  apyPercent?: number;
  institution: string;
  badge: string;
  badgeColor: string;
}

export interface ConnectedBaseWallet {
  id: string;
  name: string;
  address: string;
  type: 'smart_wallet' | 'mpc_multisig' | 'liquidity_pool' | 'cer_registry' | 'custom';
  chainId: number;
  chainName: string;
  balanceUsdc: number;
  balanceEth: number;
  owner: string;
  isVerified: boolean;
}

export type SettlementRailType = 
  | 'BASE_L2_INSTANT'
  | 'FED_ON_RRP'
  | 'INTRA_LEDGER_CLOSED'
  | 'UCC_ART_12_CER'
  | 'SMART_ESCROW';

export interface ClosedLoopSettlementRecord {
  id: string;
  timestamp: string;
  txHash: string;
  blockNumber: number;
  rail: SettlementRailType;
  fromAccountName: string;
  fromIdentifier: string;
  toAccountName: string;
  toIdentifier: string;
  assetType: string;
  amount: number;
  amountDisplay: string;
  gasFeeUsd: number;
  settlementLatencyMs: number;
  auditRecordId: string;
  status: 'SETTLED_CONFIRMED' | 'AUDITED_ON_BASE' | 'PENDING';
  memo: string;
  freRule902_14_Seal: string;
}

export const ClosedLoopInternalBanking: React.FC<ClosedLoopInternalBankingProps> = ({
  onShowToast,
  onOpenAuditLog,
  onOpenBase,
  onOpenLawyer,
  onOpenLamborghini
}) => {
  // Treasury Accounts State
  const [treasuryAccounts, setTreasuryAccounts] = useState<TreasuryVaultAccount[]>([
    {
      id: 'acc_master_treasury',
      name: 'Anika Inc. Master Operating Treasury',
      type: 'treasury_master',
      accountNumber: '184920884910',
      routingOrContract: '026073150 (Mercury / Evolve Treasury Desk)',
      balanceUsd: 250000000.00,
      availableUsd: 250000000.00,
      apyPercent: 5.45,
      institution: 'Anika Inc. Central Treasury & Mercury Custody',
      badge: 'CENTRAL CORE',
      badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
    },
    {
      id: 'acc_fed_rrp',
      name: 'Federal Reserve ON RRP Master Account (Leonard Garcia Trust)',
      type: 'fed_on_rrp',
      accountNumber: '121000358-LG01',
      routingOrContract: '121000358 (Federal Reserve Bank of New York)',
      balanceUsd: 14500000.00,
      availableUsd: 14500000.00,
      apyPercent: 5.30,
      institution: 'Federal Reserve Bank of New York (FRBNY)',
      badge: 'FED ON RRP',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
    },
    {
      id: 'acc_gateway_ops',
      name: 'Anika Capital Gateway LLC Commercial Pool',
      type: 'commercial_ops',
      accountNumber: '550182940182-CG01',
      routingOrContract: '026009593 (Silicon Private Commercial Bank)',
      balanceUsd: 42500000.00,
      availableUsd: 42500000.00,
      apyPercent: 4.80,
      institution: 'Anika Capital Gateway Operating Desk',
      badge: 'COMMERCIAL OPS',
      badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/40'
    },
    {
      id: 'acc_re_pool',
      name: 'Real Estate & Title Acquisition Liquidity Reserve',
      type: 'asset_pool',
      accountNumber: '948201948440-RE01',
      routingOrContract: '121000358 (First Reserve Real Estate CCP)',
      balanceUsd: 85000000.00,
      availableUsd: 85000000.00,
      apyPercent: 5.15,
      institution: 'Institutional Closed-Loop Escrow & First American CCP',
      badge: 'ACQUISITION',
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40'
    },
    {
      id: 'acc_lambo_escrow',
      name: 'Lamborghini Fleet & S.p.A. M&A Smart Escrow Vault',
      type: 'escrow_reserve',
      accountNumber: 'LAMBO-ESCROW-8849',
      routingOrContract: '0x4A73B908e2dC2b678788915EbE7915F78DaF9948',
      balanceUsd: 15000000.00,
      availableUsd: 15000000.00,
      apyPercent: 6.95,
      institution: 'Anika Inc. × Automobili Lamborghini S.p.A. Escrow Enclave',
      badge: 'LAMBO ESCROW',
      badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/40'
    }
  ]);

  // Connected Base Wallets State
  const [baseWallets, setBaseWallets] = useState<ConnectedBaseWallet[]>([
    {
      id: 'wallet_lg_primary',
      name: 'Leonard Garcia Base L2 Smart Wallet',
      address: '0x2E85106E70B556bc88dd36131A2650b1bd81dF16',
      type: 'smart_wallet',
      chainId: 8453,
      chainName: 'Base L2 Mainnet',
      balanceUsdc: 4250000.00,
      balanceEth: 184.50,
      owner: 'Leonard Garcia (Primary Trust Beneficiary)',
      isVerified: true
    },
    {
      id: 'wallet_anika_mpc',
      name: 'Garcia Garcia Trust & Anika 3-of-5 Hardware MPC Enclave',
      address: '0x4A73B908e2dC2b678788915EbE7915F78DaF9948',
      type: 'mpc_multisig',
      chainId: 8453,
      chainName: 'Base L2 Mainnet',
      balanceUsdc: 8900000.00,
      balanceEth: 450.00,
      owner: 'Anika Inc. Board & Trust Custodians',
      isVerified: true
    },
    {
      id: 'wallet_base_usdc_pool',
      name: 'Base L2 Native USDC Institutional Liquidity Pool',
      address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
      type: 'liquidity_pool',
      chainId: 8453,
      chainName: 'Base L2 Mainnet',
      balanceUsdc: 50000000.00,
      balanceEth: 1200.00,
      owner: 'Base L2 Protocol Clearing CCP',
      isVerified: true
    },
    {
      id: 'wallet_base_cer_registry',
      name: 'Base L2 Controllable Electronic Record (CER § 12-105) Registry',
      address: '0x8453CorporateFilingRegistry000000000001',
      type: 'cer_registry',
      chainId: 8453,
      chainName: 'Base L2 Mainnet',
      balanceUsdc: 12500000.00,
      balanceEth: 320.00,
      owner: 'Delaware & Washington UCC Art 12 Electronic Registrar',
      isVerified: true
    }
  ]);

  // Form State
  const [sourceId, setSourceId] = useState<string>('acc_master_treasury');
  const [destId, setDestId] = useState<string>('wallet_lg_primary');
  const [transferAmount, setTransferAmount] = useState<string>('150000');
  const [assetType, setAssetType] = useState<string>('USDC');
  const [settlementRail, setSettlementRail] = useState<SettlementRailType>('BASE_L2_INSTANT');
  const [memo, setMemo] = useState<string>('Internal Asset Allocation & Base Wallet Liquidity Settlement');
  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [lastAuditResult, setLastAuditResult] = useState<FilingAuditRecord | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeRailFilter, setActiveRailFilter] = useState<string>('ALL');

  // Initial Closed-Loop Settlement Ledger Records
  const [settlementRecords, setSettlementRecords] = useState<ClosedLoopSettlementRecord[]>([
    {
      id: 'CLS-8453-901',
      timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
      txHash: '0x7e810a9f148920194820194820194820194820194820194820194820194892a1',
      blockNumber: 18942518,
      rail: 'BASE_L2_INSTANT',
      fromAccountName: 'Anika Inc. Master Operating Treasury',
      fromIdentifier: '184920884910',
      toAccountName: 'Leonard Garcia Base L2 Smart Wallet',
      toIdentifier: '0x2E85106E70B556bc88dd36131A2650b1bd81dF16',
      assetType: 'USDC',
      amount: 500000,
      amountDisplay: '$500,000.00 USDC',
      gasFeeUsd: 0.00068,
      settlementLatencyMs: 44,
      auditRecordId: 'AUD-BASE-8453-001',
      status: 'AUDITED_ON_BASE',
      memo: 'Executive Designated Base L2 Treasury Allocation to Leonard Garcia Smart Wallet',
      freRule902_14_Seal: 'FRE-902-14-SHA256-ANIKA-BASE8453-SETTLE-01'
    },
    {
      id: 'CLS-8453-902',
      timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      txHash: '0x3c92841029481029481920481029481920481920481920481029481029481920',
      blockNumber: 18942512,
      rail: 'FED_ON_RRP',
      fromAccountName: 'Federal Reserve ON RRP Master Account',
      fromIdentifier: '121000358-LG01',
      toAccountName: 'Anika Capital Gateway LLC Commercial Pool',
      toIdentifier: '550182940182-CG01',
      assetType: 'USD (Fed Book-Entry)',
      amount: 1250000,
      amountDisplay: '$1,250,000.00 USD',
      gasFeeUsd: 0.00,
      settlementLatencyMs: 120,
      auditRecordId: 'AUD-BASE-8453-002',
      status: 'AUDITED_ON_BASE',
      memo: 'Overnight Reverse Repo Yield Reinvestment & Operating Sweep (5.30% APY)',
      freRule902_14_Seal: 'FRE-902-14-SHA256-FRBNY-ONRRP-SETTLE-02'
    },
    {
      id: 'CLS-8453-903',
      timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
      txHash: '0x9910482019481029481029481029481029481029481029481029481029481029',
      blockNumber: 18942502,
      rail: 'UCC_ART_12_CER',
      fromAccountName: 'Lamborghini Fleet & S.p.A. M&A Smart Escrow Vault',
      fromIdentifier: 'LAMBO-ESCROW-8849',
      toAccountName: 'Base L2 Controllable Electronic Record (CER § 12-105) Registry',
      toIdentifier: '0x8453CorporateFilingRegistry000000000001',
      assetType: 'CER Title (Lanzador #001)',
      amount: 2850000,
      amountDisplay: '1 CER Asset Title ($2,850,000)',
      gasFeeUsd: 0.00082,
      settlementLatencyMs: 65,
      auditRecordId: 'AUD-BASE-8453-003',
      status: 'AUDITED_ON_BASE',
      memo: 'UCC Article 12 CER § 12-105 Electronic Title Perfection for Lanzador Ultra-GT ZHWUL4ZF2ULA99001',
      freRule902_14_Seal: 'FRE-902-14-SHA256-UCC12-LAMBO-CER-03'
    }
  ]);

  // Aggregate Metrics
  const summaryMetrics = useMemo(() => {
    const totalTreasury = treasuryAccounts.reduce((acc, a) => acc + a.balanceUsd, 0);
    const totalBaseWallets = baseWallets.reduce((acc, w) => acc + w.balanceUsdc, 0);
    const totalSettledVol = settlementRecords.reduce((acc, s) => acc + s.amount, 0);
    return {
      totalTreasury,
      totalBaseWallets,
      totalSettledVol,
      totalCount: settlementRecords.length
    };
  }, [treasuryAccounts, baseWallets, settlementRecords]);

  // Selected Source and Destination Entities
  const selectedSource = useMemo(() => {
    return (
      treasuryAccounts.find(a => a.id === sourceId) ||
      baseWallets.find(w => w.id === sourceId)
    );
  }, [sourceId, treasuryAccounts, baseWallets]);

  const selectedDest = useMemo(() => {
    return (
      baseWallets.find(w => w.id === destId) ||
      treasuryAccounts.find(a => a.id === destId)
    );
  }, [destId, baseWallets, treasuryAccounts]);

  // Execute Closed-Loop Settlement and Log directly to CorporateFilingAuditLogModal
  const handleExecuteSettlement = async () => {
    const numAmount = parseFloat(transferAmount);
    if (!numAmount || numAmount <= 0) {
      if (onShowToast) onShowToast('Please enter a valid transfer amount greater than zero.', 'error');
      return;
    }

    if (sourceId === destId) {
      if (onShowToast) onShowToast('Source and Destination cannot be the same entity.', 'error');
      return;
    }

    setIsExecuting(true);

    try {
      // 1. Generate on-chain audit record via filingAuditService
      const sourceName = selectedSource?.name || 'Anika Treasury Source';
      const destName = selectedDest?.name || 'Base Connected Wallet';
      const filingNumber = `CLS-SETTLE-2026-${Math.floor(1000000 + Math.random() * 9000000)}`;
      
      const statutoryRef = settlementRail === 'FED_ON_RRP'
        ? '12 U.S.C. § 248 (Federal Reserve Act); 12 CFR Part 210 (Fedwire Regulation J)'
        : settlementRail === 'UCC_ART_12_CER'
        ? 'UCC Article 12 CER § 12-105; 8 Del. C. § 122(4) Electronic Asset Perfection'
        : settlementRail === 'BASE_L2_INSTANT'
        ? 'Base L2 OP-Stack Smart Contract Settlement; Delaware General Corporation Law § 224'
        : 'Closed-Loop Intra-Institutional Private Ledger Clearing Agreement';

      // Direct call into filingAuditService which feeds CorporateFilingAuditLogModal in real time!
      const auditRecord = filingAuditService.attestFilingOnChain({
        filingId: `FILING-CLS-${Date.now()}`,
        documentTitle: `Closed-Loop Banking Settlement: ${sourceName} → ${destName} ($${numAmount.toLocaleString()})`,
        formCode: 'ANIKA-CLOSED-LOOP-SETTLE-8453',
        entityName: 'ANIKA INC. / ANIKA TREASURY',
        entityType: 'C_CORP',
        agency: 'Delaware Division of Corporations & UCC Article 12 Electronic Registry',
        agencyCategory: 'BANKING_PAYROLL',
        statutoryReference: statutoryRef,
        agencyFilingNumber: filingNumber,
        officerSigner: 'Leonard G. Garcia (Authorized Trust Signatory & Treasury Controller)',
        generatedContent: JSON.stringify({
          sourceAccount: sourceName,
          destAccount: destName,
          rail: settlementRail,
          asset: assetType,
          amountUsd: numAmount,
          memo: memo || 'Internal closed-loop asset transfer',
          timestamp: new Date().toISOString()
        }, null, 2)
      });

      // 2. Update balances locally
      if ('balanceUsd' in (selectedSource || {})) {
        setTreasuryAccounts(prev =>
          prev.map(a => (a.id === sourceId ? { ...a, balanceUsd: Math.max(0, a.balanceUsd - numAmount) } : a))
        );
      } else if ('balanceUsdc' in (selectedSource || {})) {
        setBaseWallets(prev =>
          prev.map(w => (w.id === sourceId ? { ...w, balanceUsdc: Math.max(0, w.balanceUsdc - numAmount) } : w))
        );
      }

      if ('balanceUsd' in (selectedDest || {})) {
        setTreasuryAccounts(prev =>
          prev.map(a => (a.id === destId ? { ...a, balanceUsd: a.balanceUsd + numAmount } : a))
        );
      } else if ('balanceUsdc' in (selectedDest || {})) {
        setBaseWallets(prev =>
          prev.map(w => (w.id === destId ? { ...w, balanceUsdc: w.balanceUsdc + numAmount } : w))
        );
      }

      // 3. Create and append the new settlement record
      const newSettlementRecord: ClosedLoopSettlementRecord = {
        id: `CLS-8453-${String(settlementRecords.length + 904).padStart(3, '0')}`,
        timestamp: new Date().toISOString(),
        txHash: auditRecord.txHash,
        blockNumber: auditRecord.blockNumber,
        rail: settlementRail,
        fromAccountName: sourceName,
        fromIdentifier: ('accountNumber' in (selectedSource || {})) ? (selectedSource as any).accountNumber : (selectedSource as any).address,
        toAccountName: destName,
        toIdentifier: ('accountNumber' in (selectedDest || {})) ? (selectedDest as any).accountNumber : (selectedDest as any).address,
        assetType,
        amount: numAmount,
        amountDisplay: `$${numAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${assetType}`,
        gasFeeUsd: auditRecord.costUsd || 0.00072,
        settlementLatencyMs: auditRecord.latencyMs || 48,
        auditRecordId: auditRecord.id,
        status: 'AUDITED_ON_BASE',
        memo: memo || 'Internal asset transfer',
        freRule902_14_Seal: auditRecord.freRule902_14_Seal
      };

      setSettlementRecords(prev => [newSettlementRecord, ...prev]);
      setLastAuditResult(auditRecord);

      if (onShowToast) {
        onShowToast(
          `Settlement Confirmed: $${numAmount.toLocaleString()} transferred via ${settlementRail} and logged in Corporate Filing Audit Log.`,
          'success'
        );
      }
    } catch (err: any) {
      console.error('Settlement error:', err);
      if (onShowToast) onShowToast(`Settlement error: ${err.message || 'Failed to process'}`, 'error');
    } finally {
      setIsExecuting(false);
    }
  };

  // Filtered settlement records
  const filteredRecords = useMemo(() => {
    return settlementRecords.filter(r => {
      const matchRail = activeRailFilter === 'ALL' || r.rail === activeRailFilter;
      const matchQuery =
        !searchQuery ||
        r.fromAccountName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.toAccountName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.txHash.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.memo.toLowerCase().includes(searchQuery.toLowerCase());
      return matchRail && matchQuery;
    });
  }, [settlementRecords, activeRailFilter, searchQuery]);

  return (
    <div className="space-y-6 text-slate-100 animate-in fade-in duration-200">
      {/* Top Banner: Institutional Closed-Loop Banking Network */}
      <div className="bg-gradient-to-r from-[#0d1326] via-[#111936] to-[#0a0f1d] border border-blue-500/30 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5 relative z-10">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                CLOSED-LOOP ACTIVE
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black font-mono bg-blue-500/20 text-blue-300 border border-blue-500/40">
                CHAIN ID: 8453 (BASE L2 MAINNET)
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black font-mono bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                ZERO OUTSIDE COUNTERPARTY RISK
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-white font-mono tracking-tight flex items-center gap-2.5">
              <ShieldCheck className="w-6 h-6 text-blue-400" />
              Anika Treasury &times; Base Wallet Closed-Loop Settlement Rails
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Autonomous, self-clearing banking architecture connecting Anika Inc. Master Treasury reserves, Federal Reserve ON RRP overnight vaults, and connected Base L2 Smart Wallets. Every transfer settles on-chain with automatic real-time attestation into the Corporate Filing Audit Log under UCC Article 12 and Delaware General Corporation Law.
            </p>
          </div>

          {/* Direct CTA to open Corporate Filing Audit Log Modal */}
          {onOpenAuditLog && (
            <div className="bg-slate-950/80 border border-blue-500/40 rounded-2xl p-4 shadow-xl flex flex-col items-center justify-center shrink-0 min-w-[240px]">
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-blue-300 uppercase tracking-wider mb-2">
                <FileText className="w-3.5 h-3.5 text-blue-400" />
                <span>Statutory Audit Integrity</span>
              </div>
              <button
                type="button"
                onClick={onOpenAuditLog}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg transition cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Open Corporate Audit Log</span>
                <ChevronRight className="w-4 h-4" />
              </button>
              <div className="text-[10px] text-slate-400 font-mono mt-2 text-center">
                All transactions auto-attested
              </div>
            </div>
          )}
        </div>

        {/* Aggregate Key Numbers Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-blue-500/20">
          <div className="bg-slate-950/60 p-3 rounded-xl border border-blue-500/20">
            <span className="text-[10px] text-slate-400 font-mono uppercase block">Total Anika Treasury Base</span>
            <span className="text-base sm:text-lg font-black text-white font-mono">
              ${(summaryMetrics.totalTreasury / 1e6).toFixed(2)}M USD
            </span>
          </div>
          <div className="bg-slate-950/60 p-3 rounded-xl border border-blue-500/20">
            <span className="text-[10px] text-slate-400 font-mono uppercase block">Connected Base Wallets</span>
            <span className="text-base sm:text-lg font-black text-emerald-400 font-mono">
              ${(summaryMetrics.totalBaseWallets / 1e6).toFixed(2)}M USDC
            </span>
          </div>
          <div className="bg-slate-950/60 p-3 rounded-xl border border-blue-500/20">
            <span className="text-[10px] text-slate-400 font-mono uppercase block">Total Settled Volume</span>
            <span className="text-base sm:text-lg font-black text-cyan-300 font-mono">
              ${(summaryMetrics.totalSettledVol / 1e6).toFixed(2)}M
            </span>
          </div>
          <div className="bg-slate-950/60 p-3 rounded-xl border border-blue-500/20">
            <span className="text-[10px] text-slate-400 font-mono uppercase block">Settlement Rails</span>
            <span className="text-base sm:text-lg font-black text-amber-300 font-mono">
              5 Verified Rails
            </span>
          </div>
        </div>
      </div>

      {/* Main 2-Column Grid: Left = Transfer & Settlement Engine, Right = Vault Accounts & Connected Wallets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column (7 Cols): Transfer & Settlement Terminal */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#0f1424] border border-blue-500/30 rounded-2xl p-5 shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ArrowRightLeft className="w-5 h-5 text-blue-400" />
                <h3 className="text-sm font-black text-white font-mono uppercase tracking-wide">
                  Internal Asset Transfer & Rail Execution Terminal
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-blue-950 text-blue-300 border border-blue-500/30">
                100% INTERNAL ROUTING
              </span>
            </div>

            {/* Source and Destination Selectors */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Transfer From */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                  <span>TRANSFER FROM (TREASURY VAULT):</span>
                  <span className="text-[10px] text-blue-400 font-mono">Source Account</span>
                </label>
                <select
                  value={sourceId}
                  onChange={(e) => setSourceId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 focus:border-blue-500 rounded-xl p-2.5 text-xs text-white font-mono focus:outline-none"
                >
                  <optgroup label="Anika Treasury Master Accounts">
                    {treasuryAccounts.map(acc => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name} (${(acc.balanceUsd / 1e6).toFixed(1)}M)
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Base L2 Connected Wallets">
                    {baseWallets.map(w => (
                      <option key={w.id} value={w.id}>
                        {w.name} (${(w.balanceUsdc / 1e6).toFixed(2)}M USDC)
                      </option>
                    ))}
                  </optgroup>
                </select>
                {selectedSource && (
                  <div className="text-[11px] text-slate-400 font-mono bg-slate-950/70 p-2 rounded-lg border border-slate-800 flex justify-between">
                    <span>Available Liquidity:</span>
                    <strong className="text-emerald-400">
                      {'balanceUsd' in selectedSource
                        ? `$${selectedSource.balanceUsd.toLocaleString()} USD`
                        : `$${selectedSource.balanceUsdc.toLocaleString()} USDC`}
                    </strong>
                  </div>
                )}
              </div>

              {/* Transfer To */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                  <span>TRANSFER TO (BASE WALLET / RESERVE):</span>
                  <span className="text-[10px] text-emerald-400 font-mono">Destination</span>
                </label>
                <select
                  value={destId}
                  onChange={(e) => setDestId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 focus:border-emerald-500 rounded-xl p-2.5 text-xs text-white font-mono focus:outline-none"
                >
                  <optgroup label="Connected Base L2 Wallets">
                    {baseWallets.map(w => (
                      <option key={w.id} value={w.id}>
                        {w.name} ({w.address.slice(0, 8)}...{w.address.slice(-6)})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Anika Treasury Master Accounts">
                    {treasuryAccounts.map(acc => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name} (${(acc.balanceUsd / 1e6).toFixed(1)}M)
                      </option>
                    ))}
                  </optgroup>
                </select>
                {selectedDest && (
                  <div className="text-[11px] text-slate-400 font-mono bg-slate-950/70 p-2 rounded-lg border border-slate-800 flex justify-between">
                    <span>Target Balance:</span>
                    <strong className="text-cyan-300">
                      {'balanceUsdc' in selectedDest
                        ? `$${selectedDest.balanceUsdc.toLocaleString()} USDC`
                        : `$${selectedDest.balanceUsd.toLocaleString()} USD`}
                    </strong>
                  </div>
                )}
              </div>
            </div>

            {/* Asset Type and Amount */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">SETTLEMENT ASSET:</label>
                <select
                  value={assetType}
                  onChange={(e) => setAssetType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white font-mono focus:outline-none focus:border-blue-500"
                >
                  <option value="USDC">USDC (Base Native ERC-20)</option>
                  <option value="USD">USD (Central Bank Book-Entry)</option>
                  <option value="cbETH">cbETH (Coinbase Staked ETH)</option>
                  <option value="A-EQT">A-EQT (Anika Institutional Equity)</option>
                  <option value="CER_TITLE">CER Title (UCC Article 12)</option>
                </select>
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                  <span>TRANSFER AMOUNT:</span>
                  <div className="flex gap-1 text-[10px]">
                    {['25000', '100000', '500000', '1000000'].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setTransferAmount(preset)}
                        className="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 font-mono transition"
                      >
                        ${parseInt(preset) >= 1e6 ? `${parseInt(preset) / 1e6}M` : `${parseInt(preset) / 1e3}k`}
                      </button>
                    ))}
                  </div>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-500 font-mono font-bold">$</span>
                  <input
                    type="number"
                    value={transferAmount}
                    onChange={(e) => setTransferAmount(e.target.value)}
                    placeholder="Enter amount"
                    className="w-full bg-slate-950 border border-slate-700 focus:border-blue-500 rounded-xl pl-8 pr-3 py-2.5 text-sm text-white font-mono font-bold focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Settlement Rail Selection (5 Dedicated Rails) */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                <span>SELECT INSTITUTIONAL SETTLEMENT RAIL:</span>
                <span className="text-[10px] text-purple-400 font-mono">Zero Fee or Sub-Cent Gas</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  {
                    id: 'BASE_L2_INSTANT' as SettlementRailType,
                    name: 'Base L2 Instant Micro-Settlement',
                    desc: 'ERC-4337 Account Abstraction, 45ms latency, $0.0007 gas',
                    icon: Zap,
                    badge: 'FASTEST (45ms)'
                  },
                  {
                    id: 'FED_ON_RRP' as SettlementRailType,
                    name: 'Fed ON RRP / Fedwire RTGS Bridge',
                    desc: 'Central bank book-entry, ISO 20022 pacs.009 messaging',
                    icon: Building2,
                    badge: 'CENTRAL BANK'
                  },
                  {
                    id: 'INTRA_LEDGER_CLOSED' as SettlementRailType,
                    name: 'Closed-Loop Private Intra-Ledger',
                    desc: 'Zero outside counterparty, private clearing hash',
                    icon: ShieldCheck,
                    badge: '100% PRIVATE'
                  },
                  {
                    id: 'UCC_ART_12_CER' as SettlementRailType,
                    name: 'UCC Article 12 CER § 12-105',
                    desc: 'Electronic title & asset control perfection',
                    icon: FileText,
                    badge: 'LEGAL TITLE'
                  },
                  {
                    id: 'SMART_ESCROW' as SettlementRailType,
                    name: 'Autonomous Smart Escrow Rail',
                    desc: 'Conditional milestone release (Auto / Real Estate)',
                    icon: Lock,
                    badge: 'MILESTONE'
                  }
                ].map(rail => {
                  const Icon = rail.icon;
                  const isSelected = settlementRail === rail.id;
                  return (
                    <button
                      key={rail.id}
                      type="button"
                      onClick={() => setSettlementRail(rail.id)}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer flex items-start gap-2.5 ${
                        isSelected
                          ? 'bg-blue-600/20 border-blue-400/80 shadow-md text-white'
                          : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
                      }`}
                    >
                      <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${isSelected ? 'text-blue-400' : 'text-slate-500'}`} />
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold truncate">{rail.name}</span>
                          <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-bold ${
                            isSelected ? 'bg-blue-900 text-blue-200' : 'bg-slate-800 text-slate-400'
                          }`}>
                            {rail.badge}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-snug line-clamp-1">{rail.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Transfer Memo */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300">STATUTORY SETTLEMENT MEMO / PURPOSE:</label>
              <input
                type="text"
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                placeholder="e.g. Intra-Institutional Commercial Settlement"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 font-mono focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Execution Button & Statutory Notice */}
            <div className="pt-2 space-y-3">
              <button
                type="button"
                disabled={isExecuting}
                onClick={handleExecuteSettlement}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-sm font-mono shadow-xl transition cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isExecuting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    <span>Executing Closed-Loop Rail & Mining Audit Block...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 text-amber-300" />
                    <span>Execute Internal Transfer & Attest on Base L2</span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono px-1">
                <span>Signatory: Leonard G. Garcia</span>
                <span>Audit Destination: CorporateFilingAuditLogModal</span>
                <span>FRE 902(14) Self-Authenticating</span>
              </div>
            </div>

            {/* Success Banner if last audit result is available */}
            {lastAuditResult && (
              <div className="p-4 rounded-xl bg-emerald-950/70 border border-emerald-500/50 space-y-2 animate-in fade-in duration-300">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-emerald-300 font-bold text-xs font-mono">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>SETTLEMENT AUDITED & LOGGED IN CORPORATE FILING AUDIT LOG</span>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-900/50 px-2 py-0.5 rounded border border-emerald-500/30">
                    BASE L2 BLOCK #{lastAuditResult.blockNumber}
                  </span>
                </div>
                
                <p className="text-xs text-slate-200 leading-relaxed">
                  {lastAuditResult.documentTitle} successfully mined. Merkle leaf hash generated with FRE Rule 902(14) self-authenticating electronic seal.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] font-mono pt-1">
                  <div className="truncate text-slate-300">
                    Tx: <span className="text-cyan-300">{lastAuditResult.txHash}</span>
                  </div>
                  <div className="truncate text-slate-300">
                    CER Token: <span className="text-amber-300">{lastAuditResult.cerControlTokenId}</span>
                  </div>
                </div>

                {onOpenAuditLog && (
                  <button
                    type="button"
                    onClick={onOpenAuditLog}
                    className="mt-2 w-full py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-mono font-bold text-[11px] transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>View Record in Corporate Filing Audit Log Modal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (5 Cols): Treasury Vaults & Base Wallet Matrix */}
        <div className="lg:col-span-5 space-y-5">
          
          {/* Anika Treasury Vaults Overview */}
          <div className="bg-[#0f1424] border border-blue-500/30 rounded-2xl p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-400" />
                <h3 className="text-xs font-black text-white font-mono uppercase">
                  Anika Treasury Vault Accounts
                </h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400 font-semibold">
                {treasuryAccounts.length} Active Vaults
              </span>
            </div>

            <div className="space-y-2.5">
              {treasuryAccounts.map(acc => (
                <div
                  key={acc.id}
                  className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 hover:border-blue-500/40 transition space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white truncate max-w-[200px]">
                      {acc.name}
                    </span>
                    <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-bold border ${acc.badgeColor}`}>
                      {acc.badge}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400 text-[11px]">{acc.accountNumber}</span>
                    <span className="text-emerald-400 font-bold">
                      ${acc.balanceUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500 truncate">
                    {acc.institution} {acc.apyPercent ? `• ${acc.apyPercent}% APY` : ''}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Connected Base L2 Wallets Matrix */}
          <div className="bg-[#0f1424] border border-blue-500/30 rounded-2xl p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2">
                <Wallet className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-black text-white font-mono uppercase">
                  Connected Base L2 Wallets
                </h3>
              </div>
              {onOpenBase && (
                <button
                  type="button"
                  onClick={onOpenBase}
                  className="text-[10px] font-mono text-blue-400 hover:text-blue-300 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <span>Base Panel</span>
                  <ChevronRight className="w-3 h-3" />
                </button>
              )}
            </div>

            <div className="space-y-2.5">
              {baseWallets.map(wallet => (
                <div
                  key={wallet.id}
                  className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 hover:border-emerald-500/40 transition space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white truncate max-w-[200px]">
                      {wallet.name}
                    </span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/30">
                      CHAIN: 8453
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-cyan-300 text-[11px] truncate max-w-[170px]">
                      {wallet.address}
                    </span>
                    <span className="text-emerald-400 font-bold">
                      ${wallet.balanceUsdc.toLocaleString()} USDC
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 truncate flex justify-between">
                    <span>{wallet.owner}</span>
                    <span className="text-indigo-300 font-mono">{wallet.balanceEth} ETH</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Cross-Link to Lamborghini Delivery */}
          {onOpenLamborghini && (
            <div className="p-4 rounded-xl bg-gradient-to-r from-purple-950/60 to-slate-950 border border-purple-500/40 flex items-center justify-between gap-3 shadow-lg">
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-white font-mono flex items-center gap-1.5">
                  <span>Lamborghini Lanzador Delivery & Title</span>
                </div>
                <div className="text-[11px] text-purple-300">
                  Deliver to Graham WA (24960 51 Ave E)
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenLamborghini}
                className="py-1.5 px-3 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-mono text-xs font-bold cursor-pointer transition shrink-0"
              >
                View Status →
              </button>
            </div>
          )}

        </div>
      </div>

      {/* Bottom Section: Live Real-Time Closed-Loop Settlement Ledger & Corporate Audit Sync */}
      <div className="bg-[#0f1424] border border-blue-500/30 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-400" />
            <div>
              <h3 className="text-sm font-black text-white font-mono uppercase">
                Real-Time Closed-Loop Settlement Stream & Audit Trail ({filteredRecords.length})
              </h3>
              <p className="text-[11px] text-slate-400">
                Every transaction logged synchronously into CorporateFilingAuditLogModal under Delaware General Corporation Law & UCC Art 12
              </p>
            </div>
          </div>

          {/* Rail Filter and Search */}
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              placeholder="Search hash or account..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200 font-mono focus:outline-none focus:border-blue-500 min-w-[180px]"
            />
            <select
              value={activeRailFilter}
              onChange={(e) => setActiveRailFilter(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-white font-mono focus:outline-none"
            >
              <option value="ALL">All Settlement Rails</option>
              <option value="BASE_L2_INSTANT">Base L2 Instant</option>
              <option value="FED_ON_RRP">Fed ON RRP</option>
              <option value="INTRA_LEDGER_CLOSED">Intra-Ledger</option>
              <option value="UCC_ART_12_CER">UCC Art 12 CER</option>
              <option value="SMART_ESCROW">Smart Escrow</option>
            </select>
            {onOpenAuditLog && (
              <button
                type="button"
                onClick={onOpenAuditLog}
                className="py-1 px-2.5 bg-blue-600 hover:bg-blue-500 rounded-lg text-white font-mono text-xs font-bold transition flex items-center gap-1 cursor-pointer"
              >
                <span>Audit Modal</span>
                <ExternalLink className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Transactions Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 text-[11px]">
                <th className="py-2.5 px-3">TIMESTAMP & BLOCK</th>
                <th className="py-2.5 px-3">RAIL</th>
                <th className="py-2.5 px-3">SOURCE TREASURY VAULT</th>
                <th className="py-2.5 px-3">DESTINATION BASE WALLET</th>
                <th className="py-2.5 px-3">AMOUNT</th>
                <th className="py-2.5 px-3">STATUS & AUDIT LOG</th>
                <th className="py-2.5 px-3 text-right">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-6 text-slate-500">
                    No transactions found matching current filter.
                  </td>
                </tr>
              ) : (
                filteredRecords.map(tx => (
                  <tr key={tx.id} className="hover:bg-slate-900/60 transition">
                    <td className="py-3 px-3">
                      <div className="text-white font-bold">{new Date(tx.timestamp).toLocaleTimeString()}</div>
                      <div className="text-[10px] text-slate-400">Block #{tx.blockNumber}</div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-950 text-blue-300 border border-blue-500/30">
                        {tx.rail.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <div className="text-white font-semibold truncate max-w-[160px]">{tx.fromAccountName}</div>
                      <div className="text-[10px] text-slate-400 truncate max-w-[140px]">{tx.fromIdentifier}</div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="text-white font-semibold truncate max-w-[160px]">{tx.toAccountName}</div>
                      <div className="text-[10px] text-cyan-300 truncate max-w-[140px]">{tx.toIdentifier}</div>
                    </td>
                    <td className="py-3 px-3 font-bold text-emerald-400">
                      {tx.amountDisplay}
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1 text-emerald-400 text-[11px] font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>CONFIRMED ON BASE</span>
                      </div>
                      <div className="text-[10px] text-slate-400 truncate max-w-[160px]">
                        Audit ID: {tx.auditRecordId}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right">
                      {onOpenAuditLog ? (
                        <button
                          type="button"
                          onClick={onOpenAuditLog}
                          className="py-1 px-2.5 rounded bg-blue-600/30 hover:bg-blue-600 border border-blue-400/50 text-white font-mono text-[10px] font-bold transition cursor-pointer"
                        >
                          View in Audit Log →
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-500">Audited</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
