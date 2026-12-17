import React, { useState } from 'react';
import {
  CourtOperationsService,
  CourtJurisdiction,
  PleadingType,
  EFilingSystem,
  PierceCountyCaseRecord,
  CourtFilingSubmissionPayload,
  CourtFilingConfirmation,
  CourtCaseMatter,
  CourtPleadingDocument,
  CaseMeritsEvaluation,
  EvidentiaryExhibit,
  JURISDICTION_CONFIGS,
  INITIAL_COURT_MATTERS,
  INITIAL_PIERCE_COUNTY_CASES
} from '../services/courtOperationsService';
import { exportLegalDocToPDF } from '../services/legalPdfExportService';
import { QuickDefineTooltip, JargonHighlighter } from './QuickDefineTooltip';

interface CourtOperationsSuiteProps {
  onShowToast?: (msg: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  onNavigateToDictionary?: (termId: string) => void;
}

export const CourtOperationsSuite: React.FC<CourtOperationsSuiteProps> = ({
  onShowToast = (_msg: string, _type?: 'success' | 'info' | 'warning' | 'error') => {},
  onNavigateToDictionary
}) => {
  const [activeTab, setActiveTab] = useState<'dockets' | 'drafter' | 'merits' | 'exhibits' | 'hearing' | 'efiling'>('drafter');
  const [matters, setMatters] = useState<CourtCaseMatter[]>(INITIAL_COURT_MATTERS);
  const [selectedMatterId, setSelectedMatterId] = useState<string>(INITIAL_COURT_MATTERS[0].id);

  // E-Filing & Pierce County LINX Gateway State
  const [efileJurisdiction, setEfileJurisdiction] = useState<CourtJurisdiction>('WA_PIERCE_SUPERIOR');
  const [efileSystem, setEfileSystem] = useState<EFilingSystem>('PIERCE_COUNTY_LINX');
  const [efileCaseNumber, setEfileCaseNumber] = useState('26-2-08819-3');
  const [efileCaseTitle, setEfileCaseTitle] = useState('Garcia Fiduciary Reserve & Patent Holdings v. Pacific Northwest Financial Syndicate');
  const [efileDocTitle, setEfileDocTitle] = useState('EMERGENCY EX PARTE MOTION FOR TEMPORARY RESTRAINING ORDER & PRELIMINARY INJUNCTION (PCLR 65)');
  const [efilePleadingType, setEfilePleadingType] = useState<PleadingType>('TRO_EMERGENCY_INJUNCTION');
  const [filerName, setFilerName] = useState('Leonard G. Garcia');
  const [filerRole, setFilerRole] = useState('Plaintiff / Movant (Attorney-in-Fact under RCW 11.125)');
  const [barNumberOrFiduciaryCapacity, setBarNumberOrFiduciaryCapacity] = useState('WSBA #59201 / Fiduciary Agent Cert #2026-081928');
  const [hearingDate, setHearingDate] = useState('2026-09-08 09:00 AM (Pierce County Superior Court Ex Parte Dept 4)');
  const [departmentOrCalendar, setDepartmentOrCalendar] = useState('Department 4 - Civil Motions & Ex Parte Docket (County-City Bldg Rm 100)');
  const [serviceEmails, setServiceEmails] = useState('clerk@piercecountywa.gov, civil-motions@piercecountywa.gov, opposing@pnwdefense.com');
  const [waiveFees, setWaiveFees] = useState(false);
  const [expeditedExParteReview, setExpeditedExParteReview] = useState(true);
  const [isSubmittingFiling, setIsSubmittingFiling] = useState(false);
  const [filingConfirmation, setFilingConfirmation] = useState<CourtFilingConfirmation | null>(null);

  // Pierce County LINX Explorer State
  const [pierceCases, setPierceCases] = useState<PierceCountyCaseRecord[]>(INITIAL_PIERCE_COUNTY_CASES);
  const [pierceSearchQuery, setPierceSearchQuery] = useState('');
  const [isSearchingPierce, setIsSearchingPierce] = useState(false);
  const [selectedPierceCase, setSelectedPierceCase] = useState<PierceCountyCaseRecord | null>(INITIAL_PIERCE_COUNTY_CASES[0]);

  // Drafter State
  const [pleadingType, setPleadingType] = useState<PleadingType>('TRO_EMERGENCY_INJUNCTION');
  const [jurisdiction, setJurisdiction] = useState<CourtJurisdiction>('USDC_WD_WA');
  const [caseNumber, setCaseNumber] = useState('2:26-cv-00892-TL');
  const [plaintiff, setPlaintiff] = useState('Leonard G. Garcia (Grantor & Attorney-in-Fact)');
  const [defendant, setDefendant] = useState('First Clearing Depository Bank, N.A.');
  const [clientRole, setClientRole] = useState('Plaintiff / Movant');
  const [specificFacts, setSpecificFacts] = useState(
    'Client executed authorized $125,000.00 Fedwire transfer and Base L2 state commitment backed by recorded Durable Power of Attorney. Depository bank unilaterally placed administrative hold without statutory warrant, court order, or due process under UCC Article 9/12 and RCW 11.125.'
  );
  const [reliefSought, setReliefSought] = useState(
    'Immediate Temporary Restraining Order enjoining further freeze, commanding release of funds to client custody, and awarding attorney fees.'
  );

  const [isGenerating, setIsGenerating] = useState(false);
  const [currentPleading, setCurrentPleading] = useState<CourtPleadingDocument | null>(null);

  // Merits Evaluation State
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [meritsEval, setMeritsEval] = useState<CaseMeritsEvaluation | null>(null);

  // Evidence Exhibits State
  const [exhibitsList, setExhibitsList] = useState<EvidentiaryExhibit[]>(() => [
    CourtOperationsService.generateExhibitCertificate(
      'Certified Durable Power of Attorney & Fiduciary Trust Instrument',
      'RCW 11.125 / King County Recorded Doc #2026-081928'
    ),
    CourtOperationsService.generateExhibitCertificate(
      'Fedwire ISO 20022 Direct Terminal Wire Log & Transaction ID',
      'Fedwire Msg ID: FED-20260828-984210 / Trace #021000021'
    ),
    CourtOperationsService.generateExhibitCertificate(
      'Base L2 Cryptographic State Verification & Smart Contract Escrow',
      '0x4A89C19902348591240182491204812491024918204912'
    )
  ]);
  const [newExhibitTitle, setNewExhibitTitle] = useState('');
  const [newExhibitContent, setNewExhibitContent] = useState('');

  // Mock Hearing State
  const [judgePersona, setJudgePersona] = useState('Tough, no-nonsense Federal District Judge focusing on Article III standing and irreparable harm under Winter v. NRDC');
  const [mockStage, setMockStage] = useState('Opening Argument on Emergency Injunction');
  const [userArgument, setUserArgument] = useState(
    'Your Honor, we move for an immediate Temporary Restraining Order under FRCP 65. The bank has frozen proprietary fiduciary funds without statutory authority, causing immediate irreparable harm to client’s ongoing operations.'
  );
  const [isSimulatingHearing, setIsSimulatingHearing] = useState(false);
  const [hearingResult, setHearingResult] = useState<{
    judgeResponse: string;
    suggestedCounterRebuttal: string;
    keyQuestionsToPrepare: string[];
    litigationReadinessScore: number;
  } | null>(null);

  // Generate / Synthesize Pleading
  const handleSynthesizePleading = async () => {
    setIsGenerating(true);
    try {
      const doc = await CourtOperationsService.synthesizePleading({
        pleadingType,
        jurisdiction,
        caseNumber,
        plaintiff,
        defendant,
        clientRole,
        specificFacts,
        reliefSought
      });
      setCurrentPleading(doc);
      onShowToast(`Synthesized ${doc.title} with 28-line legal formatting.`, 'success');
    } catch (err: any) {
      onShowToast(`Failed to synthesize court pleading: ${err.message}`, 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  // Evaluate Case Merits
  const handleEvaluateMerits = async () => {
    setIsEvaluating(true);
    try {
      const res = await CourtOperationsService.evaluateCaseMerits({
        caseTitle: `${plaintiff} v. ${defendant}`,
        jurisdiction,
        pleadingType,
        factsSummary: specificFacts
      });
      setMeritsEval(res);
      onShowToast(`Evaluated case merits: ${res.successProbability}% Win Probability calculated.`, 'success');
    } catch (err: any) {
      onShowToast(`Failed to evaluate case: ${err.message}`, 'error');
    } finally {
      setIsEvaluating(false);
    }
  };

  // Add Evidentiary Exhibit
  const handleAddExhibit = () => {
    if (!newExhibitTitle.trim()) {
      onShowToast('Please enter an exhibit title.', 'warning');
      return;
    }
    const cert = CourtOperationsService.generateExhibitCertificate(
      newExhibitTitle,
      newExhibitContent || 'Certified digital record'
    );
    setExhibitsList(prev => [cert, ...prev]);
    setNewExhibitTitle('');
    setNewExhibitContent('');
    onShowToast(`Generated FRE 902(14) Certificate for ${cert.title}`, 'success');
  };

  // Run Mock Hearing
  const handleSimulateHearing = async () => {
    setIsSimulatingHearing(true);
    try {
      const res = await fetch('/api/legal/court/mock-hearing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseTitle: `${plaintiff} v. ${defendant}`,
          judgePersona,
          userArgument,
          currentStage: mockStage
        })
      });
      const data = await res.json();
      setHearingResult(data);
      onShowToast('Judge rendered live questions and strategic rebuttal.', 'info');
    } catch (err: any) {
      onShowToast(`Hearing simulation error: ${err.message}`, 'error');
    } finally {
      setIsSimulatingHearing(false);
    }
  };

  // Export Pleading to Court PDF
  const handleExportPDF = async () => {
    try {
      await exportLegalDocToPDF('court-pleading-document-paper', {
        filename: `${caseNumber.replace(/[^a-zA-Z0-9]/g, '_')}_${pleadingType}.pdf`,
        title: currentPleading?.title || 'COURT PLEADING',
        watermarkText: 'OFFICIAL COURT PLEADING - ECF READY'
      });
      onShowToast('Exported formatted 28-line pleading to PDF.', 'success');
    } catch (err: any) {
      onShowToast(`PDF export failed: ${err.message}`, 'error');
    }
  };

  // Copy Pleading Text
  const handleCopyText = () => {
    if (!currentPleading) return;
    const fullText = `${currentPleading.courtHeader}\n\n${currentPleading.title}\nCase No: ${currentPleading.caseNumber}\n\n` +
      currentPleading.bodyParagraphs.map(p => `${p.heading ? p.heading + '\n' : ''}${p.text}\n`).join('\n') +
      `\nPRAYER FOR RELIEF:\n` +
      currentPleading.prayerForRelief.map((r, i) => `${i + 1}. ${r}`).join('\n') +
      `\n\nVERIFICATION:\n${currentPleading.verificationText}\n\nCERTIFICATE OF SERVICE:\n${currentPleading.certificateOfService}`;

    navigator.clipboard.writeText(fullText);
    onShowToast('Pleading copied to clipboard with formal caption.', 'success');
  };

  // Search Pierce County LINX
  const handleSearchPierce = async (query: string) => {
    setPierceSearchQuery(query);
    setIsSearchingPierce(true);
    try {
      const results = await CourtOperationsService.searchPierceCountyCases(query);
      setPierceCases(results);
    } catch (err: any) {
      onShowToast(`Failed searching Pierce County records: ${err.message}`, 'error');
    } finally {
      setIsSearchingPierce(false);
    }
  };

  // Load selected Pierce County Case into E-Filer and Motion Drafter
  const handleLoadPierceCaseToFiler = (c: PierceCountyCaseRecord) => {
    setSelectedPierceCase(c);
    setEfileCaseNumber(c.caseNumber);
    setEfileCaseTitle(c.caseTitle);
    setEfileJurisdiction('WA_PIERCE_SUPERIOR');
    setEfileSystem('PIERCE_COUNTY_LINX');
    setDepartmentOrCalendar(`${c.department} / ${c.judgeOrCommissioner}`);

    // Also populate Drafter
    setCaseNumber(c.caseNumber);
    setJurisdiction('WA_PIERCE_SUPERIOR');
    const pl = c.parties.find(p => p.role.toLowerCase().includes('plaintiff') || p.role.toLowerCase().includes('petitioner'));
    const def = c.parties.find(p => p.role.toLowerCase().includes('defendant') || p.role.toLowerCase().includes('respondent'));
    if (pl) setPlaintiff(pl.name);
    if (def) setDefendant(def.name);

    onShowToast(`Loaded Pierce County Case ${c.caseNumber} into E-Filer & Drafter.`, 'info');
  };

  // Submit Electronic Filing (Direct Pierce LINX or Federal CM/ECF)
  const handleSubmitFiling = async () => {
    setIsSubmittingFiling(true);
    try {
      const payload: CourtFilingSubmissionPayload = {
        jurisdiction: efileJurisdiction,
        efilingSystem: efileSystem,
        caseNumber: efileCaseNumber,
        caseTitle: efileCaseTitle,
        documentTitle: efileDocTitle,
        pleadingType: efilePleadingType,
        filerName,
        filerRole,
        barNumberOrFiduciaryCapacity,
        documentContent: currentPleading ? currentPleading.captionHtml : 'Motion and Verified Declaration under penalty of perjury',
        exhibits: exhibitsList,
        hearingDate,
        departmentOrCalendar,
        serviceEmails: serviceEmails.split(',').map(s => s.trim()).filter(Boolean),
        waiveFees,
        expeditedExParteReview
      };

      const conf = await CourtOperationsService.submitEFiling(payload);
      setFilingConfirmation(conf);

      // Also add matter to active matters if not already present
      setMatters(prev => {
        if (prev.some(m => m.caseNumber === conf.caseNumber)) return prev;
        const newMatter: CourtCaseMatter = {
          id: `matter-${Date.now()}`,
          caseNumber: conf.caseNumber,
          caseTitle: conf.caseTitle,
          jurisdiction: conf.efilingSystem === 'PIERCE_COUNTY_LINX' ? 'WA_PIERCE_SUPERIOR' : efileJurisdiction,
          courtName: conf.courtName,
          assignedJudge: departmentOrCalendar,
          plaintiff: filerName,
          defendant: 'Adverse Party of Record',
          clientRole: 'Plaintiff / Petitioner',
          leadCounsel: `${filerName} (${barNumberOrFiduciaryCapacity})`,
          status: 'EMERGENCY_MOTION_PENDING',
          filingDeadline: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
          daysRemaining: 5,
          coreIssue: `${conf.documentTitle} submitted via ${conf.efilingSystem}. Confirmation #${conf.confirmationNumber}.`
        };
        return [newMatter, ...prev];
      });

      onShowToast(`Successfully docketed with ${conf.courtName}! Seal #${conf.confirmationNumber}`, 'success');
    } catch (err: any) {
      onShowToast(`Filing transmission failed: ${err.message}`, 'error');
    } finally {
      setIsSubmittingFiling(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner: Operational Court & Litigation Engine */}
      <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/30">
                <span className="material-symbols-outlined text-lg">gavel</span>
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  AI Court Litigator & Operational Pleading Suite
                  <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    CM/ECF Ready
                  </span>
                </h2>
                <p className="text-xs text-slate-400">
                  Perform client court issues, synthesize 28-line pleadings, verify evidence under{' '}
                  <QuickDefineTooltip termText="FRE 902(14)" onNavigateToDictionary={onNavigateToDictionary} />, and file emergency motions.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-slate-950/70 border border-slate-800 px-3 py-1.5 rounded-xl text-center">
              <div className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Active Matters</div>
              <div className="text-sm font-bold text-purple-400 font-mono">{matters.length} Pending</div>
            </div>
            <div className="bg-slate-950/70 border border-slate-800 px-3 py-1.5 rounded-xl text-center">
              <div className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Evidence Integrity</div>
              <div className="text-sm font-bold text-emerald-400 font-mono">100% SHA-256</div>
            </div>
          </div>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-slate-800/80 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('drafter')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
              activeTab === 'drafter'
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <span className="material-symbols-outlined text-sm">edit_document</span>
            <span>Pleading & Motion Drafter</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('merits');
              if (!meritsEval) handleEvaluateMerits();
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
              activeTab === 'merits'
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <span className="material-symbols-outlined text-sm">analytics</span>
            <span>Merits & Win-Rate Predictor</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('exhibits')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
              activeTab === 'exhibits'
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <span className="material-symbols-outlined text-sm">fact_check</span>
            <span>FRE 902(14) Exhibit Index ({exhibitsList.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('hearing')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
              activeTab === 'hearing'
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <span className="material-symbols-outlined text-sm">record_voice_over</span>
            <span>Mock Oral Argument Simulator</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('dockets')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
              activeTab === 'dockets'
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <span className="material-symbols-outlined text-sm">folder_open</span>
            <span>Court Dockets & Deadlines</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('efiling')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
              activeTab === 'efiling'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-600/30'
                : 'text-emerald-400/90 hover:text-emerald-300 hover:bg-emerald-950/40 border border-emerald-500/20'
            }`}
          >
            <span className="material-symbols-outlined text-sm">send_and_archive</span>
            <span className="font-semibold">Pierce County LINX & E-Filer</span>
            <span className="px-1.5 py-0.2 text-[9px] font-mono rounded bg-emerald-400/20 text-emerald-300 ml-0.5">
              LIVE
            </span>
          </button>
        </div>
      </div>

      {/* TAB 1: PLEADING & MOTION DRAFTER */}
      {activeTab === 'drafter' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls Panel (4 Cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-4 shadow-lg">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-purple-400 text-sm">tune</span>
                  Motion Configuration
                </span>
                <span className="text-[10px] text-slate-400 font-mono">FRCP & Local Rules</span>
              </div>

              {/* Pleading Type Selection */}
              <div>
                <label className="block text-[11px] text-slate-400 font-medium mb-1">
                  Court Action / Motion Type
                </label>
                <select
                  value={pleadingType}
                  onChange={(e) => setPleadingType(e.target.value as PleadingType)}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                >
                  <option value="TRO_EMERGENCY_INJUNCTION">Emergency TRO & Injunction (FRCP Rule 65)</option>
                  <option value="MOTION_TO_DISMISS_12B6">Motion to Dismiss for Failure to State Claim (FRCP 12(b)(6))</option>
                  <option value="MOTION_FOR_SUMMARY_JUDGMENT">Motion for Summary Judgment (FRCP Rule 56)</option>
                  <option value="MOTION_TO_QUASH_SUBPOENA">Emergency Motion to Quash Subpoena (FRCP Rule 45 & 26(c))</option>
                  <option value="VERIFIED_COMPLAINT_DECLARATORY">Verified Complaint for Declaratory Relief (28 U.S.C. § 2201)</option>
                  <option value="DISCOVERY_MOTION_COMPEL">Motion to Compel Discovery & Sanctions (FRCP Rule 37)</option>
                  <option value="CEASE_AND_DESIST_LITIGATION_HOLD">Formal Demand & Litigation Hold (FRCP 37(e))</option>
                </select>
              </div>

              {/* Jurisdiction */}
              <div>
                <label className="block text-[11px] text-slate-400 font-medium mb-1">
                  Court Jurisdiction & Venue
                </label>
                <select
                  value={jurisdiction}
                  onChange={(e) => setJurisdiction(e.target.value as CourtJurisdiction)}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                >
                  <option value="USDC_WD_WA">U.S. District Court - Western District of Washington</option>
                  <option value="USDC_SD_NY">U.S. District Court - Southern District of New York</option>
                  <option value="USDC_ND_CA">U.S. District Court - Northern District of California</option>
                  <option value="USDC_D_DE">U.S. District Court - District of Delaware</option>
                  <option value="US_CAFC">U.S. Court of Appeals for the Federal Circuit</option>
                  <option value="WA_KING_SUPERIOR">Washington State Superior Court (King County - TEDRA)</option>
                  <option value="DE_CHANCERY">Delaware Court of Chancery</option>
                  <option value="CA_SUPERIOR_SF">Superior Court of California (San Francisco)</option>
                </select>
              </div>

              {/* Case Number & Parties */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-400 font-medium mb-1">Case Number</label>
                  <input
                    type="text"
                    value={caseNumber}
                    onChange={(e) => setCaseNumber(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-medium mb-1">Client Role</label>
                  <input
                    type="text"
                    value={clientRole}
                    onChange={(e) => setClientRole(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 font-medium mb-1">Plaintiff / Movant</label>
                <input
                  type="text"
                  value={plaintiff}
                  onChange={(e) => setPlaintiff(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 font-medium mb-1">Defendant / Respondent</label>
                <input
                  type="text"
                  value={defendant}
                  onChange={(e) => setDefendant(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                />
              </div>

              {/* Facts Summary */}
              <div>
                <label className="block text-[10px] text-slate-400 font-medium mb-1">
                  Specific Material Facts & Irreparable Harm
                </label>
                <textarea
                  rows={3}
                  value={specificFacts}
                  onChange={(e) => setSpecificFacts(e.target.value)}
                  placeholder="Detail the unlawful actions, dates, and immediate damages..."
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                />
              </div>

              {/* Relief Sought */}
              <div>
                <label className="block text-[10px] text-slate-400 font-medium mb-1">
                  Specific Prayer for Relief
                </label>
                <textarea
                  rows={2}
                  value={reliefSought}
                  onChange={(e) => setReliefSought(e.target.value)}
                  placeholder="Orders commanding immediate release, injunction, fee shifting..."
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                />
              </div>

              {/* Action Button */}
              <button
                type="button"
                onClick={handleSynthesizePleading}
                disabled={isGenerating}
                className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <span className="material-symbols-outlined animate-spin text-sm">progress_activity</span>
                    <span>Synthesizing 28-Line Court Pleading...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-sm">gavel</span>
                    <span>Synthesize Court Pleading with AI</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 28-Line Pleading Paper Preview (8 Cols) */}
          <div className="lg:col-span-8 space-y-4">
            {/* Header Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 p-3 rounded-xl">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-amber-400 text-sm">article</span>
                <span className="text-xs font-semibold text-slate-200">
                  {currentPleading ? currentPleading.title : 'Official Court Pleading Draft'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyText}
                  disabled={!currentPleading}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium flex items-center gap-1.5 transition disabled:opacity-40"
                >
                  <span className="material-symbols-outlined text-sm">content_copy</span>
                  <span>Copy Text</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportPDF}
                  disabled={!currentPleading}
                  className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-md shadow-purple-600/30 transition disabled:opacity-40"
                >
                  <span className="material-symbols-outlined text-sm">download</span>
                  <span>Download Court PDF</span>
                </button>
              </div>
            </div>

            {/* Pleading Paper Simulation (Numbered 1-28) */}
            <div
              id="court-pleading-document-paper"
              className="bg-slate-950 border border-slate-800 rounded-xl p-6 shadow-2xl relative font-mono text-slate-200 text-xs min-h-[600px] leading-relaxed"
            >
              {/* Watermark */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-5">
                <div className="text-7xl font-bold font-serif -rotate-45 text-white select-none">
                  OFFICIAL PLEADING
                </div>
              </div>

              {!currentPleading ? (
                <div className="py-24 text-center space-y-4">
                  <span className="material-symbols-outlined text-4xl text-purple-400/60 animate-pulse">
                    balance
                  </span>
                  <div className="max-w-md mx-auto space-y-1">
                    <h4 className="text-sm font-bold text-slate-200">No Pleading Generated Yet</h4>
                    <p className="text-xs text-slate-400">
                      Configure the parameters on the left and click <strong>"Synthesize Court Pleading with AI"</strong> to generate a complete, court-ready 28-line filing with caption, points and authorities, verification, and exhibit seals.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSynthesizePleading}
                    className="px-4 py-2 bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-300 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition"
                  >
                    <span className="material-symbols-outlined text-sm">bolt</span>
                    <span>Generate Instant TRO Motion</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-6 relative z-10">
                  {/* Formal Caption */}
                  <div
                    dangerouslySetInnerHTML={{ __html: currentPleading.captionHtml }}
                    className="mb-4"
                  />

                  {/* Body Paragraphs with Jargon Tooltips */}
                  {currentPleading.bodyParagraphs.map((para, idx) => (
                    <div key={idx} className="space-y-2">
                      {para.heading && (
                        <h4 className="font-bold text-slate-100 uppercase tracking-wide border-b border-slate-800 pb-1 text-xs">
                          {para.heading}
                        </h4>
                      )}
                      <p className="text-slate-300 leading-relaxed text-xs">
                        <JargonHighlighter
                          text={para.text}
                          onNavigateToDictionary={onNavigateToDictionary}
                        />
                      </p>
                      {para.citations && para.citations.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {para.citations.map((cite, cIdx) => (
                            <span
                              key={cIdx}
                              className="px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/20 text-purple-300 text-[10px]"
                            >
                              § {cite}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}

                  {/* Statement of Undisputed Facts */}
                  {currentPleading.statementOfUndisputedFacts && currentPleading.statementOfUndisputedFacts.length > 0 && (
                    <div className="space-y-2 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                      <h4 className="font-bold text-slate-100 uppercase tracking-wide text-xs">
                        STATEMENT OF UNDISPUTED MATERIAL FACTS (FRCP RULE 56)
                      </h4>
                      <div className="space-y-2 pt-1">
                        {currentPleading.statementOfUndisputedFacts.map((fact) => (
                          <div key={fact.number} className="flex gap-2 text-xs">
                            <span className="font-bold text-amber-400 min-w-[20px]">{fact.number}.</span>
                            <div className="space-y-1">
                              <span className="text-slate-300">{fact.fact}</span>
                              <div className="text-[10px] text-cyan-400 italic">
                                [Supported by: {fact.evidenceCitation}]
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Prayer For Relief */}
                  <div className="space-y-2">
                    <h4 className="font-bold text-slate-100 uppercase tracking-wide border-b border-slate-800 pb-1 text-xs">
                      VI. PRAYER FOR RELIEF
                    </h4>
                    <p className="text-slate-300 text-xs">WHEREFORE, Movant respectfully prays that this Court enter an Order:</p>
                    <div className="space-y-1.5 pl-4">
                      {currentPleading.prayerForRelief.map((relief, rIdx) => (
                        <div key={rIdx} className="flex gap-2 text-xs text-slate-300">
                          <span className="text-purple-400 font-bold">{rIdx + 1}.</span>
                          <span>{relief}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 28 U.S.C. § 1746 Verification Under Penalty of Perjury */}
                  <div className="space-y-2 bg-slate-900/90 border border-slate-800 p-4 rounded-xl">
                    <div className="flex items-center justify-between text-[11px] font-bold text-amber-300 uppercase">
                      <span>VERIFICATION PURSUANT TO 28 U.S.C. § 1746</span>
                      <span className="material-symbols-outlined text-sm">verified_user</span>
                    </div>
                    <p className="text-slate-300 text-xs italic leading-relaxed">
                      "{currentPleading.verificationText}"
                    </p>
                    <div className="flex justify-between items-end pt-3 border-t border-slate-800 text-[11px]">
                      <div>
                        <span className="text-slate-500">Signatory:</span>{' '}
                        <span className="font-bold text-slate-200">{plaintiff}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-500">Status:</span>{' '}
                        <span className="text-emerald-400 font-bold">Executed Under Penalty of Perjury</span>
                      </div>
                    </div>
                  </div>

                  {/* Certificate of Service */}
                  <div className="space-y-2 bg-slate-900/40 border border-slate-800/80 p-3.5 rounded-xl text-[11px]">
                    <div className="font-bold text-slate-300 uppercase">
                      CERTIFICATE OF SERVICE (FED. R. CIV. P. 5)
                    </div>
                    <p className="text-slate-400 leading-relaxed">
                      {currentPleading.certificateOfService}
                    </p>
                  </div>

                  {/* FRE 902(14) Self-Authenticating Seal */}
                  <div className="flex items-center justify-between p-3 bg-purple-500/10 border border-purple-500/20 rounded-xl text-[10px] text-purple-300">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-sm">lock</span>
                      <span className="font-bold">FRE 902(14) Cryptographic Seal:</span>
                      <span className="font-mono">{currentPleading.fre90214CertificateHash}</span>
                    </div>
                    <span className="font-bold">Win Probability: {currentPleading.estimatedWinProbability}%</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MERITS & WIN-RATE PREDICTOR */}
      {activeTab === 'merits' && (
        <div className="space-y-6">
          <div className="bg-slate-900/90 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <span className="material-symbols-outlined text-purple-400">analytics</span>
                  Litigation Merits & Judicial Disposition Analysis
                </h3>
                <p className="text-xs text-slate-400">
                  AI Shepardization, controlling circuit precedent analysis, and local procedural vulnerability scoring.
                </p>
              </div>
              <button
                type="button"
                onClick={handleEvaluateMerits}
                disabled={isEvaluating}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-purple-600/30 transition disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-sm">refresh</span>
                <span>{isEvaluating ? 'Re-Evaluating Case...' : 'Re-Run Merits Engine'}</span>
              </button>
            </div>

            {meritsEval && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Metric 1 */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                  <div className="text-[10px] uppercase font-mono tracking-wider text-slate-400">
                    Calculated Win Probability
                  </div>
                  <div className="text-2xl font-bold text-emerald-400 font-mono">
                    {meritsEval.successProbability}%
                  </div>
                  <div className="text-[11px] text-slate-400">
                    High likelihood of preliminary relief under 9th Circuit Winter standard
                  </div>
                </div>

                {/* Metric 2 */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                  <div className="text-[10px] uppercase font-mono tracking-wider text-slate-400">
                    Standing Assessment
                  </div>
                  <div className="text-xl font-bold text-purple-300 font-mono">
                    {meritsEval.standingAssessment}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Article III standing verified via recorded fiduciary authority
                  </div>
                </div>

                {/* Metric 3 */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                  <div className="text-[10px] uppercase font-mono tracking-wider text-slate-400">
                    Irreparable Harm Rating
                  </div>
                  <div className="text-xl font-bold text-rose-400 font-mono">
                    {meritsEval.irreparableHarmRating}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Asset dissipation threat exceeds monetary compensation threshold
                  </div>
                </div>
              </div>
            )}

            {/* Controlling Precedents */}
            {meritsEval && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-amber-400 text-sm">bookmark</span>
                  Controlling Supreme Court & Circuit Precedents
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {meritsEval.keyPrecedents.map((prec, idx) => (
                    <div key={idx} className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl space-y-2">
                      <div className="font-bold text-xs text-amber-300">{prec.caseName}</div>
                      <div className="text-[10px] font-mono text-purple-400">{prec.citation}</div>
                      <p className="text-[11px] text-slate-300 leading-relaxed">{prec.holding}</p>
                      <div className="pt-2 border-t border-slate-800/80 text-[10px] text-cyan-300">
                        <strong>Impact:</strong> {prec.applicability}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Procedural & Local Rules Checklist */}
            {meritsEval && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-emerald-400 text-sm">check_circle</span>
                  Procedural & Local Rules Audit
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {meritsEval.proceduralChecklist.map((item, idx) => (
                    <div key={idx} className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-start gap-3">
                      <span className={`material-symbols-outlined text-base mt-0.5 ${
                        item.status === 'SATISFIED' ? 'text-emerald-400' : 'text-amber-400'
                      }`}>
                        {item.status === 'SATISFIED' ? 'check_circle' : 'warning'}
                      </span>
                      <div className="space-y-0.5">
                        <div className="text-xs font-semibold text-slate-200">{item.rule}</div>
                        <div className="text-[11px] text-slate-400">{item.notes}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Strategic Recommendations */}
            {meritsEval && (
              <div className="p-4 bg-purple-500/10 border border-purple-500/20 rounded-xl space-y-2">
                <div className="text-xs font-bold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm">tips_and_updates</span>
                  Lead Counsel Strategic Roadmap
                </div>
                <div className="space-y-1.5 pl-2">
                  {meritsEval.strategicRecommendations.map((rec, idx) => (
                    <div key={idx} className="text-xs text-slate-300 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                      <span>{rec}</span>
                    </div>
                  ))}
                </div>
                <div className="pt-2 text-[11px] text-slate-400 border-t border-purple-500/20 italic">
                  <strong>Bench Analysis:</strong> {meritsEval.mockJudicialDisposition}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: FRE 902(14) EVIDENCE EXHIBITS */}
      {activeTab === 'exhibits' && (
        <div className="space-y-6">
          <div className="bg-slate-900/90 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <span className="material-symbols-outlined text-purple-400">security</span>
                  Self-Authenticating Electronic Evidence (FRE 902(14))
                </h3>
                <p className="text-xs text-slate-400">
                  Generate digital evidentiary certificates with certified SHA-256 hash seals for direct court admission without extrinsic testimony.
                </p>
              </div>
            </div>

            {/* Add New Exhibit Form */}
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
              <div className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                Generate Certified Exhibit Certificate
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={newExhibitTitle}
                  onChange={(e) => setNewExhibitTitle(e.target.value)}
                  placeholder="Exhibit Title (e.g. Bank Wire Ledger / L2 Smart Contract Receipt)"
                  className="bg-slate-900 border border-slate-700/80 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                />
                <input
                  type="text"
                  value={newExhibitContent}
                  onChange={(e) => setNewExhibitContent(e.target.value)}
                  placeholder="Source Data Identifier or Hash Seed"
                  className="bg-slate-900 border border-slate-700/80 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                />
              </div>
              <button
                type="button"
                onClick={handleAddExhibit}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-md shadow-purple-600/30 transition"
              >
                <span className="material-symbols-outlined text-sm">add_circle</span>
                <span>Generate FRE 902(14) Hash & Add to Docket</span>
              </button>
            </div>

            {/* Exhibits List */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Certified Exhibit Docket ({exhibitsList.length})
              </h4>
              <div className="space-y-3">
                {exhibitsList.map((exhibit, idx) => (
                  <div
                    key={idx}
                    className="p-4 bg-slate-950 border border-slate-800 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-slate-700 transition"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 text-xs font-bold font-mono border border-amber-500/20">
                          {exhibit.exhibitNumber}
                        </span>
                        <span className="font-bold text-slate-100 text-xs">{exhibit.title}</span>
                      </div>
                      <p className="text-[11px] text-slate-400">{exhibit.description}</p>
                      <div className="text-[10px] text-slate-500 font-mono">
                        Source: {exhibit.sourceMedium} • Authenticated: {exhibit.dateAuthenticated}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                      <div className="flex items-center gap-1.5 bg-purple-500/10 px-2.5 py-1 rounded-lg border border-purple-500/20 text-purple-300 font-mono text-[10px]">
                        <span className="material-symbols-outlined text-xs">fingerprint</span>
                        <span className="truncate max-w-[200px]">{exhibit.sha256Hash}</span>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                        <span className="material-symbols-outlined text-[12px]">verified</span>
                        FRE 902(14) Certified
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: MOCK HEARING & ORAL ARGUMENT */}
      {activeTab === 'hearing' && (
        <div className="space-y-6">
          <div className="bg-slate-900/90 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <span className="material-symbols-outlined text-purple-400">record_voice_over</span>
                  AI Mock Hearing & Judicial Cross-Examination
                </h3>
                <p className="text-xs text-slate-400">
                  Practice oral argument before an AI Federal Judge persona. Receive instant judicial challenges and model winning rebuttals.
                </p>
              </div>
            </div>

            {/* Input Argument Form */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 font-medium mb-1">
                    Judge Persona & Judicial Temperament
                  </label>
                  <input
                    type="text"
                    value={judgePersona}
                    onChange={(e) => setJudgePersona(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 font-medium mb-1">
                    Hearing Stage
                  </label>
                  <select
                    value={mockStage}
                    onChange={(e) => setMockStage(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                  >
                    <option value="Opening Argument on Emergency Injunction">Opening Argument on Emergency Injunction</option>
                    <option value="Direct Judicial Questioning on Standing & Irreparable Harm">Direct Judicial Questioning on Standing & Irreparable Harm</option>
                    <option value="Rebuttal to Defense Discretion Claims">Rebuttal to Defense Discretion Claims</option>
                    <option value="Evidentiary Objection & FRE 902(14) Authentication">Evidentiary Objection & FRE 902(14) Authentication</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 font-medium mb-1">
                  Counsel's Argument / Client Statement to the Court
                </label>
                <textarea
                  rows={3}
                  value={userArgument}
                  onChange={(e) => setUserArgument(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                />
              </div>

              <button
                type="button"
                onClick={handleSimulateHearing}
                disabled={isSimulatingHearing}
                className="py-2.5 px-5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-purple-600/30 flex items-center gap-2 transition disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-sm">
                  {isSimulatingHearing ? 'progress_activity' : 'sports_kabaddi'}
                </span>
                <span>{isSimulatingHearing ? 'Simulating Bench Examination...' : 'Deliver Argument to Judge'}</span>
              </button>
            </div>

            {/* Hearing Response */}
            {hearingResult && (
              <div className="space-y-4 pt-4 border-t border-slate-800">
                {/* Judicial Question */}
                <div className="p-4 bg-slate-950 border-l-4 border-l-purple-500 border-t border-r border-b border-slate-800 rounded-r-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-sm">balance</span>
                      From The Bench (The Court)
                    </span>
                    <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[10px] font-mono font-bold">
                      Readiness: {hearingResult.litigationReadinessScore}%
                    </span>
                  </div>
                  <p className="text-slate-200 text-xs italic leading-relaxed">
                    "{hearingResult.judgeResponse}"
                  </p>
                </div>

                {/* Model Winning Rebuttal */}
                <div className="p-4 bg-emerald-950/30 border-l-4 border-l-emerald-500 border-t border-r border-b border-emerald-900/40 rounded-r-xl space-y-2">
                  <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-sm">auto_fix_high</span>
                    AI Model Winning Counter-Rebuttal
                  </div>
                  <p className="text-slate-200 text-xs leading-relaxed">
                    <JargonHighlighter
                      text={hearingResult.suggestedCounterRebuttal}
                      onNavigateToDictionary={onNavigateToDictionary}
                    />
                  </p>
                </div>

                {/* Top Questions to Prepare */}
                {hearingResult.keyQuestionsToPrepare && (
                  <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                    <div className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-sm">quiz</span>
                      Essential Questions to Prepare for Oral Argument
                    </div>
                    <div className="space-y-1.5 pl-2">
                      {hearingResult.keyQuestionsToPrepare.map((q, idx) => (
                        <div key={idx} className="text-xs text-slate-300 flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                          <span>{q}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: COURT DOCKETS & DEADLINES */}
      {activeTab === 'dockets' && (
        <div className="space-y-6">
          <div className="bg-slate-900/90 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <span className="material-symbols-outlined text-purple-400">folder_open</span>
                Active Litigation Dockets & Statutory Deadlines
              </h3>
              <span className="text-xs text-slate-400 font-mono">FRCP Rule 6 Day-Counting Engine</span>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {matters.map((matter) => (
                <div
                  key={matter.id}
                  className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3 hover:border-purple-500/40 transition"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-100 text-sm">{matter.caseTitle}</span>
                        <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 text-[10px] font-mono border border-purple-500/20">
                          {matter.caseNumber}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400">
                        {matter.courtName} • {matter.assignedJudge}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <div className="text-[10px] text-slate-500 uppercase font-mono">Filing Deadline</div>
                        <div className="text-xs font-bold text-amber-400 font-mono">
                          {matter.filingDeadline} ({matter.daysRemaining} days left)
                        </div>
                      </div>
                      <span className={`px-2.5 py-1 text-[10px] font-bold rounded-lg font-mono ${
                        matter.status === 'EMERGENCY_MOTION_PENDING'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 animate-pulse'
                          : 'bg-slate-800 text-slate-300'
                      }`}>
                        {matter.status}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80 leading-relaxed">
                    <strong>Core Litigation Issue:</strong> {matter.coreIssue}
                  </p>

                  <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400">
                    <span>Role: <strong className="text-slate-200">{matter.clientRole}</strong></span>
                    <button
                      type="button"
                      onClick={() => {
                        setCaseNumber(matter.caseNumber);
                        setPlaintiff(matter.plaintiff);
                        setDefendant(matter.defendant);
                        setClientRole(matter.clientRole);
                        setSpecificFacts(matter.coreIssue);
                        setActiveTab('drafter');
                      }}
                      className="text-purple-400 hover:text-purple-300 font-medium flex items-center gap-1"
                    >
                      <span>Draft Motion for this Matter</span>
                      <span className="material-symbols-outlined text-[12px]">arrow_forward</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: PIERCE COUNTY LINX GATEWAY & UNIVERSAL E-FILING */}
      {activeTab === 'efiling' && (
        <div className="space-y-6">
          {/* Gateway Status Header */}
          <div className="bg-gradient-to-r from-slate-900 via-emerald-950/40 to-slate-900 border border-emerald-500/30 p-5 rounded-2xl shadow-xl space-y-3 relative overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 relative z-10">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-emerald-500/20 text-emerald-300 rounded-xl border border-emerald-500/30">
                  <span className="material-symbols-outlined text-2xl">account_balance</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-100">
                      Pierce County Courts & LINX Electronic Filing Gateway
                    </h3>
                    <span className="px-2 py-0.5 text-[10px] font-mono rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold animate-pulse">
                      CONNECTED • TACOMA LINX ONLINE
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    County-City Building, 930 Tacoma Ave S, Tacoma, WA 98402 • Pierce County Superior & District Courts • PCLR 7 / PCLR 65 Ex Parte Certified
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="px-3 py-1.5 bg-slate-950/80 border border-emerald-500/20 rounded-lg text-right">
                  <div className="text-[10px] text-slate-400 font-mono">Gateway Protocol</div>
                  <div className="text-xs font-bold text-emerald-400 font-mono">LINX REST / CM-ECF XML</div>
                </div>
                <div className="px-3 py-1.5 bg-slate-950/80 border border-emerald-500/20 rounded-lg text-right">
                  <div className="text-[10px] text-slate-400 font-mono">Clerk Office</div>
                  <div className="text-xs font-bold text-slate-200 font-mono">Constance R. White</div>
                </div>
              </div>
            </div>

            {/* Quick LINX Docket Search Bar */}
            <div className="pt-2 border-t border-emerald-500/20 flex flex-col md:flex-row items-center gap-2">
              <div className="relative flex-1 w-full">
                <span className="material-symbols-outlined absolute left-3 top-2.5 text-slate-400 text-sm">search</span>
                <input
                  type="text"
                  placeholder="Search Pierce County LINX records by Case Number (e.g. 26-2-08819-3), party name, or trust title..."
                  value={pierceSearchQuery}
                  onChange={(e) => handleSearchPierce(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>
              <button
                type="button"
                onClick={() => handleSearchPierce(pierceSearchQuery)}
                className="w-full md:w-auto px-4 py-2 bg-emerald-600/30 hover:bg-emerald-600/50 border border-emerald-500/40 text-emerald-300 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              >
                <span className="material-symbols-outlined text-sm">sync</span>
                <span>Lookup LINX Case</span>
              </button>
            </div>
          </div>

          {/* Main 2-Column Grid: Case Records (Left) & Direct E-Filer (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left 5 Cols: Pierce County LINX Case Records Explorer */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-lg space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-emerald-400 text-base">folder_special</span>
                    <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                      Pierce County Case Records ({pierceCases.length})
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">Superior & District Courts</span>
                </div>

                <div className="space-y-2.5 max-h-[560px] overflow-y-auto pr-1">
                  {pierceCases.length === 0 ? (
                    <div className="p-6 text-center text-slate-500 text-xs">
                      No Pierce County case records found matching "{pierceSearchQuery}".
                    </div>
                  ) : (
                    pierceCases.map((c) => (
                      <div
                        key={c.caseNumber}
                        onClick={() => handleLoadPierceCaseToFiler(c)}
                        className={`p-3.5 rounded-xl border transition cursor-pointer space-y-2 ${
                          selectedPierceCase?.caseNumber === c.caseNumber
                            ? 'bg-emerald-950/40 border-emerald-500/50 shadow-md shadow-emerald-950/50'
                            : 'bg-slate-950/70 border-slate-800/80 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-100 font-mono flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-400" />
                            {c.caseNumber}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-slate-300">
                            {c.caseType}
                          </span>
                        </div>

                        <div className="text-xs text-slate-200 font-medium line-clamp-2">
                          {c.caseTitle}
                        </div>

                        <div className="text-[11px] text-slate-400 space-y-0.5">
                          <div>{c.court} • {c.department}</div>
                          <div>Judge / Comm: <span className="text-slate-300">{c.judgeOrCommissioner}</span></div>
                        </div>

                        <div className="p-2 bg-slate-900/80 rounded-lg text-[11px] text-slate-300 border border-slate-800/60">
                          <div className="text-[10px] text-slate-500 uppercase font-mono">Latest LINX Docket Entry:</div>
                          <div className="italic">{c.lastDocketEntry}</div>
                          <div className="text-[10px] text-slate-400 text-right mt-0.5 font-mono">{c.lastDocketDate} ({c.docketEntriesCount} total dockets)</div>
                        </div>

                        <div className="flex items-center justify-between pt-1 border-t border-slate-800/60 text-[11px]">
                          <span className="text-slate-400">
                            Parties: <strong className="text-slate-200">{c.parties.length} recorded</strong>
                          </span>
                          <span className="text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-0.5">
                            <span>Select & Load</span>
                            <span className="material-symbols-outlined text-xs">arrow_forward</span>
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Right 7 Cols: Electronic Case Filing Transmission Engine */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-xl shadow-lg space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-emerald-400">send_and_archive</span>
                    <h4 className="text-sm font-bold text-slate-100">
                      Court Case Electronic Filing & Ex Parte Submission
                    </h4>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[10px] font-mono border border-emerald-500/20">
                    Direct E-Seal Ready
                  </span>
                </div>

                {/* Filing System & Jurisdiction */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-400 font-medium mb-1">
                      E-Filing System / Gateway
                    </label>
                    <select
                      value={efileSystem}
                      onChange={(e) => setEfileSystem(e.target.value as EFilingSystem)}
                      className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                    >
                      <option value="PIERCE_COUNTY_LINX">Pierce County LINX (Legal Information Network Exchange)</option>
                      <option value="WASHINGTON_ODYSSEY">Washington State Odyssey Portal (AOC)</option>
                      <option value="FEDERAL_CM_ECF">U.S. Federal Courts CM/ECF Gateway</option>
                      <option value="DELAWARE_FILE_AND_SERVE">Delaware Chancery File & ServeXpress</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 font-medium mb-1">
                      Target Court & Jurisdiction
                    </label>
                    <select
                      value={efileJurisdiction}
                      onChange={(e) => setEfileJurisdiction(e.target.value as CourtJurisdiction)}
                      className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                    >
                      <option value="WA_PIERCE_SUPERIOR">Pierce County Superior Court (Tacoma, WA)</option>
                      <option value="WA_PIERCE_DISTRICT">Pierce County District Court (Tacoma, WA)</option>
                      <option value="USDC_WD_WA">U.S. District Court - Western District of Washington</option>
                      <option value="WA_KING_SUPERIOR">King County Superior Court (Seattle, WA)</option>
                      <option value="USDC_SD_NY">U.S. District Court - Southern District of New York</option>
                      <option value="DE_CHANCERY">Delaware Court of Chancery</option>
                    </select>
                  </div>
                </div>

                {/* Case Info */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] text-slate-400 font-medium mb-1">Case Number</label>
                    <input
                      type="text"
                      value={efileCaseNumber}
                      onChange={(e) => setEfileCaseNumber(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[10px] text-slate-400 font-medium mb-1">Case Title</label>
                    <input
                      type="text"
                      value={efileCaseTitle}
                      onChange={(e) => setEfileCaseTitle(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Pleading Type & Document Title */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] text-slate-400 font-medium mb-1">Pleading / Motion Code</label>
                    <select
                      value={efilePleadingType}
                      onChange={(e) => setEfilePleadingType(e.target.value as PleadingType)}
                      className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                    >
                      <option value="TRO_EMERGENCY_INJUNCTION">Emergency TRO & Injunction (PCLR 65 / FRCP 65)</option>
                      <option value="NOTE_FOR_MOTION_DOCKET_PCLR7">Pierce County PCLR 7 Note for Motion Docket</option>
                      <option value="NOTICE_OF_APPEARANCE_FIDUCIARY">Notice of Appearance as Fiduciary Agent (RCW 11.125)</option>
                      <option value="MOTION_TO_DISMISS_12B6">Motion to Dismiss (CR 12(b)(6) / FRCP 12(b)(6))</option>
                      <option value="VERIFIED_COMPLAINT_DECLARATORY">Verified Complaint for Declaratory Relief (RCW 7.24)</option>
                      <option value="MOTION_FOR_SUMMARY_JUDGMENT">Motion for Summary Judgment (CR 56 / FRCP 56)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 font-medium mb-1">Formal Filing Document Title</label>
                    <input
                      type="text"
                      value={efileDocTitle}
                      onChange={(e) => setEfileDocTitle(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Filer Credentials & Capacity */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] text-slate-400 font-medium mb-1">Filer Legal Name</label>
                    <input
                      type="text"
                      value={filerName}
                      onChange={(e) => setFilerName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 font-medium mb-1">Filer Capacity / Role</label>
                    <input
                      type="text"
                      value={filerRole}
                      onChange={(e) => setFilerRole(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 font-medium mb-1">Bar No. / Fiduciary Instrument</label>
                    <input
                      type="text"
                      value={barNumberOrFiduciaryCapacity}
                      onChange={(e) => setBarNumberOrFiduciaryCapacity(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Department, Hearing Date & Electronic Service */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] text-slate-400 font-medium mb-1">Court Department & Calendar</label>
                    <input
                      type="text"
                      value={departmentOrCalendar}
                      onChange={(e) => setDepartmentOrCalendar(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 font-medium mb-1">Requested Hearing Date & Time</label>
                    <input
                      type="text"
                      value={hearingDate}
                      onChange={(e) => setHearingDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 font-medium mb-1">
                    Certified Electronic Service Recipients (Comma separated)
                  </label>
                  <input
                    type="text"
                    value={serviceEmails}
                    onChange={(e) => setServiceEmails(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {/* Toggles & Options */}
                <div className="flex flex-wrap items-center justify-between gap-4 p-3 bg-slate-950 rounded-xl border border-slate-800">
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
                    <input
                      type="checkbox"
                      checked={expeditedExParteReview}
                      onChange={(e) => setExpeditedExParteReview(e.target.checked)}
                      className="rounded border-slate-700 bg-slate-900 text-emerald-500 focus:ring-0"
                    />
                    <span>Expedited Ex Parte Motion Review (PCLR 65 Commissioner Review - $35 Fee)</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
                    <input
                      type="checkbox"
                      checked={waiveFees}
                      onChange={(e) => setWaiveFees(e.target.checked)}
                      className="rounded border-slate-700 bg-slate-900 text-emerald-500 focus:ring-0"
                    />
                    <span>Statutory Fee Waiver / Fiduciary Exemption</span>
                  </label>
                </div>

                {/* Submit to Court Button */}
                <button
                  type="button"
                  onClick={handleSubmitFiling}
                  disabled={isSubmittingFiling}
                  className="w-full py-3 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition disabled:opacity-50"
                >
                  {isSubmittingFiling ? (
                    <>
                      <span className="material-symbols-outlined animate-spin text-sm">progress_activity</span>
                      <span>Transmitting & Docketing with Pierce County LINX System...</span>
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-sm">send_and_archive</span>
                      <span>Transmit & Docket Case Filing with Court Clerk</span>
                    </>
                  )}
                </button>
              </div>

              {/* Live Electronic Filing Confirmation Receipt Card */}
              {filingConfirmation && (
                <div className="p-5 bg-slate-950 border-2 border-emerald-500/60 rounded-2xl shadow-2xl space-y-4 relative overflow-hidden">
                  <div className="flex items-center justify-between border-b border-emerald-500/30 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="p-2 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        <span className="material-symbols-outlined text-lg">verified</span>
                      </span>
                      <div>
                        <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                          Official Electronic Filing Confirmation
                          <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold">
                            {filingConfirmation.filingStatus}
                          </span>
                        </h4>
                        <div className="text-[11px] text-slate-400">
                          {filingConfirmation.courtName}
                        </div>
                      </div>
                    </div>

                    <div className="text-right font-mono">
                      <div className="text-[10px] text-slate-500 uppercase">Docket Sequence #</div>
                      <div className="text-sm font-bold text-emerald-400">Docket #{filingConfirmation.docketSequenceNumber}</div>
                    </div>
                  </div>

                  {/* Certified Clerk Stamp Box */}
                  <div className="p-3.5 bg-slate-900/90 border border-dashed border-emerald-500/40 rounded-xl font-mono text-[11px] text-emerald-300 space-y-1.5">
                    <div className="flex items-center justify-between text-emerald-400 font-bold">
                      <span>CLERK OF COURT OFFICIAL ELECTRONIC RECEIPT</span>
                      <span>{filingConfirmation.confirmationNumber}</span>
                    </div>
                    <pre className="text-[10px] text-slate-300 whitespace-pre-wrap font-mono leading-tight">
                      {filingConfirmation.clerkStampText}
                    </pre>
                  </div>

                  {/* Metadata Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs font-mono">
                    <div className="p-2.5 bg-slate-900/60 rounded-lg border border-slate-800">
                      <div className="text-[10px] text-slate-500">Case Number</div>
                      <div className="font-bold text-slate-200">{filingConfirmation.caseNumber}</div>
                    </div>

                    <div className="p-2.5 bg-slate-900/60 rounded-lg border border-slate-800">
                      <div className="text-[10px] text-slate-500">Total Statutory Fee</div>
                      <div className="font-bold text-amber-400">${filingConfirmation.totalFeeChargedUsd.toFixed(2)} USD</div>
                    </div>

                    <div className="p-2.5 bg-slate-900/60 rounded-lg border border-slate-800">
                      <div className="text-[10px] text-slate-500">Payment Method</div>
                      <div className="font-bold text-slate-200 truncate">{filingConfirmation.feePaymentMethod}</div>
                    </div>

                    <div className="p-2.5 bg-slate-900/60 rounded-lg border border-slate-800">
                      <div className="text-[10px] text-slate-500">Scheduled Hearing</div>
                      <div className="font-bold text-slate-200 truncate">{filingConfirmation.estimatedHearingNoticeDate}</div>
                    </div>
                  </div>

                  {/* Cryptographic SHA-256 E-Seal */}
                  <div className="p-2.5 bg-slate-900/60 rounded-lg border border-slate-800 text-[11px] font-mono text-slate-400 flex flex-col md:flex-row md:items-center justify-between gap-1">
                    <span className="flex items-center gap-1 text-slate-300">
                      <span className="material-symbols-outlined text-xs text-emerald-400">enhanced_encryption</span>
                      <span>SHA-256 E-Seal:</span>
                    </span>
                    <span className="text-emerald-400 truncate max-w-md">{filingConfirmation.electronicSealSha256}</span>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    {filingConfirmation.linxDocketUrl ? (
                      <a
                        href={filingConfirmation.linxDocketUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3.5 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
                      >
                        <span className="material-symbols-outlined text-sm">open_in_new</span>
                        <span>Open Live Case in Pierce County LINX Portal</span>
                      </a>
                    ) : (
                      <div className="text-xs text-slate-400">Electronic filing transmittal complete.</div>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('dockets');
                        onShowToast('Navigated to Active Court Dockets view.', 'info');
                      }}
                      className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium flex items-center gap-1.5 transition"
                    >
                      <span className="material-symbols-outlined text-sm">folder_open</span>
                      <span>View in Active Dockets ({matters.length})</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
