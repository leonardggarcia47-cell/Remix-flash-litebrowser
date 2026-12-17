import React from 'react';
import { ShieldCheck, FileText, CheckCircle2, Award, Scale, Globe, Building2, Cpu, ExternalLink } from 'lucide-react';
import { AnikaLamborghiniPartnership } from '../../types/anikaLamborghini';

interface PartnershipAgreementViewProps {
  partnership: AnikaLamborghiniPartnership;
  onOpenAcquisitionTab: () => void;
  onOpenLawyer?: () => void;
}

export const PartnershipAgreementView: React.FC<PartnershipAgreementViewProps> = ({
  partnership,
  onOpenAcquisitionTab,
  onOpenLawyer
}) => {
  return (
    <div className="space-y-6 text-slate-100">
      
      {/* Executive Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-950/80 via-slate-900 to-black border border-purple-500/40 p-6 shadow-2xl">
        <div className="absolute -top-12 -right-12 w-64 h-64 rounded-full bg-purple-600/10 blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-purple-500/20 border border-purple-400/50 flex items-center justify-center text-3xl shadow-lg shrink-0">
              ⚡
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-900/80 text-purple-300 border border-purple-500/50 font-mono">
                  ANIKA INC. × AUTOMOBILI LAMBORGHINI S.P.A.
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/50 flex items-center gap-1 font-mono">
                  <CheckCircle2 className="w-3.5 h-3.5" /> RATIFIED & EXECUTED
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-950/80 text-amber-300 border border-amber-500/40 font-mono">
                  PURPLE MONSTER 1,200V
                </span>
              </div>
              <h2 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
                STRATEGIC PARTNERSHIP & BUSINESS ACQUISITION TREATY
              </h2>
              <p className="text-xs text-purple-200/80 max-w-2xl mt-1">
                Strategic industrial alliance uniting Anika Incorporated’s AI & Treasury infrastructure with Automobili Lamborghini S.p.A.’s hyper-electric powertrain engineering and flagship dealership concessions.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onOpenAcquisitionTab}
              className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-950/50 transition flex items-center gap-2 cursor-pointer border border-purple-400/40"
            >
              <Award className="w-4 h-4" />
              <span>Review M&A Dealership Acquisition</span>
            </button>
            {onOpenLawyer && (
              <button
                onClick={onOpenLawyer}
                className="px-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-xl transition flex items-center gap-1.5 border border-slate-700 cursor-pointer"
              >
                <Scale className="w-4 h-4 text-amber-400" />
                <span>AI Legal Counsel</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bilateral Parties Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* Party 1: Anika Incorporated */}
        <div className="bg-slate-900/90 border border-purple-500/30 rounded-xl p-5 backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-purple-500/20 pb-3 mb-4">
            <div className="flex items-center gap-2.5">
              <Building2 className="w-5 h-5 text-purple-400" />
              <h3 className="font-bold text-sm text-purple-200 tracking-wider">PRIMARY CONTRACTING PARTY</h3>
            </div>
            <span className="text-[11px] font-mono text-purple-300 bg-purple-950/80 px-2 py-0.5 rounded border border-purple-500/40">
              PARTY A
            </span>
          </div>
          
          <div className="space-y-3 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Legal Name:</span>
              <span className="font-bold text-white">{partnership.primaryParty.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Entity Structure:</span>
              <span className="text-slate-200">{partnership.primaryParty.entityType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Jurisdiction:</span>
              <span className="text-slate-200">{partnership.primaryParty.jurisdiction}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">EIN Registration:</span>
              <span className="font-mono text-purple-300">{partnership.primaryParty.einNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Authorized Signatory:</span>
              <span className="font-bold text-amber-300">{partnership.primaryParty.signatory}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Signatory Title:</span>
              <span className="text-slate-300">{partnership.primaryParty.title}</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-slate-800">
              <span className="text-slate-400">Settlement Treasury:</span>
              <span className="font-mono text-[11px] text-cyan-300 truncate max-w-[200px]" title={partnership.primaryParty.walletAddress}>
                {partnership.primaryParty.walletAddress}
              </span>
            </div>
          </div>
        </div>

        {/* Party 2: Automobili Lamborghini S.p.A. */}
        <div className="bg-slate-900/90 border border-amber-500/30 rounded-xl p-5 backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-amber-500/20 pb-3 mb-4">
            <div className="flex items-center gap-2.5">
              <Globe className="w-5 h-5 text-amber-400" />
              <h3 className="font-bold text-sm text-amber-200 tracking-wider">COUNTERPARTY CONGLOMERATE</h3>
            </div>
            <span className="text-[11px] font-mono text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-500/40">
              PARTY B
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Legal Name:</span>
              <span className="font-bold text-white">{partnership.counterparty.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Entity Type:</span>
              <span className="text-slate-200">{partnership.counterparty.entityType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Global Headquarters:</span>
              <span className="text-slate-200">{partnership.counterparty.headquarters}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Commercial Registry:</span>
              <span className="font-mono text-amber-300">{partnership.counterparty.registryCode}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Authorized Signatory:</span>
              <span className="font-bold text-amber-300">{partnership.counterparty.signatory}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Signatory Title:</span>
              <span className="text-slate-300">{partnership.counterparty.title}</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-slate-800">
              <span className="text-slate-400">Manufacturing Plant:</span>
              <span className="text-[11px] text-emerald-300">Sant'Agata Bolognese EV Complex</span>
            </div>
          </div>
        </div>

      </div>

      {/* Core Partnership Pillars */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5">
        <h3 className="font-bold text-sm text-white mb-3 flex items-center gap-2 font-mono">
          <FileText className="w-4 h-4 text-purple-400" />
          KEY OPERATIONAL & STATUTORY COVENANTS OF THE AGREEMENT
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          
          <div className="bg-purple-950/30 border border-purple-500/20 rounded-lg p-4 space-y-2">
            <div className="flex items-center gap-2 text-purple-300 font-bold">
              <Cpu className="w-4 h-4" />
              <span>1. The Purple Monster Architecture</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              Automobili Lamborghini S.p.A. licenses and integrates the proprietary 1,200V Silicon Carbide quad-inverter architecture, producing 2,040 horsepower with 10,000 Hz neural torque vectoring.
            </p>
          </div>

          <div className="bg-cyan-950/30 border border-cyan-500/20 rounded-lg p-4 space-y-2">
            <div className="flex items-center gap-2 text-cyan-300 font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>2. Gemini 3.1 AI Co-Pilot Enclave</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              Every vehicle produced under this partnership features onboard DeepMind neural vision SLAM, autonomous apex calculation, predictive cooling, and FIDO2 biometric passkey authentication.
            </p>
          </div>

          <div className="bg-emerald-950/30 border border-emerald-500/20 rounded-lg p-4 space-y-2">
            <div className="flex items-center gap-2 text-emerald-300 font-bold">
              <Award className="w-4 h-4" />
              <span>3. Dealership Franchise Acquisition</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              Anika Incorporated executes full commercial acquisition of premier Lamborghini dealership concessions (Beverly Hills & Pacific Northwest) with exclusive North American distribution rights.
            </p>
          </div>

        </div>
      </div>

      {/* Digital Signatures & Legal Sealing Block */}
      <div className="bg-black/60 border border-purple-500/40 rounded-xl p-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-purple-500/20 pb-4 mb-4">
          <div>
            <h4 className="text-sm font-bold text-white font-mono flex items-center gap-2">
              <Scale className="w-4 h-4 text-purple-400" />
              EXECUTED BILATERAL SIGNATURES & IMMUTABLE BASE L2 RECORD
            </h4>
            <p className="text-xs text-slate-400">
              Governed by Delaware General Corporation Law (DGCL § 122) & Italian Civil Code Art. 2479.
            </p>
          </div>
          <span className="font-mono text-xs text-emerald-400 bg-emerald-950/80 px-2.5 py-1 rounded border border-emerald-500/40">
            FRE 902(14) SELF-AUTHENTICATING
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          
          <div className="p-4 bg-slate-900/60 rounded-lg border border-purple-500/20 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Signed on behalf of Anika Inc.:</span>
              <span className="text-emerald-400 font-mono font-bold">VERIFIED</span>
            </div>
            <div className="font-serif italic text-base text-purple-300 border-b border-dashed border-slate-700 pb-1">
              Leonard Garcia
            </div>
            <div className="text-[11px] text-slate-400">
              Leonard Garcia • Chairman & Chief Executive Officer • Anika Incorporated
            </div>
            <div className="font-mono text-[10px] text-purple-400/80">
              Secp256r1 FIDO2 Enclave Signature: 0x9f81bc42...a90e44b8
            </div>
          </div>

          <div className="p-4 bg-slate-900/60 rounded-lg border border-amber-500/20 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Signed on behalf of Lamborghini S.p.A.:</span>
              <span className="text-emerald-400 font-mono font-bold">VERIFIED</span>
            </div>
            <div className="font-serif italic text-base text-amber-300 border-b border-dashed border-slate-700 pb-1">
              Stephan Winkelmann
            </div>
            <div className="text-[11px] text-slate-400">
              Stephan Winkelmann • Chairman & CEO • Automobili Lamborghini S.p.A.
            </div>
            <div className="font-mono text-[10px] text-amber-400/80">
              Corporate Seal Hash: SHA256:7f4a8b9c20491024...e2d199
            </div>
          </div>

        </div>

        <div className="mt-4 pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Base L2 Smart Contract:</span>
            <span className="font-mono text-cyan-300">{partnership.baseContractAddress}</span>
          </div>
          <div className="text-slate-400 font-mono">
            Transaction Block: #24,891,042 • Gas Used: 142,890 Gwei
          </div>
        </div>
      </div>

    </div>
  );
};
