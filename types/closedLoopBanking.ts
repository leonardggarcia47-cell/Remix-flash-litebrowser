export interface ClosedLoopNode {
  id: string;
  name: string;
  role: 'validator' | 'clearing_house' | 'ucc_notary' | 'liquidity_pool' | 'merchant_terminal';
  endpoint: string;
  status: 'ONLINE' | 'SYNCING' | 'OFFLINE';
  ipAddress: string;
  uptimePercent: number;
  blockHeight: number;
  latencyMs: number;
  lastHeartbeat: string;
  consensusWeight: number;
}

export interface ClosedLoopBlock {
  blockNumber: number;
  blockHash: string;
  parentHash: string;
  merkleRoot: string;
  stateRoot: string;
  timestamp: number;
  isoDate: string;
  transactionsCount: number;
  transactions: ClosedLoopTransaction[];
  validatorSignature: string;
  gasUsed: number;
  sizeBytes: number;
}

export interface ClosedLoopTransaction {
  id: string;
  blockNumber: number;
  txHash: string;
  timestamp: number;
  date: string;
  fromAccount: string;
  fromAccountName: string;
  toAccount: string;
  toAccountName: string;
  amount: number;
  currency: 'INST-USD' | 'NEXUS-RESERVE' | 'USD';
  fee: number; // Always 0 in closed-loop internal clearing network
  settlementType: 'ATOMIC_RTGS' | 'ESCROW_LOCK' | 'ESCROW_RELEASE' | 'RESERVE_MINT' | 'RESERVE_BURN' | 'DIVIDEND_DISTRIBUTION' | 'CREDIT_DRAWDOWN' | 'CREDIT_REPAYMENT' | 'PROSPERITY_GRANT';
  uccControlToken: string;
  signature: string;
  status: 'FINALIZED_IRREVOCABLE' | 'PENDING_CONSENSUS' | 'REVERTED';
  memo: string;
  metadata?: Record<string, any>;
}

export interface InstitutionalVaultAccount {
  id: string;
  accountNumber: string;
  name: string;
  ownerEntity: string;
  type: 'institutional_checking' | 'vault_reserve' | 'escrow_custody' | 'capital_asset' | 'liquidity_settlement' | 'community_prosperity';
  balance: number;
  currency: 'INST-USD' | 'NEXUS-RESERVE' | 'USD';
  uccControlKey: string;
  status: 'ACTIVE' | 'FROZEN' | 'RESTRICTED';
  createdDate: string;
  yieldApy: number;
  totalTransactedVolume: number;
  collateralBackingType: 'TREASURY_ASSETS' | 'IP_PATENTS' | 'LIQUID_CASH' | 'GOLD_BACKED' | 'EVM_VAULT' | 'COMMUNITY_STAKED';
  creditFacilityId?: string;
  stakedAmount?: number;
  earnedDividends?: number;
}

export interface ClosedLoopEscrowContract {
  id: string;
  title: string;
  payerAccountId: string;
  payerName: string;
  payeeAccountId: string;
  payeeName: string;
  arbitratorNodeId: string;
  escrowAmount: number;
  currency: string;
  conditionDescription: string;
  milestones: Array<{
    id: string;
    description: string;
    amountPercentage: number;
    completed: boolean;
    completedAt?: string;
  }>;
  status: 'LOCKED' | 'PARTIALLY_RELEASED' | 'FULLY_SETTLED' | 'DISPUTED' | 'REFUNDED';
  createdAt: string;
  unlockThresholdSignatures: number;
  signedBy: string[];
  lockBlockHash: string;
}

export interface EcosystemResource {
  id: string;
  name: string;
  resourceType: 'COMPUTE_POWER' | 'IP_PATENT_CAPITAL' | 'TREASURY_RESERVE_UNITS' | 'ENERGY_CREDITS' | 'CONTROLLABLE_ELECTRONIC_RECORD';
  valuationUsd: number;
  units: number;
  unitLabel: string;
  ownerEntity: string;
  collateralVaultAccountId: string;
  status: 'ACTIVE_LOCKED' | 'MINTED_CIRCULATING' | 'AVAILABLE_FOR_CREDIT';
  createdDate: string;
  proofHash: string;
  description: string;
  specs: Record<string, any>;
}

export interface CreditFacility {
  id: string;
  accountId: string;
  accountName: string;
  ownerEntity: string;
  creditLimitUsd: number;
  availableCreditUsd: number;
  drawnBalanceUsd: number;
  interestRateApy: number; // e.g. 0.0% for internal mesh, or 1.5% community rate
  creditScore: number; // e.g. 850 PoCS Institutional Rating
  collateralLockedUsd: number;
  status: 'ACTIVE' | 'EXHAUSTED' | 'FROZEN';
  lastDrawdownDate?: string;
  lastRepaymentDate?: string;
  terms: string;
  revolving: boolean;
}

export interface ProsperityEcosystemMetrics {
  totalDistributedDividendsUsd: number;
  universalProsperityPoolUsd: number;
  totalParticipants: number;
  starterGrantUsd: number;
  starterCreditLimitUsd: number;
  averageParticipantGrowthPct: number;
  prosperityIndexScore: number; // 0 - 100
  lastDividendDistributionDate: string;
  stakingPoolTotalUsd: number;
  activeCreditLinesTotalUsd: number;
  totalResourcesCapitalizedUsd: number;
}

export interface ProsperityDistributionRecord {
  id: string;
  timestamp: number;
  isoDate: string;
  totalAmountDistributed: number;
  perParticipantAmount: number;
  recipientCount: number;
  txHash: string;
  triggerType: 'MANUAL_EXECUTIVE' | 'AUTOMATED_SURPLUS_SWEEP' | 'COMMUNITY_EPOCH';
}

export interface InstitutionalReserveMetrics {
  totalInstitutionalSupply: number;
  totalCollateralLockedUsd: number;
  collateralizationRatio: number; // e.g. 150.0%
  circulatingInstUsd: number;
  reserveAssetsBreakdown: {
    intellectualPropertyUsd: number;
    cashEquivalentsUsd: number;
    tokenizedTreasuryUsd: number;
    goldCollateralUsd: number;
    computeResourcesUsd: number;
  };
  totalInternalVolume24h: number;
  totalTransactions24h: number;
  averageSettlementTimeMs: number;
  outsideDependencyScore: number; // 0% (Autonomous Direct Clearing)
  networkHealth: 'OPTIMAL_INSTITUTIONAL' | 'DEGRADED' | 'ISOLATED_REDUNDANCY';
}

export interface ClosedLoopStatusResponse {
  systemName: string;
  version: string;
  institutionalArchitecture: {
    externalDependency: '0% - ZERO OUTSIDE INFRASTRUCTURE';
    clearingModel: 'INTERNAL_INSTITUTIONAL_RTGS_CCP';
    consensusMechanism: 'PROOF_OF_CUSTODIAL_SETTLEMENT_PoCS';
    legalFramework: 'UCC Article 12 Controllable Electronic Records';
    cryptographicEngine: 'SHA-256 Hash Chaining + Local Merkle Trees';
    storageSubsystem: 'ATOMIC_DISK_PERSISTENCE';
  };
  metrics: InstitutionalReserveMetrics;
  prosperity: ProsperityEcosystemMetrics;
  nodesCount: number;
  activeAccountsCount: number;
  totalLedgerBlocks: number;
  latestBlockHash: string;
  timestamp: string;
}


