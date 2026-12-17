import React, { useState, useEffect } from 'react';
import { FedwireMessage, FedwireStatusResponse, BankAccount } from '../types/banking';
import { bankingService } from '../services/bankingService';

interface FedwireModalProps {
  isOpen: boolean;
  onClose: () => void;
  accounts: BankAccount[];
  onWireSuccess: (msg: string) => void;
}

export const FedwireModal: React.FC<FedwireModalProps> = ({
  isOpen,
  onClose,
  accounts,
  onWireSuccess
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'send' | 'ledger' | 'simulate' | 'status'>('send');
  const [status, setStatus] = useState<FedwireStatusResponse | null>(null);
  const [ledger, setLedger] = useState<FedwireMessage[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<FedwireMessage | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Outbound Send Form State
  const [fromAccount, setFromAccount] = useState<string>(accounts[0]?.id || 'acc_chk_01');
  const [amount, setAmount] = useState<string>('250000.00');
  const [beneficiaryName, setBeneficiaryName] = useState<string>('Apex Matrix Institutional Liquidity Fund');
  const [beneficiaryRouting, setBeneficiaryRouting] = useState<string>('021000021'); // JPMorgan Chase NY
  const [beneficiaryAccount, setBeneficiaryAccount] = useState<string>('10884920194');
  const [beneficiaryAddress, setBeneficiaryAddress] = useState<string>('270 Park Ave, New York, NY 10017');
  const [memo, setMemo] = useState<string>('Fedwire Real-Time Gross Settlement / Collateral Allocation');
  const [typeCode, setTypeCode] = useState<'1000' | '1500' | '1600' | '1008'>('1000');
  const [charges, setCharges] = useState<'SHA' | 'OUR' | 'BEN'>('SHA');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Inbound Simulation Form State
  const [simAccount, setSimAccount] = useState<string>(accounts[0]?.id || 'acc_chk_01');
  const [simAmount, setSimAmount] = useState<string>('500000.00');
  const [simSenderName, setSimSenderName] = useState<string>('Bank of America Global Institutional');
  const [simSenderAba, setSimSenderAba] = useState<string>('026009593');
  const [simMemo, setSimMemo] = useState<string>('Treasury Liquidity Inflow from Federal Reserve System');
  const [isSimulating, setIsSimulating] = useState<boolean>(false);

  // Search & Filter
  const [searchLedger, setSearchLedger] = useState<string>('');

  const loadFedwireData = async () => {
    try {
      const [statusRes, ledgerRes] = await Promise.all([
        bankingService.getFedwireStatus(),
        bankingService.getFedwireLedger()
      ]);
      setStatus(statusRes);
      setLedger(ledgerRes);
    } catch (e) {
      console.warn("Fedwire data refresh error:", e);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadFedwireData();
    }
  }, [isOpen]);

  const handleSendWire = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      alert('Please enter a valid wire amount');
      return;
    }

    if (beneficiaryRouting.replace(/\D/g, '').length !== 9) {
      alert('Routing Transit Number (ABA) must be exactly 9 numeric digits.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await bankingService.sendFedwire({
        fromAccountId: fromAccount,
        amount: numAmount,
        beneficiaryName,
        beneficiaryAddress,
        beneficiaryAccount,
        beneficiaryRouting,
        memo,
        typeCode,
        charges
      });

      if (res.success) {
        onWireSuccess(res.message);
        if (res.wire) {
          setSelectedMessage(res.wire);
        }
        await loadFedwireData();
        setActiveSubTab('ledger');
      } else {
        alert(res.message);
      }
    } catch (err: any) {
      alert(err.message || 'Wire dispatch failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSimulateInbound = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(simAmount);
    if (isNaN(numAmount) || numAmount <= 0) {
      alert('Please enter a valid simulated amount');
      return;
    }

    setIsSimulating(true);
    try {
      const res = await bankingService.simulateInboundFedwire(
        simAccount,
        numAmount,
        simSenderName,
        simSenderAba,
        simMemo
      );

      if (res.success) {
        onWireSuccess(res.message);
        if (res.wire) {
          setSelectedMessage(res.wire);
        }
        await loadFedwireData();
        setActiveSubTab('ledger');
      } else {
        alert(res.message);
      }
    } catch (err: any) {
      alert(err.message || 'Simulation failed');
    } finally {
      setIsSimulating(false);
    }
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  if (!isOpen) return null;

  const filteredLedger = ledger.filter(item => {
    const q = searchLedger.toLowerCase();
    return (
      item.imad.toLowerCase().includes(q) ||
      item.omad.toLowerCase().includes(q) ||
      item.senderName.toLowerCase().includes(q) ||
      item.receiverName.toLowerCase().includes(q) ||
      item.originatorToBeneficiaryInfo.toLowerCase().includes(q) ||
      item.amount.toString().includes(q)
    );
  });

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-3 md:p-6 bg-black/85 backdrop-blur-md animate-fade-in font-sans">
      <div className="relative w-full max-w-5xl h-[90vh] bg-[#0c0d16] border border-[#2b304c] rounded-3xl shadow-2xl flex flex-col overflow-hidden text-zinc-100">
        
        {/* Fedwire Federal Reserve Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#23263b] bg-gradient-to-r from-[#121424] via-[#10121e] to-[#0c0d16]">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-emerald-950/40">
              <span className="material-symbols-outlined text-[24px]">account_balance</span>
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base md:text-lg font-bold text-white tracking-wide">
                  Fedwire® Funds Service & FedLine® Direct Clearing
                </h2>
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  RTGS ACTIVE
                </span>
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded-md bg-blue-500/10 text-blue-400 border border-blue-500/30">
                  DISTRICT 12 (FRB-SF)
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                Federal Reserve Bank Real-Time Gross Settlement (RTGS) • Same-Day Immediate Finality • ISO 20022 & FedLine Architecture
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#1c1f30] hover:bg-[#2f334d] text-zinc-400 hover:text-white transition"
            title="Close Fedwire Engine"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Fedwire Sub-Navigation Tabs */}
        <div className="flex items-center justify-between px-6 border-b border-[#23263b] bg-[#0f111d] py-2.5">
          <div className="flex items-center gap-2">
            {[
              { id: 'send', label: 'Dispatch Outbound Wire', icon: 'send' },
              { id: 'ledger', label: `Fedwire Master Ledger (${ledger.length})`, icon: 'receipt_long' },
              { id: 'simulate', label: 'Inbound FRB Settlement Sim', icon: 'call_received' },
              { id: 'status', label: 'FedLine Terminal & Specs', icon: 'terminal' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                  activeSubTab === tab.id
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#1c1f32]'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>

          <button
            onClick={loadFedwireData}
            className="flex items-center gap-1 text-[11px] font-mono text-zinc-400 hover:text-emerald-400 bg-[#161828] hover:bg-[#1e2238] border border-[#272c48] px-2.5 py-1 rounded-lg transition"
          >
            <span className="material-symbols-outlined text-[14px]">refresh</span>
            Refresh FedLine
          </button>
        </div>

        {/* Modal Main Content Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#0a0b12]/50">

          {/* TAB 1: DISPATCH OUTBOUND WIRE */}
          {activeSubTab === 'send' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Form Column */}
              <div className="lg:col-span-2 p-6 bg-[#121422] border border-[#252840] rounded-2xl shadow-xl space-y-5">
                <div className="flex items-center justify-between border-b border-[#1e2133] pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                      Create Fedwire Funds Transfer Message (Field Tag 1510/2000)
                    </h3>
                    <p className="text-xs text-zinc-400">
                      Dispatched across Federal Reserve FedLine Direct Gateway with immediate irrevocable finality
                    </p>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20">
                    WIRE FEE: $25.00
                  </span>
                </div>

                <form onSubmit={handleSendWire} className="space-y-4">
                  {/* Originating Account */}
                  <div>
                    <label className="text-xs font-mono text-zinc-400 block mb-1">
                      [5000] ORIGINATOR DEPOSITORY ACCOUNT
                    </label>
                    <select
                      value={fromAccount}
                      onChange={e => setFromAccount(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
                    >
                      {accounts.map(acc => (
                        <option key={acc.id} value={acc.id}>
                          {acc.name} (Acct: {acc.accountNumber}) — Avail: ${acc.availableBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Wire Amount & Charges Type */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">
                        [2000] TRANSFER AMOUNT (USD)
                      </label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-2.5 text-zinc-500 font-mono text-xs">$</span>
                        <input
                          type="number"
                          step="0.01"
                          value={amount}
                          onChange={e => setAmount(e.target.value)}
                          placeholder="250000.00"
                          className="w-full pl-8 pr-3.5 py-2.5 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 font-mono focus:outline-none focus:border-emerald-500"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">
                        [3700] CHARGES INSTRUCTION
                      </label>
                      <select
                        value={charges}
                        onChange={e => setCharges(e.target.value as any)}
                        className="w-full px-3.5 py-2.5 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
                      >
                        <option value="SHA">SHA - Shared Costs (Sender pays origin fee, recipient pays inbound)</option>
                        <option value="OUR">OUR - Originator Pays All Charges</option>
                        <option value="BEN">BEN - Beneficiary Pays All Charges (Deducted from principal)</option>
                      </select>
                    </div>
                  </div>

                  {/* Beneficiary Depository Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">
                        [3400] RECEIVING DEPOSITORY ABA ROUTING (9 DIGITS)
                      </label>
                      <input
                        type="text"
                        maxLength={9}
                        value={beneficiaryRouting}
                        onChange={e => setBeneficiaryRouting(e.target.value.replace(/\D/g, ''))}
                        placeholder="021000021"
                        className="w-full px-3.5 py-2.5 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 font-mono focus:outline-none focus:border-emerald-500"
                        required
                      />
                      <span className="text-[10px] text-zinc-500 mt-1 block">
                        Default: 021000021 (JPMorgan Chase NY Fed District 2)
                      </span>
                    </div>

                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">
                        [4200] BENEFICIARY ACCOUNT NUMBER
                      </label>
                      <input
                        type="text"
                        value={beneficiaryAccount}
                        onChange={e => setBeneficiaryAccount(e.target.value)}
                        placeholder="10884920194"
                        className="w-full px-3.5 py-2.5 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 font-mono focus:outline-none focus:border-emerald-500"
                        required
                      />
                    </div>
                  </div>

                  {/* Beneficiary Legal Name & Address */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">
                        [4200] BENEFICIARY LEGAL NAME
                      </label>
                      <input
                        type="text"
                        value={beneficiaryName}
                        onChange={e => setBeneficiaryName(e.target.value)}
                        placeholder="Apex Matrix Institutional Liquidity Fund"
                        className="w-full px-3.5 py-2.5 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">
                        [4200] BENEFICIARY ADDRESS
                      </label>
                      <input
                        type="text"
                        value={beneficiaryAddress}
                        onChange={e => setBeneficiaryAddress(e.target.value)}
                        placeholder="270 Park Ave, New York, NY 10017"
                        className="w-full px-3.5 py-2.5 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  {/* Message Type Code & OBI (Originator to Beneficiary Info) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">
                        [1510] FEDWIRE TYPE CODE
                      </label>
                      <select
                        value={typeCode}
                        onChange={e => setTypeCode(e.target.value as any)}
                        className="w-full px-3.5 py-2.5 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
                      >
                        <option value="1000">1000 - Funds Transfer (Customer to Customer)</option>
                        <option value="1500">1500 - Priority Commercial Settlement</option>
                        <option value="1600">1600 - Inter-Bank Federal Reserve Settlement</option>
                        <option value="1008">1008 - Foreign Correspondent Transfer</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">
                        [6000] ORIGINATOR TO BENEFICIARY INFO (OBI)
                      </label>
                      <input
                        type="text"
                        value={memo}
                        onChange={e => setMemo(e.target.value)}
                        placeholder="Fedwire RTGS Settlement Reference"
                        className="w-full px-3.5 py-2.5 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-900/30 transition flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="material-symbols-outlined text-[18px] animate-spin">progress_activity</span>
                        Broadcasting to Federal Reserve FedLine Gateway...
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[18px]">verified_user</span>
                        Sign & Transmit Fedwire RTGS (${parseFloat(amount || '0').toLocaleString('en-US', { minimumFractionDigits: 2 })})
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* Sidebar Guide & Compliance Card */}
              <div className="space-y-4">
                <div className="p-5 bg-[#121422] border border-[#252840] rounded-2xl shadow-lg space-y-3">
                  <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs font-bold">
                    <span className="material-symbols-outlined text-[16px]">security</span>
                    OFAC & FINCEN CLEARANCE
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    All outbound Fedwire payments are verified through automated SDN/OFAC algorithmic screening and stamped with real-time IMAD (Input Message Accountability Data).
                  </p>
                  <div className="p-3 bg-[#0a0b12] border border-[#1e2133] rounded-xl font-mono text-[11px] space-y-1 text-zinc-300">
                    <div className="flex justify-between">
                      <span className="text-zinc-500">FedLine Node:</span>
                      <span className="text-emerald-400">B1QDF (San Francisco)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Settlement Speed:</span>
                      <span className="text-white">&lt; 15 seconds</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Irrevocability:</span>
                      <span className="text-cyan-400">Immediate Finality</span>
                    </div>
                  </div>
                </div>

                <div className="p-5 bg-[#121422] border border-[#252840] rounded-2xl shadow-lg space-y-3">
                  <h4 className="text-xs font-bold text-white font-mono uppercase">Sample Federal Reserve Recipient ABAs</h4>
                  <div className="space-y-2 text-xs">
                    {[
                      { name: 'JPMorgan Chase NY', aba: '021000021', dist: 'District 2' },
                      { name: 'Bank of America Charlotte', aba: '026009593', dist: 'District 5' },
                      { name: 'Wells Fargo San Francisco', aba: '121000248', dist: 'District 12' },
                      { name: 'Citibank New York', aba: '021000089', dist: 'District 2' }
                    ].map(bank => (
                      <div
                        key={bank.aba}
                        onClick={() => {
                          setBeneficiaryRouting(bank.aba);
                          setBeneficiaryName(`${bank.name} Settlement Acct`);
                        }}
                        className="p-2.5 bg-[#0a0b12] hover:bg-[#181a2e] border border-[#1e2133] rounded-xl cursor-pointer transition flex items-center justify-between"
                      >
                        <div>
                          <div className="font-semibold text-zinc-200">{bank.name}</div>
                          <div className="text-[10px] text-zinc-500 font-mono">ABA: {bank.aba}</div>
                        </div>
                        <span className="text-[10px] font-mono text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded">
                          {bank.dist}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: FEDWIRE MASTER LEDGER */}
          {activeSubTab === 'ledger' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#121422] p-4 rounded-2xl border border-[#252840]">
                <div className="relative w-full sm:w-80">
                  <span className="material-symbols-outlined absolute left-3 top-2.5 text-zinc-500 text-[18px]">search</span>
                  <input
                    type="text"
                    value={searchLedger}
                    onChange={e => setSearchLedger(e.target.value)}
                    placeholder="Search IMAD, OMAD, Counterparty..."
                    className="w-full pl-9 pr-3 py-2 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="flex items-center gap-3 text-xs font-mono text-zinc-400">
                  <span>Total Settled Messages: <strong className="text-white">{ledger.length}</strong></span>
                  <span>•</span>
                  <span>Gross Volume: <strong className="text-emerald-400">${ledger.reduce((acc, l) => acc + l.amount, 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong></span>
                </div>
              </div>

              {/* Table / Cards List */}
              <div className="divide-y divide-[#1e2133] border border-[#252840] rounded-2xl overflow-hidden bg-[#121422]">
                {filteredLedger.map(wire => (
                  <div
                    key={wire.id}
                    onClick={() => setSelectedMessage(wire)}
                    className="p-4 hover:bg-[#181a2e] cursor-pointer transition flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-sm ${
                        wire.type === 'inbound'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
                      }`}>
                        <span className="material-symbols-outlined text-[20px]">
                          {wire.type === 'inbound' ? 'arrow_downward' : 'arrow_upward'}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold font-mono text-white">
                            IMAD: {wire.imad}
                          </span>
                          <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            {wire.status.toUpperCase()}
                          </span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#1e2133] text-zinc-300">
                            TYPE {wire.typeCode}
                          </span>
                        </div>

                        <div className="text-xs text-zinc-300 font-medium">
                          {wire.type === 'outbound' ? `To: ${wire.receiverName}` : `From: ${wire.senderName}`}
                        </div>

                        <div className="text-[11px] text-zinc-500 font-mono">
                          {wire.originatorToBeneficiaryInfo} • Date: {wire.businessDate}
                        </div>
                      </div>
                    </div>

                    <div className="text-right font-mono self-end md:self-center">
                      <div className={`text-base font-bold ${wire.type === 'inbound' ? 'text-emerald-400' : 'text-white'}`}>
                        {wire.type === 'inbound' ? '+' : '-'}${wire.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                      </div>
                      <div className="text-[10px] text-zinc-400">
                        Ref: {wire.federalReserveReference}
                      </div>
                    </div>
                  </div>
                ))}

                {filteredLedger.length === 0 && (
                  <div className="p-8 text-center text-zinc-500 text-xs">
                    No Fedwire messages matching query.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: INBOUND FRB SETTLEMENT SIMULATOR */}
          {activeSubTab === 'simulate' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 p-6 bg-[#121422] border border-[#252840] rounded-2xl shadow-xl space-y-5">
                <div className="border-b border-[#1e2133] pb-3">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                    Simulate Federal Reserve Inbound RTGS Wire Inflow
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Instantly simulate incoming multi-million dollar liquidity deposits via FedLine Direct into any vault account
                  </p>
                </div>

                <form onSubmit={handleSimulateInbound} className="space-y-4">
                  <div>
                    <label className="text-xs font-mono text-zinc-400 block mb-1">
                      DESTINATION BENEFICIARY VAULT
                    </label>
                    <select
                      value={simAccount}
                      onChange={e => setSimAccount(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
                    >
                      {accounts.map(acc => (
                        <option key={acc.id} value={acc.id}>
                          {acc.name} — Current: ${acc.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">
                        INCOMING WIRE AMOUNT (USD)
                      </label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-2.5 text-zinc-500 font-mono text-xs">$</span>
                        <input
                          type="number"
                          step="0.01"
                          value={simAmount}
                          onChange={e => setSimAmount(e.target.value)}
                          placeholder="500000.00"
                          className="w-full pl-8 pr-3.5 py-2.5 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 font-mono focus:outline-none focus:border-emerald-500"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">
                        SENDING INSTITUTION ABA (9 DIGITS)
                      </label>
                      <input
                        type="text"
                        value={simSenderAba}
                        onChange={e => setSimSenderAba(e.target.value)}
                        placeholder="026009593"
                        className="w-full px-3.5 py-2.5 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 font-mono focus:outline-none focus:border-emerald-500"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-mono text-zinc-400 block mb-1">
                      SENDER INSTITUTION NAME
                    </label>
                    <input
                      type="text"
                      value={simSenderName}
                      onChange={e => setSimSenderName(e.target.value)}
                      placeholder="Bank of America Global Institutional"
                      className="w-full px-3.5 py-2.5 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-xs font-mono text-zinc-400 block mb-1">
                      WIRE MEMO / BENEFICIARY INFORMATION
                    </label>
                    <input
                      type="text"
                      value={simMemo}
                      onChange={e => setSimMemo(e.target.value)}
                      placeholder="Treasury Liquidity Inflow from Federal Reserve System"
                      className="w-full px-3.5 py-2.5 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSimulating}
                    className="w-full py-3.5 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-teal-900/30 transition flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isSimulating ? (
                      <>
                        <span className="material-symbols-outlined text-[18px] animate-spin">progress_activity</span>
                        Receiving FedLine Inbound Packet...
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[18px]">download_for_offline</span>
                        Trigger Simulated Inbound Fedwire (${parseFloat(simAmount || '0').toLocaleString('en-US', { minimumFractionDigits: 2 })})
                      </>
                    )}
                  </button>
                </form>
              </div>

              <div className="p-6 bg-[#121422] border border-[#252840] rounded-2xl shadow-xl space-y-4">
                <h4 className="text-xs font-bold text-white font-mono uppercase">Instant Liquidity Presets</h4>
                <div className="space-y-3">
                  {[
                    { label: 'Institutional Series B ($1.5M)', amount: '1500000.00', sender: 'Andreessen Horizon Ventures', aba: '121000358', memo: 'Series B Capital Tranche #1' },
                    { label: 'Prime Brokerage Settlement ($750K)', amount: '750000.00', sender: 'Goldman Sachs Clearing NA', aba: '021000089', memo: 'Prime Brokerage Net Settle' },
                    { label: 'Family Office Dividend ($250K)', amount: '250000.00', sender: 'Northern Trust Wealth Management', aba: '071000152', memo: 'Quarterly Trust Distribution' }
                  ].map((preset, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setSimAmount(preset.amount);
                        setSimSenderName(preset.sender);
                        setSimSenderAba(preset.aba);
                        setSimMemo(preset.memo);
                      }}
                      className="w-full text-left p-3 bg-[#0a0b12] hover:bg-[#181a2e] border border-[#1e2133] rounded-xl text-xs space-y-1 transition"
                    >
                      <div className="font-bold text-emerald-400">{preset.label}</div>
                      <div className="text-[11px] text-zinc-400">{preset.sender}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: FEDLINE TERMINAL & SPECS */}
          {activeSubTab === 'status' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-6 bg-[#121422] border border-[#252840] rounded-2xl shadow-xl space-y-4 font-mono text-xs">
                <div className="flex items-center justify-between border-b border-[#1e2133] pb-3">
                  <span className="font-bold text-white uppercase">FedLine® Direct Terminal Configuration</span>
                  <span className="text-emerald-400 font-bold">ONLINE (100% SLA)</span>
                </div>

                <div className="space-y-2 text-zinc-300">
                  <div className="flex justify-between p-2 bg-[#0a0b12] rounded-lg">
                    <span className="text-zinc-500">Gateway Status:</span>
                    <span className="text-emerald-400 font-bold">{status?.fedlineStatus || 'CONNECTED_REAL_TIME'}</span>
                  </div>
                  <div className="flex justify-between p-2 bg-[#0a0b12] rounded-lg">
                    <span className="text-zinc-500">FRB VPN Endpoint:</span>
                    <span className="text-white">{status?.endpoint || 'FEDLINE_DIRECT_VPN_FRB_SF_12'}</span>
                  </div>
                  <div className="flex justify-between p-2 bg-[#0a0b12] rounded-lg">
                    <span className="text-zinc-500">Depository ABA Routing:</span>
                    <span className="text-cyan-400 font-bold">{status?.participantAba || '121000358'}</span>
                  </div>
                  <div className="flex justify-between p-2 bg-[#0a0b12] rounded-lg">
                    <span className="text-zinc-500">Federal Reserve District:</span>
                    <span className="text-white">{status?.fedDistrict || 'District 12 (San Francisco)'}</span>
                  </div>
                  <div className="flex justify-between p-2 bg-[#0a0b12] rounded-lg">
                    <span className="text-zinc-500">Operating Hours:</span>
                    <span className="text-emerald-300">{status?.fedwireOperatingHours || '09:00 - 18:30 EST'}</span>
                  </div>
                  <div className="flex justify-between p-2 bg-[#0a0b12] rounded-lg">
                    <span className="text-zinc-500">24H Cleared Gross Volume:</span>
                    <span className="text-emerald-400 font-bold">
                      ${(status?.dailySettledVolume || 2300000).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-[#121422] border border-[#252840] rounded-2xl shadow-xl space-y-4 text-xs font-mono">
                <div className="border-b border-[#1e2133] pb-3">
                  <span className="font-bold text-white uppercase">Supported Fedwire Type Codes & Specifications</span>
                </div>
                <div className="space-y-2">
                  {[
                    { code: '1000', name: 'Funds Transfer (Customer-to-Customer)', desc: 'Standard business and personal funds transfer across depository institutions.' },
                    { code: '1500', name: 'High-Priority Commercial Settlement', desc: 'Accelerated real-time liquidity clearance with prioritized queue routing.' },
                    { code: '1600', name: 'Federal Reserve Inter-Bank Settlement', desc: 'Direct Federal Reserve participant balance settlement.' },
                    { code: '1008', name: 'Customer Transfer w/ Foreign Correspondent', desc: 'Cross-border incoming/outgoing correspondent clearance.' }
                  ].map(spec => (
                    <div key={spec.code} className="p-3 bg-[#0a0b12] border border-[#1e2133] rounded-xl space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 rounded font-bold">TAG {spec.code}</span>
                        <span className="font-bold text-white">{spec.name}</span>
                      </div>
                      <p className="text-[11px] text-zinc-400 font-sans">{spec.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Fedwire Message Receipt / Detail Inspector Modal */}
        {selectedMessage && (
          <div className="fixed inset-0 z-70 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
            <div className="w-full max-w-2xl bg-[#111320] border border-[#2d3252] rounded-3xl p-6 space-y-5 shadow-2xl text-zinc-100 font-sans">
              <div className="flex items-center justify-between border-b border-[#23263e] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                    <span className="material-symbols-outlined text-[18px]">verified</span>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white font-mono uppercase">Federal Reserve Electronic Wire Voucher</h3>
                    <p className="text-[11px] text-zinc-400">Official Fedwire Funds Transfer Record</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedMessage(null)}
                  className="text-zinc-400 hover:text-white"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              {/* Voucher Content */}
              <div className="p-4 bg-[#090a10] border border-[#1e2133] rounded-2xl space-y-3 font-mono text-xs">
                <div className="flex justify-between items-center pb-2 border-b border-[#181a28]">
                  <span className="text-zinc-500">TRANSFER AMOUNT:</span>
                  <span className="text-base font-bold text-emerald-400">
                    ${selectedMessage.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-zinc-500 block">IMAD (INPUT MSG DATA):</span>
                    <div className="flex items-center gap-1 text-white font-bold">
                      <span>{selectedMessage.imad}</span>
                      <button
                        onClick={() => copyToClipboard(selectedMessage.imad, 'imad')}
                        className="text-zinc-400 hover:text-white"
                      >
                        <span className="material-symbols-outlined text-[12px]">content_copy</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <span className="text-zinc-500 block">OMAD (OUTPUT MSG DATA):</span>
                    <div className="flex items-center gap-1 text-white font-bold">
                      <span>{selectedMessage.omad}</span>
                      <button
                        onClick={() => copyToClipboard(selectedMessage.omad, 'omad')}
                        className="text-zinc-400 hover:text-white"
                      >
                        <span className="material-symbols-outlined text-[12px]">content_copy</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <span className="text-zinc-500 block">ORIGINATOR SENDER:</span>
                    <span className="text-zinc-300 font-sans">{selectedMessage.senderName}</span>
                    <div className="text-[10px] text-zinc-500">ABA: {selectedMessage.senderAba}</div>
                  </div>

                  <div>
                    <span className="text-zinc-500 block">BENEFICIARY RECEIVER:</span>
                    <span className="text-zinc-300 font-sans">{selectedMessage.receiverName}</span>
                    <div className="text-[10px] text-zinc-500">ABA: {selectedMessage.receiverAba}</div>
                  </div>

                  <div className="col-span-2 pt-2 border-t border-[#181a28]">
                    <span className="text-zinc-500 block">ORIGINATOR-TO-BENEFICIARY (OBI):</span>
                    <span className="text-zinc-200">{selectedMessage.originatorToBeneficiaryInfo}</span>
                  </div>

                  <div className="col-span-2">
                    <span className="text-zinc-500 block">FEDERAL RESERVE REFERENCE:</span>
                    <span className="text-cyan-400 font-bold">{selectedMessage.federalReserveReference}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => {
                    const printable = `FEDERAL RESERVE FEDWIRE RECEIPT\nIMAD: ${selectedMessage.imad}\nOMAD: ${selectedMessage.omad}\nAMOUNT: $${selectedMessage.amount}\nSENDER: ${selectedMessage.senderName}\nRECEIVER: ${selectedMessage.receiverName}\nDATE: ${selectedMessage.businessDate}\nREF: ${selectedMessage.federalReserveReference}`;
                    const blob = new Blob([printable], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `Fedwire_${selectedMessage.imad}.txt`;
                    a.click();
                  }}
                  className="px-4 py-2 bg-[#1b1e32] hover:bg-[#252a46] text-zinc-200 text-xs font-semibold rounded-xl transition flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[16px]">download</span>
                  Download Fedwire Voucher
                </button>
                <button
                  onClick={() => setSelectedMessage(null)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow transition"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
