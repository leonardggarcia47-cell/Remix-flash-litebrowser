import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { CryptoTokenHolding, CryptoPortfolioSummary } from '../types/banking';
import { cryptoPortfolioService, BaseTokenDefinition } from '../services/cryptoPortfolioService';
import {
  connectWeb3Wallet,
  switchToBaseNetwork,
  getBaseBlockNumber,
  getBaseGasPrice,
  sendBaseTransaction,
  getStoredWalletSession,
  WalletSession
} from '../services/baseWeb3Service';
import { BASE_NETWORKS } from '../contracts/baseContractsData';
import { CryptoHistoricalPerformanceChart } from './CryptoHistoricalPerformanceChart';
import { WalletConnectModal } from './WalletConnectModal';

interface CryptoPortfolioViewProps {
  onShowToast: (msg: string, type: 'success' | 'error' | 'info') => void;
  onOpenBasePanel?: () => void;
  onOpenCoinbasePortal?: () => void;
}

const DEFAULT_TREASURY_WALLET = '0x2E85106E70B556bc88dd36131A2650b1bd81dF16';

export const CryptoPortfolioView: React.FC<CryptoPortfolioViewProps> = ({
  onShowToast,
  onOpenBasePanel,
  onOpenCoinbasePortal,
}) => {
  // Network and Wallet State
  const [selectedNetwork, setSelectedNetwork] = useState<'baseMainnet' | 'baseSepolia'>('baseMainnet');
  const [walletSource, setWalletSource] = useState<'treasury' | 'connected' | 'custom'>('treasury');
  const [connectedAccount, setConnectedAccount] = useState<string | null>(null);
  const [isWalletModalOpen, setIsWalletModalOpen] = useState<boolean>(false);
  const [customAddressInput, setCustomAddressInput] = useState<string>('');
  const [activeAddress, setActiveAddress] = useState<string>(DEFAULT_TREASURY_WALLET);

  // Auto-sync stored wallet session
  useEffect(() => {
    const session = getStoredWalletSession();
    if (session && session.address) {
      setConnectedAccount(session.address);
    }

    const handleWalletChange = (e: any) => {
      const updated = e.detail;
      if (updated && updated.address) {
        setConnectedAccount(updated.address);
        if (walletSource === 'connected') {
          setActiveAddress(updated.address);
        }
      } else {
        setConnectedAccount(null);
        if (walletSource === 'connected') {
          setWalletSource('treasury');
        }
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('flashlite:walletChanged', handleWalletChange);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('flashlite:walletChanged', handleWalletChange);
      }
    };
  }, [walletSource]);

  // Portfolio Data State
  const [portfolio, setPortfolio] = useState<CryptoPortfolioSummary | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [autoRefresh, setAutoRefresh] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<Date>(new Date());
  
  // Real-time Chain Metrics
  const [blockHeight, setBlockHeight] = useState<number>(19842094);
  const [gasPriceGwei, setGasPriceGwei] = useState<string>('0.005');

  // Filtering & Display State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'nonzero' | 'native' | 'stablecoin' | 'defi' | 'meme' | 'custom'>('all');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [hideZeroBalances, setHideZeroBalances] = useState<boolean>(false);
  const [showPerformanceChart, setShowPerformanceChart] = useState<boolean>(true);

  // Copy Feedback State
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // Modals State
  const [isAddTokenOpen, setIsAddTokenOpen] = useState<boolean>(false);
  const [customContractAddress, setCustomContractAddress] = useState<string>('');
  const [customTokenPrice, setCustomTokenPrice] = useState<string>('1.00');
  const [inspectingContract, setInspectingContract] = useState<boolean>(false);
  const [inspectedTokenData, setInspectedTokenData] = useState<{ symbol: string; name: string; decimals: number; balance: number } | null>(null);

  // Send Token Modal State
  const [isSendOpen, setIsSendOpen] = useState<boolean>(false);
  const [selectedSendToken, setSelectedSendToken] = useState<CryptoTokenHolding | null>(null);
  const [sendRecipient, setSendRecipient] = useState<string>('');
  const [sendAmount, setSendAmount] = useState<string>('');
  const [isSending, setIsSending] = useState<boolean>(false);

  // Receive Modal State
  const [isReceiveOpen, setIsReceiveOpen] = useState<boolean>(false);

  // Active Network Configuration
  const currentNetworkConfig = BASE_NETWORKS[selectedNetwork];

  // Helper to copy text to clipboard
  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    onShowToast(`Copied ${label} to clipboard`, 'info');
    setTimeout(() => setCopiedText(null), 2500);
  };

  // Sync active address based on wallet source
  useEffect(() => {
    if (walletSource === 'treasury') {
      setActiveAddress(DEFAULT_TREASURY_WALLET);
    } else if (walletSource === 'connected') {
      if (connectedAccount) {
        setActiveAddress(connectedAccount);
      } else {
        // Trigger connect
        handleConnectWeb3();
      }
    } else if (walletSource === 'custom') {
      if (customAddressInput.trim().startsWith('0x') && customAddressInput.trim().length === 42) {
        setActiveAddress(customAddressInput.trim());
      }
    }
  }, [walletSource, connectedAccount, customAddressInput]);

  // Connect Web3 Wallet (MetaMask, Coinbase, Rabby, Direct Address, In-App)
  const handleConnectWeb3 = () => {
    setIsWalletModalOpen(true);
  };

  // Fetch Live Portfolio
  const loadPortfolioData = useCallback(async (showSpin = true) => {
    if (!activeAddress) return;
    if (showSpin) setIsRefreshing(true);

    try {
      const [summary, block, gas] = await Promise.all([
        cryptoPortfolioService.getPortfolioSummary(activeAddress, selectedNetwork),
        getBaseBlockNumber(selectedNetwork),
        getBaseGasPrice(selectedNetwork),
      ]);

      setPortfolio(summary);
      setBlockHeight(block);
      setGasPriceGwei(gas);
      setLastSyncTime(new Date());
    } catch (err: any) {
      console.error('Failed to load crypto portfolio:', err);
      onShowToast('Error fetching live balances from Base RPC', 'error');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [activeAddress, selectedNetwork, onShowToast]);

  // Initial and address-triggered load
  useEffect(() => {
    setIsLoading(true);
    loadPortfolioData(false);
  }, [activeAddress, selectedNetwork]);

  // Auto-refresh interval
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      loadPortfolioData(false);
    }, 15000);
    return () => clearInterval(interval);
  }, [autoRefresh, loadPortfolioData]);

  // Inspect custom ERC-20 contract
  const handleInspectContract = async () => {
    if (!customContractAddress || !customContractAddress.startsWith('0x') || customContractAddress.length !== 42) {
      onShowToast('Please enter a valid 42-character contract address (0x...)', 'error');
      return;
    }

    setInspectingContract(true);
    try {
      const data = await cryptoPortfolioService.inspectErc20Contract(
        customContractAddress,
        activeAddress,
        selectedNetwork
      );
      if (data) {
        setInspectedTokenData(data);
        onShowToast(`Contract verified: ${data.name} (${data.symbol})`, 'success');
      }
    } catch (err: any) {
      onShowToast(err.message || 'Failed to inspect token contract on Base', 'error');
      setInspectedTokenData(null);
    } finally {
      setInspectingContract(false);
    }
  };

  // Add custom token to portfolio
  const handleSaveCustomToken = () => {
    if (!inspectedTokenData || !customContractAddress) {
      onShowToast('Please inspect a valid contract first', 'error');
      return;
    }

    const price = parseFloat(customTokenPrice) || 0;
    const newToken: BaseTokenDefinition = {
      symbol: inspectedTokenData.symbol,
      name: inspectedTokenData.name,
      contractAddress: customContractAddress,
      decimals: inspectedTokenData.decimals,
      icon: '',
      color: '#38BDF8',
      category: 'custom',
      defaultPriceUsd: price,
      default24hChange: 0,
      isCustom: true,
    };

    cryptoPortfolioService.saveCustomToken(newToken);
    onShowToast(`Custom token ${newToken.symbol} added to portfolio!`, 'success');
    setIsAddTokenOpen(false);
    setCustomContractAddress('');
    setInspectedTokenData(null);
    loadPortfolioData(true);
  };

  // Remove custom token
  const handleRemoveCustomToken = (contractAddr: string, sym: string) => {
    cryptoPortfolioService.removeCustomToken(contractAddr);
    onShowToast(`Removed ${sym} from portfolio`, 'info');
    loadPortfolioData(true);
  };

  // Send Token Transaction Handler
  const handleExecuteSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSendToken) return;

    const amt = parseFloat(sendAmount);
    if (isNaN(amt) || amt <= 0) {
      onShowToast('Please enter a valid positive amount', 'error');
      return;
    }

    if (!sendRecipient || !sendRecipient.startsWith('0x') || sendRecipient.length !== 42) {
      onShowToast('Please enter a valid 42-character recipient address', 'error');
      return;
    }

    if (amt > selectedSendToken.formattedBalance) {
      onShowToast(`Insufficient ${selectedSendToken.symbol} balance (${selectedSendToken.formattedBalance})`, 'error');
      return;
    }

    setIsSending(true);
    try {
      if (selectedSendToken.symbol === 'ETH') {
        // Native ETH Transfer
        const wei = BigInt(Math.floor(amt * 1e18)).toString(16);
        const res = await sendBaseTransaction(
          {
            to: sendRecipient,
            value: `0x${wei}`,
          },
          activeAddress,
          selectedNetwork
        );
        onShowToast(`Transferred ${amt} ETH on Base! Tx: ${res.txHash.slice(0, 10)}...`, 'success');
      } else {
        // ERC-20 transfer(address to, uint256 amount)
        const cleanRecipient = sendRecipient.toLowerCase().replace(/^0x/, '').padStart(64, '0');
        const rawUnits = BigInt(Math.floor(amt * (10 ** selectedSendToken.decimals))).toString(16).padStart(64, '0');
        const data = `0xa9059cbb${cleanRecipient}${rawUnits}`;

        const res = await sendBaseTransaction(
          {
            to: selectedSendToken.contractAddress,
            data,
          },
          activeAddress,
          selectedNetwork
        );
        onShowToast(`Transferred ${amt} ${selectedSendToken.symbol}! Tx: ${res.txHash.slice(0, 10)}...`, 'success');
      }

      setIsSendOpen(false);
      setSendAmount('');
      setSendRecipient('');
      loadPortfolioData(true);
    } catch (err: any) {
      onShowToast(err.message || 'Transaction failed on Base network', 'error');
    } finally {
      setIsSending(false);
    }
  };

  // Export Portfolio CSV
  const handleExportCsv = () => {
    if (!portfolio || portfolio.holdings.length === 0) {
      onShowToast('No portfolio data to export', 'error');
      return;
    }

    const headers = ['Token Symbol', 'Token Name', 'Category', 'Balance', 'Price USD', 'Value USD', 'Portfolio %', 'Contract Address', 'Network'];
    const rows = portfolio.holdings.map(h => [
      `"${h.symbol}"`,
      `"${h.name}"`,
      `"${h.category}"`,
      h.formattedBalance,
      h.priceUsd.toFixed(4),
      h.valueUsd.toFixed(2),
      `${h.portfolioShare}%`,
      `"${h.contractAddress}"`,
      `"${h.network}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Base_Crypto_Portfolio_${activeAddress.slice(0, 8)}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onShowToast('Portfolio CSV exported successfully', 'success');
  };

  // Filtered Holdings
  const filteredHoldings = useMemo(() => {
    if (!portfolio) return [];
    return portfolio.holdings.filter(token => {
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches =
          token.symbol.toLowerCase().includes(q) ||
          token.name.toLowerCase().includes(q) ||
          token.contractAddress.toLowerCase().includes(q);
        if (!matches) return false;
      }

      // Zero balance filter
      if (hideZeroBalances && token.formattedBalance <= 0) {
        return false;
      }

      // Category filter
      if (categoryFilter === 'nonzero') return token.formattedBalance > 0;
      if (categoryFilter === 'native') return token.category === 'native';
      if (categoryFilter === 'stablecoin') return token.category === 'stablecoin';
      if (categoryFilter === 'defi') return token.category === 'defi';
      if (categoryFilter === 'meme') return token.category === 'meme' || token.category === 'ecosystem';
      if (categoryFilter === 'custom') return token.isCustom === true;

      return true;
    });
  }, [portfolio, searchQuery, hideZeroBalances, categoryFilter]);

  return (
    <div className="space-y-6 animate-fade-in" id="crypto-portfolio-view">
      
      {/* Top Controls & Wallet Hub Bar */}
      <div className="p-4 bg-[#111422] border border-[#262a44] rounded-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-md">
        
        {/* Left: Active Wallet Selector & Network Badge */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
              Base L2 Live
            </span>
          </div>

          {/* Network Switcher Toggle */}
          <div className="flex items-center bg-[#0d0f1a] p-1 rounded-xl border border-[#23273f]">
            <button
              onClick={() => setSelectedNetwork('baseMainnet')}
              className={`px-2.5 py-1 text-[11px] font-mono font-semibold rounded-lg transition ${
                selectedNetwork === 'baseMainnet'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Mainnet (8453)
            </button>
            <button
              onClick={() => setSelectedNetwork('baseSepolia')}
              className={`px-2.5 py-1 text-[11px] font-mono font-semibold rounded-lg transition ${
                selectedNetwork === 'baseSepolia'
                  ? 'bg-amber-600 text-white shadow'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Sepolia Testnet
            </button>
          </div>

          {/* Wallet Source Selector Dropdown / Buttons */}
          <div className="flex items-center gap-1.5 bg-[#0d0f1a] p-1 rounded-xl border border-[#23273f]">
            <button
              onClick={() => setWalletSource('treasury')}
              className={`px-2.5 py-1 text-xs font-medium rounded-lg transition flex items-center gap-1.5 ${
                walletSource === 'treasury'
                  ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/40'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
              title="First Reserve Institutional Vault"
            >
              <span className="material-symbols-outlined text-[14px]">account_balance</span>
              Treasury Vault
            </button>

            <button
              onClick={() => setWalletSource('connected')}
              className={`px-2.5 py-1 text-xs font-medium rounded-lg transition flex items-center gap-1.5 ${
                walletSource === 'connected'
                  ? 'bg-blue-600/30 text-blue-300 border border-blue-500/40'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
              title="Connect Browser Extension Wallet (MetaMask, Coinbase)"
            >
              <span className="material-symbols-outlined text-[14px]">account_balance_wallet</span>
              {connectedAccount ? `${connectedAccount.slice(0, 6)}...${connectedAccount.slice(-4)}` : 'Connect Web3'}
            </button>

            <button
              onClick={() => setWalletSource('custom')}
              className={`px-2.5 py-1 text-xs font-medium rounded-lg transition flex items-center gap-1.5 ${
                walletSource === 'custom'
                  ? 'bg-purple-600/30 text-purple-300 border border-purple-500/40'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
              title="Inspect any Base address"
            >
              <span className="material-symbols-outlined text-[14px]">search</span>
              Watch Address
            </button>
          </div>
        </div>

        {/* Right: Quick Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => loadPortfolioData(true)}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1a1e32] hover:bg-[#252a46] border border-[#2f3556] text-zinc-200 text-xs font-medium rounded-xl transition shadow"
            title="Refresh Live Balances from Base RPC"
          >
            <span className={`material-symbols-outlined text-[16px] text-cyan-400 ${isRefreshing ? 'animate-spin' : ''}`}>
              refresh
            </span>
            Sync Balances
          </button>

          <button
            onClick={() => setShowPerformanceChart(!showPerformanceChart)}
            className={`flex items-center gap-1.5 px-3 py-1.5 border text-xs font-medium rounded-xl transition shadow ${
              showPerformanceChart
                ? 'bg-cyan-600/20 border-cyan-500/50 text-cyan-300'
                : 'bg-[#1a1e32] border-[#2f3556] text-zinc-400 hover:text-zinc-200'
            }`}
            title="Toggle 30-Day Historical Performance Chart"
          >
            <span className="material-symbols-outlined text-[16px]">
              {showPerformanceChart ? 'area_chart' : 'show_chart'}
            </span>
            <span>30D Chart</span>
          </button>

          <button
            onClick={() => setIsReceiveOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-medium rounded-xl transition shadow"
          >
            <span className="material-symbols-outlined text-[16px]">qr_code_2</span>
            Deposit / QR
          </button>

          <button
            onClick={() => setIsAddTokenOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-300 text-xs font-medium rounded-xl transition shadow"
          >
            <span className="material-symbols-outlined text-[16px]">add_circle</span>
            Add Token
          </button>

          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#1a1e32] hover:bg-[#252a46] border border-[#2f3556] text-zinc-300 text-xs rounded-xl transition"
            title="Export Portfolio as CSV"
          >
            <span className="material-symbols-outlined text-[16px]">download</span>
          </button>

          {onOpenBasePanel && (
            <button
              onClick={onOpenBasePanel}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-gradient-to-r from-blue-600/30 to-indigo-600/30 hover:from-blue-600/50 hover:to-indigo-600/50 border border-blue-500/40 text-blue-300 text-xs rounded-xl transition"
              title="Open Full Base Network Explorer & Supercar Miner"
            >
              <span className="material-symbols-outlined text-[16px]">rocket_launch</span>
              <span className="hidden sm:inline">DeFi Console</span>
            </button>
          )}

          {onOpenCoinbasePortal && (
            <button
              onClick={onOpenCoinbasePortal}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-gradient-to-r from-blue-600/40 to-blue-800/40 hover:from-blue-600/60 hover:to-blue-800/60 border border-blue-400/50 text-white font-semibold text-xs rounded-xl transition shadow"
              title="Open Leonard Garcia Coinbase VIP Referral & Base L2 Gateway"
            >
              <span className="font-bold font-mono">C</span>
              <span className="hidden sm:inline">Coinbase VIP</span>
            </button>
          )}
        </div>
      </div>

      {/* Custom Address Input Bar (Visible if 'custom' source selected) */}
      {walletSource === 'custom' && (
        <div className="p-3 bg-[#131627] border border-purple-500/40 rounded-xl flex items-center gap-3">
          <span className="material-symbols-outlined text-purple-400 text-[20px]">manage_search</span>
          <div className="flex-1">
            <input
              type="text"
              placeholder="Enter any Base EVM Address to inspect live holdings (0x...)"
              value={customAddressInput}
              onChange={(e) => setCustomAddressInput(e.target.value)}
              className="w-full bg-transparent text-xs font-mono text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>
          <button
            onClick={() => loadPortfolioData(true)}
            className="px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold rounded-lg transition"
          >
            Inspect Address
          </button>
        </div>
      )}

      {/* Current Inspected Wallet Address Strip */}
      <div className="px-4 py-2 bg-[#0c0e18] border border-[#1f2338] rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-zinc-400 font-mono">PORTFOLIO WALLET:</span>
          <span className="font-mono text-emerald-400 font-bold tracking-tight">
            {activeAddress}
          </span>
          <button
            onClick={() => handleCopy(activeAddress, 'Wallet Address')}
            className="text-zinc-400 hover:text-white transition p-1"
            title="Copy Full Address"
          >
            <span className="material-symbols-outlined text-[14px]">
              {copiedText === activeAddress ? 'check' : 'content_copy'}
            </span>
          </button>
          <a
            href={`${currentNetworkConfig.explorerUrl}/address/${activeAddress}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 hover:underline flex items-center gap-0.5"
            title="View on Basescan Explorer"
          >
            <span>Basescan</span>
            <span className="material-symbols-outlined text-[12px]">open_in_new</span>
          </a>
        </div>

        <div className="flex items-center gap-4 text-zinc-400 text-[11px] font-mono">
          <span>Block: <strong className="text-zinc-200">#{blockHeight}</strong></span>
          <span>Gas: <strong className="text-emerald-400">{gasPriceGwei} Gwei</strong></span>
          <span>Last Synced: <strong className="text-zinc-200">{lastSyncTime.toLocaleTimeString()}</strong></span>
        </div>
      </div>

      {/* Portfolio Valuation Hero Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Total Crypto Valuation Card */}
        <div className="p-5 bg-gradient-to-br from-[#161a2e] via-[#111424] to-[#0d0f1a] border border-[#2b3050] rounded-2xl relative overflow-hidden shadow-xl">
          <div className="absolute top-0 right-0 p-4 opacity-10 text-cyan-400 pointer-events-none">
            <span className="material-symbols-outlined text-[64px]">account_balance_wallet</span>
          </div>
          <span className="text-xs text-zinc-400 font-mono block mb-1">TOTAL CRYPTO NET WORTH (USD)</span>
          <div className="text-3xl font-black text-white font-mono tracking-tight flex items-baseline gap-2">
            ${isLoading ? (
              <span className="animate-pulse text-zinc-500">Loading...</span>
            ) : (
              (portfolio?.totalValueUsd || 0).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })
            )}
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-xs font-semibold">
            {(portfolio?.change24hPercent || 0) >= 0 ? (
              <span className="text-emerald-400 flex items-center gap-0.5">
                <span className="material-symbols-outlined text-[15px]">trending_up</span>
                +${Math.abs(portfolio?.change24hUsd || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (+{(portfolio?.change24hPercent || 0).toFixed(2)}%)
              </span>
            ) : (
              <span className="text-rose-400 flex items-center gap-0.5">
                <span className="material-symbols-outlined text-[15px]">trending_down</span>
                -${Math.abs(portfolio?.change24hUsd || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ({(portfolio?.change24hPercent || 0).toFixed(2)}%)
              </span>
            )}
            <span className="text-zinc-500 text-[10px] font-normal font-sans">24h Weighted</span>
          </div>
        </div>

        {/* Native ETH Balance Card */}
        <div className="p-5 bg-[#121526] border border-[#252a44] rounded-2xl relative shadow-lg">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-zinc-400 font-mono">NATIVE ETH HOLDINGS</span>
            <span className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-blue-500/20 text-blue-300">Base Gas & Liquidity</span>
          </div>
          <div className="text-2xl font-bold text-white font-mono tracking-tight">
            {portfolio?.ethHolding?.formattedBalance != null ? portfolio.ethHolding.formattedBalance.toFixed(4) : '0.0000'} ETH
          </div>
          <div className="text-xs text-emerald-400 font-mono mt-1 font-medium">
            ≈ ${(portfolio?.ethHolding?.valueUsd || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
          </div>
        </div>

        {/* Stablecoins Reserves Card */}
        <div className="p-5 bg-[#121526] border border-[#252a44] rounded-2xl relative shadow-lg">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-zinc-400 font-mono">STABLECOIN RESERVES</span>
            <span className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-emerald-500/20 text-emerald-300">USDC / DAI</span>
          </div>
          <div className="text-2xl font-bold text-emerald-400 font-mono tracking-tight">
            ${(portfolio?.stablecoinTotalUsd || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-xs text-zinc-400 font-mono mt-1">
            {portfolio?.totalValueUsd && portfolio.totalValueUsd > 0
              ? `${((portfolio.stablecoinTotalUsd / portfolio.totalValueUsd) * 100).toFixed(1)}% of Crypto Portfolio`
              : '0.0% Allocation'}
          </div>
        </div>

        {/* DeFi & Ecosystem Card */}
        <div className="p-5 bg-[#121526] border border-[#252a44] rounded-2xl relative shadow-lg">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-zinc-400 font-mono">DEFI & ECOSYSTEM</span>
            <span className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-purple-500/20 text-purple-300">AERO / cbETH</span>
          </div>
          <div className="text-2xl font-bold text-purple-400 font-mono tracking-tight">
            ${(portfolio?.defiTotalUsd || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-xs text-zinc-400 font-mono mt-1">
            Active Staking & Liquidity Positions
          </div>
        </div>
      </div>

      {/* Asset Allocation Multi-bar & Distribution Legend */}
      {portfolio && portfolio.totalValueUsd > 0 && (
        <div className="p-4 bg-[#111422] border border-[#262a44] rounded-2xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-zinc-300 uppercase tracking-wider">
              Asset Allocation Breakdown
            </span>
            <span className="text-xs text-zinc-400 font-mono">
              {portfolio.holdings.filter(h => h.formattedBalance > 0).length} Active Asset Positions
            </span>
          </div>

          {/* Allocation Bar */}
          <div className="h-3.5 w-full bg-[#181c2f] rounded-full overflow-hidden flex gap-0.5 p-0.5">
            {portfolio.holdings
              .filter(h => h.valueUsd > 0)
              .map((token, idx) => (
                <div
                  key={token.symbol + idx}
                  className="h-full rounded-sm transition-all duration-500 hover:opacity-80"
                  style={{
                    width: `${Math.max(token.portfolioShare, 1.5)}%`,
                    backgroundColor: token.color || '#38BDF8',
                  }}
                  title={`${token.symbol}: $${token.valueUsd.toFixed(2)} (${token.portfolioShare}%)`}
                />
              ))}
          </div>

          {/* Allocation Chips */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {portfolio.holdings
              .filter(h => h.valueUsd > 0)
              .slice(0, 8)
              .map((token) => (
                <div
                  key={token.symbol}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#181b2e] border border-[#2a2f4c] text-xs font-mono"
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: token.color || '#38BDF8' }}
                  />
                  <span className="text-white font-semibold">{token.symbol}</span>
                  <span className="text-zinc-400">{token.portfolioShare}%</span>
                  <span className="text-zinc-500 text-[10px]">(${((token.valueUsd ?? 0)).toLocaleString(undefined, { maximumFractionDigits: 0 })})</span>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* 30-Day Historical Performance Chart Component */}
      {showPerformanceChart && (
        <CryptoHistoricalPerformanceChart
          walletAddress={activeAddress}
          summary={portfolio}
          onRefresh={() => loadPortfolioData(false)}
        />
      )}

      {/* Filter & View Mode Controls Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2">
        {/* Category Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {[
            { id: 'all', label: 'All Assets' },
            { id: 'nonzero', label: 'Holdings > 0' },
            { id: 'native', label: 'Native ETH' },
            { id: 'stablecoin', label: 'Stables' },
            { id: 'defi', label: 'DeFi & Yield' },
            { id: 'meme', label: 'Memes & Eco' },
            { id: 'custom', label: 'Custom Added' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setCategoryFilter(tab.id as any)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition whitespace-nowrap ${
                categoryFilter === tab.id
                  ? 'bg-cyan-600/30 text-cyan-300 border border-cyan-500/50 shadow-sm'
                  : 'bg-[#121524] text-zinc-400 hover:text-white border border-[#22263d]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search & Layout Toggle */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <span className="material-symbols-outlined absolute left-2.5 top-2 text-[16px] text-zinc-500">
              search
            </span>
            <input
              type="text"
              placeholder="Search token or symbol..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 bg-[#121524] border border-[#22263d] rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-500/60 w-44 md:w-56"
            />
          </div>

          <button
            onClick={() => setHideZeroBalances(!hideZeroBalances)}
            className={`px-2.5 py-1.5 text-xs rounded-xl border flex items-center gap-1 transition ${
              hideZeroBalances
                ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                : 'bg-[#121524] border-[#22263d] text-zinc-400 hover:text-white'
            }`}
            title="Hide tokens with 0 balance"
          >
            <span className="material-symbols-outlined text-[14px]">
              {hideZeroBalances ? 'visibility_off' : 'visibility'}
            </span>
            <span className="hidden sm:inline">Hide $0</span>
          </button>

          <div className="flex items-center bg-[#121524] p-0.5 rounded-xl border border-[#22263d]">
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg transition ${viewMode === 'table' ? 'bg-[#222742] text-white' : 'text-zinc-400 hover:text-white'}`}
              title="Table View"
            >
              <span className="material-symbols-outlined text-[16px]">view_list</span>
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition ${viewMode === 'grid' ? 'bg-[#222742] text-white' : 'text-zinc-400 hover:text-white'}`}
              title="Grid View"
            >
              <span className="material-symbols-outlined text-[16px]">grid_view</span>
            </button>
          </div>
        </div>
      </div>

      {/* Holdings List (Table View) */}
      {viewMode === 'table' ? (
        <div className="bg-[#111422] border border-[#262a44] rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-zinc-300">
              <thead className="bg-[#0b0d18] text-zinc-400 font-mono text-[11px] uppercase border-b border-[#23273e]">
                <tr>
                  <th className="px-5 py-3.5">Asset / Token</th>
                  <th className="px-4 py-3.5">Contract</th>
                  <th className="px-4 py-3.5 text-right">Balance</th>
                  <th className="px-4 py-3.5 text-right">Price (USD)</th>
                  <th className="px-4 py-3.5 text-right">24h Change</th>
                  <th className="px-4 py-3.5 text-right">Holding Value</th>
                  <th className="px-4 py-3.5 text-right">Share</th>
                  <th className="px-5 py-3.5 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e2238]">
                {filteredHoldings.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-zinc-500">
                      <span className="material-symbols-outlined text-[40px] text-zinc-600 block mb-2">
                        token
                      </span>
                      No crypto tokens match the selected filter.
                    </td>
                  </tr>
                ) : (
                  filteredHoldings.map((token) => (
                    <tr
                      key={token.symbol + token.contractAddress}
                      className="hover:bg-[#16192c] transition group"
                    >
                      {/* Asset Identity */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-[#1c2035] border border-[#2e3456] flex items-center justify-center overflow-hidden flex-shrink-0">
                            {token.icon ? (
                              <img
                                src={token.icon}
                                alt={token.symbol}
                                className="w-6 h-6 object-contain"
                                onError={(e) => {
                                  (e.target as HTMLElement).style.display = 'none';
                                }}
                              />
                            ) : (
                              <span
                                className="font-bold text-xs"
                                style={{ color: token.color || '#38BDF8' }}
                              >
                                {token.symbol.slice(0, 3)}
                              </span>
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-white font-mono text-sm">
                                {token.symbol}
                              </span>
                              {token.isCustom && (
                                <span className="px-1.5 py-0.2 rounded text-[9px] bg-purple-950 text-purple-300 border border-purple-500/40">
                                  Custom
                                </span>
                              )}
                              <span className="px-1.5 py-0.2 rounded text-[9px] bg-[#1d2138] text-zinc-400 capitalize">
                                {token.category}
                              </span>
                            </div>
                            <span className="text-[11px] text-zinc-400 block truncate max-w-[180px]">
                              {token.name}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Contract Address */}
                      <td className="px-4 py-4 font-mono text-[11px]">
                        {token.contractAddress === '0x0000000000000000000000000000000000000000' ? (
                          <span className="text-zinc-500 italic">Native L2</span>
                        ) : (
                          <div className="flex items-center gap-1.5 text-zinc-400">
                            <span>{token.contractAddress.slice(0, 6)}...{token.contractAddress.slice(-4)}</span>
                            <button
                              onClick={() => handleCopy(token.contractAddress, `${token.symbol} Contract`)}
                              className="text-zinc-500 hover:text-white transition"
                              title="Copy Contract Address"
                            >
                              <span className="material-symbols-outlined text-[13px]">
                                {copiedText === token.contractAddress ? 'check' : 'content_copy'}
                              </span>
                            </button>
                            <a
                              href={`${currentNetworkConfig.explorerUrl}/token/${token.contractAddress}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-400 hover:text-blue-300"
                              title="View Token on Basescan"
                            >
                              <span className="material-symbols-outlined text-[13px]">open_in_new</span>
                            </a>
                          </div>
                        )}
                      </td>

                      {/* Formatted Balance */}
                      <td className="px-4 py-4 text-right font-mono">
                        <div className="text-white font-bold">
                          {((token.formattedBalance ?? 0)).toLocaleString(undefined, {
                            minimumFractionDigits: (token.formattedBalance || 0) > 0 && (token.formattedBalance || 0) < 1 ? 4 : 2,
                            maximumFractionDigits: 6,
                          })}
                        </div>
                        <div className="text-[10px] text-zinc-500">
                          {token.symbol}
                        </div>
                      </td>

                      {/* USD Price */}
                      <td className="px-4 py-4 text-right font-mono text-zinc-200">
                        ${(token.priceUsd ?? 0) >= 1
                          ? ((token.priceUsd ?? 0)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                          : (token.priceUsd ?? 0).toFixed(5)}
                      </td>

                      {/* 24h Change */}
                      <td className="px-4 py-4 text-right font-mono font-medium">
                        <span className={(token.change24h ?? 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                          {(token.change24h ?? 0) >= 0 ? '+' : ''}{(token.change24h ?? 0).toFixed(2)}%
                        </span>
                      </td>

                      {/* Total Value USD */}
                      <td className="px-4 py-4 text-right font-mono font-bold text-white text-sm">
                        ${((token.valueUsd ?? 0)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>

                      {/* Portfolio Share */}
                      <td className="px-4 py-4 text-right font-mono">
                        <span className="px-2 py-0.5 rounded-full bg-[#1c2035] text-zinc-300 text-[11px] font-semibold">
                          {token.portfolioShare ?? 0}%
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => {
                              setSelectedSendToken(token);
                              setSendAmount('');
                              setIsSendOpen(true);
                            }}
                            className="px-2.5 py-1 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 rounded-lg transition text-[11px] font-semibold flex items-center gap-1"
                            title={`Send ${token.symbol}`}
                          >
                            <span className="material-symbols-outlined text-[13px]">send</span>
                            Send
                          </button>

                          <button
                            onClick={() => setIsReceiveOpen(true)}
                            className="p-1 text-zinc-400 hover:text-white hover:bg-[#252b48] rounded-lg transition"
                            title="Receive / Deposit"
                          >
                            <span className="material-symbols-outlined text-[16px]">qr_code</span>
                          </button>

                          {token.isCustom && (
                            <button
                              onClick={() => handleRemoveCustomToken(token.contractAddress, token.symbol)}
                              className="p-1 text-rose-400 hover:text-rose-300 hover:bg-rose-950/50 rounded-lg transition"
                              title="Remove Custom Token"
                            >
                              <span className="material-symbols-outlined text-[16px]">delete</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Grid View */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {filteredHoldings.map((token) => (
            <div
              key={token.symbol + token.contractAddress}
              className="p-5 bg-[#111422] border border-[#262a44] hover:border-cyan-500/50 rounded-2xl transition space-y-4 shadow-lg group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#1c2035] border border-[#2e3456] flex items-center justify-center overflow-hidden flex-shrink-0">
                    {token.icon ? (
                      <img src={token.icon} alt={token.symbol} className="w-7 h-7 object-contain" />
                    ) : (
                      <span className="font-bold text-sm" style={{ color: token.color || '#38BDF8' }}>
                        {token.symbol.slice(0, 3)}
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white font-mono text-base">{token.symbol}</span>
                      <span className="px-1.5 py-0.2 rounded text-[9px] bg-[#1d2138] text-zinc-400 capitalize">
                        {token.category}
                      </span>
                    </div>
                    <span className="text-xs text-zinc-400 block truncate max-w-[150px]">{token.name}</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className={`text-xs font-mono font-semibold ${token.change24h >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {token.change24h >= 0 ? '+' : ''}{token.change24h.toFixed(2)}%
                  </span>
                  <span className="text-[10px] text-zinc-500 block font-mono">
                    ${token.priceUsd >= 1 ? token.priceUsd.toFixed(2) : token.priceUsd.toFixed(4)}
                  </span>
                </div>
              </div>

              <div className="p-3 bg-[#0c0e18] rounded-xl border border-[#1e2338] flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-zinc-500 font-mono block">YOUR BALANCE</span>
                  <span className="text-sm font-bold text-white font-mono">
                    {((token.formattedBalance ?? 0)).toLocaleString(undefined, { maximumFractionDigits: 4 })} {token.symbol}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-zinc-500 font-mono block">USD VALUE</span>
                  <span className="text-sm font-black text-emerald-400 font-mono">
                    ${((token.valueUsd ?? 0)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#1c2035] text-zinc-300">
                    {token.portfolioShare}% share
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setSelectedSendToken(token);
                      setSendAmount('');
                      setIsSendOpen(true);
                    }}
                    className="px-3 py-1 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-semibold rounded-lg transition flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[13px]">send</span>
                    Send
                  </button>
                  <button
                    onClick={() => setIsReceiveOpen(true)}
                    className="p-1 text-zinc-400 hover:text-white hover:bg-[#252b48] rounded-lg transition"
                    title="Receive QR"
                  >
                    <span className="material-symbols-outlined text-[16px]">qr_code</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ==================================================== */}
      {/* MODAL: ADD CUSTOM ERC-20 TOKEN ON BASE */}
      {/* ==================================================== */}
      {isAddTokenOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#121526] border border-[#2e3458] rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl space-y-5 p-6">
            <div className="flex items-center justify-between border-b border-[#242946] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400">
                  <span className="material-symbols-outlined text-[18px]">add_circle</span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white font-mono">Add Custom ERC-20 Token</h3>
                  <p className="text-xs text-zinc-400">Track any Base smart contract token directly in your portfolio</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsAddTokenOpen(false);
                  setInspectedTokenData(null);
                }}
                className="text-zinc-400 hover:text-white transition"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Base Token Contract Address <span className="text-rose-400">*</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="0x..."
                    value={customContractAddress}
                    onChange={(e) => setCustomContractAddress(e.target.value)}
                    className="flex-1 px-3 py-2 bg-[#0c0e18] border border-[#23273e] rounded-xl text-xs font-mono text-white focus:outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={handleInspectContract}
                    disabled={inspectingContract}
                    className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl transition flex items-center gap-1"
                  >
                    {inspectingContract ? (
                      <span className="material-symbols-outlined text-[16px] animate-spin">refresh</span>
                    ) : (
                      'Verify'
                    )}
                  </button>
                </div>
              </div>

              {/* Inspected Token Info Preview */}
              {inspectedTokenData && (
                <div className="p-4 bg-[#0a0c16] border border-emerald-500/40 rounded-xl space-y-2 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-400">Token Name & Symbol</span>
                    <span className="text-xs font-bold text-white font-mono">
                      {inspectedTokenData.name} ({inspectedTokenData.symbol})
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-400">Decimals</span>
                    <span className="text-xs font-mono text-zinc-300">{inspectedTokenData.decimals}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-400">Your Current Balance</span>
                    <span className="text-xs font-bold text-emerald-400 font-mono">
                      {inspectedTokenData.balance} {inspectedTokenData.symbol}
                    </span>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Estimated Unit Price (USD)
                </label>
                <input
                  type="number"
                  step="0.000001"
                  placeholder="1.00"
                  value={customTokenPrice}
                  onChange={(e) => setCustomTokenPrice(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0c0e18] border border-[#23273e] rounded-xl text-xs font-mono text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsAddTokenOpen(false);
                  setInspectedTokenData(null);
                }}
                className="px-4 py-2 bg-[#1c2035] hover:bg-[#282e4c] text-zinc-300 text-xs font-medium rounded-xl transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveCustomToken}
                disabled={!inspectedTokenData}
                className={`px-5 py-2 text-xs font-bold rounded-xl transition shadow ${
                  inspectedTokenData
                    ? 'bg-blue-600 hover:bg-blue-500 text-white'
                    : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                }`}
              >
                Add to Portfolio
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* MODAL: SEND TOKEN ON BASE */}
      {/* ==================================================== */}
      {isSendOpen && selectedSendToken && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#121526] border border-[#2e3458] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl space-y-5 p-6">
            <div className="flex items-center justify-between border-b border-[#242946] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <span className="material-symbols-outlined text-[18px]">send</span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white font-mono">Transfer {selectedSendToken.symbol}</h3>
                  <p className="text-xs text-zinc-400">Broadcast on Base Layer-2 network</p>
                </div>
              </div>
              <button
                onClick={() => setIsSendOpen(false)}
                className="text-zinc-400 hover:text-white transition"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleExecuteSend} className="space-y-4">
              {/* Asset Details */}
              <div className="p-3 bg-[#0c0e18] rounded-xl border border-[#20253d] flex items-center justify-between text-xs font-mono">
                <div>
                  <span className="text-zinc-500 block">Available Balance</span>
                  <span className="text-white font-bold">{selectedSendToken.formattedBalance} {selectedSendToken.symbol}</span>
                </div>
                <div className="text-right">
                  <span className="text-zinc-500 block">Network</span>
                  <span className="text-blue-400 font-bold">{currentNetworkConfig.name}</span>
                </div>
              </div>

              {/* Recipient Address */}
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Recipient Base Address (0x...) <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  placeholder="0x..."
                  required
                  value={sendRecipient}
                  onChange={(e) => setSendRecipient(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0c0e18] border border-[#23273e] rounded-xl text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Amount Input */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-zinc-300">
                    Amount ({selectedSendToken.symbol}) <span className="text-rose-400">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setSendAmount(selectedSendToken.formattedBalance.toString())}
                    className="text-[11px] text-cyan-400 hover:underline font-mono"
                  >
                    Max: {selectedSendToken.formattedBalance}
                  </button>
                </div>
                <input
                  type="number"
                  step="any"
                  placeholder="0.00"
                  required
                  value={sendAmount}
                  onChange={(e) => setSendAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0c0e18] border border-[#23273e] rounded-xl text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Gas info */}
              <div className="flex items-center justify-between text-[11px] text-zinc-400 font-mono pt-1">
                <span>Estimated Gas:</span>
                <span className="text-emerald-400">&lt; $0.0001 (Base L2 Sub-cent)</span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsSendOpen(false)}
                  className="px-4 py-2 bg-[#1c2035] hover:bg-[#282e4c] text-zinc-300 text-xs font-medium rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSending}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition shadow flex items-center gap-1.5"
                >
                  {isSending ? (
                    <>
                      <span className="material-symbols-outlined text-[16px] animate-spin">refresh</span>
                      Broadcasting...
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[16px]">send</span>
                      Send {selectedSendToken.symbol}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* MODAL: RECEIVE / DEPOSIT QR ON BASE */}
      {/* ==================================================== */}
      {isReceiveOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#121526] border border-[#2e3458] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl space-y-5 p-6 text-center">
            <div className="flex items-center justify-between border-b border-[#242946] pb-3">
              <h3 className="text-sm font-bold text-white font-mono">Deposit to Base Portfolio</h3>
              <button
                onClick={() => setIsReceiveOpen(false)}
                className="text-zinc-400 hover:text-white transition"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* QR Mockup Area */}
            <div className="p-6 bg-white rounded-2xl inline-block mx-auto shadow-lg">
              <div className="w-48 h-48 bg-zinc-900 rounded-xl p-3 flex flex-col items-center justify-center text-center">
                <span className="material-symbols-outlined text-[64px] text-cyan-400 mb-1">
                  qr_code_2
                </span>
                <span className="text-[10px] font-mono text-zinc-300">Base Network Address</span>
                <span className="text-[9px] font-mono text-cyan-300">{activeAddress.slice(0, 10)}...</span>
              </div>
            </div>

            <div className="space-y-2 text-left">
              <span className="text-xs text-zinc-400 font-mono block">YOUR BASE DEPOSIT ADDRESS</span>
              <div className="p-3 bg-[#0c0e18] border border-[#23273e] rounded-xl flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-emerald-400 break-all">{activeAddress}</span>
                <button
                  onClick={() => handleCopy(activeAddress, 'Deposit Address')}
                  className="px-2.5 py-1 bg-[#1e233c] hover:bg-[#2c3358] text-zinc-200 text-xs font-semibold rounded-lg transition flex-shrink-0"
                >
                  {copiedText === activeAddress ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>

            <p className="text-xs text-zinc-400 leading-relaxed">
              Send only <strong>ETH, USDC, or ERC-20 tokens on Base Network</strong> to this address. Assets sent on other networks may be lost.
            </p>

            <button
              onClick={() => setIsReceiveOpen(false)}
              className="w-full py-2.5 bg-[#1c2035] hover:bg-[#282e4c] text-white text-xs font-bold rounded-xl transition"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Web3 Wallet Connect & Management Modal */}
      <WalletConnectModal
        isOpen={isWalletModalOpen}
        onClose={() => setIsWalletModalOpen(false)}
        onConnected={(address) => {
          if (address) {
            setConnectedAccount(address);
            setActiveAddress(address);
            setWalletSource('connected');
            onShowToast(`Connected wallet: ${address.slice(0, 6)}...${address.slice(-4)}`, 'success');
          } else {
            setConnectedAccount(null);
            setWalletSource('treasury');
            onShowToast('Wallet disconnected', 'info');
          }
        }}
        selectedNetwork={selectedNetwork}
        onNetworkChange={(net) => {
          setSelectedNetwork(net);
          onShowToast(`Switched active network to ${BASE_NETWORKS[net].name}`, 'info');
        }}
      />

    </div>
  );
};
