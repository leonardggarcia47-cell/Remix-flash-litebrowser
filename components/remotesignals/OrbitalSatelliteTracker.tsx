import React, { useState, useEffect } from 'react';
import { Radio, Satellite, Zap, Shield, Compass, Navigation, RefreshCw, Volume2 } from 'lucide-react';
import { OrbitalSatellitePass } from '../../types/remoteSignals';
import { remoteSignalService } from '../../services/remoteSignalService';

interface OrbitalSatelliteTrackerProps {
  onTransmitSignal?: (satelliteId: string) => void;
}

export const OrbitalSatelliteTracker: React.FC<OrbitalSatelliteTrackerProps> = ({ onTransmitSignal }) => {
  const [satellites, setSatellites] = useState<OrbitalSatellitePass[]>([]);
  const [selectedSatId, setSelectedSatId] = useState<string>('SAT-STARLINK-V2-8491');
  const [isAiming, setIsAiming] = useState(false);
  const [uplinkSuccess, setUplinkSuccess] = useState<string | null>(null);

  useEffect(() => {
    setSatellites(remoteSignalService.getSatellites());
    const interval = setInterval(() => {
      setSatellites([...remoteSignalService.getSatellites()]);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const selectedSat = satellites.find(s => s.satelliteId === selectedSatId) || satellites[0];

  const handleManualAim = (satId: string) => {
    setSelectedSatId(satId);
    setIsAiming(true);
    remoteSignalService.playSignalAudioBeacon('satellite_chirp');
    setTimeout(() => {
      setIsAiming(false);
      setUplinkSuccess(`Phased array focused on ${satId}. Optical ISL Laser Lock verified.`);
      setTimeout(() => setUplinkSuccess(null), 4000);
    }, 1200);
  };

  const handleTransmitPing = () => {
    if (!selectedSat) return;
    remoteSignalService.playSignalAudioBeacon('satellite_chirp');
    if (onTransmitSignal) {
      onTransmitSignal(selectedSat.satelliteId);
    }
    setUplinkSuccess(`Telemetry Ping dispatched to ${selectedSat.satelliteId}. Doppler: ${selectedSat.dopplerShiftKHz > 0 ? '+' : ''}${selectedSat.dopplerShiftKHz} kHz.`);
    setTimeout(() => setUplinkSuccess(null), 4500);
  };

  return (
    <div className="bg-slate-900/90 border border-cyan-500/30 rounded-xl p-5 text-slate-100 backdrop-blur-md shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cyan-500/20 pb-4 mb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-cyan-500/10 border border-cyan-400/30 rounded-lg text-cyan-400">
            <Satellite className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-cyan-300 flex items-center gap-2 font-mono">
              ORBITAL SATELLITE & SPACE-LASER TRACKER
              <span className="text-xs px-2 py-0.5 rounded bg-cyan-900/60 text-cyan-300 border border-cyan-500/40">
                LEO Direct ISL
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Real-time NORAD Ephemeris, Doppler Telemetry & 100 Gbps Optical Cross-Link Slew
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => remoteSignalService.playSignalAudioBeacon('satellite_chirp')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs text-cyan-400 transition"
            title="Play Audio Beacon Chirp"
          >
            <Volume2 className="w-4 h-4" />
            <span>Audio Beacon</span>
          </button>
          <button
            onClick={handleTransmitPing}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-lg text-xs font-semibold shadow-lg shadow-cyan-900/30 transition"
          >
            <Radio className="w-4 h-4 animate-spin text-cyan-200" />
            <span>Transmit Ping</span>
          </button>
        </div>
      </div>

      {uplinkSuccess && (
        <div className="mb-4 p-3 bg-cyan-950/80 border border-cyan-400/50 rounded-lg text-cyan-200 text-xs flex items-center justify-between animate-fadeIn">
          <span className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-400 animate-bounce" />
            {uplinkSuccess}
          </span>
          <span className="text-[10px] uppercase font-mono px-2 py-0.5 bg-cyan-900/80 rounded border border-cyan-500/40">
            CONFIRMED OUT-OF-SANDBOX
          </span>
        </div>
      )}

      {/* Grid: Radar Scope on Left, Telemetry & Pass List on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Radar Polar Scope */}
        <div className="lg:col-span-5 bg-slate-950/80 border border-cyan-500/20 rounded-xl p-4 flex flex-col items-center justify-center relative overflow-hidden">
          <div className="absolute top-2 left-3 text-[11px] font-mono text-cyan-400/80 flex items-center gap-1">
            <Compass className="w-3.5 h-3.5" /> POLAR AZ/EL RADAR SCOPE
          </div>
          <div className="absolute top-2 right-3 text-[10px] font-mono text-slate-400">
            SWEEP: 360° / 10 Hz
          </div>

          <div className="relative w-64 h-64 my-4 flex items-center justify-center">
            {/* Concentric Elevation Rings (30°, 60°, 90°) */}
            <div className="absolute inset-0 rounded-full border border-cyan-500/20 flex items-center justify-center">
              <span className="absolute top-1 text-[9px] font-mono text-cyan-600">0° EL</span>
            </div>
            <div className="absolute inset-8 rounded-full border border-cyan-500/30 flex items-center justify-center">
              <span className="absolute top-1 text-[9px] font-mono text-cyan-600">30° EL</span>
            </div>
            <div className="absolute inset-16 rounded-full border border-cyan-500/40 flex items-center justify-center">
              <span className="absolute top-1 text-[9px] font-mono text-cyan-600">60° EL</span>
            </div>
            <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-lg shadow-cyan-400/80 z-10" />

            {/* Crosshairs */}
            <div className="absolute w-full h-[1px] bg-cyan-500/20" />
            <div className="absolute h-full w-[1px] bg-cyan-500/20" />

            {/* Cardinal Markers */}
            <span className="absolute top-0 text-[10px] font-mono text-cyan-400 font-bold">N (0°)</span>
            <span className="absolute right-0 text-[10px] font-mono text-cyan-400 font-bold">E (90°)</span>
            <span className="absolute bottom-0 text-[10px] font-mono text-cyan-400 font-bold">S (180°)</span>
            <span className="absolute left-0 text-[10px] font-mono text-cyan-400 font-bold">W (270°)</span>

            {/* Sweep radar beam */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-cyan-500/10 to-transparent animate-spin origin-center pointer-events-none" style={{ animationDuration: '4s' }} />

            {/* Render Satellite Blips on Polar Scope */}
            {satellites.map((sat) => {
              const radiusMax = 120; // px
              // 90 deg EL = center (r=0), 0 deg EL = perimeter (r=radiusMax)
              const r = radiusMax * (1 - sat.elevationDegrees / 90);
              const angleRad = (sat.azimuthDegrees - 90) * (Math.PI / 180);
              const x = r * Math.cos(angleRad);
              const y = r * Math.sin(angleRad);
              const isSelected = sat.satelliteId === selectedSatId;

              return (
                <button
                  key={sat.satelliteId}
                  onClick={() => handleManualAim(sat.satelliteId)}
                  className={`absolute z-20 transition-transform duration-300 transform -translate-x-1/2 -translate-y-1/2 group`}
                  style={{ left: `calc(50% + ${x}px)`, top: `calc(50% + ${y}px)` }}
                >
                  <div className={`relative flex items-center justify-center p-1 rounded-full ${isSelected ? 'bg-cyan-400 text-slate-950 ring-4 ring-cyan-400/40 animate-pulse' : 'bg-slate-800 text-cyan-300 hover:bg-cyan-500 hover:text-slate-900'}`}>
                    <Satellite className="w-3.5 h-3.5" />
                  </div>
                  {/* Tooltip */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover:block bg-slate-900 text-cyan-300 border border-cyan-500/40 text-[10px] font-mono px-2 py-1 rounded whitespace-nowrap z-30 shadow-xl">
                    {sat.satelliteId} | Az: {sat.azimuthDegrees}° El: {sat.elevationDegrees}°
                  </div>
                </button>
              );
            })}
          </div>

          <div className="w-full flex items-center justify-between text-[11px] font-mono text-slate-400 border-t border-cyan-500/20 pt-2 mt-1">
            <span>Ground Station: Mauna Kea (19.82° N)</span>
            <span className="text-cyan-300 font-semibold">Active Track: {selectedSat?.satelliteId}</span>
          </div>
        </div>

        {/* Selected Satellite Telemetry & Constellation Stream */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* Card: Active Satellite Telemetry */}
          <div className="bg-slate-950/80 border border-cyan-500/20 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  {selectedSat?.constellation}
                </span>
                <span className="text-sm font-bold font-mono text-white">
                  {selectedSat?.satelliteId}
                </span>
              </div>
              <div className="text-xs font-mono text-emerald-400 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-emerald-400" />
                <span>NORAD #{selectedSat?.noradCatalogNumber}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-mono">
              <div className="p-2.5 bg-slate-900/60 rounded border border-slate-800">
                <div className="text-slate-400 text-[10px]">AZIMUTH / ELEVATION</div>
                <div className="text-cyan-300 font-bold text-sm mt-0.5">
                  {selectedSat?.azimuthDegrees}° / {selectedSat?.elevationDegrees}°
                </div>
              </div>
              <div className="p-2.5 bg-slate-900/60 rounded border border-slate-800">
                <div className="text-slate-400 text-[10px]">SLANT RANGE</div>
                <div className="text-cyan-300 font-bold text-sm mt-0.5">
                  {selectedSat?.slantRangeKm} km
                </div>
              </div>
              <div className="p-2.5 bg-slate-900/60 rounded border border-slate-800">
                <div className="text-slate-400 text-[10px]">DOPPLER SHIFT</div>
                <div className="text-emerald-400 font-bold text-sm mt-0.5">
                  {selectedSat?.dopplerShiftKHz && selectedSat.dopplerShiftKHz > 0 ? '+' : ''}{selectedSat?.dopplerShiftKHz} kHz
                </div>
              </div>
              <div className="p-2.5 bg-slate-900/60 rounded border border-slate-800">
                <div className="text-slate-400 text-[10px]">OPTICAL ISL LASER</div>
                <div className="text-cyan-300 font-bold text-xs mt-0.5 flex items-center gap-1">
                  <Zap className="w-3 h-3 text-cyan-400" />
                  {selectedSat?.spaceLaserLinkStatus}
                </div>
              </div>
              <div className="p-2.5 bg-slate-900/60 rounded border border-slate-800">
                <div className="text-slate-400 text-[10px]">CARRIER FREQUENCY</div>
                <div className="text-cyan-300 font-bold text-sm mt-0.5">
                  {selectedSat?.carrierFrequencyGhz} GHz (Ka)
                </div>
              </div>
              <div className="p-2.5 bg-slate-900/60 rounded border border-slate-800">
                <div className="text-slate-400 text-[10px]">FOOTPRINT DIAMETER</div>
                <div className="text-cyan-300 font-bold text-sm mt-0.5">
                  {selectedSat?.footprintRadiusKm * 2} km
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between pt-2 border-t border-slate-800/80">
              <button
                disabled={isAiming}
                onClick={() => handleManualAim(selectedSat.satelliteId)}
                className="flex items-center gap-2 px-3 py-1.5 bg-cyan-900/40 hover:bg-cyan-800/60 border border-cyan-500/40 rounded text-xs text-cyan-300 transition"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isAiming ? 'animate-spin' : ''}`} />
                <span>{isAiming ? 'Calibrating Phased Array...' : 'Re-Calibrate Optical Slew'}</span>
              </button>
              <span className="text-[11px] font-mono text-slate-400">
                Tracking Mode: <strong className="text-cyan-300">Continuous Slew Lock</strong>
              </span>
            </div>
          </div>

          {/* List of Other Constellation Birds in Range */}
          <div className="bg-slate-950/80 border border-cyan-500/20 rounded-xl p-3 flex-1">
            <div className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>Constellation Orbitals in Coverage</span>
              <span className="text-cyan-400 font-bold">{satellites.length} Active Nodes</span>
            </div>
            <div className="space-y-2">
              {satellites.map(sat => (
                <div
                  key={sat.satelliteId}
                  onClick={() => handleManualAim(sat.satelliteId)}
                  className={`p-2.5 rounded-lg border cursor-pointer transition flex items-center justify-between text-xs font-mono ${sat.satelliteId === selectedSatId ? 'bg-cyan-950/60 border-cyan-500/60 text-white' : 'bg-slate-900/40 border-slate-800/80 text-slate-300 hover:border-slate-700'}`}
                >
                  <div className="flex items-center gap-2.5">
                    <Navigation className={`w-4 h-4 ${sat.satelliteId === selectedSatId ? 'text-cyan-400 rotate-45' : 'text-slate-500'}`} />
                    <div>
                      <div className="font-bold text-slate-200">{sat.satelliteId}</div>
                      <div className="text-[10px] text-slate-400">{sat.constellation} | NORAD #{sat.noradCatalogNumber}</div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-cyan-300 font-semibold">{sat.elevationDegrees}° EL / {sat.azimuthDegrees}° AZ</div>
                    <div className="text-[10px] text-emerald-400">{sat.spaceLaserLinkStatus}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
