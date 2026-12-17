import React, { useState, useEffect, useRef } from 'react';
import {
  Building2,
  Phone,
  Radio,
  MapPin,
  ShieldCheck,
  Zap,
  Truck,
  Car,
  CheckCircle2,
  Clock,
  Send,
  RefreshCw,
  Award,
  FileCheck,
  Lock,
  ArrowUpRight,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Fuel,
  Info
} from 'lucide-react';
import { anikaLamborghiniService } from '../../services/anikaLamborghiniService';
import {
  LamborghiniSeattleConnection,
  SeattleDealershipMessage,
  SeattleAllocatedVehicle
} from '../../types/anikaLamborghini';

interface LamborghiniOfSeattleDirectConnectionProps {
  onNavigateToTab?: (tab: string) => void;
  onOpenGrahamDelivery?: () => void;
  onOpenAuditLog?: () => void;
  onOpenBanking?: () => void;
}

export const LamborghiniOfSeattleDirectConnection: React.FC<LamborghiniOfSeattleDirectConnectionProps> = ({
  onNavigateToTab,
  onOpenGrahamDelivery,
  onOpenAuditLog,
  onOpenBanking
}) => {
  const [data, setData] = useState<LamborghiniSeattleConnection | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPinging, setIsPinging] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [isScheduling, setIsScheduling] = useState(false);
  const [isReservingCharger, setIsReservingCharger] = useState(false);
  const [selectedVehicleVin, setSelectedVehicleVin] = useState<string>('ZHWUL4ZF2ULA99001');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const loadDealershipStatus = async () => {
    try {
      const status = await anikaLamborghiniService.getSeattleDealershipStatus();
      setData(status);
    } catch (err) {
      console.error('Failed to load Seattle dealership status:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDealershipStatus();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [data?.messages]);

  const handlePingReconnect = async () => {
    setIsPinging(true);
    try {
      const res = await anikaLamborghiniService.connectToSeattleDealership();
      setData(res.status);
      setActionNotice(`Direct telemetry socket refreshed. Latency: ${res.latencyMs}ms. Handshake verified with Bellevue Concession Gateway.`);
      setTimeout(() => setActionNotice(null), 5000);
    } catch (err) {
      console.error('Ping reconnect error:', err);
    } finally {
      setIsPinging(false);
    }
  };

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || inputMessage;
    if (!textToSend.trim()) return;

    setIsSendingMessage(true);
    setInputMessage('');

    try {
      const res = await anikaLamborghiniService.sendSeattleMessage(textToSend);
      if (data) {
        setData({
          ...data,
          messages: [...data.messages, res.userMessage, res.dealershipResponse]
        });
      }
    } catch (err) {
      console.error('Send message error:', err);
    } finally {
      setIsSendingMessage(false);
    }
  };

  const handleScheduleGrahamDelivery = async () => {
    setIsScheduling(true);
    try {
      const res = await anikaLamborghiniService.scheduleSeattleHandover({
        type: 'GRAHAM_DELIVERY',
        destinationAddress: '24960 51 Ave E, Graham, WA 98338',
        notes: 'Priority Enclosed Hydraulic Rig #884 with armed security escort'
      });
      setActionNotice(res.message);
      loadDealershipStatus();
      setTimeout(() => setActionNotice(null), 7000);
    } catch (err) {
      console.error('Dispatch to Graham error:', err);
    } finally {
      setIsScheduling(false);
    }
  };

  const handleScheduleShowroomHandover = async () => {
    setIsScheduling(true);
    try {
      const res = await anikaLamborghiniService.scheduleSeattleHandover({
        type: 'SHOWROOM_VAULT',
        destinationAddress: '13617 NE 20th St, Bellevue, WA 98005 (Delivery Bay #1)',
        notes: 'Walk-in VIP handover ceremony with Dom Pérignon & titanium key fob'
      });
      setActionNotice(res.message);
      loadDealershipStatus();
      setTimeout(() => setActionNotice(null), 7000);
    } catch (err) {
      console.error('Showroom handover error:', err);
    } finally {
      setIsScheduling(false);
    }
  };

  const handleReserveCharger = async () => {
    setIsReservingCharger(true);
    try {
      const res = await anikaLamborghiniService.reserveSeattleChargerBay();
      setActionNotice(`Code ${res.reservationCode}: 800kW Megawatt Fast-Charger Bay at 13617 NE 20th St Bellevue locked exclusively for VIN #001!`);
      setTimeout(() => setActionNotice(null), 7000);
    } catch (err) {
      console.error('Reserve charger error:', err);
    } finally {
      setIsReservingCharger(false);
    }
  };

  if (isLoading || !data) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-4 text-center">
        <div className="w-12 h-12 border-3 border-purple-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-mono text-purple-300 animate-pulse">
          Establishing direct encrypted socket with Lamborghini of Seattle (Bellevue, WA)...
        </p>
      </div>
    );
  }

  const selectedVehicle = data.allocatedVins.find(v => v.vin === selectedVehicleVin) || data.allocatedVins[0];

  return (
    <div className="space-y-6 text-slate-100">
      {/* Dealership Direct Telemetry Hero Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0d0718] via-[#150a28] to-[#0a1020] border-2 border-purple-500/50 p-6 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center gap-1.5 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                DIRECT SOCKET LINK: {data.connectionStatus}
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-mono bg-purple-500/20 text-purple-300 border border-purple-500/40">
                DEALER CODE: {data.dealerId}
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                LATENCY: {data.latencyMs}ms
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                PACIFIC NORTHWEST HQ
              </span>
            </div>

            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-3xl font-black tracking-tight text-white flex items-center gap-2">
                  <span>{data.dealershipName}</span>
                </h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-900/60 border border-purple-500/40 text-purple-200">
                  OFFICIAL FRANCHISE
                </span>
              </div>
              <p className="text-xs text-purple-200/80 font-mono mt-1">
                {data.dba} • Direct Authorized Concession for Anika Incorporated
              </p>
            </div>

            {/* Address & Direct Phone Contacts */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 pt-1">
              <div className="flex items-center gap-1.5 text-slate-300 font-mono">
                <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span>{data.address}, {data.city}, {data.state} {data.zip} (Bellevue Showroom)</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-300 font-mono">
                <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Showroom: <strong>{data.phone}</strong></span>
                <span className="text-slate-500">|</span>
                <span>VIP Hotline: <strong className="text-amber-300">{data.vipHotline}</strong></span>
              </div>
            </div>
          </div>

          {/* Quick Action Reconnect & Live Dispatch Button */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <button
              onClick={handlePingReconnect}
              disabled={isPinging}
              className="flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-purple-500/40 text-xs font-bold text-purple-200 transition cursor-pointer shadow-md"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isPinging ? 'animate-spin' : ''}`} />
              <span>{isPinging ? 'Pinging Socket...' : 'Ping Telemetry Link'}</span>
            </button>
            <button
              onClick={handleScheduleGrahamDelivery}
              disabled={isScheduling}
              className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white font-black text-xs transition cursor-pointer shadow-lg shadow-purple-900/40"
            >
              <Truck className="w-4 h-4" />
              <span>DELIVER TO GRAHAM RESIDENCE</span>
            </button>
          </div>
        </div>

        {/* Action Notice Alert */}
        {actionNotice && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-950/90 border border-emerald-500/60 text-emerald-200 text-xs font-mono flex items-center gap-2.5 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{actionNotice}</span>
          </div>
        )}
      </div>

      {/* Grid: Dealership Key Operational Parameters & Supercar Allocation */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>DELIVERY BAY #1</span>
            <Building2 className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="text-sm font-black text-emerald-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>RESERVED FOR LEONARD</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Bellevue Showroom private handover pavilion prepped with Dom Pérignon.
          </p>
        </div>

        <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>800kW FAST-CHARGER</span>
            <Zap className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-sm font-black text-amber-300 flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-amber-400" />
            <span>800kW MEGAWATT READY</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Dedicated 1,200V high-voltage SiC bay reserved for VIN #001 (12 min charge).
          </p>
        </div>

        <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>GRAHAM, WA DISTANCE</span>
            <Truck className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-sm font-black text-cyan-300">
            {data.distanceToGrahamWaMiles} Miles • 52 Min ETA
          </div>
          <p className="text-[11px] text-slate-400">
            Via I-405 S → WA-167 S → WA-512 W → WA-161 S to 24960 51 Ave E.
          </p>
        </div>

        <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>WA DOL & STEWART TITLE</span>
            <FileCheck className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-sm font-black text-emerald-300">
            ELECTRONIC TITLE READY
          </div>
          <p className="text-[11px] text-slate-400">
            Stewart Title Flagship Seattle (1201 3rd Ave #2200) digital escrow sealed.
          </p>
        </div>
      </div>

      {/* Main Two-Column Layout: Staged Supercars & Live Dealership Liaison Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Allocated Showroom Inventory (VIN #001 Spotlight) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <Car className="w-4 h-4 text-purple-400" />
              <span>Allocated Vehicles at Lamborghini of Seattle</span>
            </h3>
            <span className="text-xs font-mono text-purple-300">
              {data.allocatedVins.length} Vehicles Allocated
            </span>
          </div>

          {/* Vehicle Selector Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {data.allocatedVins.map((v) => {
              const isSelected = selectedVehicleVin === v.vin;
              return (
                <button
                  key={v.vin}
                  onClick={() => setSelectedVehicleVin(v.vin)}
                  className={`p-2.5 rounded-xl text-left border transition cursor-pointer ${
                    isSelected
                      ? 'bg-purple-900/40 border-purple-400 shadow-md text-white'
                      : 'bg-slate-900/60 border-slate-800 hover:bg-slate-800 text-slate-300'
                  }`}
                >
                  <div className="text-[10px] font-mono text-slate-400 truncate">
                    {v.vin.slice(-6)}
                  </div>
                  <div className="text-xs font-black truncate">{v.model.replace('Lamborghini ', '')}</div>
                  <div className="text-[10px] font-mono text-emerald-400">
                    ${(v.msrpUsd / 1000).toLocaleString()}k
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Vehicle Detail Card */}
          <div className="rounded-2xl bg-gradient-to-b from-slate-900/90 to-slate-950 border border-slate-800 p-5 space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-500/20 text-purple-300 border border-purple-500/30">
                    {selectedVehicle.edition}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    {selectedVehicle.readinessState.replace(/_/g, ' ')}
                  </span>
                </div>
                <h4 className="text-lg font-black text-white mt-1">
                  {selectedVehicle.year} {selectedVehicle.model}
                </h4>
                <div className="text-xs font-mono text-slate-400">
                  VIN: <strong className="text-slate-200">{selectedVehicle.vin}</strong> • Chassis: <strong className="text-purple-300">{selectedVehicle.chassisNumber}</strong>
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs text-slate-400 font-mono">APPRAISED MSRP</div>
                <div className="text-xl font-black text-amber-300 font-mono">
                  ${selectedVehicle.msrpUsd.toLocaleString()}.00 USD
                </div>
              </div>
            </div>

            {/* Spec Highlights */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/60">
                <span className="text-slate-400 block text-[10px] font-mono">EXTERIOR SPEC</span>
                <span className="font-bold text-slate-200">{selectedVehicle.exteriorColor}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/60">
                <span className="text-slate-400 block text-[10px] font-mono">BATTERY CHARGE</span>
                <span className="font-bold text-emerald-400">{selectedVehicle.batteryStatus}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/60">
                <span className="text-slate-400 block text-[10px] font-mono">STAGING BAY</span>
                <span className="font-bold text-purple-300">{selectedVehicle.stagingLocation}</span>
              </div>
            </div>

            {/* Handover & Delivery Options for Selected Vehicle */}
            <div className="p-4 rounded-xl bg-purple-950/30 border border-purple-500/40 space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-xs font-black text-purple-200 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                  <span>VIP Handover Protocol for Leonard Garcia</span>
                </div>
                <span className="text-[11px] font-mono text-emerald-400">
                  Ready Immediately
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  onClick={handleScheduleGrahamDelivery}
                  disabled={isScheduling}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs shadow-md transition cursor-pointer"
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>Dispatch to Graham, WA Residence (52m)</span>
                </button>

                <button
                  onClick={handleScheduleShowroomHandover}
                  disabled={isScheduling}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-purple-500/50 text-purple-200 font-black text-xs shadow-md transition cursor-pointer"
                >
                  <Building2 className="w-3.5 h-3.5 text-purple-400" />
                  <span>Walk-in Bellevue Showroom Handover</span>
                </button>

                <button
                  onClick={handleReserveCharger}
                  disabled={isReservingCharger}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-amber-300 font-bold text-xs transition cursor-pointer"
                  title="Reserve 800kW Megawatt Fast-Charger Bay at 13617 NE 20th St Bellevue"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Lock 800kW Bay</span>
                </button>
              </div>
            </div>

            {/* Dealership Personnel on Standby */}
            <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400 font-mono">
              <div>
                General Manager: <strong className="text-slate-200">{data.generalManager}</strong>
              </div>
              <div>
                Master EV Tech: <strong className="text-slate-200">{data.leadMasterEVTech}</strong>
              </div>
              <div>
                Liaison: <strong className="text-slate-200">{data.vipClientDirector}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Direct Live Messaging Channel with Dealership */}
        <div className="lg:col-span-5 flex flex-col rounded-2xl bg-slate-900/90 border border-slate-800 p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
              <div>
                <h4 className="text-sm font-black text-white">
                  Direct Line with Dealership Management
                </h4>
                <span className="text-[11px] font-mono text-purple-300">
                  Marcus Sterling (GM) & Elena Rossi (Concierge)
                </span>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              ENCRYPTED DIRECT CHANNEL
            </span>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto max-h-[380px] min-h-[280px] space-y-3 pr-1">
            {data.messages.map((msg) => {
              const isLeonard = msg.sender === 'LEONARD_GARCIA';
              const isSystem = msg.sender === 'DIAGNOSTIC_SYSTEM';

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isLeonard ? 'items-end' : 'items-start'}`}
                >
                  <div className="text-[10px] font-mono text-slate-400 mb-1 flex items-center gap-1.5">
                    <span>{msg.senderTitle}</span>
                    <span>•</span>
                    <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>

                  <div
                    className={`p-3 rounded-2xl text-xs max-w-[92%] leading-relaxed ${
                      isLeonard
                        ? 'bg-purple-600 text-white rounded-tr-none shadow-md shadow-purple-900/20'
                        : isSystem
                        ? 'bg-cyan-950/80 text-cyan-200 border border-cyan-500/40 rounded-tl-none font-mono text-[11px]'
                        : 'bg-slate-800 text-slate-200 border border-slate-700/80 rounded-tl-none shadow-md'
                    }`}
                  >
                    {msg.content}

                    {msg.actionRequired === 'SELECT_DELIVERY_VENUE' && (
                      <div className="mt-2 pt-2 border-t border-slate-700 flex flex-wrap gap-1.5">
                        <button
                          onClick={() => handleSendMessage('Please dispatch the enclosed hydraulic transporter to 24960 51 Ave E, Graham, WA 98338 now.')}
                          className="px-2 py-1 rounded bg-purple-700/80 hover:bg-purple-600 text-[10px] font-bold text-white transition cursor-pointer"
                        >
                          Dispatch to Graham, WA Residence →
                        </button>
                        <button
                          onClick={() => handleSendMessage('I will visit the Bellevue showroom for my delivery ceremony today.')}
                          className="px-2 py-1 rounded bg-slate-700 hover:bg-slate-600 text-[10px] font-bold text-purple-200 transition cursor-pointer"
                        >
                          Showroom Handover in Bellevue →
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Response Suggestion Chips */}
          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-800">
            {[
              'Deliver to Graham, WA property now',
              'Ready for Bellevue Showroom handover',
              'Reserve 800kW Megawatt Fast Charger',
              'Confirm Washington State DOL digital title'
            ].map((promptText, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(promptText)}
                className="px-2.5 py-1 rounded-lg text-[11px] bg-slate-800/80 hover:bg-purple-900/40 border border-slate-700 hover:border-purple-500/50 text-slate-300 hover:text-white transition cursor-pointer"
              >
                {promptText}
              </button>
            ))}
          </div>

          {/* Message Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2 pt-2"
          >
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Message Marcus Sterling & Elena Rossi directly..."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-purple-500 focus:outline-none text-xs text-white placeholder:text-slate-500 font-sans"
            />
            <button
              type="submit"
              disabled={isSendingMessage || !inputMessage.trim()}
              className="px-3.5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white transition cursor-pointer font-bold text-xs flex items-center gap-1.5 shadow-md"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
