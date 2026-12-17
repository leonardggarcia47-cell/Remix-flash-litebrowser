import React, { useState, useEffect } from 'react';
import {
  X,
  Zap,
  Building2,
  Award,
  Cpu,
  Car,
  FileCheck,
  ShieldCheck,
  Globe,
  Truck,
  Scale,
  DollarSign,
  Radio,
  ExternalLink,
  TrendingUp
} from 'lucide-react';
import { PartnershipAgreementView } from './PartnershipAgreementView';
import { PurpleMonsterTelemetryCockpit } from './PurpleMonsterTelemetryCockpit';
import { ElectricFleetShowroom } from './ElectricFleetShowroom';
import { BusinessAcquisitionDealHub } from './BusinessAcquisitionDealHub';
import { LamborghiniPickUpPromptSuite } from './LamborghiniPickUpPromptSuite';
import { RealTimeDeliveryVinDashboard } from './RealTimeDeliveryVinDashboard';
import { GrahamHouseDeliveryStatus } from './GrahamHouseDeliveryStatus';
import { VinMarketFloorPriceView } from './VinMarketFloorPriceView';
import { LamborghiniOfSeattleDirectConnection } from './LamborghiniOfSeattleDirectConnection';
import { anikaLamborghiniService } from '../../services/anikaLamborghiniService';
import {
  AnikaLamborghiniPartnership,
  PurpleMonsterFramework,
  ElectricLamborghiniVehicle,
  BusinessAcquisitionDeal
} from '../../types/anikaLamborghini';

export type AnikaLamboTabType =
  | 'lambo_seattle'
  | 'market_floor'
  | 'graham_house_delivery'
  | 'delivery_dashboard'
  | 'pickup_status'
  | 'agreement'
  | 'purple_monster'
  | 'electric_fleet'
  | 'business_acquisition'
  | 'dispatch';

interface AnikaLamborghiniPartnershipSuiteProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenBanking?: () => void;
  onOpenLawyer?: () => void;
  onOpenRemoteSignals?: () => void;
  onOpenBasePanel?: () => void;
  onOpenKeys?: () => void;
  onOpenAuditLog?: () => void;
  onOpenClosedLoopBanking?: () => void;
  initialTab?: AnikaLamboTabType;
}

export const AnikaLamborghiniPartnershipSuite: React.FC<AnikaLamborghiniPartnershipSuiteProps> = ({
  isOpen,
  onClose,
  onOpenBanking,
  onOpenLawyer,
  onOpenRemoteSignals,
  onOpenBasePanel,
  onOpenKeys,
  onOpenAuditLog,
  onOpenClosedLoopBanking,
  initialTab = 'delivery_dashboard'
}) => {
  const [activeTab, setActiveTab] = useState<AnikaLamboTabType>(initialTab);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };
  const [partnershipData, setPartnershipData] = useState<{
    partnership: AnikaLamborghiniPartnership;
    purpleMonsterFramework: PurpleMonsterFramework;
    electricFleet: ElectricLamborghiniVehicle[];
    acquisition: BusinessAcquisitionDeal;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      setLoading(true);
      const data = await anikaLamborghiniService.getPartnershipPackage();
      if (isMounted) {
        setPartnershipData(data);
        setLoading(false);
      }
    };
    load();
    return () => {
      isMounted = false;
    };
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-6xl max-h-[92vh] flex flex-col bg-slate-950 border border-purple-500/40 rounded-2xl shadow-2xl overflow-hidden">
        
        {/* Top Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-purple-500/30 bg-gradient-to-r from-purple-950/90 via-slate-950 to-black">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-400/50 flex items-center justify-center text-xl shadow-inner">
              ⚡
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-black text-white font-mono tracking-wide">
                  ANIKA INCORPORATED × AUTOMOBILI LAMBORGHINI S.P.A.
                </h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-purple-900/80 text-purple-300 border border-purple-500/40">
                  PURPLE MONSTER
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-amber-950 text-amber-300 border border-amber-500/40">
                  M&A DEALERSHIP ACQUISITION ($248M)
                </span>
              </div>
              <p className="text-xs text-slate-400">
                1,200V Electric Powertrain Architecture • Gemini 3.1 DeepMind AI Co-Pilot • Base L2 Cryptographic Title
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('lambo_seattle')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-zinc-950 font-black text-xs shadow-lg transition cursor-pointer hover:opacity-95"
              title="Direct encrypted telemetry and VIP dealer connection with Lamborghini of Seattle (13617 NE 20th St, Bellevue, WA)"
            >
              <Building2 className="w-3.5 h-3.5 text-zinc-950" />
              <span>LAMBORGHINI SEATTLE (LIVE)</span>
            </button>
            <button
              onClick={() => setActiveTab('market_floor')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-purple-600 via-pink-600 to-rose-500 text-white font-black text-xs shadow-lg transition cursor-pointer hover:opacity-95"
              title="Real-Time Market Floor Price & On-Chain Oracle for VIN #001"
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>FLOOR: $1.45M</span>
            </button>
            <button
              onClick={() => setActiveTab('graham_house_delivery')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white font-black text-xs shadow-lg transition cursor-pointer hover:opacity-95"
              title="Deliver Lamborghini & Perfect Title at 24960 51 Ave E, Graham, WA 98338"
            >
              <Truck className="w-3.5 h-3.5" />
              <span>DELIVER TO GRAHAM, WA</span>
            </button>
            <button
              onClick={() => setActiveTab('pickup_status')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 text-zinc-950 font-black text-xs shadow-lg animate-pulse transition cursor-pointer hover:from-emerald-400 hover:to-teal-400"
              title="Lamborghini Delivery & Pick-Up Readiness Status for Leonard Garcia"
            >
              <Car className="w-3.5 h-3.5" />
              <span>PICK UP TODAY</span>
            </button>
            {onOpenRemoteSignals && (
              <button
                onClick={onOpenRemoteSignals}
                className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-amber-300 transition cursor-pointer"
                title="Supercar CAN-Bus & Starlink Satellite Radar"
              >
                <Radio className="w-3.5 h-3.5" />
                <span>Remote Signals</span>
              </button>
            )}
            {onOpenBanking && (
              <button
                onClick={onOpenBanking}
                className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-emerald-300 transition cursor-pointer"
              >
                <DollarSign className="w-3.5 h-3.5" />
                <span>Treasury Sweep</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Persistent Real-Time Delivery & VIN Allocation Strip */}
        <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-[#120a1f] px-6 py-2.5 border-b border-purple-500/40 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="font-mono font-black text-white">
                VIN: <span className="text-purple-300">ZHWUL4ZF2ULA99001</span>
              </span>
            </div>
            <span className="hidden sm:inline text-slate-500">•</span>
            <span className="text-slate-300">
              Allocated: <strong className="text-white">Leonard Garcia</strong> (Chassis #001)
            </span>
            <span className="hidden sm:inline text-slate-500">•</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              STAGED & READY FOR IMMEDIATE PICK-UP TODAY
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('market_floor')}
              className="px-2.5 py-1 rounded-lg bg-emerald-600/30 hover:bg-emerald-600/50 border border-emerald-400/60 text-emerald-200 font-mono text-[11px] font-bold transition cursor-pointer flex items-center gap-1.5 shadow-sm"
              title="View Live Base L2 Floor Price Oracle for VIN #001"
            >
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              <span>Floor: $1,450,000 USD (603.00 ETH)</span>
            </button>
            <span className="text-slate-400 font-mono text-[11px]">
              Transporter ETA: <strong className="text-cyan-300">&lt; 42 Mins (Wilshire Basin)</strong>
            </span>
            <button
              type="button"
              onClick={() => setActiveTab('delivery_dashboard')}
              className="px-2.5 py-1 rounded-lg bg-purple-600/40 hover:bg-purple-600/60 border border-purple-400/60 text-white font-mono text-[11px] font-bold transition cursor-pointer"
            >
              Open VIN Matrix →
            </button>
          </div>
        </div>

        {/* Tab Navigation Navigation */}
        <div className="flex items-center gap-2 px-6 py-2.5 bg-slate-900/90 border-b border-slate-800 overflow-x-auto text-xs font-semibold">
          {[
            { id: 'lambo_seattle', label: 'Lamborghini of Seattle (Bellevue)', icon: Building2, tag: 'DIRECT LINK' },
            { id: 'market_floor', label: 'VIN #001 Market Floor & Oracle', icon: TrendingUp, tag: 'LIVE ORACLE' },
            { id: 'graham_house_delivery', label: 'Graham WA Delivery & Title', icon: Truck, tag: '24960 51 AVE E' },
            { id: 'delivery_dashboard', label: 'Delivery Status & VIN Matrix', icon: Truck, tag: 'LIVE GPS' },
            { id: 'pickup_status', label: 'Pick-Up Readiness & VIP Prompt', icon: Car, tag: 'READY TODAY' },
            { id: 'agreement', label: '1. Partnership Treaty', icon: Building2, tag: 'DGCL / S.p.A.' },
            { id: 'purple_monster', label: '2. Purple Monster Framework', icon: Cpu, tag: '1,200V AI' },
            { id: 'electric_fleet', label: '3. Electric Fleet Showroom', icon: Car, tag: '4 Models' },
            { id: 'business_acquisition', label: '4. Dealership Acquisition (M&A)', icon: Award, tag: '$248M' },
            { id: 'dispatch', label: '5. Same-Day VIP Dispatch', icon: Truck, tag: 'LOGISTICS' }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as AnikaLamboTabType)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-purple-600/30 text-white border border-purple-400/80 shadow-md'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-purple-400' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                  isActive ? 'bg-purple-950 text-purple-300' : 'bg-slate-800 text-slate-400'
                }`}>
                  {tab.tag}
                </span>
              </button>
            );
          })}
        </div>

        {toast && (
          <div className={`mx-6 mt-3 p-3 rounded-xl border flex items-center justify-between text-xs font-mono font-bold animate-in fade-in ${
            toast.type === 'success' ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300' :
            toast.type === 'error' ? 'bg-rose-950/80 border-rose-500/50 text-rose-300' :
            'bg-purple-950/80 border-purple-500/50 text-purple-300'
          }`}>
            <span>{toast.message}</span>
            <button onClick={() => setToast(null)} className="text-slate-400 hover:text-white ml-2">✕</button>
          </div>
        )}

        {/* Modal Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading || !partnershipData ? (
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-3">
              <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-xs font-mono text-purple-300">
                Loading Anika Incorporated & Automobili Lamborghini S.p.A. Treaty...
              </p>
            </div>
          ) : (
            <>
              {activeTab === 'lambo_seattle' && (
                <LamborghiniOfSeattleDirectConnection
                  onNavigateToTab={(tab) => setActiveTab(tab as AnikaLamboTabType)}
                  onOpenGrahamDelivery={() => setActiveTab('graham_house_delivery')}
                  onOpenAuditLog={onOpenAuditLog}
                  onOpenBanking={onOpenClosedLoopBanking || onOpenBanking}
                />
              )}

              {activeTab === 'market_floor' && (
                <VinMarketFloorPriceView
                  vin="ZHWUL4ZF2ULA99001"
                  onNavigateToTab={(tab) => setActiveTab(tab as AnikaLamboTabType)}
                />
              )}

              {activeTab === 'graham_house_delivery' && (
                <GrahamHouseDeliveryStatus
                  onOpenAuditLog={onOpenAuditLog}
                  onOpenClosedLoopBanking={onOpenClosedLoopBanking || onOpenBanking}
                  onOpenBasePanel={onOpenBasePanel}
                  onOpenKeys={onOpenKeys}
                  onShowToast={showToast}
                />
              )}

              {activeTab === 'delivery_dashboard' && (
                <RealTimeDeliveryVinDashboard
                  onOpenBanking={onOpenBanking}
                  onOpenKeys={onOpenKeys}
                />
              )}

              {activeTab === 'pickup_status' && (
                <LamborghiniPickUpPromptSuite />
              )}

              {activeTab === 'agreement' && (
                <PartnershipAgreementView
                  partnership={partnershipData.partnership}
                  onOpenAcquisitionTab={() => setActiveTab('business_acquisition')}
                  onOpenLawyer={onOpenLawyer}
                />
              )}

              {activeTab === 'purple_monster' && (
                <PurpleMonsterTelemetryCockpit
                  framework={partnershipData.purpleMonsterFramework}
                />
              )}

              {activeTab === 'electric_fleet' && (
                <ElectricFleetShowroom
                  fleet={partnershipData.electricFleet}
                  onSelectCar={() => setActiveTab('purple_monster')}
                  onOpenAcquisitionTab={() => setActiveTab('business_acquisition')}
                />
              )}

              {activeTab === 'business_acquisition' && (
                <BusinessAcquisitionDealHub
                  deal={partnershipData.acquisition}
                  onOpenLawyer={onOpenLawyer}
                  onOpenBanking={onOpenBanking}
                />
              )}

              {activeTab === 'dispatch' && (
                <div className="space-y-6 text-slate-100">
                  <div className="p-6 rounded-2xl bg-gradient-to-r from-purple-950/70 via-slate-900 to-black border border-purple-500/40">
                    <div className="flex items-center gap-3 mb-2">
                      <Truck className="w-6 h-6 text-purple-400" />
                      <h3 className="text-lg font-black text-white font-mono">
                        SAME-DAY VIP ENCLOSED HYDRAULIC TRANSPORTER LOGISTICS
                      </h3>
                    </div>
                    <p className="text-xs text-slate-300">
                      Guaranteed white-glove same-day delivery or private airport tarmac handover for all Anika Incorporated electric fleet acquisitions.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="p-5 bg-slate-900/90 border border-purple-500/30 rounded-xl space-y-3 text-xs">
                      <h4 className="font-bold text-purple-300 font-mono flex items-center gap-2">
                        <Radio className="w-4 h-4 text-emerald-400" />
                        STARLINK SATELLITE TRANSPORTER TRACKING
                      </h4>
                      <div className="flex justify-between py-1 border-b border-slate-800">
                        <span className="text-slate-400">Carrier Unit:</span>
                        <span className="font-mono text-white">VIP-HYDRAULIC-RIG #884</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-800">
                        <span className="text-slate-400">Current Coordinates:</span>
                        <span className="font-mono text-cyan-300">34.0736° N, 118.4004° W (Wilshire Blvd)</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-800">
                        <span className="text-slate-400">Dispatch Window:</span>
                        <span className="font-mono text-emerald-400">TODAY &lt; 2 HOURS</span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span className="text-slate-400">Security Escort:</span>
                        <span className="text-slate-300">Armed Enclave Escort Included</span>
                      </div>
                    </div>

                    <div className="p-5 bg-slate-900/90 border border-amber-500/30 rounded-xl space-y-3 text-xs">
                      <h4 className="font-bold text-amber-300 font-mono flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-amber-400" />
                        DIGITAL TITLE & FRE 902(14) NOTARIZATION
                      </h4>
                      <div className="flex justify-between py-1 border-b border-slate-800">
                        <span className="text-slate-400">Base L2 Contract:</span>
                        <span className="font-mono text-cyan-300 truncate max-w-[200px]">0x4A73B908e2dC2b678788915EbE7915F78DaF9948</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-800">
                        <span className="text-slate-400">Electronic Bill of Sale:</span>
                        <span className="font-mono text-emerald-400">BOS-2026-ANIKA-LAMBO-001</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-800">
                        <span className="text-slate-400">Odometer DMV Attestation:</span>
                        <span className="font-mono text-white">12 Delivery Miles (Factory Tested)</span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span className="text-slate-400">Concierge Hotlines:</span>
                        <span className="text-purple-300 font-mono">+1 (800) 555-ANIKA (VIP Desk)</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

      </div>
    </div>
  );
};
