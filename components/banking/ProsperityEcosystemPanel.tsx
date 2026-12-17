import React, { useState, useEffect } from 'react';
import { ProsperityEcosystemMetrics, ProsperityDistributionRecord, InstitutionalVaultAccount } from '../../types/closedLoopBanking';
import { closedLoopBankingService } from '../../services/closedLoopBankingService';

interface ProsperityEcosystemPanelProps {
  accounts: InstitutionalVaultAccount[];
  onShowToast?: (msg: string, type?: 'success' | 'error' | 'info') => void;
  onRefreshParent?: () => void;
}

export const ProsperityEcosystemPanel: React.FC<ProsperityEcosystemPanelProps> = ({
  accounts,
  onShowToast,
  onRefreshParent
}) => {
  const [metrics, setMetrics] = useState<ProsperityEcosystemMetrics | null>(null);
  const [distributions, setDistributions] = useState<ProsperityDistributionRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Onboard State
  const [isOnboardOpen, setIsOnboardOpen] = useState<boolean>(false);
  const [participantName, setParticipantName] = useState<string>('Aurora Micro-Enterprise Cooperative');
  const [participantEntity, setParticipantEntity] = useState<string>('Aurora Community Development LLC');
  const [starterGrant, setStarterGrant] = useState<string>('5000');
  const [starterCredit, setStarterCredit] = useState<string>('15000');
  const [isOnboarding, setIsOnboarding] = useState<boolean>(false);

  // Dividend Distribution State
  const [dividendAmount, setDividendAmount] = useState<string>('50000');
  const [isDistributing, setIsDistributing] = useState<boolean>(false);

  // Staking State
  const [stakeAccountId, setStakeAccountId] = useState<string>('');
  const [stakeAmount, setStakeAmount] = useState<string>('10000');
  const [isStaking, setIsStaking] = useState<boolean>(false);

  const fetchProsperityData = async () => {
    setIsLoading(true);
    try {
      const data = await closedLoopBankingService.getProsperityMetrics();
      setMetrics(data.metrics);
      setDistributions(data.distributions);
    } catch (e: any) {
      console.warn('Failed to load prosperity metrics:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProsperityData();
    if (accounts.length > 0 && !stakeAccountId) {
      setStakeAccountId(accounts[0].id);
    }
  }, [accounts]);

  const handleOnboardParticipant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!participantName.trim()) {
      onShowToast?.('Participant name is required.', 'error');
      return;
    }

    setIsOnboarding(true);
    try {
      const res = await closedLoopBankingService.onboardParticipant({
        name: participantName.trim(),
        ownerEntity: participantEntity.trim() || 'Community Member',
        starterGrantAmount: parseFloat(starterGrant) || 5000,
        starterCreditLimit: parseFloat(starterCredit) || 10000
      });

      if (res.success) {
        onShowToast?.(res.message, 'success');
        setIsOnboardOpen(false);
        setParticipantName('');
        setParticipantEntity('');
        await fetchProsperityData();
        onRefreshParent?.();
      } else {
        onShowToast?.(res.message, 'error');
      }
    } catch (err: any) {
      onShowToast?.(`Onboarding failed: ${err.message}`, 'error');
    } finally {
      setIsOnboarding(false);
    }
  };

  const handleDistributeDividends = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(dividendAmount);
    if (isNaN(amt) || amt <= 0) {
      onShowToast?.('Please enter a valid dividend distribution pool amount.', 'error');
      return;
    }

    setIsDistributing(true);
    try {
      const res = await closedLoopBankingService.distributeDividends(amt);
      if (res.success) {
        onShowToast?.(res.message, 'success');
        await fetchProsperityData();
        onRefreshParent?.();
      } else {
        onShowToast?.(res.message, 'error');
      }
    } catch (err: any) {
      onShowToast?.(`Distribution failed: ${err.message}`, 'error');
    } finally {
      setIsDistributing(false);
    }
  };

  const handleStake = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stakeAccountId) {
      onShowToast?.('Please select an account.', 'error');
      return;
    }
    const amt = parseFloat(stakeAmount);
    if (isNaN(amt) || amt <= 0) {
      onShowToast?.('Please enter a valid stake amount.', 'error');
      return;
    }

    setIsStaking(true);
    try {
      const res = await closedLoopBankingService.stake({
        accountId: stakeAccountId,
        amount: amt
      });
      if (res.success) {
        onShowToast?.(res.message, 'success');
        await fetchProsperityData();
        onRefreshParent?.();
      } else {
        onShowToast?.(res.message, 'error');
      }
    } catch (err: any) {
      onShowToast?.(`Staking failed: ${err.message}`, 'error');
    } finally {
      setIsStaking(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Universal Prosperity Banner */}
      <div className="p-6 bg-gradient-to-r from-emerald-950 via-slate-900 to-indigo-950 rounded-2xl border border-emerald-500/30 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-xs font-mono uppercase tracking-wider text-emerald-300 font-bold">Universal Prosperity Protocol</span>
            </div>
            <h3 className="text-xl lg:text-2xl font-extrabold text-white mt-1">
              "Everyone Prospers" Autonomous Dividend & Growth Mesh
            </h3>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl">
              An inclusive, closed-loop financial architecture that guarantees every onboarded participant receives initial capitalized liquidity, zero-spread credit facilities, and continuous equal shares of all ecosystem clearing surpluses.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setIsOnboardOpen(true)}
              className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-900/40 transition-all flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
              Onboard New Participant (Grant + Credit)
            </button>
          </div>
        </div>

        {/* Real-time Prosperity KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 mt-6 pt-5 border-t border-slate-800/80">
          <div className="p-3 bg-slate-950/70 rounded-xl border border-emerald-500/20">
            <div className="text-xs text-slate-400">Total Dividends Distributed</div>
            <div className="text-lg font-mono font-black text-emerald-400 mt-0.5">
              ${(metrics?.totalDistributedDividendsUsd || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[10px] text-emerald-300/80">Shared Ecosystem Surplus</div>
          </div>
          <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800">
            <div className="text-xs text-slate-400">Universal Prosperity Pool</div>
            <div className="text-lg font-mono font-black text-white mt-0.5">
              ${(metrics?.universalProsperityPoolUsd || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[10px] text-slate-400">Ready for Distribution</div>
          </div>
          <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800">
            <div className="text-xs text-slate-400">Active Mesh Participants</div>
            <div className="text-lg font-mono font-black text-cyan-400 mt-0.5">
              {metrics?.totalParticipants || accounts.length} Entities
            </div>
            <div className="text-[10px] text-cyan-300/80">100% Capitalized</div>
          </div>
          <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800">
            <div className="text-xs text-slate-400">Avg. Member Growth</div>
            <div className="text-lg font-mono font-black text-amber-400 mt-0.5">
              +{metrics?.averageParticipantGrowthPct || 14.8}%
            </div>
            <div className="text-[10px] text-amber-300/80">Zero Debt Burden</div>
          </div>
          <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800 col-span-2 md:col-span-1">
            <div className="text-xs text-slate-400">Prosperity Index Score</div>
            <div className="text-lg font-mono font-black text-purple-400 mt-0.5">
              {metrics?.prosperityIndexScore || 100} / 100
            </div>
            <div className="text-[10px] text-purple-300/80">Optimal Equitable Flow</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Actions Column */}
        <div className="lg:col-span-5 space-y-6">
          {/* Dividend Distribution Trigger */}
          <div className="p-6 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl">
            <h4 className="text-base font-bold text-white mb-1 flex items-center gap-2">
              <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Distribute Universal Ecosystem Dividends
            </h4>
            <p className="text-xs text-slate-400 mb-4">
              Disburses an equal share of network revenue directly into every participant account instantly.
            </p>

            <form onSubmit={handleDistributeDividends} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Total Dividend Pool (USD)</label>
                <input
                  type="number"
                  value={dividendAmount}
                  onChange={(e) => setDividendAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>Eligible Accounts:</span>
                  <span className="text-white font-bold">{accounts.length}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Payout Per Participant:</span>
                  <span className="text-emerald-400 font-mono font-bold">
                    ${accounts.length > 0 ? ((parseFloat(dividendAmount) || 0) / accounts.length).toFixed(2) : '0.00'}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isDistributing}
                className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-900/30 transition-all"
              >
                {isDistributing ? 'Executing Multi-Party Distribution...' : 'Execute Universal Dividend Payout'}
              </button>
            </form>
          </div>

          {/* Staking & Community Liquidity Pool */}
          <div className="p-6 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl">
            <h4 className="text-base font-bold text-white mb-1 flex items-center gap-2">
              <svg className="w-4 h-4 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              Community Liquidity Staking Pool
            </h4>
            <p className="text-xs text-slate-400 mb-4">
              Stake idle balances to strengthen mesh liquidity and earn 100% of internal protocol yield.
            </p>

            <form onSubmit={handleStake} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Source Account</label>
                <select
                  value={stakeAccountId}
                  onChange={(e) => setStakeAccountId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                >
                  {accounts.map(acc => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} — Balance: ${acc.balance.toLocaleString()}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Amount to Stake (USD)</label>
                <input
                  type="number"
                  value={stakeAmount}
                  onChange={(e) => setStakeAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-purple-500"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isStaking}
                className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-900/30 transition-all"
              >
                {isStaking ? 'Locking in Pool...' : 'Stake into Prosperity Pool'}
              </button>
            </form>
          </div>
        </div>

        {/* Participant Mesh & Dividend History */}
        <div className="lg:col-span-7 space-y-6">
          {/* Active Participants List */}
          <div className="p-6 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-base font-bold text-white flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                Empowered Ecosystem Participants ({accounts.length})
              </h4>
              <span className="text-xs text-slate-400 font-mono">100% Solvency</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto pr-1">
              {accounts.map((acc) => (
                <div
                  key={acc.id}
                  className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 hover:border-slate-700 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h5 className="text-xs font-bold text-white truncate max-w-[140px]">{acc.name}</h5>
                      <span className="text-[10px] text-slate-400 font-mono">{acc.accountNumber}</span>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-400">
                      ${acc.balance.toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-800/80 flex justify-between text-[10px] text-slate-400">
                    <span>Collateral: {acc.collateralBackingType}</span>
                    <span className="text-cyan-300">Active Member</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Dividend Distribution History */}
          <div className="p-6 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <h4 className="text-base font-bold text-white flex items-center gap-2">
              <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              Cryptographic Dividend Distribution Ledger ({distributions.length})
            </h4>

            {distributions.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs bg-slate-950/50 rounded-xl border border-slate-800">
                No dividend payouts recorded yet. Click "Execute Universal Dividend Payout" to distribute the first ecosystem dividend.
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                {distributions.map((dist) => (
                  <div
                    key={dist.id}
                    className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">${dist.totalDistributedUsd.toLocaleString()}</span>
                        <span className="text-slate-400 font-mono">({dist.participantsCount} Recipients)</span>
                        <span className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-emerald-500/20 text-emerald-300">
                          ${dist.payoutPerParticipantUsd.toFixed(2)}/each
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                        Hash: {dist.merkleRootHash.substring(0, 20)}...
                      </div>
                    </div>
                    <div className="text-right text-[10px] text-slate-400">
                      {new Date(dist.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Onboard Modal */}
      {isOnboardOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-base font-bold text-white">Onboard New Participant with Capital & Credit</h4>
              <button
                onClick={() => setIsOnboardOpen(false)}
                className="text-slate-400 hover:text-white text-lg"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-slate-400">
              Onboarding automatically grants non-repayable starter capital and provisions an immediate zero-interest credit line.
            </p>

            <form onSubmit={handleOnboardParticipant} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Participant / Business Name</label>
                <input
                  type="text"
                  value={participantName}
                  onChange={(e) => setParticipantName(e.target.value)}
                  placeholder="e.g. Pacific Renewable Energy Co-op"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Owning Legal / Community Entity</label>
                <input
                  type="text"
                  value={participantEntity}
                  onChange={(e) => setParticipantEntity(e.target.value)}
                  placeholder="e.g. Pacific Clean Tech Trust"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Starter Grant (USD)</label>
                  <input
                    type="number"
                    value={starterGrant}
                    onChange={(e) => setStarterGrant(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                    required
                  />
                  <span className="text-[10px] text-emerald-400 mt-0.5 block">Direct Non-Repayable Grant</span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Credit Line (USD)</label>
                  <input
                    type="number"
                    value={starterCredit}
                    onChange={(e) => setStarterCredit(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                    required
                  />
                  <span className="text-[10px] text-cyan-400 mt-0.5 block">0% Spread Instant LOC</span>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsOnboardOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-semibold rounded-xl hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isOnboarding}
                  className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-bold rounded-xl hover:from-emerald-500 hover:to-teal-500"
                >
                  {isOnboarding ? 'Onboarding & Capitalizing...' : 'Onboard & Distribute Capital'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
