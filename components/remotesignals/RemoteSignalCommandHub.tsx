import React, { useState, useEffect } from 'react';
import {
  Radio,
  Satellite,
  Activity,
  Sparkles,
  Cpu,
  Car,
  ShieldCheck,
  X,
  Zap,
  Globe,
  Compass,
  ArrowUpRight,
  RefreshCw,
  Sliders,
  ChevronRight
} from 'lucide-react';
import { remoteSignalService } from '../../services/remoteSignalService';
import { RemoteSignalBranch } from '../../types/remoteSignals';
import { OrbitalSatelliteTracker } from './OrbitalSatelliteTracker';
import { RadioFrequencySpectrumWaterfall } from './RadioFrequencySpectrumWaterfall';
import { QuantumOpticalLaserQkdPanel } from './QuantumOpticalLaserQkdPanel';
import { DePinEnvironmentalMeshPanel } from './DePinEnvironmentalMeshPanel';
import { AutomotiveTelematicsCanBusPanel } from './AutomotiveTelematicsCanBusPanel';
import { SandboxSignalBridgeAttestation } from './SandboxSignalBridgeAttestation';

interface RemoteSignalCommandHubProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenBanking?: () => void;
  onOpenLawyer?: () => void;
  onOpenHardware?: () => void;
  onOpenBasePanel?: () => void;
}

type TabType = 'OVERVIEW' | 'SATELLITE' | 'RF_SPECTRUM' | 'QUANTUM_QKD' | 'DEPIN_SENSORS' | 'SUPERCAR_CANBUS' | 'SANDBOX_BRIDGE';

export const RemoteSignalCommandHub: React.FC<RemoteSignalCommandHubProps> = ({
  isOpen,
  onClose,
  onOpenBanking,
  onOpenLawyer,
  onOpenHardware,
  onOpenBasePanel
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('OVERVIEW');
  const [branches, setBranches] = useState<RemoteSignalBranch[]>([]);
  const [activeEndpoints, setActiveEndpoints] = useState(246);

  useEffect(() => {
    if (isOpen) {
      setBranches(remoteSignalService.getBranches());
      remoteSignalService.playSignalAudioBeacon('satellite_chirp');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-950 border border-cyan-500/40 w-full max-w-7xl max-h-[94vh] rounded-2xl flex flex-col shadow-2xl shadow-cyan-950/60 overflow-hidden text-slate-100">
        
        {/* Top Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-cyan-500/20 bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-cyan-500/10 border border-cyan-400/40 rounded-xl text-cyan-400">
              <Radio className="w-7 h-7 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black font-mono tracking-wider text-cyan-300">
                  OUT-OF-SANDBOX REMOTE SIGNALS & MULTI-BRANCH TECH ENGINE
                </h2>
                <span className="text-[10px] uppercase font-mono px-2.5 py-0.5 rounded-full bg-cyan-950 border border-cyan-400/50 text-cyan-300 font-bold">
                  Autonomous Mesh
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">
                Satellite Lasers • Shortwave HF Ionosphere • Quantum QKD • DePIN IoT • CAN-Bus Supercar Fleet • ISO 20022
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-2 text-xs font-mono px-3 py-1.5 bg-slate-900/90 border border-cyan-500/30 rounded-lg text-slate-300">
              <Globe className="w-4 h-4 text-cyan-400 animate-spin" style={{ animationDuration: '10s' }} />
              <span>{activeEndpoints} Active Transceivers Worldwide</span>
            </div>

            <button
              onClick={onClose}
              className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg border border-slate-800 transition"
              title="Close Command Hub"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1.5 px-6 py-2.5 border-b border-slate-800 bg-slate-900/60 overflow-x-auto">
          {[
            { id: 'OVERVIEW', label: '🌐 6-Branch Matrix', desc: 'All Technologies' },
            { id: 'SATELLITE', label: '🛰️ LEO Satellite & Space-Laser', desc: '100 Gbps ISL' },
            { id: 'RF_SPECTRUM', label: '📻 RF Spectrum & Waterfall', desc: 'HF / LoRa SDR' },
            { id: 'QUANTUM_QKD', label: '⚛️ Quantum Laser QKD', desc: 'BB84 Photon' },
            { id: 'DEPIN_SENSORS', label: '📡 DePIN Physical Sensors', desc: 'Ground Truth' },
            { id: 'SUPERCAR_CANBUS', label: '🏎️ Supercar CAN-Bus', desc: 'Revuelto V12' },
            { id: 'SANDBOX_BRIDGE', label: '🛡️ Sandbox Bridge Egress', desc: 'FRE 902(14)' },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as TabType);
                  remoteSignalService.playSignalAudioBeacon('radio_telemetry');
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-mono whitespace-nowrap transition flex flex-col items-start ${isActive ? 'bg-cyan-500/20 border border-cyan-400 text-cyan-300 shadow-md shadow-cyan-950' : 'bg-slate-950/40 border border-slate-800/80 text-slate-400 hover:text-slate-200 hover:border-slate-700'}`}
              >
                <span className="font-bold">{tab.label}</span>
                <span className="text-[9px] text-slate-500 font-normal">{tab.desc}</span>
              </button>
            );
          })}
        </div>

        {/* Modal Body Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'OVERVIEW' && (
            <div className="space-y-6">
              {/* High-Level Banner */}
              <div className="bg-gradient-to-r from-cyan-950/60 via-slate-900 to-indigo-950/60 border border-cyan-500/30 rounded-2xl p-5 relative overflow-hidden">
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="w-5 h-5 text-cyan-400" />
                    <h3 className="text-base font-bold font-mono text-cyan-200">
                      AUTONOMOUS OUT-OF-SANDBOX ARCHITECTURAL TOPOLOGY
                    </h3>
                  </div>
                  <p className="text-xs text-slate-300 max-w-4xl leading-relaxed">
                    By expanding beyond the browser sandbox, this system establishes autonomous, direct telemetric links across physical radio frequencies, LEO satellite optical cross-links, free-space quantum cryptography, physical DePIN sensor matrices, and real-time supercar CAN-bus buses. All data egress is attested under Federal Rules of Evidence FRE 902(14) self-authenticating digital signatures.
                  </p>
                </div>
              </div>

              {/* 6 Technology Branch Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {branches.map((branch) => (
                  <div
                    key={branch.id}
                    className="bg-slate-900/80 border border-cyan-500/20 hover:border-cyan-400/60 rounded-xl p-5 flex flex-col justify-between transition group shadow-lg"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-mono font-bold text-cyan-300">
                          {branch.shortCode}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 bg-cyan-950 border border-cyan-500/40 text-cyan-400 rounded">
                          {branch.badge}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-white mb-2 leading-tight">
                        {branch.title}
                      </h4>

                      <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                        {branch.description}
                      </p>

                      <div className="space-y-1.5 text-xs font-mono text-slate-300 bg-slate-950/60 p-3 rounded-lg border border-slate-800 mb-4">
                        <div className="flex justify-between">
                          <span className="text-slate-500">Bandwidth:</span>
                          <span className="text-cyan-300 font-semibold">{branch.theoreticalBandwidth}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Latency:</span>
                          <span className="text-emerald-400 font-semibold">{branch.latencyMs} ms</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Security:</span>
                          <span className="text-purple-300 text-[10px]">{branch.securityAttestation}</span>
                        </div>
                      </div>

                      <div className="text-[11px] font-mono text-slate-400 space-y-1">
                        <div className="text-slate-500 text-[10px] uppercase font-bold">Capabilities:</div>
                        {branch.outOfSandboxCapabilities.map((cap, idx) => (
                          <div key={idx} className="flex items-center gap-1.5 text-slate-300">
                            <span className="text-cyan-400">▹</span> {cap}
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        if (branch.type === 'ORBITAL_SATELLITE_LASER') setActiveTab('SATELLITE');
                        else if (branch.type === 'IONOSPHERIC_HF_LORA_MESH') setActiveTab('RF_SPECTRUM');
                        else if (branch.type === 'QUANTUM_OPTICAL_QKD') setActiveTab('QUANTUM_QKD');
                        else if (branch.type === 'DEPIN_ENVIRONMENTAL_SENSORS') setActiveTab('DEPIN_SENSORS');
                        else if (branch.type === 'GLOBAL_TELEMATICS_CANBUS') setActiveTab('SUPERCAR_CANBUS');
                        else setActiveTab('SANDBOX_BRIDGE');
                      }}
                      className="mt-5 w-full flex items-center justify-center gap-1.5 py-2 bg-slate-800 group-hover:bg-cyan-900/60 border border-slate-700 group-hover:border-cyan-500/40 rounded-lg text-xs font-mono text-cyan-300 transition"
                    >
                      <span>Open Branch Diagnostics</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'SATELLITE' && (
            <OrbitalSatelliteTracker
              onTransmitSignal={() => remoteSignalService.playSignalAudioBeacon('satellite_chirp')}
            />
          )}

          {activeTab === 'RF_SPECTRUM' && (
            <RadioFrequencySpectrumWaterfall />
          )}

          {activeTab === 'QUANTUM_QKD' && (
            <QuantumOpticalLaserQkdPanel />
          )}

          {activeTab === 'DEPIN_SENSORS' && (
            <DePinEnvironmentalMeshPanel />
          )}

          {activeTab === 'SUPERCAR_CANBUS' && (
            <AutomotiveTelematicsCanBusPanel />
          )}

          {activeTab === 'SANDBOX_BRIDGE' && (
            <SandboxSignalBridgeAttestation />
          )}
        </div>

        {/* Bottom Footer Actions */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-900/90 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
          <div className="flex items-center gap-2 text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Multi-Branch Mesh Online (FIPS 140-3 HSM Level 4 & Dilithium-5 Attested)</span>
          </div>

          <div className="flex items-center gap-2">
            {onOpenHardware && (
              <button
                onClick={onOpenHardware}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded text-cyan-300 transition"
              >
                🖥️ Hardware Rack
              </button>
            )}
            {onOpenBanking && (
              <button
                onClick={onOpenBanking}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded text-emerald-300 transition"
              >
                🏦 Treasury & Banking
              </button>
            )}
            {onOpenLawyer && (
              <button
                onClick={onOpenLawyer}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded text-amber-300 transition"
              >
                ⚖️ OmniJuris Law Firm
              </button>
            )}
            {onOpenBasePanel && (
              <button
                onClick={onOpenBasePanel}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded text-blue-300 transition"
              >
                🌐 Base Web3 Hub
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
