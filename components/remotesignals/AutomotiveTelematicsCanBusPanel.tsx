import React, { useState, useEffect } from 'react';
import { Car, Shield, Radio, Activity, Lock, Unlock, Zap, CheckCircle2 } from 'lucide-react';
import { remoteSignalService } from '../../services/remoteSignalService';
import { AutomotiveCanBusTelemetry } from '../../types/remoteSignals';

export const AutomotiveTelematicsCanBusPanel: React.FC = () => {
  const [vehicle, setVehicle] = useState<AutomotiveCanBusTelemetry>(remoteSignalService.getCanBusVehicle());
  const [isArming, setIsArming] = useState(false);
  const [beaconStatus, setBeaconStatus] = useState<string | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setVehicle({ ...remoteSignalService.getCanBusVehicle() });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleToggleImmobilizer = () => {
    setIsArming(true);
    remoteSignalService.playSignalAudioBeacon('satellite_chirp');
    setTimeout(() => {
      const nextStatus = vehicle.antiTheftImmobilizerStatus === 'ARMED_SECURE' ? 'VALET_DISPATCH' : 'ARMED_SECURE';
      setVehicle(prev => ({ ...prev, antiTheftImmobilizerStatus: nextStatus }));
      setIsArming(false);
      setBeaconStatus(`Vehicle CAN-bus immobilizer status updated to: ${nextStatus}.`);
      setTimeout(() => setBeaconStatus(null), 4000);
    }, 1000);
  };

  const handlePingGpsBeacon = () => {
    remoteSignalService.playSignalAudioBeacon('satellite_chirp');
    setBeaconStatus(`Direct Starlink Satellite GPS ping acknowledged by VIN ${vehicle.vehicleVin}. Speed: 0 mph, Coordinates: 34.0736° N, 118.4004° W.`);
    setTimeout(() => setBeaconStatus(null), 5000);
  };

  return (
    <div className="bg-slate-900/90 border border-amber-500/30 rounded-xl p-5 text-slate-100 backdrop-blur-md shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-500/20 pb-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-500/10 border border-amber-400/30 rounded-lg text-amber-400">
            <Car className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-amber-300 flex items-center gap-2 font-mono">
              GLOBAL SUPERCAR TELEMATICS & CAN-BUS SATELLITE BEACON
              <span className="text-xs px-2 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-500/40">
                OBD-III CAN-FD
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Live ECU Diagnostics, Electronic Title NFT & Base L2 Geofenced Treasury Logistics
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePingGpsBeacon}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs text-amber-300 transition"
          >
            <Radio className="w-4 h-4" />
            <span>Ping Satellite GPS</span>
          </button>
          <button
            onClick={handleToggleImmobilizer}
            disabled={isArming}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold shadow-lg transition ${vehicle.antiTheftImmobilizerStatus === 'ARMED_SECURE' ? 'bg-amber-600 hover:bg-amber-500 text-white' : 'bg-emerald-600 hover:bg-emerald-500 text-white'}`}
          >
            {vehicle.antiTheftImmobilizerStatus === 'ARMED_SECURE' ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
            <span>{isArming ? 'Broadcasting...' : vehicle.antiTheftImmobilizerStatus === 'ARMED_SECURE' ? 'Armed Secure' : 'Valet Mode'}</span>
          </button>
        </div>
      </div>

      {beaconStatus && (
        <div className="mb-4 p-3 bg-amber-950/80 border border-amber-400/50 rounded-lg text-amber-200 text-xs flex items-center justify-between animate-fadeIn">
          <span className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400 animate-bounce" />
            {beaconStatus}
          </span>
          <span className="text-[10px] uppercase font-mono px-2 py-0.5 bg-amber-900 rounded">
            CAN-BUS CONFIRMED
          </span>
        </div>
      )}

      {/* Grid of Vehicle Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Vehicle Specs & Electronic Title NFT (6 cols) */}
        <div className="lg:col-span-6 bg-slate-950/80 border border-amber-500/20 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
              <div>
                <div className="text-sm font-bold font-mono text-white">{vehicle.model}</div>
                <div className="text-[11px] font-mono text-amber-400">VIN: {vehicle.vehicleVin}</div>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 bg-amber-950 border border-amber-500/40 text-amber-300 rounded">
                {vehicle.obdProtocol}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs font-mono mb-4">
              <div className="p-2.5 bg-slate-900/80 rounded border border-slate-800">
                <div className="text-slate-400 text-[10px]">HYBRID BATTERY SOC</div>
                <div className="text-emerald-400 font-bold text-lg mt-0.5">{vehicle.batterySocPercent}%</div>
              </div>
              <div className="p-2.5 bg-slate-900/80 rounded border border-slate-800">
                <div className="text-slate-400 text-[10px]">ENGINE TORQUE / RPM</div>
                <div className="text-amber-300 font-bold text-sm mt-1">{vehicle.engineTorqueNm} Nm @ {vehicle.engineRpm} RPM</div>
              </div>
            </div>

            <div className="space-y-1.5 text-[11px] font-mono text-slate-400 border-t border-slate-800/80 pt-3">
              <div className="flex justify-between">
                <span>Electronic Title NFT:</span>
                <span className="text-cyan-300 font-semibold">{vehicle.electronicTitleNftId}</span>
              </div>
              <div className="flex justify-between">
                <span>FRE 902(14) Blackbox Record:</span>
                <span className="text-emerald-400">{vehicle.fre902AuditRecordId}</span>
              </div>
              <div className="flex justify-between">
                <span>GPS Telematics Position:</span>
                <span className="text-slate-200 font-semibold">34.0736° N, 118.4004° W (Beverly Hills)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: TPMS Tire Telemetry & Live Telematics Enclave (6 cols) */}
        <div className="lg:col-span-6 bg-slate-950/80 border border-amber-500/20 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>CAN-Bus TPMS Pressure & Thermal Matrix</span>
              <span className="text-emerald-400 font-semibold text-[10px]">OPTIMAL NITROGEN FILL</span>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              {[
                { pos: 'FRONT LEFT', psi: vehicle.tirePressuresPsi[0], temp: vehicle.tireTemperaturesC[0] },
                { pos: 'FRONT RIGHT', psi: vehicle.tirePressuresPsi[1], temp: vehicle.tireTemperaturesC[1] },
                { pos: 'REAR LEFT', psi: vehicle.tirePressuresPsi[2], temp: vehicle.tireTemperaturesC[2] },
                { pos: 'REAR RIGHT', psi: vehicle.tirePressuresPsi[3], temp: vehicle.tireTemperaturesC[3] }
              ].map((tire, idx) => (
                <div key={idx} className="p-2.5 bg-slate-900/90 rounded border border-slate-800 text-xs font-mono">
                  <div className="text-slate-500 text-[9px]">{tire.pos}</div>
                  <div className="text-amber-300 font-bold text-sm mt-0.5">{tire.psi} PSI</div>
                  <div className="text-slate-400 text-[10px]">{tire.temp}°C Thermal</div>
                </div>
              ))}
            </div>

            <div className="p-3 bg-amber-950/40 border border-amber-500/30 rounded-lg text-xs font-mono text-amber-200">
              <div className="flex items-center gap-1.5 font-bold mb-1">
                <Shield className="w-4 h-4 text-amber-400" />
                <span>Anti-Theft Remote Killswitch Beacon Ready</span>
              </div>
              <p className="text-[11px] text-slate-300">
                Direct satellite LEO beacon can immobilize motor controllers within 300ms if geofence perimeter is breached.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
