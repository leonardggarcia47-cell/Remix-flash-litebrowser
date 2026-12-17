import React, { useState, useEffect } from 'react';
import { BankAccount, BaseWalletConnection, AssetFunnelExecutionReport } from '../../types/banking';
import { bankingService } from '../../services/bankingService';

interface LeonardGarciaAssetFunnelSuiteProps {
  onRefreshData?: () => void;
  onOpenBase?: () => void;
}

export const LeonardGarciaAssetFunnelSuite: React.FC<LeonardGarciaAssetFunnelSuiteProps> = ({
  onRefreshData,
  onOpenBase
}) => {
  const [designatedAccounts, setDesignatedAccounts] = useState<BankAccount[]>([]);
  const [connectedWallets, setConnectedWallets] = useState<BaseWalletConnection[]>([]);
  const [isFunneling, setIsFunneling] = useState(false);
  const [funnelReport, setFunnelReport] = useState<AssetFunnelExecutionReport | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Quick Transfer State between Base Wallet and Bank Account
  const [fromEntity, setFromEntity] = useState<string>('0x2E85106E70B556bc88dd36131A2650b1bd81dF16');
  const [toEntity, setToEntity] = useState<string>('acc_lg_mercury');
  const [transferAmount, setTransferAmount] = useState<string>('50000');
  const [transferAsset, setTransferAsset] = useState<string>('USDC');
  const [isTransacting, setIsTransacting] = useState(false);
  const [txResult, setTxResult] = useState<any | null>(null);

  const loadData = () => {
    const designated = bankingService.getLeonardGarciaDesignatedAccounts();
    const wallets = bankingService.getConnectedBaseWallets();
    setDesignatedAccounts(designated);
    setConnectedWallets(wallets);
  };

  useEffect(() => {
    loadData();
  }, []);

  const totalDesignatedBalanceUsd = designatedAccounts.reduce((acc, a) => acc + (a.balance || 0), 0);
  const totalWalletValueUsd = connectedWallets.reduce((acc, w) => acc + (w.totalValueUsd || 0), 0);

  const handleExecuteFunnel = async () => {
    setIsFunneling(true);
    setStatusMessage('Initiating Automated Liquidity Funnel to Leonard Garcia Designated Repositories...');
    setFunnelReport(null);

    try {
      const report = await bankingService.funnelAllAssetsToDesignatedAccounts();
      setFunnelReport(report);
      setStatusMessage(`Successfully swept and funneled $${report.totalSweptUsd.toLocaleString()} USD across all designated accounts!`);
      loadData();
      if (onRefreshData) onRefreshData();
    } catch (err: any) {
      setStatusMessage(`Funnel execution error: ${err.message || 'Verification failed'}`);
    } finally {
      setIsFunneling(false);
    }
  };

  const handleExecuteTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(transferAmount);
    if (isNaN(num) || num <= 0) return;

    setIsTransacting(true);
    setTxResult(null);

    try {
      const res = await bankingService.executeBaseBankTransaction({
        fromWalletOrAccount: fromEntity,
        toWalletOrAccount: toEntity,
        amount: num,
        assetType: transferAsset,
        notes: `Leonard Garcia designated cross-layer settlement: ${fromEntity} -> ${toEntity}`
      });
      setTxResult(res);
      loadData();
      if (onRefreshData) onRefreshData();
    } catch (err: any) {
      setTxResult({ success: false, message: err.message || 'Transfer failed' });
    } finally {
      setIsTransacting(false);
    }
  };

  return (
    <div className="space-y-6 text-zinc-100 p-1">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-950/80 via-[#0d1226] to-[#080a14] border border-indigo-500/30 p-6 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2 flex-wrap">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                LEONARD GARCIA DESIGNATED WEALTH MATRIX
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">link</span>
                BASE L2 UCC ARTICLE 12 ACTIVE
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                FEDWIRE / FEDNOW RTGS
              </span>
            </div>

            <h2 className="text-2xl lg:text-3xl font-black tracking-tight text-white flex items-center gap-3">
              <span className="material-symbols-outlined text-indigo-400 text-3xl">account_balance_wallet</span>
              Leonard Garcia Asset Funnel & Connected Base Wallets
            </h2>
            <p className="text-sm text-zinc-400 mt-1 max-w-2xl">
              Automated institutional asset sweeping protocol aggregating all liquidity, corporate revenue,
              and crypto holdings exclusively into designated accounts for Leonard Garcia.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            <button
              onClick={handleExecuteFunnel}
              disabled={isFunneling}
              className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-400 text-zinc-950 font-black text-sm tracking-wide shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 transition-all transform active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <span className={`material-symbols-outlined text-[20px] ${isFunneling ? 'animate-spin' : ''}`}>
                {isFunneling ? 'sync' : 'filter_alt'}
              </span>
              {isFunneling ? 'FUNNELING ALL ASSETS...' : 'FUNNEL ALL ASSETS & MONEY NOW'}
            </button>
            {onOpenBase && (
              <button
                onClick={onOpenBase}
                className="px-4 py-3.5 rounded-xl bg-blue-600/30 hover:bg-blue-600/40 border border-blue-500/40 text-blue-300 font-bold text-sm flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">currency_exchange</span>
                Base L2 Hub
              </button>
            )}
          </div>
        </div>

        {/* Aggregate Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-indigo-500/20">
          <div className="p-4 rounded-xl bg-[#11162b]/80 border border-indigo-500/20">
            <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Total Designated Bank Assets</div>
            <div className="text-2xl font-black text-emerald-400 mt-1">
              ${totalDesignatedBalanceUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[11px] text-zinc-500 mt-0.5">Across 5 Designated Tier-1 Repositories</div>
          </div>

          <div className="p-4 rounded-xl bg-[#11162b]/80 border border-indigo-500/20">
            <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Total Connected Base Wallets</div>
            <div className="text-2xl font-black text-cyan-400 mt-1">
              ${totalWalletValueUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[11px] text-zinc-500 mt-0.5">3 Base L2 MPC & CER Enclaves (ETH & USDC)</div>
          </div>

          <div className="p-4 rounded-xl bg-[#11162b]/80 border border-indigo-500/20">
            <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Combined Liquid Net Capital</div>
            <div className="text-2xl font-black text-amber-300 mt-1">
              ${(totalDesignatedBalanceUsd + totalWalletValueUsd).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[11px] text-zinc-500 mt-0.5">Direct settlement & title verified</div>
          </div>
        </div>
      </div>

      {statusMessage && (
        <div className="p-4 rounded-xl bg-blue-950/40 border border-blue-500/40 text-blue-200 text-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-blue-400">info</span>
            <span>{statusMessage}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-zinc-400 hover:text-white">
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      )}

      {/* Funnel Execution Report Modal / Card */}
      {funnelReport && (
        <div className="p-6 rounded-2xl bg-[#0d1222] border border-amber-500/40 shadow-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-amber-400">verified</span>
              <h3 className="text-lg font-bold text-white">Asset Funnel Settlement Execution Report</h3>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                {funnelReport.funnelId}
              </span>
            </div>
            <button
              onClick={() => setFunnelReport(null)}
              className="text-xs text-zinc-400 hover:text-white px-2.5 py-1 rounded bg-zinc-800"
            >
              Dismiss
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <div className="p-3 rounded-lg bg-zinc-900/80 border border-zinc-800">
              <span className="text-xs text-zinc-400">Total Capital Swept:</span>
              <p className="text-lg font-bold text-emerald-400">
                ${funnelReport.totalSweptUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-zinc-900/80 border border-zinc-800">
              <span className="text-xs text-zinc-400">Source Accounts Swept:</span>
              <p className="text-lg font-bold text-white">{funnelReport.sourceAccountsCount} Accounts Consolidated</p>
            </div>
            <div className="p-3 rounded-lg bg-zinc-900/80 border border-zinc-800">
              <span className="text-xs text-zinc-400">Settled Designated Balance:</span>
              <p className="text-lg font-bold text-amber-300">
                ${funnelReport.newTotalDesignatedBalanceUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
              Automated Pro-Rata Distributions to Leonard Garcia Repositories:
            </h4>
            <div className="space-y-2">
              {funnelReport.designatedDistributions.map((dist, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-zinc-900/90 border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-semibold text-white text-sm flex items-center gap-2">
                      <span>{dist.targetAccountName}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-mono">
                        {dist.allocationPercentage}%
                      </span>
                    </div>
                    <div className="text-xs text-zinc-400 flex items-center gap-3 mt-1 flex-wrap font-mono">
                      <span>Rail: {dist.rail}</span>
                      <span>ISO Msg: {dist.isoMessageId}</span>
                      <span className="text-cyan-400 truncate max-w-[200px]">Tx: {dist.baseTxHash}</span>
                    </div>
                  </div>
                  <div className="text-right sm:self-center">
                    <span className="text-emerald-400 font-bold text-base">
                      +${dist.allocatedAmountUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                    <div className="text-[10px] text-emerald-500 font-bold uppercase">{dist.status}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-purple-950/30 border border-purple-500/30 flex items-center justify-between text-xs text-purple-200">
            <span className="font-mono">Verification Signature: {funnelReport.verificationSignature}</span>
            <span className="font-bold text-emerald-400 flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">check_circle</span>
              ALL FUNDS SECURED
            </span>
          </div>
        </div>
      )}

      {/* Designated Bank Accounts Grid */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-black text-white flex items-center gap-2">
            <span className="material-symbols-outlined text-amber-400">account_balance</span>
            Designated Bank Accounts (Leonard Garcia Primary Repositories)
          </h3>
          <span className="text-xs text-zinc-400 font-mono">
            {designatedAccounts.length} Verified Accounts Linked
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {designatedAccounts.map((acc) => (
            <div
              key={acc.id}
              className="p-5 rounded-2xl bg-gradient-to-b from-[#14182b] to-[#0c0f1c] border border-zinc-800 hover:border-indigo-500/40 transition shadow-lg space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${acc.color || 'from-blue-600 to-indigo-700'} flex items-center justify-center text-white shadow-md`}>
                    <span className="material-symbols-outlined text-[20px]">{acc.icon || 'account_balance'}</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm leading-tight">{acc.name}</h4>
                    <span className="text-xs text-zinc-400">{acc.institution}</span>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 whitespace-nowrap">
                  {acc.priorityCategory || 'DESIGNATED'}
                </span>
              </div>

              <div className="flex items-baseline justify-between pt-2 border-t border-zinc-800">
                <div>
                  <span className="text-xs text-zinc-500">Available Balance</span>
                  <div className="text-xl font-black text-white">
                    ${acc.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs text-zinc-500">Yield APY</span>
                  <div className="text-sm font-bold text-emerald-400">{acc.apy}% APY</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono bg-zinc-950/60 p-2.5 rounded-xl border border-zinc-800/80">
                <div>
                  <span className="text-zinc-500 block">Account / IBAN:</span>
                  <span className="text-zinc-300 font-semibold">{acc.displayNumber}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block">Routing / ABA:</span>
                  <span className="text-zinc-300">{acc.routingNumber}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block">Owner / Beneficiary:</span>
                  <span className="text-amber-300 font-bold truncate block">{acc.ownerName || 'Leonard Garcia'}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block">Funnel Allocation:</span>
                  <span className="text-emerald-400 font-bold">{acc.sweepAllocationPercent || 20}%</span>
                </div>
                {acc.baseWalletAddress && (
                  <div className="col-span-2 pt-1 border-t border-zinc-800 flex items-center justify-between">
                    <span className="text-zinc-500">Linked Base L2:</span>
                    <span className="text-cyan-400 font-mono text-[10px] truncate max-w-[220px]">
                      {acc.baseWalletAddress}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Connected Base L2 Wallets Section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-black text-white flex items-center gap-2">
            <span className="material-symbols-outlined text-cyan-400">token</span>
            Connected Base Wallets (Integrated with Bank Accounts)
          </h3>
          <span className="text-xs text-cyan-400 font-mono flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            Base Mainnet (ChainId 8453)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {connectedWallets.map((wallet, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-gradient-to-b from-[#0f1526] to-[#0a0d17] border border-cyan-500/20 hover:border-cyan-500/40 transition shadow-lg space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    {wallet.walletType}
                  </span>
                  <h4 className="font-bold text-white text-sm mt-1.5">{wallet.label}</h4>
                </div>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400" />
              </div>

              <div className="p-2 bg-black/40 rounded-lg border border-zinc-800 font-mono text-xs text-cyan-300 truncate">
                {wallet.walletAddress}
              </div>

              <div className="space-y-1.5 pt-1 text-xs">
                <div className="flex justify-between text-zinc-400">
                  <span>ETH Balance:</span>
                  <span className="font-bold text-white font-mono">{wallet.ethBalance} ETH</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>USDC Balance:</span>
                  <span className="font-bold text-emerald-400 font-mono">
                    ${wallet.usdcBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Tokenized Assets:</span>
                  <span className="font-bold text-purple-300 font-mono">
                    ${wallet.tokenizedAssetsUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between text-zinc-300 pt-2 border-t border-zinc-800 font-bold">
                  <span>Total Enclave Value:</span>
                  <span className="text-amber-300 font-mono text-sm">
                    ${wallet.totalValueUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-zinc-950/80 border border-zinc-800/80 text-[11px] space-y-1">
                <div className="text-zinc-500 flex items-center justify-between">
                  <span>Connected Bank Account:</span>
                  <span className="text-zinc-300 font-bold truncate max-w-[150px]">
                    {wallet.connectedBankAccountName}
                  </span>
                </div>
                <div className="text-zinc-500 flex items-center justify-between">
                  <span>Auto-Sweep Threshold:</span>
                  <span className="text-emerald-400 font-bold">${wallet.autoSweepThresholdUsd.toLocaleString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cross-Layer Instant Transaction Module: Base Wallet <-> Bank Account */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-[#12162a] via-[#0e1222] to-[#0a0c16] border border-blue-500/30 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-blue-400">swap_horiz</span>
              Instant Base Wallet ↔ Bank Account Settlement Rail
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Execute direct atomic balance transfers between connected Base L2 wallets and designated bank accounts with ISO 20022 clearing.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            SUB-SECOND SETTLEMENT (320ms)
          </span>
        </div>

        <form onSubmit={handleExecuteTransfer} className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className="text-xs font-semibold text-zinc-400 block mb-1">From (Origin):</label>
            <select
              value={fromEntity}
              onChange={(e) => setFromEntity(e.target.value)}
              className="w-full bg-[#1c2035] border border-zinc-700 text-white rounded-xl px-3 py-2.5 text-xs focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <optgroup label="Connected Base L2 Wallets">
                <option value="0x2E85106E70B556bc88dd36131A2650b1bd81dF16">
                  Leonard Garcia Primary Vault (0x2E85...dF16)
                </option>
                <option value="0x4A73B908e2dC2b678788915EbE7915F78DaF9948">
                  3-of-5 Hardware MPC Cold Enclave (0x4A73...9948)
                </option>
                <option value="0x71c84f6b5f492b4938a16dbb966cf17f9b8782a4">
                  Interbank Bridge Pool (0x71c8...82a4)
                </option>
              </optgroup>
              <optgroup label="Designated Bank Accounts">
                <option value="acc_lg_mercury">Mercury Institutional Treasury</option>
                <option value="acc_lg_fed_rrp">Federal Reserve ON RRP Master Account</option>
                <option value="acc_lg_jpm_private">JPMorgan Private Client Reserve</option>
              </optgroup>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-zinc-400 block mb-1">To (Destination):</label>
            <select
              value={toEntity}
              onChange={(e) => setToEntity(e.target.value)}
              className="w-full bg-[#1c2035] border border-zinc-700 text-white rounded-xl px-3 py-2.5 text-xs focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <optgroup label="Designated Bank Accounts">
                <option value="acc_lg_mercury">Mercury Institutional Treasury</option>
                <option value="acc_lg_fed_rrp">Federal Reserve ON RRP Master Account</option>
                <option value="acc_lg_jpm_private">JPMorgan Private Client Reserve</option>
                <option value="acc_lg_base_primary">Base L2 CER Smart Treasury Vault</option>
              </optgroup>
              <optgroup label="Connected Base L2 Wallets">
                <option value="0x2E85106E70B556bc88dd36131A2650b1bd81dF16">
                  Leonard Garcia Primary Vault (0x2E85...dF16)
                </option>
                <option value="0x4A73B908e2dC2b678788915EbE7915F78DaF9948">
                  3-of-5 Hardware MPC Cold Enclave
                </option>
              </optgroup>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-zinc-400 block mb-1">Asset & Amount (USD):</label>
            <div className="flex gap-2">
              <input
                type="number"
                value={transferAmount}
                onChange={(e) => setTransferAmount(e.target.value)}
                placeholder="50000"
                className="w-full bg-[#1c2035] border border-zinc-700 text-white rounded-xl px-3 py-2.5 text-xs font-mono focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <select
                value={transferAsset}
                onChange={(e) => setTransferAsset(e.target.value)}
                className="bg-[#1c2035] border border-zinc-700 text-white rounded-xl px-2 py-2.5 text-xs font-bold outline-none"
              >
                <option value="USDC">USDC</option>
                <option value="USD">USD</option>
                <option value="ETH">ETH</option>
                <option value="T-BILL">T-BILL</option>
              </select>
            </div>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={isTransacting}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <span className={`material-symbols-outlined text-[18px] ${isTransacting ? 'animate-spin' : ''}`}>
                {isTransacting ? 'sync' : 'send'}
              </span>
              {isTransacting ? 'Settling...' : 'EXECUTE SETTLEMENT'}
            </button>
          </div>
        </form>

        {txResult && (
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 text-xs space-y-1">
            <div className="flex items-center gap-2 text-emerald-400 font-bold">
              <span className="material-symbols-outlined text-[16px]">check_circle</span>
              <span>{txResult.message}</span>
            </div>
            {txResult.txHash && (
              <div className="text-zinc-400 font-mono flex items-center gap-3 pt-1 flex-wrap">
                <span>Base Tx: <span className="text-cyan-300">{txResult.txHash}</span></span>
                <span>ISO Msg: <span className="text-zinc-200">{txResult.isoMessageId}</span></span>
                <span>Latency: <span className="text-emerald-400">{txResult.settlementTimeMs}ms</span></span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
