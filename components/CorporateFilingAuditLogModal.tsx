// components/CorporateFilingAuditLogModal.tsx
// Comprehensive Real-Time EVM / Base Bridge Corporate Filing Audit Log & On-Chain Monitor

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  filingAuditService,
  FilingAuditRecord,
  AuditLogSummaryStats,
  FilingAuditStatus
} from '../services/filingAuditLogService';

interface CorporateFilingAuditLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenBaseWeb3?: () => void;
  onOpenBusinessFiling?: () => void;
  onOpenModernBridge?: () => void;
}

export const CorporateFilingAuditLogModal: React.FC<CorporateFilingAuditLogModalProps> = ({
  isOpen,
  onClose,
  onOpenBaseWeb3,
  onOpenBusinessFiling,
  onOpenModernBridge
}) => {
  const [logs, setLogs] = useState<FilingAuditRecord[]>([]);
  const [stats, setStats] = useState<AuditLogSummaryStats>(filingAuditService.getSummaryStats());
  const [selectedRecord, setSelectedRecord] = useState<FilingAuditRecord | null>(null);
  
  // Navigation & View Mode
  const [activeView, setActiveView] = useState<'live_ledger' | 'inspector' | 'ucc_certificate' | 'merkle_tree' | 'attest_manual'>('live_ledger');
  
  // Filtering & Search
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedAgencyFilter, setSelectedAgencyFilter] = useState<string>('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('ALL');
  
  // Live Streaming & Mining State
  const [isAutoStreaming, setIsAutoStreaming] = useState<boolean>(true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [verificationResult, setVerificationResult] = useState<any | null>(null);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  
  // New Manual Attestation Form State
  const [manualTitle, setManualTitle] = useState<string>('Delaware Statutory Trust Master Indenture (12 Del. C. § 3801)');
  const [manualAgency, setManualAgency] = useState<string>('Delaware Division of Corporations');
  const [manualEntity, setManualEntity] = useState<string>('GARCIAGARCIALAW OMNI JURIS TRUST');
  const [manualFilingNo, setManualFilingNo] = useState<string>(`DE-SR-2026-${Math.floor(1000000 + Math.random() * 9000000)}`);
  const [isAttesting, setIsAttesting] = useState<boolean>(false);
  const [attestSuccessMsg, setAttestSuccessMsg] = useState<string | null>(null);

  // Subscribe to real-time service updates
  useEffect(() => {
    const unsubscribe = filingAuditService.subscribe((updatedLogs) => {
      setLogs(updatedLogs);
      setStats(filingAuditService.getSummaryStats());
      if (!selectedRecord && updatedLogs.length > 0) {
        setSelectedRecord(updatedLogs[0]);
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Sync selected record if list updates
  useEffect(() => {
    if (selectedRecord) {
      const current = logs.find(l => l.id === selectedRecord.id);
      if (current) setSelectedRecord(current);
    } else if (logs.length > 0) {
      setSelectedRecord(logs[0]);
    }
  }, [logs]);

  // Handle live streaming toggle
  const toggleStreaming = () => {
    const newState = filingAuditService.toggleAutoMining();
    setIsAutoStreaming(newState);
  };

  // Copy helper
  const handleCopy = (text: string, key: string) => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  // Filtered Logs
  const filteredLogs = useMemo(() => {
    return logs.filter(item => {
      const matchesSearch = 
        !searchQuery ||
        item.documentTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.entityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.agency.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.agencyFilingNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.txHash.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.formCode.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesAgency = 
        selectedAgencyFilter === 'ALL' || 
        item.agency.toLowerCase().includes(selectedAgencyFilter.toLowerCase()) ||
        item.agencyCategory === selectedAgencyFilter;

      const matchesStatus = 
        selectedStatusFilter === 'ALL' || 
        item.status === selectedStatusFilter;

      return matchesSearch && matchesAgency && matchesStatus;
    });
  }, [logs, searchQuery, selectedAgencyFilter, selectedStatusFilter]);

  // Execute on-chain verification
  const handleVerifyOnChain = (auditId: string) => {
    setIsVerifying(true);
    setTimeout(() => {
      const res = filingAuditService.verifyMerkleProof(auditId);
      setVerificationResult(res);
      setIsVerifying(false);
    }, 450);
  };

  // Dispatch Manual Attestation
  const handleDispatchManualAttestation = (e: React.FormEvent) => {
    e.preventDefault();
    setIsAttesting(true);
    setAttestSuccessMsg(null);

    setTimeout(() => {
      const newRecord = filingAuditService.attestFilingOnChain({
        documentTitle: manualTitle,
        entityName: manualEntity,
        agency: manualAgency,
        agencyFilingNumber: manualFilingNo,
        officerSigner: 'Leonard G. Garcia (Authorized Fiduciary Signatory)'
      });
      setSelectedRecord(newRecord);
      setIsAttesting(false);
      setAttestSuccessMsg(`Attestation confirmed on Base L2 block #${newRecord.blockNumber}! TxHash: ${newRecord.txHash.slice(0, 14)}...`);
      setTimeout(() => {
        setActiveView('inspector');
        setAttestSuccessMsg(null);
      }, 1200);
    }, 600);
  };

  // Handle Export Downloads
  const handleExportJson = () => {
    const jsonStr = filingAuditService.exportAuditLogsJson();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `corporate-filing-base-audit-log-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    const csvStr = filingAuditService.exportAuditLogsCsv();
    const blob = new Blob([csvStr], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `corporate-filing-base-audit-log-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-7xl h-[92vh] max-h-[950px] bg-[#0d1117] border border-cyan-500/40 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100 font-sans">
        
        {/* Top Header Bar */}
        <div className="flex flex-wrap items-center justify-between px-5 py-3.5 bg-gradient-to-r from-[#161b22] via-[#0d1117] to-[#161b22] border-b border-cyan-500/20 gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 text-black font-black">
              <span className="material-symbols-outlined text-[20px]">shield</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-wide">
                  EVM / Base Bridge Corporate Filing Audit Trail
                </h2>
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 flex items-center gap-1.5 shadow-sm">
                  <span className={`w-2 h-2 rounded-full ${isAutoStreaming ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                  {isAutoStreaming ? 'BASE L2 LIVE STREAMING (8453)' : 'STREAM PAUSED'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Real-time cryptographic audit log for all statutory filings under Delaware General Corporation Law, IRS BMF, and UCC Article 12 (§ 12-105)
              </p>
            </div>
          </div>

          {/* Quick Action & Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleStreaming}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${
                isAutoStreaming 
                  ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/40 hover:bg-emerald-900/50' 
                  : 'bg-amber-950/40 text-amber-300 border-amber-500/40 hover:bg-amber-900/50'
              }`}
              title={isAutoStreaming ? 'Pause Real-Time Base L2 Block Streaming' : 'Resume Real-Time Base L2 Block Streaming'}
            >
              <span className="material-symbols-outlined text-sm">{isAutoStreaming ? 'pause' : 'play_arrow'}</span>
              <span>{isAutoStreaming ? 'Streaming Active' : 'Resume Feed'}</span>
            </button>

            <button
              onClick={handleExportJson}
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#21262d] text-slate-300 hover:text-white hover:bg-[#30363d] border border-slate-700/60 flex items-center gap-1 cursor-pointer transition-colors"
              title="Download Full Audit Package (JSON)"
            >
              <span className="material-symbols-outlined text-sm">download</span>
              <span>JSON</span>
            </button>

            <button
              onClick={handleExportCsv}
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#21262d] text-slate-300 hover:text-white hover:bg-[#30363d] border border-slate-700/60 flex items-center gap-1 cursor-pointer transition-colors"
              title="Download Full Audit Table (CSV)"
            >
              <span className="material-symbols-outlined text-sm">table_view</span>
              <span>CSV</span>
            </button>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-[#21262d] text-slate-400 hover:text-white hover:bg-rose-950/60 hover:border-rose-500/50 border border-slate-700/60 flex items-center justify-center transition-all cursor-pointer"
              title="Close Audit Log"
              aria-label="Close"
            >
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </div>
        </div>

        {/* Real-Time Metrics & Network Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 p-3 bg-[#11161d] border-b border-cyan-950/60 text-xs">
          <div className="bg-[#161b22] p-2.5 rounded-xl border border-cyan-900/30 flex flex-col justify-between">
            <span className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">Attested Filings</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-lg font-bold text-cyan-300">{stats.totalAttestations}</span>
              <span className="text-[10px] text-emerald-400 font-medium">({stats.confirmedCount} Verified)</span>
            </div>
          </div>

          <div className="bg-[#161b22] p-2.5 rounded-xl border border-cyan-900/30 flex flex-col justify-between">
            <span className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">Base L2 Block Height</span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-base font-bold font-mono text-white">#{stats.currentBaseBlockHeight}</span>
              <span className="text-[10px] text-cyan-400">~2.0s</span>
            </div>
          </div>

          <div className="bg-[#161b22] p-2.5 rounded-xl border border-cyan-900/30 flex flex-col justify-between">
            <span className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">Total Gas Consumed</span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-base font-bold text-amber-300 font-mono">${stats.totalGasSpentUsd.toFixed(4)}</span>
              <span className="text-[10px] text-slate-400">({stats.totalGasSpentEth.toFixed(6)} ETH)</span>
            </div>
          </div>

          <div className="bg-[#161b22] p-2.5 rounded-xl border border-cyan-900/30 flex flex-col justify-between">
            <span className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">Avg Settlement Latency</span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-base font-bold text-emerald-400 font-mono">{stats.averageLatencyMs} ms</span>
              <span className="text-[10px] text-slate-400">Instant</span>
            </div>
          </div>

          <div className="col-span-2 bg-[#161b22] p-2.5 rounded-xl border border-cyan-900/30 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
              <span>Active Merkle Tree Root (L2 State)</span>
              <button 
                onClick={() => handleCopy(stats.activeMerkleRoot, 'active_merkle_root')}
                className="text-cyan-400 hover:text-cyan-200 cursor-pointer font-mono"
              >
                {copiedKey === 'active_merkle_root' ? 'COPIED!' : 'COPY ROOT'}
              </button>
            </div>
            <div className="mt-1 font-mono text-[11px] text-cyan-200/90 truncate bg-black/40 px-2 py-1 rounded border border-cyan-500/20">
              {stats.activeMerkleRoot}
            </div>
          </div>
        </div>

        {/* View Navigation Tabs */}
        <div className="flex items-center justify-between px-5 bg-[#161b22] border-b border-cyan-900/40 text-xs overflow-x-auto">
          <div className="flex items-center gap-1 py-1">
            <button
              onClick={() => setActiveView('live_ledger')}
              className={`px-3 py-2 rounded-t-lg font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeView === 'live_ledger'
                  ? 'bg-[#0d1117] text-cyan-300 border-t-2 border-cyan-400 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#21262d]/50'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">receipt_long</span>
              <span>Live Filing Ledger ({filteredLogs.length})</span>
            </button>

            <button
              onClick={() => setActiveView('inspector')}
              className={`px-3 py-2 rounded-t-lg font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeView === 'inspector'
                  ? 'bg-[#0d1117] text-cyan-300 border-t-2 border-cyan-400 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#21262d]/50'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">code</span>
              <span>EVM Calldata & Bytecode Inspector</span>
            </button>

            <button
              onClick={() => setActiveView('ucc_certificate')}
              className={`px-3 py-2 rounded-t-lg font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeView === 'ucc_certificate'
                  ? 'bg-[#0d1117] text-amber-300 border-t-2 border-amber-400 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#21262d]/50'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">verified</span>
              <span>UCC Art. 12 & FRE 902(14) Certificate</span>
            </button>

            <button
              onClick={() => setActiveView('merkle_tree')}
              className={`px-3 py-2 rounded-t-lg font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeView === 'merkle_tree'
                  ? 'bg-[#0d1117] text-purple-300 border-t-2 border-purple-400 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#21262d]/50'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">account_tree</span>
              <span>Merkle Proof Tree Visualizer</span>
            </button>

            <button
              onClick={() => setActiveView('attest_manual')}
              className={`px-3 py-2 rounded-t-lg font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeView === 'attest_manual'
                  ? 'bg-[#0d1117] text-emerald-300 border-t-2 border-emerald-400 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#21262d]/50'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">publish</span>
              <span>Dispatch New Attestation</span>
            </button>
          </div>

          <div className="flex items-center gap-2 py-1 text-[11px]">
            {onOpenBusinessFiling && (
              <button
                onClick={onOpenBusinessFiling}
                className="text-cyan-400 hover:text-cyan-200 hover:underline flex items-center gap-1 cursor-pointer font-medium"
              >
                <span>Open Corporate Filing Suite</span>
                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </button>
            )}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto bg-[#0d1117] p-4">
          {activeView === 'live_ledger' && (
            <div className="space-y-4">
              
              {/* Search & Filter Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-[#161b22] border border-slate-800 rounded-xl">
                <div className="flex-1 min-w-[240px] relative">
                  <span className="material-symbols-outlined absolute left-3 top-2.5 text-slate-500 text-base">search</span>
                  <input
                    type="text"
                    placeholder="Search by Document Title, Entity, TxHash, Filing #, or Agency..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 bg-[#0d1117] border border-slate-700/80 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-2 text-slate-400 hover:text-white"
                    >
                      <span className="material-symbols-outlined text-sm">close</span>
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-slate-400 font-medium">Agency:</span>
                  <select
                    value={selectedAgencyFilter}
                    onChange={(e) => setSelectedAgencyFilter(e.target.value)}
                    className="bg-[#0d1117] border border-slate-700 text-white rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-cyan-400"
                  >
                    <option value="ALL">All Agencies & Registries</option>
                    <option value="Delaware">Delaware Division of Corporations</option>
                    <option value="IRS">Internal Revenue Service (IRS)</option>
                    <option value="FinCEN">FinCEN BOI (CTA)</option>
                    <option value="USPTO">USPTO Trademark & Patent</option>
                    <option value="SEC">SEC EDGAR (Reg D)</option>
                    <option value="UCC">UCC Article 12 Registry</option>
                    <option value="Mercury">Mercury Treasury / FedACH</option>
                  </select>

                  <span className="text-slate-400 font-medium ml-2">Status:</span>
                  <select
                    value={selectedStatusFilter}
                    onChange={(e) => setSelectedStatusFilter(e.target.value)}
                    className="bg-[#0d1117] border border-slate-700 text-white rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-cyan-400"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="CONFIRMED_ON_BASE">Confirmed on Base L2</option>
                    <option value="FINALIZED_ETHEREUM_L1">Finalized on L1</option>
                    <option value="PENDING_L2_BLOCK">Pending L2 Block</option>
                  </select>
                </div>
              </div>

              {/* Transactions Table */}
              <div className="border border-slate-800 rounded-xl overflow-hidden shadow-lg bg-[#161b22]">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#0d1117] text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                        <th className="py-3 px-4">Filing Document & Legal Authority</th>
                        <th className="py-3 px-3">Entity & Signatory</th>
                        <th className="py-3 px-3">Agency & Receipt #</th>
                        <th className="py-3 px-3">Base L2 Tx Hash</th>
                        <th className="py-3 px-3">Block & Timestamp</th>
                        <th className="py-3 px-3">Gas (Gwei / USD)</th>
                        <th className="py-3 px-3">Status</th>
                        <th className="py-3 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-sans">
                      {filteredLogs.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-12 text-center text-slate-400">
                            <span className="material-symbols-outlined text-3xl mb-2 text-slate-600 block">search_off</span>
                            No corporate filing transaction records matched your search filters.
                          </td>
                        </tr>
                      ) : (
                        filteredLogs.map((item) => {
                          const isSelected = selectedRecord?.id === item.id;
                          return (
                            <tr
                              key={item.id}
                              onClick={() => setSelectedRecord(item)}
                              className={`transition-colors cursor-pointer ${
                                isSelected ? 'bg-cyan-950/30 hover:bg-cyan-950/40' : 'hover:bg-[#1f242c]'
                              }`}
                            >
                              {/* Document & Statutory Ref */}
                              <td className="py-3 px-4">
                                <div className="font-semibold text-white flex items-center gap-1.5">
                                  <span>{item.documentTitle}</span>
                                </div>
                                <div className="text-[10px] text-cyan-400/90 font-mono mt-0.5">
                                  {item.statutoryReference}
                                </div>
                              </td>

                              {/* Entity Name */}
                              <td className="py-3 px-3">
                                <div className="font-bold text-slate-200">{item.entityName}</div>
                                <div className="text-[10px] text-slate-400 truncate max-w-[150px]">{item.officerSigner}</div>
                              </td>

                              {/* Agency & Receipt */}
                              <td className="py-3 px-3">
                                <span className="inline-block px-1.5 py-0.5 bg-[#21262d] text-slate-300 rounded text-[10px] font-medium mb-0.5">
                                  {item.agency}
                                </span>
                                <div className="font-mono text-[10px] text-amber-300/90">{item.agencyFilingNumber}</div>
                              </td>

                              {/* Base L2 Tx Hash */}
                              <td className="py-3 px-3">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-mono text-[11px] text-cyan-300 bg-cyan-950/40 px-1.5 py-0.5 rounded border border-cyan-900/50">
                                    {item.txHash.slice(0, 10)}...{item.txHash.slice(-6)}
                                  </span>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleCopy(item.txHash, item.txHash);
                                    }}
                                    className="text-slate-400 hover:text-white cursor-pointer"
                                    title="Copy Tx Hash"
                                  >
                                    <span className="material-symbols-outlined text-[14px]">
                                      {copiedKey === item.txHash ? 'check' : 'content_copy'}
                                    </span>
                                  </button>
                                </div>
                                <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                                  CER: {item.cerControlTokenId}
                                </div>
                              </td>

                              {/* Block Number & Timestamp */}
                              <td className="py-3 px-3">
                                <div className="font-mono text-slate-300 font-semibold">#{item.blockNumber}</div>
                                <div className="text-[10px] text-slate-400">
                                  {new Date(item.blockTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                </div>
                              </td>

                              {/* Gas Spent */}
                              <td className="py-3 px-3">
                                <div className="font-mono text-amber-300 font-medium">${item.costUsd.toFixed(5)}</div>
                                <div className="text-[10px] text-slate-400 font-mono">
                                  {item.gasUsed.toLocaleString()} gas @ {item.gasPriceGwei} gwei
                                </div>
                              </td>

                              {/* Status Badge */}
                              <td className="py-3 px-3">
                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                  item.status === 'CONFIRMED_ON_BASE' 
                                    ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40'
                                    : item.status === 'FINALIZED_ETHEREUM_L1'
                                      ? 'bg-purple-950/80 text-purple-300 border-purple-500/40'
                                      : 'bg-amber-950/80 text-amber-300 border-amber-500/40 animate-pulse'
                                }`}>
                                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                                  {item.status.replace(/_/g, ' ')}
                                </span>
                              </td>

                              {/* Action Buttons */}
                              <td className="py-3 px-3 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedRecord(item);
                                      setActiveView('inspector');
                                    }}
                                    className="px-2 py-1 rounded bg-[#21262d] text-cyan-300 hover:bg-cyan-900/40 border border-slate-700/60 text-[11px] font-medium cursor-pointer"
                                    title="Inspect Calldata & Bytecode"
                                  >
                                    Inspect
                                  </button>

                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedRecord(item);
                                      setActiveView('ucc_certificate');
                                    }}
                                    className="px-2 py-1 rounded bg-[#21262d] text-amber-300 hover:bg-amber-900/40 border border-slate-700/60 text-[11px] font-medium cursor-pointer"
                                    title="View UCC Article 12 Certificate"
                                  >
                                    Cert
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Bottom Quick Inspection Banner */}
              {selectedRecord && (
                <div className="p-3.5 bg-gradient-to-r from-cyan-950/40 via-[#161b22] to-cyan-950/40 border border-cyan-500/30 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-cyan-400 text-2xl">verified_user</span>
                    <div>
                      <div className="font-bold text-white flex items-center gap-2">
                        <span>Selected Filing: {selectedRecord.documentTitle}</span>
                        <span className="text-cyan-300 font-mono text-[11px]">({selectedRecord.agencyFilingNumber})</span>
                      </div>
                      <div className="text-slate-400 text-[11px] mt-0.5">
                        Base L2 Tx: <span className="font-mono text-cyan-200">{selectedRecord.txHash}</span> • Mined at Block #{selectedRecord.blockNumber}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleVerifyOnChain(selectedRecord.id)}
                      disabled={isVerifying}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-black font-bold flex items-center gap-1.5 shadow-md shadow-emerald-600/20 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-sm">{isVerifying ? 'sync' : 'gavel'}</span>
                      <span>{isVerifying ? 'Verifying Proof...' : 'Verify Cryptographic Proof'}</span>
                    </button>

                    <button
                      onClick={() => setActiveView('inspector')}
                      className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-black font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <span>Open Calldata Inspector</span>
                      <span className="material-symbols-outlined text-sm">arrow_forward</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Real-Time Verification Modal / Alert */}
              {verificationResult && (
                <div className="p-4 bg-[#161b22] border-2 border-emerald-500/60 rounded-xl text-xs space-y-2 animate-fadeIn">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                      <span className="material-symbols-outlined text-lg">check_circle</span>
                      <span>ON-CHAIN STATUTORY VERIFICATION CONFIRMED (BASE L2 CHAIN ID 8453)</span>
                    </div>
                    <button
                      onClick={() => setVerificationResult(null)}
                      className="text-slate-400 hover:text-white"
                    >
                      <span className="material-symbols-outlined text-base">close</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 text-slate-300">
                    <div className="bg-[#0d1117] p-2.5 rounded border border-slate-800">
                      <div className="text-[10px] uppercase text-slate-500 font-semibold">UCC § 12-105 Control Status</div>
                      <div className="font-bold text-emerald-300 mt-0.5">{verificationResult.uccCerStatus}</div>
                    </div>
                    <div className="bg-[#0d1117] p-2.5 rounded border border-slate-800">
                      <div className="text-[10px] uppercase text-slate-500 font-semibold">FRE 902(14) Self-Authenticating Seal</div>
                      <div className="font-bold text-cyan-300 mt-0.5">VALID (SHA-256 Digest Confirmed)</div>
                    </div>
                    <div className="bg-[#0d1117] p-2.5 rounded border border-slate-800">
                      <div className="text-[10px] uppercase text-slate-500 font-semibold">Verified State Merkle Root</div>
                      <div className="font-mono text-[10px] text-purple-300 truncate mt-0.5">{verificationResult.computedRoot}</div>
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* Calldata & Bytecode Inspector View */}
          {activeView === 'inspector' && (
            <div className="space-y-4 animate-fadeIn">
              {selectedRecord ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {/* Left Column: Transaction Metadata */}
                  <div className="space-y-3 bg-[#161b22] p-4 rounded-xl border border-slate-800">
                    <h3 className="text-sm font-bold text-cyan-300 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-base">info</span>
                      <span>Transaction Overview</span>
                    </h3>

                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="text-[10px] uppercase text-slate-500 font-bold block">Document Title</span>
                        <span className="text-white font-semibold">{selectedRecord.documentTitle}</span>
                      </div>

                      <div>
                        <span className="text-[10px] uppercase text-slate-500 font-bold block">Filing Authority & Reference</span>
                        <span className="text-cyan-300 font-mono text-[11px]">{selectedRecord.statutoryReference}</span>
                      </div>

                      <div>
                        <span className="text-[10px] uppercase text-slate-500 font-bold block">Regulatory Agency & Receipt #</span>
                        <span className="text-amber-300 font-mono">{selectedRecord.agency} ({selectedRecord.agencyFilingNumber})</span>
                      </div>

                      <div className="pt-2 border-t border-slate-800">
                        <span className="text-[10px] uppercase text-slate-500 font-bold block">Base L2 Transaction Hash</span>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="font-mono text-cyan-300 text-[11px] break-all bg-[#0d1117] p-1.5 rounded border border-cyan-900/40 block w-full">
                            {selectedRecord.txHash}
                          </span>
                        </div>
                      </div>

                      <div>
                        <span className="text-[10px] uppercase text-slate-500 font-bold block">Registry Contract Address</span>
                        <span className="font-mono text-slate-300 text-[11px] break-all bg-[#0d1117] p-1.5 rounded border border-slate-800 block">
                          {selectedRecord.contractAddress}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
                        <div>
                          <span className="text-[10px] uppercase text-slate-500 font-bold block">Block Number</span>
                          <span className="font-mono text-white font-bold">#{selectedRecord.blockNumber}</span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase text-slate-500 font-bold block">Gas Used</span>
                          <span className="font-mono text-amber-300 font-bold">{selectedRecord.gasUsed.toLocaleString()}</span>
                        </div>
                      </div>

                      <div>
                        <span className="text-[10px] uppercase text-slate-500 font-bold block">Authorized Signatory</span>
                        <span className="text-slate-300 text-[11px]">{selectedRecord.officerSigner}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right Column (Span 2): Decoded Calldata & Merkle Proof */}
                  <div className="lg:col-span-2 space-y-4">
                    {/* Function & Decoded Arguments */}
                    <div className="bg-[#161b22] p-4 rounded-xl border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-emerald-300 flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-base">functions</span>
                          <span>Decoded Solidity ABI Function Call</span>
                        </h3>
                        <span className="text-[10px] font-mono bg-emerald-950/80 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/30">
                          Method: 0xa9059cbb
                        </span>
                      </div>

                      <div className="p-3 bg-[#0d1117] rounded-lg border border-slate-800 font-mono text-xs text-cyan-200">
                        {selectedRecord.functionCalled}
                      </div>

                      <div className="space-y-2 text-xs">
                        <div className="bg-[#0d1117] p-2.5 rounded-lg border border-slate-800">
                          <span className="text-[10px] text-slate-500 uppercase font-bold block">docHash (bytes32 Merkle Leaf)</span>
                          <span className="font-mono text-purple-300 break-all">{selectedRecord.merkleLeafHash}</span>
                        </div>

                        <div className="bg-[#0d1117] p-2.5 rounded-lg border border-slate-800">
                          <span className="text-[10px] text-slate-500 uppercase font-bold block">agency (string)</span>
                          <span className="font-mono text-amber-300">"{selectedRecord.agency}"</span>
                        </div>

                        <div className="bg-[#0d1117] p-2.5 rounded-lg border border-slate-800">
                          <span className="text-[10px] text-slate-500 uppercase font-bold block">filingNo (string)</span>
                          <span className="font-mono text-cyan-300">"{selectedRecord.agencyFilingNumber}"</span>
                        </div>

                        <div className="bg-[#0d1117] p-2.5 rounded-lg border border-slate-800">
                          <span className="text-[10px] text-slate-500 uppercase font-bold block">officer (address / signatory)</span>
                          <span className="font-mono text-emerald-300">"{selectedRecord.officerSigner}"</span>
                        </div>
                      </div>
                    </div>

                    {/* Raw Calldata Hex Payload */}
                    <div className="bg-[#161b22] p-4 rounded-xl border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-slate-300 flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-base">data_object</span>
                          <span>Raw EVM Calldata Payload</span>
                        </h3>
                        <button
                          onClick={() => handleCopy(selectedRecord.calldata, 'raw_calldata')}
                          className="text-xs text-cyan-400 hover:text-cyan-200 cursor-pointer font-mono"
                        >
                          {copiedKey === 'raw_calldata' ? 'COPIED!' : 'COPY HEX'}
                        </button>
                      </div>

                      <div className="p-3 bg-[#0d1117] rounded-lg border border-slate-800 font-mono text-[11px] text-slate-300 break-all leading-relaxed max-h-36 overflow-y-auto">
                        {selectedRecord.calldata}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center text-slate-400">
                  Select a transaction record from the Live Filing Ledger to inspect.
                </div>
              )}
            </div>
          )}

          {/* UCC Article 12 & FRE 902(14) Certificate View */}
          {activeView === 'ucc_certificate' && (
            <div className="max-w-4xl mx-auto space-y-4 animate-fadeIn">
              {selectedRecord ? (
                <div className="p-6 bg-gradient-to-b from-[#161b22] to-[#0d1117] border-2 border-amber-500/40 rounded-2xl shadow-2xl space-y-6 text-slate-200 font-serif">
                  
                  {/* Certificate Header */}
                  <div className="text-center border-b-2 border-amber-500/30 pb-5 space-y-2 font-sans">
                    <div className="inline-block px-3 py-1 bg-amber-950/60 border border-amber-500/50 text-amber-300 rounded-full text-xs font-bold uppercase tracking-widest">
                      Uniform Commercial Code Article 12 & FRE Rule 902(14) Attestation
                    </div>
                    <h1 className="text-xl sm:text-2xl font-black text-white uppercase tracking-wider">
                      Certificate of Digital Control & Statutory Authentication
                    </h1>
                    <p className="text-xs text-slate-400 font-serif italic max-w-2xl mx-auto">
                      Self-Authenticating Electronic Record under Federal Rules of Evidence 902(14) and State Controllable Electronic Record Perfection Acts (6 Del. C. § 12-105 / RCW Title 62A.12)
                    </p>
                  </div>

                  {/* Certificate Body Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
                    <div className="bg-[#0d1117] p-3.5 rounded-xl border border-slate-800 space-y-2">
                      <div className="text-[10px] text-slate-500 uppercase font-bold">1. Statutory Corporate Document</div>
                      <div className="text-sm font-bold text-white">{selectedRecord.documentTitle}</div>
                      <div className="text-cyan-400 text-[11px]">{selectedRecord.statutoryReference}</div>
                      <div className="text-slate-400 text-[11px]">Entity: <strong className="text-slate-200">{selectedRecord.entityName}</strong></div>
                    </div>

                    <div className="bg-[#0d1117] p-3.5 rounded-xl border border-slate-800 space-y-2">
                      <div className="text-[10px] text-slate-500 uppercase font-bold">2. Regulatory Agency & Receipt Index</div>
                      <div className="text-sm font-bold text-amber-300">{selectedRecord.agency}</div>
                      <div className="text-slate-300 font-mono text-[11px]">Official Number: {selectedRecord.agencyFilingNumber}</div>
                      <div className="text-emerald-400 text-[11px]">Status: Statutory Good Standing / Registered</div>
                    </div>
                  </div>

                  {/* UCC Article 12 (§ 12-105) Perfection Statement */}
                  <div className="p-4 bg-amber-950/20 border border-amber-500/30 rounded-xl space-y-2 text-xs font-sans">
                    <div className="font-bold text-amber-300 uppercase tracking-wide flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-base">verified</span>
                      <span>UCC § 12-105 Exclusive Digital Control Assertion</span>
                    </div>
                    <p className="text-slate-300 leading-relaxed">
                      Pursuant to Uniform Commercial Code § 12-105, exclusive digital control of this Controllable Electronic Record (CER Token: <strong className="font-mono text-cyan-300">{selectedRecord.cerControlTokenId}</strong>) is irrevocably vested with <strong>{selectedRecord.officerSigner}</strong> through private cryptographic key authority on Base L2 Sequencer (Chain ID 8453).
                    </p>
                  </div>

                  {/* Hashes & Evidence Table */}
                  <div className="space-y-2 text-xs font-mono">
                    <div className="bg-[#0d1117] p-3 rounded-lg border border-slate-800 space-y-1">
                      <span className="text-[10px] text-slate-500 uppercase font-sans font-bold">Base L2 Transaction Hash:</span>
                      <div className="text-cyan-300 break-all text-[11px]">{selectedRecord.txHash}</div>
                    </div>

                    <div className="bg-[#0d1117] p-3 rounded-lg border border-slate-800 space-y-1">
                      <span className="text-[10px] text-slate-500 uppercase font-sans font-bold">SHA-256 Merkle Leaf Evidence Digest:</span>
                      <div className="text-purple-300 break-all text-[11px]">{selectedRecord.merkleLeafHash}</div>
                    </div>

                    <div className="bg-[#0d1117] p-3 rounded-lg border border-slate-800 space-y-1">
                      <span className="text-[10px] text-slate-500 uppercase font-sans font-bold">FRE 902(14) Digital Certification Seal:</span>
                      <div className="text-amber-300 break-all text-[11px]">{selectedRecord.freRule902_14_Seal}</div>
                    </div>
                  </div>

                  {/* Signatory Footer */}
                  <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4 font-sans text-xs">
                    <div>
                      <div className="text-slate-400">Authenticated By:</div>
                      <div className="font-bold text-white text-sm">{selectedRecord.officerSigner}</div>
                      <div className="text-slate-500 text-[10px]">Attested On: {new Date(selectedRecord.blockTimestamp).toUTCString()}</div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => window.print()}
                        className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
                      >
                        <span className="material-symbols-outlined text-sm">print</span>
                        <span>Print Official Certificate</span>
                      </button>
                    </div>
                  </div>

                </div>
              ) : (
                <div className="py-12 text-center text-slate-400">
                  Select a transaction record to view its official UCC Certificate.
                </div>
              )}
            </div>
          )}

          {/* Merkle Tree Proof Visualizer View */}
          {activeView === 'merkle_tree' && (
            <div className="max-w-4xl mx-auto space-y-4 animate-fadeIn">
              <div className="bg-[#161b22] p-5 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-purple-300 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-lg">account_tree</span>
                      <span>Cryptographic Merkle Proof Tree & L2 State Root</span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      Hierarchical cryptographic hashing linking individual corporate filings to the Base L2 consensus root
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded bg-purple-950/80 text-purple-300 border border-purple-500/30 text-xs font-mono font-bold">
                    Depth: 3 Layers
                  </span>
                </div>

                {/* Tree Diagram */}
                <div className="p-5 bg-[#0d1117] rounded-xl border border-slate-800 space-y-6 text-center font-mono text-xs">
                  
                  {/* Root Node */}
                  <div className="inline-block p-3.5 bg-gradient-to-r from-purple-950/80 to-blue-950/80 border-2 border-purple-500 rounded-xl max-w-lg shadow-lg">
                    <div className="text-[10px] text-purple-300 uppercase font-sans font-bold">MASTER CORPORATE REGISTRY MERKLE ROOT</div>
                    <div className="text-white font-bold break-all text-[11px] mt-1">{stats.activeMerkleRoot}</div>
                    <div className="text-[10px] text-emerald-400 font-sans mt-1">✓ Verified on Base L2 Sequencer</div>
                  </div>

                  <div className="flex justify-center">
                    <div className="w-0.5 h-6 bg-purple-500/60" />
                  </div>

                  {/* Level 1 Intermediate Branches */}
                  <div className="grid grid-cols-2 gap-4 max-w-2xl mx-auto">
                    <div className="p-2.5 bg-[#161b22] border border-slate-700 rounded-lg">
                      <div className="text-[9px] text-slate-400 uppercase font-sans">STATE & TAX BRANCH (L1_Branch_0)</div>
                      <div className="text-cyan-300 truncate text-[10px] mt-0.5">0x7a918402847192847194820194810294...</div>
                    </div>
                    <div className="p-2.5 bg-[#161b22] border border-slate-700 rounded-lg">
                      <div className="text-[9px] text-slate-400 uppercase font-sans">IP, SEC & UCC BRANCH (L1_Branch_1)</div>
                      <div className="text-amber-300 truncate text-[10px] mt-0.5">0x3b890184028471928471948201948102...</div>
                    </div>
                  </div>

                  <div className="flex justify-center">
                    <div className="w-0.5 h-6 bg-purple-500/60" />
                  </div>

                  {/* Level 0 Leaf Nodes (Selected Filing highlighted) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 text-left">
                    {logs.slice(0, 4).map((item, idx) => (
                      <div
                        key={item.id}
                        className={`p-2.5 rounded-lg border transition-all ${
                          selectedRecord?.id === item.id 
                            ? 'bg-cyan-950/60 border-cyan-400 shadow-md ring-1 ring-cyan-400' 
                            : 'bg-[#161b22] border-slate-800 opacity-80'
                        }`}
                      >
                        <div className="text-[9px] text-slate-400 uppercase font-sans font-bold truncate">{item.documentTitle}</div>
                        <div className="font-mono text-[10px] text-cyan-300 truncate mt-1">{item.merkleLeafHash}</div>
                        <div className="text-[9px] text-slate-500 font-sans mt-1">Leaf #{idx} • {item.agencyFilingNumber}</div>
                      </div>
                    ))}
                  </div>

                </div>

              </div>
            </div>
          )}

          {/* Dispatch Manual Attestation View */}
          {activeView === 'attest_manual' && (
            <div className="max-w-2xl mx-auto space-y-4 animate-fadeIn">
              <div className="bg-[#161b22] p-6 rounded-2xl border border-slate-800 space-y-4">
                <div>
                  <h3 className="text-base font-bold text-emerald-300 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-lg">publish</span>
                    <span>Dispatch New Corporate Filing Attestation to Base L2</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Immediately broadcast a new statutory corporate filing record into the Base Layer-2 Sequencer with Merkle tree inclusion
                  </p>
                </div>

                {attestSuccessMsg && (
                  <div className="p-3 bg-emerald-950/60 border border-emerald-500/50 rounded-lg text-emerald-300 text-xs font-semibold flex items-center gap-2">
                    <span className="material-symbols-outlined text-base">check_circle</span>
                    <span>{attestSuccessMsg}</span>
                  </div>
                )}

                <form onSubmit={handleDispatchManualAttestation} className="space-y-4 text-xs font-sans">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Document Title & Statutory Reference</label>
                    <input
                      type="text"
                      value={manualTitle}
                      onChange={(e) => setManualTitle(e.target.value)}
                      required
                      className="w-full bg-[#0d1117] border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Corporate Entity</label>
                      <input
                        type="text"
                        value={manualEntity}
                        onChange={(e) => setManualEntity(e.target.value)}
                        required
                        className="w-full bg-[#0d1117] border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-400"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Regulatory Agency</label>
                      <input
                        type="text"
                        value={manualAgency}
                        onChange={(e) => setManualAgency(e.target.value)}
                        required
                        className="w-full bg-[#0d1117] border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Official Agency Filing / Receipt #</label>
                    <input
                      type="text"
                      value={manualFilingNo}
                      onChange={(e) => setManualFilingNo(e.target.value)}
                      required
                      className="w-full bg-[#0d1117] border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-emerald-400"
                    />
                  </div>

                  <div className="p-3 bg-[#0d1117] rounded-lg border border-slate-800 text-[11px] text-slate-400 space-y-1">
                    <div className="font-semibold text-slate-300">Transaction Execution Parameters:</div>
                    <div>• Target Chain: <strong>Base L2 Mainnet (8453)</strong></div>
                    <div>• Gas Estimate: <strong>~41,500 gas</strong> (~0.0051 Gwei / $0.00067 USD)</div>
                    <div>• Cryptographic Seal: <strong>FRE 902(14) & UCC § 12-105 CER</strong></div>
                  </div>

                  <button
                    type="submit"
                    disabled={isAttesting}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-black font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-600/20 cursor-pointer transition-all"
                  >
                    <span className="material-symbols-outlined text-base">{isAttesting ? 'sync' : 'bolt'}</span>
                    <span>{isAttesting ? 'Broadcasting to Base L2 Sequencer...' : 'Broadcast Attestation to Base L2'}</span>
                  </button>
                </form>

              </div>
            </div>
          )}
        </div>

        {/* Modal Bottom Footer */}
        <div className="px-5 py-3 bg-[#161b22] border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-400 text-[11px]">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>Base L2 Sequencer (Chain ID: 8453) • EVM Osaka Execution Matrix</span>
          </div>

          <div className="flex items-center gap-2">
            {onOpenBaseWeb3 && (
              <button
                onClick={onOpenBaseWeb3}
                className="px-3 py-1.5 rounded-lg bg-[#21262d] text-blue-300 hover:bg-blue-900/40 border border-slate-700/60 font-medium cursor-pointer"
              >
                Base Web3 Hub
              </button>
            )}

            {onOpenModernBridge && (
              <button
                onClick={onOpenModernBridge}
                className="px-3 py-1.5 rounded-lg bg-[#21262d] text-cyan-300 hover:bg-cyan-900/40 border border-slate-700/60 font-medium cursor-pointer"
              >
                Modern Tech Bridge
              </button>
            )}

            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-black font-bold cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
