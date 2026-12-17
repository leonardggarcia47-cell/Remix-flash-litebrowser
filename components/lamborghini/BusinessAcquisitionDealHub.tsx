import React, { useState } from 'react';
import {
  Award,
  ShieldCheck,
  Building2,
  CheckCircle2,
  FileCheck,
  Coins,
  Scale,
  DollarSign,
  Briefcase,
  Layers,
  Sparkles,
  Lock,
  ArrowUpRight
} from 'lucide-react';
import { BusinessAcquisitionDeal } from '../../types/anikaLamborghini';
import { anikaLamborghiniService } from '../../services/anikaLamborghiniService';

interface BusinessAcquisitionDealHubProps {
  deal: BusinessAcquisitionDeal;
  onOpenLawyer?: () => void;
  onOpenBanking?: () => void;
}

export const BusinessAcquisitionDealHub: React.FC<BusinessAcquisitionDealHubProps> = ({
  deal,
  onOpenLawyer,
  onOpenBanking
}) => {
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionResult, setExecutionResult] = useState<any>(null);
  const [confirmedAmount, setConfirmedAmount] = useState<number>(128843400);
  const [selectedFundingSource, setSelectedFundingSource] = useState<string>('TREASURY_SWEEP_AND_MINING_POOL_BTC');
  const [buyerSignatory, setBuyerSignatory] = useState<string>('Leonard Garcia (CEO & Chief Systems Architect)');
  const [isRatified, setIsRatified] = useState<boolean>(deal.executionStatus === 'EXECUTED_ACQUIRED');

  const handleExecuteAcquisition = async () => {
    setIsExecuting(true);
    try {
      const res = await anikaLamborghiniService.executeBusinessAcquisition({
        buyerSignatory,
        paymentSource: selectedFundingSource,
        confirmedAmountUsd: confirmedAmount,
        targetAddress: deal.destinationAddress
      });

      setExecutionResult(res);
      setIsRatified(true);
    } catch (err: any) {
      console.error('Acquisition execution error:', err);
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className="space-y-6 text-slate-100">
      
      {/* M&A Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-950/80 via-slate-900 to-black border border-amber-500/40 p-6 shadow-2xl">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-3xl shadow-lg shrink-0">
              🏛️
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-900/80 text-amber-300 border border-amber-500/40 font-mono">
                  M&A BUSINESS ACQUISITION
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-900/80 text-purple-300 border border-purple-500/40 font-mono">
                  ANIKA INCORPORATED
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/50 font-mono flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {isRatified ? 'ACQUIRED & RATIFIED' : 'BINDING TERM SHEET ACTIVE'}
                </span>
              </div>
              <h2 className="text-2xl font-black tracking-tight text-white">
                LAMBORGHINI DEALERSHIP & CONCESSION ACQUISITION
              </h2>
              <p className="text-xs text-amber-200/80 max-w-2xl mt-1">
                Statutory Master Asset Purchase Agreement (APA) securing premier Lamborghini Beverly Hills and Pacific Northwest Dealership Concessions and North America Purple Monster distribution rights.
              </p>
            </div>
          </div>

          <div className="text-right">
            <div className="text-xs text-slate-400 font-mono">ENTERPRISE TRANSACTION VALUATION</div>
            <div className="text-3xl font-black text-amber-300 font-mono">
              ${(deal.totalPurchasePriceUsd / 1000000).toFixed(1)}M USD
            </div>
            <div className="text-[11px] text-purple-300 font-mono">
              Backed by Treasury + Mining Pool BTC
            </div>
          </div>
        </div>
      </div>

      {/* Financial Structure & Target Concessions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* Deal Financial Structure */}
        <div className="bg-slate-900/90 border border-amber-500/30 rounded-xl p-5">
          <div className="flex items-center justify-between border-b border-amber-500/20 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-amber-400" />
              <h3 className="font-bold text-sm text-white font-mono">
                ACQUISITION FINANCIAL & ESCROW STRUCTURE
              </h3>
            </div>
            <span className="text-xs font-mono text-amber-300 bg-amber-950 px-2 py-0.5 rounded border border-amber-500/30">
              MULTI-ASSET RAILS
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center p-2.5 bg-slate-950/70 rounded-lg border border-slate-800">
              <span className="text-slate-400">Total Purchase Price:</span>
              <span className="font-bold font-mono text-white text-sm">
                ${deal.totalPurchasePriceUsd.toLocaleString()} USD
              </span>
            </div>

            <div className="flex justify-between items-center p-2.5 bg-slate-950/70 rounded-lg border border-slate-800">
              <span className="text-slate-400">Earnest Escrow Deposit:</span>
              <span className="font-bold font-mono text-amber-300 text-sm">
                ${deal.earnestDepositUsd.toLocaleString()} USD (5.2%)
              </span>
            </div>

            <div className="flex justify-between items-center p-2.5 bg-slate-950/70 rounded-lg border border-slate-800">
              <span className="text-slate-400">Crypto Settlement Equivalent:</span>
              <span className="font-bold font-mono text-amber-400">
                {deal.cryptoEquivalentBtc} BTC ($128,843.40 Pool Inflow)
              </span>
            </div>

            <div className="flex justify-between items-center p-2.5 bg-slate-950/70 rounded-lg border border-slate-800">
              <span className="text-slate-400">Target Mining Pool & Vault Address:</span>
              <span className="font-mono text-cyan-300 text-[11px] truncate max-w-[200px]" title={deal.destinationAddress}>
                {deal.destinationAddress}
              </span>
            </div>

            <div className="flex justify-between items-center p-2.5 bg-slate-950/70 rounded-lg border border-slate-800">
              <span className="text-slate-400">Custodial Escrow Trust:</span>
              <span className="text-slate-300 text-[11px] text-right max-w-[240px]">
                {deal.escrowAgent}
              </span>
            </div>
          </div>
        </div>

        {/* Target Dealerships & Commercial Rights */}
        <div className="bg-slate-900/90 border border-purple-500/30 rounded-xl p-5">
          <div className="flex items-center justify-between border-b border-purple-500/20 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-purple-400" />
              <h3 className="font-bold text-sm text-white font-mono">
                ACQUIRED CONCESSIONS & EXCLUSIVE ASSETS
              </h3>
            </div>
            <span className="text-xs font-mono text-purple-300 bg-purple-950 px-2 py-0.5 rounded border border-purple-500/30">
              4 PRIME LOCATIONS
            </span>
          </div>

          <div className="space-y-2.5">
            {deal.dealershipLocations.map((loc, idx) => (
              <div
                key={idx}
                className="p-3 bg-purple-950/30 border border-purple-500/20 rounded-xl flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-lg bg-purple-900/80 text-purple-300 font-mono font-bold flex items-center justify-center text-xs">
                    0{idx + 1}
                  </div>
                  <span className="font-bold text-white">{loc}</span>
                </div>
                <span className="font-mono text-[10px] text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30">
                  100% EQUITY
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 text-xs text-slate-300 space-y-1">
            <div className="font-bold text-purple-300 font-mono mb-1">STATUTORY FILINGS & LIEN REGISTRY:</div>
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-400">Delaware UCC-1 Lien:</span>
              <span className="font-mono text-white">{deal.uccFilingNumber}</span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-400">SEC Form 8-K / Schedule 13D:</span>
              <span className="font-mono text-emerald-400">{deal.secForm8kStatus}</span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-400">Base L2 Asset Contract:</span>
              <span className="font-mono text-cyan-300">{deal.baseL2TokenContract}</span>
            </div>
          </div>
        </div>

      </div>

      {/* Execution Room & Corporate Board Resolution */}
      <div className="bg-black/70 border border-amber-500/50 rounded-2xl p-6 shadow-2xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-amber-500/30 pb-4 mb-5">
          <div>
            <h3 className="text-base font-black text-white font-mono flex items-center gap-2">
              <Scale className="w-5 h-5 text-amber-400" />
              BOARD OF DIRECTORS RATIFICATION & TRANSACTION CLOSING
            </h3>
            <p className="text-xs text-slate-400">
              Pursuant to Delaware General Corporation Law (DGCL § 141) and unanimous consent of Anika Incorporated.
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            {onOpenLawyer && (
              <button
                onClick={onOpenLawyer}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-lg transition flex items-center gap-1.5 border border-slate-700 cursor-pointer"
              >
                <span>Law Dictionary Audit</span>
              </button>
            )}
            {onOpenBanking && (
              <button
                onClick={onOpenBanking}
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-black font-bold text-xs rounded-lg transition flex items-center gap-1.5 cursor-pointer"
              >
                <span>Fed ON RRP Wire</span>
              </button>
            )}
          </div>
        </div>

        {isRatified && executionResult ? (
          <div className="p-5 bg-emerald-950/40 border border-emerald-500/60 rounded-xl space-y-4">
            <div className="flex items-center gap-3 text-emerald-400 font-bold text-sm font-mono">
              <CheckCircle2 className="w-6 h-6 shrink-0" />
              <span>ACQUISITION CLOSED: ANIKA INCORPORATED IS NOW OFFICIAL OWNER OF LAMBORGHINI CONCESSIONS</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
              <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800 space-y-1.5">
                <div className="text-slate-400">TRANSACTION HASH:</div>
                <div className="text-cyan-300 truncate" title={executionResult.transactionHash}>
                  {executionResult.transactionHash}
                </div>
                <div className="text-slate-400 mt-2">TOKENIZED ASSET CONTRACT:</div>
                <div className="text-purple-300 truncate" title={executionResult.tokenizedAssetContract}>
                  {executionResult.tokenizedAssetContract}
                </div>
              </div>

              <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800 space-y-1.5">
                <div className="text-slate-400">CERTIFICATE EVIDENCE:</div>
                <div className="text-emerald-300">
                  {executionResult.closingRecord.settlementDetails.fre902Certification}
                </div>
                <div className="text-slate-400 mt-2">FIPS 140-3 HSM SEAL:</div>
                <div className="text-amber-300">
                  {executionResult.closingRecord.settlementDetails.fipsHsmLevel4Attestation}
                </div>
              </div>
            </div>

            <div className="p-3 bg-black/60 rounded-lg text-xs text-slate-300 space-y-1">
              <div className="font-bold text-white font-mono">ACQUIRED STATUTORY RIGHTS:</div>
              {executionResult.closingRecord.dealershipRights.map((right: string, i: number) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-emerald-400">✓</span>
                  <span>{right}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block text-slate-400 font-mono mb-1">AUTHORIZED BUYER SIGNATORY</label>
                <input
                  type="text"
                  value={buyerSignatory}
                  onChange={e => setBuyerSignatory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-mono mb-1">FUNDING FACILITY RAILS</label>
                <select
                  value={selectedFundingSource}
                  onChange={e => setSelectedFundingSource(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                >
                  <option value="TREASURY_SWEEP_AND_MINING_POOL_BTC">Treasury Fed Sweep + Mining Pool BTC</option>
                  <option value="INSTITUTIONAL_USDC_ESCROW">Base L2 Institutional USDC Escrow</option>
                  <option value="COMMERCIAL_BANK_WIRE">Fedwire Direct Commercial Bank Transfer</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-mono mb-1">ALLOCATED INFLOW ($ USD)</label>
                <input
                  type="number"
                  value={confirmedAmount}
                  onChange={e => setConfirmedAmount(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                />
              </div>
            </div>

            <div className="p-4 bg-amber-950/20 border border-amber-500/30 rounded-xl text-xs text-amber-200/90 leading-relaxed">
              <strong className="text-amber-300">Statutory Notice:</strong> By executing this agreement, Anika Incorporated binds the $248,000,000 USD facility with Automobili Lamborghini S.p.A. The Base L2 smart contract will mint the non-fungible dealership ownership certificate to address <span className="font-mono text-cyan-300">{deal.destinationAddress}</span> with full legal force under the Delaware General Corporation Law and UCC Article 9.
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleExecuteAcquisition}
                disabled={isExecuting}
                className="px-6 py-3 bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 hover:from-amber-500 hover:to-yellow-400 disabled:opacity-50 text-black font-black text-sm rounded-xl shadow-xl shadow-amber-950/50 transition flex items-center gap-2 cursor-pointer"
              >
                {isExecuting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    <span>Sealing Acquisition to Base L2...</span>
                  </>
                ) : (
                  <>
                    <Award className="w-5 h-5" />
                    <span>Ratify & Execute Lamborghini Business Acquisition ($248M)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

      </div>

    </div>
  );
};
