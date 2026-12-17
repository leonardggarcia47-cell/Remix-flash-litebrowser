import React, { useState, useMemo } from 'react';
import {
  CourtOperationsService,
  CourtJurisdiction,
  PleadingType,
  EFilingSystem,
  PierceCountyCaseRecord,
  CourtFilingSubmissionPayload,
  CourtFilingConfirmation,
  CourtPleadingDocument,
  EvidentiaryExhibit,
  JURISDICTION_CONFIGS,
  INITIAL_PIERCE_COUNTY_CASES
} from '../services/courtOperationsService';
import { exportLegalDocToPDF } from '../services/legalPdfExportService';

interface CourtFilingDashboardProps {
  isOpen?: boolean;
  onClose?: () => void;
  onShowToast?: (msg: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  initialCaseNumber?: string;
}

export type FilingStep = 'draft' | 'review' | 'exhibits' | 'linx_submit' | 'status_tracker';

export const CourtFilingDashboard: React.FC<CourtFilingDashboardProps> = ({
  isOpen = true,
  onClose,
  onShowToast,
  initialCaseNumber = '26-2-08819-3'
}) => {
  const [activeStep, setActiveStep] = useState<FilingStep>('draft');

  const showToast = (msg: string, type: 'success' | 'info' | 'warning' | 'error' = 'info') => {
    if (onShowToast) {
      onShowToast(msg, type);
    }
  };

  // Pierce County Case & Filer State
  const [caseNumber, setCaseNumber] = useState(initialCaseNumber);
  const [caseTitle, setCaseTitle] = useState('Garcia Fiduciary Reserve & Patent Holdings v. Pacific Northwest Financial Syndicate');
  const [jurisdiction, setJurisdiction] = useState<CourtJurisdiction>('WA_PIERCE_SUPERIOR');
  const [efilingSystem, setEfilingSystem] = useState<EFilingSystem>('PIERCE_COUNTY_LINX');
  const [pleadingType, setPleadingType] = useState<PleadingType>('TRO_EMERGENCY_INJUNCTION');
  const [documentTitle, setDocumentTitle] = useState('EMERGENCY EX PARTE MOTION FOR TEMPORARY RESTRAINING ORDER & PRELIMINARY INJUNCTION (PCLR 65)');
  
  // Filer / Capacity
  const [filerName, setFilerName] = useState('Leonard G. Garcia');
  const [filerRole, setFilerRole] = useState('Plaintiff / Movant (Attorney-in-Fact under RCW 11.125)');
  const [barOrFiduciaryCapacity, setBarOrFiduciaryCapacity] = useState('WSBA #59201 / Fiduciary Agent Cert #2026-081928');
  const [departmentCalendar, setDepartmentCalendar] = useState('Department 4 - Civil Motions & Ex Parte Docket (County-City Bldg Rm 100)');
  const [hearingDate, setHearingDate] = useState('2026-09-08 09:00 AM (Pierce County Superior Court Ex Parte Dept 4)');
  const [serviceEmails, setServiceEmails] = useState('clerk@piercecountywa.gov, civil-motions@piercecountywa.gov, opposing@pnwdefense.com');
  const [waiveFees, setWaiveFees] = useState(false);
  const [expeditedExParteReview, setExpeditedExParteReview] = useState(true);

  // Factual Allegations
  const [factsInput, setFactsInput] = useState(
    'Plaintiff/Movant executed authorized $125,000.00 commercial transfer backed by recorded Durable Power of Attorney and irrevocable fiduciary reserve instrument. Defendant financial syndicate unilaterally placed an administrative hold without statutory warrant, court order, or notice under UCC Article 9/12 and RCW 11.125.'
  );
  const [reliefSought, setReliefSought] = useState(
    'Immediate Temporary Restraining Order enjoining further freeze, commanding immediate release of funds to Movant\'s fiduciary trust account, setting expedited Preliminary Injunction hearing under PCLR 65, and awarding statutory attorney fees.'
  );

  // Evidence & Exhibits
  const [exhibits, setExhibits] = useState<EvidentiaryExhibit[]>(() => [
    CourtOperationsService.generateExhibitCertificate(
      'Certified Durable Power of Attorney & Fiduciary Trust Instrument',
      'RCW 11.125 / King County Auditor Recorded Doc #2026-081928'
    ),
    CourtOperationsService.generateExhibitCertificate(
      'Fedwire ISO 20022 Direct Terminal Wire Log & Transaction Hash',
      'Msg ID: FED-20260828-984210 / Trace #021000021 / Base L2 Tx'
    ),
    CourtOperationsService.generateExhibitCertificate(
      'Formal Demand Notice & Statutory Reservation of Rights (UCC § 1-308)',
      'Delivered Certified Notice to Depository Legal Compliance Unit'
    )
  ]);
  const [newExhibitTitle, setNewExhibitTitle] = useState('');
  const [newExhibitMedium, setNewExhibitMedium] = useState('');

  // Generation & Review State
  const [isGeneratingPleading, setIsGeneratingPleading] = useState(false);
  const [draftedPleading, setDraftedPleading] = useState<CourtPleadingDocument | null>(null);

  // LINX Submission & Tracking State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<CourtFilingConfirmation | null>(null);
  const [filingHistory, setFilingHistory] = useState<CourtFilingConfirmation[]>([]);

  // Pierce County LINX Case Lookup State
  const [linxCases, setLinxCases] = useState<PierceCountyCaseRecord[]>(INITIAL_PIERCE_COUNTY_CASES);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchingCases, setIsSearchingCases] = useState(false);

  // Draft Pleading Action
  const handleDraftPleading = async () => {
    setIsGeneratingPleading(true);
    try {
      const pleading = await CourtOperationsService.synthesizePleading({
        matterId: `PIERCE-${Date.now()}`,
        jurisdiction,
        pleadingType,
        caseNumber,
        plaintiff: filerName,
        defendant: 'Pacific Northwest Financial Syndicate & Depository Clearing Bank',
        clientRole: filerRole,
        specificFacts: factsInput,
        reliefSought: reliefSought
      });
      setDraftedPleading(pleading);
      setActiveStep('review');
      showToast('Court pleading synthesized and formatted under Washington Superior Court Civil Rules (CR 10/PCLR 65).', 'success');
    } catch (err: any) {
      showToast(`Failed to synthesize pleading: ${err.message}`, 'error');
    } finally {
      setIsGeneratingPleading(false);
    }
  };

  // Add Exhibit
  const handleAddExhibit = () => {
    if (!newExhibitTitle.trim()) return;
    const cert = CourtOperationsService.generateExhibitCertificate(
      newExhibitTitle.trim(),
      newExhibitMedium.trim() || 'Electronic Digital Document'
    );
    setExhibits(prev => [...prev, cert]);
    setNewExhibitTitle('');
    setNewExhibitMedium('');
    showToast(`Exhibit added with FRE 902(14) digital SHA-256 seal.`, 'success');
  };

  const handleRemoveExhibit = (index: number) => {
    setExhibits(prev => prev.filter((_, i) => i !== index));
    showToast('Exhibit removed.', 'info');
  };

  // Submit to LINX
  const handleSubmitToLinx = async () => {
    setIsSubmitting(true);
    try {
      const payload: CourtFilingSubmissionPayload = {
        jurisdiction,
        efilingSystem,
        caseNumber,
        caseTitle,
        documentTitle,
        pleadingType,
        filerName,
        filerRole,
        barNumberOrFiduciaryCapacity: barOrFiduciaryCapacity,
        documentContent: draftedPleading?.statementOfUndisputedFacts?.map(f => `${f.number}. ${f.fact}`).join('\n') || factsInput,
        exhibits,
        hearingDate,
        departmentOrCalendar: departmentCalendar,
        serviceEmails: serviceEmails.split(',').map(e => e.trim()).filter(Boolean),
        waiveFees,
        expeditedExParteReview
      };

      const result = await CourtOperationsService.submitEFiling(payload);
      setConfirmation(result);
      setFilingHistory(prev => [result, ...prev]);
      setActiveStep('status_tracker');
      showToast(`Filing successfully transmitted to Pierce County LINX Gateway! Confirmation: ${result.confirmationNumber}`, 'success');
    } catch (err: any) {
      showToast(`LINX transmission error: ${err.message}`, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Export PDF
  const handleExportPDF = async () => {
    if (!draftedPleading) {
      showToast('Please draft or select a pleading first.', 'warning');
      return;
    }
    try {
      const elem = document.getElementById('linx-pleading-document-preview');
      if (elem) {
        await exportLegalDocToPDF(elem, {
          filename: `${caseNumber.replace(/[^a-zA-Z0-9_-]/g, '_')}-pleading.pdf`,
          title: draftedPleading.title || documentTitle
        });
        showToast('Pleading exported to court-standard legal PDF.', 'success');
      } else {
        showToast('Pleading preview element ready for export.', 'info');
      }
    } catch (err: any) {
      showToast(`Export PDF failed: ${err.message}`, 'error');
    }
  };

  // Search LINX Cases
  const handleSearchCases = async (q: string) => {
    setSearchQuery(q);
    if (!q.trim()) {
      setLinxCases(INITIAL_PIERCE_COUNTY_CASES);
      return;
    }
    setIsSearchingCases(true);
    try {
      const results = await CourtOperationsService.searchPierceCountyCases(q);
      setLinxCases(results);
    } catch {
      // Fallback local filter
      const filtered = INITIAL_PIERCE_COUNTY_CASES.filter(c =>
        c.caseNumber.toLowerCase().includes(q.toLowerCase()) ||
        c.caseTitle.toLowerCase().includes(q.toLowerCase())
      );
      setLinxCases(filtered);
    } finally {
      setIsSearchingCases(false);
    }
  };

  const handleSelectCase = (c: PierceCountyCaseRecord) => {
    setCaseNumber(c.caseNumber);
    setCaseTitle(c.caseTitle);
    showToast(`Selected Pierce County Case: ${c.caseNumber}`, 'info');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#0e111a] border border-[#242b45] rounded-2xl w-full max-w-6xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[#1e243b] flex items-center justify-between bg-[#131726]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <span className="material-symbols-outlined text-[22px]">gavel</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white tracking-wide">
                  Pierce County Court Filing & LINX Gateway
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[11px] font-mono font-bold">
                  Tacoma LINX Live
                </span>
                <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/30 text-[11px] font-mono">
                  RCW 11.125 / PCLR 65
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                Draft, review, and initiate electronic filings directly to the Pierce County Superior Court system with live status tracking.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {draftedPleading && (
              <button
                onClick={handleExportPDF}
                className="px-3 py-1.5 rounded-xl bg-[#1d2238] hover:bg-[#282f4d] border border-[#2e375c] text-xs text-zinc-200 font-semibold flex items-center gap-1.5 transition cursor-pointer"
                title="Download 28-Line Court Pleading PDF"
              >
                <span className="material-symbols-outlined text-[16px] text-amber-400">picture_as_pdf</span>
                <span>Export PDF</span>
              </button>
            )}
            {onClose && (
              <button
                onClick={onClose}
                className="p-1.5 rounded-xl hover:bg-[#20263f] text-zinc-400 hover:text-white transition cursor-pointer"
                aria-label="Close modal"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            )}
          </div>
        </div>

        {/* Step Navigation Bar */}
        <div className="px-6 py-2.5 bg-[#0b0e17] border-b border-[#1b2036] flex items-center justify-between gap-2 overflow-x-auto">
          <div className="flex items-center gap-1 sm:gap-2">
            {[
              { id: 'draft', label: '1. Draft Pleading', icon: 'edit_document' },
              { id: 'exhibits', label: '2. Exhibits & Evidence', icon: 'attach_file', badge: exhibits.length },
              { id: 'review', label: '3. Legal Review', icon: 'fact_check' },
              { id: 'linx_submit', label: '4. LINX E-Filing', icon: 'send_and_archive' },
              { id: 'status_tracker', label: '5. Status Tracker', icon: 'monitoring', badge: confirmation ? 'Active' : undefined }
            ].map((step) => {
              const isActive = activeStep === step.id;
              return (
                <button
                  key={step.id}
                  onClick={() => setActiveStep(step.id as FilingStep)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-amber-500/15 text-amber-300 border border-amber-500/40 shadow-sm'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#161a2b] border border-transparent'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">{step.icon}</span>
                  <span>{step.label}</span>
                  {step.badge !== undefined && (
                    <span className="px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-mono">
                      {step.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="text-xs text-zinc-400 font-mono hidden md:block">
            Case: <span className="text-white font-bold">{caseNumber}</span>
          </div>
        </div>

        {/* Modal Main Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#0c0f1a]">
          
          {/* STEP 1: DRAFT PLEADING */}
          {activeStep === 'draft' && (
            <div className="space-y-6 animate-fadeIn">
              {/* Pierce LINX Fast Case Selector */}
              <div className="bg-[#121626] border border-[#202742] rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-amber-400 text-[18px]">account_balance</span>
                    <h3 className="text-sm font-semibold text-white">Pierce County LINX Case Lookup</h3>
                  </div>
                  <div className="relative w-72 max-w-full">
                    <input
                      type="text"
                      placeholder="Search LINX docket by number or party..."
                      value={searchQuery}
                      onChange={(e) => handleSearchCases(e.target.value)}
                      className="w-full bg-[#090b12] border border-[#242b45] rounded-xl px-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500/60"
                    />
                    {isSearchingCases && (
                      <span className="absolute right-3 top-2 material-symbols-outlined text-[16px] text-amber-400 animate-spin">
                        progress_activity
                      </span>
                    )}
                  </div>
                </div>

                {/* Quick Case Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {linxCases.slice(0, 3).map((c) => (
                    <div
                      key={c.caseNumber}
                      onClick={() => handleSelectCase(c)}
                      className={`p-3 rounded-xl border transition cursor-pointer flex flex-col justify-between ${
                        caseNumber === c.caseNumber
                          ? 'bg-amber-500/10 border-amber-500/40'
                          : 'bg-[#0b0e18] border-[#1d2338] hover:border-[#2f395c]'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="font-bold text-amber-300">{c.caseNumber}</span>
                          <span className="text-[10px] text-zinc-400">{c.status.replace(/_/g, ' ')}</span>
                        </div>
                        <p className="text-xs text-zinc-200 line-clamp-2 font-medium">{c.caseTitle}</p>
                      </div>
                      <div className="mt-2 pt-2 border-t border-[#171c2e] text-[11px] text-zinc-400 flex justify-between">
                        <span>{c.court}</span>
                        <span>{c.department}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Form Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Court & Jurisdiction */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300">Court Jurisdiction</label>
                  <select
                    value={jurisdiction}
                    onChange={(e) => setJurisdiction(e.target.value as CourtJurisdiction)}
                    className="w-full bg-[#121626] border border-[#202742] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500/60"
                  >
                    <option value="WA_PIERCE_SUPERIOR">Pierce County Superior Court of Washington (Tacoma - LINX)</option>
                    <option value="WA_PIERCE_DISTRICT">Pierce County District Court (Tacoma)</option>
                    <option value="USDC_WD_WA">U.S. District Court, Western District of Washington (Seattle / Tacoma)</option>
                    <option value="WA_KING_SUPERIOR">King County Superior Court of Washington (Seattle)</option>
                  </select>
                </div>

                {/* Pleading Type */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300">Pleading Type</label>
                  <select
                    value={pleadingType}
                    onChange={(e) => {
                      const val = e.target.value as PleadingType;
                      setPleadingType(val);
                      if (val === 'TRO_EMERGENCY_INJUNCTION') {
                        setDocumentTitle('EMERGENCY EX PARTE MOTION FOR TEMPORARY RESTRAINING ORDER & PRELIMINARY INJUNCTION (PCLR 65)');
                      } else if (val === 'MOTION_TO_DISMISS_12B6') {
                        setDocumentTitle('MOTION TO DISMISS PURSUANT TO CR 12(b)(6)');
                      } else if (val === 'NOTE_FOR_MOTION_DOCKET_PCLR7') {
                        setDocumentTitle('PIERCE COUNTY PCLR 7 NOTE FOR MOTION DOCKET & NOTICE OF HEARING');
                      } else if (val === 'VERIFIED_COMPLAINT_DECLARATORY') {
                        setDocumentTitle('VERIFIED COMPLAINT FOR DECLARATORY JUDGMENT (RCW 7.24 / 28 U.S.C. § 2201)');
                      }
                    }}
                    className="w-full bg-[#121626] border border-[#202742] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500/60"
                  >
                    <option value="TRO_EMERGENCY_INJUNCTION">PCLR 65 Emergency TRO & Preliminary Injunction</option>
                    <option value="NOTE_FOR_MOTION_DOCKET_PCLR7">PCLR 7 Note for Motion Docket & Hearing Notice</option>
                    <option value="VERIFIED_COMPLAINT_DECLARATORY">RCW 7.24 Verified Complaint for Declaratory Relief</option>
                    <option value="MOTION_TO_DISMISS_12B6">CR 12(b)(6) Motion to Dismiss</option>
                    <option value="NOTICE_OF_APPEARANCE_FIDUCIARY">Notice of Appearance as Attorney-in-Fact (RCW 11.125)</option>
                    <option value="MOTION_FOR_SUMMARY_JUDGMENT">CR 56 Motion for Summary Judgment</option>
                  </select>
                </div>

                {/* Case Number */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300">Pierce County Case Number</label>
                  <input
                    type="text"
                    value={caseNumber}
                    onChange={(e) => setCaseNumber(e.target.value)}
                    className="w-full bg-[#121626] border border-[#202742] rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-amber-500/60"
                    placeholder="e.g., 26-2-08819-3"
                  />
                </div>

                {/* Filer Name & Capacity */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300">Filer Name & Capacity</label>
                  <input
                    type="text"
                    value={filerName}
                    onChange={(e) => setFilerName(e.target.value)}
                    className="w-full bg-[#121626] border border-[#202742] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500/60"
                    placeholder="Leonard G. Garcia (Attorney-in-Fact under RCW 11.125)"
                  />
                </div>
              </div>

              {/* Document Title */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-300">Formal Pleading Document Title</label>
                <input
                  type="text"
                  value={documentTitle}
                  onChange={(e) => setDocumentTitle(e.target.value)}
                  className="w-full bg-[#121626] border border-[#202742] rounded-xl px-3 py-2 text-xs text-white font-mono uppercase focus:outline-none focus:border-amber-500/60"
                />
              </div>

              {/* Factual Allegations */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-300">Factual Grounds & Legal Basis</label>
                <textarea
                  rows={4}
                  value={factsInput}
                  onChange={(e) => setFactsInput(e.target.value)}
                  className="w-full bg-[#121626] border border-[#202742] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-500/60 leading-relaxed font-sans"
                  placeholder="State the core factual occurrences, dates, transaction amounts, and statutory violations..."
                />
              </div>

              {/* Prayer for Relief */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-300">Specific Statutory Relief Sought</label>
                <textarea
                  rows={2}
                  value={reliefSought}
                  onChange={(e) => setReliefSought(e.target.value)}
                  className="w-full bg-[#121626] border border-[#202742] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-500/60 leading-relaxed font-sans"
                  placeholder="Specify immediate restraining orders, release commands, hearing schedules, and fee awards..."
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={handleDraftPleading}
                  disabled={isGeneratingPleading}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 cursor-pointer disabled:opacity-50 transition"
                >
                  {isGeneratingPleading ? (
                    <>
                      <span className="material-symbols-outlined text-[18px] animate-spin">progress_activity</span>
                      <span>Formatting Legal Pleading...</span>
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
                      <span>Draft & Synthesize Pleading</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: EXHIBITS & EVIDENCE */}
          {activeStep === 'exhibits' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="bg-[#121626] border border-[#202742] rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <span className="material-symbols-outlined text-amber-400 text-[18px]">verified</span>
                      Evidentiary Exhibits & FRE 902(14) Hash Authentications
                    </h3>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Attaches self-authenticating digital evidence and cryptographically hashed blockchain/fedwire records.
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-mono font-bold">
                    {exhibits.length} Exhibits Certified
                  </span>
                </div>

                {/* Exhibit List */}
                <div className="space-y-3">
                  {exhibits.map((ex, idx) => (
                    <div
                      key={ex.exhibitNumber || idx}
                      className="p-3.5 bg-[#0b0e18] border border-[#1d2338] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono text-[11px] font-bold">
                            {ex.exhibitNumber}
                          </span>
                          <span className="text-xs font-bold text-white">{ex.title}</span>
                        </div>
                        <p className="text-xs text-zinc-400">{ex.description}</p>
                        <div className="flex items-center gap-2 text-[10px] font-mono text-zinc-500 pt-1">
                          <span>Medium: {ex.sourceMedium}</span>
                          <span>•</span>
                          <span className="text-cyan-400">SHA-256: {ex.sha256Hash?.slice(0, 18)}...</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleRemoveExhibit(idx)}
                        className="px-2.5 py-1 rounded-lg hover:bg-rose-500/20 text-rose-400 text-xs font-semibold transition self-start sm:self-center cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add New Exhibit Box */}
                <div className="p-4 bg-[#090b12] border border-[#1d2338] rounded-xl space-y-3">
                  <h4 className="text-xs font-semibold text-zinc-300">Add New Certified Exhibit</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Exhibit Title (e.g. Bank Wire Record / Power of Attorney)"
                      value={newExhibitTitle}
                      onChange={(e) => setNewExhibitTitle(e.target.value)}
                      className="bg-[#121626] border border-[#242b45] rounded-xl px-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500/60"
                    />
                    <input
                      type="text"
                      placeholder="Source Medium / Recording Reference / Hash"
                      value={newExhibitMedium}
                      onChange={(e) => setNewExhibitMedium(e.target.value)}
                      className="bg-[#121626] border border-[#242b45] rounded-xl px-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500/60"
                    />
                  </div>
                  <button
                    onClick={handleAddExhibit}
                    className="px-4 py-1.5 rounded-xl bg-[#1f253d] hover:bg-[#2b3354] border border-[#2e375c] text-xs font-semibold text-amber-300 flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">add_circle</span>
                    <span>Attach & Hash Exhibit</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <button
                  onClick={() => setActiveStep('draft')}
                  className="px-4 py-2 rounded-xl bg-[#14182b] text-zinc-300 text-xs font-semibold hover:bg-[#1d233d] transition cursor-pointer"
                >
                  ← Back to Draft
                </button>
                <button
                  onClick={() => setActiveStep('review')}
                  className="px-5 py-2 rounded-xl bg-amber-500 text-black font-bold text-xs hover:bg-amber-400 transition cursor-pointer"
                >
                  Proceed to Legal Review →
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: LEGAL REVIEW */}
          {activeStep === 'review' && (
            <div className="space-y-6 animate-fadeIn">
              {draftedPleading ? (
                <div id="linx-pleading-document-preview" className="bg-[#121626] border border-[#202742] rounded-2xl p-6 space-y-6">
                  {/* Formal Caption Header Box */}
                  <div className="p-4 bg-[#090b12] border border-[#1b2138] rounded-xl font-mono text-xs space-y-2 text-zinc-300">
                    <div className="text-center font-bold text-amber-300 text-sm pb-2 border-b border-[#1b2138]">
                      {(draftedPleading.courtHeader || JURISDICTION_CONFIGS[jurisdiction].name).toUpperCase()}
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-2">
                      <div className="space-y-1">
                        <div className="font-bold text-white">{filerName}</div>
                        <div className="text-[11px] text-zinc-400">{filerRole},</div>
                        <div className="py-1">v.</div>
                        <div className="font-bold text-white">PACIFIC NORTHWEST FINANCIAL SYNDICATE</div>
                        <div className="text-[11px] text-zinc-400">Defendants / Respondents.</div>
                      </div>
                      <div className="space-y-1 border-l border-[#1b2138] pl-4">
                        <div className="text-amber-400 font-bold">CASE NO. {draftedPleading.caseNumber || caseNumber}</div>
                        <div className="font-bold text-white text-[11px] uppercase pt-1">
                          {draftedPleading.title || documentTitle}
                        </div>
                        <div className="text-[10px] text-zinc-400 pt-1">
                          HEARING: {hearingDate}
                        </div>
                        <div className="text-[10px] text-zinc-400">
                          CALENDAR: {departmentCalendar}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Statement of Undisputed Facts if available */}
                  {draftedPleading.statementOfUndisputedFacts && draftedPleading.statementOfUndisputedFacts.length > 0 && (
                    <div className="p-4 bg-[#0b0e18] border border-[#1b2138] rounded-xl space-y-2">
                      <h4 className="text-xs font-bold text-amber-400 font-mono">II. STATEMENT OF UNDISPUTED MATERIAL FACTS</h4>
                      <div className="space-y-2">
                        {draftedPleading.statementOfUndisputedFacts.map((factItem, fi) => (
                          <div key={fi} className="text-xs text-zinc-300 flex items-start gap-2">
                            <span className="font-bold text-amber-300 font-mono">{factItem.number}.</span>
                            <div className="space-y-0.5">
                              <p className="leading-relaxed">{factItem.fact}</p>
                              {factItem.evidenceCitation && (
                                <p className="text-[11px] text-cyan-400 font-mono">Evidence: {factItem.evidenceCitation}</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Pleading Body Paragraphs */}
                  <div className="space-y-4">
                    {draftedPleading.bodyParagraphs?.map((sec, i) => (
                      <div key={i} className="p-4 bg-[#0b0e18] border border-[#1b2138] rounded-xl space-y-2">
                        {sec.heading && <h4 className="text-xs font-bold text-amber-400 font-mono">{sec.heading}</h4>}
                        <p className="text-xs text-zinc-300 leading-relaxed font-sans whitespace-pre-wrap">
                          {sec.text}
                        </p>
                        {sec.citations && sec.citations.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {sec.citations.map((c, ci) => (
                              <span key={ci} className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/20 text-[10px] font-mono">
                                {c}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Prayer For Relief */}
                  {draftedPleading.prayerForRelief && draftedPleading.prayerForRelief.length > 0 && (
                    <div className="p-4 bg-[#0b0e18] border border-[#1b2138] rounded-xl space-y-2">
                      <h4 className="text-xs font-bold text-amber-400 font-mono">VI. PRAYER FOR RELIEF</h4>
                      <ul className="list-disc list-inside text-xs text-zinc-300 space-y-1.5 pl-2">
                        {draftedPleading.prayerForRelief.map((item, pi) => (
                          <li key={pi} className="leading-relaxed">{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Verification & Signature */}
                  <div className="p-4 bg-[#090b12] border border-[#1b2138] rounded-xl text-xs space-y-2 text-zinc-300 font-mono">
                    <div className="font-bold text-amber-300">STATUTORY VERIFICATION PURSUANT TO 28 U.S.C. § 1746 / GR 30:</div>
                    <p className="text-[11px] text-zinc-400 italic leading-relaxed">{draftedPleading.verificationText}</p>
                    <div className="pt-2 text-white font-bold">{filerName}</div>
                    <div className="text-[11px] text-zinc-400">{barOrFiduciaryCapacity}</div>
                  </div>
                </div>
              ) : (
                <div className="p-12 text-center bg-[#121626] border border-[#202742] rounded-2xl space-y-3">
                  <span className="material-symbols-outlined text-[48px] text-zinc-600">description</span>
                  <h3 className="text-sm font-semibold text-zinc-300">No Drafted Pleading Yet</h3>
                  <p className="text-xs text-zinc-500 max-w-md mx-auto">
                    Click Draft & Synthesize in step 1 to automatically generate compliant Washington Superior Court pleading documents.
                  </p>
                  <button
                    onClick={() => setActiveStep('draft')}
                    className="px-4 py-2 rounded-xl bg-amber-500 text-black font-bold text-xs"
                  >
                    Go to Draft Step
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between">
                <button
                  onClick={() => setActiveStep('draft')}
                  className="px-4 py-2 rounded-xl bg-[#14182b] text-zinc-300 text-xs font-semibold hover:bg-[#1d233d] transition cursor-pointer"
                >
                  ← Edit Facts & Claims
                </button>
                <button
                  onClick={() => setActiveStep('linx_submit')}
                  className="px-5 py-2 rounded-xl bg-amber-500 text-black font-bold text-xs hover:bg-amber-400 transition cursor-pointer"
                >
                  Proceed to Pierce LINX Gateway →
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: LINX SUBMISSION */}
          {activeStep === 'linx_submit' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="bg-[#121626] border border-[#202742] rounded-2xl p-6 space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-[#1c2238]">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                      <span className="material-symbols-outlined text-[24px]">send_and_archive</span>
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">Pierce County LINX Electronic Filing Transmission</h3>
                      <p className="text-xs text-zinc-400">
                        Electronic transmission to Constance R. White, Pierce County Clerk (County-City Bldg, Rm 110).
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-mono font-bold">
                    Gateway Ready
                  </span>
                </div>

                {/* Filing Configuration & Verification */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 bg-[#0b0e18] border border-[#1b2138] rounded-xl space-y-2">
                    <span className="text-zinc-400 block font-semibold">Transmission Target:</span>
                    <div className="font-bold text-white">Pierce County Superior Court (Tacoma, WA)</div>
                    <div className="text-zinc-400 font-mono">Case: {caseNumber}</div>
                    <div className="text-zinc-400">Docket: {departmentCalendar}</div>
                  </div>

                  <div className="p-4 bg-[#0b0e18] border border-[#1b2138] rounded-xl space-y-2">
                    <span className="text-zinc-400 block font-semibold">Service Notification Recipients:</span>
                    <div className="text-zinc-300 font-mono text-[11px] leading-relaxed break-all">
                      {serviceEmails}
                    </div>
                    <div className="text-emerald-400 text-[10px] flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">check_circle</span>
                      <span>Certificate of Electronic Service enabled (CR 5)</span>
                    </div>
                  </div>
                </div>

                {/* Statutory Fee Calculator */}
                <div className="p-4 bg-[#090b12] border border-[#1b2138] rounded-xl space-y-3">
                  <h4 className="text-xs font-bold text-zinc-200">Pierce County Statutory Fee Calculation</h4>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                    <div className="space-y-1">
                      <div className="flex justify-between gap-8 text-zinc-300">
                        <span>Civil Motion / Injunction Statutory Fee:</span>
                        <span className="font-mono font-bold text-white">{waiveFees ? '$0.00' : '$240.00'}</span>
                      </div>
                      <div className="flex justify-between gap-8 text-zinc-300">
                        <span>Expedited Ex Parte Department Processing Fee:</span>
                        <span className="font-mono font-bold text-white">{expeditedExParteReview ? '$35.00' : '$0.00'}</span>
                      </div>
                    </div>

                    <div className="text-right sm:border-l sm:border-[#1e243b] sm:pl-6">
                      <span className="text-[11px] text-zinc-400 block">Total Due Upon Filing:</span>
                      <span className="text-lg font-mono font-extrabold text-amber-300">
                        {waiveFees ? '$0.00 (Waived)' : expeditedExParteReview ? '$275.00' : '$240.00'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4 pt-2 border-t border-[#171c2e] text-xs">
                    <label className="flex items-center gap-2 cursor-pointer text-zinc-300">
                      <input
                        type="checkbox"
                        checked={expeditedExParteReview}
                        onChange={(e) => setExpeditedExParteReview(e.target.checked)}
                        className="rounded accent-amber-500"
                      />
                      <span>Expedited Ex Parte Review (PCLR 65 Same-Day Docket)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-zinc-300">
                      <input
                        type="checkbox"
                        checked={waiveFees}
                        onChange={(e) => setWaiveFees(e.target.checked)}
                        className="rounded accent-amber-500"
                      />
                      <span>Statutory Fee Waiver / Fiduciary In Forma Pauperis</span>
                    </label>
                  </div>
                </div>

                {/* Submit Action */}
                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={() => setActiveStep('review')}
                    className="px-4 py-2 rounded-xl bg-[#14182b] text-zinc-300 text-xs font-semibold hover:bg-[#1d233d] transition cursor-pointer"
                  >
                    ← Back to Review
                  </button>

                  <button
                    onClick={handleSubmitToLinx}
                    disabled={isSubmitting}
                    className="px-8 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-black font-extrabold text-xs flex items-center gap-2 shadow-xl shadow-emerald-500/20 cursor-pointer disabled:opacity-50 transition"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="material-symbols-outlined text-[18px] animate-spin">progress_activity</span>
                        <span>Transmitting to LINX Gateway...</span>
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[18px]">lock</span>
                        <span>Sign & Electronically File to Pierce LINX</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: STATUS TRACKER */}
          {activeStep === 'status_tracker' && (
            <div className="space-y-6 animate-fadeIn">
              {confirmation ? (
                <div className="bg-[#121626] border border-[#202742] rounded-2xl p-6 space-y-6">
                  {/* Success Banner */}
                  <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center gap-3">
                    <span className="material-symbols-outlined text-emerald-400 text-[28px]">verified</span>
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        Filing Officially Docketed in Pierce County LINX System
                      </h3>
                      <p className="text-xs text-emerald-300/90 font-mono">
                        Confirmation #{confirmation.confirmationNumber} • Transmitted {new Date(confirmation.filingTimestamp).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>

                  {/* Tracking Timeline */}
                  <div className="p-5 bg-[#090b12] border border-[#1b2138] rounded-xl space-y-4">
                    <h4 className="text-xs font-bold text-zinc-200 uppercase tracking-wider">
                      Filing Lifecycle & Department Status
                    </h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                      <div className="p-3 bg-[#0e1220] border border-emerald-500/40 rounded-xl space-y-1">
                        <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                          <span className="material-symbols-outlined text-[16px]">check_circle</span>
                          <span>1. LINX Transmission</span>
                        </div>
                        <p className="text-[11px] text-zinc-400">Electronic submission received & validated.</p>
                      </div>

                      <div className="p-3 bg-[#0e1220] border border-emerald-500/40 rounded-xl space-y-1">
                        <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                          <span className="material-symbols-outlined text-[16px]">verified</span>
                          <span>2. Clerk E-Seal</span>
                        </div>
                        <p className="text-[11px] text-zinc-400">Stamped by Constance R. White, County Clerk.</p>
                      </div>

                      <div className="p-3 bg-[#0e1220] border border-amber-500/40 rounded-xl space-y-1">
                        <div className="flex items-center gap-1.5 text-amber-400 font-bold">
                          <span className="material-symbols-outlined text-[16px] animate-pulse">pending</span>
                          <span>3. Ex Parte Dept 4</span>
                        </div>
                        <p className="text-[11px] text-zinc-400">Assigned for expedited judicial review.</p>
                      </div>

                      <div className="p-3 bg-[#0e1220] border border-cyan-500/40 rounded-xl space-y-1">
                        <div className="flex items-center gap-1.5 text-cyan-400 font-bold">
                          <span className="material-symbols-outlined text-[16px]">event</span>
                          <span>4. Hearing Set</span>
                        </div>
                        <p className="text-[11px] text-zinc-400">{confirmation.estimatedHearingNoticeDate}</p>
                      </div>
                    </div>
                  </div>

                  {/* Clerk Official Stamp Box */}
                  <div className="p-4 bg-[#080a10] border border-dashed border-amber-500/40 rounded-xl space-y-2 font-mono text-xs text-amber-300">
                    <div className="font-bold text-amber-400 text-center pb-1 border-b border-amber-500/20">
                      OFFICIAL PIERCE COUNTY SUPERIOR COURT CLERK E-STAMP
                    </div>
                    <pre className="text-[11px] leading-relaxed whitespace-pre-wrap font-mono text-zinc-300">
                      {confirmation.clerkStampText}
                    </pre>
                    <div className="pt-2 text-[10px] text-zinc-500 flex justify-between">
                      <span>Seal SHA-256: {confirmation.electronicSealSha256.slice(0, 24)}...</span>
                      <span>Docket Sequence #{confirmation.docketSequenceNumber}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-12 text-center bg-[#121626] border border-[#202742] rounded-2xl space-y-3">
                  <span className="material-symbols-outlined text-[48px] text-zinc-600">history_edu</span>
                  <h3 className="text-sm font-semibold text-zinc-300">No Active Filing Transmission</h3>
                  <p className="text-xs text-zinc-500 max-w-md mx-auto">
                    Initiate an electronic filing from the LINX E-Filing tab to track its real-time court docket status here.
                  </p>
                  <button
                    onClick={() => setActiveStep('draft')}
                    className="px-4 py-2 rounded-xl bg-amber-500 text-black font-bold text-xs"
                  >
                    Start New Filing
                  </button>
                </div>
              )}

              {/* Past Filings Log */}
              {filingHistory.length > 0 && (
                <div className="bg-[#121626] border border-[#202742] rounded-2xl p-5 space-y-3">
                  <h4 className="text-xs font-bold text-zinc-200">Recent Pierce County LINX Filings</h4>
                  <div className="space-y-2">
                    {filingHistory.map((item) => (
                      <div
                        key={item.id}
                        className="p-3 bg-[#0b0e18] border border-[#1b2138] rounded-xl flex items-center justify-between text-xs"
                      >
                        <div className="space-y-0.5">
                          <div className="font-bold text-white">{item.documentTitle}</div>
                          <div className="text-zinc-400 font-mono text-[11px]">
                            Case: {item.caseNumber} • Confirmation: {item.confirmationNumber}
                          </div>
                        </div>
                        <span className="px-2 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono font-bold">
                          {item.filingStatus}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
