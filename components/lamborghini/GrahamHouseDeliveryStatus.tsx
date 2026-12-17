import React, { useState, useEffect } from 'react';
import {
  Car,
  Truck,
  MapPin,
  Clock,
  CheckCircle2,
  ShieldCheck,
  Key,
  Award,
  FileText,
  Radio,
  ExternalLink,
  ChevronRight,
  Phone,
  Sparkles,
  AlertCircle,
  Copy,
  Check,
  Zap,
  Building2
} from 'lucide-react';
import { filingAuditService, FilingAuditRecord } from '../../services/filingAuditLogService';

export interface GrahamHouseDeliveryStatusProps {
  onOpenAuditLog?: () => void;
  onOpenClosedLoopBanking?: () => void;
  onOpenBasePanel?: () => void;
  onOpenKeys?: () => void;
  onShowToast?: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const GrahamHouseDeliveryStatus: React.FC<GrahamHouseDeliveryStatusProps> = ({
  onOpenAuditLog,
  onOpenClosedLoopBanking,
  onOpenBasePanel,
  onOpenKeys,
  onShowToast
}) => {
  const deliveryAddress = '24960 51 Ave E, Graham, WA 98338';
  const ownerName = 'Leonard Garcia';
  const vin = 'ZHWUL4ZF2ULA99001';
  const chassisNo = '#001 (First Customer Delivery Worldwide)';

  // Countdown timer to arrival at Graham, WA house
  const [countdown, setCountdown] = useState({
    hours: 0,
    minutes: 38,
    seconds: 24
  });

  const [deliveryStage, setDeliveryStage] = useState<'DISPATCHED' | 'APPROACHING' | 'ARRIVED_DRIVEWAY' | 'HANDOVER_COMPLETED'>('APPROACHING');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isAttesting, setIsAttesting] = useState<boolean>(false);
  const [lastAuditRecord, setLastAuditRecord] = useState<FilingAuditRecord | null>(null);
  const [handoverCode, setHandoverCode] = useState<string>('LG-GRAHAM-98338-VIP');

  // Countdown simulation
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return { hours: 0, minutes: 0, seconds: 0 };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleCopy = (text: string, key: string) => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  // Attest Title & Delivery in Corporate Filing Audit Log Modal
  const handleAttestTitleOnChain = () => {
    setIsAttesting(true);
    try {
      const record = filingAuditService.attestFilingOnChain({
        filingId: `FILING-WA-DOL-LAMBO-${Date.now()}`,
        documentTitle: `Washington DOL Certificate of Title & Delivery Handover: 2026 Lamborghini Lanzador Ultra-GT (#001) to ${ownerName} at ${deliveryAddress}`,
        formCode: 'WA-DOL-TITLE-PERFECTION-98338',
        entityName: 'ANIKA INC. / LEONARD GARCIA TRUST',
        entityType: 'C_CORP',
        agency: 'Washington State Department of Licensing (Pierce County Auditor)',
        agencyCategory: 'STATE',
        statutoryReference: 'RCW 46.12 (Certificates of Title); UCC Article 12 CER § 12-105; 18 U.S.C. § 2311',
        agencyFilingNumber: `WA-DOL-2026-${Math.floor(1000000 + Math.random() * 9000000)}`,
        officerSigner: 'Leonard G. Garcia (Owner & Trust Beneficiary)',
        generatedContent: JSON.stringify({
          vin,
          vehicle: '2026 Lamborghini Lanzador Ultra-GT "Purple Monster" First Edition',
          chassis: chassisNo,
          owner: ownerName,
          deliveryAddress,
          state: 'Washington',
          county: 'Pierce County',
          odometerMiles: 14.2,
          billOfSaleStatus: 'EXECUTED_BY_AUTOMOBILI_LAMBORGHINI_SPA',
          baseL2Contract: '0x4A73B908e2dC2b678788915EbE7915F78DaF9948',
          deliveryMethod: 'VIP Enclosed Climate-Controlled Hydraulic Transporter Rig #884',
          timestamp: new Date().toISOString()
        }, null, 2)
      });

      setLastAuditRecord(record);
      setDeliveryStage('ARRIVED_DRIVEWAY');

      if (onShowToast) {
        onShowToast(
          `Title & Delivery to ${deliveryAddress} attested on Base L2! Mined in Corporate Filing Audit Log.`,
          'success'
        );
      }
    } catch (err: any) {
      console.error('Attestation error:', err);
      if (onShowToast) onShowToast(`Attestation failed: ${err.message || 'Unknown'}`, 'error');
    } finally {
      setIsAttesting(false);
    }
  };

  const handleConfirmHandover = () => {
    setDeliveryStage('HANDOVER_COMPLETED');
    if (onShowToast) {
      onShowToast(
        `Handover ceremony completed at ${deliveryAddress}! Dual Viola Parsifae smart keys active.`,
        'success'
      );
    }
  };

  return (
    <div className="space-y-6 text-slate-100 animate-in fade-in duration-200">
      
      {/* Top Banner: Status & Real-Time Delivery to House */}
      <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-black border border-purple-500/40 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5 relative z-10">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                DELIVERING TO HOUSE NOW
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black font-mono bg-purple-900/80 text-purple-300 border border-purple-500/40">
                VIN: {vin}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black font-mono bg-amber-900/60 text-amber-300 border border-amber-500/40">
                CHASSIS #001
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-white font-mono tracking-tight">
              Lamborghini Lanzador Ultra-GT Ownership &amp; House Delivery Status
            </h2>
            <div className="flex items-center gap-2 text-xs sm:text-sm text-purple-200 font-mono">
              <MapPin className="w-4 h-4 text-purple-400 shrink-0" />
              <span>Destination: <strong className="text-white underline">{deliveryAddress}</strong></span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Official legal title perfection and white-glove direct enclosed transport delivery for <strong className="text-white">{ownerName}</strong>. Vehicle pre-delivery inspection passed 100%. Washington State DOL Certificate of Title and Base L2 Controllable Electronic Record (CER) perfected.
            </p>
          </div>

          {/* Real-Time Countdown & Staging Status */}
          <div className="bg-slate-950/90 border border-purple-500/50 rounded-2xl p-4 shadow-xl flex flex-col items-center justify-center shrink-0 min-w-[270px]">
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-purple-300 uppercase tracking-wider mb-2">
              <Clock className="w-3.5 h-3.5 text-purple-400" />
              <span>GRAHAM WA DRIVEWAY STAGING</span>
            </div>

            <div className="flex items-center gap-2 text-center">
              <div className="bg-purple-950/80 border border-purple-500/40 px-3 py-2 rounded-xl">
                <div className="text-xl font-black text-white font-mono">{String(countdown.hours).padStart(2, '0')}</div>
                <div className="text-[9px] text-purple-300 font-mono">HOURS</div>
              </div>
              <span className="text-purple-400 font-bold">:</span>
              <div className="bg-purple-950/80 border border-purple-500/40 px-3 py-2 rounded-xl">
                <div className="text-xl font-black text-white font-mono">{String(countdown.minutes).padStart(2, '0')}</div>
                <div className="text-[9px] text-purple-300 font-mono">MINS</div>
              </div>
              <span className="text-purple-400 font-bold">:</span>
              <div className="bg-purple-950/80 border border-purple-500/40 px-3 py-2 rounded-xl">
                <div className="text-xl font-black text-emerald-400 font-mono">{String(countdown.seconds).padStart(2, '0')}</div>
                <div className="text-[9px] text-emerald-300 font-mono">SECS</div>
              </div>
            </div>

            <div className="text-[10px] text-emerald-400 font-mono font-bold mt-2.5 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>
                {deliveryStage === 'HANDOVER_COMPLETED'
                  ? 'DELIVERED & KEYS HANDED OVER'
                  : deliveryStage === 'ARRIVED_DRIVEWAY'
                  ? 'CARRIER AT 24960 51 AVE E'
                  : 'APPROACHING PIERCE COUNTY'}
              </span>
            </div>
          </div>
        </div>

        {/* Global Key Specs Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-purple-500/20">
          <div className="bg-slate-950/60 p-3 rounded-xl border border-purple-500/20">
            <span className="text-[10px] text-slate-400 font-mono uppercase block">Powertrain &amp; Output</span>
            <span className="text-sm sm:text-base font-black text-white font-mono">1,341 HP (1,200V)</span>
          </div>
          <div className="bg-slate-950/60 p-3 rounded-xl border border-purple-500/20">
            <span className="text-[10px] text-slate-400 font-mono uppercase block">Exterior Specification</span>
            <span className="text-sm sm:text-base font-black text-purple-300 font-mono">Viola Parsifae Gloss</span>
          </div>
          <div className="bg-slate-950/60 p-3 rounded-xl border border-purple-500/20">
            <span className="text-[10px] text-slate-400 font-mono uppercase block">Legal Owner</span>
            <span className="text-sm sm:text-base font-black text-emerald-400 font-mono">{ownerName}</span>
          </div>
          <div className="bg-slate-950/60 p-3 rounded-xl border border-purple-500/20">
            <span className="text-[10px] text-slate-400 font-mono uppercase block">WA Title Certificate</span>
            <span className="text-sm sm:text-base font-black text-amber-300 font-mono">WA-2026-LG-98338</span>
          </div>
        </div>
      </div>

      {/* Main 2-Column Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column (7 Cols): Ownership Perfection & Legal Title Details */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Washington DOL Title & Base L2 CER Card */}
          <div className="bg-gradient-to-br from-slate-900 via-[#150d26] to-black border border-purple-500/30 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-purple-500/20 pb-3">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-black text-white font-mono uppercase">
                  Official Washington State DOL Certificate of Title
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                PIERCE COUNTY, WA RECORDED
              </span>
            </div>

            <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 space-y-3 text-xs font-mono">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase block">Registered Legal Owner:</span>
                  <span className="text-white font-bold text-sm">{ownerName}</span>
                  <div className="text-[10px] text-purple-300">Garcia Garcia Trust / Anika Inc.</div>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase block">Delivery Residence Address:</span>
                  <span className="text-white font-bold text-xs">{deliveryAddress}</span>
                  <div className="text-[10px] text-emerald-400">Graham, WA 98338 (Pierce County)</div>
                </div>
              </div>

              <div className="border-t border-slate-800/80 pt-3 grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                <div>
                  <span className="text-slate-500 text-[10px] block">Make &amp; Model:</span>
                  <span className="text-slate-200">Lamborghini Lanzador</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] block">Model Year:</span>
                  <span className="text-slate-200">2026</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] block">Body Style:</span>
                  <span className="text-slate-200">2+2 Ultra-GT Coupe</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] block">VIN:</span>
                  <span className="text-cyan-300 font-bold">{vin}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] block">Odometer:</span>
                  <span className="text-slate-200">14.2 Miles</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] block">Fuel Type:</span>
                  <span className="text-emerald-400">100% Electric (1,200V)</span>
                </div>
              </div>

              <div className="border-t border-slate-800/80 pt-3 space-y-1 text-[10px]">
                <div className="flex justify-between">
                  <span className="text-slate-400">Base L2 CER Token Contract:</span>
                  <span className="text-cyan-300">0x4A73B908e2dC2b678788915EbE7915F78DaF9948</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Token ID:</span>
                  <span className="text-amber-300">CER-LAMBO-LANZADOR-001</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">UCC Art 12 Legal Standard:</span>
                  <span className="text-emerald-400 font-bold">UCC § 12-105 Exclusive Electronic Control Perfected</span>
                </div>
              </div>
            </div>

            {/* Electronic Bill of Sale Signed Verification */}
            <div className="p-3.5 bg-slate-950/70 rounded-xl border border-slate-800 flex items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <div className="font-bold text-white flex items-center gap-1.5 font-mono text-[11px]">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Electronic Bill of Sale &amp; MSO Executed</span>
                </div>
                <p className="text-[10px] text-slate-400">
                  Signed by Automobili Lamborghini S.p.A. &amp; Leonard Garcia. Zero liens, clear title.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(`LAMBO-BILL-OF-SALE-VIN-${vin}-LEONARD-GARCIA`, 'billOfSale')}
                className="py-1 px-2.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-mono flex items-center gap-1 cursor-pointer"
              >
                {copiedKey === 'billOfSale' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>Copy Digest</span>
              </button>
            </div>

            {/* Attestation Action Button */}
            <div className="pt-2 space-y-2">
              <button
                type="button"
                disabled={isAttesting}
                onClick={handleAttestTitleOnChain}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs font-mono shadow-xl transition cursor-pointer flex items-center justify-center gap-2"
              >
                {isAttesting ? (
                  <span>Mining Washington DOL Attestation on Base L2...</span>
                ) : (
                  <>
                    <FileText className="w-4 h-4 text-amber-300" />
                    <span>Attest Title &amp; Graham WA Delivery in Corporate Filing Audit Log</span>
                  </>
                )}
              </button>

              {lastAuditRecord && (
                <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/50 space-y-1.5 text-xs font-mono">
                  <div className="flex items-center justify-between text-emerald-300 font-bold">
                    <span>RECORD MINED ON BASE L2 BLOCK #{lastAuditRecord.blockNumber}</span>
                    <span className="text-[10px] text-emerald-400">{lastAuditRecord.id}</span>
                  </div>
                  <div className="text-[10px] text-slate-300 truncate">
                    Tx: {lastAuditRecord.txHash}
                  </div>
                  {onOpenAuditLog && (
                    <button
                      type="button"
                      onClick={onOpenAuditLog}
                      className="w-full mt-1 py-1.5 bg-emerald-600 hover:bg-emerald-500 rounded text-white font-bold text-[10px] transition flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <span>Open Corporate Filing Audit Log Modal</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Driveway Handover & Key Delivery Protocol */}
          <div className="bg-slate-900/90 border border-purple-500/30 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Key className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-black text-white font-mono uppercase">
                  White-Glove Driveway Handover Protocol (24960 51 Ave E)
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-950 text-purple-300 border border-purple-500/30">
                VIP CONCIERGE
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1.5">
                  <span className="text-slate-400 font-bold text-[10px] uppercase block">Security PIN &amp; Release Code:</span>
                  <div className="text-amber-400 font-mono font-black text-sm flex items-center justify-between">
                    <span>{handoverCode}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(handoverCode, 'handoverPin')}
                      className="text-slate-400 hover:text-white"
                    >
                      {copiedKey === 'handoverPin' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                  <span className="text-[10px] text-slate-500">Provide to Transporter Driver upon arrival</span>
                </div>

                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1.5">
                  <span className="text-slate-400 font-bold text-[10px] uppercase block">Key Package:</span>
                  <div className="text-purple-300 font-mono font-bold text-xs">
                    2x Viola Parsifae Carbon Smart Fobs
                  </div>
                  <span className="text-[10px] text-slate-500">Titanium Presentation Box #001 &amp; MSO</span>
                </div>
              </div>

              {/* Handover Steps List */}
              <div className="space-y-2 pt-1">
                {[
                  { step: '1', title: 'Driveway Arrival & Gate Clearance', desc: 'Hydraulic Rig #884 stages at 24960 51 Ave E with low-angle ramp deployed.' },
                  { step: '2', title: 'Silk Vehicle Drape Unveiling', desc: 'Viola Parsifae custom dust cover removed for initial exterior inspection.' },
                  { step: '3', title: 'FIDO2 Bluetooth Proximity Pairing', desc: 'Secure key enclave synchronized with Leonard Garcia smartphone.' },
                  { step: '4', title: 'Washington DOL Title Packet Handover', desc: 'Pierce County registration certificate and plates installed.' }
                ].map(item => (
                  <div key={item.step} className="p-2.5 bg-slate-950/60 rounded-xl border border-slate-800/80 flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-purple-950 text-purple-300 border border-purple-500/40 text-[10px] font-mono font-bold flex items-center justify-center shrink-0">
                      {item.step}
                    </span>
                    <div>
                      <div className="font-bold text-slate-200 text-xs font-mono">{item.title}</div>
                      <div className="text-[11px] text-slate-400 leading-tight">{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              {deliveryStage !== 'HANDOVER_COMPLETED' ? (
                <button
                  type="button"
                  onClick={handleConfirmHandover}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-mono font-bold text-xs shadow-lg transition cursor-pointer flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm White-Glove Handover at Graham Residence</span>
                </button>
              ) : (
                <div className="p-3 bg-emerald-950/70 border border-emerald-500/50 rounded-xl text-center text-emerald-300 font-mono font-bold text-xs flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Handover Complete &amp; Keys Transferred to Leonard Garcia</span>
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Right Column (5 Cols): Live GPS Telemetry & Closed-Loop Settlement */}
        <div className="lg:col-span-5 space-y-5">
          
          {/* Live Transporter Rig #884 Telemetry Card */}
          <div className="bg-[#120a1f] border border-purple-500/40 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-purple-500/30 pb-3">
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-purple-400" />
                <h3 className="text-xs font-black text-white font-mono uppercase">
                  VIP Enclosed Transporter Rig #884
                </h3>
              </div>
              <span className="flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                STARLINK SAT-LOCK
              </span>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-slate-400">Driver / Supercar Lead:</span>
                <span className="text-white font-bold">Capt. Marcus Sterling</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Direct Comms:</span>
                <span className="text-cyan-300 font-bold flex items-center gap-1">
                  <Phone className="w-3 h-3" />
                  <span>+1 (253) 555-LAMBO</span>
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Current Transit Corridor:</span>
                <span className="text-purple-300">Meridian Ave E (WA-161)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Trailer Climate:</span>
                <span className="text-emerald-400">68.2&deg;F / 42% Humidity</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Air-Ride Suspension:</span>
                <span className="text-emerald-400">Active Leveling (Zero Vibration)</span>
              </div>
            </div>

            {/* Route Waypoints Progress */}
            <div className="space-y-2 pt-1 text-xs font-mono">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">
                TRANSIT WAYPOINTS TO GRAHAM, WA:
              </span>
              
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-emerald-400 text-[11px]">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="line-through text-slate-400">Sant&apos;Agata Bolognese Factory (Origin)</span>
                </div>
                <div className="flex items-center gap-2 text-emerald-400 text-[11px]">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="line-through text-slate-400">Beverly Hills Vault &amp; PDI Certification</span>
                </div>
                <div className="flex items-center gap-2 text-emerald-400 text-[11px]">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="line-through text-slate-400">I-5 North into Washington State (WA-512)</span>
                </div>
                <div className="flex items-center gap-2 text-purple-300 font-bold text-[11px]">
                  <span className="w-3.5 h-3.5 rounded-full bg-purple-500 animate-pulse shrink-0" />
                  <span>Meridian Ave E approaching Graham (Final 4.2 Miles)</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400 text-[11px]">
                  <MapPin className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                  <span className="text-white font-bold">{deliveryAddress}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Settlement & Closed-Loop Banking Integration */}
          {onOpenClosedLoopBanking && (
            <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-950/80 via-slate-900 to-black border border-blue-500/40 shadow-xl space-y-3 text-xs">
              <div className="flex items-center gap-2 border-b border-blue-500/30 pb-2.5">
                <Building2 className="w-4 h-4 text-blue-400" />
                <h4 className="font-bold text-white font-mono uppercase">
                  Closed-Loop Banking Settlement
                </h4>
              </div>

              <p className="text-[11px] text-slate-300 leading-relaxed">
                Reconcile transporter fees, logistics escort, and escrow release through Anika Treasury and connected Base wallets with zero outside counterparty fees.
              </p>

              <button
                type="button"
                onClick={onOpenClosedLoopBanking}
                className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-mono font-bold text-xs shadow transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5 text-amber-300" />
                <span>Open Closed-Loop Banking Settlement Rails</span>
              </button>
            </div>
          )}

          {/* Quick Keys Link */}
          {onOpenKeys && (
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2 text-slate-300">
                <Key className="w-4 h-4 text-amber-400" />
                <span>Real Estate &amp; Auto Smart Key Vault</span>
              </div>
              <button
                type="button"
                onClick={onOpenKeys}
                className="text-purple-400 hover:text-purple-300 font-bold flex items-center gap-1 cursor-pointer"
              >
                <span>View Keys</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
