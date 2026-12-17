import React, { useState, useEffect } from 'react';
import { RealEstateProperty, DealType } from '../../types/realEstateAcquisition';
import { realEstateAcquisitionService } from '../../services/realEstateAcquisitionService';

interface DealUnderwritingCalculatorProps {
  property: RealEstateProperty;
  onOfferSubmitted: (offerPrice: number, closingDays: number, earnestMoney: number) => void;
  onClose: () => void;
}

export const DealUnderwritingCalculator: React.FC<DealUnderwritingCalculatorProps> = ({
  property,
  onOfferSubmitted,
  onClose
}) => {
  const [arv, setArv] = useState<number>(property.estimatedArv);
  const [purchasePrice, setPurchasePrice] = useState<number>(property.instantCashOfferPrice);
  const [rehabCost, setRehabCost] = useState<number>(property.estimatedRehabCost);
  const [monthlyRent, setMonthlyRent] = useState<number>(property.estimatedMonthlyRent);
  const [closingDays, setClosingDays] = useState<number>(7);
  const [earnestMoney, setEarnestMoney] = useState<number>(Math.max(5000, Math.round(property.instantCashOfferPrice * 0.02)));
  const [dealStrategy, setDealStrategy] = useState<DealType>(property.dealType);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Computed metrics state
  const [metrics, setMetrics] = useState({
    mao70: 0,
    mao75: 0,
    totalAllInCost: 0,
    estimatedProfitFlip: 0,
    returnOnInvestmentFlip: 0,
    grossAnnualRent: 0,
    totalOperatingExpenses: 0,
    netOperatingIncome: 0,
    monthlyNetCashflow: 0,
    capRate: 0,
    cashOnCashReturn: 0,
    grossRentMultiplier: 0,
    dscrRatio: 0
  });

  useEffect(() => {
    realEstateAcquisitionService.calculateDealUnderwriting({
      arv,
      purchasePrice,
      rehabCost,
      monthlyRent
    }).then(res => {
      setMetrics(res);
    });
  }, [arv, purchasePrice, rehabCost, monthlyRent]);

  const handleSubmitCashOffer = async () => {
    setIsSubmitting(true);
    try {
      await realEstateAcquisitionService.submitInstantCashOffer({
        propertyId: property.id,
        offerPrice: purchasePrice,
        earnestMoneyDeposit: earnestMoney,
        closingDays,
        dealStructure: dealStrategy
      });
      onOfferSubmitted(purchasePrice, closingDays, earnestMoney);
    } catch (err) {
      console.error('Failed to submit offer:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#0f111c] border border-[#232942] rounded-2xl p-6 text-white max-w-5xl mx-auto shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#1e2338]">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-cyan-500/20 text-cyan-300 rounded-xl border border-cyan-500/40">
            <span className="material-symbols-outlined text-[24px]">calculate</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              Autonomous Deal Underwriter & Valuation Engine
            </h2>
            <p className="text-xs text-slate-400">
              {property.title} • {property.address.city}, {property.address.state}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-[#1f2438] transition-colors"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>
      </div>

      {/* Main Grid: Left Inputs vs Right Financial Return Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        {/* Left Column: Interactive Sliders & Inputs (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Strategy Picker */}
          <div className="bg-[#151928] p-4 rounded-xl border border-[#232942] space-y-2">
            <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span>Acquisition Strategy</span>
              <span className="text-[11px] text-cyan-400 font-mono">Algorithm: 70% Rule + DCF</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'ALL_CASH_DISCOUNT', label: 'All-Cash Flip', icon: 'payments' },
                { id: 'BRRRR', label: 'BRRRR Rental', icon: 'repeat' },
                { id: 'SUBJECT_TO', label: 'Subject-To', icon: 'swap_horiz' },
                { id: 'SELLER_FINANCING', label: 'Seller Finance', icon: 'account_balance' },
                { id: 'WHOLESALE_ASSIGNMENT', label: 'Wholesale', icon: 'handshake' },
                { id: 'NOVATION', label: 'Novation', icon: 'upgrade' }
              ].map((strat) => (
                <button
                  key={strat.id}
                  type="button"
                  onClick={() => setDealStrategy(strat.id as DealType)}
                  className={`flex items-center gap-1.5 p-2 rounded-lg text-xs font-semibold border transition-all ${
                    dealStrategy === strat.id
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 shadow-sm'
                      : 'bg-[#0d101b] text-slate-400 border-[#1f253d] hover:text-slate-200'
                  }`}
                >
                  <span className="material-symbols-outlined text-[15px]">{strat.icon}</span>
                  <span className="truncate">{strat.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Underwriting Parameters */}
          <div className="bg-[#151928] p-5 rounded-xl border border-[#232942] space-y-4">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-emerald-400">tune</span>
              Financial Parameters
            </h4>

            {/* Target Purchase / Cash Offer Price */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-slate-300">Target Cash Offer Price</span>
                <span className="text-emerald-400 font-bold font-mono">${purchasePrice.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min={Math.round(property.estimatedArv * 0.4)}
                max={property.estimatedArv}
                step={5000}
                value={purchasePrice}
                onChange={(e) => setPurchasePrice(Number(e.target.value))}
                className="w-full h-2 bg-[#0c0e17] rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>Min: ${(Math.round(property.estimatedArv * 0.4)).toLocaleString()}</span>
                <span className="text-cyan-400">70% MAO: ${metrics.mao70.toLocaleString()}</span>
                <span>ARV: ${arv.toLocaleString()}</span>
              </div>
            </div>

            {/* Estimated ARV */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-slate-300">Estimated After Repair Value (ARV)</span>
                <span className="text-cyan-300 font-bold font-mono">${arv.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min={Math.round(property.listPrice * 0.8)}
                max={Math.round(property.listPrice * 2.2)}
                step={10000}
                value={arv}
                onChange={(e) => setArv(Number(e.target.value))}
                className="w-full h-2 bg-[#0c0e17] rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
            </div>

            {/* Rehab Cost Estimate */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-slate-300">Estimated Total Rehab Cost</span>
                <span className="text-amber-300 font-bold font-mono">${rehabCost.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min={5000}
                max={250000}
                step={2500}
                value={rehabCost}
                onChange={(e) => setRehabCost(Number(e.target.value))}
                className="w-full h-2 bg-[#0c0e17] rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
            </div>

            {/* Estimated Monthly Rent */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-slate-300">Market Monthly Rental Income</span>
                <span className="text-purple-300 font-bold font-mono">${monthlyRent.toLocaleString()}/mo</span>
              </div>
              <input
                type="range"
                min={1000}
                max={20000}
                step={100}
                value={monthlyRent}
                onChange={(e) => setMonthlyRent(Number(e.target.value))}
                className="w-full h-2 bg-[#0c0e17] rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
            </div>

            {/* Closing Days & Earnest Money */}
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#1e2338]">
              <div>
                <label className="text-[11px] text-slate-400 font-medium">Closing Speed (Days)</label>
                <div className="flex items-center gap-1.5 mt-1">
                  {[3, 7, 14, 30].map(d => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setClosingDays(d)}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-lg border ${
                        closingDays === d
                          ? 'bg-emerald-500 text-black border-emerald-400 shadow-md'
                          : 'bg-[#0c0e17] text-slate-300 border-[#232942]'
                      }`}
                    >
                      {d}d
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[11px] text-slate-400 font-medium">Earnest Money (EMD)</label>
                <input
                  type="number"
                  value={earnestMoney}
                  onChange={(e) => setEarnestMoney(Number(e.target.value))}
                  className="w-full mt-1 bg-[#0c0e17] border border-[#232942] rounded-lg py-1.5 px-3 text-xs font-mono text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>
          </div>

          {/* Itemized Rehab Breakdown Preview */}
          <div className="bg-[#151928] p-4 rounded-xl border border-[#232942]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1">
                <span className="material-symbols-outlined text-[15px] text-amber-400">construction</span>
                AI Scope of Work & Itemized Rehab Breakdown
              </span>
              <span className="text-[11px] text-slate-400 font-mono">{property.rehabBreakdown.length} line items</span>
            </div>
            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1 custom-scrollbar">
              {property.rehabBreakdown.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between text-[11px] p-2 bg-[#0c0e17] rounded-lg border border-[#1e2338]">
                  <div className="truncate pr-2">
                    <div className="font-semibold text-slate-200 truncate">{item.category}</div>
                    <div className="text-[10px] text-slate-500 truncate">{item.description}</div>
                  </div>
                  <div className="text-amber-300 font-mono font-bold shrink-0">
                    ${item.cost.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Underwriting Results, Cashflow & Offer Submit (5 cols) */}
        <div className="lg:col-span-5 space-y-4 flex flex-col justify-between">
          {/* Flip / Fixer Equity Metrics */}
          <div className="bg-[#151928] p-5 rounded-xl border border-[#232942] space-y-4">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-cyan-400">analytics</span>
                Acquisition Returns & Equity
              </span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/40">
                Live Model
              </span>
            </h4>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-[#0c0e17] p-3 rounded-xl border border-[#1e2338]">
                <div className="text-[10px] text-slate-400">Total All-In Basis</div>
                <div className="text-base font-bold text-white font-mono">${metrics.totalAllInCost.toLocaleString()}</div>
                <div className="text-[9px] text-slate-500 mt-0.5">Price + Rehab + Closing</div>
              </div>

              <div className="bg-[#0c0e17] p-3 rounded-xl border border-[#1e2338]">
                <div className="text-[10px] text-slate-400">Projected Net Flip Profit</div>
                <div className={`text-base font-bold font-mono ${metrics.estimatedProfitFlip >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  ${metrics.estimatedProfitFlip.toLocaleString()}
                </div>
                <div className="text-[9px] text-emerald-400 mt-0.5">{metrics.returnOnInvestmentFlip}% ROI</div>
              </div>

              <div className="bg-[#0c0e17] p-3 rounded-xl border border-[#1e2338]">
                <div className="text-[10px] text-slate-400">Net Annual NOI</div>
                <div className="text-base font-bold text-cyan-300 font-mono">${metrics.netOperatingIncome.toLocaleString()}</div>
                <div className="text-[9px] text-slate-500 mt-0.5">Cap Rate: {metrics.capRate}%</div>
              </div>

              <div className="bg-[#0c0e17] p-3 rounded-xl border border-[#1e2338]">
                <div className="text-[10px] text-slate-400">Monthly Net Cashflow</div>
                <div className="text-base font-bold text-purple-300 font-mono">${metrics.monthlyNetCashflow.toLocaleString()}/mo</div>
                <div className="text-[9px] text-slate-500 mt-0.5">CoC Return: {metrics.cashOnCashReturn}%</div>
              </div>
            </div>

            {/* 70% Rule Formula Breakdown */}
            <div className="p-3 bg-[#0d101a] rounded-xl border border-dashed border-[#28304f] text-[11px] space-y-1.5">
              <div className="font-semibold text-slate-300 flex items-center justify-between">
                <span>70% Rule Maximum Allowable Offer:</span>
                <span className="text-cyan-400 font-mono font-bold">${metrics.mao70.toLocaleString()}</span>
              </div>
              <div className="text-[10px] text-slate-400 font-mono">
                Formula: (${arv.toLocaleString()} × 70%) - ${rehabCost.toLocaleString()} rehab - $10k fee
              </div>
              <div className="flex items-center gap-2 pt-1 text-[10px]">
                <span className="material-symbols-outlined text-[14px] text-emerald-400">verified</span>
                <span className="text-slate-300">
                  {purchasePrice <= metrics.mao70
                    ? 'Target offer complies with strict 70% rule safety threshold.'
                    : 'Target offer exceeds standard 70% rule; check rental cashflow.'}
                </span>
              </div>
            </div>
          </div>

          {/* Proof of Funds Notice */}
          <div className="p-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl flex items-center gap-3">
            <span className="material-symbols-outlined text-emerald-400 text-[22px] shrink-0">verified_user</span>
            <div className="text-xs">
              <div className="font-bold text-emerald-300">Instant Liquidity Verified</div>
              <div className="text-[10px] text-slate-300">
                Backed by $25M Institutional Liquid Treasury reserves. EMD wire ready within 1 hour.
              </div>
            </div>
          </div>

          {/* 1-Click Submit Binding Cash Offer */}
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleSubmitCashOffer}
            className="w-full py-3.5 px-4 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-black font-extrabold rounded-xl text-sm shadow-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">send_time_extension</span>
            {isSubmitting ? 'Generating Purchase Agreement...' : `Submit Binding Cash Offer ($${purchasePrice.toLocaleString()})`}
          </button>
        </div>
      </div>
    </div>
  );
};
