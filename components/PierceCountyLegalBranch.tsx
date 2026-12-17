import React, { useState, useMemo } from 'react';
import {
  PierceCountyLocalRuleNode,
  PierceCountyJudgeOrCommissioner,
  PierceCountyDocketCalendar,
  PierceCountyFeeScheduleItem,
  PierceCountyLINXCaseDetail,
  PIERCE_COUNTY_LOCAL_RULES,
  PIERCE_COUNTY_BENCH,
  PIERCE_COUNTY_DOCKETS,
  PIERCE_COUNTY_FEES,
  SAMPLE_PIERCE_COUNTY_CASES
} from '../data/pierceCountyLegalData';
import {
  PierceCountyLegalEngine,
  PierceCountyPleadingDraftRequest,
  PierceCountyFilingChecklistResult
} from '../services/pierceCountyLegalEngine';
import { CourtOperationsService, CourtPleadingDocument, EvidentiaryExhibit } from '../services/courtOperationsService';
import { exportLegalDocToPDF } from '../services/legalPdfExportService';

interface PierceCountyLegalBranchProps {
  isOpen?: boolean;
  onClose?: () => void;
  onShowToast?: (msg: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  initialCaseNumber?: string;
}

export type PierceBranchTab = 'rules_explorer' | 'bench_roster' | 'dockets_calendar' | 'linx_lookup' | 'pleading_drafter' | 'fee_calculator';

export const PierceCountyLegalBranch: React.FC<PierceCountyLegalBranchProps> = ({
  isOpen = true,
  onClose,
  onShowToast,
  initialCaseNumber = '26-2-08819-3'
}) => {
  const [activeTab, setActiveTab] = useState<PierceBranchTab>('rules_explorer');

  const showToast = (msg: string, type: 'success' | 'info' | 'warning' | 'error' = 'info') => {
    if (onShowToast) {
      onShowToast(msg, type);
    }
  };

  // 1. Rules Search State
  const [ruleSearch, setRuleSearch] = useState('');
  const [ruleCategory, setRuleCategory] = useState<string>('ALL');
  const [selectedRule, setSelectedRule] = useState<PierceCountyLocalRuleNode>(PIERCE_COUNTY_LOCAL_RULES[0]);

  const filteredRules = useMemo(() => {
    return PierceCountyLegalEngine.searchRules(ruleSearch, ruleCategory);
  }, [ruleSearch, ruleCategory]);

  // 2. Bench & Judges State
  const [selectedJudge, setSelectedJudge] = useState<PierceCountyJudgeOrCommissioner>(PIERCE_COUNTY_BENCH[3]); // Dept 4

  // 3. LINX Case Lookup State
  const [linxQuery, setLinxQuery] = useState(initialCaseNumber);
  const [activeLINXCase, setActiveLINXCase] = useState<PierceCountyLINXCaseDetail | undefined>(() =>
    PierceCountyLegalEngine.lookupLINXCase(initialCaseNumber)
  );

  const handleLINXSearch = () => {
    const res = PierceCountyLegalEngine.lookupLINXCase(linxQuery);
    if (res) {
      setActiveLINXCase(res);
      showToast(`LINX Record found for ${res.caseNumber}: ${res.title}`, 'success');
    } else {
      showToast(`No local record found for "${linxQuery}". Loading simulated docket template.`, 'info');
      setActiveLINXCase({
        caseNumber: linxQuery,
        court: 'Pierce County Superior Court',
        caseType: 'Civil (2)',
        title: 'Matter of In Re Fiduciary Asset Allocation & Protection',
        filingDate: new Date().toISOString().split('T')[0],
        assignedDepartment: 'Department 4',
        judgeName: 'Hon. Gretchen Leanderson',
        status: 'Open / Active Litigation',
        docketEntries: [
          {
            seq: 1,
            date: new Date().toISOString().split('T')[0],
            subDocketCode: 'NOTEF',
            description: 'Note for Civil Motions Docket (PCLR 7)',
            filedBy: 'Petitioner / Fiduciary Agent',
            feePaid: '$0.00'
          }
        ],
        scheduledHearings: [
          {
            hearingDate: 'Next Friday at 9:00 AM',
            hearingType: 'Civil Motions Hearing',
            docket: 'Dept 4 Civil Motions',
            courtroom: 'Courtroom 2B',
            judge: 'Hon. Gretchen Leanderson'
          }
        ]
      });
    }
  };

  // 4. Pleading Drafter & Compliance State
  const [draftCaseNumber, setDraftCaseNumber] = useState('26-2-08819-3');
  const [draftCaseTitle, setDraftCaseTitle] = useState('Garcia Fiduciary Reserve & Patent Holdings v. Pacific Northwest Financial Syndicate');
  const [draftMotionType, setDraftMotionType] = useState<PierceCountyPleadingDraftRequest['motionType']>('PCLR_65_TRO');
  const [draftDepartment, setDraftDepartment] = useState<number | string>(4);
  const [draftJudge, setDraftJudge] = useState('Hon. Gretchen Leanderson');
  const [draftMovant, setDraftMovant] = useState('Leonard G. Garcia');
  const [draftMovantCapacity, setDraftMovantCapacity] = useState('Plaintiff / Movant (Attorney-in-Fact under RCW 11.125 & Fiduciary Trustee)');
  const [draftRespondent, setDraftRespondent] = useState('Pacific Northwest Financial Syndicate & Custodial Intermediaries');
  const [draftFacts, setDraftFacts] = useState(
    'Plaintiff/Movant executed authorized commercial transactions backed by authenticated Durable Power of Attorney (RCW 11.125) and irrevocable fiduciary reserve certificates. Defendant banking syndicate placed an unauthorized administrative lock without statutory warrant, court order, or UCC notice.'
  );
  const [draftRelief, setDraftRelief] = useState(
    'Immediate Ex Parte Temporary Restraining Order commanding release of frozen funds to fiduciary trust depository, enjoining further freeze, setting 14-day Show Cause hearing, and statutory fees.'
  );
  const [draftHearingDate, setDraftHearingDate] = useState('2026-09-08 09:00 AM (Dept 4 Room 2B)');
  const [draftExhibits, setDraftExhibits] = useState<EvidentiaryExhibit[]>([
    CourtOperationsService.generateExhibitCertificate(
      'Recorded Durable Power of Attorney & Fiduciary Certificate',
      'King & Pierce County Auditor Recorded Docs #2026-081928'
    ),
    CourtOperationsService.generateExhibitCertificate(
      'Bank Depository Lock Notice & ISO 20022 Transfer Telemetry',
      'Fedwire Transaction Trace Reference #FW-2026-9812401'
    )
  ]);

  const [generatedPleading, setGeneratedPleading] = useState<CourtPleadingDocument | null>(null);
  const [complianceResult, setComplianceResult] = useState<PierceCountyFilingChecklistResult | null>(null);

  const handleRunComplianceAudit = () => {
    const req: PierceCountyPleadingDraftRequest = {
      caseNumber: draftCaseNumber,
      caseTitle: draftCaseTitle,
      departmentNumber: draftDepartment,
      judgeName: draftJudge,
      motionType: draftMotionType,
      movantName: draftMovant,
      movantCapacity: draftMovantCapacity,
      respondentName: draftRespondent,
      factualBackground: draftFacts,
      specificReliefRequested: draftRelief,
      hearingDateStr: draftHearingDate,
      exhibits: draftExhibits,
      isExParteEmergency: draftMotionType === 'PCLR_65_TRO'
    };

    const audit = PierceCountyLegalEngine.auditFilingCompliance(req);
    const doc = PierceCountyLegalEngine.generatePierceCountyPleading(req);

    setComplianceResult(audit);
    setGeneratedPleading(doc);

    if (audit.isCompliant) {
      showToast(`PCLR Compliance Score: ${audit.score}/100 - Pleading Drafted & Verified`, 'success');
    } else {
      showToast(`Compliance Score: ${audit.score}/100 - Review Checklist for Deficiencies`, 'warning');
    }
  };

  // 5. Fee Calculator State
  const [selectedFees, setSelectedFees] = useState<string[]>(['FEE-EXPARTE-MOTION', 'FEE-LINX-CERT']);
  const [hasGR34Waiver, setHasGR34Waiver] = useState(false);

  const calculatedTotalFee = useMemo(() => {
    if (hasGR34Waiver) return 0;
    return selectedFees.reduce((acc, code) => {
      const item = PIERCE_COUNTY_FEES.find(f => f.code === code);
      return acc + (item ? item.amount : 0);
    }, 0);
  }, [selectedFees, hasGR34Waiver]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-[#0b0d17] border border-[#262c45] w-full max-w-7xl h-[92vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100 font-sans">
        
        {/* TOP HEADER */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#232738] bg-gradient-to-r from-[#111424] via-[#0f1220] to-[#111424]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-800 flex items-center justify-center text-white shadow-lg shadow-emerald-900/30 border border-emerald-400/30">
              <span className="material-symbols-outlined text-[24px]">account_balance</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold tracking-tight text-white flex items-center gap-2">
                  Pierce County AI Lawyer Legal Engine
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono">
                    Branch 1: Superior & District Court (LINX)
                  </span>
                </h2>
              </div>
              <p className="text-xs text-slate-400">
                Authoritative Pierce County Local Court Rules (PCLR), Judicial Department Roster, LINX Case Search & E-Filing Verification
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => showToast('LINX E-Portal Connection: ONLINE (County-City Bldg Room 100 Sync Active)', 'success')}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono rounded-lg bg-[#141828] border border-emerald-500/30 text-emerald-400 hover:bg-emerald-950/30 transition"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              LINX v4.8 Active
            </button>
            {onClose && (
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-[#1f2438] transition cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            )}
          </div>
        </div>

        {/* NAVIGATION TABS */}
        <div className="flex items-center px-6 border-b border-[#232738] bg-[#0c0e17] gap-2 overflow-x-auto py-2.5">
          {[
            { id: 'rules_explorer', label: 'Local Rules Explorer (PCLR)', icon: 'gavel', count: `${PIERCE_COUNTY_LOCAL_RULES.length} Rules` },
            { id: 'bench_roster', label: 'Judicial & Dept Roster', icon: 'badge', count: `${PIERCE_COUNTY_BENCH.length} Judges` },
            { id: 'dockets_calendar', label: 'Dockets & Motion Hours', icon: 'calendar_month', count: `${PIERCE_COUNTY_DOCKETS.length} Dockets` },
            { id: 'linx_lookup', label: 'LINX Case Registry', icon: 'search', count: 'Live Index' },
            { id: 'pleading_drafter', label: 'PCLR Pleading Generator & Audit', icon: 'edit_document', count: 'CR 65 / PCLR 7' },
            { id: 'fee_calculator', label: 'Court Fee & GR 34 Calculator', icon: 'payments', count: 'RCW 36.18' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as PierceBranchTab)}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-xl transition whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-emerald-600/30 to-teal-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#161928]'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">{tab.icon}</span>
              <span>{tab.label}</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/40 text-slate-400 border border-white/5 font-mono">
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* MAIN BODY AREA */}
        <div className="flex-1 overflow-hidden bg-[#090b12] p-6">
          
          {/* TAB 1: LOCAL RULES EXPLORER */}
          {activeTab === 'rules_explorer' && (
            <div className="h-full flex gap-6 overflow-hidden">
              {/* Rules List Left Column */}
              <div className="w-1/3 flex flex-col gap-3 bg-[#111424] border border-[#232738] rounded-xl p-4 overflow-hidden">
                <div className="flex flex-col gap-2">
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-2.5 text-slate-400 text-[18px]">search</span>
                    <input
                      type="text"
                      placeholder="Search PCLR, PCLCrR, PCLSPR rules..."
                      value={ruleSearch}
                      onChange={e => setRuleSearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-[#0a0c16] border border-[#262c45] rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div className="flex gap-1 overflow-x-auto pb-1">
                    {['ALL', 'Civil (PCLR)', 'Criminal (PCLCrR)', 'Special Proceedings / Probate (PCLSPR)', 'District Court (PCLARLJ)'].map(cat => (
                      <button
                        key={cat}
                        onClick={() => setRuleCategory(cat)}
                        className={`text-[10px] px-2.5 py-1 rounded-md font-medium whitespace-nowrap transition cursor-pointer ${
                          ruleCategory === cat
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-[#181c2e] text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {cat === 'ALL' ? 'All Rules' : cat.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto flex flex-col gap-2 pr-1">
                  {filteredRules.map(rule => (
                    <div
                      key={rule.ruleCode}
                      onClick={() => setSelectedRule(rule)}
                      className={`p-3 rounded-lg border transition cursor-pointer ${
                        selectedRule.ruleCode === rule.ruleCode
                          ? 'bg-emerald-950/30 border-emerald-500/50 text-white'
                          : 'bg-[#141828] border-[#22273d] text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono font-bold text-xs text-emerald-400">{rule.ruleCode}</span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-black/40 text-slate-400 font-mono">
                          {rule.category.split(' ')[0]}
                        </span>
                      </div>
                      <h4 className="text-xs font-semibold line-clamp-1">{rule.title}</h4>
                      <p className="text-[11px] text-slate-400 line-clamp-2 mt-1">{rule.summary}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Rule Detail Right Column */}
              <div className="flex-1 bg-[#111424] border border-[#232738] rounded-xl p-6 overflow-y-auto flex flex-col gap-5">
                <div className="flex items-start justify-between border-b border-[#232738] pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 font-mono font-bold text-sm border border-emerald-500/30">
                        {selectedRule.ruleCode}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">{selectedRule.category}</span>
                    </div>
                    <h3 className="text-lg font-bold text-white mt-2">{selectedRule.title}</h3>
                    <p className="text-xs text-amber-400/90 font-mono mt-1">Cross-References: {selectedRule.statutoryCrossReference}</p>
                  </div>
                  <button
                    onClick={() => {
                      setDraftMotionType(selectedRule.ruleCode.includes('65') ? 'PCLR_65_TRO' : 'PCLR_7_CIVIL_MOTION');
                      setActiveTab('pleading_drafter');
                      showToast(`Configured Pleading Generator for ${selectedRule.ruleCode}`, 'info');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow transition cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">draw</span>
                    Draft Under {selectedRule.ruleCode}
                  </button>
                </div>

                <div className="flex flex-col gap-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Rule Summary & Jurisprudential Context</h4>
                  <p className="text-xs text-slate-300 leading-relaxed bg-[#0c0e17] p-3.5 rounded-lg border border-[#232738]">
                    {selectedRule.summary}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-[#0c0e17] p-4 rounded-lg border border-[#232738] flex flex-col gap-2">
                    <h5 className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px]">check_circle</span>
                      Mandatory Requirements
                    </h5>
                    <ul className="flex flex-col gap-2">
                      {selectedRule.mandatoryRequirements.map((req, idx) => (
                        <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                          <span className="text-emerald-400 font-mono text-[10px] mt-0.5">[{idx + 1}]</span>
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-[#0c0e17] p-4 rounded-lg border border-[#232738] flex flex-col gap-2">
                    <h5 className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px]">schedule</span>
                      Strict Deadlines & Notice Timing
                    </h5>
                    <ul className="flex flex-col gap-2">
                      {selectedRule.timingDeadlines.map((timing, idx) => (
                        <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                          <span className="text-amber-400 font-mono text-[10px] mt-0.5">•</span>
                          <span>{timing}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="bg-[#141828] p-4 rounded-lg border border-[#232738] flex flex-col gap-2">
                  <h5 className="text-xs font-bold text-cyan-400 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px]">upload_file</span>
                    Mandatory Working Copies & Bench Copy Routing
                  </h5>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {selectedRule.benchCopiesRule}
                  </p>
                  {selectedRule.feeOrBondRequirement && (
                    <div className="mt-2 pt-2 border-t border-[#232738] text-xs text-rose-300 font-mono flex items-center gap-2">
                      <span className="material-symbols-outlined text-[16px]">paid</span>
                      Fee / Security Bond Rule: {selectedRule.feeOrBondRequirement}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: JUDICIAL & DEPARTMENT ROSTER */}
          {activeTab === 'bench_roster' && (
            <div className="h-full flex gap-6 overflow-hidden">
              <div className="w-1/3 bg-[#111424] border border-[#232738] rounded-xl p-4 flex flex-col gap-3 overflow-hidden">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Pierce County Superior Court Bench & Departments
                </div>
                <div className="flex-1 overflow-y-auto flex flex-col gap-2 pr-1">
                  {PIERCE_COUNTY_BENCH.map(judge => (
                    <div
                      key={judge.id}
                      onClick={() => setSelectedJudge(judge)}
                      className={`p-3 rounded-lg border transition cursor-pointer ${
                        selectedJudge.id === judge.id
                          ? 'bg-emerald-950/30 border-emerald-500/50 text-white'
                          : 'bg-[#141828] border-[#22273d] text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-xs text-emerald-400">Dept {judge.department}</span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-black/40 text-slate-400">
                          {judge.role}
                        </span>
                      </div>
                      <h4 className="text-xs font-semibold text-white">{judge.name}</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">{judge.docketSpecialty}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex-1 bg-[#111424] border border-[#232738] rounded-xl p-6 overflow-y-auto flex flex-col gap-5">
                <div className="flex items-start justify-between border-b border-[#232738] pb-4">
                  <div>
                    <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 font-mono font-bold text-xs border border-emerald-500/30">
                      Department {selectedJudge.department}
                    </span>
                    <h3 className="text-xl font-bold text-white mt-2">{selectedJudge.name}</h3>
                    <p className="text-xs text-slate-400 mt-1">{selectedJudge.courtroom} | {selectedJudge.courtLocation}</p>
                    <p className="text-xs font-mono text-emerald-400 mt-1">Bailiff Contact: {selectedJudge.bailiffContact}</p>
                  </div>
                  <button
                    onClick={() => {
                      setDraftDepartment(selectedJudge.department);
                      setDraftJudge(selectedJudge.name);
                      setActiveTab('pleading_drafter');
                      showToast(`Assigned Department ${selectedJudge.department} (${selectedJudge.name}) to Pleading Drafter`, 'success');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow transition cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">assignment_turned_in</span>
                    Set as Motion Judge
                  </button>
                </div>

                <div className="bg-[#0c0e17] p-4 rounded-lg border border-[#232738] flex flex-col gap-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">balance</span>
                    Assigned Docket Specialty & Jurisdiction
                  </h4>
                  <div className="text-xs text-slate-200">
                    {selectedJudge.docketSpecialty}
                  </div>
                </div>

                <div className="bg-[#0c0e17] p-4 rounded-lg border border-[#232738] flex flex-col gap-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">rule</span>
                    Local Standing Orders & Department Practice Guidelines
                  </h4>
                  <ul className="flex flex-col gap-2">
                    {selectedJudge.localStandingOrders.map((order, idx) => (
                      <li key={idx} className="text-xs text-slate-300 flex items-start gap-2 bg-[#141828] p-3 rounded border border-[#232738]">
                        <span className="text-amber-400 font-mono text-xs">§{idx + 1}</span>
                        <span>{order}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: DOCKETS CALENDAR */}
          {activeTab === 'dockets_calendar' && (
            <div className="h-full overflow-y-auto flex flex-col gap-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {PIERCE_COUNTY_DOCKETS.map(dock => (
                  <div key={dock.docketId} className="bg-[#111424] border border-[#232738] rounded-xl p-5 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono text-[10px] border border-emerald-500/30">
                          {dock.court}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-white">{dock.name}</h4>
                      <p className="text-xs text-slate-400 mt-1">{dock.location}</p>

                      <div className="mt-4 flex flex-col gap-2 border-t border-[#232738] pt-3 text-xs">
                        <div className="flex items-start gap-2 text-slate-300">
                          <span className="text-amber-400 font-semibold w-24 flex-shrink-0">Schedule:</span>
                          <span>{dock.weeklySchedule}</span>
                        </div>
                        <div className="flex items-start gap-2 text-slate-300">
                          <span className="text-cyan-400 font-semibold w-24 flex-shrink-0">Ex Parte:</span>
                          <span>{dock.exParteHours}</span>
                        </div>
                        <div className="flex items-start gap-2 text-slate-300">
                          <span className="text-rose-400 font-semibold w-24 flex-shrink-0">Cutoff:</span>
                          <span className="font-mono">{dock.filingCutoff}</span>
                        </div>
                        <div className="flex items-start gap-2 text-slate-300">
                          <span className="text-emerald-400 font-semibold w-24 flex-shrink-0">Confirm By:</span>
                          <span className="font-mono">{dock.noteForMotionDeadline}</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#232738] flex items-center justify-between text-xs text-slate-400">
                      <span>Presiding: {dock.judgeOrCommissionerInCharge}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: LINX CASE LOOKUP */}
          {activeTab === 'linx_lookup' && (
            <div className="h-full flex flex-col gap-5 overflow-hidden">
              <div className="flex items-center gap-3 bg-[#111424] border border-[#232738] p-4 rounded-xl">
                <span className="material-symbols-outlined text-emerald-400 text-[24px]">dataset</span>
                <div className="flex-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Pierce County Legal Information Network Exchange (LINX) Search
                  </label>
                  <div className="flex gap-2 mt-1">
                    <input
                      type="text"
                      placeholder="Enter Pierce County Case Number (e.g. 26-2-08819-3 or 26-1-04192-1)..."
                      value={linxQuery}
                      onChange={e => setLinxQuery(e.target.value)}
                      className="flex-1 px-3.5 py-2 bg-[#090b12] border border-[#232738] rounded-lg text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                    <button
                      onClick={handleLINXSearch}
                      className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-lg flex items-center gap-2 shadow transition cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">search</span>
                      Query LINX Registry
                    </button>
                  </div>
                </div>
              </div>

              {activeLINXCase && (
                <div className="flex-1 bg-[#111424] border border-[#232738] rounded-xl p-6 overflow-y-auto flex flex-col gap-5">
                  <div className="flex items-start justify-between border-b border-[#232738] pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 font-mono font-bold text-sm border border-emerald-500/30">
                          CASE NO. {activeLINXCase.caseNumber}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded bg-blue-950/60 text-blue-300 border border-blue-500/30">
                          {activeLINXCase.caseType}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-300 border border-emerald-500/30">
                          {activeLINXCase.status}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-white mt-2">{activeLINXCase.title}</h3>
                      <p className="text-xs text-slate-400 mt-1">
                        Filed: {activeLINXCase.filingDate} | Assigned: {activeLINXCase.assignedDepartment} ({activeLINXCase.judgeName})
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setDraftCaseNumber(activeLINXCase.caseNumber);
                        setDraftCaseTitle(activeLINXCase.title);
                        setDraftJudge(activeLINXCase.judgeName);
                        setActiveTab('pleading_drafter');
                        showToast(`Loaded Case ${activeLINXCase.caseNumber} into Pleading Drafter`, 'success');
                      }}
                      className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow transition cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">edit_note</span>
                      Draft Motion for Case
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                    {/* Docket History */}
                    <div className="lg:col-span-2 flex flex-col gap-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px] text-emerald-400">history_edu</span>
                        Sub-Docket Registry & Authenticated Filings
                      </h4>
                      <div className="flex flex-col gap-2">
                        {activeLINXCase.docketEntries.map(entry => (
                          <div key={entry.seq} className="bg-[#0c0e17] border border-[#232738] rounded-lg p-3.5 flex flex-col gap-1.5">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-mono font-bold text-emerald-400">
                                Seq #{entry.seq} - {entry.subDocketCode}
                              </span>
                              <span className="text-slate-400 font-mono text-[11px]">{entry.date}</span>
                            </div>
                            <p className="text-xs font-medium text-slate-200">{entry.description}</p>
                            <div className="flex items-center justify-between text-[11px] text-slate-400 border-t border-[#1d2235] pt-1.5 mt-1">
                              <span>Filed By: {entry.filedBy}</span>
                              <span className="font-mono text-emerald-400/90">{entry.feePaid}</span>
                            </div>
                            {entry.verifiedHash && (
                              <div className="text-[10px] font-mono text-slate-500 truncate">
                                FRE 902(14) Hash: {entry.verifiedHash}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Scheduled Hearings */}
                    <div className="flex flex-col gap-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px] text-amber-400">event</span>
                        Scheduled LINX Hearings
                      </h4>
                      <div className="flex flex-col gap-2">
                        {activeLINXCase.scheduledHearings.map((hr, idx) => (
                          <div key={idx} className="bg-[#0c0e17] border border-amber-500/30 rounded-lg p-3.5 flex flex-col gap-2">
                            <span className="text-xs font-bold text-amber-300">{hr.hearingDate}</span>
                            <p className="text-xs text-white font-medium">{hr.hearingType}</p>
                            <div className="text-[11px] text-slate-400 flex flex-col gap-0.5">
                              <span>Docket: {hr.docket}</span>
                              <span>Courtroom: {hr.courtroom}</span>
                              <span>Judge: {hr.judge}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: PLEADING DRAFTER & PCLR AUDIT */}
          {activeTab === 'pleading_drafter' && (
            <div className="h-full flex gap-6 overflow-hidden">
              {/* Left Input Form */}
              <div className="w-1/2 bg-[#111424] border border-[#232738] rounded-xl p-5 overflow-y-auto flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-[#232738] pb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <span className="material-symbols-outlined text-emerald-400 text-[20px]">assignment</span>
                    Pierce County Pleading Specification
                  </h3>
                  <button
                    onClick={handleRunComplianceAudit}
                    className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 shadow transition cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">verified</span>
                    Audit & Generate Pleading
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400">Pierce County Case No.</label>
                    <input
                      type="text"
                      value={draftCaseNumber}
                      onChange={e => setDraftCaseNumber(e.target.value)}
                      className="w-full px-3 py-1.5 bg-[#0a0c16] border border-[#262c45] rounded-lg text-xs font-mono text-white mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400">Motion Type (Rule)</label>
                    <select
                      value={draftMotionType}
                      onChange={e => setDraftMotionType(e.target.value as any)}
                      className="w-full px-3 py-1.5 bg-[#0a0c16] border border-[#262c45] rounded-lg text-xs text-white mt-1"
                    >
                      <option value="PCLR_65_TRO">PCLR 65 Emergency TRO & Injunction</option>
                      <option value="PCLR_7_CIVIL_MOTION">PCLR 7 Civil Motion Docket</option>
                      <option value="PCLR_56_SUMMARY_JUDGMENT">PCLR 56 Summary Judgment Motion</option>
                      <option value="PCLCrR_3_2_BAIL">PCLCrR 3.2 Bail Modification</option>
                      <option value="PCLSPR_98_16_SETTLEMENT">PCLSPR 98.16 Minor Settlement</option>
                      <option value="TEDRA_RCW_11_96A_PETITION">TEDRA Trust Petition (RCW 11.96A)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400">Case Title / Caption</label>
                  <input
                    type="text"
                    value={draftCaseTitle}
                    onChange={e => setDraftCaseTitle(e.target.value)}
                    className="w-full px-3 py-1.5 bg-[#0a0c16] border border-[#262c45] rounded-lg text-xs text-white mt-1"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400">Department</label>
                    <input
                      type="text"
                      value={draftDepartment}
                      onChange={e => setDraftDepartment(e.target.value)}
                      className="w-full px-3 py-1.5 bg-[#0a0c16] border border-[#262c45] rounded-lg text-xs text-white mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400">Assigned Judge</label>
                    <input
                      type="text"
                      value={draftJudge}
                      onChange={e => setDraftJudge(e.target.value)}
                      className="w-full px-3 py-1.5 bg-[#0a0c16] border border-[#262c45] rounded-lg text-xs text-white mt-1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400">Movant Name</label>
                    <input
                      type="text"
                      value={draftMovant}
                      onChange={e => setDraftMovant(e.target.value)}
                      className="w-full px-3 py-1.5 bg-[#0a0c16] border border-[#262c45] rounded-lg text-xs text-white mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400">Filer Role / Capacity</label>
                    <input
                      type="text"
                      value={draftMovantCapacity}
                      onChange={e => setDraftMovantCapacity(e.target.value)}
                      className="w-full px-3 py-1.5 bg-[#0a0c16] border border-[#262c45] rounded-lg text-xs text-white mt-1"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400">Factual Allegations & Evidence Basis</label>
                  <textarea
                    rows={4}
                    value={draftFacts}
                    onChange={e => setDraftFacts(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0a0c16] border border-[#262c45] rounded-lg text-xs text-white mt-1 focus:outline-none focus:border-emerald-500 leading-relaxed"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400">Specific Prayer for Relief</label>
                  <textarea
                    rows={3}
                    value={draftRelief}
                    onChange={e => setDraftRelief(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0a0c16] border border-[#262c45] rounded-lg text-xs text-white mt-1 focus:outline-none focus:border-emerald-500 leading-relaxed"
                  />
                </div>
              </div>

              {/* Right Output & Audit Preview */}
              <div className="flex-1 bg-[#111424] border border-[#232738] rounded-xl p-5 overflow-y-auto flex flex-col gap-4">
                {complianceResult && (
                  <div className={`p-4 rounded-xl border flex flex-col gap-3 ${
                    complianceResult.isCompliant
                      ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                      : 'bg-amber-950/30 border-amber-500/40 text-amber-200'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 font-bold text-xs">
                        <span className="material-symbols-outlined text-[20px]">
                          {complianceResult.isCompliant ? 'verified' : 'warning'}
                        </span>
                        Pierce County Local Rules Compliance Score: {complianceResult.score}/100
                      </div>
                      <span className="text-xs font-mono font-bold">
                        {complianceResult.isCompliant ? 'READY TO FILE' : 'ACTION NEEDED'}
                      </span>
                    </div>

                    <div className="flex flex-col gap-1.5 text-xs text-slate-200">
                      {complianceResult.items.map((it, idx) => (
                        <div key={idx} className="flex items-start gap-2 bg-[#090b12] p-2.5 rounded border border-[#232738]">
                          <span className={`material-symbols-outlined text-[16px] mt-0.5 ${
                            it.passed ? 'text-emerald-400' : 'text-rose-400'
                          }`}>
                            {it.passed ? 'check_circle' : 'cancel'}
                          </span>
                          <div>
                            <span className="font-semibold text-white">{it.item}</span>
                            <p className="text-[11px] text-slate-400">{it.recommendation}</p>
                            <span className="text-[10px] font-mono text-amber-400">{it.ruleCitation}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="text-[11px] font-mono text-cyan-300 bg-[#090b12] p-2.5 rounded border border-cyan-500/30">
                      {complianceResult.mandatoryBenchCopiesInstructions}
                    </div>
                  </div>
                )}

                {generatedPleading ? (
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Washington Rules of Court Pleading Preview
                      </h4>
                      <button
                        onClick={() => {
                          exportLegalDocToPDF(generatedPleading);
                          showToast('Exported Washington Rules Pleading to PDF', 'success');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow transition cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">picture_as_pdf</span>
                        Export PDF
                      </button>
                    </div>

                    <div className="bg-white text-black p-6 rounded-lg shadow-inner overflow-y-auto max-h-[450px] font-serif">
                      <div dangerouslySetInnerHTML={{ __html: generatedPleading.captionHtml }} />

                      <div className="space-y-4 text-xs leading-relaxed">
                        {generatedPleading.bodyParagraphs.map((para, idx) => (
                          <div key={idx} className="space-y-1">
                            {para.heading && <h4 className="font-bold uppercase">{para.heading}</h4>}
                            <p className="text-justify">{para.text}</p>
                            {para.citations && (
                              <div className="text-[10px] text-slate-700 italic font-mono">
                                Auth: {para.citations.join('; ')}
                              </div>
                            )}
                          </div>
                        ))}

                        <div className="pt-2">
                          <h4 className="font-bold uppercase">PRAYER FOR RELIEF</h4>
                          <ul className="list-none space-y-1 mt-1">
                            {generatedPleading.prayerForRelief.map((item, idx) => (
                              <li key={idx}>{item}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="pt-4 border-t border-slate-300 whitespace-pre-line font-sans text-[11px]">
                          {generatedPleading.verificationText}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-500 p-8 text-center">
                    <span className="material-symbols-outlined text-[48px] text-slate-600 mb-2">gavel</span>
                    <p className="text-xs">Click "Audit & Generate Pleading" to verify compliance against Pierce County Local Rules and build the court-ready filing.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 6: FEE CALCULATOR & GR 34 WAIVERS */}
          {activeTab === 'fee_calculator' && (
            <div className="h-full flex gap-6 overflow-hidden">
              <div className="w-1/2 bg-[#111424] border border-[#232738] rounded-xl p-5 flex flex-col gap-4 overflow-y-auto">
                <div className="flex items-center justify-between border-b border-[#232738] pb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <span className="material-symbols-outlined text-emerald-400 text-[20px]">calculate</span>
                    Statutory Court Filing Fee Schedule (RCW 36.18)
                  </h3>
                </div>

                <div className="flex flex-col gap-2">
                  {PIERCE_COUNTY_FEES.map(fee => {
                    const isChecked = selectedFees.includes(fee.code);
                    return (
                      <div
                        key={fee.code}
                        onClick={() => {
                          if (isChecked) {
                            setSelectedFees(selectedFees.filter(c => c !== fee.code));
                          } else {
                            setSelectedFees([...selectedFees, fee.code]);
                          }
                        }}
                        className={`p-3 rounded-lg border transition cursor-pointer flex items-center justify-between ${
                          isChecked
                            ? 'bg-emerald-950/30 border-emerald-500/50 text-white'
                            : 'bg-[#0c0e17] border-[#22273d] text-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {}}
                            className="rounded border-slate-700 text-emerald-600 focus:ring-emerald-500"
                          />
                          <div>
                            <div className="font-semibold text-xs text-white">{fee.description}</div>
                            <div className="text-[10px] text-slate-400 font-mono">{fee.statutoryBasis}</div>
                          </div>
                        </div>
                        <div className="font-mono font-bold text-sm text-emerald-400">
                          ${fee.amount.toFixed(2)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex-1 bg-[#111424] border border-[#232738] rounded-xl p-6 flex flex-col justify-between">
                <div className="flex flex-col gap-4">
                  <h4 className="text-sm font-bold text-white border-b border-[#232738] pb-3 flex items-center gap-2">
                    <span className="material-symbols-outlined text-emerald-400 text-[20px]">account_balance_wallet</span>
                    LINX E-Pay & GR 34 Indigency Fee Waiver
                  </h4>

                  <div className="bg-[#0c0e17] p-4 rounded-lg border border-[#232738] flex items-center justify-between">
                    <div>
                      <div className="font-bold text-xs text-amber-300">Washington GR 34 Indigency Fee Waiver</div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Statutory waiver of filing and ex parte presentation fees for qualified indigent or protected parties.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={hasGR34Waiver}
                      onChange={e => setHasGR34Waiver(e.target.checked)}
                      className="w-5 h-5 rounded border-slate-700 text-amber-500 focus:ring-amber-400 cursor-pointer"
                    />
                  </div>

                  <div className="bg-[#0c0e17] p-4 rounded-lg border border-[#232738] flex flex-col gap-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Fee Breakdown</div>
                    {selectedFees.map(code => {
                      const item = PIERCE_COUNTY_FEES.find(f => f.code === code);
                      if (!item) return null;
                      return (
                        <div key={code} className="flex justify-between text-xs text-slate-300">
                          <span>{item.description}</span>
                          <span className="font-mono">${item.amount.toFixed(2)}</span>
                        </div>
                      );
                    })}
                    {hasGR34Waiver && (
                      <div className="flex justify-between text-xs text-amber-400 border-t border-[#232738] pt-2 font-bold">
                        <span>GR 34 Fee Waiver Adjustment</span>
                        <span className="font-mono">-$270.00 (100% Waived)</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-[#141828] p-5 rounded-xl border border-emerald-500/30 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-400 font-bold uppercase">Total Statutory LINX Fee Due</span>
                    <div className="text-2xl font-bold font-mono text-emerald-400">
                      ${calculatedTotalFee.toFixed(2)}
                    </div>
                  </div>
                  <button
                    onClick={() => showToast(`LINX E-Pay Simulated Authorization: $${calculatedTotalFee.toFixed(2)} (Conf #PC-2026-881944)`, 'success')}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg transition cursor-pointer"
                  >
                    Proceed with LINX E-Pay
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
