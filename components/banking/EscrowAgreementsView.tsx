import React, { useState, useEffect } from 'react';
import { EscrowAgreement, LetterOfCredit, BankAccount } from '../../types/banking';
import { bankingService } from '../../services/bankingService';

interface EscrowAgreementsViewProps {
  accounts: BankAccount[];
  onRefresh: () => void;
  onShowToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export const EscrowAgreementsView: React.FC<EscrowAgreementsViewProps> = ({
  accounts,
  onRefresh,
  onShowToast
}) => {
  const [escrows, setEscrows] = useState<EscrowAgreement[]>([]);
  const [lettersOfCredit, setLettersOfCredit] = useState<LetterOfCredit[]>([]);
  const [loading, setLoading] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'escrow' | 'lc'>('escrow');

  // New Escrow Form
  const [title, setTitle] = useState('Commercial Acquisition of AI Intellectual Property & Model Weights');
  const [buyerName, setBuyerName] = useState('Leonard G. Garcia (Principal)');
  const [sellerName, setSellerName] = useState('Synthesis Dynamics Research Inc.');
  const [sellerAddress, setSellerAddress] = useState('0x87aA154E410C5D76e6212bFA92798e1F97c2763D');
  const [escrowAmount, setEscrowAmount] = useState('150000');

  const fetchAgreements = async () => {
    setLoading(true);
    const data = await bankingService.getEscrowAgreements();
    setEscrows(data.escrows || []);
    setLettersOfCredit(data.lettersOfCredit || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchAgreements();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await bankingService.createEscrowAgreement({
      title,
      buyerName,
      sellerName,
      sellerAccountOrAddress: sellerAddress,
      totalEscrowAmount: parseFloat(escrowAmount),
      milestones: [
        { title: 'Due Diligence & Repository Handover', amount: parseFloat(escrowAmount) * 0.5, conditionDescription: 'Full verified checksum match of repository weights' },
        { title: 'Final Closing & Fiduciary Release', amount: parseFloat(escrowAmount) * 0.5, conditionDescription: 'Board resolution of assignment' }
      ]
    });
    setLoading(false);
    if (res.success) {
      onShowToast(res.message, 'success');
      setIsCreateOpen(false);
      fetchAgreements();
      onRefresh();
    } else {
      onShowToast(res.message, 'error');
    }
  };

  const handleRelease = async (escrowId: string, milestoneId: string) => {
    setLoading(true);
    const res = await bankingService.releaseEscrowMilestone(escrowId, milestoneId);
    setLoading(false);
    if (res.success) {
      onShowToast(res.message, 'success');
      fetchAgreements();
      onRefresh();
    } else {
      onShowToast(res.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 bg-[#121420] border border-[#23263b] rounded-2xl">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-white tracking-wide">Fiduciary Escrows & Documentary Letters of Credit (LC)</h3>
            <span className="px-2 py-0.5 text-[10px] font-mono font-semibold rounded bg-purple-500/20 text-purple-400 border border-purple-500/30">
              SWIFT MT700 / UCP 600 Fiduciary
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Institutional multi-signature escrow vaults, milestone disbursements, and irrevocable documentary credit lines for global trade.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#0e1019] p-1 border border-[#23263b] rounded-xl">
            <button
              onClick={() => setActiveTab('escrow')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                activeTab === 'escrow' ? 'bg-purple-600 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Escrows ({escrows.length})
            </button>
            <button
              onClick={() => setActiveTab('lc')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                activeTab === 'lc' ? 'bg-purple-600 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Letters of Credit ({lettersOfCredit.length})
            </button>
          </div>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold rounded-xl transition shadow cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">add_circle</span>
            New Escrow Vault
          </button>
        </div>
      </div>

      {activeTab === 'escrow' && (
        <div className="space-y-4">
          {escrows.map((esc) => (
            <div key={esc.id} className="p-6 bg-[#121420] border border-[#23263b] rounded-2xl space-y-4 shadow-lg">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-[#23263b] pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-white">{esc.title}</span>
                    <span className="px-2 py-0.5 text-[10px] font-mono font-semibold rounded bg-purple-500/20 text-purple-400 border border-purple-500/30">
                      {esc.status.toUpperCase()}
                    </span>
                  </div>
                  <span className="text-xs text-zinc-400 font-mono">Vault ID: {esc.id} • Created {new Date(esc.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="text-right">
                  <span className="text-xs text-zinc-400 block font-mono">TOTAL ESCROW VALUE</span>
                  <span className="text-xl font-bold font-mono text-emerald-400">${(esc.totalEscrowAmount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
              </div>

              {/* Parties & Balances */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 bg-[#0a0c14] border border-[#23263b] rounded-xl font-mono text-xs">
                <div>
                  <span className="text-zinc-500 block text-[10px]">BUYER / DEPOSITOR</span>
                  <span className="text-white font-bold">{esc.buyerName}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-[10px]">SELLER / BENEFICIARY</span>
                  <span className="text-white font-bold">{esc.sellerName}</span>
                  <span className="text-[10px] text-zinc-400 block truncate">{esc.sellerAccountOrAddress}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-[10px]">LOCKED VAULT BALANCE</span>
                  <span className="text-emerald-400 font-bold">${(esc.lockedBalance ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
              </div>

              {/* Milestones */}
              <div className="space-y-2">
                <span className="text-xs font-mono text-zinc-400 font-semibold">MILESTONE DISBURSEMENT SCHEDULE</span>
                <div className="space-y-2">
                  {(esc.milestones || []).map((m) => (
                    <div key={m.id} className="p-3 bg-[#171a2b] border border-[#272b44] rounded-xl flex items-center justify-between gap-4">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">{m.title}</span>
                          <span className={`px-2 py-0.5 text-[9px] font-mono rounded ${
                            m.status === 'released' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                          }`}>
                            {m.status.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-400">{m.conditionDescription}</p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-sm font-bold font-mono text-white">${(m.amount ?? 0).toLocaleString()}</span>
                        {m.status !== 'released' && (
                          <button
                            onClick={() => handleRelease(esc.id, m.id)}
                            disabled={loading}
                            className="px-3 py-1.5 text-xs font-bold text-white bg-purple-600 hover:bg-purple-500 rounded-lg transition shadow cursor-pointer"
                          >
                            Release Funds
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
          {escrows.length === 0 && (
            <div className="p-8 text-center text-zinc-500 text-sm">No active escrow agreements found.</div>
          )}
        </div>
      )}

      {activeTab === 'lc' && (
        <div className="space-y-4">
          {lettersOfCredit.map((lc) => (
            <div key={lc.id} className="p-6 bg-[#121420] border border-[#23263b] rounded-2xl space-y-4">
              <div className="flex items-start justify-between border-b border-[#23263b] pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-white">Irrevocable Documentary LC #{lc.lcNumber}</span>
                    <span className="px-2 py-0.5 text-[10px] font-mono font-semibold rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">
                      UCP 600 COMPLIANT
                    </span>
                  </div>
                  <span className="text-xs text-zinc-400 font-mono">Issuing Bank: {lc.issuingBank} • Advising: {lc.advisingBank}</span>
                </div>
                <div className="text-right">
                  <span className="text-xs text-zinc-400 block font-mono">CREDIT AMOUNT</span>
                  <span className="text-xl font-bold font-mono text-emerald-400">${(lc.amount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })} {lc.currency || 'USD'}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
                <div className="p-3 bg-[#0a0c14] rounded-xl border border-[#23263b]">
                  <span className="text-zinc-500 block text-[10px]">APPLICANT (BUYER)</span>
                  <span className="text-white font-bold">{lc.applicantName}</span>
                </div>
                <div className="p-3 bg-[#0a0c14] rounded-xl border border-[#23263b]">
                  <span className="text-zinc-500 block text-[10px]">BENEFICIARY (SELLER)</span>
                  <span className="text-white font-bold">{lc.beneficiaryName}</span>
                </div>
              </div>

              <div className="p-3 bg-[#0a0c14] rounded-xl border border-[#23263b] text-xs font-mono space-y-1">
                <span className="text-zinc-500 block text-[10px]">REQUIRED SHIPPING & TRADE DOCUMENTS</span>
                <div className="flex flex-wrap gap-2 pt-1">
                  {lc.requiredDocuments.map((doc, idx) => (
                    <span key={idx} className="px-2 py-1 bg-[#1c1f30] text-zinc-300 rounded border border-[#2f334d]">
                      ✓ {doc}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
          {lettersOfCredit.length === 0 && (
            <div className="p-8 text-center text-zinc-500 text-sm">No Letters of Credit active.</div>
          )}
        </div>
      )}

      {/* CREATE ESCROW MODAL */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#121420] border border-[#2f334d] rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#23263b] pb-3">
              <h4 className="text-sm font-bold text-white">Create Fiduciary Escrow Agreement</h4>
              <button onClick={() => setIsCreateOpen(false)} className="text-zinc-400 hover:text-white">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs font-mono text-zinc-400 mb-1">TRANSACTION TITLE</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-zinc-400 mb-1">BENEFICIARY (SELLER) LEGAL NAME</label>
                <input
                  type="text"
                  value={sellerName}
                  onChange={(e) => setSellerName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-zinc-400 mb-1">BENEFICIARY PAYOUT ADDRESS / BANK ACCOUNT</label>
                <input
                  type="text"
                  value={sellerAddress}
                  onChange={(e) => setSellerAddress(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-xs font-mono text-white focus:outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-zinc-400 mb-1">TOTAL ESCROW AMOUNT (USD)</label>
                <input
                  type="number"
                  step="0.01"
                  min="1000"
                  value={escrowAmount}
                  onChange={(e) => setEscrowAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-sm font-mono text-white focus:outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white bg-[#1c1f30] rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 rounded-xl shadow cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Locking Fiduciary Funds...' : 'Deploy Escrow Vault'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
