export type RemoteSignalBranchType =
  | 'ORBITAL_SATELLITE_LASER'
  | 'IONOSPHERIC_HF_LORA_MESH'
  | 'QUANTUM_OPTICAL_QKD'
  | 'DEPIN_ENVIRONMENTAL_SENSORS'
  | 'GLOBAL_TELEMATICS_CANBUS'
  | 'INTERBANK_ISO20022_WEBHOOK';

export type SignalProtocol =
  | 'STARLINK_ISL_LASER_V2'
  | 'IRIDIUM_BURST_L_BAND'
  | 'STANAG_5066_HF_RADIO'
  | 'LORAWAN_SUB_GHZ_915MHZ'
  | 'BB84_ENTANGLED_PHOTON'
  | 'FSO_100GBPS_OPTICAL'
  | 'DEPIN_HELIUM_WEATHERXM'
  | 'CAN_BUS_OBD3_J1939'
  | 'ISO20022_PACS008_FIX5';

export type SignalSecurityLevel =
  | 'POST_QUANTUM_DILITHIUM5'
  | 'FIPS_140_3_LEVEL4_HSM'
  | 'FIDO2_P256_HARDWARE_ENCLAVE'
  | 'QKD_UNCONDITIONAL_OTP'
  | 'AES_256_GCM_HARDENED';

export interface RemoteSignalBranch {
  id: string;
  type: RemoteSignalBranchType;
  title: string;
  shortCode: string;
  badge: string;
  frequencyRange: string;
  theoreticalBandwidth: string;
  latencyMs: number;
  physicalMedium: string;
  status: 'ACTIVE_ONLINE' | 'STANDBY_SYNCHRONIZED' | 'TRANSMITTING' | 'CALIBRATING';
  signalToNoiseRatioDb: number;
  activeEndpointsCount: number;
  lastSignalTimestamp: number;
  securityAttestation: SignalSecurityLevel;
  description: string;
  outOfSandboxCapabilities: string[];
}

export interface RemoteSignalNode {
  id: string;
  branchType: RemoteSignalBranchType;
  name: string;
  locationName: string;
  coordinates: {
    lat: number;
    lng: number;
    altitudeMeters?: number;
  };
  hardwareTransceiver: string;
  carrierFrequencyMhz: number;
  txPowerWatts: number;
  rxSensitivityDbm: number;
  status: 'ONLINE' | 'TRANSMITTING' | 'RECEIVING' | 'DEGRADED';
  packetLossPercent: number;
  uptimeHours: number;
  associatedSatelliteOrRelay?: string;
}

export interface RemoteSignalPacket {
  packetId: string;
  timestamp: number;
  branchType: RemoteSignalBranchType;
  protocol: SignalProtocol;
  sourceNodeId: string;
  destinationNodeId: string;
  frequencyMhz: number;
  signalStrengthDbm: number;
  snrDb: number;
  dopplerShiftHz: number;
  payloadSizeInBytes: number;
  payloadType: 'FINANCIAL_SETTLEMENT' | 'TELEMETRY_CANBUS' | 'DEPIN_TRIGGER' | 'QKD_ENTROPY' | 'ORBITAL_EPHEMERIS' | 'EMERGENCY_BEACON';
  cipherSuite: SignalSecurityLevel;
  digitalSignatureSha256: string;
  fre902AttestationCertified: boolean;
  rawPreviewHex: string;
  decodedSummary: string;
  sandboxEgressAttested: boolean;
}

export interface OrbitalSatellitePass {
  satelliteId: string;
  constellation: 'STARLINK_V2_DIRECT' | 'IRIDIUM_NEXT' | 'GPS_BLOCK_III' | 'GEO_DEFENSE_SAT';
  noradCatalogNumber: number;
  azimuthDegrees: number;
  elevationDegrees: number;
  slantRangeKm: number;
  dopplerShiftKHz: number;
  spaceLaserLinkStatus: 'LOCKED_100GBPS' | 'ACQUIRING_BEACON' | 'TRACKING_SLEW';
  carrierFrequencyGhz: number;
  nextAosTimestamp: number; // Acquisition of Signal
  losTimestamp: number; // Loss of Signal
  footprintRadiusKm: number;
}

export interface QuantumLaserQkdState {
  laserWavelengthNm: number; // e.g. 1550 nm (C-band)
  beamDivergenceMrad: number;
  photonRateMhz: number;
  quantumBitErrorRatePercent: number; // QBER
  polarizationAngles: number[]; // e.g. [0, 45, 90, 135]
  siftedKeyLengthBits: number;
  secretKeyGenerationRateKbps: number;
  atmosphericTurbulenceCn2: string; // e.g. 1.2e-14 m^-2/3
  fsoTransceiverStatus: 'PERFECT_OPTICAL_ALIGNMENT' | 'BEAM_SEARCH_LOCK' | 'THERMAL_COMPENSATING';
}

export interface DePinEnvironmentalTelemetry {
  sensorId: string;
  sensorType: 'SEISMIC_ACCELEROMETER' | 'GRID_FREQUENCY_60HZ' | 'BAROMETRIC_MICROBAROM' | 'WEATHERXM_STATION' | 'GAMMA_RADIATION';
  location: string;
  currentValue: number;
  unit: string;
  baselineMean: number;
  varianceThreshold: number;
  triggerConditionMet: boolean;
  smartContractEscrowTriggerId?: string;
  lastUpdated: number;
  hardwareProofSignature: string;
}

export interface AutomotiveCanBusTelemetry {
  vehicleVin: string;
  model: string;
  obdProtocol: 'CAN_2_0B_500KBPS' | 'ETHERNET_DOIP' | 'FLEXRAY_10MBPS';
  engineTorqueNm: number;
  engineRpm: number;
  batterySocPercent: number;
  gpsCoordinates: { lat: number; lng: number; altitude: number; speedMph: number };
  tirePressuresPsi: [number, number, number, number];
  tireTemperaturesC: [number, number, number, number];
  antiTheftImmobilizerStatus: 'ARMED_SECURE' | 'VALET_DISPATCH' | 'TRANSPORTER_EN_ROUTE';
  remoteKillswitchBeaconReady: boolean;
  electronicTitleNftId: string;
  fre902AuditRecordId: string;
  lastSatellitePingTime: number;
}

export interface SpectrumDataPoint {
  frequencyMhz: number;
  powerDbm: number;
  phaseDegrees: number;
}

export interface SpectrumWaterfallFrame {
  timestamp: number;
  frequencies: number[];
  amplitudes: number[];
}
