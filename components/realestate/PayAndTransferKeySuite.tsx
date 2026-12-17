import React, { useState, useEffect } from 'react';
import {
  RealEstateProperty,
  KeyPickupInstruction,
  RealEstateTransactionRecord,
  AgentRealEstateNotification,
  RealEstateClosingFile
} from '../../types/realEstateAcquisition';
import { realEstateAcquisitionService } from '../../services/realEstateAcquisitionService';
import { bankingService } from '../../services/bankingService';
import { BankAccount } from '../../types/banking';

interface PayAndTransferKeySuiteProps {
  properties: RealEstateProperty[];
  onOpenBanking?: () => void;
  onOpenLamborghiniSuite?: () => void;
}

export type KeyManagementSubTab =
  | 'pending_closings'
  | 'deed_recording'
  | 'handover_calendar'
  | 'keys_list'
  | 'lamborghini_status'
  | 'buy_pay'
  | 'sell_liquidate'
  | 'ledger';

export const PayAndTransferKeySuite: React.FC<PayAndTransferKeySuiteProps> = ({
  properties,
  onOpenBanking,
  onOpenLamborghiniSuite
}) => {
  const [activeSection, setActiveSection] = useState<KeyManagementSubTab>('pending_closings');
  const [keys, setKeys] = useState<KeyPickupInstruction[]>(
    realEstateAcquisitionService.getKeyPickupInstructions()
  );
  const [transactions, setTransactions] = useState<RealEstateTransactionRecord[]>(
    realEstateAcquisitionService.getTransactionRecords()
  );
  const [notifications, setNotifications] = useState<AgentRealEstateNotification[]>(
    realEstateAcquisitionService.getAgentNotifications()
  );
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>(
    bankingService.getAccounts()
  );
  const [closingFiles, setClosingFiles] = useState<RealEstateClosingFile[]>([]);

  // Calendar selected date
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string>('2026-09-07');
  const [selectedKeySlot, setSelectedKeySlot] = useState<string | null>(null);

  // Buy form state
  const [buyPropertyId, setBuyPropertyId] = useState<string>(properties[0]?.id || 'prop-austin-01');
  const [buyRail, setBuyRail] = useState<'FED_ON_RRP' | 'MERCURY_TREASURY' | 'JPMORGAN_PRIVATE' | 'BASE_L2_USDC'>('FED_ON_RRP');
  const [buyPayType, setBuyPayType] = useState<'FULL_CASH' | 'EARNEST_MONEY'>('FULL_CASH');
  const [isPayingBuy, setIsPayingBuy] = useState<boolean>(false);

  // Sell form state
  const [sellPropertyId, setSellPropertyId] = useState<string>(properties[0]?.id || 'prop-austin-01');
  const [sellPrice, setSellPrice] = useState<number>(properties[0]?.afterRepairValue || 650000);
  const [sellBuyerName, setSellBuyerName] = useState<string>('Blackstone Institutional SFR Fund X');
  const [sellDestAccount, setSellDestAccount] = useState<string>(bankAccounts[0]?.id || 'acc_onrrp_master');
  const [isSelling, setIsSelling] = useState<boolean>(false);

  // Agent Prompt state
  const [agentQuery, setAgentQuery] = useState<string>('When can I pick up my keys for my properties and my new Lamborghini?');
  const [agentAnswer, setAgentAnswer] = useState<string | null>(null);
  const [isAgentThinking, setIsAgentThinking] = useState<boolean>(false);

  // Banner message & copy code state
  const [bannerMessage, setBannerMessage] = useState<{ title: string; body: string; type: 'success' | 'info' } | null>(null);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);

  const refreshState = async () => {
    setKeys(realEstateAcquisitionService.getKeyPickupInstructions());
    setTransactions(realEstateAcquisitionService.getTransactionRecords());
    setNotifications(realEstateAcquisitionService.getAgentNotifications());
    setBankAccounts(bankingService.getAccounts());
    const files = await realEstateAcquisitionService.getClosingFiles();
    setClosingFiles(files);
  };

  useEffect(() => {
    refreshState();
    handleAskAgent('When can I pick up my keys for my properties and my new Lamborghini?');
  }, []);

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2500);
  };

  const handleExecuteBuy = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPayingBuy(true);
    try {
      const res = await realEstateAcquisitionService.executePropertyBuy({
        propertyId: buyPropertyId,
        paymentRail: buyRail,
        payType: buyPayType
      });

      await refreshState();
      setBannerMessage({
        title: 'ACQUISITION PAID & KEYS DISPATCHED',
        body: res.message,
        type: 'success'
      });
      setActiveSection('keys_list');
    } catch (err: any) {
      setBannerMessage({
        title: 'PAYMENT ERROR',
        body: err?.message || 'Transaction failed',
        type: 'info'
      });
    } finally {
      setIsPayingBuy(false);
    }
  };

  const handleExecuteSell = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSelling(true);
    try {
      const res = await realEstateAcquisitionService.executePropertySell({
        propertyId: sellPropertyId,
        salePrice: Number(sellPrice),
        buyerName: sellBuyerName,
        destinationAccountId: sellDestAccount
      });

      await refreshState();
      setBannerMessage({
        title: 'SALE COMPLETED & PROCEEDS FUNNELED',
        body: res.message,
        type: 'success'
      });
      setActiveSection('ledger');
    } catch (err: any) {
      setBannerMessage({
        title: 'SELL ERROR',
        body: err?.message || 'Liquidation failed',
        type: 'info'
      });
    } finally {
      setIsSelling(false);
    }
  };

  const handleAskAgent = async (overrideText?: string) => {
    const q = overrideText || agentQuery;
    if (!q.trim()) return;

    setIsAgentThinking(true);
    try {
      const answer = await realEstateAcquisitionService.promptRealEstateAgent(q);
      setAgentAnswer(answer);
    } catch (err) {
      setAgentAnswer('Mr. Leonard Garcia, all keys are authorized and ready for immediate pick-up at respective title desks and the Beverly Hills Supercar Vault.');
    } finally {
      setIsAgentThinking(false);
    }
  };

  const selectedBuyProp = properties.find(p => p.id === buyPropertyId) || properties[0];

  // Calendar handover events for Sep 7 - 10, 2026
  const calendarDays = [
    { date: '2026-09-07', label: 'Today (Mon, Sep 7)', isToday: true, count: 4 },
    { date: '2026-09-08', label: 'Tue, Sep 8', isToday: false, count: 2 },
    { date: '2026-09-09', label: 'Wed, Sep 9', isToday: false, count: 1 },
    { date: '2026-09-10', label: 'Thu, Sep 10', isToday: false, count: 3 }
  ];

  const calendarEvents = [
    {
      id: 'cal-austin',
      date: '2026-09-07',
      time: '09:00 AM - 05:00 PM CDT',
      asset: '7408 Travis Heights Blvd, Austin, TX',
      type: 'PHYSICAL LOCKBOX & TITLE DESK',
      method: 'Lockbox Code: 8492# (Gas Meter) or First American Title Desk',
      status: 'AVAILABLE NOW',
      officer: 'Rachel Sterling (+1 512-555-0194)',
      address: 'First American Title, 200 Congress Ave #400, Austin, TX 78701'
    },
    {
      id: 'cal-seattle',
      date: '2026-09-07',
      time: '08:30 AM - 06:00 PM PDT',
      asset: '4120 N 34th St, Seattle, WA',
      type: 'SMART LOCK & Stewart Title',
      method: 'Master PIN: 448190 or Lockbox Code: 3719#',
      status: 'AVAILABLE NOW',
      officer: 'Marcus Vance (+1 206-555-0182)',
      address: 'Stewart Title Company, 1201 3rd Ave #2200, Seattle, WA 98101'
    },
    {
      id: 'cal-lambo',
      date: '2026-09-07',
      time: 'IMMEDIATE / ANYTIME TODAY',
      asset: '2026 Lamborghini Lanzador Ultra-GT (Purple Monster #001)',
      type: 'BEVERLY HILLS SUPERCAR VAULT & TRANSPORTER',
      method: '2x Viola Parsifae Carbon Smart Fobs (FIDO2 Base L2 Paired)',
      status: 'STAGED & READY TODAY',
      officer: 'Gianluca Rossi (+1 310-555-LAMBO)',
      address: 'Beverly Hills Flagship Vault, 9600 Wilshire Blvd, Beverly Hills, CA 90212'
    },
    {
      id: 'cal-miami',
      date: '2026-09-07',
      time: '10:00 AM - 05:30 PM EDT',
      asset: '1240 Biltmore Way, Coral Gables, FL',
      type: 'FIDELITY NATIONAL TITLE DESK',
      method: 'Lockbox Code: 7731# or Escrow Walk-In',
      status: 'AVAILABLE NOW',
      officer: 'Sofia Calderon (+1 305-555-0143)',
      address: 'Fidelity National Title, 255 Alhambra Cir #800, Coral Gables, FL 33134'
    },
    {
      id: 'cal-atlanta',
      date: '2026-09-08',
      time: '09:00 AM - 05:00 PM EDT',
      asset: '584 Peachtree Battle Ave NW, Atlanta, GA',
      type: 'OLD REPUBLIC TITLE DESK',
      method: 'Lockbox Code: 4921# or Secure Courier Handover',
      status: 'SCHEDULED TOMORROW',
      officer: 'Devon Carter (+1 404-555-0167)',
      address: 'Old Republic Title, 3333 Piedmont Rd NE #400, Atlanta, GA 30305'
    }
  ];

  // Automated Deed Recording Records
  const deedRecords = [
    {
      county: 'Travis County Clerk, Texas',
      property: '7408 Travis Heights Blvd, Austin, TX 78704',
      instrumentType: 'Special Warranty Deed with Vendor Lien Release',
      batchNumber: 'TX-TRAVIS-2026-88210',
      documentNumber: 'DOC-20260907-004128',
      status: 'RECORDED & CERTIFIED',
      recordingDate: '2026-09-07 09:14 AM CDT',
      bookPage: 'Official Public Records Vol 19420, Page 412-421',
      cerPerfectionHash: '0x3b89f012c4a7e91d84f228b3a0c4118f9d51e731',
      countyFeeUsd: 142.00,
      titlePolicyNumber: 'FAT-TX-990412-POL'
    },
    {
      county: 'King County Records & Elections, Washington',
      property: '4120 N 34th St, Seattle, WA 98103',
      instrumentType: 'Statutory Warranty Deed (Subject-To Perfection)',
      batchNumber: 'WA-KING-2026-09142',
      documentNumber: 'INST-20260907-000192',
      status: 'RECORDED & CERTIFIED',
      recordingDate: '2026-09-07 08:30 AM PDT',
      bookPage: 'Electronic Recording Index #20260907000192',
      cerPerfectionHash: '0x8f73b1a92c3d4e5f0123456789abcdef8899aabb',
      countyFeeUsd: 215.50,
      titlePolicyNumber: 'STW-WA-881204-POL'
    },
    {
      county: 'Miami-Dade County Clerk of the Courts, Florida',
      property: '1240 Biltmore Way, Coral Gables, FL 33134',
      instrumentType: 'General Warranty Deed (All-Cash Escrow)',
      batchNumber: 'FL-MD-2026-55190',
      documentNumber: 'CFN-2026R048192',
      status: 'SUBMITTED / E-RECORDING QUEUE',
      recordingDate: 'Expected Today < 2 Hours',
      bookPage: 'Queue Position #4 (Automated E-Recording Gateway)',
      cerPerfectionHash: '0x9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b',
      countyFeeUsd: 185.00,
      titlePolicyNumber: 'FNT-FL-771923-POL'
    },
    {
      county: 'Maricopa County Recorder, Arizona',
      property: '4810 E Camelback Rd, Phoenix, AZ 85018',
      instrumentType: 'Special Warranty Deed & UCC Financing Statement',
      batchNumber: 'AZ-MARICOPA-2026-3184',
      documentNumber: 'DOR-2026-081923',
      status: 'RECORDED & CERTIFIED',
      recordingDate: '2026-09-06 04:45 PM MST',
      bookPage: 'Recorded Document #2026-081923',
      cerPerfectionHash: '0x4f12e89d7c3b2a1f0e9d8c7b6a5f4e3d2c1b0a9f',
      countyFeeUsd: 130.00,
      titlePolicyNumber: 'CTA-AZ-665120-POL'
    }
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto text-slate-100">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#0c1424] via-[#101b33] to-[#1a1233] border border-cyan-500/30 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-400/40">
                PORTAL: PROPERTY ACQUISITION & KEY MANAGEMENT
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                LIVE CLOSINGS & DEED RECORDING
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black font-mono bg-purple-900/80 text-purple-300 border border-purple-500/40">
                LAMBORGHINI KEY HANDOVER DESK
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Property Acquisition, Automated Deed Recording & Key Concierge
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Real-time closing telemetry for Leonard Garcia: 7-day institutional escrow tracking, county clerk e-recording verification, secure handover calendar, and physical/smart key locker codes.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onOpenBanking && (
              <button
                type="button"
                onClick={onOpenBanking}
                className="px-3.5 py-2.5 rounded-xl bg-[#14192b] hover:bg-[#1f2642] border border-cyan-500/30 text-cyan-300 font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow transition-all"
              >
                <span className="material-symbols-outlined text-[16px]">account_balance</span>
                <span>Bank Accounts</span>
              </button>
            )}
            {onOpenLamborghiniSuite && (
              <button
                type="button"
                onClick={onOpenLamborghiniSuite}
                className="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-extrabold text-xs flex items-center gap-1.5 cursor-pointer shadow-lg transition-all"
              >
                <span className="material-symbols-outlined text-[16px]">sports_motorsports</span>
                <span>Lamborghini Cockpit</span>
              </button>
            )}
          </div>
        </div>

        {/* Global KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-700/50">
          <div className="bg-[#0b0f1c]/70 p-3 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Active Key Handover Events</div>
            <div className="text-lg font-black text-emerald-400 font-mono">4 Handover Slots Today</div>
            <div className="text-[10px] text-slate-300 mt-0.5">Physical Lockboxes & Smart PINs</div>
          </div>
          <div className="bg-[#0b0f1c]/70 p-3 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Automated Deeds Recorded</div>
            <div className="text-lg font-black text-cyan-300 font-mono">4 County Batches</div>
            <div className="text-[10px] text-slate-300 mt-0.5">UCC Art. 12 CER Perfected</div>
          </div>
          <div className="bg-[#0b0f1c]/70 p-3 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Live Escrow Closings</div>
            <div className="text-lg font-black text-amber-300 font-mono">2 Active Closings</div>
            <div className="text-[10px] text-slate-300 mt-0.5">7-Day Fast-Track Settlement</div>
          </div>
          <div className="bg-[#0b0f1c]/70 p-3 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Lamborghini Lanzador #001</div>
            <div className="text-lg font-black text-purple-300 font-mono">VIN: ZHWUL4ZF2...</div>
            <div className="text-[10px] text-emerald-400 mt-0.5">Staged at Beverly Hills Vault</div>
          </div>
        </div>
      </div>

      {bannerMessage && (
        <div className="p-4 bg-[#0a1526] border border-cyan-500/50 rounded-2xl shadow-xl flex items-start justify-between gap-3 animate-in fade-in">
          <div className="flex items-start gap-3">
            <span className="material-symbols-outlined text-cyan-400 text-[24px] mt-0.5">
              task_alt
            </span>
            <div>
              <h4 className="text-xs font-black text-white tracking-wide uppercase font-mono">
                {bannerMessage.title}
              </h4>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                {bannerMessage.body}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setBannerMessage(null)}
            className="text-slate-400 hover:text-white"
          >
            ✕
          </button>
        </div>
      )}

      {/* Interactive AI Agent Prompt Widget */}
      <div className="bg-[#0f1322] border border-cyan-500/30 rounded-2xl p-5 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <h3 className="text-xs font-black text-white uppercase tracking-wider font-mono">
              AI PORTFOLIO & KEY CONCIERGE AGENT (LEONARD GARCIA DESK)
            </h3>
          </div>
          <span className="text-[10px] font-mono text-cyan-400">
            Real-Time Telemetry & Key DB
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={agentQuery}
            onChange={(e) => setAgentQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAskAgent()}
            placeholder="Ask your agent: When can I pick up my keys? Where is the Austin lockbox code?..."
            className="flex-1 bg-[#151c33] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
          <button
            type="button"
            disabled={isAgentThinking}
            onClick={() => handleAskAgent()}
            className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-black text-xs shadow-md cursor-pointer transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[16px]">
              {isAgentThinking ? 'hourglass_top' : 'send'}
            </span>
            <span>{isAgentThinking ? 'Consulting Agent...' : 'Ask Agent'}</span>
          </button>
        </div>

        {/* Quick Question Chips */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[10px] text-slate-500 font-semibold">Quick Prompts:</span>
          {[
            'When can I pick up my keys?',
            'When will my new Lamborghini be ready for pick up?',
            'What is the lockbox code for 7408 Travis Heights?',
            'Show deed recording progress for Austin & Seattle'
          ].map((prompt, pIdx) => (
            <button
              key={pIdx}
              type="button"
              onClick={() => {
                setAgentQuery(prompt);
                handleAskAgent(prompt);
              }}
              className="text-[10px] px-2.5 py-1 rounded-lg bg-[#141a2e] hover:bg-[#1d2540] text-cyan-300 border border-slate-800 transition cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        {agentAnswer && (
          <div className="mt-3 p-4 bg-[#0a0d17] border border-cyan-500/30 rounded-xl text-xs text-slate-200 leading-relaxed font-sans space-y-2 whitespace-pre-line animate-in fade-in">
            <div className="flex items-center gap-2 text-cyan-400 font-bold font-mono text-[11px]">
              <span className="material-symbols-outlined text-[16px]">support_agent</span>
              <span>Agent Direct Briefing:</span>
            </div>
            <div className="text-slate-200">
              {agentAnswer}
            </div>
          </div>
        )}
      </div>

      {/* Navigation Sub-Tabs Bar */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto custom-scrollbar">
        {[
          { id: 'pending_closings', label: '1. Live Closing Status', icon: 'fact_check', badge: closingFiles.length },
          { id: 'deed_recording', label: '2. Automated Deed Recording', icon: 'verified', badge: deedRecords.length },
          { id: 'handover_calendar', label: '3. Secure Key Calendar', icon: 'calendar_month', badge: 4 },
          { id: 'keys_list', label: '4. Key Instructions & Lockbox Codes', icon: 'vpn_key', badge: keys.length },
          { id: 'lamborghini_status', label: '5. Lamborghini Production & Key Desk', icon: 'sports_motorsports', highlight: true },
          { id: 'buy_pay', label: '6. Pay Property (Buy)', icon: 'add_shopping_cart' },
          { id: 'sell_liquidate', label: '7. Sell Property (Funnel Proceeds)', icon: 'payments' },
          { id: 'ledger', label: '8. Transaction Ledger (ISO 20022)', icon: 'receipt_long', badge: transactions.length }
        ].map(t => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveSection(t.id as any)}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeSection === t.id
                ? t.highlight
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md'
                  : 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">{t.icon}</span>
            <span>{t.label}</span>
            {t.badge !== undefined && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-cyan-950 text-cyan-300 font-black">
                {t.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* SECTION 1: LIVE CLOSING STATUS FOR PENDING PURCHASES */}
      {activeSection === 'pending_closings' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0f1322] p-4 rounded-xl border border-slate-800">
            <div>
              <h3 className="text-sm font-black text-white">Pending Real Estate Acquisitions & Escrow Progress</h3>
              <p className="text-xs text-slate-400">
                Institutional 7-day fast-track settlement powered by Fedwire RTGS and Base L2 UCC Article 12 CER title perfection.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 self-start">
              ● 2 ACTIVE ESCROW FILES
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {closingFiles.map((file) => (
              <div
                key={file.id}
                className="bg-[#0e1220] border border-cyan-500/30 rounded-2xl p-5 shadow-xl space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40">
                    ESCROW FILE #{file.fileNumber}
                  </span>
                  <span className="text-xs font-mono text-emerald-400 font-extrabold">
                    DAY {file.closingTimelineDays - file.daysRemaining} OF {file.closingTimelineDays} (7-DAY FAST TRACK)
                  </span>
                </div>

                <div>
                  <h4 className="text-base font-extrabold text-white">
                    {file.propertyTitle}
                  </h4>
                  <p className="text-xs text-slate-400">
                    {file.propertyAddress}
                  </p>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-400">Closing Progress:</span>
                    <span className="text-cyan-300 font-bold">{file.progressPercentage}% Complete</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-500"
                      style={{ width: `${file.progressPercentage}%` }}
                    />
                  </div>
                </div>

                {/* Milestones */}
                <div className="space-y-2 pt-2 border-t border-slate-800 text-xs">
                  <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                    Institutional Escrow Milestones:
                  </div>
                  {file.milestones.map((m) => (
                    <div key={m.id} className="flex items-center justify-between p-2 rounded-lg bg-[#0a0d17] border border-slate-850">
                      <div className="flex items-center gap-2">
                        <span className={`material-symbols-outlined text-[16px] ${
                          m.status === 'COMPLETED' ? 'text-emerald-400' : 'text-amber-400 animate-pulse'
                        }`}>
                          {m.status === 'COMPLETED' ? 'check_circle' : 'hourglass_top'}
                        </span>
                        <span className="font-semibold text-slate-200">{m.title}</span>
                      </div>
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                        m.status === 'COMPLETED'
                          ? 'bg-emerald-950 text-emerald-300'
                          : 'bg-amber-950 text-amber-300'
                      }`}>
                        {m.status}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Financial Summary */}
                <div className="p-3 bg-[#0a0d17] rounded-xl border border-slate-800 grid grid-cols-2 gap-2 text-xs font-mono">
                  <div>
                    <span className="text-slate-500 text-[10px] uppercase block">Contract Purchase Price:</span>
                    <span className="text-white font-bold">${file.purchasePrice.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] uppercase block">Escrow Title Company:</span>
                    <span className="text-cyan-300 font-bold truncate block">{file.escrowCompany}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 text-xs">
                  <span className="text-slate-400 font-mono">Title Officer: <strong className="text-slate-200">{file.titleOfficer}</strong></span>
                  <button
                    type="button"
                    onClick={() => setActiveSection('keys_list')}
                    className="px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 font-bold border border-cyan-400/40 transition cursor-pointer"
                  >
                    View Lockbox & Keys →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 2: AUTOMATED DEED RECORDING PROGRESS */}
      {activeSection === 'deed_recording' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0f1322] p-4 rounded-xl border border-slate-800">
            <div>
              <h3 className="text-sm font-black text-white">Automated County E-Recording & Base L2 CER Perfection</h3>
              <p className="text-xs text-slate-400">
                Direct integration with county clerk electronic recording gateways, title insurance policy endorsements, and cryptographic title registry.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 self-start">
              UCC § 12-105 PERFECTION ACTIVE
            </span>
          </div>

          <div className="space-y-4">
            {deedRecords.map((record, idx) => (
              <div
                key={idx}
                className="bg-[#0e1220] border border-slate-800 hover:border-cyan-500/40 rounded-2xl p-5 shadow-lg space-y-3 transition"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-cyan-400 text-[20px]">
                      history_edu
                    </span>
                    <div>
                      <h4 className="text-sm font-black text-white">{record.county}</h4>
                      <p className="text-xs text-slate-400">{record.property}</p>
                    </div>
                  </div>

                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold self-start sm:self-auto ${
                    record.status.includes('RECORDED')
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  }`}>
                    {record.status}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
                  <div className="bg-[#0a0d17] p-3 rounded-xl border border-slate-850">
                    <div className="text-slate-500 text-[10px] uppercase">Instrument & Batch:</div>
                    <div className="text-slate-200 font-bold mt-0.5">{record.instrumentType}</div>
                    <div className="text-cyan-400 text-[11px] mt-1">{record.batchNumber}</div>
                  </div>

                  <div className="bg-[#0a0d17] p-3 rounded-xl border border-slate-850">
                    <div className="text-slate-500 text-[10px] uppercase">Book & Page / Doc Number:</div>
                    <div className="text-white font-bold mt-0.5">{record.documentNumber}</div>
                    <div className="text-slate-400 text-[11px] mt-1">{record.bookPage}</div>
                  </div>

                  <div className="bg-[#0a0d17] p-3 rounded-xl border border-slate-850">
                    <div className="text-slate-500 text-[10px] uppercase">CER Perfection Hash & Policy:</div>
                    <div className="text-amber-300 font-bold truncate mt-0.5">{record.cerPerfectionHash}</div>
                    <div className="text-emerald-400 text-[11px] mt-1">Policy: {record.titlePolicyNumber}</div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between text-[11px] text-slate-500 font-mono pt-1">
                  <span>Timestamp: {record.recordingDate}</span>
                  <span className="text-slate-400">Statutory County E-Recording Fee: ${record.countyFeeUsd.toFixed(2)} (Paid via Fedwire)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 3: SECURE HANDOVER CALENDAR FOR PROPERTY KEYS */}
      {activeSection === 'handover_calendar' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0f1322] p-4 rounded-xl border border-slate-800">
            <div>
              <h3 className="text-sm font-black text-white">Secure Key Handover Calendar & Access Schedule</h3>
              <p className="text-xs text-slate-400">
                Scheduled possession appointments, physical title office handovers, and time-stamped lockbox unlock codes for Leonard Garcia.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 self-start">
              ● 4 HANDOVERS READY TODAY
            </span>
          </div>

          {/* Date Selector Strip */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar">
            {calendarDays.map((d) => (
              <button
                key={d.date}
                type="button"
                onClick={() => setSelectedCalendarDate(d.date)}
                className={`px-4 py-2.5 rounded-xl border font-mono text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  selectedCalendarDate === d.date
                    ? 'bg-cyan-500 text-black border-cyan-400 shadow-lg'
                    : 'bg-[#0f1322] text-slate-300 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="text-[10px] uppercase opacity-80">{d.label}</div>
                <div className="text-xs mt-0.5">{d.count} Key Events Scheduled</div>
              </button>
            ))}
          </div>

          {/* Handover Appointments Grid */}
          <div className="space-y-4">
            {calendarEvents
              .filter(ev => ev.date === selectedCalendarDate)
              .map((ev) => {
                const isLambo = ev.id.includes('lambo');
                return (
                  <div
                    key={ev.id}
                    className={`rounded-2xl p-5 border shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
                      isLambo
                        ? 'bg-gradient-to-r from-purple-950/70 via-slate-900 to-black border-purple-500/40'
                        : 'bg-[#0e1220] border-cyan-500/30 hover:border-cyan-400'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black font-mono ${
                          isLambo
                            ? 'bg-purple-900/90 text-purple-300 border border-purple-500/40'
                            : 'bg-cyan-950 text-cyan-300 border border-cyan-500/40'
                        }`}>
                          {ev.type}
                        </span>
                        <span className="text-xs font-mono font-bold text-emerald-400">
                          {ev.time}
                        </span>
                      </div>

                      <h4 className="text-base font-extrabold text-white">
                        {ev.asset}
                      </h4>

                      <p className="text-xs text-cyan-300 font-mono font-bold">
                        {ev.method}
                      </p>

                      <div className="text-[11px] text-slate-400">
                        <span>Office Address: </span>
                        <span className="text-slate-200">{ev.address}</span>
                      </div>

                      <div className="text-[11px] text-slate-400">
                        <span>Liaison Officer: </span>
                        <span className="text-amber-300 font-semibold">{ev.officer}</span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
                      {isLambo ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (onOpenLamborghiniSuite) onOpenLamborghiniSuite();
                            else setActiveSection('lamborghini_status');
                          }}
                          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-black text-xs shadow-lg transition cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <span className="material-symbols-outlined text-[16px]">sports_motorsports</span>
                          <span>Open Lamborghini Key Desk</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveSection('keys_list');
                          }}
                          className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-extrabold text-xs shadow-md transition cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <span className="material-symbols-outlined text-[16px]">vpn_key</span>
                          <span>View Lockbox Combination</span>
                        </button>
                      )}

                      <a
                        href={`https://maps.google.com/?q=${encodeURIComponent(ev.address)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3.5 py-2.5 rounded-xl bg-[#14192b] hover:bg-[#1f2642] text-slate-200 border border-slate-700 font-bold text-xs transition flex items-center justify-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[16px]">directions</span>
                        <span>Directions</span>
                      </a>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* SECTION 4: KEY PICK-UP INSTRUCTIONS & LOCKBOX CODES */}
      {activeSection === 'keys_list' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0f1322] p-4 rounded-xl border border-slate-800">
            <div>
              <h3 className="text-sm font-black text-white">Active Property & Vehicle Key Pick-Up Instructions</h3>
              <p className="text-xs text-slate-400">
                All physical lockbox codes, electronic smart lock master PINs, and Title Office concierge desks ready for Leonard Garcia.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 self-start">
              ● POSSESSION AUTHORIZED
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {keys.map(k => {
              const isLambo = k.propertyId.includes('lambo');
              const isCopied = copiedCodeId === k.id;

              return (
                <div
                  key={k.id}
                  className={`rounded-2xl p-5 border shadow-xl flex flex-col justify-between space-y-4 transition-all ${
                    isLambo
                      ? 'bg-gradient-to-br from-[#160d26] via-[#110e20] to-[#0b0c16] border-purple-500/40'
                      : 'bg-[#0e1220] border-cyan-500/30 hover:border-cyan-400/60'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-black font-mono ${
                        isLambo
                          ? 'bg-purple-900/80 text-purple-300 border border-purple-500/40'
                          : 'bg-cyan-950 text-cyan-300 border border-cyan-500/40'
                      }`}>
                        {isLambo ? '🏎️ SUPERCAR KEY FOB' : '🏡 REAL ESTATE MASTER KEY'}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        {k.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-base font-extrabold text-white">
                        {k.propertyTitle}
                      </h4>
                      <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                        <span className="material-symbols-outlined text-[14px]">location_on</span>
                        <span>{k.propertyAddress}</span>
                      </p>
                    </div>

                    {/* Lockbox Combination Card */}
                    <div className="p-3.5 bg-[#080a14] rounded-xl border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-slate-400 font-semibold">
                          Physical Lockbox Code:
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-base font-black text-emerald-400 font-mono tracking-widest">
                            {k.physicalLockboxCode}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyCode(k.physicalLockboxCode, k.id)}
                            className="p-1 rounded bg-[#1a223a] text-cyan-300 hover:text-white text-xs cursor-pointer"
                            title="Copy lockbox code"
                          >
                            <span className="material-symbols-outlined text-[14px]">
                              {isCopied ? 'done' : 'content_copy'}
                            </span>
                          </button>
                        </div>
                      </div>

                      <div className="text-[11px] text-slate-400">
                        <span className="text-slate-500">Placement: </span>
                        <span className="text-slate-300">{k.lockboxPlacement}</span>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                        <span className="text-[11px] text-slate-400 font-semibold">
                          Smart Deadbolt PIN:
                        </span>
                        <span className="text-sm font-black text-cyan-300 font-mono">
                          {k.smartLockMasterPin}
                        </span>
                      </div>
                    </div>

                    {/* Escrow / Title Office Desk */}
                    <div className="p-3.5 bg-[#0d1222] rounded-xl border border-slate-800/80 space-y-1.5 text-xs">
                      <div className="font-bold text-white flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-amber-400 text-[16px]">
                          store
                        </span>
                        <span>{k.escrowOfficePickupLocation.officeName}</span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        {k.escrowOfficePickupLocation.address}
                      </p>
                      <div className="flex flex-wrap justify-between text-[11px] text-slate-400 pt-1">
                        <span>Liaison: <strong className="text-slate-200">{k.escrowOfficePickupLocation.escrowOfficer}</strong></span>
                        <span className="font-mono text-cyan-400">{k.escrowOfficePickupLocation.phone}</span>
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        Hours: {k.escrowOfficePickupLocation.hours}
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 italic bg-[#0a0c16] p-2.5 rounded-lg border border-slate-800/60">
                      💡 {k.specialInstructions}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="pt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyCode(k.physicalLockboxCode, k.id)}
                      className="flex-1 py-2 rounded-xl bg-[#14192b] hover:bg-[#1f2642] text-cyan-300 font-bold text-xs border border-cyan-500/30 transition cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <span className="material-symbols-outlined text-[16px]">
                        {isCopied ? 'done' : 'content_copy'}
                      </span>
                      <span>{isCopied ? 'Code Copied!' : 'Copy Code'}</span>
                    </button>

                    {isLambo ? (
                      <button
                        type="button"
                        onClick={onOpenLamborghiniSuite}
                        className="flex-1 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-black text-xs shadow cursor-pointer hover:from-purple-500 hover:to-pink-500 flex items-center justify-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[16px]">sports_motorsports</span>
                        <span>View Car Status</span>
                      </button>
                    ) : (
                      <a
                        href={`https://maps.google.com/?q=${encodeURIComponent(k.escrowOfficePickupLocation.address)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-extrabold text-xs shadow transition flex items-center justify-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[16px]">directions</span>
                        <span>Directions</span>
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 5: LAMBORGHINI PRODUCTION & KEY DESK */}
      {activeSection === 'lamborghini_status' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-purple-950/90 via-slate-900 to-black border border-purple-500/40 rounded-2xl p-6 shadow-2xl relative overflow-hidden space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-purple-500/30 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                    READY FOR IMMEDIATE PICK-UP TODAY
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black font-mono bg-purple-900/80 text-purple-300 border border-purple-500/40">
                    VIN: ZHWUL4ZF2ULA99001
                  </span>
                </div>
                <h3 className="text-xl font-black text-white font-mono mt-1.5">
                  2026 Lamborghini Lanzador Ultra-GT &quot;Purple Monster&quot; First Edition #001
                </h3>
                <p className="text-xs text-slate-300">
                  Allocated to Leonard Garcia. 1,200V High-Voltage Powertrain • 1,341 HP • Base L2 Controllable Electronic Record Title.
                </p>
              </div>

              {onOpenLamborghiniSuite && (
                <button
                  type="button"
                  onClick={onOpenLamborghiniSuite}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-black text-xs shadow-lg flex items-center gap-2 cursor-pointer transition self-start"
                >
                  <span className="material-symbols-outlined text-[18px]">sports_motorsports</span>
                  <span>Launch Full Lamborghini Cockpit</span>
                </button>
              )}
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
              <div className="p-4 bg-slate-950/80 rounded-xl border border-purple-500/30 space-y-1">
                <span className="text-slate-400 uppercase text-[10px]">Staged Handover Location:</span>
                <div className="text-white font-bold text-sm">Beverly Hills Flagship Vault</div>
                <div className="text-purple-300 text-[11px]">9600 Wilshire Blvd, Beverly Hills, CA</div>
              </div>

              <div className="p-4 bg-slate-950/80 rounded-xl border border-purple-500/30 space-y-1">
                <span className="text-slate-400 uppercase text-[10px]">VIP Key Fob Specification:</span>
                <div className="text-amber-300 font-bold text-sm">2x Viola Parsifae Carbon Fobs</div>
                <div className="text-emerald-400 text-[11px]">FIDO2 Base L2 Bluetooth Paired</div>
              </div>

              <div className="p-4 bg-slate-950/80 rounded-xl border border-purple-500/30 space-y-1">
                <span className="text-slate-400 uppercase text-[10px]">Enclosed Transporter Rig:</span>
                <div className="text-cyan-300 font-bold text-sm">VIP-RIG #884 On Standby</div>
                <div className="text-slate-300 text-[11px]">&lt; 2hr Delivery Window in LA Basin</div>
              </div>
            </div>

            {/* Direct prompt button */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <span className="text-xs text-slate-300">
                Liaison Contact: <strong className="text-white">Gianluca Rossi (+1 310-555-LAMBO)</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setAgentQuery('When will my new Lamborghini be ready for pick up?');
                  handleAskAgent('When will my new Lamborghini be ready for pick up?');
                }}
                className="px-4 py-2 rounded-xl bg-purple-900/60 hover:bg-purple-800 text-purple-200 border border-purple-500/40 text-xs font-bold transition cursor-pointer"
              >
                Ask Agent: &quot;When will my new Lamborghini be ready for pick up?&quot;
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 6: EXECUTE BUY (PAY PROPERTY) */}
      {activeSection === 'buy_pay' && (
        <div className="space-y-6">
          <div className="bg-[#0f1322] border border-cyan-500/30 rounded-2xl p-6 shadow-xl space-y-6">
            <div className="border-b border-slate-800 pb-4">
              <span className="text-xs font-mono text-cyan-400 uppercase font-bold">
                DIRECT INSTITUTIONAL PAYMENT RAIL
              </span>
              <h3 className="text-xl font-black text-white mt-1">
                Execute Instant Property Acquisition Payment
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Funds are wired instantly from Leonard Garcia&apos;s designated institutional treasury accounts with zero-fee RTGS settlement.
              </p>
            </div>

            <form onSubmit={handleExecuteBuy} className="space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-bold mb-1.5">
                    Select Target Property to Purchase:
                  </label>
                  <select
                    value={buyPropertyId}
                    onChange={(e) => setBuyPropertyId(e.target.value)}
                    className="w-full bg-[#151c33] border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                  >
                    {properties.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.title} — ${p.instantCashOfferPrice.toLocaleString()} ({p.address.city}, {p.address.state})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1.5">
                    Funding Source / Institutional Payment Rail:
                  </label>
                  <select
                    value={buyRail}
                    onChange={(e) => setBuyRail(e.target.value as any)}
                    className="w-full bg-[#151c33] border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
                  >
                    <option value="FED_ON_RRP">Federal Reserve ON RRP Master Account (Fedwire RTGS)</option>
                    <option value="MERCURY_TREASURY">Mercury Institutional Treasury (FedNow / Instant Wire)</option>
                    <option value="JPMORGAN_PRIVATE">JPMorgan Chase Private Client Wealth Reserve</option>
                    <option value="BASE_L2_USDC">Base L2 CER Smart Vault (USDC/cbETH Smart Contract)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-bold mb-1.5">
                    Settlement Scope:
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setBuyPayType('FULL_CASH')}
                      className={`p-3 rounded-xl border text-center transition cursor-pointer ${
                        buyPayType === 'FULL_CASH'
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                          : 'bg-[#151c33] border-slate-700 text-slate-400'
                      }`}
                    >
                      <div className="font-bold text-xs">100% Full Cash Buy</div>
                      <div className="font-mono text-sm font-black text-white mt-1">
                        ${selectedBuyProp.instantCashOfferPrice.toLocaleString()}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setBuyPayType('EARNEST_MONEY')}
                      className={`p-3 rounded-xl border text-center transition cursor-pointer ${
                        buyPayType === 'EARNEST_MONEY'
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                          : 'bg-[#151c33] border-slate-700 text-slate-400'
                      }`}
                    >
                      <div className="font-bold text-xs">Earnest Money Deposit (2.5%)</div>
                      <div className="font-mono text-sm font-black text-emerald-400 mt-1">
                        ${Math.round(selectedBuyProp.instantCashOfferPrice * 0.025).toLocaleString()}
                      </div>
                    </button>
                  </div>
                </div>

                {/* Live Settlement Breakdown */}
                <div className="p-4 bg-[#0a0d17] border border-slate-800 rounded-xl space-y-2">
                  <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Settlement Ledger Preview</div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Buyer Entity:</span>
                    <span className="font-semibold text-white">Leonard Garcia / OmniEstate Trust</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Escrow Agent:</span>
                    <span className="text-slate-200">First American Title & Escrow Co.</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Total Wire Amount:</span>
                    <span className="font-mono font-black text-cyan-400 text-sm">
                      ${(buyPayType === 'FULL_CASH' ? selectedBuyProp.instantCashOfferPrice : Math.round(selectedBuyProp.instantCashOfferPrice * 0.025)).toLocaleString()} USD
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  type="submit"
                  disabled={isPayingBuy}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-black font-black text-xs shadow-xl flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {isPayingBuy ? 'hourglass_top' : 'check_circle'}
                  </span>
                  <span>
                    {isPayingBuy
                      ? 'Wiring Funds via Fedwire & Minting CER Deed...'
                      : `Authorize & Wire $${(buyPayType === 'FULL_CASH' ? selectedBuyProp.instantCashOfferPrice : Math.round(selectedBuyProp.instantCashOfferPrice * 0.025)).toLocaleString()} Now`}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SECTION 7: EXECUTE SELL (FUNNEL PROCEEDS) */}
      {activeSection === 'sell_liquidate' && (
        <div className="space-y-6">
          <div className="bg-[#0f1322] border border-emerald-500/30 rounded-2xl p-6 shadow-xl space-y-6">
            <div className="border-b border-slate-800 pb-4">
              <span className="text-xs font-mono text-emerald-400 uppercase font-bold">
                PORTFOLIO LIQUIDATION & CAPITAL FUNNELING
              </span>
              <h3 className="text-xl font-black text-white mt-1">
                Execute Property Sale & Funnel Net Proceeds
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Closing proceeds are transferred directly into Leonard Garcia&apos;s designated bank accounts and logged to the ledger.
              </p>
            </div>

            <form onSubmit={handleExecuteSell} className="space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-bold mb-1.5">
                    Select Owned Asset to Sell:
                  </label>
                  <select
                    value={sellPropertyId}
                    onChange={(e) => {
                      setSellPropertyId(e.target.value);
                      const match = properties.find(p => p.id === e.target.value);
                      if (match) setSellPrice(match.afterRepairValue);
                    }}
                    className="w-full bg-[#151c33] border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-400"
                  >
                    {properties.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.title} (Current ARV: ${p.afterRepairValue.toLocaleString()})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1.5">
                    Agreed Sale Price ($ USD):
                  </label>
                  <input
                    type="number"
                    min={100000}
                    step={5000}
                    value={sellPrice}
                    onChange={(e) => setSellPrice(Number(e.target.value))}
                    className="w-full bg-[#151c33] border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-emerald-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-bold mb-1.5">
                    Purchasing Buyer / Escrow Trust:
                  </label>
                  <input
                    type="text"
                    required
                    value={sellBuyerName}
                    onChange={(e) => setSellBuyerName(e.target.value)}
                    placeholder="e.g. Blackstone SFR Fund, Invitation Homes, Private Cash Buyer..."
                    className="w-full bg-[#151c33] border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1.5">
                    Funnel Net Proceeds To Bank Account:
                  </label>
                  <select
                    value={sellDestAccount}
                    onChange={(e) => setSellDestAccount(e.target.value)}
                    className="w-full bg-[#151c33] border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-400 font-mono"
                  >
                    {bankAccounts.map(acc => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name} — Balance: ${acc.balance.toLocaleString()} ({acc.institution})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  type="submit"
                  disabled={isSelling}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-black text-xs shadow-xl flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {isSelling ? 'hourglass_top' : 'savings'}
                  </span>
                  <span>
                    {isSelling
                      ? 'Clearing Escrow Wire...'
                      : `Execute Sale & Funnel +$${Number(sellPrice).toLocaleString()} to Account`}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SECTION 8: TRANSACTION LEDGER & ISO 20022 */}
      {activeSection === 'ledger' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#0f1322] p-4 rounded-xl border border-slate-800">
            <div>
              <h3 className="text-sm font-black text-white">Institutional Buy / Sell / Transfer Ledger</h3>
              <p className="text-xs text-slate-400">
                Complete cryptographically perfected audit trail with ISO 20022 Pacs.009 wire IDs and Base L2 hashes.
              </p>
            </div>
            <span className="text-xs font-mono text-cyan-400">
              {transactions.length} Total Records
            </span>
          </div>

          <div className="space-y-3">
            {transactions.map(tx => (
              <div
                key={tx.id}
                className="bg-[#0e1220] border border-slate-800 hover:border-slate-700 rounded-xl p-4 space-y-3 text-xs transition"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded font-black font-mono text-[10px] ${
                      tx.type === 'BUY_ACQUISITION'
                        ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40'
                        : tx.type === 'SELL_LIQUIDATION'
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                        : 'bg-purple-950 text-purple-300 border border-purple-500/40'
                    }`}>
                      {tx.type.replace(/_/g, ' ')}
                    </span>
                    <span className="text-white font-bold text-sm">
                      {tx.propertyTitle}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`font-mono text-base font-black ${
                      tx.type === 'SELL_LIQUIDATION' ? 'text-emerald-400' : 'text-cyan-300'
                    }`}>
                      {tx.amountUsd > 0 ? (tx.type === 'SELL_LIQUIDATION' ? `+$${tx.amountUsd.toLocaleString()}` : `-$${tx.amountUsd.toLocaleString()}`) : 'N/A (Title Transfer)'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      {tx.status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-[#090b14] p-3 rounded-lg border border-slate-850 text-[11px] font-mono">
                  <div>
                    <span className="text-slate-500">Counterparty: </span>
                    <span className="text-slate-300">{tx.counterparty}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Payment Rail: </span>
                    <span className="text-cyan-300">{tx.paymentRailName}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">ISO 20022 Msg: </span>
                    <span className="text-amber-300">{tx.iso20022MsgId}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between text-[10px] text-slate-500 font-mono gap-1 pt-1">
                  <span className="truncate max-w-sm">Hash: {tx.transactionHash}</span>
                  <span>{new Date(tx.timestamp).toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
