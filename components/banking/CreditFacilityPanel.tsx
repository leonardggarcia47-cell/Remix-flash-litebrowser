import React, { useState, useEffect } from 'react';
import { CreditFacility, InstitutionalVaultAccount } from '../../types/closedLoopBanking';
import { closedLoopBankingService } from '../../services/closedLoopBankingService';

interface CreditFacilityPanelProps {
  accounts: InstitutionalVaultAccount[];
  onShowToast?: (msg: string, type?: 'success' | 'error' | 'info') => void;
  onRefreshParent?: () => void;
}

export const CreditFacilityPanel: React.FC<CreditFacilityPanelProps> = ({
  accounts,
  onShowToast,
  onRefreshParent
}) => {
  const [facilities, setFacilities] = useState<CreditFacility[]>([]);
  const [totalLimit, setTotalLimit] = useState<number>(0);
  const [totalDrawn, setTotalDrawn] = useState<number>(0);
  const [totalAvailable, setTotalAvailable] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Drawdown State
  const [selectedFacilityId, setSelectedFacilityId] = useState<string>('');
  const [drawAmount, setDrawAmount] = useState<string>('50000');
  const [drawMemo, setDrawMemo] = useState<string>('Working Capital & Ecosystem Development Draw');
  const [isDrawing, setIsDrawing] = useState<boolean>(false);

  // Repayment State
  const [repayFacilityId, setRepayFacilityId] = useState<string>('');
  const [repayAmount, setRepayAmount] = useState<string>('25000');
  const [repayMemo, setRepayMemo] = useState<string>('Routine Credit Line Rebalancing');
  const [isRepaying, setIsRepaying] = useState<boolean>(false);

  // Apply Form State
  const [isApplyModalOpen, setIsApplyModalOpen] = useState<boolean>(false);
  const [applyAccountId, setApplyAccountId] = useState<string>('');
  const [applyLimit, setApplyLimit] = useState<string>('250000');
  const [applyCollateral, setApplyCollateral] = useState<string>('375000');
  const [isApplying, setIsApplying] = useState<boolean>(false);

  const fetchCreditFacilities = async () => {
    setIsLoading(true);
    try {
      const data = await closedLoopBankingService.getCreditFacilities();
      setFacilities(data.facilities);
      setTotalLimit(data.totalLimitUsd);
      setTotalDrawn(data.totalDrawnUsd);
      setTotalAvailable(data.totalAvailableUsd);

      if (data.facilities.length > 0) {
        if (!selectedFacilityId) setSelectedFacilityId(data.facilities[0].id);
        if (!repayFacilityId) setRepayFacilityId(data.facilities[0].id);
      }
    } catch (e: any) {
      console.warn('Failed to load credit facilities:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCreditFacilities();
    if (accounts.length > 0 && !applyAccountId) {
      setApplyAccountId(accounts[0].id);
    }
  }, [accounts]);

  const handleDrawCredit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFacilityId) {
      onShowToast?.('Please select a credit facility.', 'error');
      return;
    }
    const amt = parseFloat(drawAmount);
    if (isNaN(amt) || amt <= 0) {
      onShowToast?.('Please enter a valid draw amount.', 'error');
      return;
    }

    setIsDrawing(true);
    try {
      const res = await closedLoopBankingService.drawCredit({
        creditFacilityId: selectedFacilityId,
        amount: amt,
        memo: drawMemo
      });

      if (res.success) {
        onShowToast?.(res.message, 'success');
        await fetchCreditFacilities();
        onRefreshParent?.();
      } else {
        onShowToast?.(res.message, 'error');
      }
    } catch (err: any) {
      onShowToast?.(`Drawdown failed: ${err.message}`, 'error');
    } finally {
      setIsDrawing(false);
    }
  };

  const handleRepayCredit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repayFacilityId) {
      onShowToast?.('Please select a credit facility to repay.', 'error');
      return;
    }
    const amt = parseFloat(repayAmount);
    if (isNaN(amt) || amt <= 0) {
      onShowToast?.('Please enter a valid repayment amount.', 'error');
      return;
    }

    setIsRepaying(true);
    try {
      const res = await closedLoopBankingService.repayCredit({
        creditFacilityId: repayFacilityId,
        amount: amt,
        memo: repayMemo
      });

      if (res.success) {
        onShowToast?.(res.message, 'success');
        await fetchCreditFacilities();
        onRefreshParent?.();
      } else {
        onShowToast?.(res.message, 'error');
      }
    } catch (err: any) {
      onShowToast?.(`Repayment failed: ${err.message}`, 'error');
    } finally {
      setIsRepaying(false);
    }
  };

  const handleApplyCredit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyAccountId) {
      onShowToast?.('Please select an account.', 'error');
      return;
    }
    const limit = parseFloat(applyLimit);
    const collateral = parseFloat(applyCollateral);
    if (isNaN(limit) || limit <= 0) {
      onShowToast?.('Please enter a valid credit limit.', 'error');
      return;
    }

    setIsApplying(true);
    try {
      const res = await closedLoopBankingService.applyForCredit({
        accountId: applyAccountId,
        creditLimitUsd: limit,
        collateralLockedUsd: collateral || limit * 1.5,
        terms: 'Closed-Loop 0% Interest Institutional Core Resource Credit'
      });

      if (res.success) {
        onShowToast?.(res.message, 'success');
        setIsApplyModalOpen(false);
        await fetchCreditFacilities();
        onRefreshParent?.();
      } else {
        onShowToast?.(res.message, 'error');
      }
    } catch (err: any) {
      onShowToast?.(`Application failed: ${err.message}`, 'error');
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Credit Summary Banner */}
      <div className="p-6 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
              <span className="text-xs font-mono uppercase tracking-wider text-cyan-300 font-semibold">Autonomous Liquidity & Credit Engine</span>
            </div>
            <h3 className="text-xl font-extrabold text-white mt-1">
              Resource-Backed Institutional Credit Facilities
            </h3>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">
              Eliminates predatory commercial banking spreads. Converts internal ecosystem resources directly into instant credit lines for members, businesses, and community accounts.
            </p>
          </div>

          <button
            onClick={() => setIsApplyModalOpen(true)}
            className="px-4 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-cyan-900/30 transition-all flex items-center gap-2 self-start lg:self-auto"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Open New Credit Line
          </button>
        </div>

        {/* Real-time KPI Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-5 border-t border-slate-800/80">
          <div className="p-4 bg-slate-950/70 rounded-xl border border-slate-800">
            <div className="text-xs text-slate-400">Total Credit Line Capacity</div>
            <div className="text-xl font-mono font-black text-white mt-0.5">
              ${totalLimit.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[10px] text-cyan-400 mt-1">Resource-Collateralized</div>
          </div>
          <div className="p-4 bg-slate-950/70 rounded-xl border border-slate-800">
            <div className="text-xs text-slate-400">Active Drawn Liquidity</div>
            <div className="text-xl font-mono font-black text-amber-400 mt-0.5">
              ${totalDrawn.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[10px] text-slate-400 mt-1">
              {totalLimit > 0 ? ((totalDrawn / totalLimit) * 100).toFixed(1) : 0}% Utilized
            </div>
          </div>
          <div className="p-4 bg-slate-950/70 rounded-xl border border-slate-800">
            <div className="text-xs text-slate-400">Available Instant Draw</div>
            <div className="text-xl font-mono font-black text-emerald-400 mt-0.5">
              ${totalAvailable.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[10px] text-emerald-400 mt-1">0% Spread / Zero Wire Fees</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Drawdown & Repay Controls */}
        <div className="lg:col-span-5 space-y-6">
          {/* Drawdown Panel */}
          <div className="p-6 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl">
            <h4 className="text-base font-bold text-white mb-1 flex items-center gap-2">
              <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
              Drawdown Capital from Credit Facility
            </h4>
            <p className="text-xs text-slate-400 mb-4">
              Instantly mints and credits $INST-USD to your institutional account.
            </p>

            <form onSubmit={handleDrawCredit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Target Credit Facility</label>
                <select
                  value={selectedFacilityId}
                  onChange={(e) => setSelectedFacilityId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500"
                >
                  {facilities.map(fac => (
                    <option key={fac.id} value={fac.id}>
                      {fac.accountName} — Avail: ${fac.availableCreditUsd.toLocaleString()} (Limit: ${fac.creditLimitUsd.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Drawdown Amount (USD)</label>
                <input
                  type="number"
                  value={drawAmount}
                  onChange={(e) => setDrawAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Business Memo / Allocation</label>
                <input
                  type="text"
                  value={drawMemo}
                  onChange={(e) => setDrawMemo(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <button
                type="submit"
                disabled={isDrawing || facilities.length === 0}
                className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-900/30 transition-all disabled:opacity-50"
              >
                {isDrawing ? 'Executing Drawdown...' : 'Execute Instant Credit Drawdown'}
              </button>
            </form>
          </div>

          {/* Repayment Panel */}
          <div className="p-6 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl">
            <h4 className="text-base font-bold text-white mb-1 flex items-center gap-2">
              <svg className="w-4 h-4 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
              Repay Credit Line (Restore Capacity)
            </h4>
            <p className="text-xs text-slate-400 mb-4">
              Debits account balance and restores available credit facility headroom.
            </p>

            <form onSubmit={handleRepayCredit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Target Credit Facility</label>
                <select
                  value={repayFacilityId}
                  onChange={(e) => setRepayFacilityId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500"
                >
                  {facilities.map(fac => (
                    <option key={fac.id} value={fac.id}>
                      {fac.accountName} — Drawn: ${fac.drawnAmountUsd.toLocaleString()}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Repayment Amount (USD)</label>
                <input
                  type="number"
                  value={repayAmount}
                  onChange={(e) => setRepayAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isRepaying || facilities.length === 0}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl border border-slate-700 transition-all disabled:opacity-50"
              >
                {isRepaying ? 'Processing Repayment...' : 'Repay Line of Credit'}
              </button>
            </form>
          </div>
        </div>

        {/* Active Credit Facilities Grid */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-base font-bold text-white flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400" />
              Active Credit Facilities ({facilities.length})
            </h4>
            <button
              onClick={fetchCreditFacilities}
              className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700"
            >
              Refresh Credit Lines
            </button>
          </div>

          {isLoading ? (
            <div className="p-8 text-center text-slate-500 text-xs font-mono">
              Loading credit facility ledgers...
            </div>
          ) : facilities.length === 0 ? (
            <div className="p-8 text-center bg-slate-900/40 rounded-2xl border border-slate-800 text-slate-400 text-xs">
              No credit facilities active. Click "Open New Credit Line" above to provision one.
            </div>
          ) : (
            <div className="space-y-4">
              {facilities.map((fac) => {
                const utilPct = fac.creditLimitUsd > 0 ? (fac.drawnAmountUsd / fac.creditLimitUsd) * 100 : 0;
                return (
                  <div
                    key={fac.id}
                    className="p-5 bg-slate-900/90 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all shadow-lg"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h5 className="text-sm font-bold text-white">{fac.accountName}</h5>
                          <span className="px-2 py-0.5 text-[10px] font-mono rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            {fac.status}
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          Facility ID: <span className="font-mono text-slate-300">{fac.id}</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-xs text-slate-400">Available Headroom</div>
                        <div className="text-base font-mono font-bold text-emerald-400">
                          ${fac.availableCreditUsd.toLocaleString()}
                        </div>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mt-4">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-400">
                          Drawn: <strong className="text-amber-300 font-mono">${fac.drawnAmountUsd.toLocaleString()}</strong>
                        </span>
                        <span className="text-slate-400">
                          Limit: <strong className="text-white font-mono">${fac.creditLimitUsd.toLocaleString()}</strong>
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                        <div
                          className={`h-full transition-all duration-500 ${
                            utilPct > 80 ? 'bg-rose-500' : utilPct > 50 ? 'bg-amber-500' : 'bg-cyan-500'
                          }`}
                          style={{ width: `${Math.min(utilPct, 100)}%` }}
                        />
                      </div>
                    </div>

                    {/* Footer Details */}
                    <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                      <div>
                        <span>Interest Rate: </span>
                        <span className="text-emerald-300 font-mono font-bold">{fac.interestRateAnnualPct}% (Zero Spread)</span>
                      </div>
                      <div>
                        <span>Locked Collateral: </span>
                        <span className="text-slate-200 font-mono">${fac.collateralLockedUsd.toLocaleString()}</span>
                      </div>
                      <div className="truncate max-w-[200px]">
                        <span>Terms: </span>
                        <span className="text-slate-300">{fac.terms}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Apply Modal */}
      {isApplyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-base font-bold text-white">Apply for Autonomous Credit Facility</h4>
              <button
                onClick={() => setIsApplyModalOpen(false)}
                className="text-slate-400 hover:text-white text-lg"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-slate-400">
              Provision a new zero-fee line of credit backed by institutional resource collateral.
            </p>

            <form onSubmit={handleApplyCredit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Target Account</label>
                <select
                  value={applyAccountId}
                  onChange={(e) => setApplyAccountId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500"
                >
                  {accounts.map(acc => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} ({acc.accountNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Requested Credit Limit (USD)</label>
                <input
                  type="number"
                  value={applyLimit}
                  onChange={(e) => {
                    setApplyLimit(e.target.value);
                    const l = parseFloat(e.target.value) || 0;
                    setApplyCollateral((l * 1.5).toString());
                  }}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Collateral Valuation Pledged (USD)</label>
                <input
                  type="number"
                  value={applyCollateral}
                  onChange={(e) => setApplyCollateral(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsApplyModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-semibold rounded-xl hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isApplying}
                  className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white text-xs font-bold rounded-xl hover:from-cyan-500 hover:to-blue-500"
                >
                  {isApplying ? 'Approving...' : 'Approve & Create Facility'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
