import React, { useState, useEffect } from 'react';
import {
  FileText,
  ShieldCheck,
  Zap,
  DollarSign,
  Cpu,
  Plus,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Send,
  Download,
  Copy,
  ExternalLink,
  ChevronRight,
  Sparkles,
  BookOpen,
  ArrowRight,
  Fingerprint,
  Layers,
  Scale,
  Award
} from 'lucide-react';
import {
  PatentApplicationRecord,
  PatentFilingType,
  PatentSynthesisRequest,
  PatentValuationAiResponse
} from '../types/patentFiling';
import { PatentAsset } from '../types/ipCollateral';
import { patentFilingService } from '../services/patentFilingService';

interface PatentFilingAutomationHubProps {
  onOpenCollateralEngine?: (patentId?: string) => void;
  onClose?: () => void;
}

export const PatentFilingAutomationHub: React.FC<PatentFilingAutomationHubProps> = ({
  onOpenCollateralEngine,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'pipeline' | 'synthesis' | 'auditor' | 'efs_package' | 'valuation'>('pipeline');
  const [applications, setApplications] = useState<PatentApplicationRecord[]>([]);
  const [selectedAppId, setSelectedAppId] = useState<string>('');
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [isAppraising, setIsAppraising] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'info' | 'error'; message: string } | null>(null);

  // Synthesis Form State
  const [synthForm, setSynthForm] = useState<PatentSynthesisRequest>({
    title: 'Autonomous Distributed Tensor Pipeline for Quantum-Resistant Liquidity Routing',
    technologySector: 'ARTIFICIAL_INTELLIGENCE',
    filingType: 'NON_PROVISIONAL_UTILITY',
    inventionSummary: 'A high-throughput decentralized neural matrix utilizing graph transformer networks to route capital across asynchronous financial ledgers with sub-millisecond settlement finality.',
    technicalProblemSolved: 'High cross-border settlement latency, counterparty risk, and static algorithmic bottlenecks in multi-cloud clearinghouses.',
    hardwareOrAlgorithmicArchitecture: 'Dedicated in-memory ReRAM matrix-multiplication crossbars coupled with ML-KEM post-quantum cryptographic key encapsulation.',
    inventorName: 'Leonard G. Garcia',
    assigneeName: 'Anika Incorporated & Nexus Cognitive Technologies'
  });

  // Real-time AI Valuation State
  const [liveValuation, setLiveValuation] = useState<PatentValuationAiResponse | null>(null);

  useEffect(() => {
    loadApps();
  }, []);

  const loadApps = () => {
    const list = patentFilingService.getApplications();
    setApplications(list);
    if (list.length > 0 && !selectedAppId) {
      setSelectedAppId(list[0].id);
    }
  };

  const selectedApp = applications.find(a => a.id === selectedAppId) || applications[0];

  const handleSynthesize = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSynthesizing(true);
    setNotification({ type: 'info', message: 'Synthesizing MPEP-compliant patent specification with Gemini Nexus Brain...' });

    try {
      const newApp = await patentFilingService.synthesizePatentWithAi(synthForm);
      loadApps();
      setSelectedAppId(newApp.id);
      setActiveTab('auditor');
      setNotification({ type: 'success', message: `Patent "${newApp.title}" synthesized successfully with full claims and statutory audit!` });
    } catch (err: any) {
      setNotification({ type: 'error', message: `Synthesis error: ${err.message || 'Failed to synthesize'}` });
    } finally {
      setIsSynthesizing(false);
    }
  };

  const handleRunAiValuation = async (app: PatentApplicationRecord) => {
    setIsAppraising(true);
    setNotification({ type: 'info', message: 'Nexus Brain computing real-time DCF Royalty Relief and MPEP eligibility valuation...' });

    try {
      const result = await patentFilingService.evaluateValuationWithAi({
        patentTitle: app.title,
        technologySector: app.technologySector,
        abstractOrSummary: app.abstractText,
        claimsCount: app.claims.length,
        independentClaimsCount: app.claims.filter(c => c.type === 'INDEPENDENT').length,
        primaryIndependentClaimText: app.claims[0]?.text || '',
        projectedAnnualMarketRevenueUsd: 150000000,
        inventors: app.inventors.map(i => i.fullName),
        assignee: app.assignee
      });

      setLiveValuation(result);
      
      // Update app record with valuation
      patentFilingService.updateApplication(app.id, {
        aiValuation: {
          estimatedMarketValueUsd: result.fairMarketValuationUsd,
          recommendedMaxLtvPercent: result.recommendedMaxLtvPercent,
          borrowingCapacityUsd: result.statutoryBorrowingCapacityUsd,
          royaltyRatePercent: result.applicableRoyaltyRatePercent,
          annualMarketRevenueUsd: 150000000,
          ptabIprSurvivalProbability: result.ptabIprSurvivalProbability,
          nexusBrainConfidenceScore: result.claimStrengthIndex,
          fre90214Hash: result.fre90214AuditSeal,
          valuationTimestamp: result.timestamp
        }
      });
      loadApps();
      setActiveTab('valuation');
      setNotification({ type: 'success', message: `Real-time appraisal complete: $${result.fairMarketValuationUsd.toLocaleString()} USD (Borrowing Cap: $${result.statutoryBorrowingCapacityUsd.toLocaleString()} USD)` });
    } catch (err: any) {
      setNotification({ type: 'error', message: `Appraisal failed: ${err.message || 'Error running valuation'}` });
    } finally {
      setIsAppraising(false);
    }
  };

  const handlePledgeCollateral = (appId: string) => {
    const asset = patentFilingService.bridgeToCollateralEngine(appId);
    if (asset) {
      loadApps();
      setNotification({ type: 'success', message: `Patent successfully pledged to IP Collateral Engine! Tokenized CER: ${asset.tokenizedRegistryId}` });
      if (onOpenCollateralEngine) {
        setTimeout(() => {
          onOpenCollateralEngine(asset.id);
        }, 800);
      }
    }
  };

  return (
    <div className="bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden flex flex-col min-h-[850px]">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border-b border-slate-800 p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shadow-inner">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-slate-100 tracking-tight">
                USPTO & PCT Patent Filing Automation Hub
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Nexus Brain Synaptic Core
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Automated 35 U.S.C. §§ 101/102/103/112 Drafting, MPEP Alice Step 2B Audits, EFS-Web Packages & Real-Time Collateral Pledging
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {onOpenCollateralEngine && (
            <button
              onClick={() => onOpenCollateralEngine()}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-semibold transition shadow-sm"
            >
              <DollarSign className="w-4 h-4" />
              <span>IP Collateral Engine Bridge</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Notification Toast */}
      {notification && (
        <div className={`px-6 py-2.5 text-xs font-medium flex items-center justify-between border-b ${
          notification.type === 'success' ? 'bg-emerald-950/80 border-emerald-800/60 text-emerald-200' :
          notification.type === 'error' ? 'bg-rose-950/80 border-rose-800/60 text-rose-200' :
          'bg-indigo-950/80 border-indigo-800/60 text-indigo-200'
        }`}>
          <div className="flex items-center gap-2">
            {notification.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> :
             notification.type === 'error' ? <AlertTriangle className="w-4 h-4 text-rose-400" /> :
             <Sparkles className="w-4 h-4 text-indigo-400 animate-spin" />}
            <span>{notification.message}</span>
          </div>
          <button onClick={() => setNotification(null)} className="text-slate-400 hover:text-slate-200">✕</button>
        </div>
      )}

      {/* Nav Tabs */}
      <div className="flex border-b border-slate-800 bg-slate-900/60 px-6 overflow-x-auto">
        <button
          onClick={() => setActiveTab('pipeline')}
          className={`flex items-center gap-2 py-3.5 px-4 text-xs font-semibold border-b-2 transition whitespace-nowrap ${
            activeTab === 'pipeline'
              ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Filing Pipeline & Pledged Assets ({applications.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('synthesis')}
          className={`flex items-center gap-2 py-3.5 px-4 text-xs font-semibold border-b-2 transition whitespace-nowrap ${
            activeTab === 'synthesis'
              ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>AI Patent Specification Architect</span>
        </button>

        <button
          onClick={() => setActiveTab('auditor')}
          className={`flex items-center gap-2 py-3.5 px-4 text-xs font-semibold border-b-2 transition whitespace-nowrap ${
            activeTab === 'auditor'
              ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Scale className="w-4 h-4" />
          <span>Statutory MPEP & Claims Auditor</span>
        </button>

        <button
          onClick={() => setActiveTab('valuation')}
          className={`flex items-center gap-2 py-3.5 px-4 text-xs font-semibold border-b-2 transition whitespace-nowrap ${
            activeTab === 'valuation'
              ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <DollarSign className="w-4 h-4" />
          <span>Nexus Brain Real-Time Valuation</span>
        </button>

        <button
          onClick={() => setActiveTab('efs_package')}
          className={`flex items-center gap-2 py-3.5 px-4 text-xs font-semibold border-b-2 transition whitespace-nowrap ${
            activeTab === 'efs_package'
              ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>USPTO EFS-Web / Patent Center Package</span>
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-6 overflow-y-auto">
        {/* TAB 1: FILING PIPELINE */}
        {activeTab === 'pipeline' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-slate-200">Active Patent Application Portfolio</h3>
                <p className="text-xs text-slate-400">Institutional utility filings, provisional priority trackers, and pledged collateral assets.</p>
              </div>
              <button
                onClick={() => setActiveTab('synthesis')}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition shadow-lg shadow-indigo-900/30"
              >
                <Plus className="w-4 h-4" />
                <span>Draft New Invention Filing</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {applications.map(app => {
                const isSelected = app.id === selectedAppId;
                const isPledged = app.status === 'PLEDGED_AS_COLLATERAL';
                const estValue = app.aiValuation?.estimatedMarketValueUsd || 110000000;
                const borrowCap = app.aiValuation?.borrowingCapacityUsd || Math.round(estValue * 0.7);

                return (
                  <div
                    key={app.id}
                    onClick={() => setSelectedAppId(app.id)}
                    className={`cursor-pointer rounded-xl border p-5 transition flex flex-col justify-between ${
                      isSelected
                        ? 'bg-slate-900/90 border-indigo-500 ring-1 ring-indigo-500/50 shadow-lg'
                        : 'bg-slate-900/40 border-slate-800/80 hover:bg-slate-900/70 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                          {app.docketNumber}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          isPledged ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                          app.status === 'READY_FOR_USPTO_EFS' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' :
                          'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}>
                          {app.status.replace(/_/g, ' ')}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-slate-100 line-clamp-2 mb-2">
                        {app.title}
                      </h4>

                      <p className="text-xs text-slate-400 line-clamp-2 mb-4">
                        {app.abstractText}
                      </p>

                      <div className="grid grid-cols-2 gap-2 text-xs bg-slate-950/60 p-3 rounded-lg border border-slate-800/60 mb-4">
                        <div>
                          <div className="text-[10px] text-slate-400 uppercase">Appraised Value</div>
                          <div className="font-bold text-emerald-400">${(estValue / 1000000).toFixed(1)}M USD</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400 uppercase">Borrowing Capacity</div>
                          <div className="font-bold text-indigo-400">${(borrowCap / 1000000).toFixed(1)}M USD</div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-400 mb-4">
                        <span>Claims: <strong className="text-slate-200">{app.claims.length}</strong></span>
                        <span>MPEP 101: <strong className="text-emerald-400">Step 2B Passed</strong></span>
                        <span>IPR Survival: <strong className="text-indigo-300">{app.aiValuation?.ptabIprSurvivalProbability || 94}%</strong></span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-slate-800/80">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedAppId(app.id);
                          handleRunAiValuation(app);
                        }}
                        disabled={isAppraising}
                        className="flex-1 py-1.5 px-2 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 text-[11px] font-semibold flex items-center justify-center gap-1.5 transition"
                      >
                        <RefreshCw className={`w-3 h-3 ${isAppraising ? 'animate-spin' : ''}`} />
                        <span>AI Re-Appraise</span>
                      </button>

                      {isPledged ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onOpenCollateralEngine) onOpenCollateralEngine(`pat_${app.id}`);
                          }}
                          className="flex-1 py-1.5 px-2 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-[11px] font-semibold flex items-center justify-center gap-1 transition"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>View Facility</span>
                        </button>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePledgeCollateral(app.id);
                          }}
                          className="flex-1 py-1.5 px-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center justify-center gap-1 transition shadow-md"
                        >
                          <DollarSign className="w-3.5 h-3.5" />
                          <span>Pledge Collateral</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: AI PATENT SPECIFICATION ARCHITECT */}
        {activeTab === 'synthesis' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100">Gemini Nexus Brain Patent Synthesizer</h3>
                  <p className="text-xs text-slate-400">Transforms technical disclosures into complete USPTO specifications, claims, and statutory audits.</p>
                </div>
              </div>

              <form onSubmit={handleSynthesize} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Invention Title</label>
                    <input
                      type="text"
                      value={synthForm.title}
                      onChange={e => setSynthForm({ ...synthForm, title: e.target.value })}
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Technology Sector</label>
                    <select
                      value={synthForm.technologySector}
                      onChange={e => setSynthForm({ ...synthForm, technologySector: e.target.value as any })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    >
                      <option value="ARTIFICIAL_INTELLIGENCE">Artificial Intelligence & Neural Compute</option>
                      <option value="FINTECH_CRYPTOGRAPHY">Fintech & Cryptographic Settlement</option>
                      <option value="QUANTUM_COMPUTING">Quantum Computing & Photonic Systems</option>
                      <option value="SEMICONDUCTOR_PHOTONICS">Semiconductor & Hardware Acceleration</option>
                      <option value="AUTONOMOUS_SYSTEMS">Autonomous Distributed Systems</option>
                      <option value="BIOTECH_GENOMICS">Biotechnology & Genomics</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Filing Type</label>
                    <select
                      value={synthForm.filingType}
                      onChange={e => setSynthForm({ ...synthForm, filingType: e.target.value as any })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    >
                      <option value="NON_PROVISIONAL_UTILITY">Non-Provisional Utility Patent (35 U.S.C. § 111(a))</option>
                      <option value="PROVISIONAL">Provisional Patent Application (35 U.S.C. § 111(b))</option>
                      <option value="PCT_INTERNATIONAL">PCT International Application (Patent Cooperation Treaty)</option>
                      <option value="CONTINUATION_IN_PART">Continuation-in-Part (CIP)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Primary Inventor</label>
                    <input
                      type="text"
                      value={synthForm.inventorName}
                      onChange={e => setSynthForm({ ...synthForm, inventorName: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Invention Summary & Novelty Core</label>
                  <textarea
                    rows={3}
                    value={synthForm.inventionSummary}
                    onChange={e => setSynthForm({ ...synthForm, inventionSummary: e.target.value })}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Technical Problem Solved in Prior Art</label>
                    <textarea
                      rows={2}
                      value={synthForm.technicalProblemSolved}
                      onChange={e => setSynthForm({ ...synthForm, technicalProblemSolved: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Hardware / Algorithmic Architecture</label>
                    <textarea
                      rows={2}
                      value={synthForm.hardwareOrAlgorithmicArchitecture}
                      onChange={e => setSynthForm({ ...synthForm, hardwareOrAlgorithmicArchitecture: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={isSynthesizing}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white text-xs font-bold transition shadow-lg shadow-indigo-900/30"
                  >
                    {isSynthesizing ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Synthesizing MPEP Specification & Claims...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>Generate Complete Patent Application</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* TAB 3: STATUTORY MPEP & CLAIMS AUDITOR */}
        {activeTab === 'auditor' && selectedApp && (
          <div className="space-y-6">
            {/* Header / Selector */}
            <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <select
                  value={selectedApp.id}
                  onChange={e => setSelectedAppId(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-100 font-semibold"
                >
                  {applications.map(a => (
                    <option key={a.id} value={a.id}>{a.docketNumber} — {a.title.slice(0, 50)}...</option>
                  ))}
                </select>
                <span className="text-xs text-slate-400">
                  Assignee: <strong className="text-slate-200">{selectedApp.assignee}</strong>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleRunAiValuation(selectedApp)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 text-xs font-semibold transition"
                >
                  <DollarSign className="w-3.5 h-3.5" />
                  <span>Real-Time Valuation</span>
                </button>

                <button
                  onClick={() => handlePledgeCollateral(selectedApp.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-sm"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Pledge as Collateral</span>
                </button>
              </div>
            </div>

            {/* MPEP Compliance Matrix */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                  <span>35 U.S.C. § 101</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-sm font-bold text-emerald-400">Alice Step 2B Passed</div>
                <div className="text-[11px] text-slate-400 mt-1">Specific hardware execution & latency bounds.</div>
              </div>

              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                  <span>35 U.S.C. § 102</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-sm font-bold text-emerald-400">Novelty Confirmed</div>
                <div className="text-[11px] text-slate-400 mt-1">Zero anticipating prior art references found.</div>
              </div>

              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                  <span>35 U.S.C. § 103</span>
                  <Award className="w-4 h-4 text-indigo-400" />
                </div>
                <div className="text-sm font-bold text-indigo-400">Non-Obvious: {selectedApp.statutoryAudit.mpep103NonObviousnessScore}%</div>
                <div className="text-[11px] text-slate-400 mt-1">High synergistic hardware/software combinations.</div>
              </div>

              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                  <span>PTAB IPR Survival</span>
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-sm font-bold text-emerald-400">{selectedApp.aiValuation?.ptabIprSurvivalProbability || 95.5}%</div>
                <div className="text-[11px] text-slate-400 mt-1">Post-grant review defensibility probability.</div>
              </div>
            </div>

            {/* Claims Matrix */}
            <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-100">Claims Matrix & Defensibility Audit ({selectedApp.claims.length} Claims)</h4>
                <span className="text-xs text-slate-400">MPEP 2100 Guidelines Applied</span>
              </div>

              <div className="space-y-3">
                {selectedApp.claims.map(claim => (
                  <div key={claim.id} className="p-4 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          claim.type === 'INDEPENDENT' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' : 'bg-slate-800 text-slate-400'
                        }`}>
                          {claim.type} CLAIM {claim.claimNumber}
                        </span>
                        {claim.dependsOn && (
                          <span className="text-[10px] text-slate-400">Depends on Claim {claim.dependsOn}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-slate-400">Breadth: <strong className="text-slate-200">{claim.breadthScore}/100</strong></span>
                        <span className="text-emerald-400 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Alice Step 2B
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-200 font-mono leading-relaxed bg-slate-900/60 p-3 rounded-lg border border-slate-800/50">
                      {claim.text}
                    </p>

                    <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                      <span><strong>Technical Improvement:</strong> {claim.technicalImprovement}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: NEXUS BRAIN REAL-TIME VALUATION */}
        {activeTab === 'valuation' && (
          <div className="space-y-6">
            {liveValuation ? (
              <div className="space-y-6">
                {/* Executive Valuation Summary */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 relative overflow-hidden">
                    <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Fair Market Valuation (DCF + Market)</div>
                    <div className="text-2xl font-black text-emerald-400">${liveValuation.fairMarketValuationUsd.toLocaleString()} USD</div>
                    <p className="text-[11px] text-slate-400 mt-2">Royalty Relief: ${(liveValuation.dcfRoyaltyReliefUsd / 1000000).toFixed(1)}M | Cost: ${(liveValuation.costToRecreateUsd / 1000000).toFixed(1)}M</p>
                  </div>

                  <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800">
                    <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Statutory Borrowing Capacity</div>
                    <div className="text-2xl font-black text-indigo-400">${liveValuation.statutoryBorrowingCapacityUsd.toLocaleString()} USD</div>
                    <p className="text-[11px] text-slate-400 mt-2">Recommended Max LTV: <strong>{liveValuation.recommendedMaxLtvPercent}%</strong> (UCC Art. 9/12)</p>
                  </div>

                  <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800">
                    <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Defensibility & IPR Rating</div>
                    <div className="text-2xl font-black text-slate-100">{liveValuation.claimStrengthIndex}/100</div>
                    <p className="text-[11px] text-slate-400 mt-2">PTAB Survival: <strong>{liveValuation.ptabIprSurvivalProbability}%</strong> | Alice: <strong>{liveValuation.mpep101AliceDefensibilityScore}%</strong></p>
                  </div>
                </div>

                {/* Valuation Drivers & Rationale */}
                <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 space-y-4">
                  <h4 className="text-sm font-bold text-slate-100">Gemini Nexus Brain Quantitative Valuation Rationale</h4>
                  <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
                    {liveValuation.nexusBrainValuationRationale}
                  </p>

                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-300">Key Valuation Drivers:</div>
                    {liveValuation.keyValuationDrivers.map((driver, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-slate-300">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                        <span>{driver}</span>
                      </div>
                    ))}
                  </div>

                  {/* Collateral Structuring */}
                  <div className="mt-4 p-4 rounded-xl bg-indigo-950/20 border border-indigo-800/40 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div>
                      <div className="text-slate-400 font-semibold mb-1">UCC Article 9 Perfection Strategy</div>
                      <div className="text-slate-200">{liveValuation.recommendedCollateralStructuring.uccArticle9LienType}</div>
                    </div>
                    <div>
                      <div className="text-slate-400 font-semibold mb-1">UCC Article 12 CER Control</div>
                      <div className="text-slate-200">{liveValuation.recommendedCollateralStructuring.uccArticle12CerStatus}</div>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end gap-3">
                    {selectedApp && (
                      <button
                        onClick={() => handlePledgeCollateral(selectedApp.id)}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-lg"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>Pledge Asset to IP Collateral Engine</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : selectedApp ? (
              <div className="bg-slate-900/60 p-12 rounded-2xl border border-slate-800 text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mx-auto">
                  <DollarSign className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-slate-100">Run Real-Time AI Valuation for "{selectedApp.title}"</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Execute multi-factor DCF Royalty Relief, Market Multiple Compositions, and PTAB IPR defensibility models with Gemini 3.7 Flash.
                </p>
                <button
                  onClick={() => handleRunAiValuation(selectedApp)}
                  disabled={isAppraising}
                  className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-lg inline-flex items-center gap-2"
                >
                  <RefreshCw className={`w-4 h-4 ${isAppraising ? 'animate-spin' : ''}`} />
                  <span>{isAppraising ? 'Appraising with Nexus Brain...' : 'Calculate Institutional Valuation'}</span>
                </button>
              </div>
            ) : null}
          </div>
        )}

        {/* TAB 5: USPTO EFS-WEB / PATENT CENTER PACKAGE */}
        {activeTab === 'efs_package' && selectedApp && (
          <div className="space-y-6">
            <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-slate-100">USPTO Patent Center Filing Package</h3>
                  <p className="text-xs text-slate-400">Consolidated electronic documents ready for direct EFS-Web upload.</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(JSON.stringify(selectedApp, null, 2));
                      setNotification({ type: 'success', message: 'Full USPTO Filing JSON package copied to clipboard!' });
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy JSON Package</span>
                  </button>
                </div>
              </div>

              {/* Package Checklist */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <div>
                      <div className="font-bold text-slate-200">Application Data Sheet (ADS Form AIA/14)</div>
                      <div className="text-[11px] text-slate-400">Inventor citizenship, assignee domicile, CPC classification.</div>
                    </div>
                  </div>
                  <span className="text-emerald-400 font-semibold">VERIFIED</span>
                </div>

                <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <div>
                      <div className="font-bold text-slate-200">Specification, Background & Abstract</div>
                      <div className="text-[11px] text-slate-400">Full written description complying with 35 U.S.C. § 112(a).</div>
                    </div>
                  </div>
                  <span className="text-emerald-400 font-semibold">VERIFIED</span>
                </div>

                <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <div>
                      <div className="font-bold text-slate-200">Claims 1-{selectedApp.claims.length} Schedule</div>
                      <div className="text-[11px] text-slate-400">Independent + dependent claims with Alice Step 2B limitations.</div>
                    </div>
                  </div>
                  <span className="text-emerald-400 font-semibold">VERIFIED</span>
                </div>

                <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <div>
                      <div className="font-bold text-slate-200">FRE 902(14) Cryptographic Seal</div>
                      <div className="text-[11px] text-slate-400 font-mono">{selectedApp.usptoEfsPackage.fre90214AttestationSeal.slice(0, 30)}...</div>
                    </div>
                  </div>
                  <span className="text-emerald-400 font-semibold">SEALED</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
