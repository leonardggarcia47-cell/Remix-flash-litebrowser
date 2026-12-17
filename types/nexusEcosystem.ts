export type RailProtocol = 'ISO_20022' | 'FEDWIRE_DIRECT' | 'FEDNOW_INSTANT' | 'JPM_ONYX' | 'BNY_TRI_PARTY' | 'DTCC_DTC' | 'SWIFT_GPI' | 'ECB_TIPS' | 'BASE_L2_ROLLUP' | 'GOOGLE_SPANNER_RPC';

export interface InterbankInstitution {
  id: string;
  name: string;
  shortCode: string;
  category: 'CENTRAL_BANK' | 'CUSTODIAN_CLEARING' | 'INTERBANK_LEDGER' | 'SECURITIES_DEPOSITORY' | 'CROSS_BORDER_HIGHWAY' | 'NEURAL_CLOUD_MESH';
  primaryProtocol: RailProtocol;
  routingIdentifier: string; // e.g. ABA, SWIFT BIC, Participant ID
  endpointUrl: string;
  status: 'ONLINE_HEALTHY' | 'PEAK_THROUGHPUT' | 'MAINTENANCE_STANDBY' | 'DEGRADED';
  averageLatencyMs: number;
  maxThroughputTps: number;
  currentThroughputTps: number;
  encryptionStandard: string; // e.g. "Kyber-1024 / TLS 1.3 Post-Quantum"
  settlementSpeedDescription: string;
  dailyClearedVolumeUsd: number;
  features: string[];
  hsmAttestationLevel: string;
  apiHealthScore: number; // 0-100
}

export interface SystemDiagnosticPacket {
  nodeId: string;
  targetInstitutionId: string;
  packetSequence: number;
  rttMs: number;
  jitterMs: number;
  lossRatePercent: number;
  status: 'SUCCESS' | 'WARNING' | 'DROPPED';
  tlsHandshakeTimeMs: number;
  quantumVerificationPassed: boolean;
  signatureScheme: string;
}

export interface ComprehensiveDiagnosticReport {
  id: string;
  timestamp: string;
  overallHealthScore: number; // 0-100
  totalNodesTested: number;
  nodesOnline: number;
  averageClusterLatencyMs: number;
  peakThroughputAchievedTps: number;
  securityLatticeRating: 'POST_QUANTUM_GRADE_A_PLUS' | 'ENTERPRISE_GRADE_A';
  fre90214AttestationHash: string;
  systemSummary: string;
  results: {
    institutionId: string;
    institutionName: string;
    latencyMs: number;
    handshakeStatus: 'VALID_TLS13_KYBER' | 'RECONCILED' | 'SLOW';
    hsmStatus: 'HARDENED_FIPS_140_3' | 'ACTIVE';
    throughputTps: number;
    settlementVerification: boolean;
  }[];
}

export interface InstantTransferSimulation {
  id: string;
  rail: RailProtocol;
  institutionName: string;
  amountUsd: number;
  currency: string;
  senderAccount: string;
  recipientAccount: string;
  settlementTimeMs: number;
  status: 'FINALIZED_INSTANT' | 'QUEUED' | 'FAILED';
  uetrTrackingId: string;
  iso20022MessageType: string;
  cryptographicProof: string;
}
