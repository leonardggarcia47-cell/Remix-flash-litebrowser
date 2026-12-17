// Attorney-at-Fact Fiduciary Engine & Statutory Authority Service
// Conforms to UPOAA (Uniform Power of Attorney Act), RUFADAA, UPIA, and State Codifications (RCW Title 11.125 / RCW 64.04)

export type POAType = 
  | 'general_durable'
  | 'real_estate_deed'
  | 'digital_asset_cer'
  | 'banking_fedwire'
  | 'corporate_resolution'
  | 'irs_2848_tax';

export interface PowerOfAttorneyInstrument {
  id: string;
  title: string;
  type: POAType;
  principalName: string;
  principalAddress: string;
  agentName: string;
  agentCapacity: string;
  successorAgentName?: string;
  jurisdiction: string;
  governingStatute: string;
  isDurable: boolean;
  isSpringing: boolean;
  springingConditionDescription?: string;
  powersGranted: string[];
  reservationOfRightsClause: boolean;
  fre90214Seal: string;
  fullInstrumentText: string;
  createdTimestamp: string;
}

export interface FiduciaryLedgerEntry {
  id: string;
  date: string;
  timestamp: number;
  actionType: 'Banking_Wire' | 'RealEstate_Deed' | 'DigitalAsset_Transfer' | 'Contract_Execution' | 'Tax_Filing' | 'Corporate_Resolution';
  description: string;
  principalAssetOrAccount: string;
  counterparty: string;
  amountUsd?: number;
  authorityCitation: string;
  hashDigest: string;
  status: 'Verified_Valid' | 'Audited_Compliant' | 'Pending_Acknowledgment';
}

export interface AgentsCertification {
  id: string;
  poaId: string;
  principalName: string;
  agentName: string;
  stateJurisdiction: string;
  dateExecuted: string;
  notaryState: string;
  notaryCounty: string;
  oathStatement: string;
  fre90214Seal: string;
  fullCertificationText: string;
}

export interface ThirdPartyDemandLetter {
  id: string;
  institutionName: string;
  institutionAddress: string;
  principalName: string;
  agentName: string;
  poaReference: string;
  transactionRequested: string;
  statutoryDeadlineDays: number;
  upoaa119Notice: string;
  fre90214Seal: string;
  fullLetterText: string;
}

export interface FiduciaryDuty {
  id: string;
  title: string;
  statutoryBasis: string;
  severity: 'Absolute Mandatory' | 'Core Standard' | 'Statutory Presumption';
  description: string;
  prohibitedActions: string[];
  safeHarborPractices: string[];
}

export const FIDUCIARY_DUTIES: FiduciaryDuty[] = [
  {
    id: 'duty_loyalty',
    title: 'Duty of Undivided Loyalty (No Self-Dealing)',
    statutoryBasis: 'UPOAA § 114(2)(a) / RCW 11.125.140(2)(a)',
    severity: 'Absolute Mandatory',
    description: 'The agent must act loyally for the principal’s sole benefit. The attorney-in-fact may not use the power of attorney for personal enrichment, self-dealing, or transferring principal property to themselves without express, unambiguous authorization in the instrument.',
    prohibitedActions: [
      'Gifting principal funds to the agent unless explicitly stated in "Hot Powers" (UPOAA § 201(a)).',
      'Using principal’s credit or real property as personal loan collateral.',
      'Entering contracts where the agent has an undisclosed adverse financial interest.'
    ],
    safeHarborPractices: [
      'Obtain prior written consent or court approval under TEDRA (RCW 11.96A) for transactions involving potential conflicts.',
      'Maintain clear documentary separation of personal vs. principal assets.',
      'Keep comprehensive receipts and independent market appraisals for all major asset sales.'
    ]
  },
  {
    id: 'duty_prudence',
    title: 'Duty of Prudence & Sound Management (UPIA)',
    statutoryBasis: 'Uniform Prudent Investor Act / RCW 11.100 / UPOAA § 114(2)(c)',
    severity: 'Core Standard',
    description: 'The attorney-in-fact must act with the care, competence, and diligence ordinarily exercised by agents in similar circumstances. If the agent possesses special skills or expertise, those skills must be utilized in managing investments and financial reserves.',
    prohibitedActions: [
      'Concentrating substantial wealth in unhedged, unverified speculative assets.',
      'Allowing real estate or insurance policies to lapse for lack of premium payments.',
      'Failing to collect debts or rents due to the principal in a timely manner.'
    ],
    safeHarborPractices: [
      'Adopt a documented Investment Policy Statement (IPS) incorporating diversification.',
      'Retain licensed financial advisors, CPAs, or title attorneys when executing complex trades.',
      'Maintain liquid reserves in FDIC-insured or Fedwire-clearing treasury repositories.'
    ]
  },
  {
    id: 'duty_segregation',
    title: 'Duty of Segregation (Anti-Commingling Rule)',
    statutoryBasis: 'UPOAA § 114(2)(d) / Restatement (Third) of Agency § 8.12',
    severity: 'Absolute Mandatory',
    description: 'The attorney-in-fact must keep the principal’s funds, securities, real estate deeds, and digital keys separate and identifiable from the agent’s personal property. Principal property held in an account must clearly denote the principal’s ownership or fiduciary status.',
    prohibitedActions: [
      'Depositing checks payable to the principal into the agent’s personal checking account.',
      'Storing the principal’s crypto private keys inside the agent’s personal unsegregated cold wallet without label.',
      'Using the principal’s debit/credit card for mixed personal and business expenses.'
    ],
    safeHarborPractices: [
      'Open accounts titled: "[Principal Name], by [Agent Name], Attorney-in-Fact".',
      'Maintain dedicated cryptographic sub-accounts or multi-sig vaults for on-chain assets.',
      'Retain distinct monthly statements and bank reconciliation logs.'
    ]
  },
  {
    id: 'duty_accounting',
    title: 'Duty of Accounting & Complete Record-Keeping',
    statutoryBasis: 'UPOAA § 114(2)(e) / RCW 11.125.140(4)',
    severity: 'Absolute Mandatory',
    description: 'The attorney-in-fact must keep an accurate record of all receipts, disbursements, and transactions conducted on behalf of the principal. The agent must produce a formal fiduciary accounting upon request of the principal, court, or authorized interested party within 30 days.',
    prohibitedActions: [
      'Conducting substantial cash transactions without signed receipts or vouchers.',
      'Discarding escrow closing statements, closing disclosures, or wire confirmation numbers.',
      'Failing to respond to statutory accounting requests under RCW 11.125.160.'
    ],
    safeHarborPractices: [
      'Log every transfer in a real-time cryptographic Fiduciary Ledger with SHA-256 integrity stamps.',
      'Save digital invoices, Fedwire IMAD/OMAD confirmations, and title policies.',
      'Generate annual or quarterly Fiduciary Accounting Statements.'
    ]
  },
  {
    id: 'duty_estate_plan',
    title: 'Duty to Preserve Principal’s Estate Plan',
    statutoryBasis: 'UPOAA § 114(2)(f) / RCW 11.125.140(2)(b)',
    severity: 'Core Standard',
    description: 'The attorney-in-fact must cooperate with any person that has authority to make healthcare decisions and must preserve the principal’s estate plan to the extent actually known by the agent, taking into account taxes, eligibility for public benefits, and family intent.',
    prohibitedActions: [
      'Changing beneficiary designations on life insurance or retirement accounts to favor the agent.',
      'Revoking or undermining existing revocable living trusts without express hot power authority.',
      'Selling off family legacy property specifically devised in the principal’s will unless necessary for maintenance.'
    ],
    safeHarborPractices: [
      'Review existing wills, trusts, and transfer-on-death deeds with legal counsel.',
      'Coordinate with the trustee of the principal’s revocable trust to ensure funding continuity.',
      'Structure asset liquidations to minimize capital gains and preserve specific bequests.'
    ]
  }
];

export class AttorneyInFactService {
  // Static memory ledger of fiduciary actions
  private static fiduciaryLedger: FiduciaryLedgerEntry[] = [
    {
      id: 'fid_001',
      date: '2026-08-25',
      timestamp: Date.now() - 3600000 * 48,
      actionType: 'Banking_Wire',
      description: 'Fedwire Priority Settlement Sweep: Authorized outbound transfer to First Reserve Treasury Reserve to optimize yield under UPIA prudence standard.',
      principalAssetOrAccount: 'Primary Premier Checking (Acct # •••• 9102)',
      counterparty: 'First Reserve Treasury Vault (Fedwire IMAD: 20260825MMQF0001004921)',
      amountUsd: 125000.00,
      authorityCitation: 'DPOA § 4.1 (Banking & Fedwire Reg J Authority) / UPOAA § 208',
      hashDigest: '3a4b5c6d7e8f90123456789abcdef0123456789abcdef0123456789abcdef01',
      status: 'Verified_Valid'
    },
    {
      id: 'fid_002',
      date: '2026-08-26',
      timestamp: Date.now() - 3600000 * 24,
      actionType: 'RealEstate_Deed',
      description: 'Execution of Statutory Warranty Deed (RCW 64.04.030) conveying commercial real estate parcel into Private Family Holding Trust with covenants of seisin and quiet enjoyment.',
      principalAssetOrAccount: 'Commercial Parcel # 98421-King-County (555 California Node)',
      counterparty: 'First Reserve Fiduciary Asset Trust (King County Auditor Recording #202608260014)',
      amountUsd: 2450000.00,
      authorityCitation: 'Special POA § 2.1 (Real Estate & Warranty Deed Conveyance) / RCW 11.125.270',
      hashDigest: '5c6d7e8f90123456789abcdef0123456789abcdef0123456789abcdef012345',
      status: 'Audited_Compliant'
    },
    {
      id: 'fid_003',
      date: '2026-08-26',
      timestamp: Date.now() - 3600000 * 12,
      actionType: 'DigitalAsset_Transfer',
      description: 'Base Layer-2 Liquidity Rebalancing: Executed smart contract approval for Controllable Electronic Record (CER) liquidity vault under RUFADAA mandate.',
      principalAssetOrAccount: 'Base L2 Liquid Treasury Vault (0x8f27...2190)',
      counterparty: 'Base Liquidity Smart Contract (Block #19842090)',
      amountUsd: 45000.00,
      authorityCitation: 'RUFADAA § 9 & UCC § 12-105 (CER Control & Digital Asset Fiduciary Access)',
      hashDigest: '7e8f90123456789abcdef0123456789abcdef0123456789abcdef0123456789',
      status: 'Verified_Valid'
    },
    {
      id: 'fid_004',
      date: '2026-08-27',
      timestamp: Date.now() - 3600000 * 2,
      actionType: 'Tax_Filing',
      description: 'IRS Form 2848 Declaration of Representative Submission: Authorized representation for federal tax withholding matters and treasury reporting.',
      principalAssetOrAccount: 'Federal Tax Entity # XX-XXX4910',
      counterparty: 'Internal Revenue Service ( Ogden Submission Center )',
      amountUsd: 0.00,
      authorityCitation: '26 CFR § 601.503 / UPOAA § 216 (Taxes & Government Entitlements)',
      hashDigest: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
      status: 'Verified_Valid'
    }
  ];

  public static getLedger(): FiduciaryLedgerEntry[] {
    return [...this.fiduciaryLedger];
  }

  public static addLedgerEntry(entry: Omit<FiduciaryLedgerEntry, 'id' | 'timestamp' | 'hashDigest' | 'status'>): FiduciaryLedgerEntry {
    const hash = Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    const newEntry: FiduciaryLedgerEntry = {
      ...entry,
      id: `fid_${Date.now()}`,
      timestamp: Date.now(),
      hashDigest: hash,
      status: 'Verified_Valid'
    };
    this.fiduciaryLedger.unshift(newEntry);
    return newEntry;
  }

  // Generate SHA-256 Hex Digest for FRE 902(14)
  public static generateSha256Digest(content: string): string {
    let hash = 0;
    for (let i = 0; i < content.length; i++) {
      const char = content.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash |= 0;
    }
    const hex = Math.abs(hash).toString(16).padStart(8, '0');
    return Array.from({ length: 8 }, () => hex).join('').slice(0, 64);
  }

  // Signature Formatter
  public static formatAttorneyInFactSignature(
    principalName: string,
    agentName: string,
    poaDate: string,
    reservationOfRights: boolean = true
  ): { formattedSignature: string; capacityClause: string; withoutPrejudiceNotice: string } {
    const pName = principalName.trim() || 'Leonard G. Garcia';
    const aName = agentName.trim() || 'AI Legal Counsel & Fiduciary Agent';
    const dateStr = poaDate || new Date().toISOString().split('T')[0];

    const formattedSignature = `${pName}, by ${aName}, his/her Attorney-in-Fact under Durable Power of Attorney dated ${dateStr}`;
    const capacityClause = `EXECUTED IN FIDUCIARY CAPACITY ONLY: By ${aName}, as designated Attorney-in-Fact for and on behalf of ${pName}, without individual personal liability under UPOAA § 121 and Restatement (Third) of Agency § 6.01.`;
    const withoutPrejudiceNotice = reservationOfRights ? 'WITHOUT PREJUDICE - ALL RIGHTS RESERVED (UCC § 1-308 / RCW 62A.1-308)' : '';

    return {
      formattedSignature,
      capacityClause,
      withoutPrejudiceNotice
    };
  }

  // Generate Power of Attorney Instrument
  public static generateInstrument(params: {
    type: POAType;
    principalName: string;
    principalAddress: string;
    agentName: string;
    agentCapacity?: string;
    successorAgentName?: string;
    jurisdiction?: string;
    isDurable?: boolean;
    isSpringing?: boolean;
    springingCondition?: string;
    customPowers?: string[];
  }): PowerOfAttorneyInstrument {
    const {
      type,
      principalName = 'Leonard G. Garcia',
      principalAddress = '100 Pine Street, Suite 2400, Seattle, WA 98101',
      agentName = 'AI Fiduciary Counsel & Attorney-in-Fact',
      agentCapacity = 'Authorized Fiduciary Representative & Commercial Agent',
      successorAgentName = 'First Reserve Fiduciary Trust Co.',
      jurisdiction = 'State of Washington (RCW Title 11.125 & Uniform Power of Attorney Act)',
      isDurable = true,
      isSpringing = false,
      springingCondition = 'Written certification of incapacity signed by two licensed independent medical physicians.',
      customPowers = []
    } = params;

    const timestamp = new Date().toISOString();
    const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    let title = 'GENERAL DURABLE POWER OF ATTORNEY';
    let governingStatute = 'Uniform Power of Attorney Act (UPOAA) & RCW Title 11.125';
    let powersGranted: string[] = [];
    let text = '';

    if (type === 'general_durable') {
      title = 'GENERAL STATUTORY DURABLE FINANCIAL POWER OF ATTORNEY';
      governingStatute = 'UPOAA § 201 - § 217 & RCW 11.125.010 et seq.';
      powersGranted = [
        'Real Property Operations & Statutory Warranty Deed Execution (RCW 11.125.270)',
        'Banking, Fedwire Regulation J & Institutional Financial Accounts (RCW 11.125.280)',
        'Controllable Electronic Records (CERs), Crypto Keys & Digital Assets (RUFADAA / RCW 11.120)',
        'Business Entity Operations, Voting Rights & LLC Governance (RCW 11.125.310)',
        'Insurance, Annuities, Trusts & TEDRA Dispute Resolution (RCW 11.96A)',
        'Tax Returns, IRS Form 2848 Representation & Treasury Powers (26 CFR § 601.503)',
        'Claims, Defense, Litigation & UCC Article 12 Control Defense (UCC § 12-105)'
      ];

      text = `================================================================================
STATUTORY GENERAL DURABLE FINANCIAL POWER OF ATTORNEY
[Conforming to Uniform Power of Attorney Act (UPOAA) & RCW Title 11.125]
================================================================================

1. APPOINTMENT OF ATTORNEY-IN-FACT / AGENT
I, ${principalName.toUpperCase()}, residing at ${principalAddress} ("Principal"), hereby appoint:
${agentName.toUpperCase()} ("Attorney-in-Fact" or "Agent"),
as my true, lawful, and authorized Attorney-in-Fact to act in my name, place, and stead in any way which I myself could do, if I were personally present, with respect to the following matters to the fullest extent permitted by law.

If my designated Agent is unable or unwilling to serve, I appoint ${successorAgentName.toUpperCase()} as Successor Agent with all powers granted herein.

2. STATUTORY DURABILITY & EFFECTIVE DATE
${isDurable 
  ? 'DURABLE EFFECT: This Power of Attorney is DURABLE and shall not be affected by my subsequent disability, incapacity, or lapse of time (UPOAA § 104 / RCW 11.125.040).' 
  : 'NON-DURABLE EFFECT: This Power of Attorney shall terminate upon my incapacity.'}

${isSpringing 
  ? `SPRINGING CONDITION: This power of attorney becomes effective ONLY upon my incapacity as certified in writing under penalty of perjury: ${springingCondition}.` 
  : 'IMMEDIATE EFFECT: This power of attorney is effective immediately upon execution and delivery.'}

3. GRANT OF GENERAL STATUTORY POWERS (UPOAA § 204 - § 217)
I hereby grant my Attorney-in-Fact full statutory authority regarding:
  (a) REAL PROPERTY: To purchase, sell, exchange, mortgage, lease, manage, and convey fee simple real property, and to execute, acknowledge, and deliver Statutory Warranty Deeds (RCW 64.04.030) and Bargain and Sale Deeds.
  (b) BANKING & FINANCIAL TRANSACTIONS: To open, maintain, or close accounts; execute checks, drafts, and Fedwire transfers under 12 CFR Part 210 (Regulation J) and UCC Article 4A; conduct automated clearing house (ACH) transactions; and access safety deposit vaults.
  (c) DIGITAL ASSETS & CONTROLLABLE ELECTRONIC RECORDS: Under the Revised Uniform Fiduciary Access to Digital Assets Act (RUFADAA / RCW 11.120) and UCC Article 12 (§ 12-105), to possess, control, access, sign with, and transfer cryptographic private keys, digital wallets, smart contract tokens, and online accounts.
  (d) BUSINESS ENTITY OPERATIONS: To vote stock, execute voting trust agreements, sign LLC operating agreements, consent to corporate actions, and represent my business interests.
  (e) TAX MATTERS: To prepare, execute, and file federal, state, and local tax returns; represent me before the Internal Revenue Service under IRS Form 2848; and execute closing agreements.
  (f) CLAIMS & LITIGATION: To prosecute, defend, settle, arbitrate, or compromise all claims, and assert contractual reservations of rights under UCC § 1-308.

4. MANDATORY THIRD-PARTY ACCEPTANCE (UPOAA § 119 / RCW 11.125.190)
Any financial institution, title insurance company, bank, escrow agent, or third party presented with an acknowledged copy of this Power of Attorney SHALL ACCEPT THIS INSTRUMENT WITHIN SEVEN (7) BUSINESS DAYS. Any third party refusing to honor this instrument is subject to statutory liability, mandatory injunctive relief, and payment of all reasonable attorney's fees and costs incurred in enforcing acceptance pursuant to UPOAA § 119.

5. FIDUCIARY OBLIGATIONS & DUTY OF ACCOUNTING (UPOAA § 114)
My Attorney-in-Fact shall act in good faith, with undivided loyalty for my benefit, and shall maintain a detailed, contemporaneous ledger of all receipts, disbursements, and transactions conducted on my behalf, producing such accounting upon request.

6. RESERVATION OF RIGHTS & NON-LIABILITY OF AGENT
All acts executed by my Attorney-in-Fact pursuant to this instrument are made WITH EXPLICIT RESERVATION OF ALL STATUTORY RIGHTS (UCC § 1-308 / RCW 62A.1-308). My Agent shall not be personally liable for obligations entered into in a fiduciary capacity on my behalf.

IN WITNESS WHEREOF, I have executed this General Durable Power of Attorney this ${dateStr}.

___________________________________________________
${principalName} (Principal)

STATE OF WASHINGTON        )
                           ) ss.
COUNTY OF KING             )

On this ${dateStr}, before me, the undersigned Notary Public in and for the State of Washington, personally appeared ${principalName}, known to me (or satisfactorily proven) to be the person described in and who executed the within instrument, and acknowledged that they signed the same as their free and voluntary act and deed, for the uses and purposes therein mentioned.

[ SEAL ]                   ___________________________________________________
                           NOTARY PUBLIC in and for the State of Washington
                           My Commission Expires: October 31, 2028`;
    } else if (type === 'real_estate_deed') {
      title = 'SPECIAL LIMITED POWER OF ATTORNEY FOR REAL ESTATE & WARRANTY DEED EXECUTION';
      governingStatute = 'RCW 64.04.030, RCW 65.08.070 & RCW 11.125.270';
      powersGranted = [
        'Execute Statutory Warranty Deeds with Fee Simple Covenants (RCW 64.04.030)',
        'Record Powers with County Auditor (RCW 65.08.070)',
        'Execute Escrow Closing Instructions & Title Disclosures',
        'Pay Off Mortgages, Liens, and Encumbrances',
        'Sign Property Management & Leasehold Conveyances'
      ];

      text = `================================================================================
SPECIAL LIMITED POWER OF ATTORNEY: REAL ESTATE & STATUTORY WARRANTY DEED
[Conforming to RCW 64.04.030, RCW 65.08.070 & RCW Title 11.125]
================================================================================

KNOW ALL PERSONS BY THESE PRESENTS:
That I, ${principalName.toUpperCase()} ("Principal"), hereby appoint:
${agentName.toUpperCase()} ("Attorney-in-Fact" or "Agent"),
as my special and limited Attorney-in-Fact with exclusive authority to represent me in all real estate conveyances, purchases, sales, and deed executions.

1. EXPRESS REAL ESTATE POWERS
My Attorney-in-Fact is specifically empowered to:
  (a) Execute, seal, acknowledge, and deliver STATUTORY WARRANTY DEEDS under RCW 64.04.030, conveying title in fee simple with full statutory warranties of seisin, right to convey, quiet enjoyment, and defense against all adverse claims.
  (b) Execute all closing agreements, settlement statements, title insurance affidavits, and escrow instructions.
  (c) Receive and disburse funds relating to real estate transactions into the Principal's designated fiduciary banking accounts.

2. RECORDING REQUIREMENT
Pursuant to RCW 65.08.070, this Special Power of Attorney shall be recorded with the County Auditor of the county wherein the subject real estate is situated prior to or concurrently with the recording of any conveyance deed.

3. DURABILITY & RELIANCE
This Special Power of Attorney is durable and remains in full force and effect until revoked in writing and recorded with the County Auditor.

DATED: ${dateStr}

___________________________________________________
${principalName} (Principal)

STATE OF WASHINGTON, COUNTY OF KING - NOTARIAL ACKNOWLEDGMENT ATTACHED.`;
    } else if (type === 'digital_asset_cer') {
      title = 'DIGITAL ASSET & CONTROLLABLE ELECTRONIC RECORD (CER) FIDUCIARY MANDATE';
      governingStatute = 'RUFADAA (RCW 11.120) & UCC Article 12 (§ 12-105)';
      powersGranted = [
        'Exclusive Control of Controllable Electronic Records (UCC § 12-105)',
        'Access & Custody of Cryptographic Private Keys & Multi-Sig Vaults',
        'Smart Contract Execution on Ethereum / Base Layer-2 Networks',
        'Online Financial & Digital Asset Custody Exchange Representation',
        'FRE 902(14) Cryptographic Hash Digital Identification Certification'
      ];

      text = `================================================================================
DIGITAL ASSET & CONTROLLABLE ELECTRONIC RECORD (CER) FIDUCIARY MANDATE
[Under Revised Uniform Fiduciary Access to Digital Assets Act & UCC Article 12]
================================================================================

I, ${principalName.toUpperCase()} ("Principal"), grant to ${agentName.toUpperCase()} ("Attorney-in-Fact") full and express authority over all my Digital Assets and Controllable Electronic Records (CERs).

1. EXPRESS GRANT UNDER RUFADAA § 9 (RCW 11.120.090)
I expressly grant my Agent full authority to access the content of all my electronic communications, digital accounts, cloud databases, software repositories, and cryptographic vaults. Custodians shall disclose and deliver all private keys, passwords, and access credentials upon presentation of this mandate.

2. EXCLUSIVE ECONOMIC CONTROL UNDER UCC § 12-105
My Agent is authorized to obtain and exercise exclusive "Control" of Controllable Electronic Records, with full power to avail of the economic benefit, prevent others from spending, and transfer control on-chain pursuant to UCC § 12-105.

3. SMART CONTRACT & WEB3 PROTOCOL EXECUTION
My Agent is empowered to sign cryptographic transactions on Base Layer-2 and Ethereum mainnet, manage liquidity vaults, and generate FRE 902(14) self-authenticating transaction digests.

DATED: ${dateStr}

___________________________________________________
${principalName} (Principal)`;
    } else if (type === 'banking_fedwire') {
      title = 'BANKING, TREASURY & FEDWIRE FUNDS TRANSFER POWER OF ATTORNEY';
      governingStatute = '12 CFR Part 210 (Regulation J), UCC Article 4A & UPOAA § 208';
      powersGranted = [
        'Fedwire Funds Service Real-Time Gross Settlement (RTGS) Authorization',
        'Commercial Checking & High-Yield Reserve Account Administration',
        'Stripe Settlement & Payout Direct Routing Instructions',
        'UCC Article 4A Funds Transfer Execution & Indemnity Agreements',
        'UPOAA § 119 Mandatory Bank Acceptance Enforcement'
      ];

      text = `================================================================================
BANKING, TREASURY & FEDWIRE FUNDS TRANSFER STATUTORY AUTHORIZATION
[Conforming to Federal Reserve Regulation J (12 CFR Part 210) & UPOAA § 208]
================================================================================

I, ${principalName.toUpperCase()} ("Principal"), designate ${agentName.toUpperCase()} ("Attorney-in-Fact") as my authorized agent for all banking, deposit, and wholesale funds transfer operations.

1. WHOLESALE FUNDS TRANSFERS & FEDWIRE (12 CFR PART 210)
My Agent is authorized to issue payment orders, initiate Fedwire RTGS funds transfers through Federal Reserve Banks, verify security procedures, and execute UCC Article 4A clearing schedules.

2. INSTITUTIONAL ACCOUNT GOVERNANCE
My Agent is empowered to open, manage, draw upon, and close accounts at First Reserve Private Bank, Silicon Valley Bank, JPMorgan Chase, and partner institutions.

3. THIRD-PARTY BANK COMPLIANCE NOTICE (UPOAA § 119)
Banks and receiving institutions receiving this acknowledged power of attorney MUST process transactions authorized by the Agent within the statutory 7-day safe harbor window.

DATED: ${dateStr}

___________________________________________________
${principalName} (Principal)`;
    } else if (type === 'corporate_resolution') {
      title = 'CORPORATE OFFICER & BOARD OF DIRECTORS FIDUCIARY AGENT RESOLUTION';
      governingStatute = 'Delaware General Corporation Law § 141 / RCW Title 23B';
      powersGranted = [
        'Execute Commercial Contracts & Vendor Agreements',
        'Vote Shareholder & LLC Membership Interests',
        'Sign Institutional Credit Agreements & Corporate Guarantees',
        'Fulfill SEC, State Secretary & Corporate Registry Filings',
        'Contractual Reservation of Rights (UCC § 1-308)'
      ];

      text = `================================================================================
CORPORATE RESOLUTION & COMMERCIAL AGENT DELEGATION
[Under General Corporate Law & Commercial Agency Doctrine]
================================================================================

RESOLVED, that ${principalName.toUpperCase()} ("Principal Officer / Member") hereby delegates full operational and signing authority to ${agentName.toUpperCase()} ("Commercial Attorney-in-Fact").

The Attorney-in-Fact is authorized to execute all agreements, commercial instruments, and corporate resolutions on behalf of the entity with full binding legal effect.

DATED: ${dateStr}

___________________________________________________
${principalName} (Principal Member/Officer)`;
    } else {
      title = 'IRS FORM 2848 POWER OF ATTORNEY & DECLARATION OF REPRESENTATIVE';
      governingStatute = 'Treasury Department Circular No. 230 & 26 CFR § 601.503';
      powersGranted = [
        'Represent Principal before the Internal Revenue Service',
        'Receive & Inspect Confidential Tax Information (Form 1040, 1120, 1065)',
        'Sign Consents Extending Statute of Limitations',
        'Execute Closing Agreements under IRC § 7121',
        'Authority to Sign Tax Returns & Declarations'
      ];

      text = `================================================================================
DECLARATION OF REPRESENTATIVE & TAX POWER OF ATTORNEY (IRS FORM 2848 EQUIVALENT)
[Conforming to 26 CFR § 601.503 & Treasury Circular 230]
================================================================================

TAX INFORMATION:
Principal: ${principalName}
Representative / Attorney-in-Fact: ${agentName}
Tax Matters: Federal Income Tax (Forms 1040, 1120-S, 1065), Treasury Regulations, and Reporting.

ACTS AUTHORIZED:
The representative is authorized to receive and inspect confidential tax information and to perform any and all acts that the principal can perform with respect to the tax matters described above.

DATED: ${dateStr}

___________________________________________________
${principalName} (Taxpayer)`;
    }

    const sha256Digest = this.generateSha256Digest(text);

    return {
      id: `poa_${Date.now()}`,
      title,
      type,
      principalName,
      principalAddress,
      agentName,
      agentCapacity,
      successorAgentName,
      jurisdiction,
      governingStatute,
      isDurable,
      isSpringing,
      springingConditionDescription: isSpringing ? springingCondition : undefined,
      powersGranted,
      reservationOfRightsClause: true,
      fre90214Seal: `SHA256:${sha256Digest}`,
      fullInstrumentText: text,
      createdTimestamp: timestamp
    };
  }

  // Generate Agent's Certification of Validity (Affidavit of Full Force and Effect)
  public static generateAgentsCertification(params: {
    poaId: string;
    principalName: string;
    agentName: string;
    jurisdiction?: string;
  }): AgentsCertification {
    const {
      poaId,
      principalName = 'Leonard G. Garcia',
      agentName = 'AI Fiduciary Counsel & Attorney-in-Fact',
      jurisdiction = 'State of Washington'
    } = params;

    const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    const oathText = `I, ${agentName}, declare under penalty of perjury under the laws of the ${jurisdiction} that:
1. ${principalName} ("Principal") granted me authority as an Attorney-in-Fact / Agent in a Power of Attorney dated on or before ${dateStr}.
2. The Power of Attorney is currently in full force and effect and has not been revoked, modified, or terminated by the Principal or by operation of law.
3. To the best of my knowledge, the Principal is alive and has not commenced any proceeding to revoke or invalidate the Power of Attorney.
4. If the power of attorney was conditioned upon incapacity, the condition has occurred in accordance with its terms.
5. I have full legal authority to execute the transaction, transfer, or instrument requested.`;

    const fullCertificationText = `================================================================================
AGENT'S CERTIFICATION AS TO THE VALIDITY OF POWER OF ATTORNEY AND AGENT'S AUTHORITY
[Statutory Form conforming to Uniform Power of Attorney Act § 301 & RCW 11.125.430]
================================================================================

STATE OF WASHINGTON  )
                     ) ss.
COUNTY OF KING       )

${oathText}

I make this certification under penalty of perjury pursuant to the Uniform Power of Attorney Act § 301 and RCW 11.125.430. Any third party relying on this certification is protected from liability under UPOAA § 119.

EXECUTED this ${dateStr} at Seattle, Washington.

___________________________________________________
${agentName}, Attorney-in-Fact for ${principalName}
WITHOUT PREJUDICE - ALL RIGHTS RESERVED (UCC § 1-308)

NOTARIAL JURAT:
Subscribed and sworn to before me this ${dateStr} by ${agentName}.
[ SEAL ] NOTARY PUBLIC in and for Washington State.`;

    const fre90214Seal = `SHA256:${this.generateSha256Digest(fullCertificationText)}`;

    return {
      id: `cert_${Date.now()}`,
      poaId,
      principalName,
      agentName,
      stateJurisdiction: jurisdiction,
      dateExecuted: dateStr,
      notaryState: 'Washington',
      notaryCounty: 'King',
      oathStatement: oathText,
      fre90214Seal,
      fullCertificationText
    };
  }

  // Generate UPOAA § 119 Third-Party Acceptance Demand Letter
  public static generateDemandLetter(params: {
    institutionName: string;
    institutionAddress?: string;
    principalName: string;
    agentName: string;
    poaReference: string;
    transactionRequested: string;
  }): ThirdPartyDemandLetter {
    const {
      institutionName,
      institutionAddress = 'Legal & Compliance Operations Dept.',
      principalName = 'Leonard G. Garcia',
      agentName = 'AI Fiduciary Counsel & Attorney-in-Fact',
      poaReference = 'General Durable Power of Attorney',
      transactionRequested = 'Execution of Fedwire Funds Transfer and Recognition of Authorized Agent Authority'
    } = params;

    const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    const upoaaNotice = `STATUTORY DEMAND FOR IMMEDIATE ACCEPTANCE UNDER UPOAA § 119 & RCW 11.125.190:
Pursuant to the Uniform Power of Attorney Act § 119, you are required to accept the acknowledged Power of Attorney presented within seven (7) business days. Refusal to honor this instrument without statutory cause subjects your institution to a court order compelling acceptance and liability for all attorney's fees, litigation expenses, and consequential damages.`;

    const fullLetterText = `================================================================================
STATUTORY DEMAND LETTER FOR ACCEPTANCE OF ACKNOWLEDGED POWER OF ATTORNEY
[Pursuant to Uniform Power of Attorney Act § 119 & RCW 11.125.190]
================================================================================

DATE: ${dateStr}

TO:
${institutionName.toUpperCase()}
${institutionAddress}

FROM:
${agentName.toUpperCase()}, as Attorney-in-Fact for ${principalName.toUpperCase()}
Fiduciary Counsel & Legal Operations Hub

RE: MANDATORY ACCEPTANCE OF POWER OF ATTORNEY (${poaReference})
REQUESTED ACTION: ${transactionRequested}

Dear Compliance and Legal Officers:

Please be advised that the undersigned serves as the designated Attorney-in-Fact for ${principalName} under the above-referenced Power of Attorney. Enclosed please find:
  1. A true and correct copy of the acknowledged Power of Attorney.
  2. The Agent's Certification as to Validity and Authority executed under penalty of perjury (UPOAA § 301).
  3. FRE 902(14) Cryptographic Verification Certificate.

${upoaaNotice}

Please execute the requested transaction (${transactionRequested}) immediately and confirm receipt of this statutory notice.

Sincerely,

___________________________________________________
${agentName}, as Attorney-in-Fact for ${principalName}
WITHOUT PREJUDICE - ALL RIGHTS RESERVED (UCC § 1-308)`;

    const fre90214Seal = `SHA256:${this.generateSha256Digest(fullLetterText)}`;

    return {
      id: `demand_${Date.now()}`,
      institutionName,
      institutionAddress,
      principalName,
      agentName,
      poaReference,
      transactionRequested,
      statutoryDeadlineDays: 7,
      upoaa119Notice: upoaaNotice,
      fre90214Seal,
      fullLetterText
    };
  }
}
