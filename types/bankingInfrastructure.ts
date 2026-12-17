export type BankingConnectionCategory =
  | 'CENTRAL_BANK'
  | 'CLEARING_HOUSE'
  | 'BLOCKCHAIN_EVM'
  | 'COURT_ESCROW'
  | 'PAYMENT_RAILS'
  | 'OPEN_BANKING'
  | 'REGULATORY_COMPLIANCE'
  | 'CUSTODY_CORE'
  | 'AI_FINTECH_BRAIN'
  | 'MARKET_DATA';

export type BankingConnectionStatus =
  | 'ONLINE'
  | 'CONNECTED'
  | 'SYNCHRONIZING'
  | 'DEGRADED'
  | 'STANDBY'
  | 'CONNECTING';

export type EVMVersionTarget =
  | 'osaka'
  | 'cancun'
  | 'shanghai'
  | 'paris'
  | 'prague'
  | 'amsterdam';

export interface BankingConnection {
  id: string;
  name: string;
  category: BankingConnectionCategory;
  protocol: string;
  status: BankingConnectionStatus;
  latencyMs: number;
  uptimePercent: number;
  throughputTps: number;
  dailyVolumeUsd: number;
  lastSyncTimestamp: string;
  endpoint: string;
  securityLevel: string;
  activeChannels: number;
  description: string;
  apiSpec: string;
  features: string[];
}

export interface SolidityOptimizerDetails {
  peephole: boolean;
  inliner: boolean;
  jumpdestRemover: boolean;
  orderLiterals: boolean;
  deduplicate: boolean;
  cse: boolean;
  constantOptimizer: boolean;
  simpleCounterForLoopUncheckedIncrement: boolean;
  yul: boolean;
  stackAllocation: boolean;
}

export interface SolidityCompilerSettings {
  language: 'Solidity' | 'Yul';
  evmVersion: EVMVersionTarget;
  optimizerEnabled: boolean;
  optimizerRuns: number;
  viaIR: boolean;
  viaSSACFG: boolean;
  details: SolidityOptimizerDetails;
  experimental: boolean;
  metadata: {
    appendCBOR: boolean;
    useLiteralContent: boolean;
    bytecodeHash: 'ipfs' | 'bzzr1' | 'none';
  };
}

export interface SolidityContractStorageEntry {
  astId: number;
  contract: string;
  label: string;
  offset: number;
  slot: string;
  type: string;
}

export interface SolidityBankingContract {
  id: string;
  contractName: string;
  fileName: string;
  category: 'RESERVE_VAULT' | 'COMMERCIAL_LENDING' | 'ISO20022_SETTLEMENT' | 'COURT_ESCROW' | 'IP_COLLATERAL';
  solidityVersion: string;
  description: string;
  sourceCode: string;
  isCompiled: boolean;
  abi: Array<{
    type: string;
    name?: string;
    inputs?: Array<{ name: string; type: string; indexed?: boolean }>;
    outputs?: Array<{ name: string; type: string }>;
    stateMutability?: string;
    anonymous?: boolean;
  }>;
  bytecode: string;
  opcodes: string;
  methodIdentifiers: Record<string, string>;
  gasEstimates: {
    creation: {
      codeDepositCost: string;
      executionCost: string;
      totalCost: string;
    };
    external: Record<string, string>;
  };
  storageLayout: {
    storage: SolidityContractStorageEntry[];
    types: Record<string, { encoding: string; label: string; numberOfBytes: string }>;
  };
  deployedAddress?: string;
  deploymentNetwork?: string;
  deploymentTxHash?: string;
  deployedAt?: string;
}

export interface BankingInfrastructureMetrics {
  totalConnectionsActive: number;
  totalConnectionsConfigured: number;
  overallHealthScore: number;
  aggregateThroughputTps: number;
  totalSettledVolumeTodayUsd: number;
  averageLatencyMs: number;
  lastFullMeshSync: string;
  activeSmartContractsCount: number;
  totalOnChainTvlUsd: number;
}
