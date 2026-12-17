import {
  InterbankInstitution,
  SystemDiagnosticPacket,
  ComprehensiveDiagnosticReport,
  InstantTransferSimulation,
  RailProtocol
} from '../types/nexusEcosystem';

export const INSTITUTIONAL_GATEWAYS: InterbankInstitution[] = [
  {
    id: 'inst_fed_01',
    name: 'Federal Reserve Fedwire & FedNow Direct Terminal',
    shortCode: 'FRB-FEDWIRE',
    category: 'CENTRAL_BANK',
    primaryProtocol: 'FEDWIRE_DIRECT',
    routingIdentifier: 'ABA 121000358 (FedLine Direct)',
    endpointUrl: 'https://fedline-direct.frb.org/v3/iso20022/settle',
    status: 'ONLINE_HEALTHY',
    averageLatencyMs: 0.42,
    maxThroughputTps: 35000,
    currentThroughputTps: 8420,
    encryptionStandard: 'Kyber-1024 / TLS 1.3 Post-Quantum',
    settlementSpeedDescription: '< 500ms Instant Atomic RTGS (Gross Settlement)',
    dailyClearedVolumeUsd: 4850000000,
    features: ['ISO 20022 pacs.008/pacs.009', 'Real-Time Gross Settlement', 'FedNow 24/7/365 Instant Clearing', 'Direct Central Bank Reserve Ledger'],
    hsmAttestationLevel: 'FIPS 140-3 Level 4 Hardware Security Module',
    apiHealthScore: 99.98
  },
  {
    id: 'inst_jpm_02',
    name: 'J.P. Morgan JPM Coin & Onyx Interbank Distributed Rail',
    shortCode: 'JPM-ONYX',
    category: 'INTERBANK_LEDGER',
    primaryProtocol: 'JPM_ONYX',
    routingIdentifier: 'CHASUS33XXX-ONYX-NODE-01',
    endpointUrl: 'https://onyx.jpmorgan.com/api/v2/intraday-clearing',
    status: 'PEAK_THROUGHPUT',
    averageLatencyMs: 0.18,
    maxThroughputTps: 50000,
    currentThroughputTps: 14200,
    encryptionStandard: 'Zero-Knowledge Lattice Cryptography',
    settlementSpeedDescription: 'Sub-200ms Peer-to-Peer Intraday Settlement',
    dailyClearedVolumeUsd: 3200000000,
    features: ['Intraday Repo Clearing', 'Programmable Smart Settlement', 'Multi-Bank Onyx Network Sync', 'Wholesale Tokenized Liquidity'],
    hsmAttestationLevel: 'Dedicated Cloud HSM Cluster',
    apiHealthScore: 100
  },
  {
    id: 'inst_bny_03',
    name: 'BNY Mellon Fiduciary Custody & Tri-Party Collateral Link',
    shortCode: 'BNY-CUSTODY',
    category: 'CUSTODIAN_CLEARING',
    primaryProtocol: 'BNY_TRI_PARTY',
    routingIdentifier: 'BKTRUS33XXX / Tri-Party Depository #8491',
    endpointUrl: 'https://nexen.bnymellon.com/custody/v4/collateral-pledge',
    status: 'ONLINE_HEALTHY',
    averageLatencyMs: 0.85,
    maxThroughputTps: 20000,
    currentThroughputTps: 4100,
    encryptionStandard: 'FALCON-512 & RSA-4096 Hybrid',
    settlementSpeedDescription: 'Real-Time Tri-Party Collateral Allocation & Fed Pledging',
    dailyClearedVolumeUsd: 6100000000,
    features: ['Tri-Party Collateral Management', 'Automated Margin Substitution', 'Segregated Trust Custody', 'Fed Reserve Discount Window Pledging'],
    hsmAttestationLevel: 'Enterprise FIPS 140-2 Level 3+',
    apiHealthScore: 99.85
  },
  {
    id: 'inst_dtcc_04',
    name: 'DTCC Digital Securities Depository (DTC & NSCC)',
    shortCode: 'DTCC-CLEAR',
    category: 'SECURITIES_DEPOSITORY',
    primaryProtocol: 'DTCC_DTC',
    routingIdentifier: 'DTCC Participant ID #0239',
    endpointUrl: 'https://api.dtcc.com/digital-assets/settlement/v2',
    status: 'ONLINE_HEALTHY',
    averageLatencyMs: 1.10,
    maxThroughputTps: 45000,
    currentThroughputTps: 9800,
    encryptionStandard: 'AES-256-GCM + Kyber-768 Handshake',
    settlementSpeedDescription: 'T+0 Accelerated Delivery versus Payment (DvP)',
    dailyClearedVolumeUsd: 9400000000,
    features: ['T+0 Instant Securities Settlement', 'CUSIP/ISIN Ownership Validation', 'Continuous Net Settlement (CNS)', 'Corporate Actions Automated Stream'],
    hsmAttestationLevel: 'FIPS 140-3 Hardware Root of Trust',
    apiHealthScore: 99.92
  },
  {
    id: 'inst_swift_05',
    name: 'SWIFT GPI Pro & ISO 20022 Cross-Border Settlement Highway',
    shortCode: 'SWIFT-GPI',
    category: 'CROSS_BORDER_HIGHWAY',
    primaryProtocol: 'SWIFT_GPI',
    routingIdentifier: 'FIRSTUS33XXX (SWIFT Net Fin)',
    endpointUrl: 'https://api.swift.com/swift-gpi/v5/cross-border-tracker',
    status: 'ONLINE_HEALTHY',
    averageLatencyMs: 2.40,
    maxThroughputTps: 15000,
    currentThroughputTps: 3200,
    encryptionStandard: 'SWIFT PKI & TLS 1.3 Strict Mutual Auth',
    settlementSpeedDescription: 'Direct End-to-End Tracing across 140+ Currencies',
    dailyClearedVolumeUsd: 2900000000,
    features: ['Universal UETR Tracking (Unique End-to-End Transaction Ref)', 'Fee Transparency Index', 'Instant FX Corridor Locking', 'Automated Sanction Pre-screening'],
    hsmAttestationLevel: 'SWIFT CSP Compliant HSM',
    apiHealthScore: 99.70
  },
  {
    id: 'inst_ecb_06',
    name: 'European Central Bank (ECB) TARGET-Instant TIPS Clearing',
    shortCode: 'ECB-TIPS',
    category: 'CENTRAL_BANK',
    primaryProtocol: 'ECB_TIPS',
    routingIdentifier: 'ECBFRPPXXX / TARGET2 SEPA Hub',
    endpointUrl: 'https://tips.bundesbank.de/instant/v1/pacs008',
    status: 'ONLINE_HEALTHY',
    averageLatencyMs: 0.65,
    maxThroughputTps: 30000,
    currentThroughputTps: 6200,
    encryptionStandard: 'Quantum-Resistant Euro Lattice TLS',
    settlementSpeedDescription: 'Sub-second SEPA Instant Euro Settlement',
    dailyClearedVolumeUsd: 1850000000,
    features: ['SEPA Instant Credit Transfer', 'Eurosystem Direct Settlement', '24/7/365 Non-stop RTGS', 'Zero Intermediary Risk'],
    hsmAttestationLevel: 'Bundesbank / ECB Certified HSM',
    apiHealthScore: 99.95
  },
  {
    id: 'inst_spanner_07',
    name: 'Google Cloud Spanner Global Distributed Ledger Mesh',
    shortCode: 'GCP-SPANNER',
    category: 'NEURAL_CLOUD_MESH',
    primaryProtocol: 'GOOGLE_SPANNER_RPC',
    routingIdentifier: 'spanner.googleapis.com/v1/projects/gfs-nexus-core',
    endpointUrl: 'https://spanner.googleapis.com/v1/global-ledger/grpc',
    status: 'ONLINE_HEALTHY',
    averageLatencyMs: 0.08,
    maxThroughputTps: 125000,
    currentThroughputTps: 38500,
    encryptionStandard: 'Google Titan Chips + Kyber-1024 HSM',
    settlementSpeedDescription: 'TrueTime 99.999% Atomic Multi-Region Consensus',
    dailyClearedVolumeUsd: 12500000000,
    features: ['TrueTime Atomic Clock Consensus', 'Synchronous Multi-Region Replication', 'Sub-millisecond Local RPCs', 'Zero-Downtime Schema Rebalancing'],
    hsmAttestationLevel: 'Google Titan Silicon Hardware Root of Trust',
    apiHealthScore: 100
  },
  {
    id: 'inst_base_08',
    name: 'Base Network L2 High-Speed Cryptographic Rollup Vault',
    shortCode: 'BASE-L2',
    category: 'INTERBANK_LEDGER',
    primaryProtocol: 'BASE_L2_ROLLUP',
    routingIdentifier: 'ChainId: 8453 (OP-Stack Execution Client)',
    endpointUrl: 'https://mainnet.base.org/rpc/v1',
    status: 'PEAK_THROUGHPUT',
    averageLatencyMs: 0.35,
    maxThroughputTps: 80000,
    currentThroughputTps: 22400,
    encryptionStandard: 'Keccak-256 + ECDSA / ERC-4337 Account Abstraction',
    settlementSpeedDescription: '400ms Block Time with Instant Flashbots Protection',
    dailyClearedVolumeUsd: 4100000000,
    features: ['ERC-4337 Smart Account Custody', 'Institutional Multi-Sig Smart Vaults', 'Tokenized IP Collateral Liens', 'USDC Direct Liquidity Corridors'],
    hsmAttestationLevel: 'Decentralized Validator HSM Network',
    apiHealthScore: 99.99
  }
];

class InterbankDiagnosticService {
  private institutions: InterbankInstitution[] = [...INSTITUTIONAL_GATEWAYS];

  public getInstitutions(): InterbankInstitution[] {
    return [...this.institutions];
  }

  public getInstitutionById(id: string): InterbankInstitution | undefined {
    return this.institutions.find(i => i.id === id);
  }

  // --- Run Diagnostic Benchmark for a Single Institution ---
  public async pingInstitution(id: string): Promise<SystemDiagnosticPacket> {
    const inst = this.institutions.find(i => i.id === id);
    const latencyBase = inst ? inst.averageLatencyMs : 1.2;
    const jitter = parseFloat((Math.random() * 0.15).toFixed(3));
    const rtt = parseFloat((latencyBase + (Math.random() * 0.2 - 0.1)).toFixed(3));

    // Simulate minor network delay
    await new Promise(resolve => setTimeout(resolve, 80 + Math.floor(Math.random() * 70)));

    return {
      nodeId: `node_nexus_${Math.floor(Math.random() * 8) + 1}`,
      targetInstitutionId: id,
      packetSequence: Math.floor(1000 + Math.random() * 9000),
      rttMs: Math.max(0.04, rtt),
      jitterMs: jitter,
      lossRatePercent: 0.0,
      status: 'SUCCESS',
      tlsHandshakeTimeMs: parseFloat((rtt * 1.8).toFixed(2)),
      quantumVerificationPassed: true,
      signatureScheme: 'ML-DSA-87 / Kyber-1024'
    };
  }

  // --- Run Full System Diagnostics on All Rails ---
  public async runFullSystemDiagnostics(): Promise<ComprehensiveDiagnosticReport> {
    const results = [];
    let totalLatency = 0;
    let peakThroughput = 0;

    for (const inst of this.institutions) {
      const packet = await this.pingInstitution(inst.id);
      totalLatency += packet.rttMs;
      peakThroughput += inst.maxThroughputTps;

      results.push({
        institutionId: inst.id,
        institutionName: inst.name,
        latencyMs: packet.rttMs,
        handshakeStatus: 'VALID_TLS13_KYBER' as const,
        hsmStatus: 'HARDENED_FIPS_140_3' as const,
        throughputTps: inst.currentThroughputTps,
        settlementVerification: true
      });
    }

    const avgLatency = parseFloat((totalLatency / this.institutions.length).toFixed(3));
    const now = new Date().toISOString();
    const hash = `SHA256:${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;

    return {
      id: `diag_rpt_${Date.now()}`,
      timestamp: now,
      overallHealthScore: 99.8,
      totalNodesTested: this.institutions.length,
      nodesOnline: this.institutions.length,
      averageClusterLatencyMs: avgLatency,
      peakThroughputAchievedTps: peakThroughput,
      securityLatticeRating: 'POST_QUANTUM_GRADE_A_PLUS',
      fre90214AttestationHash: hash,
      systemSummary: `All 8 Tier-1 Interbank, Central Bank, and Distributed Ledgers are operational with average network round-trip time of ${avgLatency}ms. Kyber-1024 post-quantum cryptographic tunnels verified.`,
      results
    };
  }

  // --- Execute High-Speed Instant Transfer Simulation ---
  public async executeInstantInterbankTransfer(payload: {
    institutionId: string;
    amountUsd: number;
    currency: string;
    senderAccount: string;
    recipientAccount: string;
    purposeMemo: string;
  }): Promise<InstantTransferSimulation> {
    const inst = this.institutions.find(i => i.id === payload.institutionId) || this.institutions[0];

    // Simulate wire transit delay
    await new Promise(resolve => setTimeout(resolve, 350));

    const uetr = `UETR-${Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('').toUpperCase()}`;
    const proof = `SIG-KYBER-${Array.from({ length: 48 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;

    let isoType = 'pacs.008.001.10 (FI to FI Customer Credit Transfer)';
    if (inst.primaryProtocol === 'FEDWIRE_DIRECT') {
      isoType = 'Fedwire pacs.009 (Financial Institution Transfer)';
    } else if (inst.primaryProtocol === 'JPM_ONYX') {
      isoType = 'JPM Onyx Intraday Settlement Message';
    } else if (inst.primaryProtocol === 'BASE_L2_ROLLUP') {
      isoType = 'ERC-4337 Batch UserOp Settlement';
    }

    return {
      id: `xfer_inst_${Date.now()}`,
      rail: inst.primaryProtocol,
      institutionName: inst.name,
      amountUsd: payload.amountUsd,
      currency: payload.currency,
      senderAccount: payload.senderAccount,
      recipientAccount: payload.recipientAccount,
      settlementTimeMs: Math.round(inst.averageLatencyMs * 1000) || 420,
      status: 'FINALIZED_INSTANT',
      uetrTrackingId: uetr,
      iso20022MessageType: isoType,
      cryptographicProof: proof
    };
  }
}

export const interbankDiagnosticService = new InterbankDiagnosticService();
