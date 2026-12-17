import React, { useState } from 'react';
import { Zap, Check, ShieldCheck, Car, Award, Sparkles, ExternalLink, ArrowRight } from 'lucide-react';
import { ElectricLamborghiniVehicle } from '../../types/anikaLamborghini';

interface ElectricFleetShowroomProps {
  fleet: ElectricLamborghiniVehicle[];
  onSelectCar: (car: ElectricLamborghiniVehicle) => void;
  onOpenAcquisitionTab: () => void;
}

export const ElectricFleetShowroom: React.FC<ElectricFleetShowroomProps> = ({
  fleet,
  onSelectCar,
  onOpenAcquisitionTab
}) => {
  const [selectedVehicle, setSelectedVehicle] = useState<ElectricLamborghiniVehicle>(fleet[0] || {} as ElectricLamborghiniVehicle);
  const [reservedCars, setReservedCars] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState<string | null>(null);

  const handleReserve = (car: ElectricLamborghiniVehicle) => {
    setReservedCars(prev => ({ ...prev, [car.id]: true }));
    setToast(`Allocated ${car.modelName} (${car.editionName}) to Anika Incorporated portfolio!`);
    setTimeout(() => setToast(null), 4000);
  };

  return (
    <div className="space-y-6 text-slate-100">
      
      {/* Toast */}
      {toast && (
        <div className="p-3 bg-emerald-900/90 border border-emerald-500 rounded-xl text-xs text-emerald-200 flex items-center justify-between shadow-xl">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-300" />
            <span>{toast}</span>
          </div>
          <button
            onClick={onOpenAcquisitionTab}
            className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-[11px] rounded-lg transition"
          >
            Go to Dealership M&A
          </button>
        </div>
      )}

      {/* Showroom Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-purple-950/80 via-slate-900 to-black border border-purple-500/40">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-900/80 text-purple-300 border border-purple-500/50 font-mono">
              OFFICIAL PARTNERSHIP FLEET
            </span>
            <span className="text-xs text-amber-400 font-mono">VIOLA PARSIFAE SPECIAL EDITION</span>
          </div>
          <h3 className="text-xl font-black text-white tracking-wide mt-1">
            ELECTRIC LAMBORGHINI HYPERCAR SHOWROOM
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Engineered with the Purple Monster 1,200V architecture, Gemini 3.1 DeepMind intelligence, and tokenized Base L2 ownership.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenAcquisitionTab}
            className="px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-1.5 cursor-pointer"
          >
            <span>Acquire Entire Dealership Allocation ($248M)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Vehicle Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {fleet.map(car => {
          const isReserved = reservedCars[car.id];
          return (
            <div
              key={car.id}
              className="group bg-slate-900/90 border border-purple-500/30 hover:border-purple-400/80 rounded-2xl overflow-hidden shadow-2xl transition-all duration-300 flex flex-col justify-between"
            >
              {/* Image & Badges */}
              <div className="relative h-56 w-full overflow-hidden bg-black">
                <img
                  src={car.imageUrl}
                  alt={car.modelName}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                
                <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                  <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold font-mono bg-black/80 backdrop-blur-md text-purple-300 border border-purple-500/50">
                    {car.editionName}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold font-mono bg-purple-950/90 text-amber-300 border border-purple-500/40">
                    {car.powerHp} HP
                  </span>
                </div>

                <div className="absolute top-3 right-3">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                    {isReserved ? 'RESERVED: ANIKA INC' : 'EXCLUSIVE ALLOCATION'}
                  </span>
                </div>

                <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                  <div>
                    <h4 className="text-lg font-black text-white tracking-wide drop-shadow">
                      {car.modelName}
                    </h4>
                    <p className="text-xs text-purple-200/90 font-mono drop-shadow">
                      {car.colorName}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-black text-amber-300 font-mono drop-shadow">
                      ${(car.priceUsd / 1000).toLocaleString()}k USD
                    </div>
                    <div className="text-[10px] text-slate-300 font-mono">
                      {car.priceBtc} BTC • {car.priceEth} ETH
                    </div>
                  </div>
                </div>
              </div>

              {/* Specs & Performance Matrix */}
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-3 gap-2 p-3 bg-slate-950/80 rounded-xl border border-slate-800 text-center font-mono">
                  <div>
                    <div className="text-[10px] text-slate-400">0-60 MPH</div>
                    <div className="text-sm font-bold text-white">{car.acceleration060}</div>
                  </div>
                  <div className="border-x border-slate-800">
                    <div className="text-[10px] text-slate-400">TOP SPEED</div>
                    <div className="text-sm font-bold text-amber-300">{car.topSpeedMph} MPH</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">BATTERY</div>
                    <div className="text-sm font-bold text-cyan-300">{car.batteryKwh} kWh</div>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-slate-300">
                  <div className="font-mono text-[11px] text-purple-300 font-semibold mb-1">
                    ENGINEERING HIGHLIGHTS:
                  </div>
                  {car.keyFeatures.map((feat, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <Zap className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
                  <div className="text-[11px] text-slate-400 font-mono truncate">
                    VIN: <strong className="text-slate-200">{car.vin}</strong>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleReserve(car)}
                      disabled={isReserved}
                      className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition cursor-pointer flex items-center gap-1.5 ${
                        isReserved
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/50'
                          : 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg'
                      }`}
                    >
                      {isReserved ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Reserved for Anika</span>
                        </>
                      ) : (
                        <>
                          <Car className="w-3.5 h-3.5" />
                          <span>Reserve Allocation</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};
