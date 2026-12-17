export type HardwareStatus = 'OPTIMAL' | 'UNDER_LOAD' | 'MAINTENANCE' | 'DEGRADED' | 'OFFLINE';

export type ComponentCategory =
  | 'EVM_SOLC_CORE'
  | 'BANKING_HSM_GATEWAY'
  | 'LEGAL_NEURAL_CLUSTER'
  | 'REALESTATE_IOT_DRONE'
  | 'STORAGE_NVME_FABRIC'
  | 'OPTICAL_MESH_NETWORK'
  | 'POWER_COOLING_PDU';

export interface HardwareNode {
  id: string;
  name: string;
  rackLocation: string; // e.g. Rack 04 - U12-U16
  category: ComponentCategory;
  processor: string; // e.g., Dual AMD EPYC 9654 96-Core / 8x NVIDIA H100 SXM5 / Xilinx Virtex UltraScale+ FPGA
  memory: string; // e.g., 1.5TB DDR5-4800 ECC Registered
  accelerator: string; // e.g., FPGA Xilinx U55C (Keccak256/ISO20022 ASIC Engine)
  storage: string; // e.g., 8x 15.36TB PCIe 5.0 Kioxia NVMe SSDs in ZFS Mirror
  networkInterface: string; // e.g., 2x 400GbE QSFP-DD Mellanox ConnectX-7
  status: HardwareStatus;
  cpuLoadPercent: number;
  memoryLoadPercent: number;
  temperatureCelsius: number;
  powerDrawWatts: number;
  uptimeSeconds: number;
  fanSpeedRpm: number;
  activeWorkload: string;
  subsystemAssigned: string; // e.g. "Solidity EVM Compiler & Base L2 Sequencer"
}

export interface FpgaPipelineMetric {
  id: string;
  pipelineName: string;
  clockFrequencyMhz: number;
  latencyNanoseconds: number;
  throughputOpsSec: number;
  logicUtilizationPercent: number;
  bramUtilizationPercent: number;
  dspSlicesUsed: number;
  purpose: string;
}

export interface HsmCryptoModule {
  id: string;
  model: string;
  fipsLevel: string; // FIPS 140-3 Level 4
  tamperState: 'ACTIVE_SEALED' | 'WARNING' | 'BREACHED';
  activeKeysLoaded: number;
  signingSpeedOpsPerSec: number;
  lastMasterKeyRotation: string;
  hardwareEntropySource: string; // Quantum True Random Number Generator (QRNG)
  enclaveTempCelsius: number;
  protectedSubsystems: string[];
}

export interface PowerThermalTelemetry {
  rackId: string;
  rackName: string;
  totalPowerKw: number;
  maxPowerCapacityKw: number;
  voltagePhaseA: number;
  voltagePhaseB: number;
  voltagePhaseC: number;
  currentAmpsTotal: number;
  powerFactor: number;
  upsBatteryHealthPercent: number;
  upsRuntimeMinutes: number;
  coolantInletTempC: number;
  coolantOutletTempC: number;
  coolantFlowRateLpm: number; // Liters per minute
  ambientRoomTempC: number;
  humidityPercent: number;
}

export interface HardwareExecutionJob {
  jobId: string;
  timestamp: string;
  targetHardwareNodeId: string;
  command: string;
  callerSubsystem: 'EVM_SOLC' | 'BANKING_RTGS' | 'LEGAL_ORACLE' | 'REAL_ESTATE_ACQ' | 'STORAGE_FABRIC';
  executionLatencyMs: number;
  status: 'SUCCESS' | 'EXECUTING' | 'QUEUED' | 'INTERRUPTED';
  telemetryLog: string;
}
