export interface GoogleCloudNode {
  id: string;
  region: string;
  location: string;
  status: 'ONLINE_ACTIVE' | 'SYNCING' | 'FAILOVER_READY';
  spannerLatencyMs: number;
  tpuClusterLoadPercent: number;
  throughputTps: number;
  hsmLevel: string;
}

export interface NexusNeuralAgent {
  id: string;
  name: string;
  role: string;
  specialization: string;
  status: 'OPTIMIZING' | 'SENTINEL_GUARD' | 'EXECUTING' | 'STANDBY';
  confidenceScore: number; // 0-100
  operations24h: number;
  accuracyRate: number; // e.g. 99.98%
  avatarIcon: string;
  accentColor: string;
  recentReasoning: string;
  activeStrategy: string;
}

export interface JointLiquidityPool {
  id: string;
  name: string;
  assetPair: string;
  googleShareUsd: number;
  nexusBrainShareUsd: number;
  totalLiquidityUsd: number;
  apyPercent: number;
  utilizationPercent: number;
  riskRating: 'AAA+' | 'AA+' | 'A' | 'QUANTUM_SAFE';
  status: 'ACTIVE_REBALANCING' | 'HIGH_YIELD_OPTIMAL' | 'SECURED';
  underlyingCollateral: string;
  dailyYieldEarnedUsd: number;
  unclaimedYieldUsd: number;
}

export interface CrossSystemSettlement {
  id: string;
  timestamp: number;
  sourceSystem: 'Google_Cloud_Spanner' | 'Google_Treasury_Direct' | 'Nexus_Brain_Matrix' | 'Base_L2_Vault' | 'Fedwire_Reserve';
  destinationSystem: 'Google_Cloud_Spanner' | 'Google_Treasury_Direct' | 'Nexus_Brain_Matrix' | 'Base_L2_Vault' | 'Fedwire_Reserve';
  amountUsd: number;
  currency: string;
  settlementSpeedMs: number;
  status: 'FINALIZED_INSTANT' | 'NEURAL_VERIFIED' | 'SETTLING';
  cryptographicProof: string;
  txHash: string;
  agentAuthorizer: string;
  notes: string;
}

export interface PartnershipGovernanceRule {
  id: string;
  parameterName: string;
  description: string;
  googleVoteWeight: number; // e.g. 50%
  nexusBrainVoteWeight: number; // e.g. 50%
  currentValue: string;
  allowedRange: string;
  status: 'ENFORCED_CONSENSUS' | 'PENDING_PROPOSAL';
  lastUpdated: string;
}

export interface NexusSynapseActivity {
  id: string;
  timestamp: number;
  sourceNode: string;
  targetNode: string;
  actionType: 'YIELD_ARBITRAGE' | 'CROSS_REGION_REBALANCE' | 'QUANTUM_PROOF_ATTEST' | 'SPANNER_RECONCILIATION' | 'OFAC_SENTINEL_CLEAR';
  payloadSummary: string;
  deltaUsd?: number;
  executionTimeUs: number; // microseconds
}

export interface GoogleNexusPartnershipState {
  partnershipName: string;
  status: 'FULLY_SYNCHRONIZED' | 'HIGH_THROUGHPUT_OPERATION' | 'ACTIVE_OPTIMIZATION';
  establishedDate: string;
  bilateralLiquidityTotalUsd: number;
  googleContributionUsd: number;
  nexusBrainContributionUsd: number;
  totalDailyVolumeUsd: number;
  averageConsensusLatencyMs: number;
  uptimeSlaPercent: number;
  quantumResistanceScore: number; // 0-100
  activeNodesCount: number;
  neuralAgentsCount: number;
  totalSettlementsCount: number;
  googleNodes: GoogleCloudNode[];
  nexusAgents: NexusNeuralAgent[];
  liquidityPools: JointLiquidityPool[];
  settlements: CrossSystemSettlement[];
  governanceRules: PartnershipGovernanceRule[];
  recentSynapses: NexusSynapseActivity[];
}
