import { PatentAsset } from './ipCollateral';

export type PatentFilingType = 'PROVISIONAL' | 'NON_PROVISIONAL_UTILITY' | 'PCT_INTERNATIONAL' | 'CONTINUATION_IN_PART';

export interface PatentInventor {
  fullName: string;
  residenceCity: string;
  residenceStateOrCountry: string;
  citizenship: string;
  isPrimary: boolean;
}

export interface PatentClaimItem {
  id: string;
  claimNumber: number;
  type: 'INDEPENDENT' | 'DEPENDENT';
  dependsOn?: number;
  text: string;
  status: 'DRAFTED' | 'AUDITED_VALID' | 'NEEDS_REVISION';
  breadthScore: number; // 0-100
  aliceStep2bCompliant: boolean;
  technicalImprovement: string;
}

export interface UsptoEfsPackage {
  applicationDataSheetAia14: boolean;
  specificationDoc: boolean;
  claimsDoc: boolean;
  abstractDoc: boolean;
  inventorDeclarationAia01: boolean;
  feeCalculationSheet: boolean;
  microEntityCertification: boolean;
  fre90214AttestationSeal: string;
  packageDigestSha256: string;
}

export interface PatentApplicationRecord {
  id: string;
  docketNumber: string;
  filingType: PatentFilingType;
  title: string;
  technologySector: PatentAsset['technologySector'];
  cpcClassifications: string[];
  inventors: PatentInventor[];
  assignee: string;
  
  // Drafting components
  fieldOfInvention: string;
  backgroundOfInvention: string;
  summaryOfInvention: string;
  detailedDescription: string;
  abstractText: string;
  claims: PatentClaimItem[];
  
  // MPEP & 35 U.S.C. Auditing
  statutoryAudit: {
    mpep101Eligibility: 'PASSED_ALICE_STEP_2B' | 'POTENTIAL_ABSTRACT_IDEA' | 'NEEDS_SPECIFIC_HARDWARE_TIE';
    mpep102NoveltyRisk: 'LOW_RISK' | 'MODERATE_SIMILAR_PRIOR_ART' | 'HIGH_OVERLAP';
    mpep103NonObviousnessScore: number; // 0-100
    mpep112WrittenDescriptionSufficiency: 'ADEQUATE' | 'NEEDS_ENABLEMENT_EXPANSION';
    auditTimestamp: string;
    examinerAuditNotes: string[];
  };
  
  // Valuation from Nexus Brain
  aiValuation?: {
    estimatedMarketValueUsd: number;
    recommendedMaxLtvPercent: number;
    borrowingCapacityUsd: number;
    royaltyRatePercent: number;
    annualMarketRevenueUsd: number;
    ptabIprSurvivalProbability: number;
    nexusBrainConfidenceScore: number;
    fre90214Hash: string;
    valuationTimestamp: string;
  };
  
  // Status and USPTO Filing
  status: 'DRAFTING' | 'AI_AUDITED' | 'READY_FOR_USPTO_EFS' | 'FILED_PENDING' | 'PLEDGED_AS_COLLATERAL';
  usptoEfsPackage: UsptoEfsPackage;
  usptoFilingReceiptNumber?: string;
  filingDate?: string;
  createdTimestamp: number;
  updatedTimestamp: number;
}

export interface PatentSynthesisRequest {
  title: string;
  technologySector: PatentAsset['technologySector'];
  inventionSummary: string;
  technicalProblemSolved: string;
  hardwareOrAlgorithmicArchitecture: string;
  filingType: PatentFilingType;
  inventorName?: string;
  assigneeName?: string;
}

export interface PatentValuationAiRequest {
  patentTitle: string;
  technologySector: PatentAsset['technologySector'];
  abstractOrSummary: string;
  claimsCount: number;
  independentClaimsCount: number;
  primaryIndependentClaimText?: string;
  cpcClassifications?: string[];
  forwardCitationsEstimate?: number;
  projectedAnnualMarketRevenueUsd?: number;
  inventors?: string[];
  assignee?: string;
}

export interface PatentValuationAiResponse {
  valuationId: string;
  timestamp: string;
  patentTitle: string;
  technologySector: PatentAsset['technologySector'];
  fairMarketValuationUsd: number;
  dcfRoyaltyReliefUsd: number;
  marketComparableValuationUsd: number;
  costToRecreateUsd: number;
  recommendedMaxLtvPercent: number;
  statutoryBorrowingCapacityUsd: number;
  applicableRoyaltyRatePercent: number;
  marketDiscountRatePercent: number;
  claimStrengthIndex: number;
  mpep101AliceDefensibilityScore: number;
  ptabIprSurvivalProbability: number;
  litigationRiskScore: number;
  fre90214AuditSeal: string;
  spannerAttestationHash: string;
  nexusBrainValuationRationale: string;
  keyValuationDrivers: string[];
  recommendedCollateralStructuring: {
    uccArticle9LienType: string;
    uccArticle12CerStatus: string;
    recommendedInterestRateSpreadPercent: number;
    liquidationLtvThresholdPercent: number;
  };
}
