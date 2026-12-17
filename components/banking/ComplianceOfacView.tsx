import React, { useState, useEffect } from 'react';
import { OfacScreeningResult, FincenSarReport } from '../../types/banking';
import { bankingService } from '../../services/bankingService';

interface ComplianceOfacViewProps {
  onShowToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export const ComplianceOfacView: React.FC<ComplianceOfacViewProps> = ({
  onShowToast
}) => {
  const [activeTab, setActiveTab] = useState<'ofac' | 'sar'>('ofac');
  const [loading, setLoading] = useState(false);

  // OFAC Screen State
  const [screenName, setScreenName] = useState('Vladimir Petrovic');
  const [screenAddress, setScreenAddress] = useState('0x0000000000000000000000000000000000000000');
  const [screeningResult, setScreeningResult] = useState<OfacScreeningResult | null>(null);

  // SAR Reports State
  const [sarReports, setSarReports] = useState<FincenSarReport[]>([]);
  const [isSarModalOpen, setIsSarModalOpen] = useState(false);
  const [sarSubject, setSarSubject] = useState('Offshore Holding Entity Ltd');
  const [sarAba, setSarAba] = useState('CHASUS33XXX / 992019482');
  const [sarCategory, setSarCategory] = useState<'structuring' | 'terrorist_financing' | 'money_laundering' | 'identity_theft' | 'sanctions_evasion'>('structuring');
  const [sarAmount, setSarAmount] = useState('9800');
  const [sarNarrative, setSarNarrative] = useState('Repeated multiple cash equivalent transfers below the $10,000 CTR reporting threshold across consecutive 24-hour business cycles.');

  const fetchSarReports = async () => {
    const data = await bankingService.getSarReports();
    setSarReports(data);
  };

  useEffect(() => {
    fetchSarReports();
  }, []);

  const handleRunScreening = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await bankingService.screenOfac(screenName, screenAddress);
    setLoading(false);
    if (res.success && res.result) {
      setScreeningResult(res.result);
      onShowToast(
        res.result.complianceStatus === 'CLEARED'
          ? 'OFAC SDN screening clear. No sanctions matches found.'
          : '⚠️ OFAC MATCH ALERT: Potential sanctions violation detected.',
        res.result.complianceStatus === 'CLEARED' ? 'success' : 'error'
      );
    }
  };

  const handleFileSar = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await bankingService.fileSarReport({
      subjectName: sarSubject,
      subjectAbaOrAddress: sarAba,
      suspiciousActivityCategory: sarCategory,
      narrativeSummary: sarNarrative,
      dollarAmountInvolved: parseFloat(sarAmount)
    });
    setLoading(false);
    if (res.success) {
      onShowToast(res.message, 'success');
      setIsSarModalOpen(false);
      fetchSarReports();
    } else {
      onShowToast(res.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Tabs */}
      <div className="flex items-center justify-between border-b border-[#23263b] pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('ofac')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition ${
              activeTab === 'ofac'
                ? 'bg-rose-600/20 text-rose-400 border border-rose-500/40'
                : 'text-zinc-400 hover:text-white bg-[#121420]'
            }`}
          >
            OFAC SDN & Watchlist Screening
          </button>
          <button
            onClick={() => setActiveTab('sar')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition ${
              activeTab === 'sar'
                ? 'bg-rose-600/20 text-rose-400 border border-rose-500/40'
                : 'text-zinc-400 hover:text-white bg-[#121420]'
            }`}
          >
            FinCEN BSA/AML SAR E-Filing ({sarReports.length})
          </button>
        </div>

        <span className="text-xs font-mono text-zinc-500">
          BSA / Patriot Act / FinCEN Gateway
        </span>
      </div>

      {activeTab === 'ofac' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Screening Input Panel */}
          <div className="lg:col-span-1 p-5 bg-[#121420] border border-[#23263b] rounded-2xl space-y-4">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-rose-400 text-[18px]">policy</span>
                Real-Time Sanctions Screener
              </h4>
              <p className="text-xs text-zinc-400 mt-1">
                Query US Treasury OFAC Specially Designated Nationals (SDN), PEP lists, and blocked crypto addresses.
              </p>
            </div>

            <form onSubmit={handleRunScreening} className="space-y-3">
              <div>
                <label className="block text-xs font-mono text-zinc-400 mb-1">INDIVIDUAL OR ENTITY NAME</label>
                <input
                  type="text"
                  value={screenName}
                  onChange={(e) => setScreenName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-xs text-white focus:outline-none focus:border-rose-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-zinc-400 mb-1">ROUTING / SWIFT / CRYPTO ADDRESS</label>
                <input
                  type="text"
                  value={screenAddress}
                  onChange={(e) => setScreenAddress(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-xs font-mono text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 text-white text-xs font-bold rounded-xl shadow cursor-pointer transition disabled:opacity-50"
              >
                {loading ? 'Screening Sanctions Lists...' : 'Run OFAC SDN Sanctions Check'}
              </button>
            </form>
          </div>

          {/* Screening Results Panel */}
          <div className="lg:col-span-2 bg-[#121420] border border-[#23263b] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#23263b] pb-3">
              <span className="text-xs font-mono font-semibold text-zinc-300">SCREENING ATTESTATION REPORT</span>
              {screeningResult && (
                <span className={`px-2.5 py-1 text-xs font-mono font-bold rounded ${
                  screeningResult.complianceStatus === 'CLEARED'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                }`}>
                  STATUS: {screeningResult.complianceStatus}
                </span>
              )}
            </div>

            {screeningResult ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 font-mono text-xs">
                  <div className="p-3 bg-[#0a0c14] rounded-xl border border-[#23263b]">
                    <span className="text-zinc-500 block text-[10px]">QUERY STRING</span>
                    <span className="text-white font-bold truncate block">{screeningResult.targetNameOrEntity}</span>
                  </div>
                  <div className="p-3 bg-[#0a0c14] rounded-xl border border-[#23263b]">
                    <span className="text-zinc-500 block text-[10px]">MATCH SCORE</span>
                    <span className={`font-bold ${screeningResult.matchScorePercent > 50 ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {screeningResult.matchScorePercent.toFixed(1)}%
                    </span>
                  </div>
                  <div className="p-3 bg-[#0a0c14] rounded-xl border border-[#23263b]">
                    <span className="text-zinc-500 block text-[10px]">SCREENING ID</span>
                    <span className="text-zinc-300 truncate block">{screeningResult.id}</span>
                  </div>
                  <div className="p-3 bg-[#0a0c14] rounded-xl border border-[#23263b]">
                    <span className="text-zinc-500 block text-[10px]">VERIFIED AT</span>
                    <span className="text-zinc-300">{new Date(screeningResult.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-mono text-zinc-400 font-semibold">SANCTIONS / PEP MATCH DETAILS</span>
                  {screeningResult.sdnListMatch ? (
                    <div className="p-4 bg-rose-950/20 border border-rose-500/30 rounded-xl space-y-1 text-xs font-mono">
                      <div className="flex justify-between text-rose-300 font-bold">
                        <span>{screeningResult.sdnListMatch.sdnName}</span>
                        <span>{screeningResult.sdnListMatch.program}</span>
                      </div>
                      <p className="text-zinc-400 text-[11px]">{screeningResult.sdnListMatch.remarks}</p>
                      <p className="text-zinc-500 text-[10px]">SDN UID: {screeningResult.sdnListMatch.uid}</p>
                    </div>
                  ) : (
                    <div className="p-6 bg-[#0a0c14] border border-[#23263b] rounded-xl text-center text-xs font-mono text-emerald-400">
                      ✓ No matches found across OFAC SDN, Consolidated Sanctions List, or PEP database. Safe for transaction processing.
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-12 text-center text-zinc-500 text-sm">
                Enter an individual or entity name on the left and click "Run OFAC SDN Sanctions Check".
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'sar' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-zinc-400">FINCEN SUSPICIOUS ACTIVITY REPORTS (SAR) LOG</span>
            <button
              onClick={() => setIsSarModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 text-white text-xs font-bold rounded-xl transition shadow cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">add_alert</span>
              File New SAR Report
            </button>
          </div>

          <div className="bg-[#121420] border border-[#23263b] rounded-2xl overflow-hidden shadow-xl divide-y divide-[#23263b]">
            {sarReports.map((sar) => (
              <div key={sar.id} className="p-5 hover:bg-[#161826] transition space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">SAR #{sar.id} - {sar.subjectName}</span>
                    <span className="px-2 py-0.5 text-[10px] font-mono font-semibold rounded bg-rose-500/20 text-rose-400 border border-rose-500/30 uppercase">
                      {sar.suspiciousActivityCategory.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <span className="text-sm font-bold font-mono text-rose-400">${(sar.dollarAmountInvolved ?? 0).toLocaleString()}</span>
                </div>

                <p className="text-xs text-zinc-300 leading-relaxed bg-[#0a0c14] p-3 rounded-xl border border-[#23263b]">
                  {sar.narrativeSummary}
                </p>

                <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500">
                  <span>Subject Identifier: {sar.subjectAbaOrAddress}</span>
                  <span>BSA Filing Officer: {sar.filingOfficer} • Filed: {new Date(sar.filedAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
            {sarReports.length === 0 && (
              <div className="p-8 text-center text-zinc-500 text-sm">No SAR reports filed.</div>
            )}
          </div>
        </div>
      )}

      {/* FILE SAR MODAL */}
      {isSarModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#121420] border border-[#2f334d] rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#23263b] pb-3">
              <h4 className="text-sm font-bold text-white">File FinCEN Suspicious Activity Report (SAR)</h4>
              <button onClick={() => setIsSarModalOpen(false)} className="text-zinc-400 hover:text-white">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleFileSar} className="space-y-3">
              <div>
                <label className="block text-xs font-mono text-zinc-400 mb-1">SUBJECT NAME / ENTITY</label>
                <input
                  type="text"
                  value={sarSubject}
                  onChange={(e) => setSarSubject(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-xs text-white focus:outline-none focus:border-rose-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1">CATEGORY</label>
                  <select
                    value={sarCategory}
                    onChange={(e) => setSarCategory(e.target.value as any)}
                    className="w-full px-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-xs text-white focus:outline-none focus:border-rose-500"
                  >
                    <option value="structuring">Structuring / Smurfing</option>
                    <option value="money_laundering">Money Laundering</option>
                    <option value="sanctions_evasion">Sanctions Evasion</option>
                    <option value="terrorist_financing">Terrorist Financing</option>
                    <option value="identity_theft">Identity Theft / Account Takeover</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1">AMOUNT INVOLVED ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    value={sarAmount}
                    onChange={(e) => setSarAmount(e.target.value)}
                    className="w-full px-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-xs font-mono text-white focus:outline-none focus:border-rose-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-zinc-400 mb-1">IDENTIFIER (ABA / SWIFT / WALLET)</label>
                <input
                  type="text"
                  value={sarAba}
                  onChange={(e) => setSarAba(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-xs font-mono text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-zinc-400 mb-1">NARRATIVE SUMMARY OF SUSPICIOUS ACTIVITY</label>
                <textarea
                  rows={4}
                  value={sarNarrative}
                  onChange={(e) => setSarNarrative(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0a0c14] border border-[#2f334d] rounded-xl text-xs text-zinc-200 focus:outline-none focus:border-rose-500"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsSarModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white bg-[#1c1f30] rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 rounded-xl shadow cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Filing SAR Report...' : 'Submit FinCEN SAR Filing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
