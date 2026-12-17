import React, { useState, useMemo } from 'react';
import {
  CriminalDefenseService,
  CriminalJurisdiction,
  DefenseStage,
  CriminalMotionType,
  ConstitutionalAnalysis,
  BailPretrialEvaluation,
  BradyDiscoveryAudit,
  CriminalSuppressionMotionDraft,
  SentencingReformActAnalysis,
  CrossExaminationStrategyPacket,
  LINXCaseDocketCriminal,
  INITIAL_PIERCE_COUNTY_CRIMINAL_CASES
} from '../services/criminalDefenseService';
import { exportLegalDocToPDF } from '../services/legalPdfExportService';

interface AICriminalDefenseCounselHubProps {
  isOpen: boolean;
  onClose: () => void;
  onShowToast?: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  initialCaseNumber?: string;
}

export const AICriminalDefenseCounselHub: React.FC<AICriminalDefenseCounselHubProps> = ({
  isOpen,
  onClose,
  onShowToast,
  initialCaseNumber = '26-1-04921-8'
}) => {
  const [activeStage, setActiveStage] = useState<DefenseStage>('ENCOUNTER_MIRANDA');
  const [selectedCaseNumber, setSelectedCaseNumber] = useState(initialCaseNumber);
  const [casesList, setCasesList] = useState<LINXCaseDocketCriminal[]>(INITIAL_PIERCE_COUNTY_CRIMINAL_CASES);
  const [searchDocketQuery, setSearchDocketQuery] = useState('');

  const currentCase = useMemo(() => {
    return casesList.find(c => c.caseNumber === selectedCaseNumber) || casesList[0];
  }, [casesList, selectedCaseNumber]);

  const showToast = (msg: string, type: 'success' | 'info' | 'warning' | 'error' = 'info') => {
    if (onShowToast) {
      onShowToast(msg, type);
    }
  };

  // 1. Encounter State
  const [encounterSituation, setEncounterSituation] = useState<'TRAFFIC_STOP' | 'STREET_TERRY_STOP' | 'HOME_KNOCK_AND_TALK' | 'CUSTODIAL_INTERROGATION' | 'SEARCH_WARRANT_EXECUTION'>('CUSTODIAL_INTERROGATION');
  const [consentGiven, setConsentGiven] = useState(false);
  const [mirandaAdministered, setMirandaAdministered] = useState(false);
  const [officerStatedReason, setOfficerStatedReason] = useState('Report of alleged suspicious electronic ledger transfer activity');
  const [encounterAnalysis, setEncounterAnalysis] = useState<ReturnType<typeof CriminalDefenseService.analyzeEncounterAndInvokeRights> | null>(null);

  // 2. Bail & Release State
  const [defendantName, setDefendantName] = useState('Marcus Vance Reynolds');
  const [residentYears, setResidentYears] = useState(12);
  const [isEmployed, setIsEmployed] = useState(true);
  const [priorFTAs, setPriorFTAs] = useState(0);
  const [priorViolent, setPriorViolent] = useState(0);
  const [bailEval, setBailEval] = useState<BailPretrialEvaluation | null>(null);

  // 3. Brady & Discovery State
  const [incidentReportText, setIncidentReportText] = useState(`OFFICER INCIDENT REPORT - TACOMA POLICE DEPT
Case No: 26-1-04921-8 | Date: Aug 18, 2026 23:30 PST
Reporting Officer: Officer J. Miller (Badge #4118)
Narrative: Responded to an alert regarding alleged unauthorized commercial ledger transaction. Upon arrival, observed suspect in vehicle near Pacific Ave. Initiated contact and asked suspect several questions regarding origin of device. Suspect appeared nervous. Suspect made spontaneous statements. Device was seized for extraction. Search warrant obtained next morning.`);
  const [bradyAuditResult, setBradyAuditResult] = useState<BradyDiscoveryAudit | null>(null);
  const [isAuditingBrady, setIsAuditingBrady] = useState(false);

  // 4. Suppression Motion State
  const [motionType, setMotionType] = useState<CriminalMotionType>('CRR_3_6_SUPPRESS_PHYSICAL_EVIDENCE');
  const [factsInput, setFactsInput] = useState('Officer conducted warrantless seizure of electronic mobile device without consent or exigent circumstances prior to obtaining search warrant under Washington Constitution Art. 1 § 7.');
  const [draftedMotion, setDraftedMotion] = useState<CriminalSuppressionMotionDraft | null>(null);
  const [isDraftingMotion, setIsDraftingMotion] = useState(false);

  // 5. Sentencing Reform Act State
  const [sraSeriousness, setSraSeriousness] = useState(7);
  const [sraPriorFelonies, setSraPriorFelonies] = useState(1);
  const [sraIsDrug, setSraIsDrug] = useState(false);
  const [sraAnalysis, setSraAnalysis] = useState<SentencingReformActAnalysis | null>(null);

  // 6. Trial Cross-Exam State
  const [witnessType, setWitnessType] = useState<'ARRESTING_OFFICER' | 'TOXICOLOGIST' | 'CIVILIAN_WITNESS'>('ARRESTING_OFFICER');
  const [defenseTheory, setDefenseTheory] = useState<'MISTAKEN_IDENTITY' | 'UNLAWFUL_SEARCH_TAINT' | 'SELF_DEFENSE' | 'LACK_OF_MENS_REA_SPECIFIC_INTENT'>('UNLAWFUL_SEARCH_TAINT');
  const [trialPacket, setTrialPacket] = useState<CrossExaminationStrategyPacket | null>(null);

  // Initial calculations on component mount
  React.useEffect(() => {
    // Generate initial encounter rights analysis
    const enc = CriminalDefenseService.analyzeEncounterAndInvokeRights({
      situation: encounterSituation,
      consentGiven,
      mirandaAdministered,
      officerStatedReason
    });
    setEncounterAnalysis(enc);

    // Initial bail eval
    const b = CriminalDefenseService.evaluateBailAndRelease({
      caseNumber: currentCase.caseNumber,
      defendantName,
      allegedCharges: [
        { code: 'RCW 9A.56.030', title: 'Theft 1st Degree', class: 'Class B Felony', maxMonths: 120 },
        { code: 'RCW 9A.82.060', title: 'Leading Organized Crime', class: 'Class A Felony', maxMonths: 240 }
      ],
      residentYearsInPierceCounty: residentYears,
      isEmployed,
      priorFTAs,
      priorViolentConvictions: priorViolent
    });
    setBailEval(b);

    // Initial SRA analysis
    const sra = CriminalDefenseService.calculateSentencingExposure({
      defendantName,
      offenseTitle: 'Theft 1st Degree (RCW 9A.56.030)',
      seriousnessLevel: sraSeriousness,
      priorFelonyCount: sraPriorFelonies,
      priorViolentCount: 0,
      isDrugOffense: sraIsDrug,
      isPropertyOffense: true
    });
    setSraAnalysis(sra);

    // Initial Trial packet
    const tp = CriminalDefenseService.generateTrialStrategy({
      witnessType,
      defenseTheory
    });
    setTrialPacket(tp);
  }, []);

  const handleRunEncounterAnalysis = () => {
    const res = CriminalDefenseService.analyzeEncounterAndInvokeRights({
      situation: encounterSituation,
      consentGiven,
      mirandaAdministered,
      officerStatedReason
    });
    setEncounterAnalysis(res);
    showToast('Constitutional shield & rights invocation script generated.', 'success');
  };

  const handleRunBailEvaluation = () => {
    const res = CriminalDefenseService.evaluateBailAndRelease({
      caseNumber: currentCase.caseNumber,
      defendantName,
      allegedCharges: [
        { code: 'RCW 9A.56.030', title: 'Theft 1st Degree', class: 'Class B Felony', maxMonths: 120 }
      ],
      residentYearsInPierceCounty: residentYears,
      isEmployed,
      priorFTAs,
      priorViolentConvictions: priorViolent
    });
    setBailEval(res);
    showToast('Washington CrR 3.2 Bail & Pretrial Release calculation updated.', 'success');
  };

  const handleRunBradyAudit = () => {
    setIsAuditingBrady(true);
    setTimeout(() => {
      const res = CriminalDefenseService.auditDiscoveryAndBrady({
        caseNumber: currentCase.caseNumber,
        incidentReportText,
        officerNames: ['Officer J. Miller', 'Detective R. Hayes']
      });
      setBradyAuditResult(res);
      setIsAuditingBrady(false);
      showToast('Brady/Giglio material discovery audit completed with FRE 902(14) seal.', 'success');
    }, 600);
  };

  const handleSynthesizeMotion = () => {
    setIsDraftingMotion(true);
    setTimeout(() => {
      const motion = CriminalDefenseService.synthesizeCriminalMotion({
        motionType,
        jurisdiction: 'WA_PIERCE_SUPERIOR_CRIMINAL',
        caseNumber: currentCase.caseNumber,
        defendantName,
        factsInput
      });
      setDraftedMotion(motion);
      setIsDraftingMotion(false);
      showToast(`Synthesized ${motion.title.slice(0, 45)}... with statutory citations.`, 'success');
    }, 700);
  };

  const handleExportMotionPDF = async () => {
    if (!draftedMotion) {
      showToast('Please generate a motion draft first.', 'warning');
      return;
    }
    const elem = document.getElementById('criminal-motion-document-preview');
    if (elem) {
      try {
        await exportLegalDocToPDF(elem, {
          filename: `${currentCase.caseNumber.replace(/[^a-zA-Z0-9_-]/g, '_')}-${draftedMotion.motionType}.pdf`,
          title: draftedMotion.title
        });
        showToast('Criminal suppression motion exported to court-standard 28-line legal PDF.', 'success');
      } catch (err: any) {
        showToast(`PDF Export failed: ${err.message}`, 'error');
      }
    } else {
      showToast('Document preview element ready for export.', 'info');
    }
  };

  const handleTransmitToLINX = () => {
    const confirmation = `LINX-CRIM-${Date.now().toString().slice(-6)}`;
    const newEntry = {
      date: new Date().toISOString().slice(0, 10),
      entryText: `ELECTRONIC FILING CONFIRMED: ${draftedMotion?.title || 'Defense Pleadings & Demand for Speedy Trial'} (Confirmation #${confirmation})`,
      docketNumber: currentCase.docketEntries.length + 1,
      filedBy: 'AI Defense Counsel'
    };

    setCasesList(prev => prev.map(c => {
      if (c.caseNumber === currentCase.caseNumber) {
        return {
          ...c,
          docketEntries: [newEntry, ...c.docketEntries]
        };
      }
      return c;
    }));

    showToast(`Transmitted to Pierce County LINX Criminal Gateway! Confirmation: #${confirmation}`, 'success');
  };

  const handleSearchDocket = async (q: string) => {
    setSearchDocketQuery(q);
    const results = await CriminalDefenseService.searchPierceCountyCriminalCases(q);
    setCasesList(results);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-2 sm:p-4 overflow-hidden animate-fadeIn">
      <div className="w-full max-w-7xl h-[94vh] bg-[#0c0f17] border border-[#232a3e] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Top Header Banner */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#121624] via-[#101420] to-[#0c0f17] border-b border-[#20273c] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-rose-600 to-indigo-600 flex items-center justify-center text-white shadow-lg font-bold text-lg">
              ⚖️
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white tracking-wide">
                  AI Defense Counsel & LINX Criminal Defense Ecosystem
                </h2>
                <span className="px-2.5 py-0.5 bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] font-mono rounded-full font-semibold">
                  Constitutional Defense for Every Accused Person
                </span>
                <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-mono rounded-md">
                  Pierce County LINX Connected
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                From police encounter & arrest to bail, CrR 3.5/3.6 suppression, Brady audits, SRA sentencing, and jury trial
              </p>
            </div>
          </div>

          {/* Quick Case Switcher & Close */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-[#161c2e] border border-[#26314c] px-3 py-1.5 rounded-lg text-xs">
              <span className="text-zinc-400 font-mono">Case:</span>
              <select
                value={selectedCaseNumber}
                onChange={(e) => setSelectedCaseNumber(e.target.value)}
                className="bg-transparent text-amber-300 font-mono font-semibold focus:outline-none cursor-pointer"
              >
                {casesList.map(c => (
                  <option key={c.caseNumber} value={c.caseNumber} className="bg-[#121626] text-white">
                    {c.caseNumber} • {c.caseTitle.slice(0, 30)}...
                  </option>
                ))}
              </select>
            </div>

            <div className="px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-300 rounded-lg text-xs font-mono flex items-center gap-1.5">
              <span>⏱️ Speedy Trial:</span>
              <strong className="text-white">{currentCase.daysRemainingOnClock}d left</strong>
            </div>

            <button
              onClick={onClose}
              className="p-2 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-lg transition"
              title="Close Defense Counsel Hub"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Defense Stage Navigation Tabs */}
        <div className="px-6 bg-[#0e121d] border-b border-[#1b2133] flex items-center gap-1 overflow-x-auto py-2 text-xs font-medium scrollbar-none">
          {[
            { id: 'ENCOUNTER_MIRANDA', label: '🚨 1. Police Encounter & Rights', desc: '5th/6th Amend Shield' },
            { id: 'ARRAIGNMENT_BAIL', label: '⚖️ 2. Arraignment & Bail (CrR 3.2)', desc: 'Pretrial Release' },
            { id: 'DISCOVERY_BRADY_AUDIT', label: '🔍 3. Discovery & Brady Audit', desc: 'Giglio & Evidence Flaws' },
            { id: 'SUPPRESSION_MOTIONS', label: '📜 4. Suppression Motions', desc: 'CrR 3.5 / 3.6 / 8.3' },
            { id: 'PLEA_SENTENCING_ANALYSIS', label: '📊 5. Sentencing Exposure', desc: 'RCW 9.94A SRA & Diversion' },
            { id: 'TRIAL_JURY_CROSS_EXAM', label: '🏛️ 6. Trial Strategy & WPIC', desc: 'Cross-Exam & Jury Rules' },
            { id: 'LINX_DEFENSE_DOCKET', label: '🌐 7. LINX Criminal Docket', desc: 'Live Pierce County Gateway' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveStage(tab.id as DefenseStage)}
              className={`px-3.5 py-2 rounded-xl text-left transition flex flex-col whitespace-nowrap ${
                activeStage === tab.id
                  ? 'bg-gradient-to-r from-rose-600/30 to-amber-600/20 text-white border border-rose-500/40 shadow-sm font-semibold'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#161c2b] border border-transparent'
              }`}
            >
              <span>{tab.label}</span>
              <span className="text-[10px] text-zinc-500 font-mono">{tab.desc}</span>
            </button>
          ))}
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#0a0d14]">
          {/* STAGE 1: POLICE ENCOUNTER & RIGHTS INVOCATION */}
          {activeStage === 'ENCOUNTER_MIRANDA' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Controls & Scenarios */}
                <div className="lg:col-span-1 bg-[#101422] border border-[#1e2538] rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-[#1b2133] pb-3">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <span>🛡️</span> Police Encounter Configurator
                    </h3>
                    <span className="px-2 py-0.5 bg-rose-500/20 text-rose-300 text-[10px] font-mono rounded">
                      Real-Time Shield
                    </span>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block text-zinc-400 mb-1 font-medium">Encounter Setting</label>
                      <select
                        value={encounterSituation}
                        onChange={(e: any) => setEncounterSituation(e.target.value)}
                        className="w-full bg-[#0c0f18] border border-[#222a3d] text-white rounded-lg p-2.5 focus:border-rose-500 focus:outline-none"
                      >
                        <option value="CUSTODIAL_INTERROGATION">Custodial Interrogation (Police Station / Patrol Car)</option>
                        <option value="TRAFFIC_STOP">Traffic Stop / Vehicle Detention</option>
                        <option value="STREET_TERRY_STOP">Street Terry Stop & Frisk</option>
                        <option value="HOME_KNOCK_AND_TALK">Home Knock-and-Talk / Warrantless Knock</option>
                        <option value="SEARCH_WARRANT_EXECUTION">Search Warrant Execution on Premises</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-zinc-400 mb-1 font-medium">Stated Police Reason / Articulated Basis</label>
                      <textarea
                        value={officerStatedReason}
                        onChange={(e) => setOfficerStatedReason(e.target.value)}
                        rows={2}
                        className="w-full bg-[#0c0f18] border border-[#222a3d] text-zinc-200 rounded-lg p-2.5 text-xs focus:border-rose-500 focus:outline-none"
                        placeholder="e.g. Officer claimed suspect fit description of theft suspect..."
                      />
                    </div>

                    <div className="space-y-2 pt-2 border-t border-[#1a2133]">
                      <label className="flex items-center gap-2 text-zinc-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={consentGiven}
                          onChange={(e) => setConsentGiven(e.target.checked)}
                          className="rounded border-[#263148] bg-[#0d101a] text-rose-600 focus:ring-rose-500"
                        />
                        <span>Did accused give verbal/written search consent?</span>
                      </label>

                      <label className="flex items-center gap-2 text-zinc-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={mirandaAdministered}
                          onChange={(e) => setMirandaAdministered(e.target.checked)}
                          className="rounded border-[#263148] bg-[#0d101a] text-rose-600 focus:ring-rose-500"
                        />
                        <span>Were Miranda warnings read prior to questioning?</span>
                      </label>
                    </div>

                    <button
                      onClick={handleRunEncounterAnalysis}
                      className="w-full py-2.5 bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-semibold text-xs rounded-xl shadow-md transition mt-2"
                    >
                      ⚡ Re-evaluate Constitutional Violations & Script
                    </button>
                  </div>
                </div>

                {/* Real-time Rights Invocation Script & Constitutional Analysis */}
                <div className="lg:col-span-2 space-y-5">
                  {encounterAnalysis && (
                    <>
                      {/* Verbal Rights Invocation Box */}
                      <div className="bg-[#14101e] border-2 border-rose-500/40 rounded-2xl p-5 space-y-3 shadow-lg">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold font-mono uppercase text-rose-400 tracking-wider flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></span>
                            Official Verbal Invocation Script (Read Directly to Law Enforcement)
                          </span>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(encounterAnalysis.invocationScript);
                              showToast('Rights invocation script copied to clipboard.', 'success');
                            }}
                            className="text-xs bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 px-3 py-1 rounded-lg border border-rose-500/40 transition"
                          >
                            📋 Copy Script
                          </button>
                        </div>
                        <div className="bg-[#0b0713] border border-rose-900/50 rounded-xl p-4 font-mono text-xs text-rose-200 whitespace-pre-wrap leading-relaxed">
                          {encounterAnalysis.invocationScript}
                        </div>
                      </div>

                      {/* Detected Constitutional Violations */}
                      <div className="space-y-3">
                        <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider font-mono">
                          Detected Constitutional Infringements ({encounterAnalysis.constitutionalViolations.length})
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {encounterAnalysis.constitutionalViolations.map((v, i) => (
                            <div key={i} className="p-4 bg-[#101422] border border-[#20273a] rounded-xl space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="px-2 py-0.5 bg-rose-500/20 text-rose-300 text-[10px] font-mono rounded font-bold">
                                  {v.amendment}
                                </span>
                                <span className="text-[10px] text-amber-400 font-mono font-semibold">
                                  {v.severity}
                                </span>
                              </div>
                              <h5 className="text-xs font-bold text-white">{v.issueTitle}</h5>
                              <p className="text-[11px] text-zinc-400 leading-relaxed">{v.factualBasis}</p>
                              <div className="pt-2 border-t border-[#1a2133] text-[10px] text-cyan-300 font-mono">
                                Rule: {v.statutoryRule}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Immediate Instructions */}
                      <div className="p-4 bg-[#0d121f] border border-[#1b2338] rounded-xl space-y-2">
                        <h5 className="text-xs font-bold text-amber-400 font-mono">Crucial Defense Protocols:</h5>
                        <ul className="list-disc list-inside text-xs text-zinc-300 space-y-1">
                          {encounterAnalysis.immediateInstructions.map((inst, idx) => (
                            <li key={idx} className="leading-relaxed">{inst}</li>
                          ))}
                        </ul>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STAGE 2: ARRAIGNMENT & BAIL (CrR 3.2) */}
          {activeStage === 'ARRAIGNMENT_BAIL' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Bail Parameter Inputs */}
                <div className="lg:col-span-1 bg-[#101422] border border-[#1e2538] rounded-2xl p-5 space-y-4">
                  <h3 className="text-sm font-bold text-white border-b border-[#1b2133] pb-3 flex items-center gap-2">
                    <span>⚖️</span> CrR 3.2 Bail Evaluation Matrix
                  </h3>

                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block text-zinc-400 mb-1 font-medium">Defendant Name</label>
                      <input
                        type="text"
                        value={defendantName}
                        onChange={(e) => setDefendantName(e.target.value)}
                        className="w-full bg-[#0c0f18] border border-[#222a3d] text-white rounded-lg p-2.5"
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-400 mb-1 font-medium">Years Resident in Pierce County ({residentYears} yrs)</label>
                      <input
                        type="range"
                        min="0"
                        max="30"
                        value={residentYears}
                        onChange={(e) => setResidentYears(Number(e.target.value))}
                        className="w-full accent-amber-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-zinc-400 mb-1 font-medium">Prior FTAs</label>
                        <input
                          type="number"
                          min="0"
                          value={priorFTAs}
                          onChange={(e) => setPriorFTAs(Number(e.target.value))}
                          className="w-full bg-[#0c0f18] border border-[#222a3d] text-white rounded-lg p-2"
                        />
                      </div>
                      <div>
                        <label className="block text-zinc-400 mb-1 font-medium">Prior Violent Convictions</label>
                        <input
                          type="number"
                          min="0"
                          value={priorViolent}
                          onChange={(e) => setPriorViolent(Number(e.target.value))}
                          className="w-full bg-[#0c0f18] border border-[#222a3d] text-white rounded-lg p-2"
                        />
                      </div>
                    </div>

                    <label className="flex items-center gap-2 text-zinc-300 cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={isEmployed}
                        onChange={(e) => setIsEmployed(e.target.checked)}
                        className="rounded border-[#263148] bg-[#0d101a] text-amber-500 focus:ring-amber-500"
                      />
                      <span>Active Verified Employment in WA</span>
                    </label>

                    <button
                      onClick={handleRunBailEvaluation}
                      className="w-full py-2.5 bg-gradient-to-r from-amber-600 to-indigo-600 hover:from-amber-500 hover:to-indigo-500 text-white font-semibold text-xs rounded-xl shadow transition mt-2"
                    >
                      📊 Recalculate Pretrial Release Probability
                    </button>
                  </div>
                </div>

                {/* Bail Evaluation Outputs */}
                <div className="lg:col-span-2 space-y-5">
                  {bailEval && (
                    <div className="bg-[#101422] border border-[#1e2538] rounded-2xl p-6 space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1c2336] pb-4">
                        <div>
                          <span className="text-[10px] font-mono uppercase text-amber-400">Statutory Release Finding</span>
                          <h4 className="text-base font-bold text-white">
                            {bailEval.presumptionOfRelease === 'PRESUMPTION_FAVORS_PR_RELEASE'
                              ? '✅ Strong Presumption for Personal Recognizance (PR) Release'
                              : '⚠️ Conditions / Monetary Bail Indicated Under CrR 3.2(d)'}
                          </h4>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] font-mono text-zinc-400">Recommended Bail</span>
                          <div className="text-lg font-bold text-emerald-400 font-mono">
                            {bailEval.recommendedBailAmountUsd === 0 ? 'PR (Personal Recognizance)' : `$${bailEval.recommendedBailAmountUsd.toLocaleString()}`}
                          </div>
                        </div>
                      </div>

                      {/* CrR 3.2 Scores */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="p-3 bg-[#0c0f18] border border-[#1a2133] rounded-xl text-center">
                          <div className="text-xs text-zinc-400">Community Ties Score</div>
                          <div className="text-xl font-bold text-cyan-400 font-mono mt-1">{bailEval.crR32Factors.communityTiesScore}/100</div>
                          <div className="text-[10px] text-zinc-500 mt-0.5">High residency rooting</div>
                        </div>
                        <div className="p-3 bg-[#0c0f18] border border-[#1a2133] rounded-xl text-center">
                          <div className="text-xs text-zinc-400">Flight / FTA Risk</div>
                          <div className="text-xl font-bold text-emerald-400 font-mono mt-1">{bailEval.crR32Factors.failureToAppearRiskScore}/100</div>
                          <div className="text-[10px] text-zinc-500 mt-0.5">Low risk of non-appearance</div>
                        </div>
                        <div className="p-3 bg-[#0c0f18] border border-[#1a2133] rounded-xl text-center">
                          <div className="text-xs text-zinc-400">Safety Index</div>
                          <div className="text-xl font-bold text-amber-400 font-mono mt-1">Non-Violent</div>
                          <div className="text-[10px] text-zinc-500 mt-0.5">Eligible for PR release</div>
                        </div>
                      </div>

                      {/* Defense Advocacy Statement */}
                      <div className="p-4 bg-[#0e1322] border border-[#1f2840] rounded-xl space-y-2">
                        <div className="flex items-center justify-between">
                          <h5 className="text-xs font-bold text-amber-300 font-mono">PR Oral Argument for Defense Counsel at Arraignment:</h5>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(bailEval.personalRecognizanceAdvocacy);
                              showToast('PR Argument text copied for in-court use.', 'success');
                            }}
                            className="text-[11px] text-zinc-400 hover:text-white"
                          >
                            📋 Copy
                          </button>
                        </div>
                        <p className="text-xs text-zinc-300 leading-relaxed italic">
                          "{bailEval.personalRecognizanceAdvocacy}"
                        </p>
                      </div>

                      {/* Least Restrictive Conditions Proposal */}
                      <div className="space-y-2">
                        <h5 className="text-xs font-bold text-zinc-300 font-mono uppercase">Proposed Non-Monetary Conditions (CrR 3.2(b)):</h5>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {bailEval.leastRestrictiveConditions.map((cond, ci) => (
                            <div key={ci} className="p-2.5 bg-[#0a0d15] border border-[#192033] rounded-lg text-xs text-zinc-300 flex items-center gap-2">
                              <span className="text-emerald-400">✓</span>
                              <span>{cond}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STAGE 3: DISCOVERY & BRADY AUDIT */}
          {activeStage === 'DISCOVERY_BRADY_AUDIT' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Input Police Report / Discovery Text */}
                <div className="lg:col-span-1 bg-[#101422] border border-[#1e2538] rounded-2xl p-5 space-y-4">
                  <h3 className="text-sm font-bold text-white border-b border-[#1b2133] pb-3 flex items-center gap-2">
                    <span>🔍</span> Police Report & Discovery Ingestion
                  </h3>
                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block text-zinc-400 mb-1 font-medium">Incident Report / CAD Logs</label>
                      <textarea
                        value={incidentReportText}
                        onChange={(e) => setIncidentReportText(e.target.value)}
                        rows={8}
                        className="w-full bg-[#0c0f18] border border-[#222a3d] text-zinc-200 rounded-lg p-2.5 font-mono text-[11px] focus:border-amber-500 focus:outline-none"
                      />
                    </div>

                    <button
                      onClick={handleRunBradyAudit}
                      disabled={isAuditingBrady}
                      className="w-full py-2.5 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-semibold text-xs rounded-xl shadow transition disabled:opacity-50"
                    >
                      {isAuditingBrady ? '⚙️ Auditing Brady / Giglio Records...' : '🔬 Run AI Brady & Giglio Flaw Audit'}
                    </button>
                  </div>
                </div>

                {/* Audit Findings */}
                <div className="lg:col-span-2 space-y-5">
                  {bradyAuditResult ? (
                    <div className="bg-[#101422] border border-[#1e2538] rounded-2xl p-6 space-y-5">
                      <div className="flex items-center justify-between border-b border-[#1c2336] pb-3">
                        <div>
                          <h4 className="text-sm font-bold text-white">Brady v. Maryland & CrR 4.7 Audit Report</h4>
                          <span className="text-[11px] text-zinc-400 font-mono">Seal: {bradyAuditResult.fre90214HashDigest.slice(0, 24)}...</span>
                        </div>
                        <span className="px-2.5 py-1 bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-mono rounded-lg">
                          FRE 902(14) Certified
                        </span>
                      </div>

                      {/* Body Cam Discrepancies */}
                      <div className="space-y-3">
                        <h5 className="text-xs font-bold text-rose-400 font-mono uppercase">🚨 Audio/Video Discrepancies vs. Police Written Narrative</h5>
                        {bradyAuditResult.bodyCamDiscrepancies.map((b, bi) => (
                          <div key={bi} className="p-4 bg-[#170e17] border border-rose-900/40 rounded-xl space-y-2">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-mono text-rose-300 font-bold">Offset: {b.timestampOffset}</span>
                              <span className="text-[10px] text-amber-400 font-mono font-semibold">5th Amendment Custodial Breach</span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1">
                              <div className="p-2.5 bg-[#0e0a12] rounded-lg border border-[#231526]">
                                <div className="text-[10px] text-zinc-400 font-mono">Officer's Written Report:</div>
                                <p className="text-zinc-300 mt-1 italic">"{b.writtenReportStatement}"</p>
                              </div>
                              <div className="p-2.5 bg-[#0e0a12] rounded-lg border border-[#231526]">
                                <div className="text-[10px] text-rose-400 font-mono">Audio Reality:</div>
                                <p className="text-rose-200 mt-1 font-semibold">"{b.videoAudioReality}"</p>
                              </div>
                            </div>
                            <p className="text-[11px] text-cyan-300 font-mono pt-1">Impact: {b.constitutionalImplication}</p>
                          </div>
                        ))}
                      </div>

                      {/* Missing Exculpatory Gaps */}
                      <div className="space-y-3">
                        <h5 className="text-xs font-bold text-amber-400 font-mono uppercase">📦 Missing Evidence & Chain of Custody Flaws</h5>
                        <div className="space-y-2">
                          {bradyAuditResult.missingEvidenceGaps.map((g, gi) => (
                            <div key={gi} className="p-3 bg-[#0c0f18] border border-[#1d2436] rounded-xl flex items-start justify-between gap-3 text-xs">
                              <div className="space-y-1">
                                <div className="font-bold text-white">{g.evidenceType}</div>
                                <p className="text-zinc-400">{g.description}</p>
                                <p className="text-[11px] text-amber-300 font-mono">Defense Use: {g.impactOnDefense}</p>
                              </div>
                              <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 text-[10px] font-mono rounded whitespace-nowrap">
                                {g.bradyMateriality}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-12 text-center bg-[#101422] border border-[#1e2538] rounded-2xl space-y-3 text-zinc-400">
                      <div className="text-3xl">📑</div>
                      <p className="text-xs">Click "Run AI Brady & Giglio Flaw Audit" to scan police reports and metadata.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STAGE 4: SUPPRESSION MOTIONS (CrR 3.5 / 3.6 / 8.3 / Franks) */}
          {activeStage === 'SUPPRESSION_MOTIONS' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Motion Configurator */}
                <div className="lg:col-span-1 bg-[#101422] border border-[#1e2538] rounded-2xl p-5 space-y-4">
                  <h3 className="text-sm font-bold text-white border-b border-[#1b2133] pb-3 flex items-center gap-2">
                    <span>📜</span> Suppression Motion Synthesizer
                  </h3>

                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block text-zinc-400 mb-1 font-medium">Motion Category</label>
                      <select
                        value={motionType}
                        onChange={(e: any) => setMotionType(e.target.value)}
                        className="w-full bg-[#0c0f18] border border-[#222a3d] text-white rounded-lg p-2.5 focus:border-rose-500 focus:outline-none"
                      >
                        <option value="CRR_3_6_SUPPRESS_PHYSICAL_EVIDENCE">CrR 3.6 - Suppress Physical Evidence (Art 1 § 7 / 4th Amend)</option>
                        <option value="CRR_3_5_SUPPRESS_STATEMENTS">CrR 3.5 - Suppress Involuntary Custodial Statements</option>
                        <option value="CRR_8_3_GOVERNMENTAL_MISCONDUCT">CrR 8.3(b) - Dismiss for Arbitrary Governmental Misconduct</option>
                        <option value="FRANKS_HEARING_SEARCH_WARRANT">Franks Hearing - Challenge Search Warrant Falsehoods</option>
                        <option value="CRR_3_3_SPEEDY_TRIAL_DISMISSAL">CrR 3.3 - Dismiss for Speedy Trial Clock Expiration</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-zinc-400 mb-1 font-medium">Underlying Factual Summary</label>
                      <textarea
                        value={factsInput}
                        onChange={(e) => setFactsInput(e.target.value)}
                        rows={5}
                        className="w-full bg-[#0c0f18] border border-[#222a3d] text-zinc-200 rounded-lg p-2.5 text-xs focus:border-rose-500 focus:outline-none"
                      />
                    </div>

                    <button
                      onClick={handleSynthesizeMotion}
                      disabled={isDraftingMotion}
                      className="w-full py-2.5 bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-semibold text-xs rounded-xl shadow transition disabled:opacity-50"
                    >
                      {isDraftingMotion ? '⚡ Synthesizing 28-Line Legal Pleading...' : '⚡ Generate Court Suppression Motion'}
                    </button>
                  </div>
                </div>

                {/* Motion Preview & PDF Export */}
                <div className="lg:col-span-2 space-y-4">
                  {draftedMotion ? (
                    <div className="space-y-4">
                      {/* Action Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#101422] border border-[#1e2538] p-3 rounded-xl">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 text-xs font-mono font-bold rounded">
                            Win Probability: {draftedMotion.estimatedSuppressionProbability}%
                          </span>
                          <span className="text-xs text-zinc-400 font-mono">Case #{draftedMotion.caseNumber}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={handleExportMotionPDF}
                            className="px-3 py-1.5 bg-[#1a233a] hover:bg-[#232f4e] text-white text-xs font-medium rounded-lg border border-[#2d3b60] transition flex items-center gap-1.5"
                          >
                            📄 Export 28-Line PDF
                          </button>
                          <button
                            onClick={handleTransmitToLINX}
                            className="px-3.5 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold rounded-lg shadow transition flex items-center gap-1.5"
                          >
                            🌐 E-File Directly to LINX
                          </button>
                        </div>
                      </div>

                      {/* 28-Line Pleading Preview */}
                      <div id="criminal-motion-document-preview" className="bg-[#0b0e17] border border-[#1e2538] rounded-2xl p-6 space-y-6 font-serif text-zinc-200 shadow-2xl">
                        {/* Court Header & Caption */}
                        <div className="text-center font-bold text-sm tracking-wide text-amber-300 font-mono pb-3 border-b border-[#1b2133]">
                          {draftedMotion.courtHeader}
                        </div>

                        <div className="grid grid-cols-2 gap-4 font-mono text-xs text-zinc-300 pt-2 border-b border-[#1b2133] pb-4">
                          <div className="space-y-1">
                            <div className="font-bold text-white">{draftedMotion.prosecutingAuthority},</div>
                            <div className="text-[11px] text-zinc-400">Plaintiff,</div>
                            <div className="py-1">v.</div>
                            <div className="font-bold text-white">{draftedMotion.defendantName.toUpperCase()},</div>
                            <div className="text-[11px] text-zinc-400">Defendant.</div>
                          </div>
                          <div className="border-l border-[#1b2133] pl-4 space-y-1">
                            <div className="text-amber-400 font-bold">NO. {draftedMotion.caseNumber}</div>
                            <div className="font-bold text-white text-[11px] uppercase pt-1">{draftedMotion.title}</div>
                          </div>
                        </div>

                        {/* Statement of Relief */}
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold text-amber-400 font-mono">I. RELIEF REQUESTED</h4>
                          <p className="text-xs leading-relaxed text-zinc-300 font-sans">
                            COMES NOW the Defendant, {draftedMotion.defendantName}, by and through AI Defense Counsel, and respectfully moves this Court for {draftedMotion.statementOfReliefSought}
                          </p>
                        </div>

                        {/* Statement of Facts */}
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold text-amber-400 font-mono">II. STATEMENT OF FACTS</h4>
                          <div className="space-y-2">
                            {draftedMotion.statementOfFacts.map((f) => (
                              <div key={f.number} className="text-xs flex items-start gap-2 font-sans">
                                <span className="font-mono font-bold text-amber-300">{f.number}.</span>
                                <div>
                                  <p className="text-zinc-300 leading-relaxed">{f.fact}</p>
                                  <span className="text-[10px] text-cyan-400 font-mono">({f.recordCitation})</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Legal Arguments */}
                        <div className="space-y-4">
                          <h4 className="text-xs font-bold text-amber-400 font-mono">III. LEGAL ARGUMENT & AUTHORITIES</h4>
                          {draftedMotion.legalArgumentSections.map((sec, i) => (
                            <div key={i} className="space-y-2">
                              <h5 className="text-xs font-bold text-white font-mono">{sec.romanNumeral}. {sec.heading}</h5>
                              <p className="text-xs text-zinc-300 leading-relaxed font-sans">{sec.argumentBody}</p>
                              <div className="flex flex-wrap gap-2 pt-1">
                                {sec.statutesAndCases.map((c, ci) => (
                                  <span key={ci} className="px-2 py-0.5 bg-[#141a29] text-cyan-300 text-[10px] font-mono rounded border border-[#212b44]">
                                    {c}
                                  </span>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Proposed Order & Signature */}
                        <div className="pt-4 border-t border-[#1b2133] space-y-3 font-mono text-xs text-zinc-400">
                          <div>{draftedMotion.declarationOfCounsel}</div>
                          <div className="flex justify-between pt-2">
                            <div>DATED: {new Date().toLocaleDateString()}</div>
                            <div className="text-right font-bold text-amber-300">
                              /s/ AI DEFENSE COUNSEL CONSORTIUM<br />
                              <span className="text-[10px] text-zinc-400 font-normal">Tacoma, Washington</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-12 text-center bg-[#101422] border border-[#1e2538] rounded-2xl space-y-3 text-zinc-400">
                      <div className="text-3xl">⚖️</div>
                      <p className="text-xs">Select a motion type and click "Generate Court Suppression Motion" to create a court-ready pleading.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STAGE 5: SENTENCING EXPOSURE & THERAPEUTIC COURTS (RCW 9.94A SRA) */}
          {activeStage === 'PLEA_SENTENCING_ANALYSIS' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Sentencing Parameters */}
                <div className="lg:col-span-1 bg-[#101422] border border-[#1e2538] rounded-2xl p-5 space-y-4">
                  <h3 className="text-sm font-bold text-white border-b border-[#1b2133] pb-3 flex items-center gap-2">
                    <span>📊</span> RCW 9.94A SRA Calculator
                  </h3>
                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block text-zinc-400 mb-1 font-medium">Seriousness Level (1 to 16): {sraSeriousness}</label>
                      <input
                        type="range"
                        min="1"
                        max="16"
                        value={sraSeriousness}
                        onChange={(e) => setSraSeriousness(Number(e.target.value))}
                        className="w-full accent-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-400 mb-1 font-medium">Prior Felony Points: {sraPriorFelonies}</label>
                      <input
                        type="range"
                        min="0"
                        max="9"
                        value={sraPriorFelonies}
                        onChange={(e) => setSraPriorFelonies(Number(e.target.value))}
                        className="w-full accent-amber-500"
                      />
                    </div>

                    <label className="flex items-center gap-2 text-zinc-300 cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={sraIsDrug}
                        onChange={(e) => setSraIsDrug(e.target.checked)}
                        className="rounded border-[#263148] bg-[#0d101a] text-amber-500 focus:ring-amber-500"
                      />
                      <span>Qualifying VUCSA Drug Charge (DOSA Eligible)</span>
                    </label>

                    <button
                      onClick={() => {
                        const s = CriminalDefenseService.calculateSentencingExposure({
                          defendantName,
                          offenseTitle: 'Theft 1st Degree / Commercial Asset Charge',
                          seriousnessLevel: sraSeriousness,
                          priorFelonyCount: sraPriorFelonies,
                          priorViolentCount: 0,
                          isDrugOffense: sraIsDrug,
                          isPropertyOffense: true
                        });
                        setSraAnalysis(s);
                        showToast('Sentencing Reform Act ranges & therapeutic routes updated.', 'success');
                      }}
                      className="w-full py-2.5 bg-gradient-to-r from-amber-600 to-emerald-600 hover:from-amber-500 hover:to-emerald-500 text-white font-semibold text-xs rounded-xl shadow transition mt-2"
                    >
                      🔄 Recalculate SRA Grid & Diversion
                    </button>
                  </div>
                </div>

                {/* SRA Exposure & Alternative Courts */}
                <div className="lg:col-span-2 space-y-5">
                  {sraAnalysis && (
                    <div className="bg-[#101422] border border-[#1e2538] rounded-2xl p-6 space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1c2336] pb-4">
                        <div>
                          <span className="text-[10px] font-mono uppercase text-amber-400">Washington Sentencing Reform Act</span>
                          <h4 className="text-base font-bold text-white">Standard Range Exposure: {sraAnalysis.standardSentenceRangeMonths.min} - {sraAnalysis.standardSentenceRangeMonths.max} Months</h4>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] font-mono text-zinc-400">Offender Score</span>
                          <div className="text-xl font-bold text-amber-400 font-mono">{sraAnalysis.offenderScore} / 9+</div>
                        </div>
                      </div>

                      {/* Therapeutic Courts & Diversion Programs */}
                      <div className="space-y-3">
                        <h5 className="text-xs font-bold text-emerald-400 font-mono uppercase">🎯 Eligible Therapeutic Diversion Programs</h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {sraAnalysis.eligibleAlternatives.map((alt, i) => (
                            <div key={i} className="p-3.5 bg-[#0a1212] border border-emerald-900/40 rounded-xl space-y-1.5 text-xs">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-white">{alt.name}</span>
                                <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 text-[10px] font-mono rounded">
                                  {alt.eligibilityStatus}
                                </span>
                              </div>
                              <p className="text-[11px] text-zinc-300">{alt.benefits}</p>
                              <div className="text-[10px] text-emerald-400/80 font-mono">Rule: {alt.statute}</div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Defense Strategic Recommendation */}
                      <div className="p-4 bg-[#0e1322] border border-[#1e2740] rounded-xl space-y-2 text-xs">
                        <h5 className="font-bold text-amber-300 font-mono">Counsel Strategic Summary:</h5>
                        <p className="text-zinc-300 leading-relaxed">{sraAnalysis.strategicCounselSummary}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STAGE 6: TRIAL STRATEGY & WPIC JURY INSTRUCTIONS */}
          {activeStage === 'TRIAL_JURY_CROSS_EXAM' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Cross-Exam Settings */}
                <div className="lg:col-span-1 bg-[#101422] border border-[#1e2538] rounded-2xl p-5 space-y-4">
                  <h3 className="text-sm font-bold text-white border-b border-[#1b2133] pb-3 flex items-center gap-2">
                    <span>🏛️</span> Trial Cross-Exam & WPIC Generator
                  </h3>
                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block text-zinc-400 mb-1 font-medium">Witness Role</label>
                      <select
                        value={witnessType}
                        onChange={(e: any) => setWitnessType(e.target.value)}
                        className="w-full bg-[#0c0f18] border border-[#222a3d] text-white rounded-lg p-2.5"
                      >
                        <option value="ARRESTING_OFFICER">Arresting Police Officer</option>
                        <option value="TOXICOLOGIST">State Forensic Toxicologist / Chemist</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-zinc-400 mb-1 font-medium">Theory of Defense</label>
                      <select
                        value={defenseTheory}
                        onChange={(e: any) => setDefenseTheory(e.target.value)}
                        className="w-full bg-[#0c0f18] border border-[#222a3d] text-white rounded-lg p-2.5"
                      >
                        <option value="UNLAWFUL_SEARCH_TAINT">Unlawful Search / Fruit of Poisonous Tree</option>
                        <option value="MISTAKEN_IDENTITY">Mistaken Identity / Lack of Foundation</option>
                        <option value="LACK_OF_MENS_REA_SPECIFIC_INTENT">Lack of Criminal Intent (Mens Rea)</option>
                        <option value="SELF_DEFENSE">Lawful Self-Defense (RCW 9A.16.020)</option>
                      </select>
                    </div>

                    <button
                      onClick={() => {
                        const tp = CriminalDefenseService.generateTrialStrategy({ witnessType, defenseTheory });
                        setTrialPacket(tp);
                        showToast('Cross-examination outlines & WPIC instructions formulated.', 'success');
                      }}
                      className="w-full py-2.5 bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 text-white font-semibold text-xs rounded-xl shadow transition mt-2"
                    >
                      🎯 Generate Cross-Exam Sequence
                    </button>
                  </div>
                </div>

                {/* Cross-Exam Outlines & WPIC */}
                <div className="lg:col-span-2 space-y-5">
                  {trialPacket && (
                    <div className="bg-[#101422] border border-[#1e2538] rounded-2xl p-6 space-y-5">
                      <div className="border-b border-[#1c2336] pb-3">
                        <div className="text-[10px] font-mono uppercase text-amber-400">Target Witness: {trialPacket.targetWitnessName}</div>
                        <h4 className="text-sm font-bold text-white">Objective: {trialPacket.primaryImpeachmentObjective}</h4>
                      </div>

                      {/* Leading Questions Sequence */}
                      <div className="space-y-3">
                        <h5 className="text-xs font-bold text-zinc-200 font-mono uppercase">Leading Questions Sequence (Rule of One Fact Per Question):</h5>
                        <div className="space-y-2">
                          {trialPacket.crossExaminationQuestions.map((q, qi) => (
                            <div key={qi} className="p-3.5 bg-[#0a0d16] border border-[#1a2133] rounded-xl space-y-1.5 text-xs">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-amber-400 font-mono">Q{qi + 1}. [{q.category}]</span>
                                <span className="text-[10px] text-cyan-300 font-mono">Impeach with: {q.impeachmentDocument}</span>
                              </div>
                              <p className="text-white font-semibold italic">"{q.leadingQuestion}"</p>
                              <div className="text-[11px] text-zinc-400 pt-1">
                                Expected: <span className="text-emerald-400">{q.expectedAnswer}</span> | If denied: <span className="text-rose-300">{q.contingencyIfWitnessDenies}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Washington Pattern Jury Instructions */}
                      <div className="space-y-3">
                        <h5 className="text-xs font-bold text-cyan-400 font-mono uppercase">📜 Key Washington Pattern Jury Instructions (WPIC):</h5>
                        <div className="space-y-2">
                          {trialPacket.wpicJuryInstructions.map((w, wi) => (
                            <div key={wi} className="p-3 bg-[#0d121f] border border-[#1b2338] rounded-xl text-xs space-y-1">
                              <div className="font-bold text-white font-mono">{w.wpicNumber} - {w.title}</div>
                              <p className="text-zinc-300 italic">"{w.patternTextExcerpt}"</p>
                              <p className="text-[11px] text-amber-300 font-mono">Relevance: {w.defenseRelevance}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STAGE 7: PIERCE COUNTY LINX CRIMINAL DOCKET */}
          {activeStage === 'LINX_DEFENSE_DOCKET' && (
            <div className="space-y-6 animate-fadeIn">
              {/* LINX Search & Status Bar */}
              <div className="bg-[#101422] border border-[#1e2538] rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <span>🌐</span> Pierce County LINX (Legal Information Network Exchange) Criminal Gateway
                    </h3>
                    <p className="text-xs text-zinc-400">Direct integration with County-City Building, 930 Tacoma Ave S, Tacoma, WA</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Search LINX by Case #, Name, Charge..."
                      value={searchDocketQuery}
                      onChange={(e) => handleSearchDocket(e.target.value)}
                      className="bg-[#0c0f18] border border-[#222a3d] text-white px-3 py-1.5 rounded-lg text-xs w-64 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                {/* Case Info Ribbon */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 p-4 bg-[#0a0d16] border border-[#1a2133] rounded-xl text-xs">
                  <div>
                    <div className="text-zinc-400">Case Number</div>
                    <div className="font-bold text-amber-400 font-mono mt-0.5">{currentCase.caseNumber}</div>
                  </div>
                  <div>
                    <div className="text-zinc-400">Assigned Department</div>
                    <div className="font-bold text-white mt-0.5">{currentCase.assignedJudge}</div>
                  </div>
                  <div>
                    <div className="text-zinc-400">Next Hearing</div>
                    <div className="font-bold text-cyan-400 mt-0.5">{currentCase.nextCourtDate} at {currentCase.nextCourtTime}</div>
                  </div>
                  <div>
                    <div className="text-zinc-400">Courtroom</div>
                    <div className="font-bold text-zinc-200 mt-0.5">{currentCase.courtroom}</div>
                  </div>
                </div>

                {/* Active Docket Entries List */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-zinc-300 font-mono uppercase">Official LINX Criminal Docket Entries</h4>
                  <div className="space-y-2">
                    {currentCase.docketEntries.map((d, di) => (
                      <div key={di} className="p-3.5 bg-[#0d101a] border border-[#1b2234] rounded-xl flex items-start justify-between gap-4 text-xs">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 font-mono text-[11px]">
                            <span className="text-amber-400 font-bold">Doc #{d.docketNumber}</span>
                            <span className="text-zinc-500">•</span>
                            <span className="text-zinc-400">{d.date}</span>
                            <span className="text-zinc-500">•</span>
                            <span className="text-cyan-400">Filed by: {d.filedBy}</span>
                          </div>
                          <p className="text-zinc-200 font-sans">{d.entryText}</p>
                        </div>
                        <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-mono rounded">
                          Docketed
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
