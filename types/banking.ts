export type AccountType = 
  | 'checking' 
  | 'savings' 
  | 'treasury' 
  | 'business_operating' 
  | 'money_market' 
  | 'crypto_vault_l2' 
  | 'platinum_credit' 
  | 'line_of_credit'
  | 'central_bank_reserve'
  | 'private_wealth'
  | 'mpc_vault';

export interface BankAccount {
  id: string;
  name: string;
  accountNumber: string;
  displayNumber: string;
  routingNumber: string;
  swiftBic: string;
  iban: string;
  type: AccountType;
  currency: string;
  balance: number;
  availableBalance: number;
  apy?: number;
  interestEarnedYtd?: number;
  status: 'active' | 'frozen' | 'restricted';
  color: string;
  icon: string;
  institution: string;
  openedDate: string;
  monthlyLimit?: number;
  ownerName?: string;
  isDesignatedAccount?: boolean;
  isBaseConnected?: boolean;
  baseWalletAddress?: string;
  sweepAllocationPercent?: number;
  priorityCategory?: 'PRIMARY_LIQUIDITY' | 'CENTRAL_BANK_RESERVE' | 'PRIVATE_WEALTH' | 'BASE_L2_CER' | 'COMMERCIAL';
}

export interface BaseWalletConnection {
  walletAddress: string;
  label: string;
  walletType: 'LEONARD_GARCIA_PRIMARY' | 'MPC_HARDWARE_VAULT' | 'LIQUIDITY_BRIDGE_POOL' | 'CUSTOM_INJECTED';
  ethBalance: number;
  usdcBalance: number;
  tokenizedAssetsUsd: number;
  totalValueUsd: number;
  connectedBankAccountId: string;
  connectedBankAccountName: string;
  autoSweepThresholdUsd?: number;
  autoSweepEnabled: boolean;
  status: 'CONNECTED_ACTIVE' | 'SYNCHRONIZED';
}

export interface AssetFunnelExecutionReport {
  funnelId: string;
  timestamp: string;
  totalSweptUsd: number;
  sourceAccountsCount: number;
  designatedDistributions: {
    targetAccountId: string;
    targetAccountName: string;
    allocatedAmountUsd: number;
    allocationPercentage: number;
    rail: string;
    isoMessageId: string;
    baseTxHash?: string;
    status: 'CONFIRMED' | 'SETTLED';
  }[];
  newTotalDesignatedBalanceUsd: number;
  cryptoSwept?: {
    token: string;
    amount: number;
    usdValue: number;
    walletFrom: string;
    walletTo: string;
  }[];
  verificationSignature: string;
}

export type TransactionType = 'ACH' | 'Wire' | 'Card' | 'Base_L2_Settlement' | 'Zelle' | 'DirectDeposit' | 'Interest' | 'Fee';
export type TransactionCategory = 
  | 'income' 
  | 'transfer' 
  | 'investments' 
  | 'crypto_onramp' 
  | 'payroll' 
  | 'shopping' 
  | 'dining' 
  | 'travel' 
  | 'utilities' 
  | 'real_estate' 
  | 'fees';

export interface BankTransaction {
  id: string;
  accountId: string;
  accountName: string;
  date: string;
  timestamp: number;
  description: string;
  counterparty: string;
  category: TransactionCategory;
  type: TransactionType;
  amount: number; // positive = credit/deposit, negative = debit/withdrawal
  balanceAfter: number;
  status: 'completed' | 'pending' | 'cleared' | 'failed';
  referenceNumber: string;
  notes?: string;
  txHash?: string; // Optional blockchain hash if Base L2 settlement
}

export interface BankCard {
  id: string;
  accountId: string;
  cardholderName: string;
  cardNumber: string;
  last4: string;
  expMonth: string;
  expYear: string;
  cvv: string;
  type: 'virtual' | 'physical_debit' | 'metal_credit';
  brand: 'Visa Signature' | 'Mastercard World Elite' | 'American Express';
  status: 'active' | 'locked' | 'frozen';
  spendingLimit: number;
  spentThisMonth: number;
  dailyLimit: number;
  color: string;
  contactless: boolean;
  internationalEnabled: boolean;
  pin: string;
}

export interface BankTransferPayload {
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  type: 'internal' | 'ach' | 'wire' | 'instant_base_l2' | 'zelle';
  memo: string;
  recipientName?: string;
  recipientRouting?: string;
  recipientAccount?: string;
  recipientZelle?: string;
  recipientBaseAddress?: string;
}

export interface FinancialAnalytics {
  netWorth: number;
  totalLiquidAssets: number;
  totalLiabilities: number;
  monthlyInflow: number;
  monthlyOutflow: number;
  savingsRatePercent: number;
  creditScore: number;
  creditScoreRating: string;
  interestEarnedTotal: number;
  spendingByCategory: {
    category: TransactionCategory;
    name: string;
    amount: number;
    percent: number;
    color: string;
  }[];
  monthlyCashFlow: {
    month: string;
    income: number;
    expenses: number;
    net: number;
  }[];
  fxRates: {
    pair: string;
    rate: number;
    change24h: number;
  }[];
}

export interface BankRecipient {
  id: string;
  name: string;
  nickname: string;
  type: 'personal' | 'business' | 'crypto_vault';
  bankName: string;
  accountNumber: string;
  routingNumber: string;
  zelleHandle?: string;
  baseL2Address?: string;
  avatarUrl?: string;
}

export interface BillPayment {
  id: string;
  billerName: string;
  category: string;
  accountNumber: string;
  amountDue: number;
  dueDate: string;
  autoPayEnabled: boolean;
  status: 'scheduled' | 'paid' | 'due_soon';
  frequency: 'Monthly' | 'Quarterly' | 'Annual';
}

export interface StripePaymentIntentPayload {
  amount: number; // in USD dollars
  currency?: string;
  destinationAccountId?: string;
  customerEmail?: string;
  description?: string;
  paymentMethodType?: 'card' | 'us_bank_account' | 'ach_debit';
}

export interface StripePaymentIntentResponse {
  success: boolean;
  id: string;
  clientSecret?: string;
  status: string;
  amount: number;
  currency: string;
  livemode: boolean;
  message?: string;
}

export interface StripeChargePayload {
  amount: number;
  currency?: string;
  cardNumber?: string;
  expMonth?: string;
  expYear?: string;
  cvc?: string;
  sourceToken?: string;
  destinationAccountId: string;
  customerEmail?: string;
  description?: string;
}

export interface StripePayoutPayload {
  amount: number;
  sourceAccountId?: string;
  destinationBankRouting: string;
  destinationBankAccount: string;
  recipientName: string;
  statementDescriptor?: string;
  method?: 'standard' | 'instant';
}

export interface FinancialInstitutionStatus {
  institutionName: string;
  charterId: string;
  fdicInsured: boolean;
  stripeConnected: boolean;
  stripeAccountId?: string;
  stripeLivemode: boolean;
  stripeBalance: {
    available: number;
    pending: number;
    currency: string;
  };
  clearingHouse: string;
  supportedRails: string[];
}

export interface StripeTransactionReceipt {
  id: string;
  transactionId: string;
  chargeId: string;
  receiptNumber: string;
  vendorName: string;
  amount: number;
  currency: string;
  customerName: string;
  customerEmail: string;
  paymentMethod: string;
  brand: 'visa' | 'mastercard' | 'amex' | 'discover' | 'ach' | 'apple_pay' | 'link';
  status: 'pending' | 'completed' | 'processing';
  timestamp: number;
  date: string;
  description: string;
  feeAmount: number;
  fee?: number;
  netAmount: number;
  destinationAccountName: string;
  receiptUrl?: string;
  statementDescriptor?: string;
  authorizationCode?: string;
  billingPostalCode?: string;
}

export interface FedwireMessage {
  id: string;
  imad: string;
  omad: string;
  type: 'inbound' | 'outbound';
  status: 'settled' | 'clearing' | 'flagged_ofac' | 'rejected';
  amount: number;
  currency: 'USD';
  businessDate: string;
  timestamp: number;
  senderAba: string;
  senderName: string;
  senderAccount: string;
  receiverAba: string;
  receiverName: string;
  receiverAccount: string;
  originatorInfo: {
    name: string;
    address: string;
    account: string;
  };
  beneficiaryInfo: {
    name: string;
    address: string;
    account: string;
  };
  typeCode: '1000' | '1500' | '1600' | '1008' | '1002';
  typeDescription: string;
  charges: 'OUR' | 'BEN' | 'SHA';
  wireFee: number;
  originatorToBeneficiaryInfo: string;
  federalReserveReference: string;
}

export interface FedwireSendPayload {
  fromAccountId: string;
  amount: number;
  beneficiaryName: string;
  beneficiaryAddress?: string;
  beneficiaryAccount: string;
  beneficiaryRouting: string; // 9-digit ABA
  memo?: string;
  typeCode?: '1000' | '1500' | '1600' | '1008';
  charges?: 'OUR' | 'BEN' | 'SHA';
}

export interface FedwireStatusResponse {
  fedlineStatus: string;
  endpoint: string;
  participantAba: string;
  participantName: string;
  fedDistrict: string;
  fedwireOperatingHours: string;
  dailySettledVolume: number;
  messagesCount: number;
  supportedTypes: { code: string; name: string }[];
}

export interface CryptoTokenHolding {
  symbol: string;
  name: string;
  contractAddress: string;
  decimals: number;
  icon?: string;
  color: string;
  category: 'native' | 'stablecoin' | 'defi' | 'meme' | 'ecosystem' | 'custom';
  rawBalance: string;
  formattedBalance: number;
  priceUsd: number;
  change24h: number;
  valueUsd: number;
  portfolioShare: number;
  network: 'baseMainnet' | 'baseSepolia';
  isCustom?: boolean;
}

export interface CryptoPortfolioSummary {
  walletAddress: string;
  network: 'baseMainnet' | 'baseSepolia';
  totalValueUsd: number;
  change24hUsd: number;
  change24hPercent: number;
  holdings: CryptoTokenHolding[];
  lastUpdated: number;
  ethHolding: CryptoTokenHolding | null;
  stablecoinTotalUsd: number;
  defiTotalUsd: number;
}

export interface CryptoHistoricalPoint {
  date: string; // e.g. "Aug 12"
  fullDate: string; // e.g. "2026-08-12"
  timestamp: number;
  dayIndex: number;
  totalUsd: number;
  ethBalance: number;
  ethValueUsd: number;
  stablecoinsUsd: number;
  defiUsd: number;
  otherTokensUsd: number;
  dailyChangeUsd: number;
  dailyChangePercent: number;
  txCount: number;
  gasSpentGwei: number;
}

export interface CryptoHistoricalMetrics {
  timeframe: '7d' | '14d' | '30d' | '90d';
  startValueUsd: number;
  endValueUsd: number;
  totalChangeUsd: number;
  totalChangePercent: number;
  highValueUsd: number;
  highDate: string;
  lowValueUsd: number;
  lowDate: string;
  avgDailyVolumeUsd: number;
  positiveDays: number;
  negativeDays: number;
  winRatePercent: number;
  maxDrawdownPercent: number;
  points: CryptoHistoricalPoint[];
}

// --- 1. Treasury & Batch Disbursements / Payroll / ISO 20022 ---
export interface PayrollDisbursementItem {
  id: string;
  employeeName: string;
  employeeEmail: string;
  role: string;
  salaryUsd: number;
  taxWithheldUsd: number;
  netPayoutUsd: number;
  routingNumber: string;
  accountNumber: string;
  paymentRail: 'ACH_DirectDeposit' | 'Fedwire' | 'Base_L2_USDC';
  baseL2Address?: string;
  status: 'pending' | 'processed' | 'failed';
}

export interface TreasuryBatch {
  id: string;
  batchNumber: string;
  title: string;
  category: 'payroll' | 'vendor_disbursement' | 'investor_distribution' | 'tax_settlement';
  sourceAccountId: string;
  totalAmount: number;
  recipientCount: number;
  status: 'draft' | 'pending_approval' | 'executed' | 'cancelled';
  createdAt: string;
  executedAt?: string;
  iso20022MessageType: 'pain.001.001.09' | 'pacs.008.001.08' | 'camt.053.001.08';
  items: PayrollDisbursementItem[];
}

export interface Iso20022Message {
  id: string;
  messageType: 'pain.001' | 'pacs.008' | 'pacs.009' | 'camt.053';
  messageName: string;
  msgId: string;
  creDtTm: string;
  nbOfTxs: number;
  ctrlSum: number;
  initgPty: string;
  xmlPayload: string;
  rawJson: any;
}

// --- 2. Commercial Lending & Crypto Margin Facility ---
export interface CreditFacility {
  id: string;
  facilityType: 'commercial_revolving_loc' | 'crypto_backed_margin' | 'treasury_term_loan';
  facilityName: string;
  totalCreditLine: number;
  drawnBalance: number;
  availableCredit: number;
  interestRateApr: number; // e.g. 5.25%
  accruedInterest: number;
  nextPaymentDue: string;
  minMonthlyPayment: number;
  collateralType?: 'Cash_Deposit' | 'ETH_Base_L2' | 'Commercial_RealEstate';
  collateralValueUsd?: number;
  ltvRatioPercent?: number; // Loan-to-Value, e.g. 45%
  status: 'active' | 'under_review' | 'matured';
}

export interface LoanDrawdownPayload {
  facilityId: string;
  destinationAccountId: string;
  amount: number;
  purpose: string;
}

export interface LoanRepayPayload {
  facilityId: string;
  sourceAccountId: string;
  amount: number;
}

// --- 3. Multi-Currency FX Spot & Forward ---
export interface CurrencyHolding {
  currencyCode: 'USD' | 'EUR' | 'GBP' | 'CHF' | 'JPY' | 'CAD' | 'SGD' | 'AED';
  currencyName: string;
  symbol: string;
  flagEmoji: string;
  balance: number;
  usdEquivalent: number;
  exchangeRateToUsd: number;
  iban: string;
  swiftBic: string;
}

export interface FxConversionPayload {
  fromCurrency: string;
  toCurrency: string;
  fromAmount: number;
  rate: number;
  toAmount: number;
  settlementType: 'spot_instant' | 'forward_30d' | 'forward_90d';
}

// --- 4. Remote Deposit Capture (RDC) & Cashier's Checks ---
export interface RemoteCheckDeposit {
  id: string;
  checkNumber: string;
  payerName: string;
  payerBank: string;
  payerRouting: string;
  payerAccount: string;
  amount: number;
  memo: string;
  depositDate: string;
  targetAccountId: string;
  frontImageUrl?: string;
  backImageUrl?: string;
  micrLine: string;
  endorsementVerified: boolean;
  status: 'cleared' | 'funds_held_1day' | 'rejected';
  clearingCycle: string;
}

export interface CashiersCheckOrder {
  id: string;
  checkNumber: string;
  sourceAccountId: string;
  payeeName: string;
  amount: number;
  memo: string;
  issueDate: string;
  authorizedSignatory: string;
  securityHash: string;
  deliveryMethod: 'digital_official_pdf' | 'fedex_priority_overnight' | 'in_branch_pickup';
  status: 'issued_active' | 'negotiated' | 'voided';
}

// --- 5. Escrow & Letters of Credit ---
export interface EscrowAgreement {
  id: string;
  escrowNumber: string;
  title: string;
  buyerName: string;
  buyerAccountOrAddress: string;
  sellerName: string;
  sellerAccountOrAddress: string;
  escrowAgent: string;
  totalEscrowAmount: number;
  currency: 'USD' | 'USDC (Base)';
  status: 'funded' | 'inspection_period' | 'released_to_seller' | 'refunded_to_buyer' | 'in_dispute';
  milestones: {
    id: string;
    description: string;
    amount: number;
    completed: boolean;
    approvedByBuyer: boolean;
  }[];
  createdAt: string;
  inspectionDeadline: string;
  smartContractAddress?: string;
}

export interface LetterOfCredit {
  id: string;
  lcNumber: string;
  lcType: 'Irrevocable_Commercial' | 'Standby_SBLC' | 'Revolving';
  applicantName: string;
  applicantAccount: string;
  beneficiaryName: string;
  beneficiaryBank: string;
  beneficiarySwift: string;
  amount: number;
  currency: 'USD' | 'EUR';
  issueDate: string;
  expiryDate: string;
  governingRules: 'UCP 600' | 'ISP98';
  status: 'issued' | 'drawn' | 'expired';
  underlyingGoodsDescription: string;
  requiredDocuments: string[];
}

// --- 6. Official Statements & Proof of Funds (POF) ---
export interface BankStatementRequest {
  accountId: string;
  startDate: string;
  endDate: string;
  includeInterestBreakdown: boolean;
  includeFre90214Hash: boolean;
}

export interface ProofOfFundsLetter {
  id: string;
  referenceNumber: string;
  accountHolderName: string;
  addressedTo: string;
  issuedDate: string;
  verifiedLiquidAssetsUsd: number;
  fiduciaryAccountsIncluded: string[];
  bankOfficerName: string;
  bankOfficerTitle: string;
  officerSignatureUrl?: string;
  sha256VerificationSeal: string;
  status: 'active_valid' | 'revoked';
}

// --- 7. Compliance, KYC/AML & OFAC Screening ---
export interface OfacScreeningResult {
  id: string;
  targetNameOrEntity: string;
  targetAbaOrAddress?: string;
  timestamp: string;
  matchFound: boolean;
  matchScorePercent: number;
  sdnListMatch?: {
    uid: string;
    sdnName: string;
    program: string;
    remarks: string;
  };
  complianceStatus: 'CLEARED' | 'HIGH_RISK_MANUAL_REVIEW' | 'PROHIBITED_BLOCKED';
  screenedBy: string;
}

export interface FincenSarReport {
  id: string;
  sarTrackingNumber: string;
  filingType: 'initial' | 'continuing' | 'joint';
  subjectName: string;
  subjectAbaOrAddress: string;
  suspiciousActivityCategory: 'structuring' | 'unusual_large_wire' | 'crypto_darknet_mixer' | 'identity_theft';
  narrativeSummary: string;
  dollarAmountInvolved: number;
  dateOfActivity: string;
  dateFiled: string;
  status: 'draft' | 'filed_fincen_bsa_direct';
}

export * from './nexusGoogleFinancial';


