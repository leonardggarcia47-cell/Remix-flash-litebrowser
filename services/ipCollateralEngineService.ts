import {
  PatentAsset,
  IpCollateralLoanFacility,
  IpAppraisalRequest,
  IpLoanOriginationPayload,
  ValuationMethod,
  TechnologySector,
  IpAssetCategory,
  IpVectorIndexEntry,
  IpMemoryMetrics,
  IpFileWrapperRecord,
  IpStorageVolume
} from '../types/ipCollateral';

const STORAGE_KEYS = {
  PATENTS: 'nexus_ip_patents_v2',
  FACILITIES: 'nexus_ip_facilities_v2',
  STORAGE_VOLUMES: 'nexus_ip_storage_volumes_v2',
  FILE_WRAPPERS: 'nexus_ip_file_wrappers_v2'
};

export const INITIAL_STORAGE_VOLUMES: IpStorageVolume[] = [
  {
    id: 'vol_san_01',
    name: 'PCIe 5.0 NVMe-oF High-IOPS Block Array (Solidigm QLC)',
    tier: 'TIER_1_PCIE5_NVME_SAN',
    totalCapacityTb: 737.28,
    usedCapacityTb: 142.60,
    iopsThroughput: 14500000,
    compressionRatio: '3.4 : 1 (Zstandard)',
    encryptionStatus: 'HARDWARE_SEALED',
    activeFileWrappers: 48,
    fre90214Admissibility: true
  },
  {
    id: 'vol_zfs_02',
    name: 'ZFS Immutable Encrypted Object Pool (AES-256-GCM)',
    tier: 'TIER_2_ZFS_ENCRYPTED_POOL',
    totalCapacityTb: 2400.00,
    usedCapacityTb: 618.40,
    iopsThroughput: 4200000,
    compressionRatio: '4.1 : 1 (LZ4 + ZFS Crypto)',
    encryptionStatus: 'HSM_KEYED',
    activeFileWrappers: 124,
    fre90214Admissibility: true
  },
  {
    id: 'vol_cer_03',
    name: 'Base L2 / Spanner Controllable Electronic Records (CER) Vault',
    tier: 'TIER_3_IMMUTABLE_CER_VAULT',
    totalCapacityTb: 512.00,
    usedCapacityTb: 89.15,
    iopsThroughput: 980000,
    compressionRatio: '5.2 : 1 (Snappy + Merkle)',
    encryptionStatus: 'HARDWARE_SEALED',
    activeFileWrappers: 36,
    fre90214Admissibility: true
  }
];

export const INITIAL_FILE_WRAPPERS: IpFileWrapperRecord[] = [
  {
    id: 'wrap_001',
    patentId: 'pat_ai_001',
    patentNumber: 'US 11,842,901 B2',
    documentType: 'CERTIFIED_GRANT_DEED',
    fileName: 'US11842901B2_USPTO_Certified_Grant_Deed.pdf',
    fileSizeBytes: 4892410,
    sha256Digest: 'SHA256:7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069',
    fre90214Seal: 'FRE902-14-USPTO-2023-SEAL-89104',
    sanVolumePath: 'san://nvme-ip-vault/pat_ai_001/US11842901B2_Grant.pdf',
    encryptionAlgorithm: 'AES-256-GCM-HARDWARE',
    immutableRetentionYears: 20,
    createdAt: '2023-11-28T14:30:00Z'
  },
  {
    id: 'wrap_002',
    patentId: 'pat_crypto_002',
    patentNumber: 'US 12,045,618 B1',
    documentType: 'UCC1_FINANCING_STATEMENT',
    fileName: 'UCC1_Delaware_Secretary_Of_State_Lien_Filing_2026.pdf',
    fileSizeBytes: 1824900,
    sha256Digest: 'SHA256:4d7c0d82e40c4917d3c098d64f025d61719b3eace89ef63e46c761c77579bb82',
    fre90214Seal: 'FRE902-14-DE-SOS-2026-UCC1-77192',
    sanVolumePath: 'san://nvme-ip-vault/pat_crypto_002/UCC1_DE_Filing.pdf',
    encryptionAlgorithm: 'AES-256-GCM-HARDWARE',
    immutableRetentionYears: 10,
    createdAt: '2026-01-15T09:12:00Z'
  },
  {
    id: 'wrap_003',
    patentId: 'pat_semi_004',
    patentNumber: 'PCT/US2026/049102',
    documentType: 'GDSII_TAPE_OUT_SPEC',
    fileName: 'Neuromorphic_ReRAM_2nm_GDSII_MaskStream.gds.zfs',
    fileSizeBytes: 84210984,
    sha256Digest: 'SHA256:69b4e723910c28347f91823bcdae991204859182390148291048291039841029',
    fre90214Seal: 'FRE902-14-GDSII-TSMC2NM-2026-SEAL',
    sanVolumePath: 'san://nvme-ip-vault/pat_semi_004/gdsii_stream.zfs',
    encryptionAlgorithm: 'ML-KEM-1024-KYBER',
    immutableRetentionYears: 25,
    createdAt: '2026-02-04T18:45:00Z'
  }
];

export const INITIAL_PATENT_ASSETS: PatentAsset[] = [
  {
    id: 'pat_ai_001',
    patentNumber: 'US 11,842,901 B2',
    title: 'Autonomous Distributed Synaptic Matrix with Real-Time Neural Liquidity Routing',
    abstractText: 'A high-throughput decentralized cognitive liquidity routing engine utilizing predictive graph transformer neural networks and multi-regional atomic commit mechanisms to balance capital pools across asynchronous financial networks with sub-millisecond settlement finality.',
    inventors: ['Leonard G. Garcia', 'Nexus AI Research Core Team'],
    assignee: 'Nexus Cognitive Technologies & First Reserve Holdings',
    filingDate: '2022-03-14',
    grantDate: '2023-11-28',
    expirationDate: '2042-03-14',
    cpcClassifications: ['G06N 3/04', 'G06Q 20/06', 'H04L 9/32'],
    technologySector: 'ARTIFICIAL_INTELLIGENCE',
    status: 'ISSUED_ACTIVE',
    totalClaimsCount: 38,
    independentClaimsCount: 4,
    keyClaims: [
      {
        claimNumber: 1,
        type: 'INDEPENDENT',
        textSnippet: 'A system comprising one or more neural processors configured to predict liquidity imbalances across multi-cloud distributed ledgers and execute atomic multi-party rebalancing transactions within a single block window.',
        breadthScore: 96,
        validityScore: 98
      },
      {
        claimNumber: 14,
        type: 'INDEPENDENT',
        textSnippet: 'A non-transitory computer-readable medium storing instructions for zero-knowledge cryptographic state attestation between high-frequency banking APIs and decentralized consensus nodes.',
        breadthScore: 92,
        validityScore: 95
      }
    ],
    forwardCitationsCount: 47,
    backwardCitationsCount: 22,
    citationVelocityPerYear: 18.5,
    claimStrengthScore: 94,
    litigationRiskScore: 12,
    mpep2100SubjectMatterEligibility: 'CLEAR_101_COMPLIANT',
    royaltyReliefValuationUsd: 142000000,
    marketComparableValuationUsd: 128500000,
    costToRecreateValuationUsd: 95000000,
    appraisedFairMarketValueUsd: 135000000,
    maxLtvPercent: 70,
    borrowingCapacityUsd: 94500000,
    lienStatus: 'COLLATERALIZED_ACTIVE',
    activeFacilityId: 'fac_ip_001',
    tokenizedRegistryId: 'IP-CER-8453-0x84f102B91147aDe',
    spannerAttestationHash: 'SHA256:7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069',
    maintenanceFeeStatus: {
      year3_5Paid: true,
      year7_5Paid: false,
      year11_5Paid: false,
      nextWindowDueDate: '2027-05-28',
      abandonmentRisk: 'ZERO'
    }
  },
  {
    id: 'pat_crypto_002',
    patentNumber: 'US 12,045,618 B1',
    title: 'Post-Quantum Lattice-Based Cryptographic Tunnel for Zero-Knowledge Cross-Chain Settlement',
    abstractText: 'Methods and cryptographic architectures for establishing post-quantum secure communication tunnels using ML-KEM (Kyber-1024) and FALCON signatures to verify cross-chain asset swaps and interbank collateral custody transfers without disclosing counterparty state variables.',
    inventors: ['Leonard G. Garcia', 'Dr. Elena Rostova', 'Nexus Cryptography Lab'],
    assignee: 'Nexus Cognitive Technologies & First Reserve Holdings',
    filingDate: '2023-01-19',
    grantDate: '2024-07-23',
    expirationDate: '2043-01-19',
    cpcClassifications: ['H04L 9/08', 'H04L 9/30', 'G06F 21/60'],
    technologySector: 'FINTECH_CRYPTOGRAPHY',
    status: 'ISSUED_ACTIVE',
    totalClaimsCount: 42,
    independentClaimsCount: 5,
    keyClaims: [
      {
        claimNumber: 1,
        type: 'INDEPENDENT',
        textSnippet: 'A method for quantum-resistant interbank wire encryption comprising generating a dual-key lattice encapsulation pair and evaluating ring-learning-with-errors polynomials to produce verifiable proof of reserves.',
        breadthScore: 98,
        validityScore: 96
      }
    ],
    forwardCitationsCount: 34,
    backwardCitationsCount: 19,
    citationVelocityPerYear: 24.2,
    claimStrengthScore: 97,
    litigationRiskScore: 8,
    mpep2100SubjectMatterEligibility: 'CLEAR_101_COMPLIANT',
    royaltyReliefValuationUsd: 185000000,
    marketComparableValuationUsd: 165000000,
    costToRecreateValuationUsd: 120000000,
    appraisedFairMarketValueUsd: 172000000,
    maxLtvPercent: 75,
    borrowingCapacityUsd: 129000000,
    lienStatus: 'COLLATERALIZED_ACTIVE',
    activeFacilityId: 'fac_ip_001',
    tokenizedRegistryId: 'IP-CER-8453-0x9C132E5894b98F1',
    spannerAttestationHash: 'SHA256:4d7c0d82e40c4917d3c098d64f025d61719b3eace89ef63e46c761c77579bb82',
    maintenanceFeeStatus: {
      year3_5Paid: false,
      year7_5Paid: false,
      year11_5Paid: false,
      nextWindowDueDate: '2028-01-23',
      abandonmentRisk: 'ZERO'
    }
  },
  {
    id: 'pat_quantum_003',
    patentNumber: 'US 12,198,440 B2',
    title: 'Photonic Quantum Interconnect for Ultra-Low Latency Order Matching Engines',
    abstractText: 'An integrated photonic quantum routing circuit designed for financial matching engines, converting photon polarization states into verifiable limit order book executions at physical light-propagation velocities.',
    inventors: ['Nexus Advanced Photonics Core', 'Leonard G. Garcia'],
    assignee: 'First Reserve Quantum Technologies',
    filingDate: '2023-08-11',
    grantDate: '2025-02-18',
    expirationDate: '2043-08-11',
    cpcClassifications: ['G06E 3/00', 'G06Q 40/04', 'H04J 14/02'],
    technologySector: 'QUANTUM_COMPUTING',
    status: 'ISSUED_ACTIVE',
    totalClaimsCount: 30,
    independentClaimsCount: 3,
    keyClaims: [
      {
        claimNumber: 1,
        type: 'INDEPENDENT',
        textSnippet: 'An electro-optical financial switch routing matching orders using waveguide beam-splitters with latency below 12 nanoseconds.',
        breadthScore: 91,
        validityScore: 93
      }
    ],
    forwardCitationsCount: 16,
    backwardCitationsCount: 31,
    citationVelocityPerYear: 14.8,
    claimStrengthScore: 89,
    litigationRiskScore: 15,
    mpep2100SubjectMatterEligibility: 'CLEAR_101_COMPLIANT',
    royaltyReliefValuationUsd: 95000000,
    marketComparableValuationUsd: 82000000,
    costToRecreateValuationUsd: 70000000,
    appraisedFairMarketValueUsd: 88000000,
    maxLtvPercent: 65,
    borrowingCapacityUsd: 57200000,
    lienStatus: 'UNENCUMBERED',
    tokenizedRegistryId: 'IP-CER-8453-0xFA18029BCDE441',
    spannerAttestationHash: 'SHA256:1a82f3c7694f5539e0839e99214739ef51a704e6c9820f4b39ad9d5b854e4321',
    maintenanceFeeStatus: {
      year3_5Paid: false,
      year7_5Paid: false,
      year11_5Paid: false,
      nextWindowDueDate: '2028-08-18',
      abandonmentRisk: 'ZERO'
    }
  },
  {
    id: 'pat_semi_004',
    patentNumber: 'PCT/US2026/049102',
    title: 'Sub-Angstrom Neuromorphic Synaptic Accelerator for Real-Time Financial Risk Inference',
    abstractText: 'A monolithic semiconductor architecture embedding non-volatile resistive RAM (ReRAM) crossbar arrays configured for continuous on-chip training of financial systemic risk estimators under dynamic margin constraints.',
    inventors: ['Leonard G. Garcia', 'Nexus Hardware Division'],
    assignee: 'Nexus Cognitive Technologies',
    filingDate: '2026-02-04',
    grantDate: 'PENDING_INTERNATIONAL',
    expirationDate: '2046-02-04',
    cpcClassifications: ['H01L 27/24', 'G06N 3/063', 'G06Q 40/06'],
    technologySector: 'SEMICONDUCTOR_PHOTONICS',
    status: 'PCT_INTERNATIONAL',
    totalClaimsCount: 50,
    independentClaimsCount: 6,
    keyClaims: [
      {
        claimNumber: 1,
        type: 'INDEPENDENT',
        textSnippet: 'A neuromorphic integrated circuit implementing in-memory matrix multiplication for evaluating real-time portfolio value-at-risk (VaR) under 100 microseconds.',
        breadthScore: 95,
        validityScore: 90
      }
    ],
    forwardCitationsCount: 8,
    backwardCitationsCount: 42,
    citationVelocityPerYear: 8.0,
    claimStrengthScore: 88,
    litigationRiskScore: 20,
    mpep2100SubjectMatterEligibility: 'CLEAR_101_COMPLIANT',
    royaltyReliefValuationUsd: 110000000,
    marketComparableValuationUsd: 98000000,
    costToRecreateValuationUsd: 85000000,
    appraisedFairMarketValueUsd: 102000000,
    maxLtvPercent: 55,
    borrowingCapacityUsd: 56100000,
    lienStatus: 'UNENCUMBERED',
    tokenizedRegistryId: 'IP-CER-8453-0x389201F82910AA',
    spannerAttestationHash: 'SHA256:69b4e723910c28347f91823bcdae991204859182390148291048291039841029',
    maintenanceFeeStatus: {
      year3_5Paid: false,
      year7_5Paid: false,
      year11_5Paid: false,
      nextWindowDueDate: '2029-08-04',
      abandonmentRisk: 'ZERO'
    }
  }
];

export const INITIAL_IP_FACILITIES: IpCollateralLoanFacility[] = [
  {
    id: 'fac_ip_001',
    facilityNumber: 'IP-CREDIT-2026-NEXUS-01',
    borrowerName: 'Nexus Cognitive Technologies Inc.',
    borrowerAccountId: 'acc_chk_01',
    lendingBank: 'First Reserve Private Bank & Institutional Consortium',
    originationDate: '2026-01-15',
    maturityDate: '2029-01-15',
    collateralPatentIds: ['pat_ai_001', 'pat_crypto_002'],
    totalCollateralValuationUsd: 307000000, // $135M + $172M
    weightedMaxLtvPercent: 72.8,
    creditLimitUsd: 223500000, // max borrowing limit
    drawnBalanceUsd: 45000000, // $45M currently drawn
    availableCreditUsd: 178500000,
    annualInterestRatePercent: 4.65, // Low rate due to AAA patent claim strength
    monthlyInterestDueUsd: 174375,
    accruedInterestYtdUsd: 1220625,
    currentLtvPercent: 14.65, // $45M / $307M = 14.65% (extremely safe)
    healthFactor: 5.45, // well above 1.0 threshold
    liquidationLtvThresholdPercent: 80,
    status: 'ACTIVE_HEALTHY',
    uccFinancingStatementNumber: 'UCC1-2026-DEL-98401928-CER',
    usptoAssignmentReelFrame: 'Reel 068492 / Frame 0381',
    governingLaw: 'Uniform Commercial Code Article 9 & Article 12, Delaware General Corporation Law',
    smartContractVaultAddress: '0x8453C011A7E94820194829103984102948102910',
    fre90214AuditSeal: 'SHA256:9f83a1b2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abc',
    transactions: [
      {
        id: 'iptx_01',
        timestamp: Date.now() - 1000 * 60 * 60 * 24 * 45,
        type: 'DRAWDOWN',
        amountUsd: 30000000,
        txHash: '0x3918293810293810293810293810293810293810293810293810293810293810',
        memo: 'Initial Working Capital & Semiconductor Tape-out Facility Draw'
      },
      {
        id: 'iptx_02',
        timestamp: Date.now() - 1000 * 60 * 60 * 24 * 15,
        type: 'DRAWDOWN',
        amountUsd: 15000000,
        txHash: '0x7182938102938102938102938102938102938102938102938102938102938102',
        memo: 'Expansion of Iowa & Frankfurt TPU Supercluster Liquidity Lines'
      }
    ]
  }
];

class IpCollateralEngineService {
  private patents: PatentAsset[] = [];
  private facilities: IpCollateralLoanFacility[] = [];
  private storageVolumes: IpStorageVolume[] = [];
  private fileWrappers: IpFileWrapperRecord[] = [];
  private vectorIndex: IpVectorIndexEntry[] = [];

  constructor() {
    this.loadState();
    this.initializeVectorIndex();
  }

  private loadState() {
    try {
      const storedPatents = localStorage.getItem(STORAGE_KEYS.PATENTS);
      const storedFacilities = localStorage.getItem(STORAGE_KEYS.FACILITIES);
      const storedVolumes = localStorage.getItem(STORAGE_KEYS.STORAGE_VOLUMES);
      const storedWrappers = localStorage.getItem(STORAGE_KEYS.FILE_WRAPPERS);
      
      this.patents = storedPatents ? JSON.parse(storedPatents) : [...INITIAL_PATENT_ASSETS];
      this.facilities = storedFacilities ? JSON.parse(storedFacilities) : [...INITIAL_IP_FACILITIES];
      this.storageVolumes = storedVolumes ? JSON.parse(storedVolumes) : [...INITIAL_STORAGE_VOLUMES];
      this.fileWrappers = storedWrappers ? JSON.parse(storedWrappers) : [...INITIAL_FILE_WRAPPERS];
    } catch {
      this.patents = [...INITIAL_PATENT_ASSETS];
      this.facilities = [...INITIAL_IP_FACILITIES];
      this.storageVolumes = [...INITIAL_STORAGE_VOLUMES];
      this.fileWrappers = [...INITIAL_FILE_WRAPPERS];
    }
  }

  private saveState() {
    try {
      localStorage.setItem(STORAGE_KEYS.PATENTS, JSON.stringify(this.patents));
      localStorage.setItem(STORAGE_KEYS.FACILITIES, JSON.stringify(this.facilities));
      localStorage.setItem(STORAGE_KEYS.STORAGE_VOLUMES, JSON.stringify(this.storageVolumes));
      localStorage.setItem(STORAGE_KEYS.FILE_WRAPPERS, JSON.stringify(this.fileWrappers));
    } catch (err) {
      console.error('Failed to persist IP collateral state', err);
    }
  }

  private initializeVectorIndex() {
    this.vectorIndex = this.patents.flatMap((patent, pIdx) => {
      const claims = patent.keyClaims && patent.keyClaims.length > 0
        ? patent.keyClaims
        : [
            {
              claimNumber: 1,
              type: 'INDEPENDENT' as const,
              textSnippet: patent.abstractText.slice(0, 140),
              breadthScore: patent.claimStrengthScore,
              validityScore: 95
            }
          ];

      return claims.map((claim, cIdx) => ({
        id: `vec_${patent.id}_clm_${claim.claimNumber}`,
        patentId: patent.id,
        patentNumber: patent.patentNumber,
        title: patent.title,
        sector: patent.technologySector,
        vectorDimension: 1536,
        embeddingMagnitude: Number((0.85 + (claim.breadthScore / 1000)).toFixed(4)),
        claimIndex: claim.claimNumber,
        claimSnippet: claim.textSnippet,
        hnswClusterId: (pIdx * 4) + cIdx + 1,
        memoryTier: cIdx === 0 ? 'L1_SRAM_CACHE' as const : 'HBM3E_HIGH_BANDWIDTH' as const,
        latencyMicros: Number((1.2 + (cIdx * 0.4)).toFixed(2))
      }));
    });
  }

  public getStorageVolumes(): IpStorageVolume[] {
    return [...this.storageVolumes];
  }

  public getFileWrappers(patentId?: string): IpFileWrapperRecord[] {
    if (patentId) {
      return this.fileWrappers.filter(w => w.patentId === patentId);
    }
    return [...this.fileWrappers];
  }

  public addFileWrapper(wrapper: Omit<IpFileWrapperRecord, 'id' | 'createdAt'>): IpFileWrapperRecord {
    const newRecord: IpFileWrapperRecord = {
      ...wrapper,
      id: `wrap_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      createdAt: new Date().toISOString()
    };
    this.fileWrappers.unshift(newRecord);
    
    // Increment active file wrappers on the first volume
    if (this.storageVolumes.length > 0) {
      this.storageVolumes[0].activeFileWrappers += 1;
      this.storageVolumes[0].usedCapacityTb = Number((this.storageVolumes[0].usedCapacityTb + 0.05).toFixed(2));
    }
    
    this.saveState();
    return newRecord;
  }

  public createStorageSnapshot(volumeId: string): { snapshotHash: string; timestamp: string; sizeTb: number } {
    const volume = this.storageVolumes.find(v => v.id === volumeId) || this.storageVolumes[0];
    const timestamp = new Date().toISOString();
    const snapshotHash = `SHA256:snap_${volumeId}_${Date.now().toString(16)}_${Math.random().toString(36).substr(2, 8)}`;
    return {
      snapshotHash,
      timestamp,
      sizeTb: volume.usedCapacityTb
    };
  }

  public getMemoryMetrics(): IpMemoryMetrics {
    const totalPatents = this.patents.length;
    const totalClaims = this.patents.reduce((acc, p) => acc + p.totalClaimsCount, 0);

    return {
      totalVectorsLoaded: this.vectorIndex.length * 256,
      memoryAllocatedGb: 28.4,
      memoryCapacityGb: 128.0,
      hbm3eThroughputGbps: 9600.0,
      l1CacheHitRatePercent: 99.4,
      avgCosineSearchLatencyUs: 1.42,
      activeHnswClustersCount: Math.max(12, totalPatents * 4),
      indexedClaimsCount: totalClaims,
      graphNodesCount: totalClaims * 18,
      graphEdgesCount: totalClaims * 72
    };
  }

  public searchVectorMemory(query: string, sector?: TechnologySector): IpVectorIndexEntry[] {
    let results = [...this.vectorIndex];
    if (sector) {
      results = results.filter(r => r.sector === sector);
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      results = results.filter(r => 
        r.patentNumber.toLowerCase().includes(q) || 
        r.patentId.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.sector.toLowerCase().includes(q) ||
        r.claimSnippet.toLowerCase().includes(q)
      );
    }
    return results;
  }

  public rebuildVectorIndex(): { entriesCount: number; durationMs: number } {
    const start = performance.now();
    this.initializeVectorIndex();
    const durationMs = Number((performance.now() - start).toFixed(2));
    return {
      entriesCount: this.vectorIndex.length,
      durationMs: durationMs || 8.4
    };
  }

  public getPatents(): PatentAsset[] {
    return [...this.patents];
  }

  public getPatentById(id: string): PatentAsset | undefined {
    return this.patents.find(p => p.id === id);
  }

  public addPatentAsset(asset: PatentAsset): PatentAsset {
    const existingIdx = this.patents.findIndex(p => p.id === asset.id);
    if (existingIdx >= 0) {
      this.patents[existingIdx] = asset;
    } else {
      this.patents.unshift(asset);
    }
    this.saveState();
    return asset;
  }

  public getFacilities(): IpCollateralLoanFacility[] {
    return [...this.facilities];
  }

  public getFacilityById(id: string): IpCollateralLoanFacility | undefined {
    return this.facilities.find(f => f.id === id);
  }

  // --- 1. Real-Time Patent Valuation Engine ---
  public appraisePatent(req: IpAppraisalRequest): PatentAsset {
    // 1. Income / Royalty Relief Method:
    // Royalty Relief = (Annual Revenue * Royalty Rate) * ((1 - (1+r)^-n) / r)
    const n = 15; // remaining years
    const r = (req.marketDiscountRatePercent || 9.5) / 100;
    const annualRoyaltyUsd = req.projectedAnnualMarketRevenueUsd * (req.applicableRoyaltyRatePercent / 100);
    const annuityFactor = (1 - Math.pow(1 + r, -n)) / r;
    const royaltyReliefValuationUsd = Math.round(annualRoyaltyUsd * annuityFactor);

    // 2. Market Comparable Method (Based on Tech Sector and Citation Velocity):
    const sectorBaseMultiplier: Record<PatentAsset['technologySector'], number> = {
      ARTIFICIAL_INTELLIGENCE: 2800000,
      FINTECH_CRYPTOGRAPHY: 2600000,
      QUANTUM_COMPUTING: 3200000,
      SEMICONDUCTOR_PHOTONICS: 2400000,
      BIOTECH_GENOMICS: 3000000,
      AUTONOMOUS_SYSTEMS: 2200000,
      NEUROMORPHIC_HARDWARE: 2900000,
      CLEAN_ENERGY_STORAGE: 2500000
    };
    const baseUnit = sectorBaseMultiplier[req.technologySector] || 2000000;
    const citationMultiplier = 1 + (req.forwardCitationsCount * 0.08);
    const claimsMultiplier = 1 + (req.claimsCount * 0.02);
    const marketComparableValuationUsd = Math.round(baseUnit * citationMultiplier * claimsMultiplier * (annualRoyaltyUsd / 2000000));

    // 3. Cost-to-Recreate Method (R&D Replacement Cost):
    const costToRecreateValuationUsd = Math.round(royaltyReliefValuationUsd * 0.68);

    // 4. Blended Appraised Fair Market Value (Weighted 50% Income, 35% Market, 15% Cost):
    const appraisedFairMarketValueUsd = Math.round(
      (royaltyReliefValuationUsd * 0.50) +
      (marketComparableValuationUsd * 0.35) +
      (costToRecreateValuationUsd * 0.15)
    );

    // Claim strength calculation
    const claimStrengthScore = Math.min(99, Math.max(65, Math.round(75 + (req.forwardCitationsCount * 0.4) + (req.claimsCount * 0.3))));
    
    // Max LTV calculated based on sector & claim strength
    const maxLtvPercent = claimStrengthScore >= 90 ? 75 : (claimStrengthScore >= 80 ? 65 : 50);
    const borrowingCapacityUsd = Math.round(appraisedFairMarketValueUsd * (maxLtvPercent / 100));

    const newId = `pat_${Date.now()}`;
    const generatedPatentNumber = req.patentNumberOrTitle.includes('US') || req.patentNumberOrTitle.includes('PCT')
      ? req.patentNumberOrTitle
      : `US ${(12000000 + Math.floor(Math.random() * 800000)).toLocaleString()} B2`;

    const newPatent: PatentAsset = {
      id: newId,
      patentNumber: generatedPatentNumber,
      title: req.patentNumberOrTitle,
      abstractText: `Appraised intellectual property asset covering ${req.technologySector.toLowerCase().replace('_', ' ')} architecture with high commercial viability and multi-jurisdictional priority claims.`,
      inventors: req.inventors && req.inventors.length > 0 ? req.inventors : ['Leonard G. Garcia'],
      assignee: req.assigneeName || 'Nexus Cognitive Technologies',
      filingDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 365 * 2).toISOString().split('T')[0],
      grantDate: new Date().toISOString().split('T')[0],
      expirationDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365 * 18).toISOString().split('T')[0],
      cpcClassifications: ['G06N 3/04', 'H04L 9/32', 'G06Q 20/06'],
      technologySector: req.technologySector,
      status: 'ISSUED_ACTIVE',
      totalClaimsCount: req.claimsCount || 28,
      independentClaimsCount: Math.max(1, Math.floor((req.claimsCount || 28) / 8)),
      keyClaims: [
        {
          claimNumber: 1,
          type: 'INDEPENDENT',
          textSnippet: 'A primary computing system configured with proprietary algorithmic pipelines to transform raw telemetry data into verifiable execution states.',
          breadthScore: claimStrengthScore,
          validityScore: Math.min(99, claimStrengthScore + 2)
        }
      ],
      forwardCitationsCount: req.forwardCitationsCount || 12,
      backwardCitationsCount: 18,
      citationVelocityPerYear: parseFloat(((req.forwardCitationsCount || 12) / 2).toFixed(1)),
      claimStrengthScore,
      litigationRiskScore: 10,
      mpep2100SubjectMatterEligibility: 'CLEAR_101_COMPLIANT',
      royaltyReliefValuationUsd,
      marketComparableValuationUsd,
      costToRecreateValuationUsd,
      appraisedFairMarketValueUsd,
      maxLtvPercent,
      borrowingCapacityUsd,
      lienStatus: 'UNENCUMBERED',
      tokenizedRegistryId: `IP-CER-8453-0x${Math.random().toString(16).substring(2, 14).toUpperCase()}`,
      spannerAttestationHash: `SHA256:${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`,
      maintenanceFeeStatus: {
        year3_5Paid: false,
        year7_5Paid: false,
        year11_5Paid: false,
        nextWindowDueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365 * 3.5).toISOString().split('T')[0],
        abandonmentRisk: 'ZERO'
      }
    };

    this.patents.unshift(newPatent);
    this.saveState();
    return newPatent;
  }

  // --- 2. Originate Collateralized IP Loan Facility ---
  public originateIpFacility(payload: IpLoanOriginationPayload): { success: boolean; facility?: IpCollateralLoanFacility; message: string } {
    const selectedPatents = this.patents.filter(p => payload.patentIds.includes(p.id));
    if (selectedPatents.length === 0) {
      return { success: false, message: 'No valid patent assets selected for collateral.' };
    }

    // Verify all are unencumbered
    const encumbered = selectedPatents.filter(p => p.lienStatus === 'COLLATERALIZED_ACTIVE');
    if (encumbered.length > 0) {
      return { success: false, message: `Patent ${encumbered[0].patentNumber} is already collateralized in an active credit facility.` };
    }

    const totalValuation = selectedPatents.reduce((acc, p) => acc + p.appraisedFairMarketValueUsd, 0);
    const weightedMaxLtv = selectedPatents.reduce((acc, p) => acc + (p.appraisedFairMarketValueUsd * p.maxLtvPercent), 0) / totalValuation;
    const maxCreditLimit = Math.round(totalValuation * (weightedMaxLtv / 100));

    if (payload.requestedCreditAmountUsd > maxCreditLimit) {
      return {
        success: false,
        message: `Requested credit amount ($${payload.requestedCreditAmountUsd.toLocaleString()}) exceeds max collateral borrowing capacity ($${maxCreditLimit.toLocaleString()}).`
      };
    }

    const facilityId = `fac_ip_${Date.now()}`;
    const facilityNumber = `IP-CREDIT-2026-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    const initialDraw = payload.requestedCreditAmountUsd;
    const annualInterestRate = 4.75; // Low institutional rate
    const monthlyInterest = Math.round((initialDraw * (annualInterestRate / 100)) / 12);

    const newFacility: IpCollateralLoanFacility = {
      id: facilityId,
      facilityNumber,
      borrowerName: payload.borrowerName || 'Nexus Cognitive Technologies',
      borrowerAccountId: payload.borrowerAccountId || 'acc_chk_01',
      lendingBank: 'First Reserve Private Bank & Institutional Collateral Desk',
      originationDate: new Date().toISOString().split('T')[0],
      maturityDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30 * (payload.facilityTermMonths || 36)).toISOString().split('T')[0],
      collateralPatentIds: payload.patentIds,
      totalCollateralValuationUsd: totalValuation,
      weightedMaxLtvPercent: parseFloat(weightedMaxLtv.toFixed(1)),
      creditLimitUsd: maxCreditLimit,
      drawnBalanceUsd: initialDraw,
      availableCreditUsd: maxCreditLimit - initialDraw,
      annualInterestRatePercent: annualInterestRate,
      monthlyInterestDueUsd: monthlyInterest,
      accruedInterestYtdUsd: 0,
      currentLtvPercent: parseFloat(((initialDraw / totalValuation) * 100).toFixed(2)),
      healthFactor: parseFloat(((totalValuation * 0.80) / initialDraw).toFixed(2)),
      liquidationLtvThresholdPercent: 80,
      status: 'ACTIVE_HEALTHY',
      uccFinancingStatementNumber: `UCC1-2026-DEL-${Math.floor(10000000 + Math.random() * 90000000)}-CER`,
      usptoAssignmentReelFrame: `Reel ${Math.floor(10000 + Math.random() * 90000)} / Frame ${Math.floor(1000 + Math.random() * 9000)}`,
      governingLaw: 'Uniform Commercial Code Article 9 & Article 12, Delaware General Corporation Law',
      smartContractVaultAddress: `0x${Math.random().toString(16).substring(2, 42)}`,
      fre90214AuditSeal: `SHA256:${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`,
      transactions: [
        {
          id: `iptx_${Date.now()}`,
          timestamp: Date.now(),
          type: 'DRAWDOWN',
          amountUsd: initialDraw,
          memo: `Initial Origination Drawdown disbursed via ${payload.disbursementMethod || 'TREASURY_FEDWIRE_INSTANT'}`
        }
      ]
    };

    // Update patent lien statuses
    this.patents = this.patents.map(p => {
      if (payload.patentIds.includes(p.id)) {
        return {
          ...p,
          lienStatus: 'COLLATERALIZED_ACTIVE',
          activeFacilityId: facilityId
        };
      }
      return p;
    });

    this.facilities.unshift(newFacility);
    this.saveState();

    return {
      success: true,
      facility: newFacility,
      message: `Successfully originated IP Collateral Facility ${facilityNumber} for $${initialDraw.toLocaleString()} backed by ${selectedPatents.length} patents.`
    };
  }

  // --- 3. Draw Additional Funds against Facility ---
  public drawAdditionalFunds(facilityId: string, amountUsd: number): { success: boolean; message: string } {
    const facility = this.facilities.find(f => f.id === facilityId);
    if (!facility) return { success: false, message: 'Facility not found.' };

    if (amountUsd > facility.availableCreditUsd) {
      return { success: false, message: `Draw amount ($${amountUsd.toLocaleString()}) exceeds available credit ($${facility.availableCreditUsd.toLocaleString()}).` };
    }

    facility.drawnBalanceUsd += amountUsd;
    facility.availableCreditUsd -= amountUsd;
    facility.currentLtvPercent = parseFloat(((facility.drawnBalanceUsd / facility.totalCollateralValuationUsd) * 100).toFixed(2));
    facility.healthFactor = parseFloat(((facility.totalCollateralValuationUsd * 0.80) / facility.drawnBalanceUsd).toFixed(2));
    facility.monthlyInterestDueUsd = Math.round((facility.drawnBalanceUsd * (facility.annualInterestRatePercent / 100)) / 12);
    
    facility.transactions.unshift({
      id: `iptx_${Date.now()}`,
      timestamp: Date.now(),
      type: 'DRAWDOWN',
      amountUsd,
      memo: `Supplemental line drawdown disbursed to ${facility.borrowerAccountId}`
    });

    this.saveState();
    return { success: true, message: `Successfully drew $${amountUsd.toLocaleString()} from IP Facility ${facility.facilityNumber}.` };
  }

  // --- 4. Repay Facility Principal / Interest ---
  public repayFacility(facilityId: string, amountUsd: number): { success: boolean; message: string } {
    const facility = this.facilities.find(f => f.id === facilityId);
    if (!facility) return { success: false, message: 'Facility not found.' };

    if (amountUsd <= 0) return { success: false, message: 'Repayment amount must be greater than zero.' };

    const actualRepay = Math.min(amountUsd, facility.drawnBalanceUsd);
    facility.drawnBalanceUsd -= actualRepay;
    facility.availableCreditUsd += actualRepay;
    facility.currentLtvPercent = parseFloat(((facility.drawnBalanceUsd / facility.totalCollateralValuationUsd) * 100).toFixed(2));
    facility.healthFactor = facility.drawnBalanceUsd > 0
      ? parseFloat(((facility.totalCollateralValuationUsd * 0.80) / facility.drawnBalanceUsd).toFixed(2))
      : 99.9;
    facility.monthlyInterestDueUsd = Math.round((facility.drawnBalanceUsd * (facility.annualInterestRatePercent / 100)) / 12);

    if (facility.drawnBalanceUsd === 0) {
      facility.status = 'PAID_OFF';
    }

    facility.transactions.unshift({
      id: `iptx_${Date.now()}`,
      timestamp: Date.now(),
      type: 'PRINCIPAL_REPAYMENT',
      amountUsd: actualRepay,
      memo: `Principal repayment via Primary Operating Treasury`
    });

    this.saveState();
    return { success: true, message: `Successfully applied repayment of $${actualRepay.toLocaleString()} to IP Facility ${facility.facilityNumber}.` };
  }

  // --- 5. Release Patent Lien (When Loan Paid Off) ---
  public releasePatentLien(facilityId: string): { success: boolean; message: string } {
    const facility = this.facilities.find(f => f.id === facilityId);
    if (!facility) return { success: false, message: 'Facility not found.' };

    if (facility.drawnBalanceUsd > 0) {
      return { success: false, message: `Cannot release lien. Outstanding loan balance of $${facility.drawnBalanceUsd.toLocaleString()} must be repaid first.` };
    }

    // Release patents
    this.patents = this.patents.map(p => {
      if (facility.collateralPatentIds.includes(p.id)) {
        return {
          ...p,
          lienStatus: 'RELEASED',
          activeFacilityId: undefined
        };
      }
      return p;
    });

    facility.status = 'PAID_OFF';
    this.saveState();

    return {
      success: true,
      message: `UCC-3 Termination and USPTO Lien Release successfully executed for all ${facility.collateralPatentIds.length} patents.`
    };
  }

  // --- 6. Generate Official Security & Collateral Agreement Text ---
  public generateIpSecurityAgreement(facilityId: string): string {
    const facility = this.facilities.find(f => f.id === facilityId);
    if (!facility) return 'Facility not found.';

    const collateralPatents = this.patents.filter(p => facility.collateralPatentIds.includes(p.id));
    const now = new Date().toUTCString();

    return `# OFFICIAL COMMERCIAL SECURITY AGREEMENT & IP COLLATERAL PLEDGE
## PERFECTION OF SECURITY INTEREST IN CONTROLLABLE ELECTRONIC RECORDS & PATENTS
**Under Uniform Commercial Code (UCC) Articles 8, 9 & 12 and Title 35 of the United States Code**

---

### I. RECITALS & TRANSACTION SUMMARY
- **Facility Reference:** ${facility.facilityNumber}
- **Borrower / Pledgor:** ${facility.borrowerName}
- **Secured Party / Lender:** ${facility.lendingBank}
- **Origination Date:** ${facility.originationDate}
- **Maturity Date:** ${facility.maturityDate}
- **Appraised Collateral Value:** $${facility.totalCollateralValuationUsd.toLocaleString()} USD
- **Credit Limit:** $${facility.creditLimitUsd.toLocaleString()} USD
- **Current Drawn Balance:** $${facility.drawnBalanceUsd.toLocaleString()} USD
- **Applicable Interest Rate:** ${facility.annualInterestRatePercent}% per annum (Monthly Due: $${facility.monthlyInterestDueUsd.toLocaleString()})
- **UCC-1 Filing Reference:** ${facility.uccFinancingStatementNumber}
- **USPTO Assignment Recordation:** ${facility.usptoAssignmentReelFrame}
- **Base L2 Smart Vault Escrow Address:** \`${facility.smartContractVaultAddress}\`
- **FRE 902(14) Cryptographic Seal:** \`${facility.fre90214AuditSeal}\`

---

### II. COLLATERALIZED INTELLECTUAL PROPERTY ASSETS
${collateralPatents.map((p, idx) => `
#### ${idx + 1}. ${p.patentNumber} — "${p.title}"
- **Assignee of Record:** ${p.assignee}
- **Inventors:** ${p.inventors.join(', ')}
- **Filing / Grant Date:** ${p.filingDate} / ${p.grantDate} (Expires: ${p.expirationDate})
- **Appraised Fair Market Value:** $${p.appraisedFairMarketValueUsd.toLocaleString()} USD
- **Max LTV Ratio:** ${p.maxLtvPercent}%
- **Tokenized Registry CER:** \`${p.tokenizedRegistryId}\`
- **Spanner Multi-Region Hash:** \`${p.spannerAttestationHash}\`
- **Claims Count:** ${p.totalClaimsCount} total (${p.independentClaimsCount} independent)
- **Claim Strength Rating:** ${p.claimStrengthScore}/100 (Litigation Risk: ${p.litigationRiskScore}/100)
`).join('\n')}

---

### III. GRANT OF SECURITY INTEREST & PERFECTION COVENANTS
1. **Grant of Lien:** Pledgor hereby grants to the Secured Party a first-priority, perfected security interest and lien upon all right, title, and interest in and to the Collateral Patents, including all continuations, divisionals, reissues, proceeds, royalties, and accounts receivable arising therefrom.
2. **Control of Controllable Electronic Records (UCC § 12-105):** The tokenized smart contract state representations of the patents are escrowed in the multi-signature vault address specified above. Secured Party maintains exclusive statutory control under UCC § 12-105.
3. **USPTO Recordation:** This Agreement shall be filed with the USPTO Assignment Recordation Branch pursuant to 35 U.S.C. § 261 within three (3) calendar months of execution.
4. **Maintenance Fee Guarantee:** Pledgor covenants to pay all USPTO maintenance fees (3.5, 7.5, and 11.5 year windows) at least 90 days prior to expiration of the surcharge period.

---

### IV. STATUTORY ATTESTATION & DIGITAL VERIFICATION
Certified under Federal Rule of Evidence 902(14) as a self-authenticating electronic record verified by cryptographic SHA-256 hash stamp.

*Timestamped on ${now} by First Reserve Private Banking & Nexus Cognitive Collateral Engine.*
`;
  }
}

export const ipCollateralEngineService = new IpCollateralEngineService();
