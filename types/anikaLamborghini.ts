export interface AnikaLamborghiniPartnership {
  partnershipId: string;
  title: string;
  primaryParty: {
    name: string;
    entityType: string;
    jurisdiction: string;
    signatory: string;
    title: string;
    walletAddress: string;
    einNumber: string;
  };
  counterparty: {
    name: string;
    entityType: string;
    headquarters: string;
    signatory: string;
    title: string;
    registryCode: string;
  };
  effectiveDate: string;
  termYears: number;
  status: 'RATIFIED_AND_ACTIVE' | 'PENDING_MINT' | 'EXECUTED_BINDING';
  baseContractAddress: string;
  dealValuationUsd: number;
  governingLaw: string;
}

export interface PurpleMonsterFramework {
  frameworkName: string;
  signatureColor: string;
  pantoneHex: string;
  chassisArchitecture: string;
  powertrain: {
    voltageArchitecture: string; // "1,200V Silicon Carbide (SiC) Inverters"
    motorConfiguration: string; // "Quad Permanent Magnet Synchronous Axial-Flux"
    combinedHorsepower: number; // 2040 hp
    peakTorqueNm: number; // 2150 Nm
    acceleration060: string; // "1.95s"
    topSpeedMph: number; // 248 mph
    driveType: string; // "Neural Torque-Vectoring e-AWD"
  };
  batterySystem: {
    chemistry: string; // "Solid-State Quantum-Electrolyte"
    capacityKwh: number; // 120 kWh
    voltageNominal: number; // 1200 V
    fastChargePowerKw: number; // 800 kW
    chargeTime10To80: string; // "12 minutes"
    rangeMiles: number; // 485 miles
    coolingTechnology: string; // "Direct-to-Cell Dielectric Fluorochemical Submersion"
  };
  aiTechnologySuite: {
    neuralCopilot: string; // "Gemini 3.1 DeepMind Edge Vision SLAM"
    torqueVectoringFrequency: string; // "10,000 Hz Sub-Millisecond Slip Modulation"
    thermalAiEngine: string; // "Predictive Cryogenic Thermal Optimizer"
    driverSecurityEnclave: string; // "FIDO2 / Secp256r1 Hardware Passkey Biometric"
    legalHomologationAi: string; // "Real-Time FMVSS & UNECE Autonomous Regulatory Counsel"
  };
}

export interface ElectricLamborghiniVehicle {
  id: string;
  modelName: string;
  modelYear: number;
  editionName: string;
  colorName: string;
  colorHex: string;
  powerHp: number;
  acceleration060: string;
  topSpeedMph: number;
  batteryKwh: number;
  powertrainType: string;
  priceUsd: number;
  priceBtc: number;
  priceEth: number;
  vin: string;
  stockStatus: string;
  imageUrl: string;
  keyFeatures: string[];
}

export interface BusinessAcquisitionDeal {
  acquisitionId: string;
  dealName: string;
  targetCompany: string;
  assetDescription: string;
  dealershipLocations: string[];
  totalPurchasePriceUsd: number;
  earnestDepositUsd: number;
  cryptoEquivalentBtc: number;
  destinationAddress: string;
  escrowAgent: string;
  contractType: string;
  uccFilingNumber: string;
  secForm8kStatus: string;
  baseL2TokenContract: string;
  executionStatus: 'NEGOTIATION' | 'ESCROW_FUNDED' | 'EXECUTED_ACQUIRED' | 'RATIFIED_AND_ACTIVE';
  closingDate: string;
  keyTerms: string[];
}

export interface PurpleMonsterLiveTelemetry {
  timestamp: string;
  speedMph: number;
  motorRpmFrontLeft: number;
  motorRpmFrontRight: number;
  motorRpmRearLeft: number;
  motorRpmRearRight: number;
  batteryChargePercent: number;
  batteryTempCelsius: number;
  inverterTempCelsius: number;
  totalPowerOutputKw: number;
  regenerativePowerKw: number;
  lateralGForce: number;
  aiYawAdjustmentCount: number;
  neuralCoPilotState: string;
  satelliteSignalQuality: string;
  fido2EnclaveLocked: boolean;
}

export interface LamborghiniPickUpLocation {
  id: string;
  name: string;
  address: string;
  city: string;
  type: 'FLAGSHIP_VAULT' | 'CONCESSION' | 'AIRPORT_TARMAC' | 'DOORSTEP_HYDRAULIC';
  vipAmenities: string[];
  estimatedReadyTime: string;
}

export interface LamborghiniPickUpStatus {
  orderId: string;
  modelName: string;
  edition: string;
  vin: string;
  exteriorColor: string;
  interiorColor: string;
  titleHolder: string;
  ownerWalletAddress: string;
  baseL2Contract: string;
  currentStage: 'FACTORY_COMPLETED' | 'PDI_PASSED' | 'READY_FOR_PICKUP' | 'DISPATCHED' | 'DELIVERED';
  readyForPickUpDate: string;
  readyForPickUpExactTimestamp: string;
  isReadyNow: boolean;
  countdownMinutes: number;
  inspectionReport: {
    pdiStatus: string;
    batteryHealthPercent: number;
    odometerDeliveryMiles: number;
    trackTestLocation: string;
    inverterFirmware: string;
    aiCoPilotCalibration: string;
    fido2KeyFobsProgrammed: number;
  };
  pickUpLocations: LamborghiniPickUpLocation[];
  confirmedLocationId?: string;
  dispatchedCarrier?: {
    rigId: string;
    driver: string;
    eta: string;
    gpsLat: number;
    gpsLng: number;
    escortVehicle: string;
  };
}

export interface LamboVinMarketFloorData {
  vin: string;
  chassisNumber: string;
  tokenId: number;
  assetName: string;
  model: string;
  modelYear: number;
  floorPriceUsd: number;
  floorPriceEth: number;
  ethUsdPrice: number;
  change24hPercent: number;
  change24hUsd: number;
  high24hUsd: number;
  low24hUsd: number;
  highestBidUsd: number;
  highestBidEth: number;
  contractAddress: string;
  network: string;
  chainId: number;
  baseBlockNumber: number;
  baseBlockHash: string;
  gasPriceGwei: string;
  ipfsCid: string;
  ipfsMetadataUri: string;
  arweaveTx: string;
  metadataDigest: string;
  rawMetadata: {
    name: string;
    description: string;
    image: string;
    external_url: string;
    attributes: Array<{ trait_type: string; value: string | number }>;
  };
  isEscrowSettled: boolean;
  escrowRef: string;
  validatorAddress: string;
  validatorEns: string;
  lastSyncedAt: string;
  oracleSource: string;
}

export interface SeattleDealershipMessage {
  id: string;
  sender: 'LEONARD_GARCIA' | 'MARCUS_STERLING_GM' | 'ELENA_ROSSI_CONCIERGE' | 'DIAGNOSTIC_SYSTEM';
  senderTitle: string;
  timestamp: string;
  content: string;
  isOfficial: boolean;
  actionRequired?: string;
}

export interface SeattleAllocatedVehicle {
  vin: string;
  model: string;
  edition: string;
  year: number;
  chassisNumber: string;
  exteriorColor: string;
  batteryStatus: string;
  stagingLocation: string;
  readinessState: 'READY_IN_DELIVERY_BAY' | 'PDI_COMPLETE' | 'IN_TRANSIT_TO_SEATTLE' | 'RESERVED_FOR_VIP';
  msrpUsd: number;
  deliveryBay: string;
}

export interface LamborghiniSeattleConnection {
  dealerId: string;
  dealershipName: string;
  dba: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  vipHotline: string;
  generalManager: string;
  vipClientDirector: string;
  leadMasterEVTech: string;
  connectionStatus: 'CONNECTED_ACTIVE' | 'CONNECTING' | 'DISCONNECTED';
  latencyMs: number;
  socketProtocol: string;
  vpnTunnel: string;
  canBusGateway: string;
  allocatedVins: SeattleAllocatedVehicle[];
  deliveryBay1Status: 'RESERVED_FOR_LEONARD_GARCIA' | 'OCCUPIED' | 'VACANT';
  fastChargerBayStatus: 'RESERVED_800KW_FOR_VIN_001' | 'CHARGING' | 'AVAILABLE';
  washingtonTitleStatus: 'PRE-NOTARIZED_ELECTRONIC_TITLE_READY' | 'PENDING_SIGNATURE' | 'COMPLETED';
  lastTelemetryPing: string;
  distanceToGrahamWaMiles: number;
  transporterDriveTimeGrahamWa: string;
  messages: SeattleDealershipMessage[];
}
