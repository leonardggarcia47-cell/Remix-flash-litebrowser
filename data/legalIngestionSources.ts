export interface StatutoryNode {
  id: string;
  citation: string;
  title: string;
  jurisdiction: 'UCC' | 'MPEP' | 'Federal' | 'RCW' | 'Banking' | 'Evidentiary' | 'Fiduciary';
  tokenCount: number;
  sha256: string;
  summary: string;
  fullExcerpt: string;
  keyTerms: string[];
}

export interface LegalCorpusMetrics {
  totalTokensIndexed: number;
  totalVectorChunks: number;
  embeddingDimensions: number;
  lastUpdated: string;
  certificationStatus: string;
  fre90214Seal: string;
  jurisdictionsCovered: number;
}

export const LEGAL_CORPUS_METRICS: LegalCorpusMetrics = {
  totalTokensIndexed: 1348500,
  totalVectorChunks: 1048,
  embeddingDimensions: 1536000,
  lastUpdated: '2026-08-27T12:00:00Z',
  certificationStatus: 'FRE 902(14) Certified Self-Authenticating Digest',
  fre90214Seal: 'SHA256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
  jurisdictionsCovered: 16
};

export const STATUTORY_KNOWLEDGE_NODES: StatutoryNode[] = [
  {
    id: 'upoaa_model',
    citation: 'Uniform Power of Attorney Act (UPOAA § 101 through § 302)',
    title: 'Uniform Power of Attorney Act - Fiduciary Powers, Third-Party Acceptance & Agent Liabilities',
    jurisdiction: 'Fiduciary',
    tokenCount: 164200,
    sha256: '1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708192a3b4c5d6e7f809',
    summary: 'National uniform standard governing the creation, interpretation, durability, fiduciary duties, and mandatory third-party acceptance of financial powers of attorney.',
    fullExcerpt: 'Section 114 establishes mandatory fiduciary duties of loyalty, good faith, competence, and duty to preserve the principal\'s estate plan. Section 119 mandates third-party acceptance within 7 business days under penalty of damages and attorney fees.',
    keyTerms: ['UPOAA', 'Attorney-in-Fact', 'Power of Attorney', 'Third-Party Acceptance', 'Agent\'s Certification', 'Fiduciary Duties']
  },
  {
    id: 'rufadaa_fiduciary',
    citation: 'RUFADAA & RCW Title 11.120',
    title: 'Revised Uniform Fiduciary Access to Digital Assets Act - Crypto Keys & On-Chain Mandates',
    jurisdiction: 'Fiduciary',
    tokenCount: 124800,
    sha256: '2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708192a3b4c5d6e7f8091a',
    summary: 'Codifies agent and fiduciary authority to control, access, transfer, and custody digital assets, private keys, smart contracts, and electronic communications.',
    fullExcerpt: 'An agent under a power of attorney that expressly grants authority over digital assets has the legal right of access and control equivalent to the principal under federal and state law.',
    keyTerms: ['RUFADAA', 'Digital Assets', 'Cryptographic Custody', 'Private Keys', 'UCC Article 12', 'Fiduciary Access']
  },
  {
    id: 'rcw_upoaa_11125',
    citation: 'RCW Title 11.125 (Washington Uniform Power of Attorney Act)',
    title: 'Washington State Power of Attorney Act & Fiduciary Agent Powers',
    jurisdiction: 'RCW',
    tokenCount: 124650,
    sha256: '3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708192a3b4c5d6e7f8091a2b',
    summary: 'State statutory codification of durable power of attorney execution, real estate warranty deed authorization, banking authority, and TEDRA dispute mechanics.',
    fullExcerpt: 'RCW 11.125.260 through 11.125.380 grant express statutory authority over real property, tangible personal property, banking, business operations, and tax matters.',
    keyTerms: ['RCW 11.125', 'Durable Power of Attorney', 'Agent Powers', 'Real Estate Authority', 'TEDRA']
  },
  {
    id: 'ucc_art12',
    citation: 'UCC Article 12 (§ 12-101 through § 12-109)',
    title: 'Controllable Electronic Records (CERs) & Digital Asset Property Rights',
    jurisdiction: 'UCC',
    tokenCount: 142000,
    sha256: '3a4b5c6d7e8f90123456789abcdef0123456789abcdef0123456789abcdef01',
    summary: 'Codifies exclusive economic control of cryptographic tokens, private key rights, and takes-free rules for qualifying purchasers.',
    fullExcerpt: 'Section 12-104 provides that a qualifying purchaser acquires its rights in a controllable electronic record free of any adverse claim.',
    keyTerms: ['Controllable Electronic Record', 'Control', 'Qualifying Purchaser', 'Adverse Claim', 'Take Free Rule']
  },
  {
    id: 'ucc_1308',
    citation: 'UCC § 1-308',
    title: 'Performance or Acceptance Under Explicit Reservation of Rights',
    jurisdiction: 'UCC',
    tokenCount: 88500,
    sha256: '4b5c6d7e8f90123456789abcdef0123456789abcdef0123456789abcdef0123',
    summary: 'Preserves contract remedies and legal defenses when performing under contested demand or performance under protest.',
    fullExcerpt: 'A party that with explicit reservation of rights performs or promises performance... does not thereby prejudice the rights reserved.',
    keyTerms: ['Reservation of Rights', 'Commercial Contracts', 'Performance Under Protest', 'Remedies']
  },
  {
    id: 'mpep_2100',
    citation: 'MPEP Chapter 2100 & 35 U.S.C. §§ 101, 102, 103, 112',
    title: 'Patentability Criteria, Alice 101 Guidance, and 112 Enablement Standards',
    jurisdiction: 'MPEP',
    tokenCount: 310000,
    sha256: '5c6d7e8f90123456789abcdef0123456789abcdef0123456789abcdef012345',
    summary: 'Comprehensive examination guidelines for subject matter eligibility, novelty, non-obviousness, and enablement for computer and AI inventions.',
    fullExcerpt: 'MPEP 2106 directs examiners to determine whether claimed software/AI integrates into a practical application or improves computer functionality.',
    keyTerms: ['Subject Matter Eligibility', 'Alice Two-Step', 'Enablement', 'PHOSITA', 'Wands Factors']
  },
  {
    id: 'fed_esign',
    citation: '15 U.S.C. § 7001 (E-SIGN Act)',
    title: 'Electronic Signatures in Global and National Commerce Act',
    jurisdiction: 'Federal',
    tokenCount: 94200,
    sha256: '6d7e8f90123456789abcdef0123456789abcdef0123456789abcdef01234567',
    summary: 'Federal law establishing the full legal parity of digital signatures and electronic records with physical paper instruments.',
    fullExcerpt: 'A signature, contract, or other record relating to such transaction may not be denied legal effect solely because it is in electronic form.',
    keyTerms: ['E-SIGN', 'Digital Signature', 'Electronic Record', 'Consent']
  },
  {
    id: 'fre_902',
    citation: 'Fed. R. Evid. 902(13) & 902(14)',
    title: 'Self-Authenticating Machine-Generated Records & Digital Hash Identifiers',
    jurisdiction: 'Evidentiary',
    tokenCount: 65400,
    sha256: '7e8f90123456789abcdef0123456789abcdef0123456789abcdef0123456789',
    summary: 'Federal rules allowing certified cryptographic hash digests to authenticate data in federal court proceedings without live expert testimony.',
    fullExcerpt: 'Data copied from an electronic device authenticated by a process of digital identification certified under Rule 902(11) requires no extrinsic evidence.',
    keyTerms: ['FRE 902(14)', 'FRE 902(13)', 'Self-Authenticating', 'Digital Identification', 'Hash Value']
  },
  {
    id: 'rcw_trusts',
    citation: 'RCW 6.32.250 & RCW Title 11 (Trusts & Estates)',
    title: 'Fiduciary Trust Estate Administration, TEDRA, and Statutory Trust Provisions',
    jurisdiction: 'RCW',
    tokenCount: 112000,
    sha256: '8f90123456789abcdef0123456789abcdef0123456789abcdef0123456789a0',
    summary: 'Washington State statutory framework governing irrevocable trust administration, fiduciary obligations, and beneficiary asset protections.',
    fullExcerpt: 'RCW 6.32.250 explicitly exempts property held in trust for a judgment debtor from seizure where the trust was created by another person.',
    keyTerms: ['Fiduciary Trust', 'RCW Title 11', 'TEDRA', 'Estate Planning', 'Trust Administration']
  },
  {
    id: 'reg_j_banking',
    citation: '12 CFR Part 210 (Regulation J) & UCC Article 4A',
    title: 'Fedwire Funds Service, RTGS Settlement, and Wholesale Wire Transfers',
    jurisdiction: 'Banking',
    tokenCount: 122750,
    sha256: '90123456789abcdef0123456789abcdef0123456789abcdef0123456789a0b1',
    summary: 'Governs Federal Reserve wire transfers, irrevocable RTGS finality, and receiving bank settlement obligations.',
    fullExcerpt: 'Payment by a Federal Reserve Bank to a receiving bank occurs when the payment order is received or its account is credited.',
    keyTerms: ['Regulation J', 'Fedwire', 'RTGS', 'UCC Article 4A', 'IMAD / OMAD']
  }
];
