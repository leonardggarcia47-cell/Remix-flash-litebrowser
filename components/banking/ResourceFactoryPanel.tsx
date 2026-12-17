import React, { useState, useEffect } from 'react';
import { EcosystemResource, InstitutionalVaultAccount } from '../../types/closedLoopBanking';
import { closedLoopBankingService } from '../../services/closedLoopBankingService';

interface ResourceFactoryPanelProps {
  accounts: InstitutionalVaultAccount[];
  onShowToast?: (msg: string, type?: 'success' | 'error' | 'info') => void;
  onRefreshParent?: () => void;
}

export const ResourceFactoryPanel: React.FC<ResourceFactoryPanelProps> = ({
  accounts,
  onShowToast,
  onRefreshParent
}) => {
  const [resources, setResources] = useState<EcosystemResource[]>([]);
  const [totalValuationUsd, setTotalValuationUsd] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isCreating, setIsCreating] = useState<boolean>(false);

  // Form State
  const [resName, setResName] = useState<string>('');
  const [resType, setResType] = useState<'COMPUTE_POWER' | 'IP_PATENT_CAPITAL' | 'TREASURY_RESERVE_UNITS' | 'ENERGY_CREDITS' | 'CONTROLLABLE_ELECTRONIC_RECORD'>('IP_PATENT_CAPITAL');
  const [resValuation, setResValuation] = useState<string>('500000');
  const [resUnits, setResUnits] = useState<string>('100');
  const [resUnitLabel, setResUnitLabel] = useState<string>('Patent Units');
  const [resOwner, setResOwner] = useState<string>('Omni Genesis Research Lab');
  const [resVaultAccount, setResVaultAccount] = useState<string>('');
  const [resDescription, setResDescription] = useState<string>('High-throughput quantum cryptographic ledger algorithms and patent documentation.');

  const fetchResources = async () => {
    setIsLoading(true);
    try {
      const data = await closedLoopBankingService.getResources();
      setResources(data.resources);
      setTotalValuationUsd(data.totalValuationUsd);
    } catch (e: any) {
      console.warn('Failed to load resources:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
    if (accounts.length > 0 && !resVaultAccount) {
      setResVaultAccount(accounts[0].id);
    }
  }, [accounts]);

  const handleCreateResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resName.trim()) {
      onShowToast?.('Resource name is required.', 'error');
      return;
    }
    const val = parseFloat(resValuation);
    const units = parseFloat(resUnits);
    if (isNaN(val) || val <= 0 || isNaN(units) || units <= 0) {
      onShowToast?.('Please enter valid numeric valuation and units.', 'error');
      return;
    }

    setIsCreating(true);
    try {
      const res = await closedLoopBankingService.createResource({
        name: resName.trim(),
        resourceType: resType,
        valuationUsd: val,
        units: units,
        unitLabel: resUnitLabel.trim() || 'Units',
        ownerEntity: resOwner.trim() || 'Omni Institutional Network',
        collateralVaultAccountId: resVaultAccount || undefined,
        description: resDescription.trim()
      });

      if (res.success) {
        onShowToast?.(res.message, 'success');
        setResName('');
        setResDescription('');
        await fetchResources();
        onRefreshParent?.();
      } else {
        onShowToast?.(res.message, 'error');
      }
    } catch (err: any) {
      onShowToast?.(`Creation failed: ${err.message}`, 'error');
    } finally {
      setIsCreating(false);
    }
  };

  const getBadgeColor = (type: string) => {
    switch (type) {
      case 'IP_PATENT_CAPITAL': return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      case 'COMPUTE_POWER': return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30';
      case 'TREASURY_RESERVE_UNITS': return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      case 'ENERGY_CREDITS': return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      default: return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Capitalization Banner */}
      <div className="p-6 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-400 animate-pulse" />
              <span className="text-xs font-mono uppercase tracking-wider text-purple-300 font-semibold">Autonomous Resource Engine</span>
            </div>
            <h3 className="text-xl font-extrabold text-white mt-1">
              Real-World Asset & Resource Capitalization
            </h3>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">
              Creates internal institutional resources—such as Compute Clusters, Patent IP, Clean Energy, and Controllable Electronic Records—which immediately back currency generation and empower community credit.
            </p>
          </div>

          <div className="p-4 bg-slate-950/80 rounded-xl border border-purple-500/30 min-w-[220px]">
            <div className="text-xs text-slate-400 font-medium">Total Capitalized Resources</div>
            <div className="text-2xl font-mono font-black text-purple-400 mt-0.5">
              ${totalValuationUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="text-[10px] text-emerald-400 font-semibold mt-1 flex items-center gap-1">
              <span>●</span> {resources.length} Productive Assets Active
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Creation Form */}
        <div className="lg:col-span-5 p-6 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl">
          <h4 className="text-base font-bold text-white mb-1 flex items-center gap-2">
            <svg className="w-4 h-4 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Mint & Register New Resource
          </h4>
          <p className="text-xs text-slate-400 mb-4">
            Register productive collateral to expand the closed-loop credit ceiling for all participants.
          </p>

          <form onSubmit={handleCreateResource} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Resource Title</label>
              <input
                type="text"
                value={resName}
                onChange={(e) => setResName(e.target.value)}
                placeholder="e.g. Distributed AI Inference Matrix Cluster"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Resource Category</label>
                <select
                  value={resType}
                  onChange={(e: any) => {
                    setResType(e.target.value);
                    if (e.target.value === 'COMPUTE_POWER') setResUnitLabel('TFLOPS');
                    else if (e.target.value === 'ENERGY_CREDITS') setResUnitLabel('MWh');
                    else if (e.target.value === 'TREASURY_RESERVE_UNITS') setResUnitLabel('Bond Units');
                    else setResUnitLabel('IP Shares');
                  }}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                >
                  <option value="IP_PATENT_CAPITAL">IP & Patent Capital</option>
                  <option value="COMPUTE_POWER">Compute Infrastructure</option>
                  <option value="TREASURY_RESERVE_UNITS">Treasury Reserve Units</option>
                  <option value="ENERGY_CREDITS">Clean Energy Credits</option>
                  <option value="CONTROLLABLE_ELECTRONIC_RECORD">UCC CER Record</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Valuation (USD Backing)</label>
                <input
                  type="number"
                  value={resValuation}
                  onChange={(e) => setResValuation(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-purple-500"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Quantity (Units)</label>
                <input
                  type="number"
                  value={resUnits}
                  onChange={(e) => setResUnits(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-purple-500"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Unit Label</label>
                <input
                  type="text"
                  value={resUnitLabel}
                  onChange={(e) => setResUnitLabel(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Owner / Contributing Entity</label>
              <input
                type="text"
                value={resOwner}
                onChange={(e) => setResOwner(e.target.value)}
                placeholder="e.g. Apex Quantum Research Consortium"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Backing Vault Account</label>
              <select
                value={resVaultAccount}
                onChange={(e) => setResVaultAccount(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
              >
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} ({acc.accountNumber}) — ${acc.balance.toLocaleString()}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Collateral Specifications & Description</label>
              <textarea
                value={resDescription}
                onChange={(e) => setResDescription(e.target.value)}
                rows={2}
                placeholder="Details of physical, cryptographic, or patent assets backing this resource..."
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500 resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={isCreating}
              className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-900/30 transition-all"
            >
              {isCreating ? 'Minting & Capitalizing...' : 'Mint Resource & Expand Credit Base'}
            </button>
          </form>
        </div>

        {/* Resources List */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-base font-bold text-white flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Active System Resources ({resources.length})
            </h4>
            <button
              onClick={fetchResources}
              className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700"
            >
              Refresh Assets
            </button>
          </div>

          {isLoading ? (
            <div className="p-8 text-center text-slate-500 text-xs font-mono">
              Scanning cryptographic resource registry...
            </div>
          ) : resources.length === 0 ? (
            <div className="p-8 text-center bg-slate-900/40 rounded-2xl border border-slate-800 text-slate-400 text-xs">
              No resources created yet. Mint your first resource on the left to establish the ecosystem base.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {resources.map((res) => (
                <div
                  key={res.id}
                  className="p-4 bg-slate-900/90 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all shadow-lg flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded-full border ${getBadgeColor(res.resourceType)}`}>
                        {res.resourceType.replace(/_/g, ' ')}
                      </span>
                      <span className="text-xs font-mono font-bold text-emerald-400">
                        ${res.valuationUsd.toLocaleString()}
                      </span>
                    </div>

                    <h5 className="text-sm font-bold text-white mt-2 leading-tight">
                      {res.name}
                    </h5>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                      {res.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800/80 text-[11px] space-y-1">
                    <div className="flex justify-between text-slate-400">
                      <span>Owner:</span>
                      <span className="text-slate-200 font-medium truncate max-w-[150px]">{res.ownerEntity}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Capacity:</span>
                      <span className="text-slate-200 font-mono">{res.units.toLocaleString()} {res.unitLabel}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Perfection Proof:</span>
                      <span className="text-purple-300 font-mono text-[10px]">{res.perfectionHash.substring(0, 14)}...</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
