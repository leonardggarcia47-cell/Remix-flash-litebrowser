import React, { useState } from 'react';
import { RealEstateProperty, ProofOfFundsCertificate } from '../../types/realEstateAcquisition';
import { realEstateAcquisitionService } from '../../services/realEstateAcquisitionService';

interface PurchaseContractViewerProps {
  property: RealEstateProperty;
  offerPrice: number;
  earnestMoney: number;
  closingDays: number;
  onExecuteContract: () => void;
  onClose?: () => void;
}

export const PurchaseContractViewer: React.FC<PurchaseContractViewerProps> = ({
  property,
  offerPrice,
  earnestMoney,
  closingDays,
  onExecuteContract,
  onClose
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'CONTRACT' | 'POF_LETTER' | 'DEED_CER'>('CONTRACT');
  const [isSigned, setIsSigned] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const contractText = realEstateAcquisitionService.generatePurchaseAgreementText(
    property,
    offerPrice,
    earnestMoney,
    closingDays
  );

  const pof: ProofOfFundsCertificate = realEstateAcquisitionService.getProofOfFunds();

  const handleCopy = () => {
    navigator.clipboard.writeText(contractText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-[#0e101c] border border-[#232942] rounded-2xl p-6 text-white max-w-5xl mx-auto shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#1e2338]">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-500/20 text-purple-300 rounded-xl border border-purple-500/40">
            <span className="material-symbols-outlined text-[24px]">description</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              Legal Purchase Contract & Proof of Funds Hub
            </h2>
            <p className="text-xs text-slate-400">
              State-Compliant Real Estate Purchase Contract • UCC Article 12 CER Legal Record
            </p>
          </div>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-[#1f2438] transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        )}
      </div>

      {/* Sub-tabs */}
      <div className="flex items-center gap-2 my-4 border-b border-[#1e2338] pb-2">
        <button
          type="button"
          onClick={() => setActiveSubTab('CONTRACT')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeSubTab === 'CONTRACT'
              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/50'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">article</span>
          Real Estate Purchase Agreement
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('POF_LETTER')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeSubTab === 'POF_LETTER'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">verified</span>
          $25M Liquid Proof of Funds (POF)
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('DEED_CER')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeSubTab === 'DEED_CER'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">token</span>
          UCC Art. 12 CER Smart Deed
        </button>
      </div>

      {/* TAB 1: Real Estate Purchase Agreement */}
      {activeSubTab === 'CONTRACT' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-xs text-slate-300 font-medium">
              Purchase Price: <span className="text-emerald-400 font-bold">${offerPrice.toLocaleString()}</span> • EMD: <span className="text-cyan-300 font-bold">${earnestMoney.toLocaleString()}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1 px-2.5 py-1 bg-[#181d2e] hover:bg-[#232942] text-slate-300 rounded-lg text-xs border border-[#2e3758]"
              >
                <span className="material-symbols-outlined text-[14px]">
                  {copied ? 'check' : 'content_copy'}
                </span>
                {copied ? 'Copied' : 'Copy Text'}
              </button>
            </div>
          </div>

          <div className="bg-[#080910] border border-[#1e2338] rounded-xl p-4 max-h-80 overflow-y-auto font-mono text-xs text-slate-300 whitespace-pre-wrap leading-relaxed custom-scrollbar shadow-inner">
            {contractText}
          </div>

          {/* E-Sign & Seal Footer */}
          <div className="bg-[#141828] border border-[#232942] rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="esign-checkbox"
                checked={isSigned}
                onChange={(e) => setIsSigned(e.target.checked)}
                className="w-4 h-4 rounded accent-emerald-500 cursor-pointer"
              />
              <label htmlFor="esign-checkbox" className="text-xs text-slate-300 cursor-pointer">
                I authorize electronic signature & cryptographic timestamping for{' '}
                <strong className="text-white">OmniEstate Acquisitions Trust</strong>.
              </label>
            </div>

            <button
              type="button"
              disabled={!isSigned}
              onClick={onExecuteContract}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg transition-all ${
                isSigned
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-black cursor-pointer hover:from-emerald-400 hover:to-teal-400'
                  : 'bg-[#1e2338] text-slate-500 cursor-not-allowed'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">draw</span>
              Execute Contract & Open Escrow
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: Proof of Funds Certificate */}
      {activeSubTab === 'POF_LETTER' && (
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-[#121626] to-[#0c0e18] border border-emerald-500/40 rounded-2xl p-6 relative overflow-hidden shadow-xl">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl" />

            <div className="flex items-start justify-between pb-4 border-b border-emerald-500/20">
              <div>
                <div className="text-[10px] text-emerald-400 font-mono uppercase tracking-widest font-bold">
                  OFFICIAL LIQUIDITY CERTIFICATION
                </div>
                <h3 className="text-base font-bold text-white mt-0.5">
                  Institutional Banking & Treasury Proof of Funds
                </h3>
              </div>
              <div className="text-right font-mono text-[11px] text-slate-400">
                <div>Ref: {pof.certificateId}</div>
                <div className="text-emerald-400">Status: ACTIVE & VERIFIED</div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-5 text-xs">
              <div className="space-y-1">
                <span className="text-slate-400">Account Holder / Entity:</span>
                <div className="font-bold text-white">{pof.issuedTo}</div>
              </div>

              <div className="space-y-1">
                <span className="text-slate-400">Issuing Clearing Institution:</span>
                <div className="font-semibold text-slate-200">{pof.issuingInstitution}</div>
              </div>

              <div className="space-y-1">
                <span className="text-slate-400">Certified Liquid Reserve Balance:</span>
                <div className="font-black text-emerald-400 text-base font-mono">
                  ${pof.certifiedLiquidityUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-slate-400">Allocated for Real Estate Purchases:</span>
                <div className="font-black text-cyan-300 text-base font-mono">
                  ${pof.availableForRealEstateAcquisition.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                </div>
              </div>
            </div>

            <div className="p-3 bg-[#080a12] rounded-xl border border-[#1e2338] font-mono text-[10px] text-slate-400 space-y-1">
              <div>Cryptographic Settlement Hash: {pof.verificationHash}</div>
              <div>Statutory Standard: {pof.legalStandard}</div>
              <div>Valid Through: {pof.validThrough}</div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: UCC Art 12 CER Deed */}
      {activeSubTab === 'DEED_CER' && (
        <div className="space-y-4">
          <div className="bg-[#121626] border border-cyan-500/30 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-cyan-300 font-bold text-sm">
              <span className="material-symbols-outlined text-[20px]">verified_user</span>
              UCC Article 12 Controllable Electronic Record (CER) Perfection
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Real estate deeds executed on this platform are simultaneously perfected under UCC Article 12 § 12-105 as Controllable Electronic Records, giving the purchaser superior statutory ownership rights with instant cryptographic immutability.
            </p>
            <div className="p-3 bg-[#090b14] rounded-xl border border-[#1e2338] font-mono text-[11px] text-slate-300 space-y-1">
              <div>• Smart Deed Contract: <span className="text-cyan-400">0x845371A9f036E49Db912e756b1E83a987cFe9012</span></div>
              <div>• Base Network L2 Block: <span className="text-emerald-400">#21,984,102</span></div>
              <div>• Legal Jurisdiction: State of {property.address.state} • {property.address.county} County Recording Office</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
