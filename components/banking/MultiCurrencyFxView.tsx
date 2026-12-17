import React, { useState, useEffect } from 'react';
import { CurrencyHolding } from '../../types/banking';
import { bankingService } from '../../services/bankingService';

interface MultiCurrencyFxViewProps {
  onRefresh: () => void;
  onShowToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export const MultiCurrencyFxView: React.FC<MultiCurrencyFxViewProps> = ({
  onRefresh,
  onShowToast
}) => {
  const [holdings, setHoldings] = useState<CurrencyHolding[]>([]);
  const [loading, setLoading] = useState(false);
  const [isConvertOpen, setIsConvertOpen] = useState(false);

  // FX Form State
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('EUR');
  const [amount, setAmount] = useState<string>('50000');

  const fetchHoldings = async () => {
    setLoading(true);
    const data = await bankingService.getMultiCurrencyHoldings();
    setHoldings(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchHoldings();
  }, []);

  const totalUsdEquivalent = holdings.reduce((sum, h) => sum + (h.usdEquivalent || (h.balance * h.exchangeRateToUsd)), 0);

  // Exchange rate helper
  const fromHolding = holdings.find(h => h.currencyCode === fromCurrency);
  const toHolding = holdings.find(h => h.currencyCode === toCurrency);
  const calculatedRate = (fromHolding && toHolding && toHolding.exchangeRateToUsd > 0)
    ? (fromHolding.exchangeRateToUsd / toHolding.exchangeRateToUsd)
    : 1;
  const numAmount = parseFloat(amount || '0');
  const estimatedReceive = (numAmount * calculatedRate).toFixed(2);

  const handleConvert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fromCurrency === toCurrency) {
      onShowToast('Source and destination currencies must be different', 'error');
      return;
    }
    setLoading(true);
    const res = await bankingService.executeFxConversion({
      fromCurrency,
      toCurrency,
      fromAmount: numAmount,
      rate: calculatedRate,
      toAmount: parseFloat(estimatedReceive),
      settlementType: 'spot_instant'
    });
    setLoading(false);
    if (res.success) {
      onShowToast(res.message, 'success');
      setIsConvertOpen(false);
      fetchHoldings();
      onRefresh();
    } else {
      onShowToast(res.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 bg-[#121420] border border-[#23263b] rounded-2xl">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-white tracking-wide">Multi-Currency Global Treasury & FX Spot Desk</h3>
            <span className="px-2 py-0.5 text-[10px] font-mono font-semibold rounded bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              Continuous Linked Settlement (CLS) Active
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Hold, receive, and swap major global currencies with segregated foreign IBAN accounts and instant real-time settlement.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <span className="text-[10px] font-mono text-zinc-500 block">TOTAL FX PORTFOLIO (USD EQV)</span>
            <span className="text-sm font-bold font-mono text-emerald-400">
              ${(totalUsdEquivalent || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
          <button
            onClick={() => setIsConvertOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold rounded-xl transition shadow cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">currency_exchange</span>
            Execute FX Conversion
          </button>
        </div>
      </div>

      {/* Currency Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {holdings.map((h) => (
          <div key={h.currencyCode} className="p-5 bg-[#121420] border border-[#23263b] hover:border-cyan-500/40 rounded-2xl transition space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{h.flagEmoji}</span>
                <div>
                  <span className="text-sm font-bold text-white block">{h.currencyCode}</span>
                  <span className="text-[10px] text-zinc-400 font-mono">{h.currencyName}</span>
                </div>
              </div>
              <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-[#1c1f30] text-zinc-300">
                1 {h.currencyCode} = ${(h.exchangeRateToUsd || 1).toFixed(4)}
              </span>
            </div>

            <div>
              <span className="text-[10px] font-mono text-zinc-500 block">HOLDING BALANCE</span>
              <div className="text-xl font-bold font-mono text-white tracking-tight">
                {h.symbol}{(h.balance ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
              <span className="text-[11px] font-mono text-emerald-400">
                ≈ ${(h.usdEquivalent ?? ((h.balance || 0) * (h.exchangeRateToUsd || 1)) ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })} USD
              </span>
            </div>

            <div className="pt-2 border-t border-[#23263b] flex items-center justify-between text-[11px] font-mono text-zinc-400">
              <span className="truncate max-w-[140px]" title={h.iban || ''}>IBAN: {(h.iban || '').slice(0, 8)}...</span>
              <button
                onClick={() => {
                  setFromCurrency(h.currencyCode === 'USD' ? 'EUR' : 'USD');
                  setToCurrency(h.currencyCode);
                  setIsConvertOpen(true);
                }}
                className="text-cyan-400 hover:underline font-semibold cursor-pointer"
              >
                Trade
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* FX SPOT CONVERSION MODAL */}
      {isConvertOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#121420] border border-[#2f334d] rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#23263b] pb-3">
              <div>
                <h4 className="text-sm font-bold text-white">Institutional FX Spot Conversion Desk</h4>
                <p className="text-[11px] text-zinc-400 font-mono">Zero Slippage • Immediate Settled Ledger</p>
              </div>
              <button onClick={() => setIsConvertOpen(false)} className="text-zinc-400 hover:text-white cursor-pointer">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleConvert} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1">YOU PAY (FROM)</label>
                  <select
                    value={fromCurrency}
                    onChange={(e) => setFromCurrency(e.target.value)}
                    className="w-full px-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500"
                  >
                    {holdings.map(h => (
                      <option key={h.currencyCode} value={h.currencyCode}>
                        {h.currencyCode} ({h.symbol}{(h.balance ?? 0).toLocaleString()})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1">YOU RECEIVE (TO)</label>
                  <select
                    value={toCurrency}
                    onChange={(e) => setToCurrency(e.target.value)}
                    className="w-full px-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500"
                  >
                    {holdings.map(h => (
                      <option key={h.currencyCode} value={h.currencyCode}>
                        {h.currencyCode} ({h.currencyName})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-zinc-400 mb-1">AMOUNT TO CONVERT ({fromCurrency})</label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-sm font-mono text-white focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>

              {/* Live Quotation Summary */}
              <div className="p-3 bg-[#0a0c14] border border-[#23263b] rounded-xl space-y-1.5 font-mono text-xs">
                <div className="flex justify-between text-zinc-400">
                  <span>Indicative Exchange Rate:</span>
                  <span className="text-white">1 {fromCurrency} = {calculatedRate.toFixed(5)} {toCurrency}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Estimated Output:</span>
                  <span className="text-emerald-400 font-bold">{estimatedReceive} {toCurrency}</span>
                </div>
                <div className="flex justify-between text-zinc-500 text-[10px]">
                  <span>Fee / Wholesale Spread:</span>
                  <span>$0.00 (Institutional Zero Fee Tier)</span>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsConvertOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white bg-[#1c1f30] rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 rounded-xl shadow cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Executing FX Swap...' : 'Confirm FX Conversion'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
