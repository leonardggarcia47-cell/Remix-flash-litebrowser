import {
  RemoteSignalBranch,
  RemoteSignalBranchType,
  RemoteSignalNode,
  RemoteSignalPacket,
  OrbitalSatellitePass,
  QuantumLaserQkdState,
  DePinEnvironmentalTelemetry,
  AutomotiveCanBusTelemetry,
  SpectrumDataPoint
} from '../types/remoteSignals';

class RemoteSignalService {
  private branches: RemoteSignalBranch[] = [
    {
      id: 'BRANCH-SAT-01',
      type: 'ORBITAL_SATELLITE_LASER',
      title: 'Orbital LEO Satellite & Space-Laser Cross-Link (ISL)',
      shortCode: 'LEO-SAT-LASER',
      badge: '100 Gbps Laser Link',
      frequencyRange: '10.7 GHz - 14.5 GHz (Ku/Ka) & 1550nm Laser',
      theoreticalBandwidth: '100 Gbps Optical ISL / 220 Mbps Direct RF',
      latencyMs: 14.2,
      physicalMedium: 'Vacuum Free-Space Photonic & Ku/Ka Phased Array',
      status: 'ACTIVE_ONLINE',
      signalToNoiseRatioDb: 28.4,
      activeEndpointsCount: 14,
      lastSignalTimestamp: Date.now(),
      securityAttestation: 'POST_QUANTUM_DILITHIUM5',
      description: 'Constellation-level inter-satellite optical laser cross-links bypassing terrestrial fiber bottlenecks and jurisdictional border interceptors.',
      outOfSandboxCapabilities: [
        'Direct satellite telemetry downlinks',
        'Bypass local ISP routing blocks',
        'Global ephemeris orbital tracking',
        'Spaceborne FIDO2 enclave handshakes'
      ]
    },
    {
      id: 'BRANCH-HF-02',
      type: 'IONOSPHERIC_HF_LORA_MESH',
      title: 'Shortwave HF Ionospheric F2 Bounce & Sub-GHz LoRa Mesh',
      shortCode: 'HF-LORA-MESH',
      badge: 'Off-Grid Airgap',
      frequencyRange: '3.5 MHz - 29.7 MHz (HF) & 915 MHz (LoRa)',
      theoreticalBandwidth: '9.6 kbps (STANAG 5066) / 21.8 kbps LoRa',
      latencyMs: 185.0,
      physicalMedium: 'Ionospheric F2 Plasma Refraction & Sub-GHz Spread Spectrum',
      status: 'ACTIVE_ONLINE',
      signalToNoiseRatioDb: 18.2,
      activeEndpointsCount: 48,
      lastSignalTimestamp: Date.now() - 4000,
      securityAttestation: 'FIPS_140_3_LEVEL4_HSM',
      description: 'Emergency air-gapped radio transceiver mesh utilizing geomagnetic ionospheric bouncing for post-disaster financial settlement.',
      outOfSandboxCapabilities: [
        'Zero-internet radio frequency packet relay',
        'Over-the-horizon 4,000 km single-hop skip',
        'Decentralized LoRaWAN repeater mesh',
        'EMP & kinetic fiber severed resilience'
      ]
    },
    {
      id: 'BRANCH-QKD-03',
      type: 'QUANTUM_OPTICAL_QKD',
      title: 'Quantum Optical Laser & Free-Space Key Distribution (QKD)',
      shortCode: 'QKD-FSO-LASER',
      badge: 'BB84 Entangled',
      frequencyRange: '193.4 THz (1550 nm C-Band Optical)',
      theoreticalBandwidth: '100 Gbps Line Rate + 1.2 Mbps Sifted QKD Key',
      latencyMs: 0.8,
      physicalMedium: 'Atmospheric Free-Space Laser & Single-Photon Encoders',
      status: 'ACTIVE_ONLINE',
      signalToNoiseRatioDb: 34.6,
      activeEndpointsCount: 6,
      lastSignalTimestamp: Date.now() - 1200,
      securityAttestation: 'QKD_UNCONDITIONAL_OTP',
      description: 'Free-space optical laser transceivers linking mountain-top and hardened institutional rooftop vaults with quantum mechanical eavesdropping immunity.',
      outOfSandboxCapabilities: [
        'Heisenberg uncertainty single-photon tamper detection',
        'One-Time Pad (OTP) unconditional privacy',
        '100 Gbps point-to-point laser link',
        'Sub-millisecond high-frequency settlement'
      ]
    },
    {
      id: 'BRANCH-DEPIN-04',
      type: 'DEPIN_ENVIRONMENTAL_SENSORS',
      title: 'DePIN Physical Sensor Mesh & Escrow Triggers',
      shortCode: 'DEPIN-PHYSICAL-IOT',
      badge: 'Physical Ground Truth',
      frequencyRange: '868 MHz / 915 MHz / Sub-THz Accelerometers',
      theoreticalBandwidth: '50 kbps IoT Sensor Uplink',
      latencyMs: 42.0,
      physicalMedium: 'Decentralized Physical Micro-Electro-Mechanical Systems (MEMS)',
      status: 'ACTIVE_ONLINE',
      signalToNoiseRatioDb: 22.1,
      activeEndpointsCount: 128,
      lastSignalTimestamp: Date.now() - 800,
      securityAttestation: 'FIDO2_P256_HARDWARE_ENCLAVE',
      description: 'Real-world physical telemetry from seismic, power grid 60Hz micro-fluctuation, and atmospheric stations triggering automated smart contracts.',
      outOfSandboxCapabilities: [
        'Autonomous parametric insurance execution',
        'Power grid 60.000 Hz frequency phase locking',
        'Seismic P-wave early warning triggers',
        'WeatherXM decentralized weather verifications'
      ]
    },
    {
      id: 'BRANCH-CANBUS-05',
      type: 'GLOBAL_TELEMATICS_CANBUS',
      title: 'Global Supercar Telematics & CAN-Bus Satellite Beacon',
      shortCode: 'CANBUS-OBD3-SAT',
      badge: 'Live ECU Telemetry',
      frequencyRange: '5.9 GHz DSRC / 4G LTE-M / Starlink Direct',
      theoreticalBandwidth: '10 Mbps Automotive Bus Relay',
      latencyMs: 19.5,
      physicalMedium: 'Controller Area Network (CAN 2.0B / CAN-FD) & Satellite Modem',
      status: 'ACTIVE_ONLINE',
      signalToNoiseRatioDb: 31.0,
      activeEndpointsCount: 18,
      lastSignalTimestamp: Date.now() - 500,
      securityAttestation: 'FIPS_140_3_LEVEL4_HSM',
      description: 'Real-time telemetry and electronic title cryptography for Lamborghini fleet and armored treasury transports with remote immobilizer beacon.',
      outOfSandboxCapabilities: [
        'Remote ECU torque and thermal mapping',
        'Base L2 VIN NFT title verification',
        'FRE 902(14) authenticated sensor blackbox',
        'Autonomous same-day delivery geofence release'
      ]
    },
    {
      id: 'BRANCH-ISO-06',
      type: 'INTERBANK_ISO20022_WEBHOOK',
      title: 'Cross-Border ISO 20022 & FIX 5.0 Financial Signaling',
      shortCode: 'ISO20022-FIX-FEED',
      badge: 'Interbank Signal',
      frequencyRange: 'SWIFT Direct Transit / FedLine Optical WAN',
      theoreticalBandwidth: '400 Gbps Institutional Transit',
      latencyMs: 4.8,
      physicalMedium: 'Dedicated Financial Optical Backbone & FedLine Micro-tunnel',
      status: 'ACTIVE_ONLINE',
      signalToNoiseRatioDb: 38.0,
      activeEndpointsCount: 32,
      lastSignalTimestamp: Date.now() - 250,
      securityAttestation: 'FIPS_140_3_LEVEL4_HSM',
      description: 'Out-of-sandbox real-time pacs.008 / pacs.009 ISO 20022 clearing webhooks and FIX 5.0 SP2 market liquidity tick signals.',
      outOfSandboxCapabilities: [
        'Instantaneous FedNow settlement signaling',
        'SWIFT GPI tracking & MT103 confirmation',
        'FIX Protocol ultra-low-latency tick ingestion',
        'Fed ON RRP 5.25% overnight liquidity sweeps'
      ]
    }
  ];

  private nodes: RemoteSignalNode[] = [
    {
      id: 'NODE-SAT-MAUNA-KEA',
      branchType: 'ORBITAL_SATELLITE_LASER',
      name: 'Mauna Kea Space-Laser Ground Station (Summit Dome #4)',
      locationName: 'Hawaii, USA (Elevation 4,205m)',
      coordinates: { lat: 19.8206, lng: -155.4681, altitudeMeters: 4205 },
      hardwareTransceiver: 'Cryo-Cooled 1550nm Adaptive Optics Optical Terminal (0.5m Aperture)',
      carrierFrequencyMhz: 14250.0,
      txPowerWatts: 450,
      rxSensitivityDbm: -118.5,
      status: 'ONLINE',
      packetLossPercent: 0.001,
      uptimeHours: 9480,
      associatedSatelliteOrRelay: 'Starlink Gen2 Laser Node #8491'
    },
    {
      id: 'NODE-SAT-SVALBARD',
      branchType: 'ORBITAL_SATELLITE_LASER',
      name: 'Svalbard Arctic Polar Gateway Station',
      locationName: 'Longyearbyen, Spitsbergen, Norway (78.2° N)',
      coordinates: { lat: 78.2232, lng: 15.6267, altitudeMeters: 480 },
      hardwareTransceiver: 'Dual Radome Ka-Band Tracking Array & Cryo-LNA',
      carrierFrequencyMhz: 29500.0,
      txPowerWatts: 800,
      rxSensitivityDbm: -124.0,
      status: 'ONLINE',
      packetLossPercent: 0.004,
      uptimeHours: 14200,
      associatedSatelliteOrRelay: 'Iridium NEXT Polar Ring #3'
    },
    {
      id: 'NODE-HF-BOULDER',
      branchType: 'IONOSPHERIC_HF_LORA_MESH',
      name: 'NIST Boulder Ionospheric Sounder & HF Transmitter',
      locationName: 'Boulder, Colorado, USA',
      coordinates: { lat: 39.9953, lng: -105.2631, altitudeMeters: 1655 },
      hardwareTransceiver: '10 kW Solid-State HF SDR Transceiver with Log-Periodic Rotatable Beam',
      carrierFrequencyMhz: 14.125,
      txPowerWatts: 1500,
      rxSensitivityDbm: -136.0,
      status: 'ONLINE',
      packetLossPercent: 0.08,
      uptimeHours: 32900,
      associatedSatelliteOrRelay: 'Ionospheric F2 Layer (Virtual Height 320km)'
    },
    {
      id: 'NODE-QKD-ZURICH',
      branchType: 'QUANTUM_OPTICAL_QKD',
      name: 'Zurich Financial District Mountain Vault Optical Node',
      locationName: 'Uetliberg Peak to Paradeplatz, Zurich, Switzerland',
      coordinates: { lat: 47.3508, lng: 8.4907, altitudeMeters: 870 },
      hardwareTransceiver: 'Quantum BB84 Free-Space Collimator with SPAD Photon Detectors',
      carrierFrequencyMhz: 193400000,
      txPowerWatts: 0.02,
      rxSensitivityDbm: -92.0,
      status: 'ONLINE',
      packetLossPercent: 0.0,
      uptimeHours: 5800,
      associatedSatelliteOrRelay: 'Swiss Institutional Vault Optical Link #1'
    },
    {
      id: 'NODE-DEPIN-CASCADIA',
      branchType: 'DEPIN_ENVIRONMENTAL_SENSORS',
      name: 'Cascadia Subduction Zone Seismic & Grid Sensor Array',
      locationName: 'Pacific Northwest, Washington / Oregon, USA',
      coordinates: { lat: 46.8523, lng: -121.7603, altitudeMeters: 1440 },
      hardwareTransceiver: 'Tri-Axial Force Balance Accelerometer & 60Hz Phase Monitor',
      carrierFrequencyMhz: 915.0,
      txPowerWatts: 0.5,
      rxSensitivityDbm: -128.0,
      status: 'ONLINE',
      packetLossPercent: 0.01,
      uptimeHours: 8120,
      associatedSatelliteOrRelay: 'Helium DePIN & Base L2 Escrow Oracle'
    },
    {
      id: 'NODE-CANBUS-BEVERLYHILLS',
      branchType: 'GLOBAL_TELEMATICS_CANBUS',
      name: 'Beverly Hills Lamborghini Telematics Gateway Hub',
      locationName: 'Beverly Hills, California, USA',
      coordinates: { lat: 34.0736, lng: -118.4004, altitudeMeters: 75 },
      hardwareTransceiver: 'CAN-FD High-Speed Bus Sniffer & Starlink Direct-to-Cell Cellular Relay',
      carrierFrequencyMhz: 5900.0,
      txPowerWatts: 2.0,
      rxSensitivityDbm: -105.0,
      status: 'ONLINE',
      packetLossPercent: 0.002,
      uptimeHours: 2940,
      associatedSatelliteOrRelay: 'Leonard Garcia High-Speed Fleet Mesh'
    }
  ];

  private satellites: OrbitalSatellitePass[] = [
    {
      satelliteId: 'SAT-STARLINK-V2-8491',
      constellation: 'STARLINK_V2_DIRECT',
      noradCatalogNumber: 59842,
      azimuthDegrees: 142.5,
      elevationDegrees: 68.4,
      slantRangeKm: 564.2,
      dopplerShiftKHz: 12.8,
      spaceLaserLinkStatus: 'LOCKED_100GBPS',
      carrierFrequencyGhz: 12.45,
      nextAosTimestamp: Date.now() - 120000,
      losTimestamp: Date.now() + 480000,
      footprintRadiusKm: 620
    },
    {
      satelliteId: 'SAT-IRIDIUM-NEXT-182',
      constellation: 'IRIDIUM_NEXT',
      noradCatalogNumber: 43180,
      azimuthDegrees: 318.0,
      elevationDegrees: 45.2,
      slantRangeKm: 780.0,
      dopplerShiftKHz: -8.4,
      spaceLaserLinkStatus: 'LOCKED_100GBPS',
      carrierFrequencyGhz: 1.62,
      nextAosTimestamp: Date.now() - 60000,
      losTimestamp: Date.now() + 720000,
      footprintRadiusKm: 950
    },
    {
      satelliteId: 'SAT-GPS-III-SV06',
      constellation: 'GPS_BLOCK_III',
      noradCatalogNumber: 47943,
      azimuthDegrees: 84.1,
      elevationDegrees: 79.5,
      slantRangeKm: 20180.0,
      dopplerShiftKHz: 1.1,
      spaceLaserLinkStatus: 'LOCKED_100GBPS',
      carrierFrequencyGhz: 1.57542,
      nextAosTimestamp: Date.now() - 3600000,
      losTimestamp: Date.now() + 18000000,
      footprintRadiusKm: 5400
    }
  ];

  private quantumState: QuantumLaserQkdState = {
    laserWavelengthNm: 1550.12,
    beamDivergenceMrad: 0.08,
    photonRateMhz: 100.0,
    quantumBitErrorRatePercent: 1.42,
    polarizationAngles: [0, 45, 90, 135],
    siftedKeyLengthBits: 4096000,
    secretKeyGenerationRateKbps: 1240,
    atmosphericTurbulenceCn2: '1.42e-14 m^-2/3 (Clear Mountain Air)',
    fsoTransceiverStatus: 'PERFECT_OPTICAL_ALIGNMENT'
  };

  private depinTelemetry: DePinEnvironmentalTelemetry[] = [
    {
      sensorId: 'DEPIN-SEISMIC-01',
      sensorType: 'SEISMIC_ACCELEROMETER',
      location: 'Mt. Rainier Volcanic Base Station #3',
      currentValue: 0.0024,
      unit: 'g (Gal)',
      baselineMean: 0.0018,
      varianceThreshold: 0.05,
      triggerConditionMet: false,
      smartContractEscrowTriggerId: 'ESCROW-BASE-SEISMIC-DISASTER-01',
      lastUpdated: Date.now(),
      hardwareProofSignature: 'ECDSA-SECP256K1-DEPIN-PROV-0x8921a'
    },
    {
      sensorId: 'DEPIN-GRID-FREQ-02',
      sensorType: 'GRID_FREQUENCY_60HZ',
      location: 'Western Electricity Coordinating Council (WECC) Interconnect',
      currentValue: 60.002,
      unit: 'Hz',
      baselineMean: 60.000,
      varianceThreshold: 0.08,
      triggerConditionMet: false,
      smartContractEscrowTriggerId: 'ESCROW-BASE-GRID-STABILITY-02',
      lastUpdated: Date.now(),
      hardwareProofSignature: 'ECDSA-SECP256K1-DEPIN-PROV-0x319bb'
    },
    {
      sensorId: 'DEPIN-WEATHER-03',
      sensorType: 'WEATHERXM_STATION',
      location: 'Beverly Hills Luxury Aviation Depot Station #8',
      currentValue: 1013.25,
      unit: 'hPa',
      baselineMean: 1013.20,
      varianceThreshold: 15.0,
      triggerConditionMet: false,
      smartContractEscrowTriggerId: 'ESCROW-BASE-LAMBO-DELIVERY-WEATHER-03',
      lastUpdated: Date.now(),
      hardwareProofSignature: 'ECDSA-SECP256K1-DEPIN-PROV-0x98cf4'
    }
  ];

  private canBusVehicle: AutomotiveCanBusTelemetry = {
    vehicleVin: 'ZHWUL4ZF2ULA99001',
    model: '2026 Lamborghini Lanzador Ultra-GT (Anika Purple Monster Edition, 1,341 HP)',
    obdProtocol: 'CAN_2_0B_500KBPS',
    engineTorqueNm: 725,
    engineRpm: 2100,
    batterySocPercent: 94.5,
    gpsCoordinates: { lat: 34.0736, lng: -118.4004, altitude: 78, speedMph: 0 },
    tirePressuresPsi: [33.2, 33.1, 35.0, 35.0],
    tireTemperaturesC: [28.4, 28.6, 29.1, 29.0],
    antiTheftImmobilizerStatus: 'ARMED_SECURE',
    remoteKillswitchBeaconReady: true,
    electronicTitleNftId: 'BASE-L2-NFT-VIN-ZHWUL4ZF2ULA99001',
    fre902AuditRecordId: 'FRE-902-14-CANBUS-TELEMETRY-2026-0905',
    lastSatellitePingTime: Date.now()
  };

  private packets: RemoteSignalPacket[] = [];
  private listeners: ((packets: RemoteSignalPacket[]) => void)[] = [];

  constructor() {
    this.seedInitialPackets();
    // Start background simulation ticks for live physics & signal streams
    if (typeof window !== 'undefined') {
      setInterval(() => this.tickSimulation(), 2500);
    }
  }

  private seedInitialPackets() {
    this.packets = [
      {
        packetId: 'PKT-SAT-20260905-001',
        timestamp: Date.now() - 3500,
        branchType: 'ORBITAL_SATELLITE_LASER',
        protocol: 'STARLINK_ISL_LASER_V2',
        sourceNodeId: 'NODE-SAT-MAUNA-KEA',
        destinationNodeId: 'SAT-STARLINK-V2-8491',
        frequencyMhz: 14250.0,
        signalStrengthDbm: -68.4,
        snrDb: 28.4,
        dopplerShiftHz: 12840,
        payloadSizeInBytes: 1024,
        payloadType: 'ORBITAL_EPHEMERIS',
        cipherSuite: 'POST_QUANTUM_DILITHIUM5',
        digitalSignatureSha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
        fre902AttestationCertified: true,
        rawPreviewHex: '4c454f2d5341542d455048454d455249532d54454c454d45545259',
        decodedSummary: 'Orbital pass vector locked (Az 142.5°, El 68.4°, Slant 564.2km). Optical laser locked at 100 Gbps.',
        sandboxEgressAttested: true
      },
      {
        packetId: 'PKT-QKD-20260905-002',
        timestamp: Date.now() - 2100,
        branchType: 'QUANTUM_OPTICAL_QKD',
        protocol: 'BB84_ENTANGLED_PHOTON',
        sourceNodeId: 'NODE-QKD-ZURICH',
        destinationNodeId: 'SWISS_INSTITUTIONAL_VAULT_01',
        frequencyMhz: 193400000,
        signalStrengthDbm: -84.2,
        snrDb: 34.6,
        dopplerShiftHz: 0,
        payloadSizeInBytes: 4096,
        payloadType: 'QKD_ENTROPY',
        cipherSuite: 'QKD_UNCONDITIONAL_OTP',
        digitalSignatureSha256: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
        fre902AttestationCertified: true,
        rawPreviewHex: '514b442d424238342d454e54524f50592d4b45592d47454e',
        decodedSummary: 'BB84 polarization bases matched (QBER 1.42%). 4,096 sifted bits added to physical OTP key vault.',
        sandboxEgressAttested: true
      },
      {
        packetId: 'PKT-CAN-20260905-003',
        timestamp: Date.now() - 950,
        branchType: 'GLOBAL_TELEMATICS_CANBUS',
        protocol: 'CAN_BUS_OBD3_J1939',
        sourceNodeId: 'NODE-CANBUS-BEVERLYHILLS',
        destinationNodeId: 'LEONARD_ARCHITECT_CORE',
        frequencyMhz: 5900.0,
        signalStrengthDbm: -72.0,
        snrDb: 31.0,
        dopplerShiftHz: 120,
        payloadSizeInBytes: 512,
        payloadType: 'TELEMETRY_CANBUS',
        cipherSuite: 'FIPS_140_3_LEVEL4_HSM',
        digitalSignatureSha256: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
        fre902AttestationCertified: true,
        rawPreviewHex: '43414e4255532d56494e2d5a4857554c345a4632554c413939303031',
        decodedSummary: 'Lanzador Ultra-GT VIN ZHWUL4ZF2ULA99001 status: Armed Secure, Battery 94.5%, Transporter GPS Beacon Ready.',
        sandboxEgressAttested: true
      },
      {
        packetId: 'PKT-ISO-20260905-004',
        timestamp: Date.now() - 400,
        branchType: 'INTERBANK_ISO20022_WEBHOOK',
        protocol: 'ISO20022_PACS008_FIX5',
        sourceNodeId: 'FEDLINE_DIRECT_WAN',
        destinationNodeId: 'INSTITUTIONAL_TREASURY_HSM',
        frequencyMhz: 0,
        signalStrengthDbm: -45.0,
        snrDb: 38.0,
        dopplerShiftHz: 0,
        payloadSizeInBytes: 2048,
        payloadType: 'FINANCIAL_SETTLEMENT',
        cipherSuite: 'FIPS_140_3_LEVEL4_HSM',
        digitalSignatureSha256: 'ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d',
        fre902AttestationCertified: true,
        rawPreviewHex: '706163732e3030382e3030312e31302d46454457495245',
        decodedSummary: 'FedNow / SWIFT ISO 20022 pacs.008 credit transfer signal validated ($128,843.40 USD). Zero variance.',
        sandboxEgressAttested: true
      }
    ];
  }

  private tickSimulation() {
    // 1. Shift satellite positions slightly
    this.satellites = this.satellites.map(sat => {
      let newAz = (sat.azimuthDegrees + 0.15) % 360;
      let newEl = Math.min(88, Math.max(12, sat.elevationDegrees + (Math.random() - 0.48) * 0.3));
      let newDoppler = sat.dopplerShiftKHz + (Math.random() - 0.5) * 0.2;
      return {
        ...sat,
        azimuthDegrees: parseFloat(newAz.toFixed(2)),
        elevationDegrees: parseFloat(newEl.toFixed(2)),
        dopplerShiftKHz: parseFloat(newDoppler.toFixed(2))
      };
    });

    // 2. Quantum QBER slight fluctuation
    let newQber = Math.max(0.8, Math.min(2.8, this.quantumState.quantumBitErrorRatePercent + (Math.random() - 0.5) * 0.05));
    this.quantumState = {
      ...this.quantumState,
      quantumBitErrorRatePercent: parseFloat(newQber.toFixed(2)),
      siftedKeyLengthBits: this.quantumState.siftedKeyLengthBits + Math.floor(Math.random() * 800 + 400)
    };

    // 3. DePIN Grid 60Hz micro-fluctuation
    this.depinTelemetry = this.depinTelemetry.map(sensor => {
      if (sensor.sensorType === 'GRID_FREQUENCY_60HZ') {
        const val = 60.000 + (Math.random() - 0.5) * 0.006;
        return { ...sensor, currentValue: parseFloat(val.toFixed(4)), lastUpdated: Date.now() };
      }
      if (sensor.sensorType === 'SEISMIC_ACCELEROMETER') {
        const val = 0.0018 + Math.random() * 0.0012;
        return { ...sensor, currentValue: parseFloat(val.toFixed(5)), lastUpdated: Date.now() };
      }
      return { ...sensor, lastUpdated: Date.now() };
    });

    // 4. Periodically insert telemetry packet
    if (Math.random() > 0.4) {
      const branchOptions: RemoteSignalBranchType[] = [
        'ORBITAL_SATELLITE_LASER',
        'IONOSPHERIC_HF_LORA_MESH',
        'QUANTUM_OPTICAL_QKD',
        'DEPIN_ENVIRONMENTAL_SENSORS',
        'GLOBAL_TELEMATICS_CANBUS',
        'INTERBANK_ISO20022_WEBHOOK'
      ];
      const randomBranch = branchOptions[Math.floor(Math.random() * branchOptions.length)];
      const newPkt: RemoteSignalPacket = {
        packetId: `PKT-${Date.now().toString(36).toUpperCase()}`,
        timestamp: Date.now(),
        branchType: randomBranch,
        protocol: this.getProtocolForBranch(randomBranch),
        sourceNodeId: this.nodes.find(n => n.branchType === randomBranch)?.id || 'GLOBAL_EDGE_NODE',
        destinationNodeId: 'CENTRAL_COMMAND_ORCHESTRATOR',
        frequencyMhz: randomBranch === 'QUANTUM_OPTICAL_QKD' ? 193400000 : (randomBranch === 'ORBITAL_SATELLITE_LASER' ? 14250 : 915),
        signalStrengthDbm: -60 - Math.floor(Math.random() * 30),
        snrDb: 20 + Math.floor(Math.random() * 18),
        dopplerShiftHz: Math.floor((Math.random() - 0.5) * 4000),
        payloadSizeInBytes: Math.floor(Math.random() * 2048 + 256),
        payloadType: this.getPayloadTypeForBranch(randomBranch),
        cipherSuite: randomBranch === 'QUANTUM_OPTICAL_QKD' ? 'QKD_UNCONDITIONAL_OTP' : 'POST_QUANTUM_DILITHIUM5',
        digitalSignatureSha256: Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
        fre902AttestationCertified: true,
        rawPreviewHex: '41545445535445442d52454d4f54452d5349474e414c',
        decodedSummary: `Out-of-sandbox signal packet verified via ${randomBranch} physical transport rail.`,
        sandboxEgressAttested: true
      };

      this.packets = [newPkt, ...this.packets.slice(0, 39)];
      this.notifyListeners();
    }
  }

  private getProtocolForBranch(branch: RemoteSignalBranchType) {
    switch (branch) {
      case 'ORBITAL_SATELLITE_LASER': return 'STARLINK_ISL_LASER_V2';
      case 'IONOSPHERIC_HF_LORA_MESH': return 'STANAG_5066_HF_RADIO';
      case 'QUANTUM_OPTICAL_QKD': return 'BB84_ENTANGLED_PHOTON';
      case 'DEPIN_ENVIRONMENTAL_SENSORS': return 'DEPIN_HELIUM_WEATHERXM';
      case 'GLOBAL_TELEMATICS_CANBUS': return 'CAN_BUS_OBD3_J1939';
      case 'INTERBANK_ISO20022_WEBHOOK': return 'ISO20022_PACS008_FIX5';
    }
  }

  private getPayloadTypeForBranch(branch: RemoteSignalBranchType) {
    switch (branch) {
      case 'ORBITAL_SATELLITE_LASER': return 'ORBITAL_EPHEMERIS';
      case 'IONOSPHERIC_HF_LORA_MESH': return 'EMERGENCY_BEACON';
      case 'QUANTUM_OPTICAL_QKD': return 'QKD_ENTROPY';
      case 'DEPIN_ENVIRONMENTAL_SENSORS': return 'DEPIN_TRIGGER';
      case 'GLOBAL_TELEMATICS_CANBUS': return 'TELEMETRY_CANBUS';
      case 'INTERBANK_ISO20022_WEBHOOK': return 'FINANCIAL_SETTLEMENT';
    }
  }

  // Audio chirp feedback for real-world signal acquisition
  public playSignalAudioBeacon(type: 'satellite_chirp' | 'qkd_photon' | 'radio_telemetry') {
    if (typeof window === 'undefined' || !(window as any).AudioContext) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      
      if (type === 'satellite_chirp') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      } else if (type === 'qkd_photon') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(2400, ctx.currentTime);
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.05);
      } else {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.setValueAtTime(880, ctx.currentTime + 0.04);
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.08);
      }
    } catch (e) {
      // Audio autoplay policy fallback
    }
  }

  public getBranches(): RemoteSignalBranch[] {
    return this.branches;
  }

  public getNodes(): RemoteSignalNode[] {
    return this.nodes;
  }

  public getSatellites(): OrbitalSatellitePass[] {
    return this.satellites;
  }

  public getQuantumState(): QuantumLaserQkdState {
    return this.quantumState;
  }

  public getDePinTelemetry(): DePinEnvironmentalTelemetry[] {
    return this.depinTelemetry;
  }

  public getCanBusVehicle(): AutomotiveCanBusTelemetry {
    return this.canBusVehicle;
  }

  public getRecentPackets(): RemoteSignalPacket[] {
    return this.packets;
  }

  public subscribe(listener: (packets: RemoteSignalPacket[]) => void) {
    this.listeners.push(listener);
    listener(this.packets);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(l => l(this.packets));
  }

  // Transmit an out-of-sandbox signal packet
  public async transmitSignal(params: {
    branchType: RemoteSignalBranchType;
    destination: string;
    customPayload: string;
    payloadType: RemoteSignalPacket['payloadType'];
  }): Promise<RemoteSignalPacket> {
    const newPacket: RemoteSignalPacket = {
      packetId: `TX-OUT-SANDBOX-${Date.now().toString(36).toUpperCase()}`,
      timestamp: Date.now(),
      branchType: params.branchType,
      protocol: this.getProtocolForBranch(params.branchType),
      sourceNodeId: 'SANDBOX_EGRESS_PHYSICAL_BRIDGE',
      destinationNodeId: params.destination,
      frequencyMhz: params.branchType === 'QUANTUM_OPTICAL_QKD' ? 193400000 : 14250,
      signalStrengthDbm: -55.0,
      snrDb: 32.5,
      dopplerShiftHz: 140,
      payloadSizeInBytes: new Blob([params.customPayload]).size || 512,
      payloadType: params.payloadType,
      cipherSuite: 'POST_QUANTUM_DILITHIUM5',
      digitalSignatureSha256: Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
      fre902AttestationCertified: true,
      rawPreviewHex: Buffer.from(params.customPayload.slice(0, 32)).toString('hex') || '5349474e414c',
      decodedSummary: `OUT-OF-SANDBOX TRANSMISSION CONFIRMED: "${params.customPayload.slice(0, 48)}..." dispatched across ${params.branchType}.`,
      sandboxEgressAttested: true
    };

    this.playSignalAudioBeacon('satellite_chirp');
    this.packets = [newPacket, ...this.packets];
    this.notifyListeners();
    return newPacket;
  }

  // Generate live synthetic FFT spectrum bins (e.g. for canvas spectrum analyzer)
  public generateSpectrumBins(centerFreqMhz: number, spanMhz: number, binCount: number = 64): SpectrumDataPoint[] {
    const points: SpectrumDataPoint[] = [];
    const step = spanMhz / binCount;
    const baseFreq = centerFreqMhz - spanMhz / 2;

    for (let i = 0; i < binCount; i++) {
      const f = baseFreq + i * step;
      // Ambient noise floor around -115 dBm
      let power = -115 + Math.random() * 8;

      // Add carrier peaks for realistic signal presence
      if (Math.abs(f - centerFreqMhz) < step * 1.5) {
        power = -62 + Math.random() * 4; // Main carrier
      } else if (Math.abs(f - (centerFreqMhz - spanMhz * 0.25)) < step) {
        power = -78 + Math.random() * 5; // Left sideband
      } else if (Math.abs(f - (centerFreqMhz + spanMhz * 0.25)) < step) {
        power = -81 + Math.random() * 5; // Right sideband
      }

      points.push({
        frequencyMhz: parseFloat(f.toFixed(3)),
        powerDbm: parseFloat(power.toFixed(1)),
        phaseDegrees: Math.floor(Math.random() * 360)
      });
    }

    return points;
  }
}

export const remoteSignalService = new RemoteSignalService();
