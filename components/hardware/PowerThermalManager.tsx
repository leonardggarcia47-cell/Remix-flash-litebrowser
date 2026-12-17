import React from 'react';
import { PowerThermalTelemetry } from '../../types/hardwareInfrastructure';

interface PowerThermalManagerProps {
  powerTelemetry: PowerThermalTelemetry;
}

export const PowerThermalManager: React.FC<PowerThermalManagerProps> = ({
  powerTelemetry
}) => {
  return (
    <div className="bg-[#0e101c] border border-[#232942] rounded-2xl p-6 text-white space-y-6 shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#1e2338]">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-500/20 text-amber-300 rounded-xl border border-amber-500/40">
            <span className="material-symbols-outlined text-[24px]">bolt</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              3-Phase Power Distribution (PDU) & Immersion Cooling Telemetry
            </h2>
            <p className="text-xs text-slate-400">
              480V 3-Phase power monitoring, battery backup runtime, dielectric liquid cooling loops
            </p>
          </div>
        </div>

        <div className="text-right font-mono text-xs text-amber-400 bg-amber-950/60 border border-amber-500/40 px-3 py-1.5 rounded-xl font-bold">
          Power Factor: {powerTelemetry.powerFactor} (Near-Unity)
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-[#131728] border border-[#232942] rounded-2xl p-4">
          <div className="text-[10px] text-slate-400 uppercase tracking-wider">Total Power Draw</div>
          <div className="text-2xl font-black text-amber-400 font-mono mt-1">
            {powerTelemetry.totalPowerKw} kW
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            of {powerTelemetry.maxPowerCapacityKw} kW Max Rack Capacity
          </div>
          <div className="w-full bg-[#080910] h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-amber-400 h-full rounded-full"
              style={{ width: `${(powerTelemetry.totalPowerKw / powerTelemetry.maxPowerCapacityKw) * 100}%` }}
            />
          </div>
        </div>

        <div className="bg-[#131728] border border-[#232942] rounded-2xl p-4">
          <div className="text-[10px] text-slate-400 uppercase tracking-wider">UPS Battery Reserve</div>
          <div className="text-2xl font-black text-emerald-400 font-mono mt-1">
            {powerTelemetry.upsBatteryHealthPercent}%
          </div>
          <div className="text-[10px] text-emerald-300 mt-1 font-mono font-bold">
            {powerTelemetry.upsRuntimeMinutes} min at Full Load
          </div>
          <div className="w-full bg-[#080910] h-1.5 rounded-full mt-2 overflow-hidden">
            <div className="bg-emerald-400 h-full rounded-full w-full" />
          </div>
        </div>

        <div className="bg-[#131728] border border-[#232942] rounded-2xl p-4">
          <div className="text-[10px] text-slate-400 uppercase tracking-wider">Dielectric Coolant Temp</div>
          <div className="text-2xl font-black text-cyan-300 font-mono mt-1">
            {powerTelemetry.coolantInletTempC}°C
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            Outlet: <strong className="text-slate-200">{powerTelemetry.coolantOutletTempC}°C</strong>
          </div>
          <div className="text-[10px] text-cyan-400 mt-0.5 font-mono">
            Flow: {powerTelemetry.coolantFlowRateLpm} L/min
          </div>
        </div>

        <div className="bg-[#131728] border border-[#232942] rounded-2xl p-4">
          <div className="text-[10px] text-slate-400 uppercase tracking-wider">Ambient Datacenter Env</div>
          <div className="text-2xl font-black text-purple-300 font-mono mt-1">
            {powerTelemetry.ambientRoomTempC}°C
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            Humidity: <strong className="text-slate-200">{powerTelemetry.humidityPercent}% RH</strong>
          </div>
          <div className="text-[10px] text-emerald-400 mt-0.5">ASHRAE TC 9.9 Class A1</div>
        </div>
      </div>

      {/* 3-Phase Voltage Balance Breakdown */}
      <div className="bg-[#111422] border border-[#1f2438] rounded-xl p-4 space-y-3">
        <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center justify-between">
          <span>3-Phase 277V / 480V Voltage & Amperage Balance</span>
          <span className="text-slate-400 font-mono text-[10px]">Total Current: {powerTelemetry.currentAmpsTotal}A</span>
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
          <div className="p-3 bg-[#080a14] rounded-xl border border-[#1d2238] space-y-1">
            <span className="text-slate-500 text-[10px] block font-sans font-bold">Phase A:</span>
            <div className="text-white font-bold text-base">{powerTelemetry.voltagePhaseA} V</div>
            <div className="text-[10px] text-emerald-400">Load: 13.5 A (Balanced)</div>
          </div>

          <div className="p-3 bg-[#080a14] rounded-xl border border-[#1d2238] space-y-1">
            <span className="text-slate-500 text-[10px] block font-sans font-bold">Phase B:</span>
            <div className="text-white font-bold text-base">{powerTelemetry.voltagePhaseB} V</div>
            <div className="text-[10px] text-emerald-400">Load: 13.4 A (Balanced)</div>
          </div>

          <div className="p-3 bg-[#080a14] rounded-xl border border-[#1d2238] space-y-1">
            <span className="text-slate-500 text-[10px] block font-sans font-bold">Phase C:</span>
            <div className="text-white font-bold text-base">{powerTelemetry.voltagePhaseC} V</div>
            <div className="text-[10px] text-emerald-400">Load: 13.6 A (Balanced)</div>
          </div>
        </div>
      </div>
    </div>
  );
};
