import React, { useState } from 'react';
import { realEstateAcquisitionService } from '../../services/realEstateAcquisitionService';
import { PropertyType } from '../../types/realEstateAcquisition';

interface SellYourHouseFastWizardProps {
  onOfferAccepted: (offerType: string, amount: number, address: string) => void;
  onClose?: () => void;
}

export const SellYourHouseFastWizard: React.FC<SellYourHouseFastWizardProps> = ({
  onOfferAccepted,
  onClose
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isCalculating, setIsCalculating] = useState<boolean>(false);

  // Form inputs
  const [ownerName, setOwnerName] = useState('Sarah Jenkins');
  const [phone, setPhone] = useState('(512) 555-4821');
  const [email, setEmail] = useState('sarah.jenkins@gmail.com');
  const [propertyAddress, setPropertyAddress] = useState('2904 Westover Rd');
  const [city, setCity] = useState('Austin');
  const [state, setState] = useState('TX');
  const [zip, setZip] = useState('78703');
  const [propertyType, setPropertyType] = useState<PropertyType>('SINGLE_FAMILY');
  const [beds, setBeds] = useState(3);
  const [baths, setBaths] = useState(2);
  const [approxSqft, setApproxSqft] = useState(2100);
  const [conditionRating, setConditionRating] = useState<'EXCELLENT' | 'GOOD' | 'NEEDS_LIGHT_COSMETICS' | 'MAJOR_FIXER' | 'TEARDOWN'>('NEEDS_LIGHT_COSMETICS');
  const [sellingReason, setSellingReason] = useState('Inherited property / want quick cash sale without paying 6% agent commissions or making repairs.');
  const [targetTimeline, setTargetTimeline] = useState<'IMMEDIATELY_3_DAYS' | 'WITHIN_7_DAYS' | 'WITHIN_30_DAYS' | 'FLEXIBLE'>('WITHIN_7_DAYS');
  const [estimatedMortgageBalance, setEstimatedMortgageBalance] = useState(140000);
  const [askingPrice, setAskingPrice] = useState(475000);

  // Resulting 3 offer tiers
  const [generatedOffers, setGeneratedOffers] = useState<{
    cashOffer: { amount: number; closingDays: number; perks: string[] };
    creativeTermsOffer: { amount: number; monthlyPayment: number; downPayment: number; perks: string[] };
    novationUpsideOffer: { amount: number; upfrontAdvance: number; perks: string[] };
  } | null>(null);

  const handleGenerateOffers = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCalculating(true);

    try {
      const res = await realEstateAcquisitionService.submitSellerFastCashInquiry({
        ownerName,
        phone,
        email,
        propertyAddress,
        city,
        state,
        zip,
        propertyType,
        beds,
        baths,
        approxSqft,
        conditionRating,
        sellingReason,
        targetTimeline,
        estimatedMortgageBalance,
        askingPrice
      });

      setGeneratedOffers(res.offers);
      setStep(3);
    } catch (err) {
      console.error('Error generating offers:', err);
    } finally {
      setIsCalculating(false);
    }
  };

  return (
    <div className="bg-[#0e101b] border border-[#232942] rounded-2xl p-6 text-white max-w-4xl mx-auto shadow-2xl">
      {/* Wizard Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#1e2338]">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/20 text-emerald-300 rounded-xl border border-emerald-500/40">
            <span className="material-symbols-outlined text-[24px]">real_estate_agent</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              Sell Your House Fast • Instant Institutional Cash Offer
            </h2>
            <p className="text-xs text-slate-400">
              Get 3 binding cash & creative acquisition offers in 60 seconds • Zero fees • As-Is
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

      {/* Progress Step Indicator */}
      <div className="flex items-center justify-between my-5 px-6">
        {[
          { num: 1, label: 'Property & Address' },
          { num: 2, label: 'Condition & Mortgage' },
          { num: 3, label: '3 Instant Binding Offers' }
        ].map((s, idx) => (
          <React.Fragment key={s.num}>
            <div className="flex items-center gap-2">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  step === s.num
                    ? 'bg-emerald-500 text-black shadow-md scale-110'
                    : step > s.num
                    ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-500'
                    : 'bg-[#181d2e] text-slate-500 border border-[#232942]'
                }`}
              >
                {step > s.num ? (
                  <span className="material-symbols-outlined text-[15px]">check</span>
                ) : (
                  s.num
                )}
              </div>
              <span className={`text-xs font-medium hidden sm:inline ${step >= s.num ? 'text-slate-200' : 'text-slate-500'}`}>
                {s.label}
              </span>
            </div>
            {idx < 2 && (
              <div className={`flex-1 h-[2px] mx-3 ${step > idx + 1 ? 'bg-emerald-500/50' : 'bg-[#1e2338]'}`} />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* STEP 1: Property Info */}
      {step === 1 && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setStep(2);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1">Property Street Address</label>
              <input
                type="text"
                required
                value={propertyAddress}
                onChange={(e) => setPropertyAddress(e.target.value)}
                placeholder="e.g. 2904 Westover Rd"
                className="w-full bg-[#141828] border border-[#232942] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">City</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-[#141828] border border-[#232942] rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">State</label>
                <input
                  type="text"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full bg-[#141828] border border-[#232942] rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">ZIP Code</label>
                <input
                  type="text"
                  required
                  value={zip}
                  onChange={(e) => setZip(e.target.value)}
                  className="w-full bg-[#141828] border border-[#232942] rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Owner Full Name</label>
              <input
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full bg-[#141828] border border-[#232942] rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number (For Instant SMS Verification)</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-[#141828] border border-[#232942] rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#141828] border border-[#232942] rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div className="pt-3 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-bold rounded-xl text-sm shadow-md flex items-center gap-2"
            >
              Continue to Home Condition
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </div>
        </form>
      )}

      {/* STEP 2: Condition, Mortgage & Reason */}
      {step === 2 && (
        <form onSubmit={handleGenerateOffers} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Bedrooms</label>
              <input
                type="number"
                min={1}
                max={20}
                value={beds}
                onChange={(e) => setBeds(Number(e.target.value))}
                className="w-full bg-[#141828] border border-[#232942] rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Bathrooms</label>
              <input
                type="number"
                step={0.5}
                min={1}
                max={15}
                value={baths}
                onChange={(e) => setBaths(Number(e.target.value))}
                className="w-full bg-[#141828] border border-[#232942] rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Approx. Sq. Footage</label>
              <input
                type="number"
                min={300}
                max={25000}
                value={approxSqft}
                onChange={(e) => setApproxSqft(Number(e.target.value))}
                className="w-full bg-[#141828] border border-[#232942] rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          {/* Condition Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Property Condition (Be Honest - We Buy Any Condition!)</label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[
                { id: 'EXCELLENT', label: 'Pristine / Remodeled', icon: 'auto_awesome' },
                { id: 'GOOD', label: 'Good / Clean', icon: 'thumb_up' },
                { id: 'NEEDS_LIGHT_COSMETICS', label: 'Cosmetic Updates', icon: 'format_paint' },
                { id: 'MAJOR_FIXER', label: 'Major Repairs', icon: 'construction' },
                { id: 'TEARDOWN', label: 'Full Teardown', icon: 'warning' }
              ].map(c => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setConditionRating(c.id as any)}
                  className={`p-2.5 rounded-xl text-xs font-medium border flex flex-col items-center justify-center gap-1 transition-all text-center ${
                    conditionRating === c.id
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500 shadow-md'
                      : 'bg-[#141828] text-slate-400 border-[#232942] hover:text-slate-200'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">{c.icon}</span>
                  <span className="leading-tight">{c.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Timeline & Mortgage Balance */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Desired Closing Timeline</label>
              <select
                value={targetTimeline}
                onChange={(e) => setTargetTimeline(e.target.value as any)}
                className="w-full bg-[#141828] border border-[#232942] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="IMMEDIATELY_3_DAYS">Lightning Fast: 3 Days (All-Cash)</option>
                <option value="WITHIN_7_DAYS">Fast: Within 7 Days</option>
                <option value="WITHIN_30_DAYS">Standard: Within 30 Days</option>
                <option value="FLEXIBLE">Flexible (Choose My Move-Out Date)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Estimated Current Mortgage Balance</label>
              <input
                type="number"
                value={estimatedMortgageBalance}
                onChange={(e) => setEstimatedMortgageBalance(Number(e.target.value))}
                placeholder="$0 if owned free & clear"
                className="w-full bg-[#141828] border border-[#232942] rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Reason for Selling / Special Circumstances</label>
            <textarea
              rows={2}
              value={sellingReason}
              onChange={(e) => setSellingReason(e.target.value)}
              className="w-full bg-[#141828] border border-[#232942] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="pt-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-4 py-2 bg-[#181d2e] hover:bg-[#232942] text-slate-300 rounded-xl text-xs font-semibold"
            >
              Back
            </button>

            <button
              type="submit"
              disabled={isCalculating}
              className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-black font-extrabold rounded-xl text-sm shadow-lg flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">bolt</span>
              {isCalculating ? 'Underwriting Valuation Algorithm...' : 'Generate 3 Instant Cash Offers'}
            </button>
          </div>
        </form>
      )}

      {/* STEP 3: 3 Instant Offer Tiers */}
      {step === 3 && generatedOffers && (
        <div className="space-y-6">
          <div className="text-center space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/30">
              3 Binding Acquisition Offers Generated For {propertyAddress}
            </span>
            <h3 className="text-xl font-bold text-white">Choose Your Ideal Selling Route</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* TIER 1: Express 100% All-Cash Offer */}
            <div className="bg-[#131726] border-2 border-emerald-500/60 rounded-2xl p-5 flex flex-col justify-between shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-emerald-500 text-black font-bold text-[10px] px-3 py-0.5 rounded-bl-lg">
                MOST POPULAR
              </div>

              <div>
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                  <span className="material-symbols-outlined text-[20px]">payments</span>
                  Instant Express Cash
                </div>
                <div className="text-2xl font-black text-white mt-2 font-mono">
                  ${generatedOffers.cashOffer.amount.toLocaleString()}
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  Close in <span className="text-emerald-300 font-semibold">{generatedOffers.cashOffer.closingDays} Days</span> • 100% Cash
                </div>

                <div className="mt-4 space-y-2 text-xs text-slate-300">
                  {generatedOffers.cashOffer.perks.map((p, i) => (
                    <div key={i} className="flex items-start gap-1.5">
                      <span className="material-symbols-outlined text-[15px] text-emerald-400 shrink-0">check_circle</span>
                      <span>{p}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOfferAccepted('Instant Express Cash', generatedOffers.cashOffer.amount, propertyAddress)}
                className="mt-6 w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold rounded-xl text-xs shadow-md transition-all active:scale-[0.98]"
              >
                Accept Cash Offer ($${generatedOffers.cashOffer.amount.toLocaleString()})
              </button>
            </div>

            {/* TIER 2: Creative Terms / Top Dollar */}
            <div className="bg-[#131726] border border-cyan-500/40 rounded-2xl p-5 flex flex-col justify-between shadow-xl">
              <div>
                <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
                  <span className="material-symbols-outlined text-[20px]">account_balance</span>
                  Top-Dollar Seller Finance
                </div>
                <div className="text-2xl font-black text-cyan-300 mt-2 font-mono">
                  ${generatedOffers.creativeTermsOffer.amount.toLocaleString()}
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  ${generatedOffers.creativeTermsOffer.monthlyPayment.toLocaleString()}/mo passive income
                </div>

                <div className="mt-4 space-y-2 text-xs text-slate-300">
                  {generatedOffers.creativeTermsOffer.perks.map((p, i) => (
                    <div key={i} className="flex items-start gap-1.5">
                      <span className="material-symbols-outlined text-[15px] text-cyan-400 shrink-0">check_circle</span>
                      <span>{p}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOfferAccepted('Seller Finance Terms', generatedOffers.creativeTermsOffer.amount, propertyAddress)}
                className="mt-6 w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-extrabold rounded-xl text-xs shadow-md transition-all active:scale-[0.98]"
              >
                Accept Top-Dollar Terms
              </button>
            </div>

            {/* TIER 3: Novation / Partnership */}
            <div className="bg-[#131726] border border-purple-500/40 rounded-2xl p-5 flex flex-col justify-between shadow-xl">
              <div>
                <div className="flex items-center gap-2 text-purple-400 font-bold text-sm">
                  <span className="material-symbols-outlined text-[20px]">handshake</span>
                  Novation Fix & Flip Upside
                </div>
                <div className="text-2xl font-black text-purple-300 mt-2 font-mono">
                  ${generatedOffers.novationUpsideOffer.amount.toLocaleString()}
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  ${generatedOffers.novationUpsideOffer.upfrontAdvance.toLocaleString()} Immediate Cash Advance
                </div>

                <div className="mt-4 space-y-2 text-xs text-slate-300">
                  {generatedOffers.novationUpsideOffer.perks.map((p, i) => (
                    <div key={i} className="flex items-start gap-1.5">
                      <span className="material-symbols-outlined text-[15px] text-purple-400 shrink-0">check_circle</span>
                      <span>{p}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOfferAccepted('Novation Partnership', generatedOffers.novationUpsideOffer.amount, propertyAddress)}
                className="mt-6 w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-extrabold rounded-xl text-xs shadow-md transition-all active:scale-[0.98]"
              >
                Accept Novation Partnership
              </button>
            </div>
          </div>

          <div className="pt-2 flex justify-center">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="text-xs text-slate-400 hover:text-white underline"
            >
              Adjust Home Details & Recalculate
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
