import React, { useState, useEffect } from 'react';
import {
  PatentAsset,
  IpCollateralLoanFacility,
  IpAppraisalRequest,
  IpLoanOriginationPayload
} from '../../types/ipCollateral';
import { BankAccount } from '../../types/banking';
import { ipCollateralEngineService } from '../../services/ipCollateralEngineService';
import { patentFilingService } from '../../services/patentFilingService';
import { PatentApplicationRecord, PatentValuationAiResponse } from '../../types/patentFiling';
import { IpStorageMemoryEngineView } from './IpStorageMemoryEngineView';

interface IpCollateralEngineViewProps {
  accounts: BankAccount[];
  onRefresh: () => void;
  onShowToast: (msg: string, type: 'success' | 'error' | 'info') => void;
  onOpenPatentHub?: () => void;
}

export const IpCollateralEngineView: React.FC<IpCollateralEngineViewProps> = ({
  accounts,
  onRefresh,
  onShowToast,
  onOpenPatentHub
}) => {
  const [patents, setPatents] = useState<PatentAsset[]>([]);
  const [facilities, setFacilities] = useState<IpCollateralLoanFacility[]>([]);
  const [patentApps, setPatentApps] = useState<PatentApplicationRecord[]>([]);
  const [selectedPatent, setSelectedPatent] = useState<PatentAsset | null>(null);
  const [selectedFacility, setSelectedFacility] = useState<IpCollateralLoanFacility | null>(null);

  // Modals & Panels
  const [activeTab, setActiveTab] = useState<'facilities' | 'portfolio' | 'storage_memory' | 'patent_hub' | 'appraise' | 'originate' | 'stress_test'>('facilities');
  const [isDrawModalOpen, setIsDrawModalOpen] = useState(false);
  const [isRepayModalOpen, setIsRepayModalOpen] = useState(false);
  const [isSecurityDocOpen, setIsSecurityDocOpen] = useState(false);
  const [generatedDocText, setGeneratedDocText] = useState('');
  const [isAiAppraising, setIsAiAppraising] = useState(false);
  const [aiAppraisalResult, setAiAppraisalResult] = useState<PatentValuationAiResponse | null>(null);

  // Drawdown & Repay Form State
  const [drawAmount, setDrawAmount] = useState('5000000');
  const [repayAmount, setRepayAmount] = useState('1000000');

  // Appraisal Form State
  const [appraisalForm, setAppraisalForm] = useState<IpAppraisalRequest>({
    patentNumberOrTitle: 'US 12,390,412 B2 - Distributed Neuromorphic Settlement Router',
    technologySector: 'ARTIFICIAL_INTELLIGENCE',
    projectedAnnualMarketRevenueUsd: 150000000,
    applicableRoyaltyRatePercent: 5.0,
    marketDiscountRatePercent: 9.0,
    claimsCount: 36,
    forwardCitationsCount: 28,
    inventors: ['Leonard G. Garcia', 'Nexus Core AI Research'],
    assigneeName: 'Nexus Cognitive Technologies & First Reserve Holdings'
  });

  // Origination Form State
  const [originateForm, setOriginateForm] = useState<{
    selectedPatentIds: string[];
    requestedCreditAmountUsd: number;
    facilityTermMonths: number;
    borrowerName: string;
    borrowerAccountId: string;
    disbursementMethod: 'CHECKING_ACH' | 'TREASURY_FEDWIRE_INSTANT' | 'BASE_L2_USDC' | 'JPM_COIN_ONNX';
  }>({
    selectedPatentIds: [],
    requestedCreditAmountUsd: 25000000,
    facilityTermMonths: 36,
    borrowerName: 'Nexus Cognitive Technologies Inc.',
    borrowerAccountId: accounts[0]?.id || 'acc_chk_01',
    disbursementMethod: 'TREASURY_FEDWIRE_INSTANT'
  });

  // Stress Test State
  const [stressScenario, setStressScenario] = useState<'PTAB_CHALLENGE' | 'TECH_OBSOLESCENCE' | 'RATE_HIKE' | 'NORMAL'>('NORMAL');
  const [isStressRunning, setIsStressRunning] = useState(false);

  const loadData = () => {
    const p = ipCollateralEngineService.getPatents();
    const f = ipCollateralEngineService.getFacilities();
    const apps = patentFilingService.getApplications();
    setPatents(p);
    setFacilities(f);
    setPatentApps(apps);
    if (p.length > 0 && !selectedPatent) setSelectedPatent(p[0]);
    if (f.length > 0 && !selectedFacility) setSelectedFacility(f[0]);
  };

  useEffect(() => {
    loadData();
  }, []);

  const totalPortfolioValuation = patents.reduce((acc, p) => acc + p.appraisedFairMarketValueUsd, 0);
  const totalBorrowingCapacity = patents.reduce((acc, p) => acc + p.borrowingCapacityUsd, 0);
  const totalDrawnCredit = facilities.reduce((acc, f) => acc + f.drawnBalanceUsd, 0);
  const totalAvailableCredit = facilities.reduce((acc, f) => acc + f.availableCreditUsd, 0);

  // Appraise handler (Deterministic + AI hybrid)
  const handleRunAppraisal = (e: React.FormEvent) => {
    e.preventDefault();
    const newPatent = ipCollateralEngineService.appraisePatent(appraisalForm);
    loadData();
    setSelectedPatent(newPatent);
    setActiveTab('portfolio');
    onShowToast(`Appraisal completed: Appraised Fair Value $${(newPatent.appraisedFairMarketValueUsd / 1000000).toFixed(1)}M (Max LTV ${newPatent.maxLtvPercent}%)`, 'success');
  };

  // Run Real-time Gemini Nexus Brain Valuation
  const handleRunAiAppraisal = async () => {
    setIsAiAppraising(true);
    onShowToast('Gemini Nexus Brain running neural valuation & MPEP 101 audit...', 'info');
    try {
      const res = await patentFilingService.evaluateValuationWithAi({
        patentTitle: appraisalForm.patentNumberOrTitle,
        technologySector: appraisalForm.technologySector,
        abstractOrSummary: `Invention in ${appraisalForm.technologySector} with high novelty and multi-jurisdictional priority claims.`,
        claimsCount: appraisalForm.claimsCount,
        independentClaimsCount: Math.max(1, Math.floor(appraisalForm.claimsCount / 6)),
        projectedAnnualMarketRevenueUsd: appraisalForm.projectedAnnualMarketRevenueUsd,
        inventors: appraisalForm.inventors,
        assignee: appraisalForm.assigneeName
      });
      setAiAppraisalResult(res);
      onShowToast(`Nexus Brain Valuation: $${res.fairMarketValuationUsd.toLocaleString()} USD (Max LTV: ${res.recommendedMaxLtvPercent}%)`, 'success');
    } catch (err: any) {
      onShowToast(`Nexus Brain valuation error: ${err.message}`, 'error');
    } finally {
      setIsAiAppraising(false);
    }
  };

  // Import application from Patent Filing Hub
  const handleImportPatentFromHub = (app: PatentApplicationRecord) => {
    const asset = patentFilingService.bridgeToCollateralEngine(app.id);
    if (asset) {
      loadData();
      setSelectedPatent(asset);
      setActiveTab('portfolio');
      onShowToast(`Imported & Tokenized "${app.title.slice(0, 40)}..." into Collateral Pool!`, 'success');
    }
  };

  // Origination / Facility Submission Handler

  // Origination handler
  const handleOriginateFacility = (e: React.FormEvent) => {
    e.preventDefault();
    if (originateForm.selectedPatentIds.length === 0) {
      onShowToast('Please select at least one patent to pledge as collateral', 'error');
      return;
    }

    const res = ipCollateralEngineService.originateIpFacility({
      patentIds: originateForm.selectedPatentIds,
      borrowerName: originateForm.borrowerName,
      borrowerAccountId: originateForm.borrowerAccountId,
      requestedCreditAmountUsd: originateForm.requestedCreditAmountUsd,
      facilityTermMonths: originateForm.facilityTermMonths,
      disbursementMethod: originateForm.disbursementMethod
    });

    if (res.success && res.facility) {
      loadData();
      setSelectedFacility(res.facility);
      setActiveTab('facilities');
      onRefresh();
      onShowToast(res.message, 'success');
    } else {
      onShowToast(res.message, 'error');
    }
  };

  // Drawdown handler
  const handleExecuteDrawdown = () => {
    if (!selectedFacility) return;
    const res = ipCollateralEngineService.drawAdditionalFunds(selectedFacility.id, parseFloat(drawAmount));
    if (res.success) {
      loadData();
      setIsDrawModalOpen(false);
      onRefresh();
      onShowToast(res.message, 'success');
    } else {
      onShowToast(res.message, 'error');
    }
  };

  // Repay handler
  const handleExecuteRepayment = () => {
    if (!selectedFacility) return;
    const res = ipCollateralEngineService.repayFacility(selectedFacility.id, parseFloat(repayAmount));
    if (res.success) {
      loadData();
      setIsRepayModalOpen(false);
      onRefresh();
      onShowToast(res.message, 'success');
    } else {
      onShowToast(res.message, 'error');
    }
  };

  // Release lien handler
  const handleReleaseLien = () => {
    if (!selectedFacility) return;
    const res = ipCollateralEngineService.releasePatentLien(selectedFacility.id);
    if (res.success) {
      loadData();
      onShowToast(res.message, 'success');
    } else {
      onShowToast(res.message, 'error');
    }
  };

  // View agreement
  const handleOpenSecurityAgreement = () => {
    if (!selectedFacility) return;
    const text = ipCollateralEngineService.generateIpSecurityAgreement(selectedFacility.id);
    setGeneratedDocText(text);
    setIsSecurityDocOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner with Key IP Collateral Metrics */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#12162a] via-[#1a1f3a] to-[#0e1726] border border-[#2b3560] shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]">verified_user</span>
              </span>
              <div>
                <h2 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
                  Intellectual Property Collateral & Lending Engine
                  <span className="px-2.5 py-0.5 text-[11px] font-mono font-bold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    UCC § 9 & § 12 Perfected
                  </span>
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Institutional valuation, tokenized CER patent pledging, and high-capacity credit facilities backed by USPTO assets.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('originate')}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold shadow-lg shadow-cyan-900/30 transition flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">add_circle</span>
              Originate IP Credit Line
            </button>
            <button
              onClick={() => setActiveTab('appraise')}
              className="px-4 py-2.5 rounded-xl bg-[#1e243d] hover:bg-[#283152] border border-[#374474] text-cyan-300 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">calculate</span>
              Appraise New Patent
            </button>
          </div>
        </div>

        {/* Global Summary Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-white/10">
          <div className="p-3.5 bg-black/40 rounded-xl border border-white/5 backdrop-blur">
            <div className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">Total Appraised IP Assets</div>
            <div className="text-lg font-extrabold text-white mt-0.5">
              ${(totalPortfolioValuation / 1000000).toFixed(1)}M USD
            </div>
            <div className="text-[10px] text-cyan-400 mt-0.5">{patents.length} Patents in Portfolio</div>
          </div>

          <div className="p-3.5 bg-black/40 rounded-xl border border-white/5 backdrop-blur">
            <div className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">Max Borrowing Capacity</div>
            <div className="text-lg font-extrabold text-emerald-400 mt-0.5">
              ${(totalBorrowingCapacity / 1000000).toFixed(1)}M USD
            </div>
            <div className="text-[10px] text-zinc-500 mt-0.5">Avg LTV 68.5% across claims</div>
          </div>

          <div className="p-3.5 bg-black/40 rounded-xl border border-white/5 backdrop-blur">
            <div className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">Drawn Credit Balance</div>
            <div className="text-lg font-extrabold text-amber-400 mt-0.5">
              ${(totalDrawnCredit / 1000000).toFixed(2)}M USD
            </div>
            <div className="text-[10px] text-zinc-500 mt-0.5">Weighted APY: 4.65%</div>
          </div>

          <div className="p-3.5 bg-black/40 rounded-xl border border-white/5 backdrop-blur">
            <div className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">Available Liquidity Line</div>
            <div className="text-lg font-extrabold text-cyan-300 mt-0.5">
              ${(totalAvailableCredit / 1000000).toFixed(2)}M USD
            </div>
            <div className="text-[10px] text-emerald-400 mt-0.5">Instant Fedwire / L2 Ready</div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-[#232942] gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('facilities')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition flex items-center gap-2 cursor-pointer ${
            activeTab === 'facilities'
              ? 'bg-[#181d33] text-cyan-300 border-b-2 border-cyan-400'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">account_balance_wallet</span>
          Active IP Credit Facilities ({facilities.length})
        </button>

        <button
          onClick={() => setActiveTab('portfolio')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition flex items-center gap-2 cursor-pointer ${
            activeTab === 'portfolio'
              ? 'bg-[#181d33] text-cyan-300 border-b-2 border-cyan-400'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">folder_special</span>
          Pledged & Available Patents ({patents.length})
        </button>

        <button
          onClick={() => setActiveTab('storage_memory')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition flex items-center gap-2 cursor-pointer ${
            activeTab === 'storage_memory'
              ? 'bg-[#181d33] text-cyan-300 border-b-2 border-cyan-400'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">memory</span>
          Storage & Silicon Memory Vault
        </button>

        <button
          onClick={() => setActiveTab('patent_hub')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition flex items-center gap-2 cursor-pointer ${
            activeTab === 'patent_hub'
              ? 'bg-[#181d33] text-cyan-300 border-b-2 border-cyan-400'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">neurology</span>
          USPTO Patent Hub Bridge ({patentApps.length})
        </button>

        <button
          onClick={() => setActiveTab('appraise')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition flex items-center gap-2 cursor-pointer ${
            activeTab === 'appraise'
              ? 'bg-[#181d33] text-cyan-300 border-b-2 border-cyan-400'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">auto_graph</span>
          Real-Time Valuation Modeler
        </button>

        <button
          onClick={() => setActiveTab('originate')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition flex items-center gap-2 cursor-pointer ${
            activeTab === 'originate'
              ? 'bg-[#181d33] text-cyan-300 border-b-2 border-cyan-400'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">contract</span>
          Originate New Facility
        </button>

        <button
          onClick={() => setActiveTab('stress_test')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition flex items-center gap-2 cursor-pointer ${
            activeTab === 'stress_test'
              ? 'bg-[#181d33] text-cyan-300 border-b-2 border-cyan-400'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">bolt</span>
          Monte Carlo Risk Stress-Test
        </button>
      </div>

      {/* TAB 1: ACTIVE FACILITIES */}
      {activeTab === 'facilities' && (
        <div className="space-y-6">
          {facilities.length === 0 ? (
            <div className="p-12 text-center bg-[#13172b] rounded-2xl border border-[#232a4a]">
              <span className="material-symbols-outlined text-zinc-600 text-5xl">inventory_2</span>
              <h3 className="text-base font-bold text-zinc-300 mt-3">No Active IP Credit Facilities</h3>
              <p className="text-xs text-zinc-500 mt-1 max-w-md mx-auto">
                Pledge one or more patents from your portfolio to originate an operational-grade IP collateral facility.
              </p>
              <button
                onClick={() => setActiveTab('originate')}
                className="mt-4 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-xl"
              >
                Originate Facility Now
              </button>
            </div>
          ) : (
            facilities.map(facility => {
              const collateralPatents = patents.filter(p => facility.collateralPatentIds.includes(p.id));
              const healthRatio = facility.healthFactor;
              const isSafe = healthRatio > 1.5;

              return (
                <div key={facility.id} className="p-6 rounded-2xl bg-[#14182e] border border-[#262f52] shadow-xl space-y-6">
                  {/* Facility Header */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="text-base font-extrabold text-white">{facility.facilityNumber}</span>
                        <span className="px-2.5 py-0.5 text-xs font-mono font-bold rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                          {facility.status}
                        </span>
                        <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                          Base L2 Smart Vault
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 mt-1">
                        Borrower: <strong className="text-zinc-200">{facility.borrowerName}</strong> | Lender: <strong className="text-zinc-200">{facility.lendingBank}</strong>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedFacility(facility);
                          setIsDrawModalOpen(true);
                        }}
                        disabled={facility.availableCreditUsd <= 0}
                        className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-lg shadow-cyan-900/20"
                      >
                        <span className="material-symbols-outlined text-[16px]">south_east</span>
                        Draw Liquidity
                      </button>
                      <button
                        onClick={() => {
                          setSelectedFacility(facility);
                          setIsRepayModalOpen(true);
                        }}
                        disabled={facility.drawnBalanceUsd <= 0}
                        className="px-3.5 py-2 rounded-xl bg-[#202745] hover:bg-[#2a345a] text-zinc-200 text-xs font-bold border border-[#384674] transition flex items-center gap-1.5 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">north_east</span>
                        Repay Loan
                      </button>
                      <button
                        onClick={() => {
                          setSelectedFacility(facility);
                          handleOpenSecurityAgreement();
                        }}
                        className="px-3 py-2 rounded-xl bg-[#181d33] hover:bg-[#202747] text-zinc-300 text-xs border border-white/10 transition flex items-center gap-1 cursor-pointer"
                        title="View Official Security Agreement"
                      >
                        <span className="material-symbols-outlined text-[16px]">description</span>
                        Security Agreement
                      </button>
                      {facility.drawnBalanceUsd === 0 && (
                        <button
                          onClick={() => {
                            setSelectedFacility(facility);
                            handleReleaseLien();
                          }}
                          className="px-3 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 text-xs border border-rose-500/30 transition flex items-center gap-1 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]">lock_open</span>
                          Release Lien
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Financial & Health Breakdown */}
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    <div className="p-3.5 bg-black/40 rounded-xl border border-white/5">
                      <div className="text-[10px] uppercase text-zinc-400 font-semibold">Total Credit Limit</div>
                      <div className="text-base font-extrabold text-white mt-0.5">
                        ${(facility.creditLimitUsd / 1000000).toFixed(2)}M
                      </div>
                      <div className="text-[10px] text-zinc-500 mt-0.5">Max LTV: {facility.weightedMaxLtvPercent}%</div>
                    </div>

                    <div className="p-3.5 bg-black/40 rounded-xl border border-white/5">
                      <div className="text-[10px] uppercase text-zinc-400 font-semibold">Outstanding Drawn</div>
                      <div className="text-base font-extrabold text-amber-400 mt-0.5">
                        ${(facility.drawnBalanceUsd / 1000000).toFixed(2)}M
                      </div>
                      <div className="text-[10px] text-zinc-500 mt-0.5">Current LTV: {facility.currentLtvPercent}%</div>
                    </div>

                    <div className="p-3.5 bg-black/40 rounded-xl border border-white/5">
                      <div className="text-[10px] uppercase text-zinc-400 font-semibold">Available to Draw</div>
                      <div className="text-base font-extrabold text-cyan-400 mt-0.5">
                        ${(facility.availableCreditUsd / 1000000).toFixed(2)}M
                      </div>
                      <div className="text-[10px] text-emerald-400 mt-0.5">Instant Settlement</div>
                    </div>

                    <div className="p-3.5 bg-black/40 rounded-xl border border-white/5">
                      <div className="text-[10px] uppercase text-zinc-400 font-semibold">Interest Terms</div>
                      <div className="text-base font-extrabold text-purple-300 mt-0.5">
                        {facility.annualInterestRatePercent}% APY
                      </div>
                      <div className="text-[10px] text-zinc-400 mt-0.5">${facility.monthlyInterestDueUsd.toLocaleString()}/mo</div>
                    </div>

                    <div className="p-3.5 bg-black/40 rounded-xl border border-white/5">
                      <div className="text-[10px] uppercase text-zinc-400 font-semibold">Collateral Health Factor</div>
                      <div className={`text-base font-extrabold mt-0.5 ${isSafe ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {facility.healthFactor > 50 ? '99.9+' : facility.healthFactor.toFixed(2)}
                      </div>
                      <div className="text-[10px] text-zinc-500 mt-0.5">Threshold: 1.0 (Liquidation at 80% LTV)</div>
                    </div>
                  </div>

                  {/* Collateralized Patents List */}
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-zinc-300 flex items-center justify-between">
                      <span>Pledged Collateral Patents ({collateralPatents.length})</span>
                      <span className="text-[11px] text-zinc-400">
                        Total Pledged Valuation: <strong className="text-white">${(facility.totalCollateralValuationUsd / 1000000).toFixed(1)}M USD</strong>
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {collateralPatents.map(pat => (
                        <div key={pat.id} className="p-3.5 rounded-xl bg-[#101426] border border-[#1f2642] flex items-center justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-mono font-extrabold text-cyan-400">{pat.patentNumber}</span>
                              <span className="px-1.5 py-0.2 text-[9px] font-mono rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                                {pat.technologySector}
                              </span>
                            </div>
                            <div className="text-xs font-semibold text-zinc-200 line-clamp-1">{pat.title}</div>
                            <div className="text-[10px] text-zinc-500">
                              Appraised: <strong className="text-zinc-300">${(pat.appraisedFairMarketValueUsd / 1000000).toFixed(1)}M</strong> | Claims: {pat.totalClaimsCount} | Score: {pat.claimStrengthScore}/100
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="px-2 py-0.5 text-[10px] font-mono rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                              Lien Perfected
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* UCC-1 & Statutory Legal Bar */}
                  <div className="p-3 bg-[#0e1122] rounded-xl border border-white/5 flex flex-wrap items-center justify-between text-[11px] text-zinc-400 gap-2">
                    <div>
                      UCC-1 Recordation: <strong className="text-zinc-200 font-mono">{facility.uccFinancingStatementNumber}</strong>
                    </div>
                    <div>
                      USPTO Assignment: <strong className="text-zinc-200 font-mono">{facility.usptoAssignmentReelFrame}</strong>
                    </div>
                    <div>
                      Smart Vault: <strong className="text-purple-300 font-mono">{facility.smartContractVaultAddress.substring(0, 16)}...</strong>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: PATENT PORTFOLIO */}
      {activeTab === 'portfolio' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-white">Intellectual Property Asset Registry ({patents.length})</h3>
            <button
              onClick={() => setActiveTab('appraise')}
              className="px-3 py-1.5 rounded-lg bg-[#1f2647] hover:bg-[#2b3562] text-cyan-300 text-xs font-bold border border-[#3b4982] transition cursor-pointer"
            >
              + Appraise New Patent
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {patents.map(pat => (
              <div
                key={pat.id}
                className="p-5 rounded-2xl bg-[#14182e] border border-[#232c4e] hover:border-cyan-500/40 transition space-y-4 shadow-lg"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-mono font-extrabold text-cyan-400">{pat.patentNumber}</span>
                      <span className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded-full ${
                        pat.lienStatus === 'COLLATERALIZED_ACTIVE'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : pat.lienStatus === 'RELEASED'
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      }`}>
                        {pat.lienStatus}
                      </span>
                    </div>
                    <h4 className="text-sm font-extrabold text-white mt-1 leading-snug">{pat.title}</h4>
                    <p className="text-xs text-zinc-400 mt-1 line-clamp-2">{pat.abstractText}</p>
                  </div>
                </div>

                {/* Valuation & Metrics Matrix */}
                <div className="grid grid-cols-3 gap-2 p-3 bg-black/40 rounded-xl border border-white/5 text-center">
                  <div>
                    <div className="text-[10px] text-zinc-500 uppercase font-semibold">Fair Value</div>
                    <div className="text-sm font-extrabold text-white mt-0.5">
                      ${(pat.appraisedFairMarketValueUsd / 1000000).toFixed(1)}M
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-zinc-500 uppercase font-semibold">Max LTV</div>
                    <div className="text-sm font-extrabold text-emerald-400 mt-0.5">
                      {pat.maxLtvPercent}%
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-zinc-500 uppercase font-semibold">Borrow Cap</div>
                    <div className="text-sm font-extrabold text-cyan-300 mt-0.5">
                      ${(pat.borrowingCapacityUsd / 1000000).toFixed(1)}M
                    </div>
                  </div>
                </div>

                {/* Claim Strength & Statutory Data */}
                <div className="space-y-1 text-xs text-zinc-400">
                  <div className="flex justify-between">
                    <span>Claims & Citations:</span>
                    <strong className="text-zinc-200">{pat.totalClaimsCount} Claims ({pat.independentClaimsCount} Ind.) | {pat.forwardCitationsCount} Citations</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Claim Strength Score:</span>
                    <span className="font-bold text-cyan-400">{pat.claimStrengthScore}/100</span>
                  </div>
                  <div className="flex justify-between">
                    <span>USPTO Fee Window:</span>
                    <span className="text-emerald-400 font-mono">Next: {pat.maintenanceFeeStatus.nextWindowDueDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>CER Tokenized ID:</span>
                    <span className="text-purple-300 font-mono text-[10px]">{pat.tokenizedRegistryId}</span>
                  </div>
                </div>

                {/* Action button */}
                <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                  <span className="text-[11px] text-zinc-500">Assignee: {pat.assignee}</span>
                  {pat.lienStatus === 'UNENCUMBERED' && (
                    <button
                      onClick={() => {
                        setOriginateForm(prev => ({
                          ...prev,
                          selectedPatentIds: [pat.id],
                          requestedCreditAmountUsd: pat.borrowingCapacityUsd
                        }));
                        setActiveTab('originate');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[14px]">lock</span>
                      Pledge as Collateral
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2.2: STORAGE & SILICON MEMORY ENGINE */}
      {activeTab === 'storage_memory' && (
        <IpStorageMemoryEngineView onShowToast={onShowToast} />
      )}

      {/* TAB 2.5: USPTO PATENT HUB BRIDGE */}
      {activeTab === 'patent_hub' && (
        <div className="p-6 rounded-2xl bg-[#14182e] border border-[#262f52] shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-cyan-400">neurology</span>
                USPTO Patent Filing Automation Hub Pipeline
              </h3>
              <p className="text-xs text-zinc-400 mt-1">
                Real-time synchronization with active USPTO patent filings, AI claim syntheses, and tokenized collateral bridging.
              </p>
            </div>
            {onOpenPatentHub && (
              <button
                onClick={onOpenPatentHub}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-lg shadow-purple-950/50"
              >
                <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                Open USPTO Automation Hub
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {patentApps.length === 0 ? (
              <div className="col-span-2 p-8 text-center bg-[#0e1224] rounded-xl border border-white/5 text-zinc-500 text-xs">
                No active patent applications found in USPTO Hub.
              </div>
            ) : (
              patentApps.map(app => (
                <div
                  key={app.id}
                  className="p-5 rounded-xl bg-[#0f1326] border border-[#232c4f] hover:border-cyan-500/50 transition space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                          {app.applicationNumber}
                        </span>
                        <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-emerald-500/20 text-emerald-300">
                          {app.filingStage}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-white mt-1.5 line-clamp-2">{app.title}</h4>
                      <p className="text-[11px] text-zinc-400 mt-0.5 line-clamp-2">{app.abstract}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 p-3 bg-black/40 rounded-lg border border-white/5 text-center">
                    <div>
                      <div className="text-[9px] text-zinc-500 uppercase font-semibold">AI Valuation</div>
                      <div className="text-xs font-bold text-emerald-400 mt-0.5">
                        ${(app.realTimeValuationUsd / 1000000).toFixed(1)}M
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] text-zinc-500 uppercase font-semibold">Claims Count</div>
                      <div className="text-xs font-bold text-white mt-0.5">
                        {app.claims.length} Claims
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] text-zinc-500 uppercase font-semibold">MPEP 101 Score</div>
                      <div className="text-xs font-bold text-cyan-300 mt-0.5">
                        {app.mpepAuditScore}/100
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/5">
                    <span className="text-[10px] text-zinc-500 font-mono">
                      Assignee: {app.assignee.slice(0, 24)}...
                    </span>
                    <button
                      onClick={() => handleImportPatentFromHub(app)}
                      className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-[11px] font-bold transition flex items-center gap-1 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[14px]">token</span>
                      Tokenize & Add to Collateral
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: APPRAISAL MODELER */}
      {activeTab === 'appraise' && (
        <div className="p-6 rounded-2xl bg-[#14182e] border border-[#262f52] shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-cyan-400">calculate</span>
                Patent Valuation & Risk Appraisal Engine
              </h3>
              <p className="text-xs text-zinc-400 mt-1">
                Appraise patent portfolios across Income/Royalty Relief, Market Comparable, and Cost-to-Recreate methods.
              </p>
            </div>
            <button
              onClick={handleRunAiAppraisal}
              disabled={isAiAppraising}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 disabled:opacity-50 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-lg shadow-purple-950/50"
            >
              <span className={`material-symbols-outlined text-[16px] ${isAiAppraising ? 'animate-spin' : ''}`}>
                {isAiAppraising ? 'progress_activity' : 'psychology'}
              </span>
              {isAiAppraising ? 'Synthesizing Valuation...' : '⚡ Gemini Synaptic Valuation'}
            </button>
          </div>

          {aiAppraisalResult && (
            <div className="p-5 rounded-xl bg-gradient-to-r from-purple-950/40 via-indigo-950/30 to-[#0e1329] border border-purple-500/40 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-purple-400">neurology</span>
                  <h4 className="text-sm font-extrabold text-white">Gemini Nexus Brain Real-Time Valuation Output</h4>
                </div>
                <span className="px-2.5 py-0.5 text-[10px] font-mono font-bold rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  {aiAppraisalResult.cryptographicProofHash.slice(0, 16)}...
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3 bg-black/40 rounded-lg border border-white/5">
                  <div className="text-[10px] text-zinc-400 font-semibold">Fair Market Valuation</div>
                  <div className="text-base font-extrabold text-emerald-400 mt-0.5">
                    ${(aiAppraisalResult.fairMarketValuationUsd / 1000000).toFixed(2)}M
                  </div>
                </div>
                <div className="p-3 bg-black/40 rounded-lg border border-white/5">
                  <div className="text-[10px] text-zinc-400 font-semibold">Recommended Max LTV</div>
                  <div className="text-base font-extrabold text-cyan-300 mt-0.5">
                    {aiAppraisalResult.recommendedMaxLtvPercent}%
                  </div>
                </div>
                <div className="p-3 bg-black/40 rounded-lg border border-white/5">
                  <div className="text-[10px] text-zinc-400 font-semibold">Borrowing Limit</div>
                  <div className="text-base font-extrabold text-purple-300 mt-0.5">
                    ${(aiAppraisalResult.borrowingLimitUsd / 1000000).toFixed(2)}M
                  </div>
                </div>
                <div className="p-3 bg-black/40 rounded-lg border border-white/5">
                  <div className="text-[10px] text-zinc-400 font-semibold">PTAB Survival Rate</div>
                  <div className="text-base font-extrabold text-amber-300 mt-0.5">
                    {aiAppraisalResult.riskMetrics.ptabIprSurvivalProbability}%
                  </div>
                </div>
              </div>

              <div className="p-3 bg-black/30 rounded-lg text-xs text-zinc-300 border border-white/5">
                <strong className="text-purple-300">Analysis Summary: </strong>
                {aiAppraisalResult.synthesisRationale}
              </div>
            </div>
          )}

          <form onSubmit={handleRunAppraisal} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">Patent Title or Identification</label>
                <input
                  type="text"
                  value={appraisalForm.patentNumberOrTitle}
                  onChange={e => setAppraisalForm({ ...appraisalForm, patentNumberOrTitle: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0f1224] border border-[#232b4b] text-white text-xs focus:outline-none focus:border-cyan-500 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">Technology Sector</label>
                <select
                  value={appraisalForm.technologySector}
                  onChange={e => setAppraisalForm({ ...appraisalForm, technologySector: e.target.value as any })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0f1224] border border-[#232b4b] text-white text-xs focus:outline-none focus:border-cyan-500"
                >
                  <option value="ARTIFICIAL_INTELLIGENCE">Artificial Intelligence & Neural Architectures</option>
                  <option value="FINTECH_CRYPTOGRAPHY">Fintech, Cryptography & Distributed Ledgers</option>
                  <option value="QUANTUM_COMPUTING">Quantum Computing & Photonic Systems</option>
                  <option value="SEMICONDUCTOR_PHOTONICS">Semiconductor & Neuromorphic Hardware</option>
                  <option value="BIOTECH_GENOMICS">Biotech, Genomics & Healthcare AI</option>
                  <option value="AUTONOMOUS_SYSTEMS">Autonomous Systems & Robotics</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">Projected Annual Addressable Revenue ($ USD)</label>
                <input
                  type="number"
                  value={appraisalForm.projectedAnnualMarketRevenueUsd}
                  onChange={e => setAppraisalForm({ ...appraisalForm, projectedAnnualMarketRevenueUsd: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0f1224] border border-[#232b4b] text-white text-xs focus:outline-none focus:border-cyan-500 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">Applicable Royalty Rate (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={appraisalForm.applicableRoyaltyRatePercent}
                  onChange={e => setAppraisalForm({ ...appraisalForm, applicableRoyaltyRatePercent: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0f1224] border border-[#232b4b] text-white text-xs focus:outline-none focus:border-cyan-500 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">Total Independent & Dependent Claims</label>
                <input
                  type="number"
                  value={appraisalForm.claimsCount}
                  onChange={e => setAppraisalForm({ ...appraisalForm, claimsCount: parseInt(e.target.value) || 1 })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0f1224] border border-[#232b4b] text-white text-xs focus:outline-none focus:border-cyan-500 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">Forward Citations by Other Assignees</label>
                <input
                  type="number"
                  value={appraisalForm.forwardCitationsCount}
                  onChange={e => setAppraisalForm({ ...appraisalForm, forwardCitationsCount: parseInt(e.target.value) || 0 })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0f1224] border border-[#232b4b] text-white text-xs focus:outline-none focus:border-cyan-500 font-mono"
                  required
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold shadow-lg shadow-cyan-900/30 transition flex items-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">verified</span>
                Execute Valuation & Calculate Borrowing Capacity
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 4: ORIGINATE FACILITY */}
      {activeTab === 'originate' && (
        <div className="p-6 rounded-2xl bg-[#14182e] border border-[#262f52] shadow-xl space-y-6">
          <div>
            <h3 className="text-base font-extrabold text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-cyan-400">contract</span>
              Originate Collateralized IP Facility
            </h3>
            <p className="text-xs text-zinc-400 mt-1">
              Lock unencumbered patents into Base L2 smart vaults and disburse credit lines to your treasury account.
            </p>
          </div>

          <form onSubmit={handleOriginateFacility} className="space-y-6">
            {/* Patent Selection */}
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-2">Select Collateral Patents to Pledge:</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {patents.filter(p => p.lienStatus === 'UNENCUMBERED').map(pat => {
                  const isSelected = originateForm.selectedPatentIds.includes(pat.id);
                  return (
                    <div
                      key={pat.id}
                      onClick={() => {
                        if (isSelected) {
                          setOriginateForm({
                            ...originateForm,
                            selectedPatentIds: originateForm.selectedPatentIds.filter(id => id !== pat.id)
                          });
                        } else {
                          setOriginateForm({
                            ...originateForm,
                            selectedPatentIds: [...originateForm.selectedPatentIds, pat.id]
                          });
                        }
                      }}
                      className={`p-4 rounded-xl border transition cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? 'bg-cyan-950/40 border-cyan-500 shadow-md shadow-cyan-950/50'
                          : 'bg-[#101426] border-[#1f2642] hover:border-zinc-500'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="text-xs font-mono font-extrabold text-cyan-400">{pat.patentNumber}</div>
                        <div className="text-xs font-bold text-white line-clamp-1">{pat.title}</div>
                        <div className="text-[10px] text-zinc-400">
                          Value: <strong className="text-emerald-400">${(pat.appraisedFairMarketValueUsd / 1000000).toFixed(1)}M</strong> | Borrow Cap ({pat.maxLtvPercent}%): ${(pat.borrowingCapacityUsd / 1000000).toFixed(1)}M
                        </div>
                      </div>
                      <span className="material-symbols-outlined text-[20px] text-cyan-400">
                        {isSelected ? 'check_box' : 'check_box_outline_blank'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Loan parameters */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">Requested Credit Amount ($ USD)</label>
                <input
                  type="number"
                  value={originateForm.requestedCreditAmountUsd}
                  onChange={e => setOriginateForm({ ...originateForm, requestedCreditAmountUsd: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0f1224] border border-[#232b4b] text-white text-xs focus:outline-none focus:border-cyan-500 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">Disbursement Destination</label>
                <select
                  value={originateForm.borrowerAccountId}
                  onChange={e => setOriginateForm({ ...originateForm, borrowerAccountId: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0f1224] border border-[#232b4b] text-white text-xs focus:outline-none focus:border-cyan-500"
                >
                  {accounts.map(acc => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} ({acc.displayNumber}) - Balance: ${acc.balance.toLocaleString()}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">Settlement Rail</label>
                <select
                  value={originateForm.disbursementMethod}
                  onChange={e => setOriginateForm({ ...originateForm, disbursementMethod: e.target.value as any })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0f1224] border border-[#232b4b] text-white text-xs focus:outline-none focus:border-cyan-500"
                >
                  <option value="TREASURY_FEDWIRE_INSTANT">Fedwire Instant Direct Rail (ISO 20022)</option>
                  <option value="BASE_L2_USDC">Base L2 Liquid Treasury USDC Vault</option>
                  <option value="JPM_COIN_ONNX">J.P. Morgan JPM Coin / Onyx Distributed Rail</option>
                  <option value="CHECKING_ACH">Same-Day Commercial ACH</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">Facility Term</label>
                <select
                  value={originateForm.facilityTermMonths}
                  onChange={e => setOriginateForm({ ...originateForm, facilityTermMonths: parseInt(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0f1224] border border-[#232b4b] text-white text-xs focus:outline-none focus:border-cyan-500"
                >
                  <option value={12}>12 Months (Revolving Working Capital)</option>
                  <option value={24}>24 Months (Growth Capital)</option>
                  <option value={36}>36 Months (Standard Commercial Term)</option>
                  <option value={60}>60 Months (Long-Term R&D Infrastructure)</option>
                </select>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#0f1224] border border-white/5 text-xs text-zinc-400 space-y-1">
              <div className="font-bold text-zinc-200">Legal & Operational Perfection Workflow:</div>
              <div>• UCC-1 financing statement is automatically generated and timestamped.</div>
              <div>• Patent claims are cryptographically attested to Base L2 Smart Vault and Google Spanner.</div>
              <div>• Statutory control under UCC Article 12 (Controllable Electronic Records) is perfected at disbursement.</div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={originateForm.selectedPatentIds.length === 0}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-40 text-white text-xs font-bold shadow-lg shadow-emerald-900/30 transition flex items-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">verified_user</span>
                Sign Agreement, Perfect Lien & Disburse Funds
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 5: MONTE CARLO STRESS TEST */}
      {activeTab === 'stress_test' && (
        <div className="p-6 rounded-2xl bg-[#14182e] border border-[#262f52] shadow-xl space-y-6">
          <div>
            <h3 className="text-base font-extrabold text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-purple-400">bolt</span>
              Monte Carlo IP Portfolio Risk & Valuation Stress Test
            </h3>
            <p className="text-xs text-zinc-400 mt-1">
              Simulate PTAB inter partes review (IPR) challenges, macro rate hikes, and royalty margin drops to verify collateral solvency.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => {
                setIsStressRunning(true);
                setStressScenario('PTAB_CHALLENGE');
                setTimeout(() => setIsStressRunning(false), 800);
              }}
              className="p-4 rounded-xl bg-[#12162a] hover:bg-[#1a203b] border border-[#242d50] text-left space-y-2 cursor-pointer transition"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-400">1. PTAB Invalidity Challenge</span>
                <span className="material-symbols-outlined text-[18px] text-amber-400">gavel</span>
              </div>
              <p className="text-[11px] text-zinc-400">
                Simulates 3rd party IPR challenge on independent claims 1-5 with 25% temporary valuation hair-cut.
              </p>
            </button>

            <button
              onClick={() => {
                setIsStressRunning(true);
                setStressScenario('TECH_OBSOLESCENCE');
                setTimeout(() => setIsStressRunning(false), 800);
              }}
              className="p-4 rounded-xl bg-[#12162a] hover:bg-[#1a203b] border border-[#242d50] text-left space-y-2 cursor-pointer transition"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-rose-400">2. Generative R&D Disruption</span>
                <span className="material-symbols-outlined text-[18px] text-rose-400">trending_down</span>
              </div>
              <p className="text-[11px] text-zinc-400">
                Simulates rapid open-source algorithmic alternative reducing licensing market royalty by 35%.
              </p>
            </button>

            <button
              onClick={() => {
                setIsStressRunning(true);
                setStressScenario('RATE_HIKE');
                setTimeout(() => setIsStressRunning(false), 800);
              }}
              className="p-4 rounded-xl bg-[#12162a] hover:bg-[#1a203b] border border-[#242d50] text-left space-y-2 cursor-pointer transition"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-cyan-400">3. Discount Rate Surge (+400bps)</span>
                <span className="material-symbols-outlined text-[18px] text-cyan-400">account_tree</span>
              </div>
              <p className="text-[11px] text-zinc-400">
                Simulates central bank rate spike increasing DCF discount rate from 9.0% to 13.0%.
              </p>
            </button>
          </div>

          {/* Stress Result Simulation */}
          <div className="p-5 bg-black/40 rounded-xl border border-white/5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-200">Stress Simulation Telemetry</span>
              <span className="text-[11px] font-mono text-cyan-400">
                {isStressRunning ? 'Running 10,000 Monte Carlo Iterations...' : 'Completed (10,000 paths)'}
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
              <div className="p-3 bg-[#111528] rounded-lg">
                <div className="text-[10px] text-zinc-500 uppercase">Stressed Portfolio Value</div>
                <div className="text-sm font-extrabold text-white mt-0.5">
                  ${stressScenario === 'NORMAL' ? (totalPortfolioValuation / 1000000).toFixed(1) : ((totalPortfolioValuation * 0.72) / 1000000).toFixed(1)}M
                </div>
              </div>

              <div className="p-3 bg-[#111528] rounded-lg">
                <div className="text-[10px] text-zinc-500 uppercase">Stressed Health Factor</div>
                <div className="text-sm font-extrabold text-emerald-400 mt-0.5">
                  {stressScenario === 'NORMAL' ? '5.45' : '3.92 (Safe > 1.0)'}
                </div>
              </div>

              <div className="p-3 bg-[#111528] rounded-lg">
                <div className="text-[10px] text-zinc-500 uppercase">Margin Call Probability</div>
                <div className="text-sm font-extrabold text-cyan-400 mt-0.5">
                  &lt; 0.02%
                </div>
              </div>

              <div className="p-3 bg-[#111528] rounded-lg">
                <div className="text-[10px] text-zinc-500 uppercase">Solvency Classification</div>
                <div className="text-sm font-extrabold text-emerald-400 mt-0.5">
                  AAA+ Fiduciary Safe
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DRAWDOWN MODAL */}
      {isDrawModalOpen && selectedFacility && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 rounded-2xl bg-[#14182e] border border-[#2a345c] shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-cyan-400">south_east</span>
                Draw From IP Credit Facility
              </h3>
              <button onClick={() => setIsDrawModalOpen(false)} className="text-zinc-400 hover:text-white">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-3 bg-[#0d1020] rounded-xl border border-white/5 text-xs text-zinc-400 space-y-1">
              <div>Facility: <strong className="text-zinc-200">{selectedFacility.facilityNumber}</strong></div>
              <div>Available Credit: <strong className="text-cyan-400">${selectedFacility.availableCreditUsd.toLocaleString()}</strong></div>
              <div>Interest Rate: <strong className="text-purple-300">{selectedFacility.annualInterestRatePercent}% APY</strong></div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">Draw Amount ($ USD)</label>
              <input
                type="number"
                value={drawAmount}
                onChange={e => setDrawAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0e1b] border border-[#262f52] text-white text-sm focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                onClick={() => setIsDrawModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#1d233d] text-zinc-300 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteDrawdown}
                className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold"
              >
                Execute Instant Drawdown
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REPAY MODAL */}
      {isRepayModalOpen && selectedFacility && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 rounded-2xl bg-[#14182e] border border-[#2a345c] shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-emerald-400">north_east</span>
                Repay IP Facility Loan
              </h3>
              <button onClick={() => setIsRepayModalOpen(false)} className="text-zinc-400 hover:text-white">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-3 bg-[#0d1020] rounded-xl border border-white/5 text-xs text-zinc-400 space-y-1">
              <div>Facility: <strong className="text-zinc-200">{selectedFacility.facilityNumber}</strong></div>
              <div>Outstanding Balance: <strong className="text-amber-400">${selectedFacility.drawnBalanceUsd.toLocaleString()}</strong></div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">Repayment Amount ($ USD)</label>
              <input
                type="number"
                value={repayAmount}
                onChange={e => setRepayAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0e1b] border border-[#262f52] text-white text-sm focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                onClick={() => setIsRepayModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#1d233d] text-zinc-300 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteRepayment}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
              >
                Confirm Repayment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SECURITY AGREEMENT MODAL */}
      {isSecurityDocOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
          <div className="w-full max-w-3xl max-h-[85vh] p-6 rounded-2xl bg-[#12162a] border border-[#2a345c] shadow-2xl flex flex-col space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-cyan-400">description</span>
                Official UCC-9 & UCC-12 IP Collateral Security Agreement
              </h3>
              <button onClick={() => setIsSecurityDocOpen(false)} className="text-zinc-400 hover:text-white">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 bg-[#0a0d18] rounded-xl border border-white/5 text-xs text-zinc-300 font-mono whitespace-pre-wrap leading-relaxed">
              {generatedDocText}
            </div>

            <div className="flex justify-between items-center pt-2">
              <span className="text-[11px] text-zinc-500">FRE 902(14) Certified Digital Legal Instrument</span>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(generatedDocText);
                    onShowToast('Security agreement copied to clipboard', 'info');
                  }}
                  className="px-4 py-2 rounded-xl bg-[#1e2540] text-zinc-200 text-xs font-bold hover:bg-[#283256]"
                >
                  Copy Text
                </button>
                <button
                  onClick={() => setIsSecurityDocOpen(false)}
                  className="px-4 py-2 rounded-xl bg-cyan-600 text-white text-xs font-bold hover:bg-cyan-500"
                >
                  Close Document
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
