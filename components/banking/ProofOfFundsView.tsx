import React, { useState } from 'react';
import { ProofOfFundsLetter, BankAccount } from '../../types/banking';
import { bankingService } from '../../services/bankingService';

interface ProofOfFundsViewProps {
  accounts: BankAccount[];
  onShowToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export const ProofOfFundsView: React.FC<ProofOfFundsViewProps> = ({
  accounts,
  onShowToast
}) => {
  const [addressedTo, setAddressedTo] = useState('To Whom It May Concern / Commercial Escrow Agent');
  const [letter, setLetter] = useState<ProofOfFundsLetter | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await bankingService.generateProofOfFunds(addressedTo);
    setLoading(false);
    if (res.success && res.letter) {
      setLetter(res.letter);
      onShowToast('Generated official cryptographic Proof of Funds letter', 'success');
    } else {
      onShowToast('Failed to generate Proof of Funds', 'error');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header Form */}
      <div className="p-5 bg-[#121420] border border-[#23263b] rounded-2xl space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white tracking-wide flex items-center gap-2">
              <span className="material-symbols-outlined text-amber-400 text-[20px]">verified_user</span>
              Official Proof of Funds (POF) & Statement Generator
            </h3>
            <p className="text-xs text-zinc-400 mt-1">
              Bank-attested notarized certificate of liquid capital, complete with cryptographic hash verification and QR verification code for escrow agents, underwriters, and institutional regulatory authorities.
            </p>
          </div>
        </div>

        <form onSubmit={handleGenerate} className="flex flex-col sm:flex-row items-end gap-3 pt-2">
          <div className="flex-1">
            <label className="block text-xs font-mono text-zinc-400 mb-1">ADDRESSED TO / RECIPIENT ENTITY</label>
            <input
              type="text"
              value={addressedTo}
              onChange={(e) => setAddressedTo(e.target.value)}
              className="w-full px-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-white text-xs font-bold rounded-xl shadow cursor-pointer transition disabled:opacity-50 shrink-0"
          >
            {loading ? 'Attesting Balances...' : 'Generate Official POF'}
          </button>
        </form>
      </div>

      {/* Generated Certificate / Letterhead View */}
      {letter && (
        <div className="bg-[#0b0c12] border-2 border-[#383d5e] rounded-2xl p-8 max-w-4xl mx-auto shadow-2xl space-y-6 text-zinc-200 font-serif relative overflow-hidden">
          {/* Subtle Watermark */}
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none text-white select-none">
            <span className="material-symbols-outlined text-[320px]">account_balance</span>
          </div>

          {/* Letterhead Header */}
          <div className="flex items-start justify-between border-b-2 border-[#2b304c] pb-6 font-sans">
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-yellow-600 flex items-center justify-center text-black font-bold text-xl shadow">
                  🏛️
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white tracking-wide uppercase">{letter.bankName}</h2>
                  <p className="text-xs text-zinc-400 font-mono">Institutional Wealth Management & Fiduciary Trust Division</p>
                </div>
              </div>
              <p className="text-[11px] text-zinc-400 pt-2 font-mono">
                Member Federal Reserve System • Routing: 121000358 • SWIFT: CHASUS33XXX
              </p>
            </div>

            <div className="text-right font-mono text-xs space-y-1">
              <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded font-bold">
                OFFICIAL CERTIFICATION
              </span>
              <p className="text-zinc-400 text-[11px] pt-1">Date: {new Date(letter.issueDate).toLocaleDateString()}</p>
              <p className="text-zinc-500 text-[10px]">Ref: {letter.id}</p>
            </div>
          </div>

          {/* Addressee */}
          <div className="space-y-1 font-sans text-xs">
            <p className="text-zinc-400 font-mono">ATTENTION:</p>
            <p className="text-white font-bold text-sm">{letter.addressedTo}</p>
          </div>

          {/* Subject */}
          <div className="py-2 border-y border-[#23263b] font-sans text-xs font-bold text-amber-300">
            SUBJECT: VERIFICATION OF FUNDS & FINANCIAL CAPACITY — {letter.accountHolderName}
          </div>

          {/* Body Text */}
          <div className="space-y-4 text-sm leading-relaxed text-zinc-300 font-serif">
            <p>
              This letter serves as official confirmation and attestation from <strong>{letter.bankName}</strong> that our client, <strong>{letter.accountHolderName}</strong>, currently maintains active, unencumbered deposit accounts in good standing with our institution.
            </p>

            <div className="my-4 p-4 bg-[#141724] border border-[#272c44] rounded-xl font-mono text-xs space-y-2">
              <div className="flex justify-between border-b border-[#23263b] pb-2 text-zinc-400">
                <span>VERIFIED TOTAL LIQUID CAPITAL (USD):</span>
                <span className="text-lg font-bold text-emerald-400">
                  ${(letter.totalVerifiedBalance ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between text-[11px] text-zinc-400">
                <span>Number of Verified Reserve Accounts:</span>
                <span className="text-white">{letter.accountsIncluded.length} Accounts</span>
              </div>
              <div className="flex justify-between text-[11px] text-zinc-400">
                <span>Cryptographic Proof Hash (SHA-256):</span>
                <span className="text-amber-400 truncate max-w-[280px]">{letter.verificationHash}</span>
              </div>
            </div>

            <p>
              These funds are free of any legal liens, levies, or claims and are fully available for immediate wire transfer, escrow deployment, commercial acquisition, or documentary credit settlement upon standard client authorization.
            </p>
          </div>

          {/* Signatures & Seal */}
          <div className="pt-6 border-t-2 border-[#2b304c] flex flex-col sm:flex-row items-center justify-between gap-6 font-sans">
            <div className="space-y-2 text-left">
              <div className="font-serif italic text-xl text-amber-200">
                Victoria Sterling
              </div>
              <div className="text-xs font-mono text-zinc-400">
                <strong className="text-white block">{letter.authorizedOfficer}</strong>
                <span>Senior Managing Director, Private Wealth Fiduciary</span>
              </div>
            </div>

            {/* Official Bank Stamp Graphic */}
            <div className="w-24 h-24 rounded-full border-2 border-dashed border-amber-500/60 flex flex-col items-center justify-center text-center p-2 text-amber-400 font-mono text-[9px] rotate-[-6deg] bg-amber-500/5">
              <span className="font-bold">FIRST RESERVE</span>
              <span>OFFICIAL SEAL</span>
              <span className="text-[7px]">VERIFIED 2026</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handlePrint}
                className="px-4 py-2 bg-[#1c1f30] hover:bg-[#282c44] border border-[#2f334d] text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 transition"
              >
                <span className="material-symbols-outlined text-[16px]">print</span>
                Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
