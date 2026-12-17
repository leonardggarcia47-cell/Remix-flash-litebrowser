import React, { useState, useEffect } from 'react';
import {
  Zap,
  Activity,
  Cpu,
  Radio,
  Gauge,
  Sparkles,
  ShieldCheck,
  Send,
  Sliders,
  Compass,
  ArrowUpRight,
  Flame,
  BatteryCharging
} from 'lucide-react';
import { PurpleMonsterFramework, PurpleMonsterLiveTelemetry } from '../../types/anikaLamborghini';
import { anikaLamborghiniService } from '../../services/anikaLamborghiniService';

interface PurpleMonsterTelemetryCockpitProps {
  framework: PurpleMonsterFramework;
}

export const PurpleMonsterTelemetryCockpit: React.FC<PurpleMonsterTelemetryCockpitProps> = ({
  framework
}) => {
  const [telemetry, setTelemetry] = useState<PurpleMonsterLiveTelemetry | null>(null);
  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState<string | null>(
    '[Gemini 3.1 DeepMind Co-Pilot] Telemetry nominal. 1,200V Dual SiC Inverters synced. All 4 axial-flux motors operating with zero thermal throttle. Starlink LEO telemetry stream locked.'
  );
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [selectedAeroMode, setSelectedAeroMode] = useState<'CORSA' | 'STRADA' | 'PURPLE_MONSTER_APEX'>('PURPLE_MONSTER_APEX');

  useEffect(() => {
    const unsub = anikaLamborghiniService.subscribeTelemetry(t => setTelemetry(t));
    return () => unsub();
  }, []);

  const handleAskAi = async (promptText?: string) => {
    const query = promptText || aiQuery;
    if (!query.trim()) return;
    setIsAiLoading(true);
    try {
      const resp = await anikaLamborghiniService.queryAiCoPilot(query, 'Lanzador Ultra-GT Purple Monster');
      setAiResponse(resp);
      if (!promptText) setAiQuery('');
    } catch (e: any) {
      setAiResponse(`[AI Error] ${e?.message || 'Co-Pilot query timed out'}`);
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-slate-100">
      
      {/* Cockpit Top Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-purple-950/90 via-slate-900 to-black border border-purple-500/50 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#5B188F]/30 border border-purple-400/60 flex items-center justify-center text-2xl shadow-inner">
            ⚡
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black text-white tracking-wide font-mono">
                THE PURPLE MONSTER FRAMEWORK
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-900/80 text-purple-300 border border-purple-500/50 font-mono">
                1,200V SiC e-AWD
              </span>
            </div>
            <p className="text-xs text-purple-200/80">
              2,040 Horsepower • 10,000 Hz Neural Torque Vectoring • Gemini 3.1 DeepMind Co-Pilot • Solid-State Battery
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-950/80 border border-purple-500/40 text-xs font-mono text-purple-300">
            <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span>LEO SATELLITE: {telemetry?.satelliteSignalQuality || 'LOCK 100%'}</span>
          </div>
          <div className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-xs font-mono text-emerald-300">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>FIDO2 ENCLAVE: SECURE</span>
          </div>
        </div>
      </div>

      {/* Live Gauges & Telemetry Visualizer */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Speed & Lateral G */}
        <div className="bg-slate-900/90 border border-purple-500/30 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="flex items-center gap-1.5 text-purple-300 font-bold font-mono">
              <Gauge className="w-4 h-4" /> VELOCITY & FORCES
            </span>
            <span className="font-mono text-emerald-400">CAN-FD #01</span>
          </div>
          <div className="my-2">
            <div className="text-4xl font-black text-white font-mono tracking-tight flex items-baseline gap-2">
              {telemetry?.speedMph || 172}
              <span className="text-sm font-normal text-purple-300">MPH</span>
            </div>
            <div className="text-xs text-slate-300 mt-1 flex items-center justify-between">
              <span>Lateral G: <strong className="text-amber-400">{telemetry?.lateralGForce || 1.45} G</strong></span>
              <span>0-60: <strong className="text-emerald-400">1.95s</strong></span>
            </div>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden mt-2">
            <div
              className="bg-gradient-to-r from-purple-500 to-amber-400 h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, ((telemetry?.speedMph || 172) / 248) * 100)}%` }}
            />
          </div>
        </div>

        {/* Power Output & Regeneration */}
        <div className="bg-slate-900/90 border border-purple-500/30 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="flex items-center gap-1.5 text-amber-300 font-bold font-mono">
              <Zap className="w-4 h-4" /> POWER DYNAMICS
            </span>
            <span className="font-mono text-amber-400">1,200V SiC</span>
          </div>
          <div className="my-2">
            <div className="text-4xl font-black text-white font-mono tracking-tight flex items-baseline gap-2">
              {telemetry?.totalPowerOutputKw || 1140}
              <span className="text-sm font-normal text-amber-300">kW</span>
            </div>
            <div className="text-xs text-slate-300 mt-1 flex items-center justify-between">
              <span>Combined: <strong className="text-amber-300">2,040 HP</strong></span>
              <span>Regen: <strong className="text-emerald-400">+{telemetry?.regenerativePowerKw || 142} kW</strong></span>
            </div>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden mt-2">
            <div
              className="bg-gradient-to-r from-amber-500 to-red-500 h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, ((telemetry?.totalPowerOutputKw || 1140) / 1521) * 100)}%` }}
            />
          </div>
        </div>

        {/* Solid-State Battery State */}
        <div className="bg-slate-900/90 border border-purple-500/30 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="flex items-center gap-1.5 text-emerald-300 font-bold font-mono">
              <BatteryCharging className="w-4 h-4" /> QUANTUM BATTERY
            </span>
            <span className="font-mono text-emerald-400">120 kWh</span>
          </div>
          <div className="my-2">
            <div className="text-4xl font-black text-white font-mono tracking-tight flex items-baseline gap-2">
              {telemetry?.batteryChargePercent || 91.4}%
              <span className="text-sm font-normal text-emerald-300">SOC</span>
            </div>
            <div className="text-xs text-slate-300 mt-1 flex items-center justify-between">
              <span>Cell Temp: <strong className="text-cyan-300">{telemetry?.batteryTempCelsius || 31.8}°C</strong></span>
              <span>Range: <strong className="text-white">442 Mi</strong></span>
            </div>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden mt-2">
            <div
              className="bg-gradient-to-r from-emerald-500 to-cyan-400 h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${telemetry?.batteryChargePercent || 91.4}%` }}
            />
          </div>
        </div>

        {/* AI Neural Vectoring Inverter */}
        <div className="bg-slate-900/90 border border-purple-500/30 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="flex items-center gap-1.5 text-cyan-300 font-bold font-mono">
              <Cpu className="w-4 h-4" /> NEURAL VECTORING
            </span>
            <span className="font-mono text-cyan-400">10 kHz</span>
          </div>
          <div className="my-2">
            <div className="text-2xl font-black text-cyan-300 font-mono tracking-tight truncate">
              {telemetry?.aiYawAdjustmentCount?.toLocaleString() || '149,200'}
            </div>
            <div className="text-xs text-slate-300 mt-1 flex items-center justify-between">
              <span>Inverter Temp: <strong className="text-amber-300">{telemetry?.inverterTempCelsius || 44.2}°C</strong></span>
              <span>Slip Control: <strong className="text-emerald-400">0.02 ms</strong></span>
            </div>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden mt-2">
            <div className="bg-gradient-to-r from-cyan-500 to-purple-500 h-1.5 rounded-full animate-pulse w-full" />
          </div>
        </div>

      </div>

      {/* Quad-Motor Telemetry Matrix & Aero Controller */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* Quad-Motor Real-Time RPM Grid */}
        <div className="lg:col-span-2 bg-slate-900/90 border border-purple-500/30 rounded-xl p-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-purple-400" />
              <h4 className="font-bold text-sm text-white font-mono">
                QUAD AXIAL-FLUX MOTOR VECTORING TELEMETRY (CAN-FD BUS)
              </h4>
            </div>
            <span className="text-xs font-mono text-purple-300 bg-purple-950/80 px-2 py-0.5 rounded border border-purple-500/40">
              INDEPENDENT WHEEL DRIVE
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            
            {/* Front Left Motor */}
            <div className="p-3.5 bg-slate-950/70 border border-slate-800 rounded-xl">
              <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
                <span className="font-bold text-purple-300">M1: FRONT-LEFT</span>
                <span className="font-mono text-emerald-400">ACTIVE</span>
              </div>
              <div className="text-xl font-bold font-mono text-white">
                {telemetry?.motorRpmFrontLeft || 12450} <span className="text-xs font-normal text-slate-400">RPM</span>
              </div>
              <div className="flex justify-between text-[11px] text-slate-400 mt-2 pt-2 border-t border-slate-800">
                <span>Torque: <strong className="text-amber-300">480 Nm</strong></span>
                <span>Power: <strong className="text-cyan-300">260 kW</strong></span>
              </div>
            </div>

            {/* Front Right Motor */}
            <div className="p-3.5 bg-slate-950/70 border border-slate-800 rounded-xl">
              <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
                <span className="font-bold text-purple-300">M2: FRONT-RIGHT</span>
                <span className="font-mono text-emerald-400">ACTIVE</span>
              </div>
              <div className="text-xl font-bold font-mono text-white">
                {telemetry?.motorRpmFrontRight || 12440} <span className="text-xs font-normal text-slate-400">RPM</span>
              </div>
              <div className="flex justify-between text-[11px] text-slate-400 mt-2 pt-2 border-t border-slate-800">
                <span>Torque: <strong className="text-amber-300">480 Nm</strong></span>
                <span>Power: <strong className="text-cyan-300">260 kW</strong></span>
              </div>
            </div>

            {/* Rear Left Motor */}
            <div className="p-3.5 bg-slate-950/70 border border-slate-800 rounded-xl">
              <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
                <span className="font-bold text-amber-300">M3: REAR-LEFT (HIGH TORQUE)</span>
                <span className="font-mono text-emerald-400">ACTIVE</span>
              </div>
              <div className="text-xl font-bold font-mono text-white">
                {telemetry?.motorRpmRearLeft || 14320} <span className="text-xs font-normal text-slate-400">RPM</span>
              </div>
              <div className="flex justify-between text-[11px] text-slate-400 mt-2 pt-2 border-t border-slate-800">
                <span>Torque: <strong className="text-amber-300">595 Nm</strong></span>
                <span>Power: <strong className="text-cyan-300">380 kW</strong></span>
              </div>
            </div>

            {/* Rear Right Motor */}
            <div className="p-3.5 bg-slate-950/70 border border-slate-800 rounded-xl">
              <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
                <span className="font-bold text-amber-300">M4: REAR-RIGHT (HIGH TORQUE)</span>
                <span className="font-mono text-emerald-400">ACTIVE</span>
              </div>
              <div className="text-xl font-bold font-mono text-white">
                {telemetry?.motorRpmRearRight || 14310} <span className="text-xs font-normal text-slate-400">RPM</span>
              </div>
              <div className="flex justify-between text-[11px] text-slate-400 mt-2 pt-2 border-t border-slate-800">
                <span>Torque: <strong className="text-amber-300">595 Nm</strong></span>
                <span>Power: <strong className="text-cyan-300">380 kW</strong></span>
              </div>
            </div>

          </div>

          <div className="mt-4 p-3 bg-purple-950/30 border border-purple-500/20 rounded-lg flex items-center justify-between text-xs">
            <span className="text-slate-300">
              Current Torque Vectoring Bias: <strong className="text-purple-300 font-mono">40% Front / 60% Rear</strong> (Dynamic Dynamic Yaw Apex Correction)
            </span>
            <span className="font-mono text-emerald-400 font-bold">SLIP: 0.12%</span>
          </div>
        </div>

        {/* Dynamic Aerodynamic & Driving Mode Selector */}
        <div className="bg-slate-900/90 border border-purple-500/30 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-4">
              <Sliders className="w-5 h-5 text-amber-400" />
              <h4 className="font-bold text-sm text-white font-mono">
                ACTIVE AERO & CHASSIS DYNAMICS
              </h4>
            </div>

            <div className="space-y-2.5">
              {[
                { id: 'PURPLE_MONSTER_APEX', name: 'Purple Monster Apex', desc: 'Maximum 780kg downforce, 1,200V boost, 10kHz yaw rate', tag: 'HYPER' },
                { id: 'CORSA', name: 'Lamborghini Corsa', desc: 'Stiffened magnetorheological dampers, track telemetry', tag: 'TRACK' },
                { id: 'STRADA', name: 'Strada Electric Cruiser', desc: 'Smooth highway cruise, whisper-quiet city EV mode', tag: 'EV' }
              ].map(mode => (
                <button
                  key={mode.id}
                  onClick={() => setSelectedAeroMode(mode.id as any)}
                  className={`w-full p-3 rounded-xl border text-left transition cursor-pointer flex flex-col gap-1 ${
                    selectedAeroMode === mode.id
                      ? 'bg-purple-600/30 border-purple-400 text-white shadow-lg'
                      : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-purple-500/40'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-xs font-mono">{mode.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded font-mono bg-purple-950 text-purple-300 border border-purple-500/30">
                      {mode.tag}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">{mode.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
            <span>Active Aero Wings:</span>
            <span className="font-mono text-emerald-300 font-bold">DEPLOYED (+32° ANGLE)</span>
          </div>
        </div>

      </div>

      {/* Gemini 3.1 DeepMind AI Co-Pilot Console */}
      <div className="bg-slate-900/90 border border-purple-500/30 rounded-xl p-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-purple-500/20 pb-3 mb-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-purple-400 animate-pulse" />
            <h4 className="font-bold text-sm text-white font-mono">
              GEMINI 3.1 DEEPMIND NEURAL CO-PILOT TERMINAL
            </h4>
          </div>
          <span className="text-xs font-mono text-cyan-300 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-500/40">
            EDGE VISION SLAM & TRACK TELEMETRY
          </span>
        </div>

        {/* Co-Pilot Terminal Output */}
        <div className="p-4 bg-black/80 rounded-xl border border-purple-500/30 font-mono text-xs text-purple-200 leading-relaxed min-h-[90px] flex items-start gap-3">
          <span className="text-purple-400 font-bold select-none">&gt;</span>
          <div className="flex-1">
            {isAiLoading ? (
              <div className="flex items-center gap-2 text-amber-300 animate-pulse">
                <span>Computing neural telemetry & apex pathing...</span>
              </div>
            ) : (
              <p>{aiResponse}</p>
            )}
          </div>
        </div>

        {/* Quick Question Chips */}
        <div className="flex flex-wrap items-center gap-2 my-3">
          <span className="text-xs text-slate-400">Quick Diagnostics:</span>
          {[
            'Optimize Track Apex & Downforce',
            'Check 1,200V Silicon Carbide Inverter Thermals',
            'Audit M&A Dealership Title & Base L2 Contract',
            'Analyze Solid-State Battery 800kW Fast-Charge'
          ].map((promptText, idx) => (
            <button
              key={idx}
              onClick={() => handleAskAi(promptText)}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-purple-900/50 border border-slate-700 hover:border-purple-400 text-[11px] text-purple-200 transition cursor-pointer"
            >
              {promptText}
            </button>
          ))}
        </div>

        {/* Query Input */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={aiQuery}
            onChange={e => setAiQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAskAi()}
            placeholder="Ask Gemini 3.1 DeepMind Co-Pilot about vehicle telemetry, torque distribution, or the Anika M&A acquisition..."
            className="flex-1 bg-slate-950 border border-slate-700 focus:border-purple-400 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none transition"
          />
          <button
            onClick={() => handleAskAi()}
            disabled={isAiLoading || !aiQuery.trim()}
            className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-1.5 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Transmit</span>
          </button>
        </div>
      </div>

    </div>
  );
};
