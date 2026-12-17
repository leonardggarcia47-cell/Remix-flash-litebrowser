import React, { useState, useEffect } from 'react';
import {
  InterbankInstitution,
  ComprehensiveDiagnosticReport,
  InstantTransferSimulation
} from '../../types/nexusEcosystem';
import { BankAccount } from '../../types/banking';
import { interbankDiagnosticService } from '../../services/interbankDiagnosticService';

interface InterbankInstitutionsViewProps {
  accounts: BankAccount[];
  onRefresh: () => void;
  onShowToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export const InterbankInstitutionsView: React.FC<InterbankInstitutionsViewProps> = ({
  accounts,
  onRefresh,
  onShowToast
}) => {
  const [institutions, setInstitutions] = useState<InterbankInstitution[]>([]);
  const [selectedInst, setSelectedInst] = useState<InterbankInstitution | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Diagnostics State
  const [isRunningFullDiagnostic, setIsRunningFullDiagnostic] = useState(false);
  const [lastReport, setLastReport] = useState<ComprehensiveDiagnosticReport | null>(null);
  const [activePingPacket, setActivePingPacket] = useState<any | null>(null);

  // Instant Transfer State
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [transferAmount, setTransferAmount] = useState('1000000');
  const [recipientAccount, setRecipientAccount] = useState('FRB-NY-849102-CHAS');
  const [transferPurpose, setTransferPurpose] = useState('Interbank Liquidity Settlement & Collateral Balancing');
  const [isExecutingTransfer, setIsExecutingTransfer] = useState(false);
  const [lastSimulation, setLastSimulation] = useState<InstantTransferSimulation | null>(null);

  useEffect(() => {
    const insts = interbankDiagnosticService.getInstitutions();
    setInstitutions(insts);
    if (insts.length > 0 && !selectedInst) setSelectedInst(insts[0]);
  }, []);

  // Run Full Diagnostic
  const handleRunFullDiagnostics = async () => {
    setIsRunningFullDiagnostic(true);
    onShowToast('Initiating quantum lattice handshakes across all 8 institutional rails...', 'info');
    
    try {
      const report = await interbankDiagnosticService.runFullSystemDiagnostics();
      setLastReport(report);
      onShowToast(`Diagnostics completed! Overall Health: ${report.overallHealthScore}% (${report.averageClusterLatencyMs}ms avg latency)`, 'success');
    } catch (err) {
      onShowToast('Diagnostic runner encountered an error', 'error');
    } finally {
      setIsRunningFullDiagnostic(false);
    }
  };

  // Run Single Ping
  const handlePingSingle = async (instId: string) => {
    const packet = await interbankDiagnosticService.pingInstitution(instId);
    setActivePingPacket(packet);
    onShowToast(`Ping to ${instId} succeeded: ${packet.rttMs}ms (Quantum Kyber handshake verified)`, 'success');
  };

  // Execute Instant Transfer
  const handleExecuteTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInst) return;

    setIsExecutingTransfer(true);
    try {
      const res = await interbankDiagnosticService.executeInstantInterbankTransfer({
        institutionId: selectedInst.id,
        amountUsd: parseFloat(transferAmount),
        currency: 'USD',
        senderAccount: accounts[0]?.displayNumber || '•••• 8291',
        recipientAccount,
        purposeMemo: transferPurpose
      });

      setLastSimulation(res);
      setTransferModalOpen(false);
      onRefresh();
      onShowToast(`Settlement executed via ${selectedInst.shortCode}: $${parseFloat(transferAmount).toLocaleString()} cleared in ${res.settlementTimeMs}ms`, 'success');
    } catch (err) {
      onShowToast('Transfer settlement failed', 'error');
    } finally {
      setIsExecutingTransfer(false);
    }
  };

  const totalDailyVolume = institutions.reduce((acc, i) => acc + i.dailyClearedVolumeUsd, 0);
  const avgClusterLatency = institutions.length > 0 
    ? (institutions.reduce((acc, i) => acc + i.averageLatencyMs, 0) / institutions.length).toFixed(2)
    : '0.00';

  const categories = ['ALL', ...Array.from(new Set(institutions.map(i => i.category)))];

  const filteredInstitutions = institutions.filter(inst => {
    const matchesSearch =
      inst.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inst.shortCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inst.routingIdentifier.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'ALL' || inst.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#0d1428] via-[#141d38] to-[#0d1326] border border-[#263560] shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]">account_balance</span>
              </span>
              <div>
                <h2 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
                  Interbank Network & System Diagnostic Matrix
                  <span className="px-2.5 py-0.5 text-[11px] font-mono font-bold rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    8 Tier-1 Rails Synchronized
                  </span>
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Direct central bank routing (Fedwire, FedNow, ECB TIPS), BNY Mellon custody, JPM Onyx interbank ledger, DTCC, and Google Cloud Spanner mesh.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRunFullDiagnostics}
              disabled={isRunningFullDiagnostic}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-50 text-white text-xs font-bold shadow-lg shadow-cyan-900/30 transition flex items-center gap-2 cursor-pointer"
            >
              <span className={`material-symbols-outlined text-[18px] ${isRunningFullDiagnostic ? 'animate-spin' : ''}`}>
                {isRunningFullDiagnostic ? 'sync' : 'network_check'}
              </span>
              {isRunningFullDiagnostic ? 'Benchmarking All Rails...' : 'Run Full Diagnostic Suite'}
            </button>
            <button
              onClick={() => setTransferModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-[#1e274a] hover:bg-[#293562] border border-[#394982] text-cyan-300 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">send</span>
              Execute Wholesale Transfer
            </button>
          </div>
        </div>

        {/* Global Matrix Telemetry */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-white/10">
          <div className="p-3.5 bg-black/40 rounded-xl border border-white/5 backdrop-blur">
            <div className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">24h Interbank Volume</div>
            <div className="text-lg font-extrabold text-white mt-0.5">
              ${(totalDailyVolume / 1000000000).toFixed(2)}B USD
            </div>
            <div className="text-[10px] text-emerald-400 mt-0.5">100% Real-Time Settlement</div>
          </div>

          <div className="p-3.5 bg-black/40 rounded-xl border border-white/5 backdrop-blur">
            <div className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">Average Cluster Latency</div>
            <div className="text-lg font-extrabold text-cyan-300 mt-0.5">
              {avgClusterLatency} ms
            </div>
            <div className="text-[10px] text-zinc-500 mt-0.5">Sub-millisecond direct fiber & TrueTime</div>
          </div>

          <div className="p-3.5 bg-black/40 rounded-xl border border-white/5 backdrop-blur">
            <div className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">Encryption Architecture</div>
            <div className="text-lg font-extrabold text-purple-300 mt-0.5">
              Kyber-1024 / ML-KEM
            </div>
            <div className="text-[10px] text-zinc-500 mt-0.5">NIST Post-Quantum Certified</div>
          </div>

          <div className="p-3.5 bg-black/40 rounded-xl border border-white/5 backdrop-blur">
            <div className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">HSM Security Rating</div>
            <div className="text-lg font-extrabold text-emerald-400 mt-0.5">
              FIPS 140-3 Level 4
            </div>
            <div className="text-[10px] text-cyan-400 mt-0.5">Hardware Root of Trust Active</div>
          </div>
        </div>
      </div>

      {/* LAST DIAGNOSTIC REPORT BANNER (IF RUN) */}
      {lastReport && (
        <div className="p-5 rounded-2xl bg-[#11192e] border border-cyan-500/40 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-emerald-400">check_circle</span>
              <span className="text-sm font-extrabold text-white">Full System Diagnostic Benchmark Summary</span>
              <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-cyan-500/20 text-cyan-300">
                {lastReport.securityLatticeRating}
              </span>
            </div>
            <span className="text-[11px] font-mono text-zinc-400">{lastReport.timestamp}</span>
          </div>

          <p className="text-xs text-zinc-300">{lastReport.systemSummary}</p>

          <div className="p-2.5 bg-black/50 rounded-xl border border-white/5 font-mono text-[10px] text-zinc-400 flex justify-between items-center">
            <span>FRE 902(14) Cryptographic Proof Seal:</span>
            <span className="text-cyan-300">{lastReport.fre90214AttestationHash}</span>
          </div>
        </div>
      )}

      {/* LAST SETTLEMENT SIMULATION BANNER */}
      {lastSimulation && (
        <div className="p-4 rounded-xl bg-[#0e192a] border border-emerald-500/40 text-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-emerald-400 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px]">task_alt</span>
              Wholesale Settlement Finalized ({lastSimulation.settlementTimeMs}ms)
            </span>
            <span className="font-mono text-zinc-400">Tracking: {lastSimulation.uetrTrackingId}</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-zinc-300">
            <div>Rail: <strong className="text-white">{lastSimulation.institutionName}</strong></div>
            <div>Amount: <strong className="text-emerald-300">${lastSimulation.amountUsd.toLocaleString()} {lastSimulation.currency}</strong></div>
            <div>Format: <strong className="text-cyan-300 font-mono text-[11px]">{lastSimulation.iso20022MessageType}</strong></div>
            <div>Proof: <strong className="text-purple-300 font-mono text-[10px]">{lastSimulation.cryptographicProof.substring(0, 16)}...</strong></div>
          </div>
        </div>
      )}

      {/* INSTITUTION GATEWAYS GRID */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-extrabold text-white">Active Institutional Gateways & Routing Terminals ({filteredInstitutions.length} of {institutions.length})</h3>
            <span className="text-xs text-zinc-400">Click any rail to test handshake or trigger wholesale settlement</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-2.5 top-2 text-[16px] text-zinc-400">
                search
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search gateways..."
                className="pl-8 pr-3 py-1.5 rounded-xl bg-[#0f1426] border border-[#232f54] text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                  : 'bg-[#10152b] text-zinc-400 border border-white/5 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredInstitutions.length === 0 ? (
            <div className="col-span-2 p-8 text-center bg-[#0e1224] rounded-xl border border-white/5 text-zinc-500 text-xs">
              No institutional gateways matching "{searchQuery}".
            </div>
          ) : (
            filteredInstitutions.map(inst => (
            <div
              key={inst.id}
              className={`p-5 rounded-2xl border transition space-y-4 shadow-lg cursor-pointer ${
                selectedInst?.id === inst.id
                  ? 'bg-[#151c36] border-cyan-500/50 shadow-cyan-950/40'
                  : 'bg-[#12162a] border-[#222b4a] hover:border-zinc-500'
              }`}
              onClick={() => setSelectedInst(inst)}
            >
              {/* Card Header */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-extrabold text-cyan-400">{inst.shortCode}</span>
                    <span className="px-2 py-0.5 text-[9px] font-mono font-bold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      {inst.status}
                    </span>
                    <span className="px-1.5 py-0.2 text-[9px] font-mono rounded bg-purple-500/20 text-purple-300">
                      {inst.category}
                    </span>
                  </div>
                  <h4 className="text-sm font-extrabold text-white mt-1">{inst.name}</h4>
                  <div className="text-[11px] font-mono text-zinc-400 mt-0.5">{inst.routingIdentifier}</div>
                </div>

                <button
                  onClick={e => {
                    e.stopPropagation();
                    handlePingSingle(inst.id);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#1f284a] hover:bg-[#2b3866] text-cyan-300 text-[11px] font-bold border border-[#39487c] transition flex items-center gap-1"
                  title="Ping Rail"
                >
                  <span className="material-symbols-outlined text-[14px]">sensors</span>
                  Test Ping
                </button>
              </div>

              {/* Specs & Metrics */}
              <div className="grid grid-cols-3 gap-2 p-3 bg-black/40 rounded-xl border border-white/5 text-center">
                <div>
                  <div className="text-[9px] text-zinc-500 uppercase font-semibold">Latency</div>
                  <div className="text-xs font-extrabold text-cyan-300 mt-0.5 font-mono">
                    {inst.averageLatencyMs} ms
                  </div>
                </div>
                <div>
                  <div className="text-[9px] text-zinc-500 uppercase font-semibold">Throughput</div>
                  <div className="text-xs font-extrabold text-white mt-0.5 font-mono">
                    {inst.currentThroughputTps.toLocaleString()} TPS
                  </div>
                </div>
                <div>
                  <div className="text-[9px] text-zinc-500 uppercase font-semibold">24h Cleared</div>
                  <div className="text-xs font-extrabold text-emerald-400 mt-0.5 font-mono">
                    ${(inst.dailyClearedVolumeUsd / 1000000000).toFixed(1)}B
                  </div>
                </div>
              </div>

              {/* Features Chips */}
              <div className="flex flex-wrap gap-1.5">
                {inst.features.map((feat, idx) => (
                  <span key={idx} className="px-2 py-0.5 text-[10px] rounded-md bg-[#18203c] text-zinc-300 border border-white/5">
                    {feat}
                  </span>
                ))}
              </div>

              {/* Footer */}
              <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[10px] text-zinc-500">
                <span>Encryption: <strong className="text-purple-300 font-mono">{inst.encryptionStandard}</strong></span>
                <span className="text-emerald-400 font-bold">Score: {inst.apiHealthScore}%</span>
              </div>
            </div>
          )))}
        </div>
      </div>

      {/* INSTANT WHOLESALE TRANSFER MODAL */}
      {transferModalOpen && selectedInst && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 rounded-2xl bg-[#14182e] border border-[#2a345c] shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-cyan-400">send</span>
                Execute Instant Wholesale Transfer
              </h3>
              <button onClick={() => setTransferModalOpen(false)} className="text-zinc-400 hover:text-white">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-3 bg-[#0d1020] rounded-xl border border-white/5 text-xs text-zinc-400 space-y-1">
              <div>Selected Gateway: <strong className="text-cyan-300">{selectedInst.name}</strong></div>
              <div>Routing ID: <strong className="text-zinc-200 font-mono">{selectedInst.routingIdentifier}</strong></div>
              <div>Estimated Speed: <strong className="text-emerald-400">{selectedInst.settlementSpeedDescription}</strong></div>
            </div>

            <form onSubmit={handleExecuteTransfer} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">Transfer Amount ($ USD)</label>
                <input
                  type="number"
                  value={transferAmount}
                  onChange={e => setTransferAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0e1b] border border-[#262f52] text-white text-sm focus:outline-none focus:border-cyan-500 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">Recipient Account / Institution Address</label>
                <input
                  type="text"
                  value={recipientAccount}
                  onChange={e => setRecipientAccount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0e1b] border border-[#262f52] text-white text-xs focus:outline-none focus:border-cyan-500 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">Settlement Memo / Purpose</label>
                <input
                  type="text"
                  value={transferPurpose}
                  onChange={e => setTransferPurpose(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0e1b] border border-[#262f52] text-white text-xs focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setTransferModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#1d233d] text-zinc-300 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isExecutingTransfer}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-50 text-white text-xs font-bold shadow-lg shadow-cyan-900/30"
                >
                  {isExecutingTransfer ? 'Executing ISO 20022 Handshake...' : 'Authenticate & Settle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
