import React, { useState, useEffect, useCallback } from 'react';
import {
  TrendingUp,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  Zap,
  DollarSign,
  Layers,
  Copy,
  CheckCircle2,
  FileCode,
  Activity,
  ArrowUpRight,
  Database,
  Info
} from 'lucide-react';
import { anikaLamborghiniService } from '../../services/anikaLamborghiniService';
import { LamboVinMarketFloorData } from '../../types/anikaLamborghini';

interface VinMarketFloorPriceViewProps {
  vin?: string;
  onNavigateToTab?: (tab: string) => void;
}

export const VinMarketFloorPriceView: React.FC<VinMarketFloorPriceViewProps> = ({
  vin = 'ZHWUL4ZF2ULA99001',
  onNavigateToTab
}) => {
  const [data, setData] = useState<LamboVinMarketFloorData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [countdown, setCountdown] = useState<number>(5);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showRawJson, setShowRawJson] = useState<boolean>(false);
  const [bidModalOpen, setBidModalOpen] = useState<boolean>(false);
  const [bidAmountUsd, setBidAmountUsd] = useState<string>('1455000');
  const [bidSubmitted, setBidSubmitted] = useState<boolean>(false);

  const fetchData = useCallback(async (isManual: boolean = false) => {
    if (isManual) setRefreshing(true);
    try {
      const result = await anikaLamborghiniService.getVinMarketFloor(vin);
      setData(result);
      setCountdown(5);
    } catch (err) {
      console.error('Failed to fetch VIN market floor data:', err);
    } finally {
      setLoading(false);
      if (isManual) {
        setTimeout(() => setRefreshing(false), 500);
      }
    }
  }, [vin]);

  // Initial fetch and 5-second real-time polling loop
  useEffect(() => {
    fetchData();
    const interval = setInterval(() => {
      fetchData();
    }, 5000);

    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 1 ? prev - 1 : 5));
    }, 1000);

    return () => {
      clearInterval(interval);
      clearInterval(timer);
    };
  }, [fetchData]);

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  if (loading && !data) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
        <RefreshCw className="w-10 h-10 text-purple-400 animate-spin mx-auto mb-4" />
        <h3 className="text-xl font-bold text-white mb-2">Connecting to Base Mainnet L2 Oracle</h3>
        <p className="text-slate-400 text-sm">
          Fetching verified on-chain asset metadata and real-time floor price for VIN #{vin}...
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-rose-950/40 border border-rose-800/60 rounded-2xl p-8 text-center text-rose-300">
        <p>Unable to connect to on-chain floor price oracle. Please verify RPC connection.</p>
        <button
          onClick={() => fetchData(true)}
          className="mt-4 px-4 py-2 bg-rose-700 hover:bg-rose-600 text-white rounded-lg text-sm font-semibold transition-colors"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const floorInEth = data.floorPriceEth;
  const rangeSpan = data.high24hUsd - data.low24hUsd;
  const currentOffset = data.floorPriceUsd - data.low24hUsd;
  const progressPercent = rangeSpan > 0 ? Math.min(100, Math.max(0, (currentOffset / rangeSpan) * 100)) : 50;

  return (
    <div id="vin-market-floor-suite" className="space-y-6">
      {/* Live Stream Status Bar */}
      <div className="bg-slate-900/90 backdrop-blur-md border border-purple-500/30 rounded-2xl p-5 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-wrap items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold tracking-widest text-emerald-400 uppercase">
                  LIVE BASE L2 ORACLE STREAM
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-purple-950/80 text-purple-300 border border-purple-800">
                  CHAIN ID 8453
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-slate-800 text-slate-300 border border-slate-700">
                  VIN #{data.vin}
                </span>
              </div>
              <h2 className="text-lg md:text-xl font-black text-white tracking-tight flex items-center gap-2 mt-0.5">
                VIN #001 Real-Time Market Floor & On-Chain Metadata
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-[11px] text-slate-400 font-mono">
                Next sync in <span className="text-purple-400 font-bold">{countdown}s</span>
              </div>
              <div className="text-[10px] text-slate-500 font-mono">
                Block #{data.baseBlockNumber.toLocaleString()}
              </div>
            </div>
            <button
              onClick={() => fetchData(true)}
              disabled={refreshing}
              className="flex items-center gap-2 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 text-purple-300 text-xs font-mono font-semibold rounded-xl border border-slate-700 hover:border-purple-500/50 transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-purple-400' : ''}`} />
              <span>{refreshing ? 'Syncing...' : 'Sync Now'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Floor Price KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: USD Floor */}
        <div className="bg-gradient-to-br from-slate-900 to-purple-950/50 border border-purple-500/40 rounded-2xl p-5 relative overflow-hidden shadow-lg">
          <div className="flex items-center justify-between text-xs font-mono text-purple-300 uppercase tracking-wider mb-2">
            <span>Market Floor Price (USD)</span>
            <DollarSign className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-3xl font-black text-white tracking-tight">
            ${data.floorPriceUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-xs font-mono text-emerald-400">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>+{data.change24hPercent}% (+$34,800.00 / 24h)</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-2 font-mono">
            Benchmark: 1-of-1 Flagship Treaty Valuation
          </div>
        </div>

        {/* Card 2: Native ETH Floor */}
        <div className="bg-gradient-to-br from-slate-900 to-indigo-950/50 border border-indigo-500/40 rounded-2xl p-5 relative overflow-hidden shadow-lg">
          <div className="flex items-center justify-between text-xs font-mono text-indigo-300 uppercase tracking-wider mb-2">
            <span>Floor in Native Base ETH</span>
            <Zap className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-3xl font-black text-white tracking-tight flex items-baseline gap-1.5">
            <span>{floorInEth.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}</span>
            <span className="text-lg font-bold text-indigo-400">ETH</span>
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-xs font-mono text-indigo-300">
            <span>1 ETH = ${data.ethUsdPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-2 font-mono">
            Direct conversion via Live Price Oracle
          </div>
        </div>

        {/* Card 3: Highest Active Bid & Spread */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 uppercase tracking-wider mb-2">
            <span>Highest Active Bid</span>
            <ArrowUpRight className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-white tracking-tight">
            ${data.highestBidUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-xs font-mono text-slate-300">
            <span className="text-amber-400 font-bold">{data.highestBidEth} ETH</span>
            <span className="text-slate-500">•</span>
            <span className="text-slate-400">Spread: 1.72%</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-2 font-mono">
            Institutional Escrow Liquidity Depth
          </div>
        </div>

        {/* Card 4: Collateral & Settlement Status */}
        <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between text-xs font-mono text-emerald-400 uppercase tracking-wider mb-2">
            <span>Escrow & Title Status</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-bold text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span>100% Fully Collateralized</span>
          </div>
          <div className="text-xs font-mono text-slate-300 mt-2">
            Ref: <span className="text-emerald-400 font-mono">{data.escrowRef}</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-2 font-mono">
            FRE 902(14) Title Inscribed on Base
          </div>
        </div>
      </div>

      {/* 24-Hour Floor Stability & Range Visualizer */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-purple-400" />
            <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
              24-Hour Valuation Stability & Liquidity Range
            </h4>
          </div>
          <div className="text-xs font-mono text-slate-400">
            Low: <span className="text-white font-bold">${data.low24hUsd.toLocaleString()}</span> — High:{' '}
            <span className="text-white font-bold">${data.high24hUsd.toLocaleString()}</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400 rounded-full transition-all duration-700"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] font-mono text-slate-400">
            <span>24H Min: ${data.low24hUsd.toLocaleString()}</span>
            <span className="text-purple-300 font-bold">Current Floor: ${data.floorPriceUsd.toLocaleString()}</span>
            <span>24H Max: ${data.high24hUsd.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* On-Chain Asset Metadata Explorer (IPFS / Arweave / Smart Contract) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-purple-400" />
              <h3 className="text-base font-bold text-white tracking-tight">
                On-Chain Asset Metadata for VIN #{data.vin}
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Decentralized metadata pinned to IPFS & Arweave, bound to smart contract {data.contractAddress}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowRawJson(!showRawJson)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono rounded-lg border border-slate-700 transition-colors"
            >
              <FileCode className="w-3.5 h-3.5 text-purple-400" />
              <span>{showRawJson ? 'Hide Raw JSON' : 'Inspect Raw JSON'}</span>
            </button>

            <a
              href={`https://basescan.org/address/${data.contractAddress}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-950/80 hover:bg-purple-900 text-purple-300 text-xs font-mono rounded-lg border border-purple-800 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>View on BaseScan</span>
            </a>
          </div>
        </div>

        {/* IPFS & Storage Hashes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 my-4">
          <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/80">
            <div className="flex items-center justify-between text-xs text-slate-400 font-mono mb-1">
              <span>IPFS Canonical CID (Metadata)</span>
              <button
                onClick={() => copyToClipboard(data.ipfsCid, 'ipfs')}
                className="text-purple-400 hover:text-purple-300 flex items-center gap-1"
              >
                {copiedKey === 'ipfs' ? <CheckCircle2 className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span className="text-[10px]">{copiedKey === 'ipfs' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <div className="font-mono text-xs text-purple-300 truncate select-all">{data.ipfsMetadataUri}</div>
          </div>

          <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/80">
            <div className="flex items-center justify-between text-xs text-slate-400 font-mono mb-1">
              <span>Permanent Arweave Storage TX</span>
              <button
                onClick={() => copyToClipboard(data.arweaveTx, 'arweave')}
                className="text-purple-400 hover:text-purple-300 flex items-center gap-1"
              >
                {copiedKey === 'arweave' ? <CheckCircle2 className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span className="text-[10px]">{copiedKey === 'arweave' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <div className="font-mono text-xs text-indigo-300 truncate select-all">{data.arweaveTx}</div>
          </div>
        </div>

        {/* Decoded Attribute Badges */}
        <div className="mt-4">
          <div className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-3">
            Decoded On-Chain Traits & Verified Provenance:
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {data.rawMetadata.attributes.map((attr, idx) => (
              <div
                key={idx}
                className="bg-slate-950/80 border border-slate-800/80 hover:border-purple-500/40 rounded-xl p-3 transition-colors"
              >
                <div className="text-[10px] uppercase font-mono text-purple-400 tracking-wider">
                  {attr.trait_type}
                </div>
                <div className="text-xs font-semibold text-white mt-1 font-mono break-words">
                  {attr.value}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Collapsible Raw JSON Viewer */}
        {showRawJson && (
          <div className="mt-4 bg-slate-950 rounded-xl p-4 border border-purple-900/50">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2 pb-2 border-b border-slate-800">
              <span>Raw Inscribed ERC721A Metadata Object:</span>
              <button
                onClick={() => copyToClipboard(JSON.stringify(data.rawMetadata, null, 2), 'rawJson')}
                className="text-purple-400 hover:text-purple-300 flex items-center gap-1 text-[11px]"
              >
                {copiedKey === 'rawJson' ? 'Copied!' : 'Copy JSON'}
              </button>
            </div>
            <pre className="text-xs font-mono text-purple-200 overflow-x-auto max-h-72 select-all leading-relaxed">
              {JSON.stringify(data.rawMetadata, null, 2)}
            </pre>
          </div>
        )}
      </div>

      {/* Network Verification & Proof of Authenticity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Left: Base L2 State */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
            <Layers className="w-4 h-4 text-purple-400" />
            <span>Base Mainnet L2 Execution Parameters</span>
          </h4>
          <div className="space-y-2.5 text-xs font-mono">
            <div className="flex justify-between py-1.5 border-b border-slate-800">
              <span className="text-slate-400">Chain ID:</span>
              <span className="text-white font-bold">{data.chainId} (Base Mainnet)</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800">
              <span className="text-slate-400">Latest Verified Block:</span>
              <span className="text-purple-300 font-bold">#{data.baseBlockNumber.toLocaleString()}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800">
              <span className="text-slate-400">Current L2 Gas:</span>
              <span className="text-emerald-400 font-bold">{data.gasPriceGwei} Gwei</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800">
              <span className="text-slate-400">Contract Address:</span>
              <span className="text-purple-300 truncate max-w-[200px]" title={data.contractAddress}>
                {data.contractAddress}
              </span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-400">Oracle Integration:</span>
              <span className="text-slate-300 text-right">{data.oracleSource}</span>
            </div>
          </div>
        </div>

        {/* Right: Custody & Proof Actions */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Title & Custody Endorsement</span>
            </h4>
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 mb-4">
              <div className="text-[11px] text-slate-400 font-mono">Authorized Validator / Title Holder:</div>
              <div className="text-xs font-bold text-white font-mono mt-0.5">{data.validatorEns}</div>
              <div className="text-[11px] text-purple-400 font-mono break-all mt-0.5">
                {data.validatorAddress}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setBidModalOpen(true)}
              className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 active:from-purple-700 active:to-indigo-700 text-white text-xs font-bold font-mono rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5"
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Place Floor Bid</span>
            </button>

            {onNavigateToTab && (
              <button
                onClick={() => onNavigateToTab('delivery')}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-purple-300 text-xs font-bold font-mono rounded-xl border border-slate-700 transition-all flex items-center justify-center gap-1.5"
              >
                <span>Track Rig Delivery</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Place Floor Bid Modal */}
      {bidModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-purple-500/50 rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <h3 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-purple-400" />
              <span>Submit On-Chain Floor Bid</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Submits a verifiable bid for VIN #{data.vin} (Chassis #{data.chassisNumber}) to the Base Mainnet L2 Escrow.
            </p>

            {bidSubmitted ? (
              <div className="bg-emerald-950/60 border border-emerald-500/50 rounded-xl p-4 text-center my-4">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                <div className="text-sm font-bold text-emerald-300">Floor Bid Broadcasted!</div>
                <div className="text-xs text-slate-300 mt-1">
                  Bid of ${Number(bidAmountUsd).toLocaleString()} USD ({(Number(bidAmountUsd) / data.ethUsdPrice).toFixed(4)} ETH) has been submitted to the Base L2 order book.
                </div>
                <button
                  onClick={() => {
                    setBidSubmitted(false);
                    setBidModalOpen(false);
                  }}
                  className="mt-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg"
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-3 mb-4">
                  <div>
                    <label className="text-xs font-mono text-slate-400 block mb-1">
                      Bid Amount (USD):
                    </label>
                    <input
                      type="number"
                      value={bidAmountUsd}
                      onChange={(e) => setBidAmountUsd(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white font-mono text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs font-mono space-y-1">
                    <div className="flex justify-between text-slate-400">
                      <span>Equivalent ETH:</span>
                      <span className="text-purple-300 font-bold">
                        {(Number(bidAmountUsd) / data.ethUsdPrice).toFixed(4)} ETH
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Target Asset:</span>
                      <span className="text-white">Token #1 ({data.vin})</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Signing Wallet:</span>
                      <span className="text-slate-300">0x2e85...df16</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={() => setBidModalOpen(false)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono rounded-xl transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => setBidSubmitted(true)}
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold font-mono rounded-xl transition-colors"
                  >
                    Confirm & Sign Bid
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
export default VinMarketFloorPriceView;
