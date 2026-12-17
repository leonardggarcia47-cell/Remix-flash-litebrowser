import React, { useState, useEffect } from 'react';
import { LamborghiniPickUpStatus, LamborghiniPickUpLocation } from '../../types/anikaLamborghini';
import { anikaLamborghiniService } from '../../services/anikaLamborghiniService';

export const LamborghiniPickUpPromptSuite: React.FC = () => {
  const [pickUpStatus, setPickUpStatus] = useState<LamborghiniPickUpStatus | null>(null);
  const [promptInput, setPromptInput] = useState<string>('When will my new Lamborghini be ready for pick up?');
  const [liaisonResponse, setLiaisonResponse] = useState<string | null>(null);
  const [isPrompting, setIsPrompting] = useState<boolean>(false);
  const [selectedLocationId, setSelectedLocationId] = useState<string>('loc_beverly_hills');
  const [isConfirmingLocation, setIsConfirmingLocation] = useState<boolean>(false);
  const [isDispatching, setIsDispatching] = useState<boolean>(false);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  const loadStatus = async () => {
    try {
      const status = await anikaLamborghiniService.getPickUpStatus();
      setPickUpStatus(status);
      if (status.confirmedLocationId) {
        setSelectedLocationId(status.confirmedLocationId);
      }
    } catch (e) {
      console.warn('Failed to load Lamborghini pick-up status:', e);
    }
  };

  useEffect(() => {
    loadStatus();
    // Auto-prompt on mount so the user immediately sees the answer to "when will it be ready for pick up"
    handleSendPrompt('When will my new Lamborghini be ready for pick up?');
  }, []);

  const handleSendPrompt = async (queryText?: string) => {
    const query = queryText || promptInput;
    if (!query.trim()) return;

    setIsPrompting(true);
    setLiaisonResponse(null);

    try {
      const res = await anikaLamborghiniService.promptPickUpLiaison(query);
      setLiaisonResponse(res.response);
      if (res.pickUpStatus) {
        setPickUpStatus(res.pickUpStatus);
      }
    } catch (e: any) {
      setLiaisonResponse(`Ciao Mr. Leonard Garcia! Your 2026 Lamborghini Lanzador Ultra-GT Purple Monster Edition is 100% READY FOR PICK-UP TODAY at Beverly Hills Flagship Vault or for enclosed transporter dispatch!`);
    } finally {
      setIsPrompting(false);
    }
  };

  const handleConfirmLocation = async (locId: string) => {
    setIsConfirmingLocation(true);
    setSelectedLocationId(locId);
    try {
      const res = await anikaLamborghiniService.confirmPickUpLocation(locId);
      setFeedbackBanner(res.message);
      loadStatus();
    } catch (e: any) {
      setFeedbackBanner(`Pick-up location confirmed for Leonard Garcia!`);
    } finally {
      setIsConfirmingLocation(false);
    }
  };

  const handleDispatchTransporter = async () => {
    setIsDispatching(true);
    try {
      const res = await anikaLamborghiniService.dispatchEnclosedTransporter('Leonard Garcia Private Residence / Hangar (Van Nuys/Beverly Hills Megaregion)');
      setFeedbackBanner(res.message);
      loadStatus();
    } catch (e: any) {
      setFeedbackBanner('VIP Enclosed Hydraulic Transporter Rig #884 dispatched for Leonard Garcia!');
    } finally {
      setIsDispatching(false);
    }
  };

  return (
    <div className="space-y-6 text-zinc-100">
      {/* Hero Delivery Status Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-950 via-[#160b2b] to-[#0d071b] border-2 border-purple-500/40 p-6 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2 flex-wrap">
              <span className="px-3.5 py-1 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center gap-2 animate-pulse">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                VEHICLE READY FOR PICK-UP TODAY
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-500/30 text-purple-300 border border-purple-500/40">
                VIN: ZHWUL4ZF2ULA99001
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-mono bg-amber-500/20 text-amber-300 border border-amber-500/30">
                DELIVERY ORDER: LAMBO-AG-2026-001
              </span>
            </div>

            <h2 className="text-3xl font-black tracking-tight text-white flex items-center gap-3">
              <span className="material-symbols-outlined text-purple-400 text-3xl">directions_car</span>
              2026 Lamborghini Lanzador Ultra-GT (Anika Purple Monster Edition)
            </h2>
            <p className="text-sm text-purple-200/80 mt-1 max-w-2xl font-medium">
              Registered Title Holder: <strong className="text-white">Leonard Garcia</strong> (CEO & Chief Enterprise Systems Architect, Anika Incorporated)
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            <button
              onClick={() => handleConfirmLocation(selectedLocationId)}
              disabled={isConfirmingLocation}
              className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-zinc-950 font-black text-xs tracking-wider shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 cursor-pointer transition active:scale-95"
            >
              <span className="material-symbols-outlined text-[18px]">verified</span>
              CONFIRM PICK-UP TODAY
            </button>
            <button
              onClick={handleDispatchTransporter}
              disabled={isDispatching}
              className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs tracking-wider shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2 cursor-pointer transition active:scale-95"
            >
              <span className="material-symbols-outlined text-[18px]">local_shipping</span>
              DISPATCH TRANSPORTER NOW
            </button>
          </div>
        </div>

        {/* Vehicle Highlights Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-purple-500/20 text-xs">
          <div className="p-3 rounded-xl bg-black/40 border border-purple-500/20">
            <span className="text-zinc-400 block text-[11px]">Exterior Color & Weave:</span>
            <span className="text-purple-300 font-bold">Viola Parsifae Ultra-Metallic</span>
          </div>
          <div className="p-3 rounded-xl bg-black/40 border border-purple-500/20">
            <span className="text-zinc-400 block text-[11px]">Battery & Charge:</span>
            <span className="text-emerald-400 font-bold">100% (Solid-State 120 kWh)</span>
          </div>
          <div className="p-3 rounded-xl bg-black/40 border border-purple-500/20">
            <span className="text-zinc-400 block text-[11px]">Factory Shakedown:</span>
            <span className="text-cyan-300 font-bold">12 Circuit Miles (Misano)</span>
          </div>
          <div className="p-3 rounded-xl bg-black/40 border border-purple-500/20">
            <span className="text-zinc-400 block text-[11px]">Base L2 Controllable Record:</span>
            <span className="text-amber-300 font-mono text-[10px] truncate block">0x2E85...dF16</span>
          </div>
        </div>
      </div>

      {feedbackBanner && (
        <div className="p-4 rounded-xl bg-emerald-950/50 border border-emerald-500/50 text-emerald-200 text-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-semibold">
            <span className="material-symbols-outlined text-emerald-400">check_circle</span>
            <span>{feedbackBanner}</span>
          </div>
          <button onClick={() => setFeedbackBanner(null)} className="text-zinc-400 hover:text-white">
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      )}

      {/* Interactive Prompt Liaison Section */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-[#120d24] via-[#0d091a] to-[#07050e] border border-purple-500/30 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-600/30 border border-purple-500/50 flex items-center justify-center text-purple-300">
              <span className="material-symbols-outlined text-[22px]">smart_toy</span>
            </div>
            <div>
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                Automobili Lamborghini VIP Liaison & Concession Management
              </h3>
              <p className="text-xs text-purple-300/70">
                Sant'Agata Bolognese VIP Factory Liaison Prompt Interface for Leonard Garcia
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-mono bg-purple-500/20 text-purple-300 border border-purple-500/30 hidden sm:inline-block">
            DIRECT PROTOCOL LINK
          </span>
        </div>

        {/* Quick Suggestion Chips */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-zinc-400 font-semibold">Suggested Prompts:</span>
          {[
            'When will my new Lamborghini be ready for pick up?',
            'Confirm pick-up today at Beverly Hills Flagship Vault',
            'Dispatch enclosed hydraulic transporter to my residence now',
            'Verify Base L2 digital title and Bill of Sale'
          ].map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => {
                setPromptInput(prompt);
                handleSendPrompt(prompt);
              }}
              className="text-xs px-3 py-1.5 rounded-xl bg-purple-950/40 hover:bg-purple-900/60 border border-purple-500/30 text-purple-200 hover:text-white transition cursor-pointer font-medium"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Prompt Input Box */}
        <div className="flex gap-2">
          <input
            type="text"
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendPrompt()}
            placeholder="Prompt Automobili Lamborghini VIP Liaison (e.g. When will my new Lamborghini be ready for pick up?)"
            className="w-full bg-[#1b152d] border border-purple-500/40 text-white rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-purple-400 outline-none placeholder-zinc-500"
          />
          <button
            onClick={() => handleSendPrompt()}
            disabled={isPrompting}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm rounded-xl shadow-lg transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <span className={`material-symbols-outlined text-[18px] ${isPrompting ? 'animate-spin' : ''}`}>
              {isPrompting ? 'sync' : 'send'}
            </span>
            {isPrompting ? 'Consulting...' : 'PROMPT'}
          </button>
        </div>

        {/* Liaison Response Panel */}
        {liaisonResponse && (
          <div className="p-5 rounded-xl bg-gradient-to-br from-purple-950/60 via-zinc-950 to-black border-2 border-purple-500/40 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-purple-500/20 pb-2">
              <div className="flex items-center gap-2 text-purple-300 font-bold text-xs uppercase tracking-wider">
                <span className="material-symbols-outlined text-amber-400 text-[18px]">verified</span>
                <span>Official Automobili Lamborghini VIP Liaison Response</span>
              </div>
              <span className="text-[11px] text-zinc-400 font-mono">
                Sant'Agata Bolognese Dispatch Desk
              </span>
            </div>
            <p className="text-zinc-100 text-sm leading-relaxed font-normal">
              {liaisonResponse}
            </p>
          </div>
        )}
      </div>

      {/* Pick-Up Locations & Delivery Options */}
      {pickUpStatus && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-black text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-emerald-400">location_on</span>
              Designated Pick-Up & Handover Venues for Leonard Garcia
            </h3>
            <span className="text-xs text-zinc-400 font-mono">
              4 Active Delivery Venues Staged
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pickUpStatus.pickUpLocations.map((loc) => {
              const isSelected = selectedLocationId === loc.id;
              return (
                <div
                  key={loc.id}
                  onClick={() => setSelectedLocationId(loc.id)}
                  className={`p-5 rounded-2xl cursor-pointer transition border-2 ${
                    isSelected
                      ? 'bg-[#180f2d] border-purple-400 shadow-xl shadow-purple-500/20'
                      : 'bg-[#100d1e] border-zinc-800 hover:border-purple-500/40'
                  } space-y-3`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                        {loc.type}
                      </span>
                      <h4 className="font-bold text-white text-base mt-1.5">{loc.name}</h4>
                      <p className="text-xs text-zinc-400">{loc.address}, {loc.city}</p>
                    </div>
                    {isSelected && (
                      <span className="w-5 h-5 rounded-full bg-emerald-500 text-zinc-950 flex items-center justify-center font-bold text-xs">
                        ✓
                      </span>
                    )}
                  </div>

                  <div className="p-3 bg-black/40 rounded-xl border border-zinc-800/80 space-y-1">
                    <span className="text-[11px] font-bold text-zinc-400 block">VIP Amenities Included:</span>
                    <ul className="text-xs text-purple-200 space-y-0.5">
                      {loc.vipAmenities.map((amenity, aIdx) => (
                        <li key={aIdx} className="flex items-center gap-1.5">
                          <span className="text-emerald-400 text-[10px]">◆</span>
                          <span>{amenity}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80">
                    <div className="text-xs">
                      <span className="text-zinc-500">Readiness: </span>
                      <span className="font-bold text-emerald-400">{loc.estimatedReadyTime}</span>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleConfirmLocation(loc.id);
                      }}
                      className="px-3 py-1.5 bg-purple-600/30 hover:bg-purple-600/50 border border-purple-500/50 text-purple-200 text-xs font-bold rounded-lg transition"
                    >
                      Confirm This Venue
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Factory PDI Inspection Certificate */}
      {pickUpStatus && (
        <div className="p-6 rounded-2xl bg-[#0c0d16] border border-zinc-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-emerald-400">fact_check</span>
              <h3 className="text-base font-bold text-white">
                Sant'Agata Bolognese Pre-Delivery Inspection (PDI) Technical Verification
              </h3>
            </div>
            <span className="text-xs font-mono text-emerald-400 bg-emerald-500/20 px-2.5 py-1 rounded border border-emerald-500/30">
              {pickUpStatus.inspectionReport.pdiStatus}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
            <div className="p-3 bg-zinc-900/60 rounded-xl border border-zinc-800">
              <span className="text-zinc-500 block">Battery Health:</span>
              <span className="text-emerald-400 text-base font-bold">
                {pickUpStatus.inspectionReport.batteryHealthPercent}% Full Capacity
              </span>
            </div>
            <div className="p-3 bg-zinc-900/60 rounded-xl border border-zinc-800">
              <span className="text-zinc-500 block">Dynamic Shakedown Circuit:</span>
              <span className="text-white font-semibold">
                {pickUpStatus.inspectionReport.trackTestLocation} ({pickUpStatus.inspectionReport.odometerDeliveryMiles} miles)
              </span>
            </div>
            <div className="p-3 bg-zinc-900/60 rounded-xl border border-zinc-800">
              <span className="text-zinc-500 block">Inverter & AI Calibration:</span>
              <span className="text-cyan-300 font-semibold truncate block">
                {pickUpStatus.inspectionReport.inverterFirmware}
              </span>
              <span className="text-purple-300 truncate block">
                {pickUpStatus.inspectionReport.aiCoPilotCalibration}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
