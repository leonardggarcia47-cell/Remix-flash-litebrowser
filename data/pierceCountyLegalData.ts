/**
 * PIERCE COUNTY LEGAL ENGINE - BRANCH 1: SUPERIOR COURT & DISTRICT COURT JURISPRUDENCE
 * Authoritative Statutory, Local Court Rules (PCLR, PCLCrR, PCLSPR, PCLGALR), LINX Interfacing,
 * ECF Department Routing, Local Hearing Dockets, Judge & Commissioner Roster, Fee Schedules,
 * and Automated Pleading Generation conforming to Washington Rules of Court.
 */

export interface PierceCountyJudgeOrCommissioner {
  id: string;
  name: string;
  department: number | string;
  role: 'Judge' | 'Court Commissioner' | 'Visiting Judge';
  courtroom: string;
  courtLocation: string; // e.g. 'County-City Building, 930 Tacoma Ave S, Rm 100'
  bailiffContact: string;
  docketSpecialty: 'Civil Motions' | 'Criminal Pretrial / CrR 3.2' | 'Family Law / Dissolution' | 'Probate & Guardianship (RCW 11.130)' | 'Ex Parte & Emergency (PCLR 65)' | 'Drug / Therapeutic Court' | 'Juvenile (Remann Hall)';
  localStandingOrders: string[];
}

export interface PierceCountyLocalRuleNode {
  ruleCode: string; // e.g. 'PCLR 7', 'PCLR 65', 'PCLCrR 3.2', 'PCLSPR 98.16'
  category: 'Civil (PCLR)' | 'Criminal (PCLCrR)' | 'Special Proceedings / Probate (PCLSPR)' | 'Guardian Ad Litem (PCLGALR)' | 'District Court (PCLARLJ)';
  title: string;
  summary: string;
  statutoryCrossReference: string; // e.g. 'CR 7(b), RCW 4.28, PCLR 7(a)(1)'
  mandatoryRequirements: string[];
  timingDeadlines: string[];
  benchCopiesRule: string;
  feeOrBondRequirement?: string;
  formsTemplateId?: string;
}

export interface PierceCountyDocketCalendar {
  docketId: string;
  name: string;
  court: 'Pierce County Superior Court' | 'Pierce County District Court' | 'Tacoma Municipal Court' | 'Remann Hall Juvenile';
  location: string;
  weeklySchedule: string;
  exParteHours: string;
  filingCutoff: string;
  noteForMotionDeadline: string;
  judgeOrCommissionerInCharge: string;
}

export interface PierceCountyFeeScheduleItem {
  code: string;
  description: string;
  statutoryBasis: string; // e.g. 'RCW 36.18.016, Pierce County Code 4.28'
  amount: number;
  waiverApplicable: boolean; // GR 34 Indigency fee waiver
}

export interface PierceCountyLINXCaseDetail {
  caseNumber: string; // e.g. '26-2-08819-3'
  court: string;
  caseType: 'Civil (2)' | 'Criminal (1)' | 'Probate / Trust (4)' | 'Domestic / Family (3)' | 'Guardianship (4)' | 'District Court Civil (7)' | 'District Court Infraction (8)';
  title: string;
  filingDate: string;
  assignedDepartment: string;
  judgeName: string;
  status: 'Open / Active Litigation' | 'Stayed' | 'Pending Hearing' | 'Judgment Entered' | 'Closed';
  docketEntries: Array<{
    seq: number;
    date: string;
    subDocketCode: string;
    description: string;
    filedBy: string;
    feePaid: string;
    documentUrl?: string;
    verifiedHash?: string;
  }>;
  scheduledHearings: Array<{
    hearingDate: string;
    hearingType: string;
    docket: string;
    courtroom: string;
    judge: string;
  }>;
}

// 1. OFFICIAL JUDGES & COMMISSIONERS ROSTER (Pierce County Superior Court & District Court)
export const PIERCE_COUNTY_BENCH: PierceCountyJudgeOrCommissioner[] = [
  {
    id: 'pc-dept-1',
    name: 'Hon. Grant L. Blinn',
    department: 1,
    role: 'Judge',
    courtroom: 'County-City Building, Courtroom 1A',
    courtLocation: '930 Tacoma Ave S, Tacoma, WA 98402',
    bailiffContact: 'dept1.bailiff@piercecountywa.gov | (253) 798-7574',
    docketSpecialty: 'Civil Motions',
    localStandingOrders: [
      'PCLR 7 Mandatory Working Papers via LINX at least 5 court days prior to hearing',
      'Summary Judgment oral arguments strictly capped at 15 minutes per side',
      'Electronic Zoom link requests must be filed 48 hours prior'
    ]
  },
  {
    id: 'pc-dept-2',
    name: 'Hon. Matthew Thomas',
    department: 2,
    role: 'Judge',
    courtroom: 'County-City Building, Courtroom 1B',
    courtLocation: '930 Tacoma Ave S, Tacoma, WA 98402',
    bailiffContact: 'dept2.bailiff@piercecountywa.gov | (253) 798-7572',
    docketSpecialty: 'Criminal Pretrial / CrR 3.2',
    localStandingOrders: [
      'CrR 3.2 Bail reviews require LINX Pretrial Services Risk Assessment filed prior',
      'PCLCrR 4.5 Pretrial omnibus hearings require joint readiness report'
    ]
  },
  {
    id: 'pc-dept-3',
    name: 'Hon. Diana L. Kiesel',
    department: 3,
    role: 'Judge',
    courtroom: 'County-City Building, Courtroom 2A',
    courtLocation: '930 Tacoma Ave S, Tacoma, WA 98402',
    bailiffContact: 'dept3.bailiff@piercecountywa.gov | (253) 798-7575',
    docketSpecialty: 'Family Law / Dissolution',
    localStandingOrders: [
      'PCLR 94.04 Financial declarations with 6 months tax returns/paystubs mandatory',
      'Parenting seminar certificates must be uploaded prior to trial setting'
    ]
  },
  {
    id: 'pc-dept-4',
    name: 'Hon. Gretchen Leanderson',
    department: 4,
    role: 'Judge',
    courtroom: 'County-City Building, Courtroom 2B',
    courtLocation: '930 Tacoma Ave S, Tacoma, WA 98402',
    bailiffContact: 'dept4.bailiff@piercecountywa.gov | (253) 798-7571',
    docketSpecialty: 'Ex Parte & Emergency (PCLR 65)',
    localStandingOrders: [
      'Ex Parte TRO motions under PCLR 65 require certificate of efforts to give opposing notice',
      'Emergency orders must include proposed bond amount and preliminary injunction return date within 14 days'
    ]
  },
  {
    id: 'pc-dept-5',
    name: 'Hon. Alicia Burton',
    department: 5,
    role: 'Judge',
    courtroom: 'County-City Building, Courtroom 3A',
    courtLocation: '930 Tacoma Ave S, Tacoma, WA 98402',
    bailiffContact: 'dept5.bailiff@piercecountywa.gov | (253) 798-7577',
    docketSpecialty: 'Probate & Guardianship (RCW 11.130)',
    localStandingOrders: [
      'PCLSPR 98.16 Minor settlement petitions require Guardian ad Litem appointment unless waived by presiding judge',
      'UPOAA § 119 and RCW 11.125 POA agent accounting actions must be noted on Friday 9:00 AM Probate Docket'
    ]
  },
  {
    id: 'pc-comm-1',
    name: 'Comm. Sabrina Ahrens',
    department: 'Commissioner Dept A',
    role: 'Court Commissioner',
    courtroom: 'County-City Building, Rm 100 Ex Parte / Probate',
    courtLocation: '930 Tacoma Ave S, Tacoma, WA 98402',
    bailiffContact: 'commissioners@piercecountywa.gov | (253) 798-7455',
    docketSpecialty: 'Ex Parte & Emergency (PCLR 65)',
    localStandingOrders: [
      'Walk-in Ex Parte hearings daily 9:00 AM - 11:30 AM and 1:30 PM - 3:30 PM',
      'Orders to Show Cause must provide minimum 14-day return window unless emergency waiver granted under RCW 7.40'
    ]
  },
  {
    id: 'pc-comm-2',
    name: 'Comm. Craig Adams',
    department: 'Commissioner Dept B',
    role: 'Court Commissioner',
    courtroom: 'County-City Building, Rm 112',
    courtLocation: '930 Tacoma Ave S, Tacoma, WA 98402',
    bailiffContact: 'commissioners@piercecountywa.gov | (253) 798-7455',
    docketSpecialty: 'Probate & Guardianship (RCW 11.130)',
    localStandingOrders: [
      'Non-contested letters of administration processed within 24 hours via LINX Ex Parte e-Queue',
      'TEDRA petitions (RCW 11.96A) require notice to all statutory qualified beneficiaries'
    ]
  }
];

// 2. PIERCE COUNTY LOCAL COURT RULES (PCLR & PCLCrR MASTER KNOWLEDGE BASE)
export const PIERCE_COUNTY_LOCAL_RULES: PierceCountyLocalRuleNode[] = [
  {
    ruleCode: 'PCLR 7',
    category: 'Civil (PCLR)',
    title: 'Pleadings Allowed; Form of Motions and Hearing Procedures',
    summary: 'Governs all civil motions filed in Pierce County Superior Court. Requires Note for Motion Docket, strict 6-day (or 28-day for summary judgments) notice schedules, electronic bench copy upload via LINX, and strict 10-page limitation for non-dispositive motions.',
    statutoryCrossReference: 'CR 7(b), CR 6(d), RCW 4.28.080, PCLR 7(a)-(f)',
    mandatoryRequirements: [
      'File and serve Note for Motion Docket (Form PC-CIV-001) specifying hearing date and time',
      'Non-summary judgment motions must be filed and served at least 6 court days prior to hearing (excluding weekends/court holidays)',
      'Responding party briefs must be filed and served by 12:00 PM noon 2 court days before the hearing',
      'Strict 10-page limit for motion briefs and 5-page limit for reply briefs (excluding declarations and exhibits)'
    ],
    timingDeadlines: [
      'Filing Deadline: 6 court days prior to Friday civil motions docket',
      'Response Deadline: 12:00 PM (Noon), 2 court days prior',
      'Reply Deadline: 12:00 PM (Noon), 1 court day prior',
      'Confirmation: Motion must be confirmed via LINX E-Confirmation by 12:00 PM noon the day prior'
    ],
    benchCopiesRule: 'PCLR 7(b): Working copies for the trial judge must be submitted via LINX "Working Copies" portal. Physical paper copies prohibited unless requested by the bench.',
    formsTemplateId: 'PCLR_7_MOTION_NOTE'
  },
  {
    ruleCode: 'PCLR 56',
    category: 'Civil (PCLR)',
    title: 'Summary Judgment Motions in Pierce County Superior Court',
    summary: 'Governs dispositive summary judgment motions. Requires 28 calendar days notice, mandatory electronic working copies, statement of undisputed material facts, and mandatory 24-page brief limit.',
    statutoryCrossReference: 'CR 56, RCW 4.56, PCLR 56(a)-(d)',
    mandatoryRequirements: [
      'Motion, supporting affidavits, and Note for Motion must be filed and served at least 28 calendar days before hearing',
      'Response must be filed and served at least 11 calendar days before hearing',
      'Reply brief must be filed and served at least 5 calendar days before hearing',
      'Mandatory separate statement of undisputed material facts with specific record and exhibit citations'
    ],
    timingDeadlines: [
      'Motion & Notice: 28 calendar days prior',
      'Response: 11 calendar days prior',
      'Reply: 5 calendar days prior',
      'Hearing Confirmation: 12:00 PM noon, 2 court days prior via LINX'
    ],
    benchCopiesRule: 'LINX electronic bench copies mandatory upon filing of motion, response, and reply.',
    feeOrBondRequirement: 'Statutory motion fee applies unless GR 34 waiver is active.',
    formsTemplateId: 'PCLR_56_SUMMARY_JUDGMENT'
  },
  {
    ruleCode: 'PCLR 65',
    category: 'Civil (PCLR)',
    title: 'Injunctions, Restraining Orders, and Emergency Ex Parte Relief',
    summary: 'Governs emergency Temporary Restraining Orders (TRO) and Preliminary Injunctions. Requires verified petition or affidavit establishing immediate and irreparable injury, notice efforts certification under CR 65(b), and setting of return hearing within 14 days.',
    statutoryCrossReference: 'CR 65, RCW 7.40, RCW 11.125, PCLR 65(a)',
    mandatoryRequirements: [
      'Verified complaint, emergency motion, and supporting affidavit citing specific irreparable harm',
      'Certificate of compliance with CR 65(b) detailing all good-faith efforts to give adverse counsel/party advance telephone or email notice',
      'Proposed Temporary Restraining Order with mandatory blank for security bond amount (RCW 7.40.080) and Order to Show Cause return date (within 14 days)',
      'Submission via LINX Ex Parte E-Queue or walk-in to County-City Bldg Room 100 between 9:00-11:30 AM or 1:30-3:30 PM'
    ],
    timingDeadlines: [
      'Ex Parte Submission: Immediate upon drafting',
      'Emergency Hearing: Same-day ex parte docket review by Ex Parte Commissioner / Duty Judge',
      'TRO Expiration & Show Cause Hearing: Maximum 14 days from issuance unless extended by consent or court order'
    ],
    benchCopiesRule: 'Ex Parte E-Filing queue automatically routes copy to presiding Ex Parte Commissioner.',
    feeOrBondRequirement: '$30.00 Ex Parte presentation fee (RCW 36.18.016) + discretionary injunction security bond (RCW 7.40.080)',
    formsTemplateId: 'PCLR_65_EMERGENCY_TRO'
  },
  {
    ruleCode: 'PCLCrR 3.2',
    category: 'Criminal (PCLCrR)',
    title: 'Pretrial Release and Bail Standards in Pierce County Superior Court',
    summary: 'Governs release on personal recognizance (PR), electronic home monitoring (EHM), bail schedules, and least-restrictive conditions under Washington CrR 3.2 and Art. 1 § 20.',
    statutoryCrossReference: 'CrR 3.2, Wash. Const. Art. 1 § 20, RCW 10.19, PCLCrR 3.2',
    mandatoryRequirements: [
      'Presumption of release on personal recognizance unless court finds danger of nonappearance or violent crime risk',
      'Pierce County Pretrial Services risk score audit and community ties verification',
      'Motion for bail reduction filed with LINX Notice of Hearing 48 hours prior to daily 1:30 PM bail review docket'
    ],
    timingDeadlines: [
      'Preliminary Appearance: Within 48 hours of warrantless arrest (or 24 hours excluding weekends/holidays)',
      'Bail Modification Motion: 48 hours notice before regular criminal docket'
    ],
    benchCopiesRule: 'Automatic LINX routing to assigned criminal presiding judge and Pierce County Prosecuting Attorney Office.',
    formsTemplateId: 'PCLCrR_3_2_BAIL_MOTION'
  },
  {
    ruleCode: 'PCLSPR 98.16',
    category: 'Special Proceedings / Probate (PCLSPR)',
    title: 'Settlement of Claims of Minors and Incapacitated Persons',
    summary: 'Mandates strict judicial review for all settlements involving minors or protected fiduciary wards. Requires appointment of independent Settlement Guardian ad Litem (SPR 98.16W).',
    statutoryCrossReference: 'SPR 98.16W, RCW 11.130, RCW 11.125, PCLSPR 98.16',
    mandatoryRequirements: [
      'Petition for approval of settlement detailing total gross settlement, medical liens, attorney contingency fee, and net fiduciary proceeds',
      'Appointment of registry-qualified Guardian ad Litem or formal motion to dispense with GAL for good cause',
      'Mandatory deposit of funds into blocked FDIC-insured trust account or structured annuity approved by the court'
    ],
    timingDeadlines: [
      'Noticed for hearing on Friday 9:00 AM Probate & Guardianship Docket in Room 100',
      'GAL report must be filed at least 5 court days prior to final approval hearing'
    ],
    benchCopiesRule: 'Electronic working copies via LINX Probate Bench Copy queue.',
    feeOrBondRequirement: 'Standard petition filing fee + blocked account receipt certification.',
    formsTemplateId: 'PCLSPR_98_16_SETTLEMENT'
  },
  {
    ruleCode: 'PCLARLJ 7',
    category: 'District Court (PCLARLJ)',
    title: 'Pierce County District Court Civil Motion Practice',
    summary: 'Governs civil actions, small claims appeals, and infractions in Pierce County District Court (County-City Bldg Room 207).',
    statutoryCrossReference: 'CRLJ 7, RCW 3.66, RCW 12.04',
    mandatoryRequirements: [
      'Civil motions noted for hearing on District Court Civil Motion Docket (Tuesdays/Thursdays)',
      '5-day motion notice requirement; 2-day response requirement',
      'Jurisdictional amount maximum $100,000.00 for civil recovery'
    ],
    timingDeadlines: [
      'Motion Filing: 5 court days prior to docket',
      'Response: 2 court days prior'
    ],
    benchCopiesRule: 'Direct submission to District Court Judicial Assistant.',
    formsTemplateId: 'PCLARLJ_7_DISTRICT_MOTION'
  }
];

// 3. PIERCE COUNTY DOCKET CALENDARS & HEARING SCHEDULES
export const PIERCE_COUNTY_DOCKETS: PierceCountyDocketCalendar[] = [
  {
    docketId: 'pc-docket-civil-friday',
    name: 'Friday Civil Motions & Summary Judgment Docket',
    court: 'Pierce County Superior Court',
    location: 'County-City Building, 930 Tacoma Ave S, Rm 100 / Virtual Zoom',
    weeklySchedule: 'Every Friday at 9:00 AM (Civil Motions) & 1:30 PM (Summary Judgments)',
    exParteHours: 'Daily 9:00 AM - 11:30 AM & 1:30 PM - 3:30 PM',
    filingCutoff: 'Previous Friday by 4:30 PM (6 court days)',
    noteForMotionDeadline: '6 court days prior; E-Confirmation by Thursday 12:00 PM noon',
    judgeOrCommissionerInCharge: 'Assigned Department Trial Judge / Civil Presiding'
  },
  {
    docketId: 'pc-docket-exparte-daily',
    name: 'Ex Parte & Emergency Relief Daily Docket (Room 100)',
    court: 'Pierce County Superior Court',
    location: 'County-City Building, 930 Tacoma Ave S, Rm 100',
    weeklySchedule: 'Monday through Friday, 9:00 AM - 11:30 AM & 1:30 PM - 3:30 PM',
    exParteHours: 'Continuous walk-in & LINX e-Queue during court hours',
    filingCutoff: '11:00 AM for morning session; 3:00 PM for afternoon session',
    noteForMotionDeadline: 'No advance note required for emergency TRO; immediate review',
    judgeOrCommissionerInCharge: 'Ex Parte Commissioners (Ahrens / Adams / Duty Judge)'
  },
  {
    docketId: 'pc-docket-probate-guardianship',
    name: 'Probate, Trust (TEDRA), & Guardianship Friday Docket',
    court: 'Pierce County Superior Court',
    location: 'County-City Building, Courtroom 100',
    weeklySchedule: 'Every Friday at 9:00 AM',
    exParteHours: 'Routine non-contested orders submitted through LINX Ex Parte Queue daily',
    filingCutoff: 'Monday 4:30 PM prior to hearing',
    noteForMotionDeadline: '10 calendar days prior for TEDRA (RCW 11.96A); 6 court days for routine probate',
    judgeOrCommissionerInCharge: 'Probate Commissioner / Department 5 (Judge Burton)'
  },
  {
    docketId: 'pc-docket-criminal-arraignments',
    name: 'Criminal Arraignment & Bail Review Docket (CrR 3.2)',
    court: 'Pierce County Superior Court',
    location: 'County-City Building, Courtroom 1',
    weeklySchedule: 'Monday through Friday at 1:30 PM (In-Custody Arraignments)',
    exParteHours: 'Emergency bench warrant quash walk-ins 8:30 AM daily',
    filingCutoff: '11:00 AM same day for in-custody additions',
    noteForMotionDeadline: '24 hours notice for defense motions to modify release conditions',
    judgeOrCommissionerInCharge: 'Criminal Presiding Judge (Dept 2 - Hon. Matthew Thomas)'
  },
  {
    docketId: 'pc-docket-district-civil',
    name: 'Pierce County District Court Civil & Small Claims Docket',
    court: 'Pierce County District Court',
    location: 'County-City Building, 930 Tacoma Ave S, Rm 207',
    weeklySchedule: 'Tuesdays & Thursdays at 1:30 PM',
    exParteHours: 'Daily 8:30 AM - 4:00 PM at Clerk Window Rm 207',
    filingCutoff: '5 business days prior',
    noteForMotionDeadline: '5 business days prior to hearing',
    judgeOrCommissionerInCharge: 'District Court Presiding Judge'
  }
];

// 4. STATUTORY COURT FILING FEES & WAIVERS (RCW 36.18 & PIERCE COUNTY CODE)
export const PIERCE_COUNTY_FEES: PierceCountyFeeScheduleItem[] = [
  {
    code: 'FEE-CIV-INIT',
    description: 'Initial Civil Action Filing Fee (Superior Court)',
    statutoryBasis: 'RCW 36.18.020(2)(a)',
    amount: 240.00,
    waiverApplicable: true
  },
  {
    code: 'FEE-EXPARTE-MOTION',
    description: 'Ex Parte Motion / Order Presentation Fee (Room 100)',
    statutoryBasis: 'RCW 36.18.016(12)',
    amount: 30.00,
    waiverApplicable: true
  },
  {
    code: 'FEE-PROBATE-INIT',
    description: 'Probate / Trust / Will Repository Petition Filing',
    statutoryBasis: 'RCW 36.18.020(2)(f)',
    amount: 240.00,
    waiverApplicable: true
  },
  {
    code: 'FEE-JURY-DEMAND-12',
    description: '12-Person Jury Demand Fee',
    statutoryBasis: 'RCW 36.18.016(3)(a)',
    amount: 250.00,
    waiverApplicable: true
  },
  {
    code: 'FEE-JURY-DEMAND-6',
    description: '6-Person Jury Demand Fee',
    statutoryBasis: 'RCW 36.18.016(3)(b)',
    amount: 125.00,
    waiverApplicable: true
  },
  {
    code: 'FEE-APPEAL-RALJ',
    description: 'Notice of Appeal from District Court / Municipal to Superior Court',
    statutoryBasis: 'RCW 36.18.018',
    amount: 230.00,
    waiverApplicable: true
  },
  {
    code: 'FEE-LINX-CERT',
    description: 'Certified Copy of Court Document via LINX / Clerk Authenticated',
    statutoryBasis: 'RCW 36.18.016(4)',
    amount: 5.00,
    waiverApplicable: false
  }
];

// 5. SAMPLE LIVE PIERCE COUNTY LINX CASES FOR ENGINE TESTING
export const SAMPLE_PIERCE_COUNTY_CASES: PierceCountyLINXCaseDetail[] = [
  {
    caseNumber: '26-2-08819-3',
    court: 'Pierce County Superior Court',
    caseType: 'Civil (2)',
    title: 'Garcia Fiduciary Reserve & Patent Holdings v. Pacific Northwest Financial Syndicate',
    filingDate: '2026-08-15',
    assignedDepartment: 'Department 4',
    judgeName: 'Hon. Gretchen Leanderson',
    status: 'Open / Active Litigation',
    docketEntries: [
      {
        seq: 1,
        date: '2026-08-15',
        subDocketCode: 'SUMCP',
        description: 'Summons and Verified Complaint for Injunctive Relief and Breach of Fiduciary Duty',
        filedBy: 'Leonard G. Garcia (Plaintiff / Attorney-in-Fact)',
        feePaid: '$240.00 (LINX E-Pay Conf #PC-2026-881901)',
        documentUrl: 'linx://doc/26-2-08819-3/1',
        verifiedHash: '0x9a8f7c6e5d4b3a2f1e0d9c8b7a6f5e4d3c2b1a0f9e8d7c6b5a4f3e2d1c0b9a8f'
      },
      {
        seq: 2,
        date: '2026-08-15',
        subDocketCode: 'DPOA',
        description: 'Notice of Filing Certified Durable Power of Attorney & Irrevocable Fiduciary Trust Certificate (FRE 902(14))',
        filedBy: 'Leonard G. Garcia',
        feePaid: '$0.00',
        documentUrl: 'linx://doc/26-2-08819-3/2',
        verifiedHash: '0x1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c'
      },
      {
        seq: 3,
        date: '2026-08-18',
        subDocketCode: 'MTTRO',
        description: 'Emergency Ex Parte Motion for Temporary Restraining Order & Order to Show Cause (PCLR 65)',
        filedBy: 'Leonard G. Garcia',
        feePaid: '$30.00 (Ex Parte fee)',
        documentUrl: 'linx://doc/26-2-08819-3/3',
        verifiedHash: '0x4f5e6d7c8b9a0f1e2d3c4b5a6f7e8d9c0b1a2f3e4d5c6b7a8f9e0d1c2b3a4f5e'
      }
    ],
    scheduledHearings: [
      {
        hearingDate: '2026-09-08 09:00 AM',
        hearingType: 'Preliminary Injunction Show Cause Hearing (PCLR 65)',
        docket: 'Department 4 Civil Motions',
        courtroom: 'Courtroom 2B (County-City Building)',
        judge: 'Hon. Gretchen Leanderson'
      }
    ]
  },
  {
    caseNumber: '26-1-04192-1',
    court: 'Pierce County Superior Court',
    caseType: 'Criminal (1)',
    title: 'State of Washington v. Accused Defendant',
    filingDate: '2026-07-22',
    assignedDepartment: 'Department 2',
    judgeName: 'Hon. Matthew Thomas',
    status: 'Pending Hearing',
    docketEntries: [
      {
        seq: 1,
        date: '2026-07-22',
        subDocketCode: 'INF',
        description: 'Information and Statement of Probable Cause',
        filedBy: 'Pierce County Prosecuting Attorney',
        feePaid: '$0.00',
        documentUrl: 'linx://doc/26-1-04192-1/1'
      },
      {
        seq: 2,
        date: '2026-07-25',
        subDocketCode: 'NORA',
        description: 'Notice of Appearance and Demand for Discovery (CrR 4.7)',
        filedBy: 'Pierce County Defense Counsel',
        feePaid: '$0.00',
        documentUrl: 'linx://doc/26-1-04192-1/2'
      },
      {
        seq: 3,
        date: '2026-08-10',
        subDocketCode: 'MTR',
        description: 'Motion for CrR 3.6 Warrantless Search Suppression & CrR 3.5 Hearing',
        filedBy: 'Defense Counsel',
        feePaid: '$0.00',
        documentUrl: 'linx://doc/26-1-04192-1/3'
      }
    ],
    scheduledHearings: [
      {
        hearingDate: '2026-09-12 01:30 PM',
        hearingType: 'CrR 3.5 / 3.6 Evidentiary Suppression Hearing',
        docket: 'Department 2 Criminal Trial Docket',
        courtroom: 'Courtroom 1B',
        judge: 'Hon. Matthew Thomas'
      }
    ]
  },
  {
    caseNumber: '26-4-01055-7',
    court: 'Pierce County Superior Court',
    caseType: 'Probate / Trust (4)',
    title: 'In re the Garcia Irrevocable Fiduciary Trust (TEDRA Proceeding under RCW 11.96A)',
    filingDate: '2026-08-01',
    assignedDepartment: 'Department 5',
    judgeName: 'Hon. Alicia Burton',
    status: 'Open / Active Litigation',
    docketEntries: [
      {
        seq: 1,
        date: '2026-08-01',
        subDocketCode: 'PETN',
        description: 'TEDRA Petition for Declaratory Ruling of Trustee Authority and Fiduciary Asset Confirmation',
        filedBy: 'Leonard G. Garcia (Trustee / Attorney-in-Fact)',
        feePaid: '$240.00',
        documentUrl: 'linx://doc/26-4-01055-7/1'
      }
    ],
    scheduledHearings: [
      {
        hearingDate: '2026-09-18 09:00 AM',
        hearingType: 'TEDRA Hearing on Merits (RCW 11.96A.100)',
        docket: 'Friday Probate Docket Room 100',
        courtroom: 'Room 100',
        judge: 'Comm. Craig Adams / Judge Burton'
      }
    ]
  }
];
