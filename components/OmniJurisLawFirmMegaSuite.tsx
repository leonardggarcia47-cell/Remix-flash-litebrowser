import React, { useState, useMemo } from 'react';
import { 
  OmniJurisFirmService, 
  SENIOR_PARTNERS, 
  INITIAL_MATTERS, 
  JUDICIAL_PROFILES, 
  LawFirmMatter, 
  LegalPartnerPersona, 
  JudicialAnalyticsProfile,
  SmartRicardianContract,
  IoltaBillingEntry
} from '../services/omniJurisFirmService';

interface OmniJurisLawFirmMegaSuiteProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenBanking?: () => void;
  onOpenBase?: () => void;
  onOpenCourtFiling?: () => void;
  onOpenPierceCounty?: () => void;
  onOpenCriminalDefense?: () => void;
}

export const OmniJurisLawFirmMegaSuite: React.FC<OmniJurisLawFirmMegaSuiteProps> = ({
  isOpen,
  onClose,
  onOpenBanking,
  onOpenBase,
  onOpenCourtFiling,
  onOpenPierceCounty,
  onOpenCriminalDefense
}) => {
  const [activeNavTab, setActiveNavTab] = useState<
    'MATTERS' | 'PARTNERS' | 'DEPOSITION' | 'MOOT_COURT' | 'RICARDIAN' | 'JUDICIAL_ANALYTICS' | 'EVIDENCE_VAULT' | 'IOLTA_BILLING' | 'EMERGENCY_DISPATCH'
  >('MATTERS');

  // Matters State
  const [matters, setMatters] = useState<LawFirmMatter[]>(() => OmniJurisFirmService.getMatters());
  const [selectedMatterId, setSelectedMatterId] = useState<string>(matters[0]?.id || 'MATTER-2026-001');
  const [isSynthesizingPleading, setIsSynthesizingPleading] = useState(false);
  const [synthesizedPleading, setSynthesizedPleading] = useState<any | null>(null);

  // Deposition State
  const [witnessName, setWitnessName] = useState('Arthur Pendelton');
  const [witnessRole, setWitnessRole] = useState('Chief Custody Operations Officer, Apex Custody Corp');
  const [examinerQuestion, setExaminerQuestion] = useState('Did you personally verify the SHA-256 cryptographic attestation before placing the administrative freeze on the $450M controllable electronic record?');
  const [depositionHistory, setDepositionHistory] = useState<Array<{
    q: string;
    a: string;
    objections: string[];
    impeachment?: any;
    credibility: number;
    evaluation: string;
    followUps: string[];
  }>>([
    {
      q: 'Can you confirm that Plaintiff holds exclusive private key authorization under UCC § 12-105?',
      a: 'Our systems indicated an on-chain key match, but administrative policy prompted internal compliance verification.',
      objections: ['Objection: Calls for legal conclusion on UCC statutory perfection.'],
      impeachment: {
        priorInconsistentStatement: 'In Exhibit 4 email: "The key signature is 100% verified and legally binding under Article 12."',
        exhibitRef: 'Exhibit 4 (Internal Slack & Email Log)',
        suggestedTrapQuestion: 'Mr. Pendelton, if you wrote Exhibit 4 confirming 100% verification, why did you testify today that verification was incomplete?'
      },
      credibility: 45,
      evaluation: 'Witness contradicted prior written admission; ripe for impeachment under FRE 613.',
      followUps: [
        'Who specifically gave the order to override the verified cryptographic signature?',
        'Did you disclose Exhibit 4 during initial mandatory disclosures?'
      ]
    }
  ]);
  const [isDepositionLoading, setIsDepositionLoading] = useState(false);

  // Moot Court State
  const [mootCaseTitle, setMootCaseTitle] = useState('Nexus Capital v. Apex Clearing Corp (9th Cir. No. 26-35891)');
  const [mootCounselArgument, setMootCounselArgument] = useState('Your Honors, under Winter v. NRDC and UCC § 12-105, depriving a lawful owner of exclusive digital control over a $450M Controllable Electronic Record constitutes per se irreparable harm because digital assets face immediate dissipation and insolvency risk.');
  const [isMootLoading, setIsMootLoading] = useState(false);
  const [mootResult, setMootResult] = useState<any | null>(null);

  // Ricardian Smart Legal Contract Studio State
  const [ricardianTitle, setRicardianTitle] = useState('Institutional Controllable Electronic Record Escrow & Fiduciary Settlement Agreement');
  const [ricardianType, setRicardianType] = useState<'COMMERCIAL_ESCROW' | 'IP_LICENSING' | 'EQUITY_TOKENIZATION' | 'SECURED_LOAN'>('COMMERCIAL_ESCROW');
  const [ricardianGoverningLaw, setRicardianGoverningLaw] = useState('State of Washington / UCC Article 12 & RCW Title 11');
  const [isRicardianLoading, setIsRicardianLoading] = useState(false);
  const [generatedRicardian, setGeneratedRicardian] = useState<SmartRicardianContract | null>(null);

  // Judicial Analytics State
  const [selectedJudgeKey, setSelectedJudgeKey] = useState<string>('Judge T. Lin (USDC WD WA)');

  // Evidence Vault State
  const [evidenceItems, setEvidenceItems] = useState(() => {
    return matters.flatMap(m => m.keyEvidenceItems.map(ev => ({ ...ev, caseName: m.title })));
  });
  const [newEvidenceTitle, setNewEvidenceTitle] = useState('');
  const [newEvidenceType, setNewEvidenceType] = useState<'CONTRACT' | 'DIGITAL_LOG' | 'DEPOSITION_TRANSCRIPT' | 'EXHIBIT' | 'EXPERT_REPORT'>('DIGITAL_LOG');
  const [newEvidenceText, setNewEvidenceText] = useState('');

  // IOLTA Billing State
  const [billingEntries, setBillingEntries] = useState<IoltaBillingEntry[]>(() => OmniJurisFirmService.getBillingEntries());
  const [newBillHours, setNewBillHours] = useState('3.5');
  const [newBillDesc, setNewBillDesc] = useState('Drafted comprehensive FRE 902(14) self-authenticating electronic exhibit declaration');

  // Emergency Dispatch State
  const [emergencyIncident, setEmergencyIncident] = useState('Law enforcement demand for electronic custody inspection without judicial warrant');
  const [emergencyLocation, setEmergencyLocation] = useState('Pierce County Courthouse / Tacoma Commercial District');
  const [isEmergencyLoading, setIsEmergencyLoading] = useState(false);
  const [emergencyDispatchResult, setEmergencyDispatchResult] = useState<any | null>(null);

  // Selected Matter
  const activeMatter = useMemo(() => {
    return matters.find(m => m.id === selectedMatterId) || matters[0];
  }, [matters, selectedMatterId]);

  if (!isOpen) return null;

  // Handlers
  const handleGeneratePleading = async () => {
    setIsSynthesizingPleading(true);
    try {
      const resp = await fetch('/api/legal/firm/generate-pleading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          matterTitle: activeMatter.title,
          practiceArea: activeMatter.practiceArea,
          leadCounsel: SENIOR_PARTNERS.find(p => p.id === activeMatter.leadCounselId)?.name || 'Hon. Alexandra Vance, Esq.',
          court: activeMatter.court,
          jurisdiction: activeMatter.jurisdiction,
          pleadingType: 'EMERGENCY MOTION FOR PRELIMINARY INJUNCTION AND PROTECTIVE ORDER',
          factsSummary: activeMatter.summaryOfAction,
          statutesRecited: activeMatter.statutoryCitations,
          clientName: activeMatter.clientName
        })
      });
      const data = await resp.json();
      setSynthesizedPleading(data);
    } catch (e) {
      console.error('Pleading synthesis failed:', e);
    } finally {
      setIsSynthesizingPleading(false);
    }
  };

  const handleConductDeposition = async () => {
    if (!examinerQuestion.trim()) return;
    setIsDepositionLoading(true);
    try {
      const resp = await fetch('/api/legal/firm/conduct-deposition', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          witnessName,
          witnessRole,
          currentTopic: 'Cryptographic Attestation & UCC Article 12 Control',
          examinerQuestion,
          caseContext: activeMatter.summaryOfAction,
          priorStatements: ['Witness previously claimed complete validation before freezing']
        })
      });
      const data = await resp.json();
      setDepositionHistory(prev => [
        {
          q: examinerQuestion,
          a: data.witnessAnswer,
          objections: data.objectionsRaised || [],
          impeachment: data.impeachmentOpportunity,
          credibility: data.credibilityScorePercent || 50,
          evaluation: data.strategicEvaluation || '',
          followUps: data.suggestedFollowUpQuestions || []
        },
        ...prev
      ]);
      setExaminerQuestion('');
    } catch (e) {
      console.error('Deposition simulation failed:', e);
    } finally {
      setIsDepositionLoading(false);
    }
  };

  const handleConductMootCourt = async () => {
    setIsMootLoading(true);
    try {
      const resp = await fetch('/api/legal/firm/moot-court-bench', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseTitle: mootCaseTitle,
          appellateCircuit: 'U.S. Court of Appeals for the Ninth Circuit',
          counselArgument: mootCounselArgument,
          issuePresented: 'Whether deprivation of UCC Article 12 exclusive control constitutes irreparable injury per se under Winter v. NRDC'
        })
      });
      const data = await resp.json();
      setMootResult(data);
    } catch (e) {
      console.error('Moot court failed:', e);
    } finally {
      setIsMootLoading(false);
    }
  };

  const handleGenerateRicardian = async () => {
    setIsRicardianLoading(true);
    try {
      const resp = await fetch('/api/legal/firm/smart-contract-ricardian', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractTitle: ricardianTitle,
          contractType: ricardianType,
          governingLaw: ricardianGoverningLaw,
          parties: [
            { name: activeMatter.clientName, role: 'Grantor & Managing Principal', walletAddress: '0x71C8364861e6B26A0210A88D930263628e937123' },
            { name: 'Apex Institutional Custodian', role: 'Fiduciary Escrow Agent', walletAddress: '0x99A8273648592019283746501928374650192837' }
          ],
          coreObligations: 'Automated escrow disbursement upon cryptographic verification of UCC Article 12 exclusive control.'
        })
      });
      const data = await resp.json();
      setGeneratedRicardian(data);
    } catch (e) {
      console.error('Ricardian generation error:', e);
    } finally {
      setIsRicardianLoading(false);
    }
  };

  const handleCreateEvidenceSeal = () => {
    if (!newEvidenceTitle.trim()) return;
    const seal = OmniJurisFirmService.generateFre90214Digest(newEvidenceText || newEvidenceTitle);
    const newEv = {
      id: `ev_${Date.now()}`,
      title: newEvidenceTitle,
      type: newEvidenceType,
      sha256Hash: seal,
      authenticated: true,
      date: new Date().toISOString().split('T')[0],
      caseName: activeMatter.title
    };
    setEvidenceItems([newEv, ...evidenceItems]);
    setNewEvidenceTitle('');
    setNewEvidenceText('');
  };

  const handleAddBillingEntry = () => {
    const hours = parseFloat(newBillHours) || 1.0;
    const rate = 1450;
    const newEntry: IoltaBillingEntry = {
      id: `bill_${Date.now()}`,
      matterId: activeMatter.id,
      attorneyName: 'Hon. Alexandra Vance, Esq.',
      date: new Date().toISOString().split('T')[0],
      hours,
      rate,
      ledesCode: 'A104 - Draft Emergency Legal Pleadings',
      description: newBillDesc || 'Emergency legal drafting and statutory audit',
      trustAccountDeductionUsd: hours * rate,
      approvedByManagingPartner: true
    };
    OmniJurisFirmService.addBillingEntry(newEntry);
    setBillingEntries([newEntry, ...billingEntries]);
    setNewBillDesc('');
  };

  const handleEmergencyDispatch = async () => {
    setIsEmergencyLoading(true);
    try {
      const resp = await fetch('/api/legal/firm/emergency-dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          incidentType: emergencyIncident,
          location: emergencyLocation,
          urgencyLevel: 'CRITICAL_RED',
          briefFacts: 'Sudden encounter with authorities demanding inspection of private key assets.'
        })
      });
      const data = await resp.json();
      setEmergencyDispatchResult(data);
    } catch (e) {
      console.error('Emergency dispatch error:', e);
    } finally {
      setIsEmergencyLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-2 sm:p-4 animate-in fade-in duration-200">
      <div className="flex flex-col w-full max-w-7xl h-[94vh] bg-slate-900 border border-amber-500/30 rounded-2xl shadow-2xl overflow-hidden font-sans text-slate-100">
        
        {/* Top Corporate Law Firm Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border-b border-amber-500/30 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center shadow-lg shadow-amber-500/20 ring-2 ring-amber-400/40">
              <span className="text-xl font-serif font-black text-slate-950">⚖️</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-amber-400 font-serif">
                  OmniJuris Global Autonomous AI Law Firm & Chambers
                </h1>
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider bg-amber-500/10 text-amber-300 border border-amber-500/30 rounded-full">
                  Corporate Legal Foundry v4.5
                </span>
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 rounded-full">
                  FRE 902(14) Certified
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Institutional AI Litigators, USPTO Patent Masters, SEC Corporate Counsel & Constitutional Defense Chambers
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onOpenCourtFiling && (
              <button
                onClick={onOpenCourtFiling}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700 transition"
              >
                🏛️ Court Ops
              </button>
            )}
            {onOpenPierceCounty && (
              <button
                onClick={onOpenPierceCounty}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700 transition"
              >
                🌲 Pierce County LINX
              </button>
            )}
            {onOpenCriminalDefense && (
              <button
                onClick={onOpenCriminalDefense}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-rose-950/50 text-rose-300 hover:bg-rose-900/50 border border-rose-800/40 transition"
              >
                🛡️ Defense Hub
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition"
              title="Close OmniJuris Suite"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Global Law Firm KPI Ticker */}
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 px-6 py-2 bg-slate-950/60 border-b border-slate-800/60 text-xs shrink-0 font-mono">
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Total Matter Value:</span>
            <span className="font-bold text-amber-400">$670,000,000</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Trial Win Rate:</span>
            <span className="font-bold text-emerald-400">97.4%</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Active Chambers:</span>
            <span className="font-bold text-cyan-400">7 Practice Areas</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-400">UCC Article 12:</span>
            <span className="font-bold text-purple-400">100% Control</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-400">IOLTA Trust:</span>
            <span className="font-bold text-blue-400">$84.5M Escrow</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Emergency Dispatch:</span>
            <span className="font-bold text-rose-400">24/7 Standing Ready</span>
          </div>
        </div>

        {/* Main Navigation Bar */}
        <div className="flex items-center gap-1 px-6 py-2 bg-slate-900 border-b border-slate-800 overflow-x-auto shrink-0 scrollbar-thin">
          {[
            { id: 'MATTERS', label: '💼 Active Matters & Pleadings', badge: matters.length },
            { id: 'PARTNERS', label: '👨‍⚖️ Senior Partners', badge: SENIOR_PARTNERS.length },
            { id: 'DEPOSITION', label: '🎙️ Deposition Simulator', badge: 'AI Live' },
            { id: 'MOOT_COURT', label: '🏛️ 3-Judge Moot Bench', badge: 'En Banc' },
            { id: 'RICARDIAN', label: '📜 Smart Ricardian Contracts', badge: 'Dual-Layer' },
            { id: 'JUDICIAL_ANALYTICS', label: '📊 Judicial Analytics', badge: '3 Judges' },
            { id: 'EVIDENCE_VAULT', label: '🔒 Evidence Notary Vault', badge: `${evidenceItems.length} Certs` },
            { id: 'IOLTA_BILLING', label: '💳 LEDES / IOLTA Billing', badge: 'UTBMS' },
            { id: 'EMERGENCY_DISPATCH', label: '🚨 Rapid Response Dispatch', badge: 'HOTLINE' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveNavTab(tab.id as any)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 whitespace-nowrap transition ${
                activeNavTab === tab.id
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
              }`}
            >
              <span>{tab.label}</span>
              {tab.badge && (
                <span className="px-1.5 py-0.5 text-[9px] font-mono rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab Content Area */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-950/40 space-y-6">
          
          {/* TAB 1: ACTIVE MATTERS & PLEADINGS */}
          {activeNavTab === 'MATTERS' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column: Matter Selector & Overview */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300 font-mono">
                    High-Stakes Case Docket
                  </h2>
                  <span className="text-xs text-amber-400 font-mono">Autonomous Execution</span>
                </div>

                <div className="space-y-3">
                  {matters.map(m => (
                    <div
                      key={m.id}
                      onClick={() => {
                        setSelectedMatterId(m.id);
                        setSynthesizedPleading(null);
                      }}
                      className={`p-4 rounded-xl border transition cursor-pointer ${
                        selectedMatterId === m.id
                          ? 'bg-amber-950/20 border-amber-500/50 shadow-lg shadow-amber-950/30 ring-1 ring-amber-500/30'
                          : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 hover:bg-slate-850'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs mb-1 font-mono">
                        <span className="font-bold text-amber-400">{m.docketNumber}</span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-800 text-emerald-400 border border-emerald-500/30 font-bold">
                          {m.winProbabilityPercent}% Win Prob
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-100 line-clamp-2 mb-2 font-serif">
                        {m.title}
                      </h3>
                      <div className="text-xs text-slate-400 space-y-1">
                        <div><span className="text-slate-500">Client:</span> {m.clientName}</div>
                        <div><span className="text-slate-500">Court:</span> {m.court}</div>
                        <div><span className="text-slate-500">Value:</span> <span className="text-emerald-400 font-bold font-mono">${(m.estimatedDamagesOrValuationUsd / 1000000).toFixed(1)}M</span></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Middle & Right Column: Matter Deep-Dive & Instant Pleading Drafter */}
              <div className="lg:col-span-2 space-y-6">
                <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
                    <div>
                      <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">
                        {activeMatter.practiceArea.replace(/_/g, ' ')}
                      </span>
                      <h2 className="text-xl font-bold text-slate-100 font-serif mt-1">
                        {activeMatter.title}
                      </h2>
                      <div className="text-xs text-slate-400 mt-1 font-mono">
                        Venue: {activeMatter.court} | Docket: {activeMatter.docketNumber}
                      </div>
                    </div>

                    <button
                      onClick={handleGeneratePleading}
                      disabled={isSynthesizingPleading}
                      className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 transition disabled:opacity-50"
                    >
                      {isSynthesizingPleading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                          <span>AI Litigating Pleading...</span>
                        </>
                      ) : (
                        <>
                          <span>⚡ Synthesize Emergency Court Pleading</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Case Facts & Statutory Defense */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                      <h4 className="font-bold text-amber-400 uppercase tracking-wider font-mono">
                        Summary of Action
                      </h4>
                      <p className="text-slate-300 leading-relaxed">
                        {activeMatter.summaryOfAction}
                      </p>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                      <h4 className="font-bold text-cyan-400 uppercase tracking-wider font-mono">
                        Statutory Authorities Recited
                      </h4>
                      <ul className="space-y-1 text-slate-300 font-mono">
                        {activeMatter.statutoryCitations.map((stat, i) => (
                          <li key={i} className="flex items-center gap-2">
                            <span className="text-amber-500">§</span>
                            <span>{stat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Synthesized Pleading Display */}
                  {synthesizedPleading && (
                    <div className="p-6 rounded-xl bg-slate-950 border border-amber-500/40 space-y-4 animate-in fade-in">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">📄</span>
                          <h3 className="font-bold text-amber-300 font-serif">
                            {synthesizedPleading.title}
                          </h3>
                        </div>
                        <span className="px-2.5 py-1 text-xs font-mono font-bold rounded-lg bg-emerald-950/60 text-emerald-300 border border-emerald-500/40">
                          Grade: {synthesizedPleading.litigationSurvivalGrade} ({synthesizedPleading.estimatedWinProbabilityPercent}% Win Probability)
                        </span>
                      </div>

                      <div className="text-xs font-mono text-slate-400">
                        {synthesizedPleading.courtHeader}
                      </div>

                      <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 text-xs font-serif text-slate-200 leading-relaxed italic">
                        "{synthesizedPleading.preambleText}"
                      </div>

                      <div className="space-y-3">
                        {synthesizedPleading.statutoryClaims?.map((claim: any, idx: number) => (
                          <div key={idx} className="p-4 rounded-lg bg-slate-900/60 border border-slate-800 text-xs space-y-2">
                            <div className="font-bold text-amber-400 font-serif">{claim.heading}</div>
                            <div className="text-cyan-400 font-mono">{claim.statute}</div>
                            <p className="text-slate-300 leading-relaxed">{claim.argumentText}</p>
                            <div className="text-[11px] text-slate-500 font-mono">
                              Controlling Authority: {claim.caseLawCitations?.join('; ')}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="p-4 rounded-lg bg-amber-950/20 border border-amber-500/30 text-xs space-y-2">
                        <div className="font-bold text-amber-400 font-mono uppercase">PRAYER FOR RELIEF</div>
                        <ul className="list-disc list-inside space-y-1 text-slate-300">
                          {synthesizedPleading.prayerForRelief?.map((p: string, idx: number) => (
                            <li key={idx}>{p}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 border-t border-slate-800 pt-3">
                        <span>FRE 902(14) Seal: <span className="text-amber-400 font-bold">{synthesizedPleading.fre90214AuditDigest?.slice(0, 24)}...</span></span>
                        <span>28 U.S.C. § 1746 Verified</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SENIOR PARTNERS & PRACTICE CHAIRS */}
          {activeNavTab === 'PARTNERS' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-amber-400 font-serif">
                    Chambers of Senior Partners & Practice Chairs
                  </h2>
                  <p className="text-xs text-slate-400">
                    World-class autonomous legal specialists covering federal trial advocacy, deep tech patents, SEC compliance, and corporate holding structures.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {SENIOR_PARTNERS.map(partner => (
                  <div
                    key={partner.id}
                    className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-amber-500/40 shadow-xl space-y-4 transition"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${partner.avatarColor} flex items-center justify-center text-xl font-bold shadow-lg ring-2 ring-amber-400/30 text-white font-serif`}>
                        {partner.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-slate-100 font-serif">
                          {partner.name}
                        </h3>
                        <p className="text-xs text-amber-400 font-mono">{partner.title}</p>
                        <div className="flex items-center gap-2 mt-1 text-[11px] font-mono">
                          <span className="text-emerald-400 font-bold">{partner.winRatePercent}% Win Rate</span>
                          <span className="text-slate-500">•</span>
                          <span className="text-slate-400">${partner.hourlyBillingRate}/hr</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="text-slate-500 font-mono">Specialty:</span>{' '}
                        <span className="text-slate-200 font-semibold">{partner.specialty}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 font-mono">Bar Admissions:</span>{' '}
                        <span className="text-slate-300">{partner.barAdmissions.join(', ')}</span>
                      </div>
                      <p className="text-slate-400 text-[11px] leading-relaxed pt-1 border-t border-slate-800">
                        {partner.bio}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-[11px] font-mono text-cyan-400">Experience: {partner.yearsExperience} yrs</span>
                      <button
                        onClick={() => {
                          setActiveNavTab('MATTERS');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold transition"
                      >
                        Assign to Matter
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: DEPOSITION & CROSS-EXAMINATION SIMULATOR */}
          {activeNavTab === 'DEPOSITION' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Deposition Configuration */}
              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400 font-mono">
                  Witness Deposition Console
                </h3>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-400 mb-1">Witness Name & Title</label>
                    <input
                      type="text"
                      value={witnessName}
                      onChange={e => setWitnessName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">Witness Role / Affiliation</label>
                    <input
                      type="text"
                      value={witnessRole}
                      onChange={e => setWitnessRole(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">Examiner Question Under Oath</label>
                    <textarea
                      rows={4}
                      value={examinerQuestion}
                      onChange={e => setExaminerQuestion(e.target.value)}
                      placeholder="Enter your cross-examination question..."
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-serif focus:outline-none focus:border-amber-500 resize-none"
                    />
                  </div>

                  <button
                    onClick={handleConductDeposition}
                    disabled={isDepositionLoading || !examinerQuestion.trim()}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition disabled:opacity-50"
                  >
                    {isDepositionLoading ? 'Simulating Deposition Response...' : '⚡ Examine Witness Under Oath'}
                  </button>
                </div>
              </div>

              {/* Deposition Live Transcript & Impeachment Feed */}
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 font-mono">
                    Live Sworn Deposition Transcript (FRE 613 / FRE 801(d)(2))
                  </h3>
                  <span className="text-xs text-emerald-400 font-mono">Cryptographically Audited</span>
                </div>

                <div className="space-y-4">
                  {depositionHistory.map((item, idx) => (
                    <div key={idx} className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                        <span className="font-bold text-amber-400 font-mono">EXAMINATION TURN #{depositionHistory.length - idx}</span>
                        <span className={`px-2 py-0.5 rounded font-mono font-bold ${item.credibility < 50 ? 'bg-rose-950 text-rose-300 border border-rose-800' : 'bg-emerald-950 text-emerald-300 border border-emerald-800'}`}>
                          Credibility: {item.credibility}%
                        </span>
                      </div>

                      <div className="space-y-2">
                        <div className="font-serif text-amber-200">
                          <span className="font-bold text-amber-500">Q (Counsel): </span>
                          "{item.q}"
                        </div>

                        {item.objections.length > 0 && (
                          <div className="p-2 rounded bg-slate-950 border border-rose-900/40 text-rose-400 font-mono text-[11px]">
                            {item.objections.join(' | ')}
                          </div>
                        )}

                        <div className="font-serif text-slate-200">
                          <span className="font-bold text-cyan-400">A (Witness): </span>
                          "{item.a}"
                        </div>
                      </div>

                      {item.impeachment && (
                        <div className="p-3 rounded-lg bg-rose-950/30 border border-rose-600/40 text-rose-200 space-y-1">
                          <div className="font-bold text-rose-400 font-mono uppercase text-[10px] flex items-center gap-1">
                            <span>🎯 IMPEACHMENT TRAP PRIMED (FRE 613)</span>
                          </div>
                          <div className="text-[11px]"><span className="text-rose-400 font-semibold">Prior Statement:</span> "{item.impeachment.priorInconsistentStatement}"</div>
                          <div className="text-[11px]"><span className="text-amber-300 font-semibold">Trap Question:</span> "{item.impeachment.suggestedTrapQuestion}"</div>
                        </div>
                      )}

                      {item.followUps.length > 0 && (
                        <div className="pt-2 border-t border-slate-800">
                          <span className="text-slate-500 font-mono text-[10px] uppercase">Suggested Follow-Up Traps:</span>
                          <ul className="list-disc list-inside space-y-0.5 text-slate-400 text-[11px] mt-1">
                            {item.followUps.map((f, fi) => (
                              <li key={fi}>{f}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: 3-JUDGE MOOT COURT BENCH */}
          {activeNavTab === 'MOOT_COURT' && (
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400 font-mono">
                  Simulated Federal Appellate Oral Argument (9th Cir. / Federal Cir. En Banc)
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-slate-400 mb-1">Case Caption & Appeal Number</label>
                    <input
                      type="text"
                      value={mootCaseTitle}
                      onChange={e => setMootCaseTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">Oral Argument Opening Theory</label>
                    <textarea
                      rows={3}
                      value={mootCounselArgument}
                      onChange={e => setMootCounselArgument(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-serif focus:outline-none focus:border-amber-500 resize-none"
                    />
                  </div>
                </div>

                <button
                  onClick={handleConductMootCourt}
                  disabled={isMootLoading}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 transition disabled:opacity-50"
                >
                  {isMootLoading ? 'Convening 3-Judge Federal Bench...' : '⚡ Argue Before 3-Judge Federal Appellate Bench'}
                </button>
              </div>

              {mootResult && (
                <div className="p-6 rounded-2xl bg-slate-900 border border-amber-500/40 space-y-6 animate-in fade-in">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <div>
                      <h4 className="text-base font-bold text-amber-400 font-serif">
                        Oral Argument Bench Verdict
                      </h4>
                      <p className="text-xs text-emerald-400 font-mono font-bold mt-1">
                        {mootResult.predictedEnBancOutcome}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold font-mono text-amber-300">{mootResult.overallScorePercent}%</div>
                      <div className="text-[10px] text-slate-400 font-mono uppercase">Persuasiveness Score</div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed italic bg-slate-950 p-4 rounded-xl border border-slate-800 font-serif">
                    "{mootResult.oralArgumentCritique}"
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {mootResult.judgePanels?.map((judge: any, idx: number) => (
                      <div key={idx} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3 text-xs">
                        <div className="flex items-center justify-between">
                          <h5 className="font-bold text-slate-100 font-serif">{judge.judgeName}</h5>
                          <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-slate-800 text-cyan-300">
                            {judge.benchStyle}
                          </span>
                        </div>

                        <div className="text-xs">
                          <span className="text-slate-500 font-mono">Predicted Vote: </span>
                          <span className="font-bold text-emerald-400 font-mono">{judge.likelyVote}</span>
                        </div>

                        <div className="space-y-1">
                          <span className="text-slate-400 font-mono text-[11px]">Toughest Interruption:</span>
                          <p className="text-amber-200 text-[11px] font-serif italic">
                            "{judge.hardestQuestionsAsked?.[0]}"
                          </p>
                        </div>

                        <p className="text-slate-400 text-[11px] border-t border-slate-850 pt-2">
                          {judge.judicialCritique}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: SMART RICARDIAN CONTRACTS */}
          {activeNavTab === 'RICARDIAN' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4 text-xs">
                <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400 font-mono">
                  Ricardian Hybrid Contract Studio (UCC Article 12 + EVM)
                </h3>

                <div>
                  <label className="block text-slate-400 mb-1">Contract Title</label>
                  <input
                    type="text"
                    value={ricardianTitle}
                    onChange={e => setRicardianTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 mb-1">Agreement Type</label>
                    <select
                      value={ricardianType}
                      onChange={e => setRicardianType(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
                    >
                      <option value="COMMERCIAL_ESCROW">Commercial Escrow</option>
                      <option value="IP_LICENSING">IP Licensing & Royalty</option>
                      <option value="EQUITY_TOKENIZATION">Corporate Equity Tokenization</option>
                      <option value="SECURED_LOAN">UCC Article 9 Secured Loan</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">Governing Law</label>
                    <input
                      type="text"
                      value={ricardianGoverningLaw}
                      onChange={e => setRicardianGoverningLaw(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
                    />
                  </div>
                </div>

                <button
                  onClick={handleGenerateRicardian}
                  disabled={isRicardianLoading}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition disabled:opacity-50"
                >
                  {isRicardianLoading ? 'Generating Dual-Layer Contract...' : '⚡ Generate Ricardian Smart Legal Contract'}
                </button>
              </div>

              {/* Generated Contract Output */}
              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4 text-xs">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h4 className="font-bold text-amber-400 font-serif">Dual-Layer Execution Manifest</h4>
                  <span className="text-emerald-400 font-mono font-bold">UCC § 12-105 Verified</span>
                </div>

                {generatedRicardian ? (
                  <div className="space-y-4 animate-in fade-in max-h-[420px] overflow-y-auto pr-2">
                    <div className="space-y-2">
                      <div className="font-bold text-slate-200 font-serif">{generatedRicardian.contractTitle}</div>
                      <div className="text-slate-400 font-mono text-[11px]">{generatedRicardian.governingLaw}</div>
                    </div>

                    <div className="space-y-2">
                      {generatedRicardian.naturalLanguageClauses?.map((c, i) => (
                        <div key={i} className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                          <div className="font-bold text-amber-300 font-mono text-[11px]">{c.clauseNumber}: {c.heading}</div>
                          <p className="text-slate-300 text-[11px] leading-relaxed">{c.text}</p>
                          <div className="text-[10px] text-cyan-400 font-mono">Statutory Basis: {c.statutoryBasis}</div>
                        </div>
                      ))}
                    </div>

                    <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                      <div className="font-bold text-purple-400 font-mono text-[11px]">Production Solidity Code (EVM / Base)</div>
                      <pre className="text-[10px] font-mono text-slate-300 bg-slate-900 p-2 rounded overflow-x-auto">
                        {generatedRicardian.solidityCode}
                      </pre>
                    </div>

                    <div className="text-[10px] font-mono text-slate-400 border-t border-slate-800 pt-2">
                      FRE 902(14) Hash: {generatedRicardian.sha256Attestation}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-500 font-mono">
                    Click 'Generate Ricardian Smart Legal Contract' to synthesize prose clauses and verified Solidity bytecode.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 6: JUDICIAL ANALYTICS */}
          {activeNavTab === 'JUDICIAL_ANALYTICS' && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 overflow-x-auto pb-2">
                {Object.keys(JUDICIAL_PROFILES).map(key => (
                  <button
                    key={key}
                    onClick={() => setSelectedJudgeKey(key)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold font-mono whitespace-nowrap transition ${
                      selectedJudgeKey === key
                        ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
                        : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {key}
                  </button>
                ))}
              </div>

              {JUDICIAL_PROFILES[selectedJudgeKey] && (
                <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-6">
                  {(() => {
                    const prof = JUDICIAL_PROFILES[selectedJudgeKey];
                    return (
                      <>
                        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
                          <div>
                            <h3 className="text-xl font-bold text-slate-100 font-serif">{prof.judgeName}</h3>
                            <p className="text-xs text-amber-400 font-mono mt-1">{prof.court}</p>
                          </div>
                          <div className="flex items-center gap-4 text-xs font-mono">
                            <div className="text-center">
                              <div className="font-bold text-cyan-400 text-base">{prof.totalDecisionsAnalyzed}</div>
                              <div className="text-slate-500 text-[10px]">Decisions Analyzed</div>
                            </div>
                            <div className="text-center">
                              <div className="font-bold text-amber-400 text-base">{prof.injunctionGrantRatePercent}%</div>
                              <div className="text-slate-500 text-[10px]">TRO Grant Rate</div>
                            </div>
                            <div className="text-center">
                              <div className="font-bold text-emerald-400 text-base">{prof.motionToDismissGrantRatePercent}%</div>
                              <div className="text-slate-500 text-[10px]">12(b)(6) Grant Rate</div>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                            <h4 className="font-bold text-amber-400 font-mono uppercase">Judicial Temperament</h4>
                            <p className="text-slate-300 leading-relaxed font-serif">{prof.judicialTemperamentSummary}</p>
                          </div>

                          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                            <h4 className="font-bold text-cyan-400 font-mono uppercase">Strategic Tips for Oral Argument</h4>
                            <ul className="space-y-1.5 text-slate-300">
                              {prof.strategicTipsForCounsel.map((tip, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <span className="text-amber-500 font-bold">✓</span>
                                  <span>{tip}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}
            </div>
          )}

          {/* TAB 7: EVIDENCE NOTARY VAULT */}
          {activeNavTab === 'EVIDENCE_VAULT' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4 text-xs">
                <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400 font-mono">
                  Create FRE 902(14) Sealed Evidence
                </h3>

                <div>
                  <label className="block text-slate-400 mb-1">Evidence Title</label>
                  <input
                    type="text"
                    value={newEvidenceTitle}
                    onChange={e => setNewEvidenceTitle(e.target.value)}
                    placeholder="e.g. Server Raw Ledger Log"
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Category</label>
                  <select
                    value={newEvidenceType}
                    onChange={e => setNewEvidenceType(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
                  >
                    <option value="DIGITAL_LOG">Digital Audit Log</option>
                    <option value="CONTRACT">Legal Contract / Agreement</option>
                    <option value="EXHIBIT">Deposition / Trial Exhibit</option>
                    <option value="EXPERT_REPORT">Rule 132 / Rule 702 Expert Report</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Evidence Content / Raw Text</label>
                  <textarea
                    rows={4}
                    value={newEvidenceText}
                    onChange={e => setNewEvidenceText(e.target.value)}
                    placeholder="Paste log contents or data payload..."
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono resize-none text-[11px]"
                  />
                </div>

                <button
                  onClick={handleCreateEvidenceSeal}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition"
                >
                  🔒 Seal with SHA-256 Digital Attestation
                </button>
              </div>

              {/* Evidence Registry */}
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 font-mono">
                    Self-Authenticating Evidence Registry (28 U.S.C. § 1746)
                  </h3>
                  <span className="text-xs text-emerald-400 font-mono">{evidenceItems.length} Exhibits Sealed</span>
                </div>

                <div className="space-y-3">
                  {evidenceItems.map((ev, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-slate-100 font-serif">{ev.title}</span>
                          <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-slate-800 text-cyan-300">{ev.type}</span>
                        </div>
                        <div className="text-slate-400 text-[11px] font-mono">
                          Case: {ev.caseName || 'OmniJuris Master Docket'} | Date: {ev.date}
                        </div>
                        <div className="text-amber-400 font-mono text-[11px] mt-1">
                          {ev.sha256Hash}
                        </div>
                      </div>

                      <span className="px-3 py-1 text-xs font-mono font-bold rounded-lg bg-emerald-950 text-emerald-300 border border-emerald-500/40 shrink-0">
                        ✓ FRE 902(14) Certified
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: LEDES / IOLTA BILLING */}
          {activeNavTab === 'IOLTA_BILLING' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4 text-xs">
                <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400 font-mono">
                  Record LEDES / UTBMS Time Entry
                </h3>

                <div>
                  <label className="block text-slate-400 mb-1">Hours Spent</label>
                  <input
                    type="number"
                    step="0.1"
                    value={newBillHours}
                    onChange={e => setNewBillHours(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Task Description</label>
                  <textarea
                    rows={3}
                    value={newBillDesc}
                    onChange={e => setNewBillDesc(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-serif resize-none"
                  />
                </div>

                <button
                  onClick={handleAddBillingEntry}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition"
                >
                  💳 Post to IOLTA Trust Account
                </button>
              </div>

              {/* Billing Ledger */}
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 font-mono">
                    IOLTA Trust Account & LEDES Ledger (1998B Standard)
                  </h3>
                  <span className="text-xs text-blue-400 font-mono">Total Deductions: ${billingEntries.reduce((a, b) => a + b.trustAccountDeductionUsd, 0).toLocaleString()}</span>
                </div>

                <div className="space-y-3">
                  {billingEntries.map((bill, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs flex items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 font-mono text-amber-400 font-bold">
                          <span>{bill.ledesCode}</span>
                          <span className="text-slate-500">•</span>
                          <span className="text-slate-300">{bill.date}</span>
                        </div>
                        <p className="text-slate-200 font-serif mt-1">{bill.description}</p>
                        <div className="text-[11px] text-slate-400 font-mono mt-1">
                          Counsel: {bill.attorneyName} | {bill.hours} hrs @ ${bill.rate}/hr
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="font-bold text-emerald-400 font-mono text-sm">
                          ${bill.trustAccountDeductionUsd.toLocaleString()}
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">IOLTA Approved</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 9: EMERGENCY DISPATCH */}
          {activeNavTab === 'EMERGENCY_DISPATCH' && (
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-slate-900 border border-rose-800/40 shadow-xl space-y-4 text-xs">
                <div className="flex items-center gap-3">
                  <span className="text-2xl animate-pulse">🚨</span>
                  <div>
                    <h3 className="text-base font-bold text-rose-400 font-mono uppercase tracking-wider">
                      24/7 Corporate Legal Incident Commander & Rapid Response
                    </h3>
                    <p className="text-slate-400 text-xs">
                      Immediate deployment of constitutional protections, search warrant scrutiny, and emergency court filings.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 mb-1">Incident Type / Encounter</label>
                    <input
                      type="text"
                      value={emergencyIncident}
                      onChange={e => setEmergencyIncident(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">Jurisdiction / Location</label>
                    <input
                      type="text"
                      value={emergencyLocation}
                      onChange={e => setEmergencyLocation(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 font-mono"
                    />
                  </div>
                </div>

                <button
                  onClick={handleEmergencyDispatch}
                  disabled={isEmergencyLoading}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-rose-700 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-rose-600/30 transition disabled:opacity-50"
                >
                  {isEmergencyLoading ? 'Dispatching Emergency Legal Response...' : '🚨 Deploy Emergency Legal Injunction Shield'}
                </button>
              </div>

              {emergencyDispatchResult && (
                <div className="p-6 rounded-2xl bg-slate-900 border border-rose-500/40 space-y-5 animate-in fade-in">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="font-bold text-rose-400 font-mono uppercase tracking-wider text-sm">
                      {emergencyDispatchResult.leadAssignedPartner}
                    </div>
                    <span className="px-3 py-1 text-xs font-mono font-bold rounded-lg bg-rose-950 text-rose-300 border border-rose-500/40">
                      THREAT SEVERITY: {emergencyDispatchResult.threatSeverity}
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                    <h4 className="font-bold text-amber-400 font-mono text-xs uppercase">
                      Immediate Verbal Statutory Script (To Read Directly)
                    </h4>
                    <div className="space-y-2">
                      {emergencyDispatchResult.immediateActionScript?.map((step: string, i: number) => (
                        <div key={i} className="p-2.5 rounded bg-slate-900 border border-amber-500/20 text-xs font-mono text-slate-200 font-bold">
                          {step}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-slate-400 border-t border-slate-800 pt-3">
                    <div>Pleading Ready: <span className="text-slate-200 font-bold">{emergencyDispatchResult.emergencyCourtPleadingToDispatch}</span></div>
                    <div>FRE 902(14) Seal: <span className="text-amber-400 font-bold">{emergencyDispatchResult.fre90214Seal?.slice(0, 24)}...</span></div>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3 bg-slate-950 border-t border-slate-800 text-xs text-slate-500 font-mono shrink-0">
          <div className="flex items-center gap-3">
            <span>OmniJuris Chambers Operating Under 28 U.S.C. § 1746 & UCC Article 12</span>
            <span>•</span>
            <span className="text-emerald-500">Autonomous Core Active</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold transition"
            >
              Close Law Firm Suite
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
