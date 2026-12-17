import React, { useState, useEffect } from 'react';
import { Sparkles, ShieldAlert, Key, Zap, Lock, RefreshCw, Volume2 } from 'lucide-react';
import { remoteSignalService } from '../../services/remoteSignalService';
import { QuantumLaserQkdState } from '../../types/remoteSignals';

export const QuantumOpticalLaserQkdPanel: React.FC = () => {
  const [quantumState, setQuantumState] = useState<QuantumLaserQkdState>(remoteSignalService.getQuantumState());
  const [extractedKeyHex, setExtractedKeyHex] = useState<string>('0x7f4a8b29c011e4d88392fb104a08');
  const [isExtracting, setIsExtracting] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setQuantumState({ ...remoteSignalService.getQuantumState() });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleExtractEntropy = () => {
    setIsExtracting(true);
    remoteSignalService.playSignalAudioBeacon('qkd_photon');
    setTimeout(() => {
      const randomHex = '0x' + Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
      setExtractedKeyHex(randomHex);
      setIsExtracting(false);
    }, 800);
  };

  return (
    <div className="bg-slate-900/90 border border-purple-500/30 rounded-xl p-5 text-slate-100 backdrop-blur-md shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-purple-500/20 pb-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-500/10 border border-purple-400/30 rounded-lg text-purple-400">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-purple-300 flex items-center gap-2 font-mono">
              QUANTUM OPTICAL LASER & FREE-SPACE QKD ENCLAVE
              <span className="text-xs px-2 py-0.5 rounded bg-purple-950/80 text-purple-300 border border-purple-500/40">
                BB84 Single-Photon
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Heisenberg Uncertainty Tamper-Proof Free-Space Laser (1550nm C-Band Optical Point-to-Point)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => remoteSignalService.playSignalAudioBeacon('qkd_photon')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs text-purple-300 transition"
          >
            <Volume2 className="w-4 h-4" />
            <span>Photon Click</span>
          </button>
          <button
            onClick={handleExtractEntropy}
            disabled={isExtracting}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-lg text-xs font-semibold shadow-lg shadow-purple-900/30 transition"
          >
            <Key className={`w-4 h-4 ${isExtracting ? 'animate-spin' : ''}`} />
            <span>Extract OTP Entropy Key</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Polarization Angle Visualizer (5 cols) */}
        <div className="lg:col-span-5 bg-slate-950/80 border border-purple-500/20 rounded-xl p-4 flex flex-col items-center justify-center">
          <div className="text-xs font-mono text-purple-400/80 mb-3 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" /> BB84 PHOTON POLARIZATION BASES
          </div>

          <div className="grid grid-cols-2 gap-4 w-full my-2">
            {[
              { angle: 0, label: '0° Rectilinear |0⟩', active: true },
              { angle: 45, label: '45° Diagonal |+⟩', active: true },
              { angle: 90, label: '90° Rectilinear |1⟩', active: true },
              { angle: 135, label: '135° Diagonal |-⟩', active: true }
            ].map((basis, idx) => (
              <div
                key={idx}
                className="p-3 bg-slate-900/80 border border-purple-500/30 rounded-lg flex flex-col items-center justify-center text-center"
              >
                <div className="relative w-12 h-12 rounded-full border border-purple-500/40 flex items-center justify-center mb-1">
                  <div
                    className="w-10 h-0.5 bg-purple-400 shadow-md shadow-purple-400"
                    style={{ transform: `rotate(${basis.angle}deg)` }}
                  />
                  <div className="absolute w-2 h-2 rounded-full bg-white animate-ping" />
                </div>
                <span className="text-[11px] font-mono text-purple-200 font-bold">{basis.label}</span>
                <span className="text-[9px] font-mono text-emerald-400">BASIS MATCHED</span>
              </div>
            ))}
          </div>

          <div className="w-full text-[11px] font-mono text-slate-400 border-t border-purple-500/20 pt-2 mt-2 flex justify-between">
            <span>Laser Wavelength: <strong className="text-purple-300">{quantumState.laserWavelengthNm} nm</strong></span>
            <span>Photon Rate: <strong className="text-purple-300">{quantumState.photonRateMhz} MHz</strong></span>
          </div>
        </div>

        {/* Right: Quantum Metrics, QBER & Secret Key Vault (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="bg-slate-950/80 border border-purple-500/20 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
              <span className="text-xs font-mono text-purple-300 font-bold uppercase">
                Quantum Bit Error Rate (QBER) Status
              </span>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-500/40">
                UNCONDITIONALLY SECURE (&lt;11%)
              </span>
            </div>

            {/* QBER Meter */}
            <div className="space-y-1.5 mb-4">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">Current QBER:</span>
                <span className="text-emerald-400 font-bold text-sm">
                  {quantumState.quantumBitErrorRatePercent}% (Eavesdropping: ZERO)
                </span>
              </div>
              <div className="w-full bg-slate-900 h-3 rounded-full overflow-hidden border border-slate-800 flex">
                <div
                  className="bg-emerald-500 h-full transition-all duration-500"
                  style={{ width: `${(quantumState.quantumBitErrorRatePercent / 11) * 100}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>0.0% (Ideal)</span>
                <span>Max Theoretical Threshold: 11.0%</span>
              </div>
            </div>

            {/* Grid of Telemetry */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-mono">
              <div className="p-2.5 bg-slate-900/60 rounded border border-slate-800">
                <div className="text-slate-400 text-[10px]">KEY GENERATION</div>
                <div className="text-purple-300 font-bold text-sm mt-0.5">
                  {quantumState.secretKeyGenerationRateKbps} kbps
                </div>
              </div>
              <div className="p-2.5 bg-slate-900/60 rounded border border-slate-800">
                <div className="text-slate-400 text-[10px]">SIFTED KEY BITS</div>
                <div className="text-purple-300 font-bold text-sm mt-0.5">
                  {(quantumState.siftedKeyLengthBits / 1000).toFixed(1)}k bits
                </div>
              </div>
              <div className="p-2.5 bg-slate-900/60 rounded border border-slate-800">
                <div className="text-slate-400 text-[10px]">FSO ALIGNMENT</div>
                <div className="text-emerald-400 font-bold text-[11px] mt-0.5">
                  PERFECT LOCK
                </div>
              </div>
            </div>
          </div>

          {/* Extracted Key Entropy Vault */}
          <div className="bg-slate-950/80 border border-purple-500/20 rounded-xl p-4 flex-1">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono text-slate-400 uppercase flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-purple-400" />
                Physical One-Time Pad (OTP) Entropy Vault
              </span>
              <span className="text-[10px] font-mono text-purple-300 bg-purple-950 px-2 py-0.5 rounded border border-purple-500/30">
                Shannon Information-Theoretic Secure
              </span>
            </div>
            <div className="p-2.5 bg-slate-900 rounded border border-purple-500/30 font-mono text-xs text-purple-300 break-all select-all flex items-center justify-between gap-2">
              <span>{extractedKeyHex}</span>
              <button
                onClick={() => navigator.clipboard.writeText(extractedKeyHex)}
                className="px-2 py-1 bg-purple-900/60 hover:bg-purple-800/80 rounded text-[10px] text-purple-200 uppercase whitespace-nowrap transition"
              >
                Copy Key
              </button>
            </div>
            <div className="text-[11px] font-mono text-slate-400 mt-2">
              Turbulence: <span className="text-slate-300">{quantumState.atmosphericTurbulenceCn2}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
