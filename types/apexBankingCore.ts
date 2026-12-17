/**
 * Apex Quantum Banking Core - Next-Gen Institutional Financial Architecture
 * Standardized on Post-Quantum Cryptography (FIPS 203/204), Atomic PvP/DvP Settlement,
 * FIPS 140-3 Level 4 HSM Enclaves, FPGA Kernel-Bypass Order Matching, and zk-Compliance.
 */

export type PostQuantumCipherSuite = 
  | 'ML_KEM_1024_KYBER'
  | 'ML_DSA_87_DILITHIUM'
  | 'SLH_DSA_SPHINCS_PLUS'
  | 'HYBRID_ECDH_P384_ML_KEM';

export type SettlementProtocol = 
  | 'ATOMIC_DVP_TREASURY_SWAP'
  | 'ATOMIC_PVP_CONTINUOUS_FX'
  | 'FEDNOW_INSTANT_ISO20022'
  | 'TARGET2_EURO_RTGS'
  | 'CHIPS_NET_SETTLEMENT_L2'
  | 'BASE_L2_CONTROLLABLE_RECORD';

export type HsmKeyEnclaveState = 
  | 'LOCKED_FIPS_140_3_L4'
  | 'ENCLAVE_ATTESTED_ACTIVE'
  | 'MPC_THRESHOLD_QUORUM_MET'
  | 'ROTATING_POST_QUANTUM_PAIR';

export interface QuantumInterbankRail {
  railId: string;
  name: string;
  operator: string;
  protocolStandard: string;
  throughputTps: number;
  deterministicLatencyUs: number; // in microseconds
  settlementFinality: string;
  quantumEncryption: PostQuantumCipherSuite;
  hsmAttestation: string;
  status: 'OPTIMAL_ACTIVE' | 'PROCESSING_BLOCK' | 'SYNCHRONIZING';
  dailyVolumeUsd: number;
  availableLiquidityBufferUsd: number;
  isoMessageTypes: string[];
}

export interface AtomicSettlementOrder {
  orderId: string;
  timestampUs: number; // microsecond precision
  settlementType: 'DvP' | 'PvP';
  sourceEntity: string;
  targetEntity: string;
  legAAsset: string;
  legAAmount: number;
  legBAsset: string;
  legBAmount: number;
  clearingRail: SettlementProtocol;
  postQuantumSignature: string;
  zkProofComplianceHash: string;
  executionLatencyUs: number;
  status: 'PENDING_MATCH' | 'VERIFYING_ZK' | 'EXECUTING_ATOMIC_SWAP' | 'FINALIZED_CLEARED';
}

export interface FpgaMatchingOrderBookItem {
  orderId: string;
  symbol: string;
  side: 'BID' | 'ASK';
  price: number;
  volumeUsd: number;
  counterparty: string;
  latencyNs: number; // nanoseconds
  routedRail: string;
}

export interface ZkComplianceProof {
  proofId: string;
  timestamp: string;
  circuitType: 'OFAC_SANCTION_EXCLUSION' | 'BASEL_III_CAPITAL_ADEQUACY' | 'FINCEN_THRESHOLD_VERIFIER' | 'SOLVENCY_RESERVE_PROOF';
  provingTimeMs: number;
  verificationKeyHash: string;
  publicInputs: {
    minimumSolvencyRatio: string;
    actualRatioVerified: boolean;
    sanctionedListRootMerkle: string;
    sanctionCheckPassed: boolean;
    timestampAttestation: string;
  };
  verifierStatus: 'VERIFIED_ON_CHAIN' | 'PROVEN_CRYPTOGRAPHICALLY';
}

export interface HsmEnclavePartition {
  partitionId: string;
  hardwareModel: string;
  fipsCertification: string;
  securityDomain: string;
  mpcQuorumThreshold: string; // e.g. '3-of-5 Shamir MPC'
  activeDilithiumKeys: number;
  quantumRngEntropySource: string;
  tamperResponseSensors: string;
  attestationMeasurementSha384: string;
  lastHealthCheck: string;
}

export interface AlgorithmicLiquidityCorridor {
  corridorId: string;
  pair: string;
  primaryRail: string;
  secondaryRail: string;
  currentSpreadBps: number;
  automatedRebalanceTriggerUsd: number;
  dailyArbitrageOptimizationUsd: number;
  status: 'AUTONOMOUS_BALANCED' | 'REBALANCING_ACTIVE';
}

export interface ApexBankingTelemetrySummary {
  coreEngineVersion: string;
  totalInstitutionalLiquidityUsd: number;
  subMillisecondSettlementCount: number;
  postQuantumShieldedPercent: number;
  averageSettlementLatencyUs: number;
  fpgaEngineKernelBypassState: string;
  hsmFipsLevel: string;
  zkCircuitVerifierCount: number;
  activeRails: QuantumInterbankRail[];
  recentSettlements: AtomicSettlementOrder[];
  orderBookBids: FpgaMatchingOrderBookItem[];
  orderBookAsks: FpgaMatchingOrderBookItem[];
  zkProofs: ZkComplianceProof[];
  hsmPartitions: HsmEnclavePartition[];
  liquidityCorridors: AlgorithmicLiquidityCorridor[];
}
