export type PatentStatus = 'ISSUED_ACTIVE' | 'PENDING_PUBLISHED' | 'PROVISIONAL' | 'PCT_INTERNATIONAL';
export type LienStatus = 'UNENCUMBERED' | 'COLLATERALIZED_ACTIVE' | 'LIEN_PERFECTED_UCC9' | 'IN_LIQUIDATION_GRACE' | 'RELEASED';
export type ValuationMethod = 'INCOME_ROYALTY_RELIEF' | 'MARKET_COMPARABLE' | 'COST_TO_RECREATE' | 'BLENDED_APPRAISAL' | 'MONTE_CARLO_REAL_OPTIONS';

export type TechnologySector =
  | 'ARTIFICIAL_INTELLIGENCE'
  | 'FINTECH_CRYPTOGRAPHY'
  | 'QUANTUM_COMPUTING'
  | 'BIOTECH_GENOMICS'
  | 'AUTONOMOUS_SYSTEMS'
  | 'SEMICONDUCTOR_PHOTONICS'
  | 'NEUROMORPHIC_HARDWARE'
  | 'CLEAN_ENERGY_STORAGE';

export type IpAssetCategory =
  | 'UTILITY_PATENT'
  | 'SEMICONDUCTOR_MASK_WORK'
  | 'ASIC_GDSII_CORE'
  | 'AI_NEURAL_WEIGHTS_CER'
  | 'QUANTUM_ALGORITHM'
  | 'ENCRYPTED_TRADE_SECRET_VAULT'
  | 'TRADEMARK_PORTFOLIO';

export interface PatentClaimSummary {
  claimNumber: number;
  type: 'INDEPENDENT' | 'DEPENDENT';
  textSnippet: string;
  breadthScore: number; // 0-100
  validityScore: number; // 0-100
  vectorEmbeddingId?: string;
  priorArtSimilarityScore?: number; // 0-100 (lower means more novel)
}

export interface PatentAsset {
  id: string;
  patentNumber: string; // e.g. "US 11,842,901 B2"
  title: string;
  abstractText: string;
  inventors: string[];
  assignee: string;
  filingDate: string;
  grantDate: string;
  expirationDate: string;
  cpcClassifications: string[]; // e.g. ["G06N 3/04", "H04L 9/00", "G06Q 20/06"]
  technologySector: TechnologySector;
  assetCategory?: IpAssetCategory;
  status: PatentStatus;
  
  // Claims and Metrics
  totalClaimsCount: number;
  independentClaimsCount: number;
  keyClaims: PatentClaimSummary[];
  forwardCitationsCount: number;
  backwardCitationsCount: number;
  citationVelocityPerYear: number;
  claimStrengthScore: number; // 0-100
  litigationRiskScore: number; // 0-100 (lower is better)
  mpep2100SubjectMatterEligibility: 'CLEAR_101_COMPLIANT' | 'NEEDS_STEP_2B_ASSERTION';

  // Silicon & Model Specs (for hardware/AI assets)
  siliconNodeNm?: number; // e.g. 2nm / 3nm
  tpuFlopsPeak?: string; // e.g. "4.2 PFLOPS FP8"
  modelParameterCount?: string; // e.g. "540 Billion"
  trainingProvenanceZkProof?: string;

  // Valuation Appraisals
  royaltyReliefValuationUsd: number;
  marketComparableValuationUsd: number;
  costToRecreateValuationUsd: number;
  monteCarloOptionValuationUsd?: number;
  appraisedFairMarketValueUsd: number;
  maxLtvPercent: number; // e.g. 65%
  borrowingCapacityUsd: number; // appraised * maxLtvPercent

  // Tokenization and Lien
  lienStatus: LienStatus;
  activeFacilityId?: string;
  tokenizedRegistryId: string; // e.g. "IP-CER-8453-0x9F41...82A"
  spannerAttestationHash: string;
  storageUri?: string; // e.g. "san://nvme-ip-vault/pat_ai_001/file_wrapper.zfs"
  memoryIndexId?: string; // e.g. "VEC-IDX-1536-PAT-001"
  maintenanceFeeStatus: {
    year3_5Paid: boolean;
    year7_5Paid: boolean;
    year11_5Paid: boolean;
    nextWindowDueDate: string;
    abandonmentRisk: 'ZERO' | 'UPCOMING_WINDOW' | 'CRITICAL';
  };
}

export interface IpVectorIndexEntry {
  id: string;
  patentId: string;
  patentNumber: string;
  title: string;
  sector: TechnologySector;
  vectorDimension: number; // 1536
  embeddingMagnitude: number;
  claimIndex: number;
  claimSnippet: string;
  hnswClusterId: number;
  memoryTier: 'L1_SRAM_CACHE' | 'HBM3E_HIGH_BANDWIDTH' | 'DDR5_ECC_PRIMARY';
  latencyMicros: number;
}

export interface IpMemoryMetrics {
  totalVectorsLoaded: number;
  memoryAllocatedGb: number;
  memoryCapacityGb: number;
  hbm3eThroughputGbps: number;
  l1CacheHitRatePercent: number;
  avgCosineSearchLatencyUs: number;
  activeHnswClustersCount: number;
  indexedClaimsCount: number;
  graphNodesCount: number;
  graphEdgesCount: number;
}

export interface IpFileWrapperRecord {
  id: string;
  patentId: string;
  patentNumber: string;
  documentType: 'CERTIFIED_GRANT_DEED' | 'FILE_WRAPPER_HISTORY' | 'UCC1_FINANCING_STATEMENT' | 'USPTO_ASSIGNMENT_RECORD' | 'GDSII_TAPE_OUT_SPEC' | 'CER_CONTROL_CERTIFICATE';
  fileName: string;
  fileSizeBytes: number;
  sha256Digest: string;
  fre90214Seal: string;
  sanVolumePath: string;
  encryptionAlgorithm: 'AES-256-GCM-HARDWARE' | 'ML-KEM-1024-KYBER';
  immutableRetentionYears: number;
  createdAt: string;
}

export interface IpStorageVolume {
  id: string;
  name: string;
  tier: 'TIER_1_PCIE5_NVME_SAN' | 'TIER_2_ZFS_ENCRYPTED_POOL' | 'TIER_3_IMMUTABLE_CER_VAULT';
  totalCapacityTb: number;
  usedCapacityTb: number;
  iopsThroughput: number;
  compressionRatio: string;
  encryptionStatus: 'HARDWARE_SEALED' | 'HSM_KEYED';
  activeFileWrappers: number;
  fre90214Admissibility: boolean;
}

export interface IpCollateralLoanFacility {
  id: string;
  facilityNumber: string;
  borrowerName: string;
  borrowerAccountId: string;
  lendingBank: string;
  originationDate: string;
  maturityDate: string;
  
  // Collateral backing
  collateralPatentIds: string[];
  totalCollateralValuationUsd: number;
  weightedMaxLtvPercent: number;
  
  // Loan numbers
  creditLimitUsd: number;
  drawnBalanceUsd: number;
  availableCreditUsd: number;
  annualInterestRatePercent: number; // e.g. 4.75%
  monthlyInterestDueUsd: number;
  accruedInterestYtdUsd: number;
  
  // Health & Risk
  currentLtvPercent: number; // (drawnBalance / collateralValuation) * 100
  healthFactor: number; // collateralValuation * (liquidationThresholdLtv) / drawnBalance
  liquidationLtvThresholdPercent: number; // e.g. 80%
  status: 'ACTIVE_HEALTHY' | 'DRAWDOWN_AVAILABLE' | 'MARGIN_WARNING' | 'PAID_OFF';
  
  // Legal & UCC Perfection
  uccFinancingStatementNumber: string; // e.g. "UCC1-2026-DEL-89410"
  usptoAssignmentReelFrame: string; // e.g. "Reel 064891 / Frame 0244"
  governingLaw: string; // e.g. "Uniform Commercial Code Article 9 & Article 12, Delaware General Corporation Law"
  smartContractVaultAddress: string; // Base L2 vault
  fre90214AuditSeal: string;
  
  transactions: {
    id: string;
    timestamp: number;
    type: 'DRAWDOWN' | 'INTEREST_PAYMENT' | 'PRINCIPAL_REPAYMENT' | 'COLLATERAL_ADDITION';
    amountUsd: number;
    txHash?: string;
    memo: string;
  }[];
}

export interface IpAppraisalRequest {
  patentNumberOrTitle: string;
  technologySector: TechnologySector;
  assetCategory?: IpAssetCategory;
  projectedAnnualMarketRevenueUsd: number;
  applicableRoyaltyRatePercent: number; // e.g. 4.5%
  marketDiscountRatePercent: number; // e.g. 9.5%
  claimsCount: number;
  forwardCitationsCount: number;
  inventors: string[];
  assigneeName: string;
}

export interface IpLoanOriginationPayload {
  patentIds: string[];
  borrowerName: string;
  borrowerAccountId: string;
  requestedCreditAmountUsd: number;
  facilityTermMonths: number; // e.g. 36
  disbursementMethod: 'CHECKING_ACH' | 'TREASURY_FEDWIRE_INSTANT' | 'BASE_L2_USDC' | 'JPM_COIN_ONNX';
}
