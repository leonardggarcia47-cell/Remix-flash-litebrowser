import React, { useState, useEffect } from 'react';

interface EcosystemLevel {
  level: number;
  title: string;
  tech: string;
  status: string;
}

interface GoogleLeonardArchitectEcosystemViewProps {
  onOpenCryptoTransfer?: () => void;
  onOpenLamboPlatform?: () => void;
  onOpenBasePanel?: () => void;
  onOpenBanking?: () => void;
  onShowToast?: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export const GoogleLeonardArchitectEcosystemView: React.FC<GoogleLeonardArchitectEcosystemViewProps> = ({
  onOpenCryptoTransfer,
  onOpenLamboPlatform,
  onOpenBasePanel,
  onOpenBanking,
  onShowToast
}) => {
  const [levels, setLevels] = useState<EcosystemLevel[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<number>(1);
  const [architectInfo, setArchitectInfo] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [synapseTicks, setSynapseTicks] = useState<number>(148920);

  const fetchLevels = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/nexus/ecosystem/levels');
      if (res.ok) {
        const data = await res.json();
        setLevels(data.levels || []);
        setArchitectInfo({
          name: data.architect,
          partnership: data.partnership,
          ecosystemName: data.ecosystemName
        });
      }
    } catch (e) {
      console.warn('Failed to fetch ecosystem levels:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLevels();
    const timer = setInterval(() => {
      setSynapseTicks(prev => prev + Math.floor(Math.random() * 12 + 1));
    }, 1200);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="space-y-6">
      
      {/* Hero Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-neutral-950 via-[#0a1226] to-neutral-950 border border-blue-500/40 shadow-2xl space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/40 flex items-center justify-center text-3xl shadow-inner text-blue-400">
              🏛️
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black text-white tracking-tight">
                  GOOGLE CLOUD + LEONARD ARCHITECT ADVANCED ENTERPRISE ECOSYSTEM
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-500/40">
                  7-LEVEL ARCHITECTURE
                </span>
              </div>
              <p className="text-xs text-neutral-400 mt-1">
                DeepMind Neural Core • FIDO2 Zero-Secrets • 5.25% Fed ON RRP • Base L2 CER • America First Mining Pool • Lamborghini Exchange
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs">
            <div className="px-3 py-1.5 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-300">
              SYNAPSES: <span className="text-emerald-400 font-bold">{synapseTicks.toLocaleString()} /sec</span>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-300">
              ARCHITECT: <span className="text-cyan-400 font-bold">LEONARD GARCIA</span>
            </div>
          </div>
        </div>
      </div>

      {/* 7-Level Interactive Map */}
      <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
        {levels.map((lvl) => {
          const isSelected = selectedLevel === lvl.level;
          return (
            <div
              key={lvl.level}
              onClick={() => setSelectedLevel(lvl.level)}
              className={`p-4 rounded-xl border transition cursor-pointer flex flex-col justify-between space-y-2 ${
                isSelected
                  ? 'bg-gradient-to-b from-blue-950/60 to-neutral-900 border-blue-400 shadow-xl ring-1 ring-blue-400/50'
                  : 'bg-neutral-900/90 border-neutral-800 hover:border-neutral-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/20 text-blue-300 border border-blue-500/40">
                  LVL {lvl.level}
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
              </div>
              <div className="text-xs font-bold text-white line-clamp-2 mt-1">
                {lvl.title}
              </div>
              <div className="text-[10px] text-emerald-400 font-mono font-semibold">
                {lvl.status}
              </div>
            </div>
          );
        })}
      </div>

      {/* Detailed Level Viewer */}
      {levels.find(l => l.level === selectedLevel) && (
        <div className="p-6 rounded-2xl bg-neutral-950 border border-neutral-800 shadow-xl space-y-5">
          {(() => {
            const current = levels.find(l => l.level === selectedLevel)!;
            return (
              <>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-neutral-800 pb-4">
                  <div>
                    <div className="text-xs font-mono font-bold text-blue-400 uppercase tracking-wider">
                      LEVEL {current.level} DEEP SPECIFICATION
                    </div>
                    <h3 className="text-lg font-black text-white mt-1">{current.title}</h3>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                    {current.status}
                  </span>
                </div>

                <div className="p-4 bg-neutral-900 rounded-xl border border-neutral-800 text-xs font-mono text-neutral-300 space-y-2">
                  <div className="text-neutral-500 text-[10px] uppercase tracking-wider">CORE HARDWARE & SOFTWARE SPECIFICATIONS</div>
                  <div className="text-sm font-semibold text-white">{current.tech}</div>
                </div>

                {/* Level Specific Interactive Actions */}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {current.level === 5 && onOpenCryptoTransfer && (
                    <button
                      onClick={onOpenCryptoTransfer}
                      className="px-4 py-2 bg-gradient-to-r from-amber-600 to-emerald-600 hover:from-amber-500 hover:to-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>₿ Open Crypto Transfer & Reconciliation (0x2E85...F16)</span>
                    </button>
                  )}

                  {current.level === 6 && onOpenLamboPlatform && (
                    <button
                      onClick={onOpenLamboPlatform}
                      className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-black font-black text-xs rounded-xl shadow-lg transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>🏎️ Launch Lamborghini Supercar Exchange</span>
                    </button>
                  )}

                  {current.level === 4 && onOpenBasePanel && (
                    <button
                      onClick={onOpenBasePanel}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>🔵 Open Base L2 Smart Contract Suite</span>
                    </button>
                  )}

                  {current.level === 3 && onOpenBanking && (
                    <button
                      onClick={onOpenBanking}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>🏦 Open Closed-Loop Banking & Fed ON RRP Vaults</span>
                    </button>
                  )}
                </div>
              </>
            );
          })()}
        </div>
      )}

    </div>
  );
};
