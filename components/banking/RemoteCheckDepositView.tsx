import React, { useState, useEffect } from 'react';
import { RemoteCheckDeposit, CashiersCheckOrder, BankAccount } from '../../types/banking';
import { bankingService } from '../../services/bankingService';

interface RemoteCheckDepositViewProps {
  accounts: BankAccount[];
  onRefresh: () => void;
  onShowToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export const RemoteCheckDepositView: React.FC<RemoteCheckDepositViewProps> = ({
  accounts,
  onRefresh,
  onShowToast
}) => {
  const [deposits, setDeposits] = useState<RemoteCheckDeposit[]>([]);
  const [cashiersChecks, setCashiersChecks] = useState<CashiersCheckOrder[]>([]);
  const [activeSubTab, setActiveSubTab] = useState<'rdc' | 'cashiers'>('rdc');
  const [loading, setLoading] = useState(false);

  // RDC Form State
  const [targetAccount, setTargetAccount] = useState(accounts[0]?.id || 'acc_chk_01');
  const [rdcAmount, setRdcAmount] = useState<string>('12500');
  const [checkNum, setCheckNum] = useState<string>('4092');
  const [payerName, setPayerName] = useState<string>('Apex Technology Partners LLC');
  const [payerBank, setPayerBank] = useState<string>('JPMorgan Chase Bank, N.A.');
  const [payerRouting, setPayerRouting] = useState<string>('021000021');
  const [memo, setMemo] = useState<string>('Software Licensing Retainer');
  const [hasEndorsed, setHasEndorsed] = useState(true);

  // Cashier's Check Form State
  const [sourceAccount, setSourceAccount] = useState(accounts[0]?.id || 'acc_chk_01');
  const [payeeName, setPayeeName] = useState<string>('California Real Estate Title & Escrow Co.');
  const [cashierAmount, setCashierAmount] = useState<string>('50000');
  const [cashierMemo, setCashierMemo] = useState<string>('Earnest Money Deposit - Property Purchase');
  const [deliveryMethod, setDeliveryMethod] = useState<'fedex_overnight' | 'branch_pickup' | 'digital_pdf'>('fedex_overnight');

  const fetchHistory = async () => {
    setLoading(true);
    const data = await bankingService.getCheckHistory();
    setDeposits(data.deposits || []);
    setCashiersChecks(data.cashiersChecks || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleDepositRdc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasEndorsed) {
      onShowToast('Please verify the back of check endorsement before submission', 'error');
      return;
    }
    setLoading(true);
    const res = await bankingService.submitRdcDeposit({
      targetAccountId: targetAccount,
      amount: parseFloat(rdcAmount),
      checkNumber: checkNum,
      payerName,
      payerBank,
      payerRouting,
      memo
    });
    setLoading(false);
    if (res.success) {
      onShowToast(res.message, 'success');
      fetchHistory();
      onRefresh();
    } else {
      onShowToast(res.message, 'error');
    }
  };

  const handleOrderCashier = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await bankingService.orderCashiersCheck({
      sourceAccountId: sourceAccount,
      payeeName,
      amount: parseFloat(cashierAmount),
      memo: cashierMemo,
      deliveryMethod
    });
    setLoading(false);
    if (res.success) {
      onShowToast(res.message, 'success');
      fetchHistory();
      onRefresh();
    } else {
      onShowToast(res.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub-tab Navigation */}
      <div className="flex items-center justify-between border-b border-[#23263b] pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveSubTab('rdc')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition ${
              activeSubTab === 'rdc'
                ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/40'
                : 'text-zinc-400 hover:text-white bg-[#121420]'
            }`}
          >
            Remote Check Capture (RDC)
          </button>
          <button
            onClick={() => setActiveSubTab('cashiers')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition ${
              activeSubTab === 'cashiers'
                ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/40'
                : 'text-zinc-400 hover:text-white bg-[#121420]'
            }`}
          >
            Order Bank Cashier's Checks
          </button>
        </div>

        <span className="text-xs font-mono text-zinc-500">
          Check 21 Act & Reg CC Compliant
        </span>
      </div>

      {activeSubTab === 'rdc' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Deposit Form */}
          <div className="lg:col-span-1 p-5 bg-[#121420] border border-[#23263b] rounded-2xl space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-emerald-400">document_scanner</span>
              Scan & Deposit Check
            </h4>

            <form onSubmit={handleDepositRdc} className="space-y-3">
              <div>
                <label className="block text-xs font-mono text-zinc-400 mb-1">TARGET DEPOSIT ACCOUNT</label>
                <select
                  value={targetAccount}
                  onChange={(e) => setTargetAccount(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  {accounts.map(acc => (
                    <option key={acc.id} value={acc.id}>{acc.name} (${(acc.balance ?? acc.availableBalance ?? 0).toLocaleString()})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-zinc-400 mb-1">CHECK AMOUNT ($)</label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  value={rdcAmount}
                  onChange={(e) => setRdcAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-sm font-mono text-white focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1">CHECK #</label>
                  <input
                    type="text"
                    value={checkNum}
                    onChange={(e) => setCheckNum(e.target.value)}
                    className="w-full px-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-xs font-mono text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1">PAYER ROUTING</label>
                  <input
                    type="text"
                    value={payerRouting}
                    onChange={(e) => setPayerRouting(e.target.value)}
                    className="w-full px-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-xs font-mono text-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-zinc-400 mb-1">PAYER ISSUING ENTITY</label>
                <input
                  type="text"
                  value={payerName}
                  onChange={(e) => setPayerName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-xs text-white"
                  required
                />
              </div>

              {/* Endorsement Checkbox */}
              <label className="flex items-start gap-2 pt-2 cursor-pointer text-xs text-zinc-300">
                <input
                  type="checkbox"
                  checked={hasEndorsed}
                  onChange={(e) => setHasEndorsed(e.target.checked)}
                  className="mt-0.5 rounded text-emerald-500"
                />
                <span>Endorsed with "For Mobile Deposit Only to First Reserve Bank"</span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white text-xs font-bold rounded-xl shadow cursor-pointer transition disabled:opacity-50"
              >
                {loading ? 'Processing MICR Optical Scan...' : 'Submit Mobile Check Deposit'}
              </button>
            </form>
          </div>

          {/* Deposit Ledger */}
          <div className="lg:col-span-2 bg-[#121420] border border-[#23263b] rounded-2xl overflow-hidden shadow-xl">
            <div className="px-5 py-4 border-b border-[#23263b] flex items-center justify-between">
              <span className="text-xs font-mono font-semibold text-zinc-300">RECENT RDC CAPTURE LOG</span>
              <span className="text-xs font-mono text-zinc-500">{deposits.length} RECORDS</span>
            </div>

            <div className="divide-y divide-[#23263b]">
              {deposits.map((dep) => (
                <div key={dep.id} className="p-4 hover:bg-[#161826] transition flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">Check #{dep.checkNumber} - {dep.payerName}</span>
                      <span className={`px-2 py-0.5 text-[10px] font-mono font-semibold rounded ${
                        dep.status === 'cleared' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                        dep.status === 'processing' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                        'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                      }`}>
                        {dep.status.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-xs text-zinc-400 font-mono">
                      <span>Payer Bank: {dep.payerBank}</span> • <span>MICR: {dep.micrLine}</span> • <span>Avail: {dep.availabilityDate}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-base font-bold font-mono text-emerald-400">+${(dep.amount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    <span className="text-[10px] text-zinc-500 block font-mono">{new Date(dep.depositTimestamp).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
              {deposits.length === 0 && (
                <div className="p-8 text-center text-zinc-500 text-sm">No remote check deposits on file.</div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'cashiers' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Order Cashier Form */}
          <div className="lg:col-span-1 p-5 bg-[#121420] border border-[#23263b] rounded-2xl space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-amber-400">verified</span>
              Issue Official Cashier's Check
            </h4>

            <form onSubmit={handleOrderCashier} className="space-y-3">
              <div>
                <label className="block text-xs font-mono text-zinc-400 mb-1">DEBIT ACCOUNT</label>
                <select
                  value={sourceAccount}
                  onChange={(e) => setSourceAccount(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  {accounts.map(acc => (
                    <option key={acc.id} value={acc.id}>{acc.name} (${(acc.balance ?? acc.availableBalance ?? 0).toLocaleString()})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-zinc-400 mb-1">PAYEE FULL LEGAL NAME / ENTITY</label>
                <input
                  type="text"
                  value={payeeName}
                  onChange={(e) => setPayeeName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-zinc-400 mb-1">AMOUNT (GUARANTEED BANK FUNDS)</label>
                <input
                  type="number"
                  step="0.01"
                  min="100"
                  value={cashierAmount}
                  onChange={(e) => setCashierAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-sm font-mono text-white focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-zinc-400 mb-1">DELIVERY DISPATCH METHOD</label>
                <select
                  value={deliveryMethod}
                  onChange={(e) => setDeliveryMethod(e.target.value as any)}
                  className="w-full px-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="fedex_overnight">FedEx Priority Overnight (Direct Signature)</option>
                  <option value="branch_pickup">First Reserve Private Vault Pickup</option>
                  <option value="digital_pdf">Cryptographically Signed e-Draft PDF</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-white text-xs font-bold rounded-xl shadow cursor-pointer transition disabled:opacity-50"
              >
                {loading ? 'Authorizing Bank Guarantee...' : 'Order Official Cashier Check'}
              </button>
            </form>
          </div>

          {/* Cashier Orders List */}
          <div className="lg:col-span-2 bg-[#121420] border border-[#23263b] rounded-2xl overflow-hidden shadow-xl">
            <div className="px-5 py-4 border-b border-[#23263b] flex items-center justify-between">
              <span className="text-xs font-mono font-semibold text-zinc-300">ISSUED CASHIER'S CHECKS</span>
              <span className="text-xs font-mono text-zinc-500">{cashiersChecks.length} CHECKS</span>
            </div>

            <div className="divide-y divide-[#23263b]">
              {cashiersChecks.map((chk) => (
                <div key={chk.id} className="p-4 hover:bg-[#161826] transition flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">Check #{chk.checkNumber} • Payee: {chk.payeeName}</span>
                      <span className="px-2 py-0.5 text-[10px] font-mono font-semibold rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        {chk.status.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-xs text-zinc-400 font-mono">
                      <span>Delivery: {chk.deliveryMethod}</span>
                      {chk.trackingNumber && <span> • Tracking: {chk.trackingNumber}</span>}
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-base font-bold font-mono text-amber-400">${(chk.amount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    <span className="text-[10px] text-zinc-500 block font-mono">Issued {new Date(chk.issuedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
              {cashiersChecks.length === 0 && (
                <div className="p-8 text-center text-zinc-500 text-sm">No cashier's checks ordered.</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
