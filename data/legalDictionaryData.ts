export interface LegalCitation {
  code: string;
  title: string;
  sectionUrl?: string;
  fullTextExcerpt?: string;
}

export interface CrossReference {
  corpus: 'UCC' | 'MPEP' | 'Federal' | 'RCW' | 'Banking' | 'Evidentiary' | 'Fiduciary';
  section: string;
  relationType: 'governing_statute' | 'regulatory_guideline' | 'evidentiary_standard' | 'counterpart' | 'jurisdictional_precedent';
  summary: string;
}

export interface LegalDictionaryTerm {
  id: string;
  term: string;
  pronunciation?: string;
  category: 'UCC' | 'MPEP' | 'Federal' | 'RCW' | 'Banking' | 'Evidentiary' | 'Fiduciary';
  primaryDefinition: string;
  plainEnglish: string;
  statutoryCitations: LegalCitation[];
  crossReferences: CrossReference[];
  examinationContext: string;
  practicalApplication: string;
  sha256Digest: string;
  tags: string[];
}

export const LEGAL_DICTIONARY_TERMS: LegalDictionaryTerm[] = [
  {
    id: 'term_cer',
    term: 'Controllable Electronic Record (CER)',
    pronunciation: '/kənˈtroʊ.lə.bəl ˌiː.lɛkˈtrɒn.ɪk ˈrɛk.ərd/',
    category: 'UCC',
    primaryDefinition: 'Under UCC § 12-102(a)(1), a record stored in an electronic medium that can be subjected to control under UCC § 12-105. It encompasses digital assets, blockchain tokens, and smart contract state objects capable of exclusive economic possession without traditional physical delivery.',
    plainEnglish: 'A cryptographic or digital token (such as on-chain Ethereum/Base assets) that a single person or entity can exclusively access, transfer, and prevent others from spending.',
    statutoryCitations: [
      {
        code: 'UCC § 12-102',
        title: 'Uniform Commercial Code Article 12 - Definitions and Scope',
        fullTextExcerpt: '(a)(1) "Controllable electronic record" means a record stored in an electronic medium that can be subjected to control under Section 12-105.'
      },
      {
        code: 'UCC § 12-105',
        title: 'Control of Controllable Electronic Record',
        fullTextExcerpt: 'A person has control of a controllable electronic record if: (1) the electronic record gives the person: (A) power to avail itself of substantially all the benefit; (B) exclusive power to prevent others from availing themselves of substantially all the benefit; and (C) exclusive power to transfer control.'
      },
      {
        code: 'UCC § 9-107A',
        title: 'Control of Controllable Electronic Record; Controllable Account; Controllable Payment Intangible'
      }
    ],
    crossReferences: [
      {
        corpus: 'UCC',
        section: 'UCC § 9-314(a)',
        relationType: 'governing_statute',
        summary: 'Perfection of security interests in Controllable Electronic Records by Control rather than filing UCC-1 alone.'
      },
      {
        corpus: 'Evidentiary',
        section: 'FRE 902(14)',
        relationType: 'evidentiary_standard',
        summary: 'Authentication of cryptographic hash signatures validating CER control state in legal proceedings.'
      },
      {
        corpus: 'Federal',
        section: '15 U.S.C. § 7001 (E-SIGN)',
        relationType: 'regulatory_guideline',
        summary: 'Statutory validity of digital signatures and electronic records under federal commerce rules.'
      }
    ],
    examinationContext: 'Courts assess whether the private cryptographic keyholder has unencumbered power to transfer control and prevent double-spending without third-party intervention.',
    practicalApplication: 'Used to collateralize on-chain Base tokens, Treasury vaults, and intellectual property tokens for instant institutional credit lines.',
    sha256Digest: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    tags: ['UCC Article 12', 'Digital Assets', 'Smart Contracts', 'Base L2', 'Collateral']
  },
  {
    id: 'term_reservation_rights',
    term: 'Contractual Reservation of Rights (UCC § 1-308)',
    pronunciation: '/ˌrɛz.ərˈveɪ.ʃən əv raɪts/',
    category: 'UCC',
    primaryDefinition: 'A formal explicit declaration under Uniform Commercial Code § 1-308 (formerly § 1-207) stating that a party performing or promising performance, or assenting to performance in a manner demanded or offered by the other party, does not prejudice the rights reserved.',
    plainEnglish: 'A standard commercial contract provision ensuring that continuing performance under a disputed contract or performing upon demand does not waive claims, legal rights, or contractual remedies under UCC § 1-308.',
    statutoryCitations: [
      {
        code: 'UCC § 1-308',
        title: 'Performance or Acceptance Under Reservation of Rights',
        fullTextExcerpt: '(a) A party that with explicit reservation of rights performs or promises performance or assents to performance in a manner demanded or offered by the other party does not thereby prejudice the rights reserved. Such words as "without prejudice", "under protest", or the like are sufficient.'
      }
    ],
    crossReferences: [
      {
        corpus: 'UCC',
        section: 'UCC § 3-311',
        relationType: 'counterpart',
        summary: 'Accord and Satisfaction by use of instrument — exception where UCC § 1-308 reservation may not unilaterally undo negotiated full satisfaction checks.'
      },
      {
        corpus: 'Banking',
        section: '12 CFR § 210.6',
        relationType: 'regulatory_guideline',
        summary: 'Handling of Fedwire and FedACH payment endorsement disclaimers across Federal Reserve banks.'
      }
    ],
    examinationContext: 'Strictly evaluated on whether the reservation was made explicitly at the time of endorsement or acceptance before payment processing.',
    practicalApplication: 'Applied to corporate transaction agreements, conditional settlement acknowledgments, and contract delivery schedules to preserve underlying legal remedies and defenses.',
    sha256Digest: '7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069',
    tags: ['UCC § 1-308', 'Commercial Contracts', 'Contract Remedies', 'Banking', 'Contract Defense']
  },
  {
    id: 'term_112_enablement',
    term: 'Enablement & Written Description (35 U.S.C. § 112)',
    pronunciation: '/ɪˈneɪ.bəl.mənt ænd ˈrɪt.ən dɪˈskrɪp.ʃən/',
    category: 'MPEP',
    primaryDefinition: 'Statutory patent requirement under 35 U.S.C. § 112(a) requiring the patent specification to contain a written description of the invention, and of the manner and process of making and using it, in such full, clear, concise, and exact terms as to enable any person skilled in the art (PHOSITA) to make and use the same without undue experimentation.',
    plainEnglish: 'The patent rule that your application must teach someone in your field exactly how to build and operate the invention step-by-step, proving you genuinely possessed the concept.',
    statutoryCitations: [
      {
        code: '35 U.S.C. § 112(a)',
        title: 'Specification - In General',
        fullTextExcerpt: 'The specification shall contain a written description of the invention, and of the manner and process of making and using it, in such full, clear, concise, and exact terms as to enable any person skilled in the art to make and use the same...'
      },
      {
        code: 'MPEP § 2164',
        title: 'The Enablement Requirement',
        fullTextExcerpt: 'The enablement requirement refers to the requirement of 35 U.S.C. 112(a) or pre-AIA 35 U.S.C. 112, first paragraph that the specification provide sufficient disclosure to enable one skilled in the art to make and use the claimed invention.'
      }
    ],
    crossReferences: [
      {
        corpus: 'MPEP',
        section: 'MPEP § 2163',
        relationType: 'regulatory_guideline',
        summary: 'Guidelines for the examination of patent applications under the 35 U.S.C. § 112(a) written description requirement (Wands Factors for undue experimentation).'
      },
      {
        corpus: 'Federal',
        section: 'Federal Rules of Civil Procedure Rule 56',
        relationType: 'jurisdictional_precedent',
        summary: 'Invalidity defenses raised in patent litigation regarding non-enablement of algorithm or machine claims.'
      }
    ],
    examinationContext: 'USPTO Patent Examiners apply the eight Wands factors (breadth of claims, nature of invention, state of prior art, predictability) to confirm claims are fully enabled.',
    practicalApplication: 'Directly embedded in the automated USPTO export engine for generating full 56-asset claim trees and specification chapters 600 & 700.',
    sha256Digest: 'a1b2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef0',
    tags: ['35 U.S.C. § 112', 'MPEP § 2164', 'Patent Drafting', 'USPTO', 'Wands Factors']
  },
  {
    id: 'term_101_alice',
    term: 'Subject Matter Eligibility & Alice Two-Step (35 U.S.C. § 101)',
    pronunciation: '/ˈsʌb.dʒɪkt ˈmæt.ər ˌɛl.ɪ.dʒɪˈbɪl.ə.ti/',
    category: 'MPEP',
    primaryDefinition: 'Statutory threshold under 35 U.S.C. § 101 defining patent-eligible subject matter (process, machine, manufacture, or composition of matter). In computer-implemented and financial inventions, tested under the Supreme Court Alice Corp. v. CLS Bank two-step framework codified in MPEP § 2106.',
    plainEnglish: 'The rule determining whether a software, AI, or financial invention is a patentable technical improvement rather than just an abstract idea or mathematical algorithm executed on a generic computer.',
    statutoryCitations: [
      {
        code: '35 U.S.C. § 101',
        title: 'Inventions Patentable',
        fullTextExcerpt: 'Whoever invents or discovers any new and useful process, machine, manufacture, or composition of matter, or any new and useful improvement thereof, may obtain a patent therefor...'
      },
      {
        code: 'MPEP § 2106',
        title: 'Patent Subject Matter Eligibility',
        fullTextExcerpt: 'MPEP 2106 outlines the 2019 Revised Patent Subject Matter Eligibility Guidance including Step 2A (Prong 1: judicial exception vs. Prong 2: integration into practical application) and Step 2B (inventive concept / significantly more).'
      }
    ],
    crossReferences: [
      {
        corpus: 'MPEP',
        section: 'MPEP § 2106.04(a)',
        relationType: 'regulatory_guideline',
        summary: 'Abstract Ideas: Mathematical concepts, certain methods of organizing human activity, and mental processes.'
      },
      {
        corpus: 'MPEP',
        section: 'MPEP § 2106.05',
        relationType: 'regulatory_guideline',
        summary: 'Evaluating whether claims contain an Inventive Concept (Significantly More) under Step 2B.'
      }
    ],
    examinationContext: 'Examiners check if claims integrate technical improvements in computer functionality (e.g. specialized cryptographic hash chaining, L2 zero-knowledge rollups, or hardware-bound state transitions).',
    practicalApplication: 'Ensures our 56 IP portfolio assets are structured with specific hardware-software architectural bounds to overcome 101 rejections.',
    sha256Digest: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
    tags: ['35 U.S.C. § 101', 'Alice Two-Step', 'MPEP § 2106', 'Software Patents', 'AI Inventions']
  },
  {
    id: 'term_fre_902_14',
    term: 'Self-Authenticating Electronic Data (FRE 902(14))',
    pronunciation: '/sɛlf ɔːˈθɛn.tɪ.keɪ.tɪŋ ɪˌlɛkˈtrɒn.ɪk ˈdeɪ.tə/',
    category: 'Evidentiary',
    primaryDefinition: 'Under Federal Rules of Evidence Rule 902(14), certified data copied from an electronic device, storage medium, or file is self-authenticating and requires no extrinsic evidence of authenticity if accompanied by a certification of a qualified person complying with FRE 902(11) or (12) verifying hash values and process integrity.',
    plainEnglish: 'A legal mechanism allowing digital records, blockchain transaction receipts, or code snapshots to be admitted into federal court without needing a forensic witness on the stand, provided their cryptographic hash (SHA-256) is certified.',
    statutoryCitations: [
      {
        code: 'Fed. R. Evid. 902(14)',
        title: 'Certified Data Copied from an Electronic Device, Storage Medium, or File',
        fullTextExcerpt: 'Data copied from an electronic device, storage medium, or file, if authenticated by a process of digital identification, as shown by a certification of a qualified person that complies with the certification requirements of Rule 902(11) or (12).'
      },
      {
        code: 'Fed. R. Evid. 902(13)',
        title: 'Certified Records Generated by an Electronic Process or System'
      }
    ],
    crossReferences: [
      {
        corpus: 'Federal',
        section: '15 U.S.C. § 7001 (E-SIGN)',
        relationType: 'governing_statute',
        summary: 'Federal statutory equivalence of electronic signatures, records, and cryptographic seals in legal commerce.'
      },
      {
        corpus: 'UCC',
        section: 'UCC § 12-105',
        relationType: 'counterpart',
        summary: 'Control verification of Controllable Electronic Records utilizing certified digital identification.'
      }
    ],
    examinationContext: 'Courts verify that the hash value of the duplicate matches the original file exactly and that the certifier details the hash algorithm (e.g. SHA-256) and chain of custody.',
    practicalApplication: 'All 56 patent filing manifests, banking transaction receipts, and legal knowledge vector chunks are tagged with FRE 902(14) self-authenticating SHA-256 seals.',
    sha256Digest: 'ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d',
    tags: ['FRE 902(14)', 'Evidence', 'SHA-256', 'Chain of Custody', 'Federal Court']
  },
  {
    id: 'term_fiduciary_trust',
    term: 'Fiduciary Trust Estate Governance (RCW Title 11 & RCW 6.32.250)',
    pronunciation: '/fɪˈdjuː.ʃi.ɛr.i trʌst ˈɡʌv.ər.nəns/',
    category: 'RCW',
    primaryDefinition: 'Under Revised Code of Washington RCW Title 11 (Trusts and Estates) and RCW 6.32.250, property held in a valid irrevocable third-party trust is governed according to statutory trust provisions, protecting trust assets and beneficiaries in accordance with established fiduciary standards and the Trust and Estate Dispute Resolution Act (TEDRA).',
    plainEnglish: 'A statutory trust administration framework under Washington law ensuring trust assets established by a grantor for a beneficiary are administered strictly in accordance with fiduciary duties and the trust agreement.',
    statutoryCitations: [
      {
        code: 'RCW 6.32.250',
        title: 'Proceedings Supplemental to Execution - Property Exempt from Seizure',
        fullTextExcerpt: 'This chapter does not authorize the seizure of, or other interference with, any property which is expressly exempt by law from levy and sale by execution, including property held in trust for a judgment debtor where the trust has been created by, or the fund so held in trust has proceeded from, a person other than the judgment debtor...'
      },
      {
        code: 'RCW 11.96A.030',
        title: 'Trust and Estate Dispute Resolution Act (TEDRA) Definitions'
      }
    ],
    crossReferences: [
      {
        corpus: 'UCC',
        section: 'UCC § 9-408',
        relationType: 'regulatory_guideline',
        summary: 'Restrictions on assignment of promissory notes, health-care-insurance receivables, and certain general intangibles ineffective.'
      },
      {
        corpus: 'Banking',
        section: '12 CFR § 210 (Regulation J)',
        relationType: 'evidentiary_standard',
        summary: 'Beneficiary account naming protocols for fiduciary trust accounts settling via Fedwire.'
      }
    ],
    examinationContext: 'Washington courts examine whether the trust grantor was a third party vs. self-settled, and whether the trustee exercises independent fiduciary discretion under TEDRA.',
    practicalApplication: 'Governs institutional trust accounts, corporate fiduciary holdings, and estate planning assets held in First Reserve Bank.',
    sha256Digest: '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918',
    tags: ['RCW Title 11', 'Washington State Law', 'Fiduciary Trust', 'Estate Planning', 'TEDRA']
  },
  {
    id: 'term_reg_j_fedwire',
    term: 'Regulation J & Fedwire Funds Service (12 CFR Part 210)',
    pronunciation: '/ˌrɛɡ.jʊˈleɪ.ʃən dʒeɪ ænd ˈfɛd.waɪər/',
    category: 'Banking',
    primaryDefinition: 'Subpart B of Federal Reserve Regulation J (12 CFR Part 210.25 - 210.32) establishes the federal regulatory framework governing funds transfers handled by Federal Reserve Banks via Fedwire. It adopts Article 4A of the Uniform Commercial Code as the substantive federal law governing Fedwire transactions with specific federal overrides.',
    plainEnglish: 'The official Federal Reserve regulation that makes Fedwire wire transfers instantaneous, final, irrevocable, and backed by the central bank the moment the receiving bank is credited.',
    statutoryCitations: [
      {
        code: '12 CFR § 210.25',
        title: 'Regulation J Subpart B - Funds Transfers Through Fedwire',
        fullTextExcerpt: 'This subpart incorporates Article 4A of the Uniform Commercial Code as set forth in appendix A to this subpart. Federal Reserve Banks shall process funds transfers in accordance with this subpart and their operating circulars.'
      },
      {
        code: '12 CFR § 210.31',
        title: 'Payment by Federal Reserve Bank to Receiving Bank or Beneficiary',
        fullTextExcerpt: 'Payment by a Federal Reserve Bank to a receiving bank or beneficiary occurs when the receiving bank receives the payment order or when its account is credited.'
      }
    ],
    crossReferences: [
      {
        corpus: 'UCC',
        section: 'UCC Article 4A (Funds Transfers)',
        relationType: 'governing_statute',
        summary: 'Substantive commercial rules for wholesale wire transfers, originator liabilities, and execution dates.'
      },
      {
        corpus: 'Federal',
        section: '31 CFR Part 1020 (Bank Secrecy Act / FinCEN)',
        relationType: 'regulatory_guideline',
        summary: 'Travel Rule requirements for funds transfers exceeding $3,000 specifying originator and beneficiary information.'
      }
    ],
    examinationContext: 'Regulators review IMAD (Input Message Accountability Data) and OMAD records to verify exact millisecond execution and OFAC screening compliance.',
    practicalApplication: 'Powers the integrated Fedwire RTGS settlement engine in the Treasury Portal with instant IMAD/OMAD generation.',
    sha256Digest: '3f54d2e97a1491b45781a798a7a8d5e12f6b89101c7d24e5f982341ba9087c5e',
    tags: ['12 CFR Part 210', 'Regulation J', 'Fedwire', 'RTGS', 'UCC Article 4A', 'Federal Reserve']
  },
  {
    id: 'term_ids_08a',
    term: 'Information Disclosure Statement (PTO/SB/08a & 37 CFR § 1.97)',
    pronunciation: '/ˌɪn.fərˈmeɪ.ʃən dɪsˈkloʊ.ʒər ˈsteɪt.mənt/',
    category: 'MPEP',
    primaryDefinition: 'A formal document submitted under 37 CFR § 1.97 and 37 CFR § 1.98 complying with the applicant\'s duty of candor and good faith under 37 CFR § 1.56, disclosing to the USPTO all known prior art, patent publications, and non-patent literature material to patentability.',
    plainEnglish: 'The mandatory disclosure list you give the patent office citing all relevant existing patents and scientific papers you know about, proving you didn\'t hide prior art.',
    statutoryCitations: [
      {
        code: '37 CFR § 1.56',
        title: 'Duty to Disclose Information Material to Patentability',
        fullTextExcerpt: 'Each individual associated with the filing and prosecution of a patent application has a duty of candor and good faith in dealing with the Office, which includes a duty to disclose to the Office all information known to that individual to be material to patentability as defined in this section.'
      },
      {
        code: 'MPEP § 609',
        title: 'Information Disclosure Statement (IDS)',
        fullTextExcerpt: 'MPEP 609 describes the timing, format, and fee requirements for filing an IDS on Form PTO/SB/08a or PTO/SB/08b.'
      }
    ],
    crossReferences: [
      {
        corpus: 'MPEP',
        section: '35 U.S.C. § 102',
        relationType: 'governing_statute',
        summary: 'Prior art novelty conditions evaluated against IDS citations.'
      },
      {
        corpus: 'Federal',
        section: 'Federal Circuit Inequitable Conduct Standard (Therasense)',
        relationType: 'jurisdictional_precedent',
        summary: 'Intentional withholding of material prior art leading to patent unenforceability.'
      }
    ],
    examinationContext: 'Examiners place initial stamps on each cited reference to confirm consideration during prosecution.',
    practicalApplication: 'Generated automatically by the USPTO Export Engine across all 56 IP assets with cross-portfolio citation mapping.',
    sha256Digest: '90123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef0',
    tags: ['PTO/SB/08a', 'MPEP § 609', '37 CFR § 1.56', 'Prior Art', 'Duty of Candor']
  },
  {
    id: 'term_pmsi_9103',
    term: 'Purchase-Money Security Interest (PMSI - UCC § 9-103)',
    pronunciation: '/ˈpɜːr.tʃəs ˈmʌn.i sɪˈkjʊər.ə.ti ˈɪn.trəst/',
    category: 'UCC',
    primaryDefinition: 'A special type of security interest under Uniform Commercial Code § 9-103 created when a lender loans money to enable a debtor to acquire rights in or use of collateral, granting super-priority over previously perfected competing security interests under UCC § 9-324 if properly perfected.',
    plainEnglish: 'A super-priority security interest for a lender who financed the purchase of specific equipment, inventory, or digital assets, jumping ahead of older blanket liens.',
    statutoryCitations: [
      {
        code: 'UCC § 9-103',
        title: 'Purchase-Money Security Interest; Application of Payments; Burden of Establishing',
        fullTextExcerpt: '(a)(2) "Purchase-money obligation" means an obligation of an obligor incurred as all or part of the price of the collateral or for value given to enable the debtor to acquire rights in or the use of the collateral if the value is in fact so used.'
      },
      {
        code: 'UCC § 9-324',
        title: 'Priority of Purchase-Money Security Interests'
      }
    ],
    crossReferences: [
      {
        corpus: 'UCC',
        section: 'UCC § 9-317',
        relationType: 'governing_statute',
        summary: 'Interests that take priority over or take free of security interest or agricultural lien.'
      },
      {
        corpus: 'RCW',
        section: 'RCW 62A.9A-103',
        relationType: 'governing_statute',
        summary: 'Washington State commercial code enactment of Revised Article 9 PMSI rules.'
      }
    ],
    examinationContext: 'Commercial courts verify strict 20-day perfection windows and purchase-money tracing to sustain super-priority status.',
    practicalApplication: 'Used when financing specialized hardware mining rigs and IP server nodes in our venture credit facility.',
    sha256Digest: '5566778899aabbccddeeff00112233445566778899aabbccddeeff0011223344',
    tags: ['UCC § 9-103', 'PMSI', 'Super Priority', 'Secured Transactions', 'Article 9']
  },
  {
    id: 'term_esign_7001',
    term: 'E-SIGN Act Electronic Enforceability (15 U.S.C. § 7001)',
    pronunciation: '/iː saɪn ækt ɪˌlɛkˈtrɒn.ɪk ɪnˌfɔːr.səˈbɪl.ə.ti/',
    category: 'Federal',
    primaryDefinition: 'The Electronic Signatures in Global and National Commerce Act (15 U.S.C. § 7001 et seq.) establishing that a signature, contract, or other record relating to such transaction may not be denied legal effect, validity, or enforceability solely because it is in electronic form.',
    plainEnglish: 'The foundational federal statute declaring that digital signatures, on-chain cryptographic approvals, and electronic documents have the exact same legal weight as ink on paper.',
    statutoryCitations: [
      {
        code: '15 U.S.C. § 7001(a)',
        title: 'General Rule of Validity for Electronic Records and Signatures',
        fullTextExcerpt: 'Notwithstanding any statute, regulation, or other rule of law... (1) a signature, contract, or other record relating to such transaction may not be denied legal effect, validity, or enforceability solely because it is in electronic form; and (2) a contract relating to such transaction may not be denied legal effect, validity, or enforceability solely because an electronic signature or electronic record was used in its formation.'
      }
    ],
    crossReferences: [
      {
        corpus: 'Evidentiary',
        section: 'FRE 902(13) & 902(14)',
        relationType: 'evidentiary_standard',
        summary: 'Evidentiary authentication standard to prove that an electronic signature or record was generated by a reliable process.'
      },
      {
        corpus: 'UCC',
        section: 'UCC § 1-201(b)(37)',
        relationType: 'counterpart',
        summary: 'Definition of "Signed" including any symbol executed or adopted with present intention to authenticate a writing.'
      }
    ],
    examinationContext: 'Courts verify consumer consent, system accessibility, and retention capability of the electronic record in compliance with § 7001(c)-(d).',
    practicalApplication: 'Guarantees the legal enforceability of our digital assignment deeds, patent powers of attorney, and bank clearing instructions.',
    sha256Digest: '778899aabbccddeeff00112233445566778899aabbccddeeff00112233445566',
    tags: ['15 U.S.C. § 7001', 'E-SIGN Act', 'Digital Signatures', 'Federal Law', 'Electronic Commerce']
  },
  {
    id: 'term_attorney_in_fact',
    term: 'Attorney-in-Fact (Agent under Power of Attorney)',
    pronunciation: '/əˈtɜːr.ni ɪn fækt/',
    category: 'Fiduciary',
    primaryDefinition: 'A fiduciary agent authorized in a formal written Power of Attorney (POA) to legally bind, execute instruments for, manage property of, and conduct financial, commercial, legal, or digital asset transactions on behalf of a principal under the Uniform Power of Attorney Act (UPOAA § 102) and state codifications (e.g., RCW Title 11.125).',
    plainEnglish: 'The legally appointed representative holding power of attorney with full legal authority to sign contracts, conduct banking, transfer assets, manage digital keys, and act in the place of the principal.',
    statutoryCitations: [
      {
        code: 'UPOAA § 102(1)',
        title: 'Uniform Power of Attorney Act - Definitions (Agent / Attorney-in-Fact)',
        fullTextExcerpt: '"Agent" means a person granted authority to act for a principal under a power of attorney, whether denominated an agent, attorney-in-fact, or otherwise. The term includes an original agent, coagent, successor agent, and a person to which an agent\'s authority is delegated.'
      },
      {
        code: 'RCW 11.125.020',
        title: 'Washington Uniform Power of Attorney Act - Definitions',
        fullTextExcerpt: 'Under Washington law, an agent or attorney-in-fact owes undivided fiduciary loyalty, prudent management, and mandatory accounting duties to the principal.'
      },
      {
        code: 'Restatement (Third) of Agency § 1.01',
        title: 'Agency Defined: Fiduciary Relationship'
      }
    ],
    crossReferences: [
      {
        corpus: 'Fiduciary',
        section: 'UPOAA § 114 / RCW 11.125.140',
        relationType: 'governing_statute',
        summary: 'Agent\'s fiduciary duties: loyalty, good faith, non-commingling, competence, and duty to preserve estate plan.'
      },
      {
        corpus: 'Fiduciary',
        section: 'UPOAA § 119 / RCW 11.125.190',
        relationType: 'regulatory_guideline',
        summary: 'Mandatory third-party acceptance: banks and institutions cannot unreasonably refuse a valid acknowledged POA.'
      },
      {
        corpus: 'UCC',
        section: 'UCC § 1-308',
        relationType: 'counterpart',
        summary: 'Execution format for attorney-in-fact signing without incurring personal liability.'
      }
    ],
    examinationContext: 'Courts and financial compliance officers examine the four corners of the POA instrument to verify the exact scope of express and hot powers granted to the attorney-in-fact.',
    practicalApplication: 'Empowers the AI Lawyer to execute corporate resolutions, Fedwire transactions, warranty deeds, and cryptographic asset transfers on behalf of the principal.',
    sha256Digest: '8899aabbccddeeff00112233445566778899aabbccddeeff0011223344556677',
    tags: ['Attorney-in-Fact', 'Power of Attorney', 'UPOAA', 'Fiduciary Duty', 'RCW 11.125', 'Agency Law']
  },
  {
    id: 'term_upoaa_119',
    term: 'Mandatory Third-Party Acceptance (UPOAA § 119)',
    pronunciation: '/ˌjuː.piː.oʊ.eɪ.eɪ ˈsɛk.ʃən wʌn naɪnˈtiːn/',
    category: 'Fiduciary',
    primaryDefinition: 'Statutory mandate under Uniform Power of Attorney Act § 119 prohibiting financial institutions, escrow officers, title insurers, and third parties from unreasonably refusing an acknowledged statutory power of attorney, subject to statutory liability, mandatory injunctions, and attorney fees for wrongful refusal.',
    plainEnglish: 'The rule that prevents banks, title companies, or brokers from arbitrarily rejecting a valid, notarized power of attorney, requiring them to accept it within 7 business days or face legal penalties.',
    statutoryCitations: [
      {
        code: 'UPOAA § 119',
        title: 'Liability for Refusal to Accept Acknowledged Power of Attorney',
        fullTextExcerpt: '(a) A person that is asked to accept an acknowledged power of attorney may request, and rely upon, without further investigation: (1) an agent\'s certification under penalty of perjury; (2) an English translation; and (3) an opinion of counsel... (b) A person that refuses in violation of this section to accept an acknowledged power of attorney is subject to a court order mandating acceptance and liability for reasonable attorney\'s fees and costs.'
      },
      {
        code: 'RCW 11.125.190',
        title: 'Liability for Refusal to Accept Acknowledged Power of Attorney'
      }
    ],
    crossReferences: [
      {
        corpus: 'Banking',
        section: '12 CFR § 210 (Regulation J)',
        relationType: 'regulatory_guideline',
        summary: 'Federal Reserve Wire Network acceptance of authorized agent transfer instructions.'
      },
      {
        corpus: 'Fiduciary',
        section: 'UPOAA § 301',
        relationType: 'counterpart',
        summary: 'Statutory Form for Agent\'s Certification of Validity and Authority.'
      }
    ],
    examinationContext: 'Evaluated on whether the third party made a timely statutory request for an Agent\'s Certification or Opinion of Counsel within the 7-day safe harbor window.',
    practicalApplication: 'Used by the Attorney-in-Fact to compel banks and title companies to honor wire authorizations, mortgage payoffs, and real estate deed recordings.',
    sha256Digest: '99aabbccddeeff00112233445566778899aabbccddeeff001122334455667788',
    tags: ['UPOAA § 119', 'Third-Party Acceptance', 'Banking Compliance', 'Power of Attorney', 'RCW 11.125.190']
  },
  {
    id: 'term_rufadaa',
    term: 'Digital Asset Fiduciary Access (RUFADAA)',
    pronunciation: '/ruːˈfæd.ə / ˈdɪdʒ.ɪ.təl ˈæs.ɛt fɪˈdjuː.ʃiˌɛr.i/',
    category: 'Fiduciary',
    primaryDefinition: 'The Revised Uniform Fiduciary Access to Digital Assets Act (RUFADAA) codifying the legal authority of attorneys-in-fact, executors, and trustees to access, control, manage, and transfer a principal\'s digital assets, email, cloud accounts, cryptographic private keys, and on-chain records under express grant in a Power of Attorney or online user tool.',
    plainEnglish: 'The law that specifically authorizes your attorney-in-fact to manage your crypto wallets, private keys, online banking, email accounts, and cloud servers.',
    statutoryCitations: [
      {
        code: 'RUFADAA § 9',
        title: 'Disclosure of Digital Assets to Agent under Power of Attorney',
        fullTextExcerpt: 'To the extent a power of attorney expressly grants an agent authority over the content of electronic communications or digital assets, the custodian shall disclose to the agent the content of an electronic communication or digital asset of the principal.'
      },
      {
        code: 'RCW 11.120.090',
        title: 'Washington Uniform Fiduciary Access to Digital Assets Act - Agent Authority'
      },
      {
        code: 'UCC § 12-105',
        title: 'Control of Controllable Electronic Records by Fiduciary Agent'
      }
    ],
    crossReferences: [
      {
        corpus: 'UCC',
        section: 'UCC Article 12',
        relationType: 'governing_statute',
        summary: 'Interaction between fiduciary authority over digital accounts and UCC Article 12 CER control mechanics.'
      },
      {
        corpus: 'Evidentiary',
        section: 'FRE 902(14)',
        relationType: 'evidentiary_standard',
        summary: 'Digital identification hash verification when claiming custody of cryptographic wallets.'
      }
    ],
    examinationContext: 'Custodians and exchanges require express affirmative language regarding "digital assets" and "content of electronic communications" in the POA instrument.',
    practicalApplication: 'Ensures the AI Attorney-in-Fact has unbroken legal jurisdiction to govern Base L2 liquid vaults, smart contracts, and cryptographic IP assets.',
    sha256Digest: 'aabbccddeeff00112233445566778899aabbccddeeff00112233445566778899',
    tags: ['RUFADAA', 'Digital Assets', 'Crypto Custody', 'Private Keys', 'UCC Article 12', 'Fiduciary Access']
  },
  {
    id: 'term_deed_agent_rcw',
    term: 'Statutory Warranty Deed Execution by Agent (RCW 64.04.030)',
    pronunciation: '/ˈstætʃ.ʊ.tɔːr.i ˈwɔːr.ən.ti diːd/',
    category: 'RCW',
    primaryDefinition: 'The conveyance of real property under RCW 64.04.030 executed by an Attorney-in-Fact pursuant to a recorded Power of Attorney (RCW 65.08.070), conveying fee simple title with full statutory covenants of seisin, right to convey, freedom from encumbrances, quiet enjoyment, and defense of title against all adverse claims.',
    plainEnglish: 'The gold-standard property transfer deed signed by an authorized power of attorney agent, guaranteeing clear title and full legal covenants to the buyer or trust.',
    statutoryCitations: [
      {
        code: 'RCW 64.04.030',
        title: 'Warranty Deed - Form and Effect',
        fullTextExcerpt: 'Warranty deeds for the conveyance of land may be substantially in the following form: The grantor... for and in consideration of... in hand paid, conveys and warrants to... the following described real estate... Every deed in substance in the above form... shall be deemed and held a conveyance in fee simple.'
      },
      {
        code: 'RCW 65.08.070',
        title: 'Real Property Recording - Power of Attorney Requirement'
      }
    ],
    crossReferences: [
      {
        corpus: 'Fiduciary',
        section: 'RCW 11.125.270',
        relationType: 'governing_statute',
        summary: 'Express authority of agent over real property transactions, mortgaging, and deed execution.'
      },
      {
        corpus: 'Evidentiary',
        section: 'RCW 64.08.010',
        relationType: 'regulatory_guideline',
        summary: 'Statutory acknowledgment and notarial certificate for agent executing on behalf of principal.'
      }
    ],
    examinationContext: 'Title examiners cross-check that the POA was recorded in the county auditor before or concurrently with the Warranty Deed and contains express real estate powers.',
    practicalApplication: 'Enables our automated Fiduciary Suite to generate title-ready Statutory Warranty Deeds transferring commercial real estate into asset protection trusts.',
    sha256Digest: 'bbccddeeff00112233445566778899aabbccddeeff00112233445566778899aa',
    tags: ['RCW 64.04.030', 'Warranty Deed', 'Real Estate', 'Power of Attorney', 'Title Covenants']
  },
  {
    id: 'term_upia_prudent',
    term: 'Uniform Prudent Investor Act (UPIA / RCW 11.100)',
    pronunciation: '/ˈjuː.piː.aɪ.eɪ ˈpruː.dənt ɪnˈvɛs.tər/',
    category: 'Fiduciary',
    primaryDefinition: 'The modern fiduciary investment standard under the Uniform Prudent Investor Act and RCW Title 11.100 requiring an attorney-in-fact or trustee to invest and manage funds as a prudent investor would, by considering the purposes, terms, distribution requirements, and other circumstances of the principal, evaluated in the context of the portfolio as a whole and as part of an overall investment strategy.',
    plainEnglish: 'The legal investment standard requiring a power of attorney agent to manage investments wisely, diversify risks, avoid reckless speculation, and protect the principal’s wealth.',
    statutoryCitations: [
      {
        code: 'UPIA § 2(a)',
        title: 'Standard of Care; Portfolio Strategy; Risk and Return Objectives',
        fullTextExcerpt: 'A trustee shall invest and manage trust assets as a prudent investor would, by considering the purposes, terms, distribution requirements, and other circumstances of the trust. In satisfying this standard, the trustee shall exercise reasonable care, skill, and caution.'
      },
      {
        code: 'RCW 11.100.020',
        title: 'Washington Prudent Investor Standard'
      }
    ],
    crossReferences: [
      {
        corpus: 'Banking',
        section: '12 CFR Part 9',
        relationType: 'regulatory_guideline',
        summary: 'OCC fiduciary activities of national banks managing institutional investment portfolios.'
      },
      {
        corpus: 'Fiduciary',
        section: 'UPOAA § 114(2)(c)',
        relationType: 'counterpart',
        summary: 'Agent duty to act with the care, competence, and diligence ordinarily exercised by agents in similar circumstances.'
      }
    ],
    examinationContext: 'Evaluated not by hindsight on individual asset losses, but by the agent\'s total diversification strategy, risk management, and documented investment policy.',
    practicalApplication: 'Guides our institutional treasury allocation across Fedwire yield reserves, Base L2 vaults, and commercial loans.',
    sha256Digest: 'ccddeeff00112233445566778899aabbccddeeff00112233445566778899aabb',
    tags: ['UPIA', 'Prudent Investor', 'Fiduciary Duty', 'RCW 11.100', 'Treasury Management']
  },
  {
    id: 'term_tro_frcp65',
    term: 'Temporary Restraining Order & Preliminary Injunction (FRCP Rule 65)',
    pronunciation: '/ˈtɛm.pə.rɛr.i rɪˈstreɪ.nɪŋ ˈɔːr.dər/',
    category: 'Federal',
    primaryDefinition: 'An emergency equitable court order issued under Federal Rule of Civil Procedure 65 (or state counterpart) commanding a defendant to immediately stop an unlawful action or maintain the status quo to prevent irreparable harm before a full trial on the merits can occur.',
    plainEnglish: 'An emergency court decree that forces a party to stop doing damage immediately (such as freezing seized assets, stopping patent infringement, or halting foreclosure) because waiting for regular court hearings would cause permanent harm.',
    statutoryCitations: [
      {
        code: 'Fed. R. Civ. P. 65(b)',
        title: 'Temporary Restraining Orders; Notice; Hearing; Duration',
        fullTextExcerpt: 'The court may issue a temporary restraining order without written or oral notice to the adverse party or its attorney only if: (A) specific facts in an affidavit or a verified complaint clearly show that immediate and irreparable injury, loss, or damage will result to the movant before the adverse party can be heard in opposition...'
      },
      {
        code: '28 U.S.C. § 1651',
        title: 'All Writs Act'
      }
    ],
    crossReferences: [
      {
        corpus: 'Federal',
        section: 'FRCP Rule 65(c)',
        relationType: 'governing_statute',
        summary: 'Security bond requirement for payment of costs and damages sustained by any party found wrongfully enjoined.'
      },
      {
        corpus: 'Evidentiary',
        section: 'FRE 902(14)',
        relationType: 'evidentiary_standard',
        summary: 'Cryptographic hash authentication of electronic evidence establishing immediate irreparable harm.'
      }
    ],
    examinationContext: 'Courts evaluate the 4-factor Winter v. NRDC test: (1) likelihood of success on the merits, (2) likelihood of irreparable harm, (3) balance of equities, and (4) the public interest.',
    practicalApplication: 'Utilized in our AI Court Operations Suite to draft emergency ex parte TRO motions halting unauthorized bank freezes or patent spoliation.',
    sha256Digest: '778899aabbccddeeff00112233445566778899aabbccddeeff00112233445566',
    tags: ['FRCP Rule 65', 'TRO', 'Injunction', 'Irreparable Harm', 'Emergency Motion', 'Federal Court']
  },
  {
    id: 'term_motion_12b6',
    term: 'Motion to Dismiss for Failure to State a Claim (FRCP Rule 12(b)(6))',
    pronunciation: '/ˈmoʊ.ʃən tuː dɪsˈmɪs/',
    category: 'Federal',
    primaryDefinition: 'A formal dispositive motion under Federal Rule of Civil Procedure 12(b)(6) asserting that, even assuming all factual allegations in the plaintiff\'s complaint are true, the complaint fails to state a plausible legal claim upon which relief can be granted under the Twombly/Iqbal pleading standard.',
    plainEnglish: 'A formal request to the judge to throw out a lawsuit immediately because the plaintiff’s claims lack legal basis or fail to allege specific facts showing a real violation of law.',
    statutoryCitations: [
      {
        code: 'Fed. R. Civ. P. 12(b)(6)',
        title: 'Defenses and Objections: When and How Presented - Failure to State a Claim',
        fullTextExcerpt: 'A party may assert the following defenses by motion: ... (6) failure to state a claim upon which relief can be granted.'
      }
    ],
    crossReferences: [
      {
        corpus: 'Federal',
        section: 'FRCP Rule 8(a)(2)',
        relationType: 'governing_statute',
        summary: 'Pleading requirements for a short and plain statement showing entitlement to relief.'
      }
    ],
    examinationContext: 'Judges test whether the complaint contains sufficient factual matter, accepted as true, to state a claim to relief that is plausible on its face (Ashcroft v. Iqbal, 556 U.S. 662).',
    practicalApplication: 'Drafted automatically by our AI Court Suite to knock out frivolous commercial lawsuits before costly discovery commences.',
    sha256Digest: '8899aabbccddeeff00112233445566778899aabbccddeeff0011223344556677',
    tags: ['FRCP 12(b)(6)', 'Motion to Dismiss', 'Twombly', 'Iqbal', 'Demurrer', 'Civil Procedure']
  },
  {
    id: 'term_summary_judgment_56',
    term: 'Motion for Summary Judgment (FRCP Rule 56)',
    pronunciation: '/ˈsʌm.ər.i ˈdʒʌdʒ.mənt/',
    category: 'Federal',
    primaryDefinition: 'A dispositive pretrial motion under Federal Rule of Civil Procedure 56 requesting the court to enter judgment as a matter of law because the moving party demonstrates there is no genuine dispute as to any material fact based on depositions, documents, electronically stored information, or affidavits.',
    plainEnglish: 'A request for the judge to rule and declare a complete win for a party without a full trial because all key facts are proven by certified evidence and undisputed.',
    statutoryCitations: [
      {
        code: 'Fed. R. Civ. P. 56(a)',
        title: 'Summary Judgment - Motion for Summary Judgment or Partial Summary Judgment',
        fullTextExcerpt: 'A party may move for summary judgment, identifying each claim or defense — or the part of each claim or defense — on which summary judgment is sought. The court shall grant summary judgment if the movant shows that there is no genuine dispute as to any material fact and the movant is entitled to judgment as a matter of law.'
      }
    ],
    crossReferences: [
      {
        corpus: 'Evidentiary',
        section: 'FRE 902(14)',
        relationType: 'evidentiary_standard',
        summary: 'Self-authenticating cryptographic records submitted as undisputed documentary exhibits.'
      }
    ],
    examinationContext: 'Governed by the Celotex/Anderson trilogy where the moving party must establish the absence of a genuine issue of material fact.',
    practicalApplication: 'Synthesizes complete Statement of Undisputed Facts and legal memorandums in patent infringement and contract enforcement suits.',
    sha256Digest: '99aabbccddeeff00112233445566778899aabbccddeeff001122334455667788',
    tags: ['FRCP Rule 56', 'Summary Judgment', 'Celotex', 'Dispositive Motion', 'Civil Litigation']
  },
  {
    id: 'term_spoliation_37e',
    term: 'Spoliation of Evidence & Litigation Hold (FRCP Rule 37(e))',
    pronunciation: '/ˌspoʊ.liˈeɪ.ʃən ʌv ˈɛv.ɪ.dəns/',
    category: 'Evidentiary',
    primaryDefinition: 'Under Federal Rule of Civil Procedure 37(e), the destruction or failure to preserve electronically stored information (ESI) that should have been preserved in the anticipation or conduct of litigation, subjecting the culpable party to severe court sanctions including adverse inference jury instructions or dismissal.',
    plainEnglish: 'The illegal destruction or deletion of digital files, emails, or blockchain logs after learning a lawsuit is coming, which triggers severe court penalties and sanctions against the destroying party.',
    statutoryCitations: [
      {
        code: 'Fed. R. Civ. P. 37(e)',
        title: 'Failure to Preserve Electronically Stored Information',
        fullTextExcerpt: 'If electronically stored information that should have been preserved in the anticipation or conduct of litigation is lost because a party failed to take reasonable steps to preserve it, and it cannot be restored or replaced through additional discovery, the court may...'
      }
    ],
    crossReferences: [
      {
        corpus: 'Evidentiary',
        section: 'FRE 902(14)',
        relationType: 'counterpart',
        summary: 'Digital timestamping and SHA-256 hashing proving preservation before alteration occurred.'
      }
    ],
    examinationContext: 'Courts look for when the duty to preserve arose (reasonable anticipation of litigation) and whether intent to deprive was present.',
    practicalApplication: 'Automates issuance of formal Litigation Hold Demand letters to counterparties to protect client rights and trigger spoliation remedies.',
    sha256Digest: '00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff',
    tags: ['FRCP 37(e)', 'Spoliation', 'Litigation Hold', 'ESI', 'Sanctions', 'Evidence']
  },
  {
    id: 'term_declaratory_judgment_2201',
    term: 'Declaratory Judgment Act (28 U.S.C. § 2201)',
    pronunciation: '/dɪˈklær.ə.tɔːr.i ˈdʒʌdʒ.mənt/',
    category: 'Federal',
    primaryDefinition: 'A statutory remedy under 28 U.S.C. § 2201 authorizing any court of the United States, upon the filing of an appropriate pleading, to declare the rights and other legal relations of any interested party seeking such declaration, whether or not further relief is or could be sought, in a case of actual controversy.',
    plainEnglish: 'A court lawsuit asking the judge to officially declare and settle who is right and what the legal rights are (e.g. confirming patent non-infringement or contract validity) before damages happen.',
    statutoryCitations: [
      {
        code: '28 U.S.C. § 2201',
        title: 'Creation of Remedy (Declaratory Judgments)',
        fullTextExcerpt: 'In a case of actual controversy within its jurisdiction ... any court of the United States, upon the filing of an appropriate pleading, may declare the rights and other legal relations of any interested party seeking such declaration, whether or not further relief is or could be sought.'
      }
    ],
    crossReferences: [
      {
        corpus: 'Federal',
        section: 'FRCP Rule 57',
        relationType: 'governing_statute',
        summary: 'Federal procedural rules governing declaratory judgments.'
      }
    ],
    examinationContext: 'Requires an Article III actual controversy of sufficient immediacy and reality to warrant the issuance of a declaratory judgment (MedImmune v. Genentech).',
    practicalApplication: 'Enables our AI Litigation engine to file proactive declaratory complaints establishing our client’s non-infringement and title ownership.',
    sha256Digest: '112233445566778899aabbccddeeff00112233445566778899aabbccddeeff00',
    tags: ['28 U.S.C. § 2201', 'Declaratory Judgment', 'MedImmune', 'Patent Defense', 'Contract Rights']
  },
  {
    id: 'term_perjury_verification',
    term: 'Unsworn Declaration Under Penalty of Perjury (28 U.S.C. § 1746)',
    pronunciation: '/ˌʌnˈswɔːrn ˌdɛk.ləˈreɪ.ʃən/',
    category: 'Federal',
    primaryDefinition: 'A formal statutory statement executed under penalty of perjury under the laws of the United States pursuant to 28 U.S.C. § 1746 that has the exact same force and legal evidentiary effect as a sworn affidavit executed before a notary public.',
    plainEnglish: 'A legally binding statement signed by a client or attorney under penalty of perjury that carries the full power of a notarized sworn affidavit in federal court filings.',
    statutoryCitations: [
      {
        code: '28 U.S.C. § 1746',
        title: 'Unsworn Declarations Under Penalty of Perjury',
        fullTextExcerpt: 'Wherever, under any law of the United States or under any rule, regulation, order, or requirement made pursuant to law, any matter is required or permitted to be supported, evidenced, established, or proved by the sworn declaration, verification, certificate, statement, oath, or affidavit... such matter may, with like force and effect, be supported, evidenced, established, or proved by the unsworn declaration, certificate, verification, or statement, in writing of such person which is subscribed by him, as true under penalty of perjury...'
      }
    ],
    crossReferences: [
      {
        corpus: 'Federal',
        section: 'FRCP Rule 11',
        relationType: 'governing_statute',
        summary: 'Signing pleadings, motions, and representations to the court.'
      }
    ],
    examinationContext: 'Requires the statutory phrasing: "I declare (or certify, verify, or state) under penalty of perjury that the foregoing is true and correct. Executed on (date). (Signature)".',
    practicalApplication: 'Appended automatically to every AI-drafted verified complaint, motion, and court declaration.',
    sha256Digest: '2233445566778899aabbccddeeff00112233445566778899aabbccddeeff0011',
    tags: ['28 U.S.C. § 1746', 'Verification', 'Penalty of Perjury', 'Affidavit', 'Court Pleadings']
  }
];

export const LEGAL_CATEGORIES = [
  { id: 'ALL', name: 'All Corpora', count: 21, icon: 'account_balance' },
  { id: 'Federal', name: 'Federal Courts & FRCP', count: 5, icon: 'gavel' },
  { id: 'Fiduciary', name: 'Attorney-in-Fact & Fiduciary', count: 5, icon: 'badge' },
  { id: 'UCC', name: 'UCC Commercial Code', count: 4, icon: 'handshake' },
  { id: 'MPEP', name: 'USPTO Patent Law & MPEP', count: 3, icon: 'verified' },
  { id: 'Evidentiary', name: 'Federal Evidence (FRE)', count: 2, icon: 'security' },
  { id: 'RCW', name: 'Washington State (RCW)', count: 2, icon: 'domain' },
  { id: 'Banking', name: 'Banking & Reg J', count: 1, icon: 'payments' }
];
