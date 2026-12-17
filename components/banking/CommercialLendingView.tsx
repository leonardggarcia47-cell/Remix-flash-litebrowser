import React, { useState, useEffect } from 'react';
import { CreditFacility, BankAccount } from '../../types/banking';
import { bankingService } from '../../services/bankingService';

interface CommercialLendingViewProps {
  accounts: BankAccount[];
  onRefresh: () => void;
  onShowToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export const CommercialLendingView: React.FC<CommercialLendingViewProps> = ({
  accounts,
  onRefresh,
  onShowToast
}) => {
  const [facilities, setFacilities] = useState<CreditFacility[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedFacility, setSelectedFacility] = useState<CreditFacility | null>(null);
  const [actionType, setActionType] = useState<'draw' | 'repay' | null>(null);

  // Form State
  const [amount, setAmount] = useState<string>('25000');
  const [targetAccountId, setTargetAccountId] = useState<string>(accounts[0]?.id || 'acc_chk_01');
  const [memo, setMemo] = useState<string>('Working Capital Allocation');

  const fetchFacilities = async () => {
    setLoading(true);
    const data = await bankingService.getCreditFacilities();
    setFacilities(data);
    if (data.length > 0 && !selectedFacility) {
      setSelectedFacility(data[0]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchFacilities();
  }, []);

  const handleDrawdown = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFacility) return;
    setLoading(true);
    const res = await bankingService.drawFromCreditFacility({
      facilityId: selectedFacility.id,
      amount: parseFloat(amount),
      destinationAccountId: targetAccountId,
      purpose: memo || 'Commercial Treasury Working Capital Drawdown'
    });
    setLoading(false);
    if (res.success) {
      onShowToast(res.message, 'success');
      setActionType(null);
      fetchFacilities();
      onRefresh();
    } else {
      onShowToast(res.message, 'error');
    }
  };

  const handleRepay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFacility) return;
    setLoading(true);
    const res = await bankingService.repayCreditFacility({
      facilityId: selectedFacility.id,
      amount: parseFloat(amount),
      sourceAccountId: targetAccountId
    });
    setLoading(false);
    if (res.success) {
      onShowToast(res.message, 'success');
      setActionType(null);
      fetchFacilities();
      onRefresh();
    } else {
      onShowToast(res.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Overview Banner */}
      <div className="p-5 bg-gradient-to-r from-[#141829] via-[#101322] to-[#0c0e18] border border-[#23263b] rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-white tracking-wide">Institutional Credit Facilities & Margin Lines</h3>
            <span className="px-2 py-0.5 text-[10px] font-mono font-semibold rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
              Prime Rate: 5.25% APR
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Commercial revolving lines of credit, treasury bridge financing, and crypto-collateralized borrowing against Base L2 and Bitcoin reserve vaults.
          </p>
        </div>
      </div>

      {/* Credit Facilities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {facilities.map((fac) => {
          const utilizationPercent = ((fac.drawnBalance / fac.totalCreditLine) * 100).toFixed(1);
          return (
            <div
              key={fac.id}
              className={`p-6 bg-[#121420] border rounded-2xl transition space-y-4 ${
                selectedFacility?.id === fac.id ? 'border-amber-500/50 shadow-lg shadow-amber-950/20' : 'border-[#23263b] hover:border-[#383d5e]'
              }`}
              onClick={() => setSelectedFacility(fac)}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">{fac.facilityName}</span>
                    <span className="px-2 py-0.5 text-[10px] font-mono rounded uppercase bg-zinc-800 text-zinc-300 border border-zinc-700">
                      {fac.facilityType.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <span className="text-xs text-zinc-400 font-mono">Facility ID: {fac.id}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-mono text-zinc-500 block">APR INTEREST</span>
                  <span className="text-sm font-bold font-mono text-amber-400">{fac.interestRateApr}%</span>
                </div>
              </div>

              {/* Progress Utilization Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-zinc-400">Drawn: <strong className="text-white">${(fac.drawnBalance ?? 0).toLocaleString()}</strong></span>
                  <span className="text-zinc-400">Limit: <strong className="text-emerald-400">${(fac.totalCreditLine ?? 0).toLocaleString()}</strong></span>
                </div>
                <div className="w-full bg-[#1c1f30] h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-amber-500 to-rose-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, parseFloat(utilizationPercent))}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] font-mono text-zinc-500">
                  <span>Utilization: {utilizationPercent}%</span>
                  <span>Available to Draw: ${(fac.availableCredit ?? 0).toLocaleString()}</span>
                </div>
              </div>

              {/* Collateral & LTV Metrics */}
              {fac.collateralType && (
                <div className="grid grid-cols-3 gap-2 p-3 bg-[#0c0e18] border border-[#23263b] rounded-xl text-center">
                  <div>
                    <span className="text-[10px] font-mono text-zinc-500 block">COLLATERAL</span>
                    <span className="text-xs font-bold text-zinc-300 font-mono">{fac.collateralType}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-zinc-500 block">PLEDGED VALUE</span>
                    <span className="text-xs font-bold text-emerald-400 font-mono">${(fac.collateralValueUsd || 0).toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-zinc-500 block">HEALTH LTV</span>
                    <span className={`text-xs font-bold font-mono ${
                      (fac.ltvRatioPercent || 0) < 40 ? 'text-emerald-400' : 'text-amber-400'
                    }`}>
                      {fac.ltvRatioPercent}%
                    </span>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => {
                    setSelectedFacility(fac);
                    setActionType('draw');
                  }}
                  className="flex-1 py-2 px-3 text-xs font-bold text-white bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 rounded-xl transition shadow cursor-pointer text-center"
                >
                  Draw Down Capital
                </button>
                <button
                  onClick={() => {
                    setSelectedFacility(fac);
                    setActionType('repay');
                  }}
                  className="flex-1 py-2 px-3 text-xs font-bold text-zinc-200 bg-[#1c1f30] hover:bg-[#282c44] border border-[#2f334d] rounded-xl transition shadow cursor-pointer text-center"
                >
                  Make Repayment
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* DRAWDOWN / REPAY ACTION MODAL */}
      {actionType && selectedFacility && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#121420] border border-[#2f334d] rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#23263b] pb-3">
              <div>
                <h4 className="text-sm font-bold text-white">
                  {actionType === 'draw' ? 'Draw Capital from Line of Credit' : 'Repay Principal / Interest'}
                </h4>
                <p className="text-[11px] text-zinc-400 font-mono">{selectedFacility.facilityName}</p>
              </div>
              <button onClick={() => setActionType(null)} className="text-zinc-400 hover:text-white">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={actionType === 'draw' ? handleDrawdown : handleRepay} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-zinc-400 mb-1">
                  AMOUNT (USD) - {actionType === 'draw' ? `Max $${(selectedFacility?.availableCredit ?? 0).toLocaleString()}` : `Drawn $${(selectedFacility?.drawnBalance ?? 0).toLocaleString()}`}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-zinc-500 font-mono text-sm">$</span>
                  <input
                    type="number"
                    step="0.01"
                    min="100"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full pl-7 pr-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-sm font-mono text-white focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-zinc-400 mb-1">
                  {actionType === 'draw' ? 'CREDIT DESTINATION ACCOUNT' : 'SOURCE DEBIT ACCOUNT'}
                </label>
                <select
                  value={targetAccountId}
                  onChange={(e) => setTargetAccountId(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  {accounts.map(acc => (
                    <option key={acc.id} value={acc.id}>{acc.name} (${(acc.balance ?? acc.availableBalance ?? 0).toLocaleString()})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-zinc-400 mb-1">MEMO / REFERENCE</label>
                <input
                  type="text"
                  value={memo}
                  onChange={(e) => setMemo(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActionType(null)}
                  className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white bg-[#1c1f30] rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className={`px-5 py-2 text-xs font-bold text-white rounded-xl shadow cursor-pointer ${
                    actionType === 'draw'
                      ? 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500'
                      : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500'
                  }`}
                >
                  {loading ? 'Processing...' : actionType === 'draw' ? 'Confirm Drawdown' : 'Confirm Repayment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
