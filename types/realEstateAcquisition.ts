export type PropertyType =
  | 'SINGLE_FAMILY'
  | 'MULTI_FAMILY'
  | 'TOWNHOUSE'
  | 'CONDO'
  | 'COMMERCIAL'
  | 'LUXURY_ESTATE'
  | 'DISTRESSED_FIXER';

export type DealType =
  | 'ALL_CASH_DISCOUNT'
  | 'SUBJECT_TO'
  | 'SELLER_FINANCING'
  | 'BRRRR'
  | 'WHOLESALE_ASSIGNMENT'
  | 'NOVATION';

export type AcquisitionStatus =
  | 'AVAILABLE'
  | 'ANALYZING'
  | 'OFFER_SUBMITTED'
  | 'UNDER_CONTRACT'
  | 'IN_ESCROW'
  | 'ACQUIRED_OWNED'
  | 'RENOVATING'
  | 'RENTED_CASHFLOW';

export interface PropertyComp {
  id: string;
  address: string;
  distanceMiles: number;
  salePrice: number;
  sqft: number;
  pricePerSqft: number;
  soldDate: string;
  beds: number;
  baths: number;
  condition: string;
}

export interface RehabEstimateCategory {
  category: string;
  cost: number;
  description: string;
}

export interface RealEstateProperty {
  id: string;
  title: string;
  address: {
    street: string;
    city: string;
    state: string;
    zip: string;
    county: string;
    lat: number;
    lng: number;
  };
  propertyType: PropertyType;
  dealType: DealType;
  status: AcquisitionStatus;
  listPrice: number;
  estimatedArv: number; // After Repair Value
  discountPercentage: number;
  instantCashOfferPrice: number;
  maximumAllowableOffer: number; // MAO
  estimatedRehabCost: number;
  beds: number;
  baths: number;
  sqft: number;
  lotSqft: number;
  yearBuilt: number;
  conditionScore: number; // 1 to 10
  occupancyStatus: 'VACANT' | 'OWNER_OCCUPIED' | 'TENANT_OCCUPIED' | 'SQUATTER_RISK';
  sellerMotivation: 'HIGH_URGENT_RELOCATION' | 'PRE_FORECLOSURE' | 'PROBATE_INHERITANCE' | 'DIVORCE' | 'TIRED_LANDLORD' | 'EQUITY_CASH_OUT';
  estimatedMonthlyRent: number;
  capRate: number;
  cashOnCashReturn: number;
  netOperatingIncomeAnnual: number;
  grossRentMultiplier: number;
  dscrRatio: number;
  images: string[];
  rehabBreakdown: RehabEstimateCategory[];
  comps: PropertyComp[];
  existingMortgage?: {
    lender: string;
    balance: number;
    interestRate: number;
    monthlyPayment: number;
    isAssumable: boolean;
  };
  taxAssessmentAnnual: number;
  hoaFeeMonthly: number;
  titleStatus: 'CLEAN_UNENCUMBERED' | 'MINOR_LIEN' | 'TAX_DEFAULT' | 'PROBATE_PENDING';
  zoningCode: string;
  description: string;
  addedAt: string;
  daysOnMarket: number;
}

export interface CashOfferSubmission {
  id: string;
  propertyId: string;
  propertyAddress: string;
  sellerName: string;
  offerPrice: number;
  earnestMoneyDeposit: number;
  closingDays: number;
  contingencies: {
    inspectionDays: number;
    financingContingency: boolean;
    appraisalContingency: boolean;
    titleContingency: boolean;
  };
  dealStructure: DealType;
  sellerFinancingTerms?: {
    downPayment: number;
    interestRate: number;
    termYears: number;
    monthlyPayment: number;
    balloonYears?: number;
  };
  subjectToTerms?: {
    existingBalance: number;
    monthlyPiti: number;
    cashToSeller: number;
  };
  proofOfFundsId: string;
  customNotes?: string;
  submittedAt: string;
  status: 'PENDING_SELLER_REVIEW' | 'ACCEPTED' | 'COUNTERED' | 'REJECTED' | 'EXECUTED_IN_ESCROW';
  counterOfferPrice?: number;
}

export interface ClosingEscrowMilestone {
  step: number;
  name: string;
  description: string;
  status: 'COMPLETED' | 'IN_PROGRESS' | 'PENDING' | 'ACTION_REQUIRED';
  completedAt?: string;
  verifiedBy?: string;
  documents?: string[];
}

export interface RealEstateClosingFile {
  id: string;
  propertyId: string;
  propertyAddress: string;
  buyerEntity: string;
  sellerName: string;
  agreedPrice: number;
  earnestMoneyDeposit: number;
  escrowCompany: string;
  titlePolicyNumber: string;
  targetClosingDate: string;
  status: 'ESCROW_OPENED' | 'TITLE_SEARCH' | 'INSPECTION' | 'SETTLEMENT_STATEMENT' | 'FUNDS_WIRED' | 'DEED_RECORDED_CLOSED';
  progressPercentage: number;
  milestones: ClosingEscrowMilestone[];
  settlementStatement: {
    purchasePrice: number;
    earnestMoneyCredit: number;
    titleInsuranceFee: number;
    escrowClosingFee: number;
    recordingFees: number;
    transferTaxes: number;
    proratedPropertyTaxes: number;
    totalCashDueAtClosing: number;
  };
  smartDeedContractAddress?: string;
  lockboxCode?: string;
}

export interface SellerLeadSubmission {
  id: string;
  ownerName: string;
  phone: string;
  email: string;
  propertyAddress: string;
  city: string;
  state: string;
  zip: string;
  propertyType: PropertyType;
  beds: number;
  baths: number;
  approxSqft: number;
  conditionRating: 'EXCELLENT' | 'GOOD' | 'NEEDS_LIGHT_COSMETICS' | 'MAJOR_FIXER' | 'TEARDOWN';
  sellingReason: string;
  targetTimeline: 'IMMEDIATELY_3_DAYS' | 'WITHIN_7_DAYS' | 'WITHIN_30_DAYS' | 'FLEXIBLE';
  estimatedMortgageBalance: number;
  askingPrice?: number;
  instantEstimatedCashOffer: number;
  instantEstimatedCreativeOffer: number;
  status: 'NEW_LEAD' | 'OFFER_GENERATED' | 'CONTRACT_SENT' | 'UNDER_CONTRACT';
  createdAt: string;
}

export interface ProofOfFundsCertificate {
  certificateId: string;
  issuedTo: string;
  issuingInstitution: string;
  certifiedLiquidityUsd: number;
  availableForRealEstateAcquisition: number;
  verificationHash: string;
  issuedDate: string;
  validThrough: string;
  legalStandard: string;
}

export interface AcquiredPortfolioMetrics {
  totalPropertiesOwned: number;
  totalPortfolioValueUsd: number;
  totalMonthlyRentalIncome: number;
  totalMonthlyNetCashflow: number;
  averageCapRate: number;
  totalEquityUsd: number;
  portfolioOccupancyRate: number;
}

export type RealEstateTechCategory =
  | 'SPATIAL_LIDAR'
  | 'AUTONOMOUS_UNDERWRITING'
  | 'ZONING_QUANTUM_GIS'
  | 'BASE_L2_SMART_DEEDS'
  | 'ZERO_KNOWLEDGE_POF'
  | 'IOT_SMART_LOCKS'
  | 'ESG_MICROGRID_TELEMETRY';

export interface RealEstateTechModule {
  id: string;
  name: string;
  category: RealEstateTechCategory;
  headline: string;
  description: string;
  readinessLevel: 'PRODUCTION' | 'ACTIVE_PILOT' | 'R_AND_D_LAB';
  metrics: {
    label: string;
    value: string;
  }[];
  capabilities: string[];
  smartContractOrApiEndpoint?: string;
  isDeployedOnBaseL2?: boolean;
}

export interface RealEstateRndProject {
  id: string;
  title: string;
  codename: string;
  category: RealEstateTechCategory;
  objective: string;
  researchLead: string;
  allocatedBudgetUsd: number;
  fundedUsd: number;
  progressPercentage: number;
  status: 'RESEARCH' | 'PROTOTYPING' | 'BENCHMARKING' | 'READY_FOR_MAINNET';
  deliverables: string[];
  lastUpdate: string;
}

export interface KeyPickupInstruction {
  id: string;
  propertyId: string;
  propertyAddress: string;
  propertyTitle: string;
  physicalLockboxCode: string;
  lockboxPlacement: string;
  smartLockMasterPin: string;
  smartLockBluetoothKey: string;
  smartLockBrand: string;
  escrowOfficePickupLocation: {
    officeName: string;
    address: string;
    hours: string;
    escrowOfficer: string;
    phone: string;
  };
  status: 'READY_FOR_PICKUP' | 'KEYS_IN_LOCKBOX' | 'CONCIERGE_HANDOVER_STAGED' | 'COLLECTED';
  readySince: string;
  emergencyLocksmithContact: string;
  specialInstructions: string;
}

export interface RealEstateTransactionRecord {
  id: string;
  type: 'BUY_ACQUISITION' | 'SELL_LIQUIDATION' | 'DEED_TRANSFER' | 'EARNEST_MONEY_DEPOSIT';
  propertyId: string;
  propertyTitle: string;
  propertyAddress: string;
  counterparty: string;
  amountUsd: number;
  paymentRail: 'FED_ON_RRP' | 'MERCURY_TREASURY' | 'JPMORGAN_PRIVATE' | 'BASE_L2_USDC';
  paymentRailName: string;
  transactionHash: string;
  iso20022MsgId: string;
  status: 'COMPLETED_CLEARED' | 'FUNDS_ESCROWED' | 'DEED_RECORDED';
  timestamp: string;
  buyerOrSellerEntity: string;
  smartDeedTokenId?: string;
  keyPickupId?: string;
  closingStatementUrl?: string;
}

export interface AgentRealEstateNotification {
  id: string;
  title: string;
  type: 'BUY_EXECUTED' | 'SELL_FINALIZED' | 'KEY_PICKUP_READY' | 'DEED_RECORDED' | 'LAMBO_KEY_READY' | 'RND_BREAKTHROUGH';
  message: string;
  timestamp: string;
  priority: 'HIGH_VIP' | 'STANDARD' | 'URGENT';
  propertyId?: string;
  propertyAddress?: string;
  amountUsd?: number;
  keyPickupDetails?: {
    lockboxCode: string;
    smartPin: string;
    pickupDesk: string;
    hours: string;
  };
  isRead: boolean;
  actionUrlOrTab?: string;
}
