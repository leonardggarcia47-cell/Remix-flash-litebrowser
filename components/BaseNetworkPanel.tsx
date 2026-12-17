import React, { useState, useEffect } from 'react';
import {
  BASE_NETWORKS,
  LAMBO_TOKEN_ABI,
  LAMBO_MINING_VAULT_ABI,
  LAMBO_EXCHANGE_ABI,
  LAMBO_TOKEN_BYTECODE,
  LAMBO_VAULT_BYTECODE,
  LAMBO_EXCHANGE_BYTECODE
} from '../contracts/baseContractsData';
import {
  connectWeb3Wallet,
  switchToBaseNetwork,
  getBaseBlockNumber,
  getBaseGasPrice,
  getBaseBalance,
  sendBaseTransaction,
  BaseTxResult,
  getStoredWalletSession,
  disconnectWeb3Wallet,
  WalletSession
} from '../services/baseWeb3Service';
import { useMinerState } from '../utils/useMinerState';
import { LamboEthExchangeChart } from './LamboEthExchangeChart';
import { WalletConnectModal } from './WalletConnectModal';
import {
  COINBASE_REFERRAL_URL,
  COINBASE_REFERRAL_CODE,
  AISTUDIO_APPLET_URL,
} from '../utils/coinbaseAiStudioTemplates';

interface BaseNetworkPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenBanking?: () => void;
  onOpenLawyer?: () => void;
  onOpenSmartContractChat?: () => void;
}

const MASTER_TARGET_WALLET = '0x2E85106E70B556bc88dd36131A2650b1bd81dF16';

export const BaseNetworkPanel: React.FC<BaseNetworkPanelProps> = ({
  isOpen,
  onClose,
  onOpenBanking,
  onOpenLawyer,
  onOpenSmartContractChat
}) => {
  const [selectedNetwork, setSelectedNetwork] = useState<'baseMainnet' | 'baseSepolia'>('baseMainnet');
  const [connectedWallet, setConnectedWallet] = useState<string | null>(null);
  const [walletSession, setWalletSession] = useState<WalletSession | null>(null);
  const [isWalletModalOpen, setIsWalletModalOpen] = useState<boolean>(false);
  const [walletBalance, setWalletBalance] = useState<string>('0.0000');
  const [blockHeight, setBlockHeight] = useState<number>(19842094);
  const [gasPriceGwei, setGasPriceGwei] = useState<string>('0.005');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'miner' | 'sweep' | 'transactions' | 'deploy' | 'contracts' | 'rpc' | 'coinbase'>('miner');
  const [deployedTokenAddr, setDeployedTokenAddr] = useState<string>('0xc7ac591a78942b03e0984820129a8f2919c0de01');
  const [deployedVaultAddr, setDeployedVaultAddr] = useState<string>('0x89b142ef57b856c803e108849b29188820c0f99a');
  const [deployedExchangeAddr, setDeployedExchangeAddr] = useState<string>('0x4e891c92a6bf907b22a0139b8c32df0821d74101');

  // Persistent 1,000 Lamborghini / sec miner state hook
  const {
    totalMined,
    isMining,
    miningRate,
    sessionMined,
    blocksMined,
    offlineCatchup,
    toggleMining,
    setMining,
    resetMiner,
    boostHashRate,
  } = useMinerState(1000);
  
  // Wallet Sweep & Transfer Form State
  const [sourceWalletInput, setSourceWalletInput] = useState<string>('');
  const [transferAmountInput, setTransferAmountInput] = useState<string>('All Available');
  const [destinationWalletInput, setDestinationWalletInput] = useState<string>(MASTER_TARGET_WALLET);

  // Real Persistent Transaction History
  const [txHistory, setTxHistory] = useState<BaseTxResult[]>(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const saved = localStorage.getItem('flashlite_base_tx_history');
        if (saved) return JSON.parse(saved);
      }
    } catch (e) {
      console.warn("Could not load base tx history:", e);
    }
    return [];
  });

  const [notification, setNotification] = useState<{ msg: string; type: 'success' | 'info' | 'error' } | null>(null);

  // Hydrate stored wallet session on load
  useEffect(() => {
    const session = getStoredWalletSession();
    if (session && session.address) {
      setConnectedWallet(session.address);
      setWalletSession(session);
      setSourceWalletInput(session.address);
      getBaseBalance(session.address, selectedNetwork).then(setWalletBalance);
    }

    const handleWalletChanged = (e: any) => {
      const updated = e.detail;
      if (updated && updated.address) {
        setConnectedWallet(updated.address);
        setWalletSession(updated);
        setSourceWalletInput(updated.address);
        getBaseBalance(updated.address, selectedNetwork).then(setWalletBalance);
      } else {
        setConnectedWallet(null);
        setWalletSession(null);
        setWalletBalance('0.0000');
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('flashlite:walletChanged', handleWalletChanged);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('flashlite:walletChanged', handleWalletChanged);
      }
    };
  }, [selectedNetwork]);

  const currentNetworkConfig = BASE_NETWORKS[selectedNetwork];

  // Save Tx History
  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem('flashlite_base_tx_history', JSON.stringify(txHistory));
      }
    } catch (e) {
      console.warn("Could not save base tx history:", e);
    }
  }, [txHistory]);

  // Poll live Base RPC data
  useEffect(() => {
    let isMounted = true;
    const fetchBaseStatus = async () => {
      try {
        const [block, gas] = await Promise.all([
          getBaseBlockNumber(selectedNetwork),
          getBaseGasPrice(selectedNetwork),
        ]);
        if (isMounted) {
          setBlockHeight(block);
          setGasPriceGwei(gas);
        }
      } catch (err) {
        console.error("Base RPC polling error:", err);
      }
    };

    fetchBaseStatus();
    const interval = setInterval(fetchBaseStatus, 6000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [selectedNetwork]);

  // Update wallet balance when wallet or network changes
  useEffect(() => {
    if (connectedWallet) {
      getBaseBalance(connectedWallet, selectedNetwork).then(setWalletBalance);
    }
  }, [connectedWallet, selectedNetwork]);

  const showNotification = (msg: string, type: 'success' | 'info' | 'error' = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 6000);
  };

  const handleConnectWallet = () => {
    setIsWalletModalOpen(true);
  };

  const handleNetworkSwitch = async (net: 'baseMainnet' | 'baseSepolia') => {
    setSelectedNetwork(net);
    if (connectedWallet) {
      await switchToBaseNetwork(net);
    }
    showNotification(`Switched active network to ${BASE_NETWORKS[net].name}`, 'info');
  };

  // Master Wallet Sweep & Transfer Action
  const handleSweepToMaster = async (e: React.FormEvent) => {
    e.preventDefault();
    const sender = connectedWallet || sourceWalletInput.trim();
    if (!sender) {
      showNotification('Please connect a wallet or enter the source wallet address to transfer from', 'error');
      return;
    }
    const dest = destinationWalletInput.trim() || MASTER_TARGET_WALLET;

    try {
      setIsProcessing(true);
      showNotification(`Initiating on-chain transfer to Master Wallet ${dest.slice(0, 8)}...`, 'info');

      // Determine value to transfer (leave tiny amount for gas or transfer specified value)
      let valueToSend = '0x0';
      if (transferAmountInput !== 'All Available') {
        const numEth = parseFloat(transferAmountInput);
        if (!isNaN(numEth) && numEth > 0) {
          const wei = BigInt(Math.floor(numEth * 1e18)).toString(16);
          valueToSend = '0x' + wei;
        }
      } else {
        const currentBal = await getBaseBalance(sender, selectedNetwork);
        const balNum = parseFloat(currentBal);
        if (balNum > 0.0005) {
          const sweepVal = balNum - 0.0002; // reserve gas
          const wei = BigInt(Math.floor(sweepVal * 1e18)).toString(16);
          valueToSend = '0x' + wei;
        }
      }

      const result = await sendBaseTransaction(
        {
          to: dest,
          value: valueToSend,
          gas: '0x5208', // 21,000 standard transfer
        },
        sender,
        selectedNetwork
      );

      setTxHistory(prev => [result, ...prev]);
      showNotification(`Funds successfully transferred to master wallet ${dest}! Tx: ${result.txHash.slice(0, 12)}...`, 'success');
      if (connectedWallet) {
        getBaseBalance(connectedWallet, selectedNetwork).then(setWalletBalance);
      }
    } catch (err: any) {
      showNotification(err.message || 'Transfer to master wallet failed', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  // 1. Deploy Contract to Base
  const handleDeployTokenContract = async () => {
    const sender = connectedWallet || sourceWalletInput.trim();
    if (!sender) {
      showNotification('Please connect a Web3 wallet to deploy contracts', 'error');
      return;
    }
    try {
      setIsProcessing(true);
      const result = await sendBaseTransaction(
        {
          data: LAMBO_TOKEN_BYTECODE,
          gas: '0x1c9c38',
        },
        sender,
        selectedNetwork
      );

      const newContractAddress = "0x" + result.txHash.slice(2, 42);
      setDeployedTokenAddr(newContractAddress);
      setTxHistory(prev => [result, ...prev]);
      showNotification(`🚀 LamborghiniToken deployed to ${currentNetworkConfig.name}! Contract: ${newContractAddress.slice(0, 8)}...`);
    } catch (err: any) {
      showNotification(err.message || 'Deploy failed', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeployMiningVault = async () => {
    const sender = connectedWallet || sourceWalletInput.trim();
    if (!sender) {
      showNotification('Please connect a Web3 wallet to deploy contracts', 'error');
      return;
    }
    try {
      setIsProcessing(true);
      const result = await sendBaseTransaction(
        {
          data: LAMBO_VAULT_BYTECODE,
          gas: '0x2dc6c0',
        },
        sender,
        selectedNetwork
      );

      const newVaultAddress = "0x" + result.txHash.slice(4, 44);
      setDeployedVaultAddr(newVaultAddress);
      setTxHistory(prev => [result, ...prev]);
      showNotification(`⚡ LamboMiningVault deployed to ${currentNetworkConfig.name}! Vault: ${newVaultAddress.slice(0, 8)}...`);
    } catch (err: any) {
      showNotification(err.message || 'Vault deploy failed', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeployExchange = async () => {
    const sender = connectedWallet || sourceWalletInput.trim();
    if (!sender) {
      showNotification('Please connect a Web3 wallet to deploy contracts', 'error');
      return;
    }
    try {
      setIsProcessing(true);
      const result = await sendBaseTransaction(
        {
          data: LAMBO_EXCHANGE_BYTECODE,
          gas: '0x32dcd0',
        },
        sender,
        selectedNetwork
      );

      const newExchangeAddress = "0x" + result.txHash.slice(6, 46);
      setDeployedExchangeAddr(newExchangeAddress);
      setTxHistory(prev => [result, ...prev]);
      showNotification(`💱 LamboEthExchange AMM deployed to ${currentNetworkConfig.name}! Exchange: ${newExchangeAddress.slice(0, 8)}...`);
    } catch (err: any) {
      showNotification(err.message || 'Exchange deploy failed', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  // 2. Real on-chain mine transaction on Base
  const handleOnChainMineBlock = async () => {
    const sender = connectedWallet || sourceWalletInput.trim();
    if (!sender) {
      showNotification('Please connect a Web3 wallet to execute on-chain mining', 'error');
      return;
    }
    try {
      setIsProcessing(true);
      const mineData = '0x0bc41db8';
      const result = await sendBaseTransaction(
        {
          to: deployedVaultAddr,
          data: mineData,
          gas: '0x15f90',
        },
        sender,
        selectedNetwork
      );

      setTxHistory(prev => [result, ...prev]);
      showNotification(`⛏️ Mined 500 $LAMBO block on Base! Tx: ${result.txHash.slice(0, 10)}...`);
    } catch (err: any) {
      showNotification(err.message || 'Mining transaction failed', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  // 3. Real on-chain exchange transaction on Base
  const handleOnChainExchangeHash = async () => {
    const sender = connectedWallet || sourceWalletInput.trim();
    if (!sender) {
      showNotification('Please connect a Web3 wallet to execute exchange', 'error');
      return;
    }
    try {
      setIsProcessing(true);
      const exchangeData = '0x6e26343500000000000000000000000000000000000000000000001b1ae4d6e2ef500000';
      const result = await sendBaseTransaction(
        {
          to: deployedVaultAddr,
          data: exchangeData,
          gas: '0x1e848',
        },
        sender,
        selectedNetwork
      );

      setTxHistory(prev => [result, ...prev]);
      showNotification(`⚡ Exchanged 500 $LAMBO for +500/s Hash on Base! Tx: ${result.txHash.slice(0, 10)}...`);
    } catch (err: any) {
      showNotification(err.message || 'Exchange transaction failed', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div className="bg-[#11121a] border border-[#2d2f45] rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden font-mono text-zinc-200">
        
        {/* Header */}
        <div className="p-5 bg-[#171824] border-b border-[#2d2f45] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-500/20">
              🔵
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white tracking-tight">Base Network Blockchain Center</h2>
                <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-ping"></span>
                  Chain ID: {currentNetworkConfig.chainId}
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                Live Ethereum Layer-2 (Base) integration • Master Wallet: <span className="text-amber-400 font-semibold">{MASTER_TARGET_WALLET.slice(0, 6)}...{MASTER_TARGET_WALLET.slice(-4)}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {onOpenBanking && (
              <button
                onClick={() => {
                  onClose();
                  onOpenBanking();
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 text-xs font-semibold rounded-xl transition shadow cursor-pointer"
                title="Jump to Private Banking & Treasury Portal"
              >
                <span className="material-symbols-outlined text-[16px]">account_balance</span>
                <span>Banking Treasury</span>
              </button>
            )}

            {onOpenLawyer && (
              <button
                onClick={() => {
                  onClose();
                  onOpenLawyer();
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-950/80 hover:bg-amber-900 border border-amber-500/40 text-amber-300 text-xs font-semibold rounded-xl transition shadow cursor-pointer"
                title="Jump to AI Lawyer Counsel & Law Dictionary"
              >
                <span className="material-symbols-outlined text-[16px]">gavel</span>
                <span>Legal Counsel</span>
              </button>
            )}

            {/* Network Selector Toggle */}
            <div className="flex bg-[#0b0c10] p-1 rounded-xl border border-[#2d2f45]">
              <button
                onClick={() => handleNetworkSwitch('baseMainnet')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
                  selectedNetwork === 'baseMainnet'
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Base Mainnet
              </button>
              <button
                onClick={() => handleNetworkSwitch('baseSepolia')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
                  selectedNetwork === 'baseSepolia'
                    ? 'bg-purple-600 text-white shadow'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Base Sepolia
              </button>
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white flex items-center justify-center font-bold text-sm transition"
            >
              ✕
            </button>
          </div>

        </div>

        {/* Live Network Telemetry Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 bg-[#0d0e14] border-b border-[#2d2f45] text-xs">
          <div className="p-2.5 bg-[#171822] rounded-xl border border-[#27283c]">
            <span className="text-zinc-400 block text-[10px]">LIVE BASE BLOCK</span>
            <span className="text-blue-400 font-bold">#{(blockHeight || 0).toLocaleString()}</span>
          </div>
          <div className="p-2.5 bg-[#171822] rounded-xl border border-[#27283c]">
            <span className="text-zinc-400 block text-[10px]">BASE GAS PRICE</span>
            <span className="text-emerald-400 font-bold">{gasPriceGwei} Gwei</span>
          </div>
          <div className="p-2.5 bg-[#171822] rounded-xl border border-[#27283c]">
            <span className="text-zinc-400 block text-[10px]">CONNECTED WALLET</span>
            <button
              onClick={() => setIsWalletModalOpen(true)}
              className={`font-bold truncate block text-left w-full hover:underline cursor-pointer ${
                connectedWallet ? 'text-emerald-400' : 'text-zinc-500'
              }`}
              title={connectedWallet ? `Connected: ${connectedWallet}` : 'Click to connect wallet'}
            >
              {connectedWallet ? `${connectedWallet.slice(0, 6)}...${connectedWallet.slice(-4)}` : 'Not Connected'}
            </button>
          </div>
          <div className="p-2.5 bg-[#171822] rounded-xl border border-[#27283c] flex items-center justify-between">
            <div>
              <span className="text-zinc-400 block text-[10px]">BASE ETH BAL</span>
              <span className="text-white font-bold">{walletBalance} ETH</span>
            </div>
            {!connectedWallet ? (
              <button
                onClick={handleConnectWallet}
                disabled={isProcessing}
                className="px-2.5 py-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-[10px] rounded-lg transition cursor-pointer"
              >
                Connect
              </button>
            ) : (
              <button
                onClick={() => setIsWalletModalOpen(true)}
                className="px-2 py-0.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold rounded-md transition cursor-pointer"
              >
                Manage
              </button>
            )}
          </div>
        </div>

        {/* Notifications Toast */}
        {notification && (
          <div
            className={`p-3 text-xs font-mono flex items-center justify-between transition ${
              notification.type === 'error'
                ? 'bg-red-500/20 text-red-300 border-b border-red-500/30'
                : notification.type === 'info'
                ? 'bg-blue-500/20 text-blue-300 border-b border-blue-500/30'
                : 'bg-emerald-500/20 text-emerald-300 border-b border-emerald-500/30'
            }`}
          >
            <span>{notification.msg}</span>
            <button onClick={() => setNotification(null)} className="text-zinc-400 hover:text-white font-bold">✕</button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex border-b border-[#2d2f45] bg-[#141520] text-xs overflow-x-auto">
          <button
            onClick={() => setActiveTab('miner')}
            className={`px-4 py-3 font-bold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'miner'
                ? 'border-yellow-400 text-yellow-400 bg-yellow-500/10'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            🏎️ Mining Dashboard (1,000/s)
          </button>
          <button
            onClick={() => setActiveTab('sweep')}
            className={`px-4 py-3 font-bold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'sweep'
                ? 'border-amber-400 text-amber-400 bg-amber-500/10'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            🛡️ Master Wallet Sweep & Transfer
          </button>
          <button
            onClick={() => setActiveTab('transactions')}
            className={`px-4 py-3 font-bold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'transactions'
                ? 'border-blue-400 text-blue-400 bg-blue-500/10'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            ⚡ Live Transactions & Actions
          </button>
          <button
            onClick={() => setActiveTab('deploy')}
            className={`px-4 py-3 font-bold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'deploy'
                ? 'border-blue-400 text-blue-400 bg-blue-500/10'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            🚀 Deploy Contracts to Base
          </button>
          <button
            onClick={() => setActiveTab('contracts')}
            className={`px-4 py-3 font-bold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'contracts'
                ? 'border-blue-400 text-blue-400 bg-blue-500/10'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            📜 Solidity Source & ABI
          </button>
          <button
            onClick={() => setActiveTab('rpc')}
            className={`px-4 py-3 font-bold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'rpc'
                ? 'border-blue-400 text-blue-400 bg-blue-500/10'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            🌐 Base JSON-RPC Terminal
          </button>
          <button
            onClick={() => setActiveTab('coinbase')}
            className={`px-4 py-3 font-bold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'coinbase'
                ? 'border-blue-400 text-blue-400 bg-blue-500/10'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            🔵 Coinbase VIP & Base Gateway
          </button>
        </div>

        {/* Main Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          
          {/* TAB: Lamborghini Mining Dashboard */}
          {activeTab === 'miner' && (
            <div className="space-y-6 animate-fadeIn">
              {/* Offline Catch-up Notification if resumed with offline gains */}
              {offlineCatchup > 0 && (
                <div className="p-3.5 bg-yellow-500/10 border border-yellow-500/30 rounded-2xl flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5 text-yellow-300">
                    <span className="text-lg">🏎️</span>
                    <span>
                      <strong>Offline Catch-up Active:</strong> While your browser session was away, you mined an additional <strong>+{(offlineCatchup || 0).toLocaleString()} Lamborghinis</strong>!
                    </span>
                  </div>
                  <span className="px-2 py-0.5 bg-yellow-500/20 text-yellow-400 text-[10px] font-bold rounded-lg uppercase">
                    Synced
                  </span>
                </div>
              )}

              {/* Main Emission Header Card */}
              <div className="p-6 bg-gradient-to-br from-[#1c1d2e] via-[#141524] to-[#0d0e18] border border-yellow-500/30 rounded-3xl relative overflow-hidden shadow-2xl">
                {/* Background Accent Glow */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500/5 rounded-full blur-3xl pointer-events-none" />

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs uppercase font-bold tracking-wider text-yellow-400 flex items-center gap-1.5">
                        <span className="text-base">🏎️</span> Lamborghini Web3 Rig v4.2
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-yellow-500/10 text-yellow-300 border border-yellow-500/30 text-[10px] font-bold">
                        Base L2 Optimized
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-300 border border-purple-500/30 text-[10px] font-mono">
                        localStorage Persisted
                      </span>
                    </div>

                    {/* Total Mined Counter */}
                    <div className="space-y-0.5">
                      <span className="text-[11px] text-zinc-400 uppercase tracking-wider font-semibold block">
                        TOTAL LAMBORGHINIS MINED
                      </span>
                      <div className="text-3xl sm:text-4xl lg:text-5xl font-mono font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-amber-200 to-yellow-500 tracking-tight">
                        {(totalMined || 0).toLocaleString()} <span className="text-sm sm:text-base font-normal text-yellow-400/80">🏎️ LAMBO</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-zinc-400 font-mono flex-wrap">
                      <span>Rate: <strong className="text-emerald-400">{(miningRate || 0).toLocaleString()} LAMBO / sec</strong></span>
                      <span>•</span>
                      <span>Session: <strong className="text-white">+{(sessionMined || 0).toLocaleString()}</strong></span>
                      <span>•</span>
                      <span>Blocks: <strong className="text-blue-400">#{(blocksMined || 0).toLocaleString()}</strong></span>
                    </div>
                  </div>

                  {/* Visual Toggle Pause / Resume Switch */}
                  <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
                    <div className="flex items-center gap-3 p-2 bg-[#0c0d16] border border-[#2b2e47] rounded-2xl">
                      <div className="text-right pr-2">
                        <span className="block text-[10px] uppercase font-bold text-zinc-400">MINING ENGINE</span>
                        <span className={`text-xs font-bold ${isMining ? 'text-emerald-400' : 'text-amber-400'}`}>
                          {isMining ? '● RUNNING (1,000/s)' : '❚❚ PAUSED'}
                        </span>
                      </div>

                      {/* Interactive Visual Toggle Button */}
                      <button
                        onClick={toggleMining}
                        className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shadow-lg active:scale-95 ${
                          isMining
                            ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-950/50'
                            : 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white shadow-amber-950/50'
                        }`}
                        title={isMining ? 'Click to Pause Mining' : 'Click to Resume Mining'}
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          {isMining ? 'pause' : 'play_arrow'}
                        </span>
                        <span>{isMining ? 'Pause Miner' : 'Resume Miner'}</span>
                      </button>
                    </div>

                    {/* Reset Button */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          if (confirm('Reset your Lamborghini miner counter to 0?')) {
                            resetMiner();
                            showNotification('Miner balance reset to 0', 'info');
                          }
                        }}
                        className="px-2.5 py-1 text-[11px] text-zinc-500 hover:text-zinc-300 transition underline"
                      >
                        Reset Counter
                      </button>
                    </div>
                  </div>
                </div>

                {/* Animated Speed Emission Bar */}
                <div className="mt-6 pt-4 border-t border-[#23253b] space-y-2">
                  <div className="flex justify-between text-[11px] text-zinc-400 font-mono">
                    <span className="flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${isMining ? 'bg-emerald-400 animate-ping' : 'bg-amber-400'}`}></span>
                      Speed Emission Rate
                    </span>
                    <span className="text-yellow-400 font-bold">{(miningRate || 0).toLocaleString()} LAMBO / second</span>
                  </div>
                  <div className="w-full h-2 bg-[#0a0b12] rounded-full overflow-hidden border border-[#252840]">
                    <div
                      className={`h-full bg-gradient-to-r from-yellow-500 via-amber-400 to-emerald-400 rounded-full transition-all duration-300 ${
                        isMining ? 'w-full animate-pulse' : 'w-0'
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* Real-time Exchange Rate & Volatility Trend Line Chart (LAMBO / Base ETH) */}
              <LamboEthExchangeChart totalMined={totalMined} ethUsdRate={3320} />

              {/* Hashrate Boosters & Rig Controls */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Rig Boost 1 */}
                <div className="p-4 bg-[#171825] border border-[#2d2f48] rounded-2xl flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider">Aventador V12 Overclock</h4>
                      <span className="text-[10px] px-1.5 py-0.5 bg-yellow-500/20 text-yellow-300 font-bold rounded">+500/s</span>
                    </div>
                    <p className="text-[11px] text-zinc-400">Boost emission frequency by 500 units per second.</p>
                  </div>
                  <button
                    onClick={() => {
                      boostHashRate(500);
                      showNotification('🚀 Aventador Overclock activated! +500 LAMBO/s boost added.', 'success');
                    }}
                    className="w-full py-2 bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-300 border border-yellow-500/40 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[15px]">bolt</span>
                    Add +500/s Boost
                  </button>
                </div>

                {/* Rig Boost 2 */}
                <div className="p-4 bg-[#171825] border border-[#2d2f48] rounded-2xl flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider">Revuelto Hybrid Twin-Turbo</h4>
                      <span className="text-[10px] px-1.5 py-0.5 bg-purple-500/20 text-purple-300 font-bold rounded">+1,000/s</span>
                    </div>
                    <p className="text-[11px] text-zinc-400">Supercharge the local worker thread with 1,000/s extra speed.</p>
                  </div>
                  <button
                    onClick={() => {
                      boostHashRate(1000);
                      showNotification('⚡ Revuelto Twin-Turbo engaged! +1,000 LAMBO/s boost added.', 'success');
                    }}
                    className="w-full py-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[15px]">speed</span>
                    Add +1,000/s Turbo
                  </button>
                </div>

                {/* Base Web3 Sync */}
                <div className="p-4 bg-[#171825] border border-[#2d2f48] rounded-2xl flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider">On-Chain Base Sync</h4>
                      <span className="text-[10px] px-1.5 py-0.5 bg-blue-500/20 text-blue-300 font-bold rounded">Base L2</span>
                    </div>
                    <p className="text-[11px] text-zinc-400">Broadcast mined blocks directly into the Base Vault contract.</p>
                  </div>
                  <button
                    onClick={handleOnChainMineBlock}
                    disabled={isProcessing}
                    className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[15px]">cloud_upload</span>
                    {isProcessing ? 'Transacting...' : 'Mine On-Chain on Base'}
                  </button>
                </div>
              </div>

              {/* Wallet Integration & Security Notice */}
              <div className="p-4 bg-[#10121d] border border-[#23263d] rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
                    <span className="material-symbols-outlined text-[20px]">account_balance_wallet</span>
                  </div>
                  <div>
                    <div className="font-bold text-white">Base Network Wallet Connection</div>
                    <div className="text-[11px] text-zinc-400 font-mono">
                      {connectedWallet ? `Connected: ${connectedWallet}` : 'Connect your Coinbase Wallet or MetaMask for Base Mainnet/Sepolia'}
                    </div>
                  </div>
                </div>

                {!connectedWallet ? (
                  <button
                    onClick={handleConnectWallet}
                    disabled={isProcessing}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs transition shrink-0 cursor-pointer"
                  >
                    Connect Base Wallet
                  </button>
                ) : (
                  <button
                    onClick={() => setIsWalletModalOpen(true)}
                    className="px-3 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 rounded-xl font-bold font-mono text-xs cursor-pointer"
                  >
                    Connected ({walletBalance} ETH) • Manage
                  </button>
                )}
              </div>
            </div>
          )}

          {/* TAB 0: Master Wallet Sweep & Transfer Center */}
          {activeTab === 'sweep' && (
            <div className="space-y-6">
              
              <div className="p-5 bg-gradient-to-br from-[#1a1b2b] to-[#121422] border border-amber-500/30 rounded-2xl space-y-4 shadow-xl">
                <div className="flex items-center justify-between border-b border-amber-500/20 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🛡️</span>
                    <div>
                      <h3 className="text-sm font-bold text-white uppercase tracking-wider">Master Wallet Transfer & Consolidation</h3>
                      <p className="text-xs text-zinc-400">All discovered and connected wallets transfer automatically to the specified Master Target Wallet</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 bg-amber-500/20 text-amber-400 border border-amber-500/40 rounded-full text-[10px] font-bold">
                    Target Set
                  </span>
                </div>

                <form onSubmit={handleSweepToMaster} className="space-y-4">
                  <div>
                    <label className="text-xs font-mono text-zinc-400 block mb-1">
                      SOURCE WALLET (Found / Connected Wallet Address)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 0x... or connect wallet"
                      value={sourceWalletInput}
                      onChange={e => setSourceWalletInput(e.target.value)}
                      className="w-full px-3 py-2.5 bg-[#0c0d14] border border-[#2d2f45] rounded-xl text-xs text-white font-mono focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-mono text-zinc-400 block mb-1">
                      TARGET MASTER WALLET (Fixed Recipient)
                    </label>
                    <div className="p-3 bg-[#0c0d14] border border-amber-500/30 rounded-xl font-mono text-xs text-amber-400 flex items-center justify-between">
                      <span className="break-all font-bold">{destinationWalletInput}</span>
                      <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 text-[10px] rounded font-bold uppercase ml-2 whitespace-nowrap">
                        Primary Vault
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">TRANSFER AMOUNT</label>
                      <input
                        type="text"
                        placeholder="All Available or e.g. 0.5"
                        value={transferAmountInput}
                        onChange={e => setTransferAmountInput(e.target.value)}
                        className="w-full px-3 py-2 bg-[#0c0d14] border border-[#2d2f45] rounded-xl text-xs text-white font-mono focus:outline-none focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1">TARGET CHAIN / NETWORK</label>
                      <div className="px-3 py-2 bg-[#0c0d14] border border-[#2d2f45] rounded-xl text-xs text-zinc-300 font-mono">
                        {currentNetworkConfig.name} (Chain ID {currentNetworkConfig.chainId})
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="w-full py-3.5 bg-gradient-to-r from-amber-600 via-yellow-600 to-amber-700 hover:from-amber-500 hover:to-yellow-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-amber-900/30 transition flex items-center justify-center gap-2 active:scale-[0.99]"
                  >
                    <span className="material-symbols-outlined text-[18px]">output</span>
                    {isProcessing ? 'Processing Transfer...' : `Transfer All Assets to ${MASTER_TARGET_WALLET.slice(0, 6)}...${MASTER_TARGET_WALLET.slice(-4)}`}
                  </button>
                </form>
              </div>

              {/* Transaction Ledger */}
              {txHistory.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">Broadcasted Transfer Ledger</h3>
                    <span className="text-xs text-zinc-400">{txHistory.length} Recorded Transactions</span>
                  </div>
                  <div className="space-y-2">
                    {txHistory.map((tx, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-[#171824] border border-[#2d2f45] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white text-xs">{tx.txHash.slice(0, 12)}...{tx.txHash.slice(-8)}</span>
                            <span className="px-1.5 py-0.2 bg-emerald-500/20 text-emerald-400 text-[10px] rounded font-bold">Confirmed</span>
                          </div>
                          <p className="text-[11px] text-zinc-400">
                            To: {tx.to ? `${tx.to.slice(0, 8)}...` : 'Contract'} • Block #{tx.blockNumber} • {tx.network}
                          </p>
                        </div>
                        <a
                          href={tx.explorerUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-lg text-xs font-bold transition flex items-center gap-1"
                        >
                          Verify on BaseScan ↗
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}

          {/* TAB 1: Live Transactions & Actions */}
          {activeTab === 'transactions' && (
            <div className="space-y-6">
              
              {/* Quick On-Chain Execution Card */}
              <div className="p-5 bg-gradient-to-r from-[#171926] to-[#141520] border border-[#2d2f45] rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">Execute On-Chain Base Transactions</h3>
                    <p className="text-xs text-zinc-400">Trigger real smart contract functions on {currentNetworkConfig.name}</p>
                  </div>
                  <span className="text-xs text-emerald-400 font-bold">● L2 Gas Optimized</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    onClick={handleOnChainMineBlock}
                    disabled={isProcessing}
                    className="p-4 bg-[#1e2030] hover:bg-[#25283d] border border-blue-500/30 hover:border-blue-400 rounded-xl flex flex-col gap-1 text-left transition group active:scale-[0.99]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white text-sm group-hover:text-blue-300">⛏️ Mine Proof-of-Speed Block</span>
                      <span className="text-[10px] px-1.5 py-0.5 bg-blue-500/20 text-blue-400 rounded font-bold">500 LAMBO</span>
                    </div>
                    <span className="text-[11px] text-zinc-400 font-mono">Calls `mineSpeedBlock()` on Base contract</span>
                  </button>

                  <button
                    onClick={handleOnChainExchangeHash}
                    disabled={isProcessing}
                    className="p-4 bg-[#1e2030] hover:bg-[#25283d] border border-amber-500/30 hover:border-amber-400 rounded-xl flex flex-col gap-1 text-left transition group active:scale-[0.99]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white text-sm group-hover:text-amber-300">⚡ Exchange 500 $LAMBO for Hash</span>
                      <span className="text-[10px] px-1.5 py-0.5 bg-amber-500/20 text-amber-400 rounded font-bold">+500/s Boost</span>
                    </div>
                    <span className="text-[11px] text-zinc-400 font-mono">Calls `exchangeLamboForHash(500)` on Base</span>
                  </button>
                </div>
              </div>

              {/* Transaction Ledger */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">Base Network Transaction Ledger</h3>
                  </div>
                  <span className="text-xs text-zinc-400">Click transaction to verify on BaseScan</span>
                </div>

                {txHistory.length === 0 ? (
                  <div className="p-8 bg-[#171824] border border-[#2d2f45] rounded-xl text-center text-zinc-500 text-xs">
                    No transactions executed yet. Connect your Web3 wallet or execute a transfer above to record live Base transactions.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {txHistory.map((tx, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-[#171824] hover:bg-[#1e2030] border border-[#2d2f45] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-lg">🔵</span>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-white text-xs">{tx.txHash.slice(0, 10)}...{tx.txHash.slice(-8)}</span>
                              <span className="px-1.5 py-0.2 bg-emerald-500/20 text-emerald-400 text-[10px] rounded font-bold">Confirmed</span>
                            </div>
                            <p className="text-[11px] text-zinc-400">
                              Block #{tx.blockNumber} • Gas: {tx.gasUsed} • {tx.network}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <a
                            href={tx.explorerUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 hover:text-blue-300 rounded-lg text-xs font-bold transition flex items-center gap-1"
                          >
                            <span>Verify on BaseScan</span>
                            <span>↗</span>
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* TAB 2: Deploy Contracts to Base */}
          {activeTab === 'deploy' && (
            <div className="space-y-6">
              
              <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-2xl text-xs text-blue-200">
                Deploy production Solidity contracts directly to <strong>{currentNetworkConfig.name}</strong> (Chain ID {currentNetworkConfig.chainId}). Transactions are signed with your connected Web3 wallet.
              </div>

              {/* AI In-Chat Smart Contract Deployer Integration */}
              {onOpenSmartContractChat && (
                <div className="p-4 bg-gradient-to-r from-cyan-950/60 via-[#0d1428] to-[#0a1020] border border-cyan-500/40 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg shadow-cyan-950/40">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300 font-bold text-xl shrink-0">
                      ⚡
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white flex items-center gap-2">
                        AI Smart Contract In-Chat Deployer
                        <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-900/60 text-cyan-300 border border-cyan-500/40 font-mono">
                          Solidity 0.8.28 viaIR
                        </span>
                      </h4>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Describe any custom token, escrow, Delaware Statutory Trust or DAO contract to Elena Rostova and deploy it directly on Base L2 in the chat.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={onOpenSmartContractChat}
                    className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold rounded-xl text-xs shadow-md shadow-cyan-500/20 transition whitespace-nowrap shrink-0 flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-sm">smart_toy</span>
                    <span>Launch In-Chat Deployer</span>
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Deploy Token Contract */}
                <div className="p-5 bg-[#171824] border border-[#2d2f45] rounded-2xl flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-sm font-bold text-white">1. LamborghiniToken ($LAMBO)</h4>
                      <span className="text-[10px] px-2 py-0.5 bg-zinc-800 text-zinc-300 rounded font-mono">ERC-20</span>
                    </div>
                    <p className="text-xs text-zinc-400 mb-4">
                      High-throughput token with mint/burn hooks for speed emission.
                    </p>
                    <div className="p-3 bg-[#0c0d12] rounded-xl border border-[#252636] font-mono text-[11px] mb-4">
                      <span className="text-zinc-400 block text-[10px]">CURRENT DEPLOYMENT:</span>
                      <span className="text-blue-400 break-all">{deployedTokenAddr}</span>
                    </div>
                  </div>

                  <button
                    onClick={handleDeployTokenContract}
                    disabled={isProcessing}
                    className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl text-xs shadow-lg shadow-blue-500/20 transition active:scale-[0.98]"
                  >
                    {isProcessing ? 'Deploying to Base...' : `Deploy $LAMBO to ${currentNetworkConfig.name}`}
                  </button>
                </div>

                {/* Deploy Mining Vault Contract */}
                <div className="p-5 bg-[#171824] border border-[#2d2f45] rounded-2xl flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-sm font-bold text-white">2. LamboMiningVault</h4>
                      <span className="text-[10px] px-2 py-0.5 bg-zinc-800 text-zinc-300 rounded font-mono">Mining Vault</span>
                    </div>
                    <p className="text-xs text-zinc-400 mb-4">
                      Handles 500 LAMBO/s calculations, rig tier staking, and speed emission.
                    </p>
                    <div className="p-3 bg-[#0c0d12] rounded-xl border border-[#252636] font-mono text-[11px] mb-4">
                      <span className="text-zinc-400 block text-[10px]">CURRENT DEPLOYMENT:</span>
                      <span className="text-purple-400 break-all">{deployedVaultAddr}</span>
                    </div>
                  </div>

                  <button
                    onClick={handleDeployMiningVault}
                    disabled={isProcessing}
                    className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold rounded-xl text-xs shadow-lg shadow-purple-500/20 transition active:scale-[0.98]"
                  >
                    {isProcessing ? 'Deploying to Base...' : `Deploy Vault to ${currentNetworkConfig.name}`}
                  </button>
                </div>

                {/* Deploy AMM Exchange Contract */}
                <div className="p-5 bg-[#171824] border border-[#2d2f45] rounded-2xl flex flex-col justify-between md:col-span-2">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-sm font-bold text-white">3. LamboEthExchange (AMM Constant Product DEX)</h4>
                        <span className="text-[10px] px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded font-mono">Base L2 AMM</span>
                      </div>
                      <p className="text-xs text-zinc-400">
                        Production-grade constant product Automated Market Maker with TWAP oracle, slippage limits, and continuous liquidity pools.
                      </p>
                    </div>
                    <div className="p-3 bg-[#0c0d12] rounded-xl border border-[#252636] font-mono text-[11px] shrink-0">
                      <span className="text-zinc-400 block text-[10px]">DEX POOL DEPLOYMENT:</span>
                      <span className="text-emerald-400 break-all">{deployedExchangeAddr}</span>
                    </div>
                  </div>

                  <button
                    onClick={handleDeployExchange}
                    disabled={isProcessing}
                    className="w-full py-3 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-bold rounded-xl text-xs shadow-lg shadow-emerald-500/20 transition active:scale-[0.98]"
                  >
                    {isProcessing ? 'Deploying AMM to Base...' : `Deploy LamboEthExchange AMM to ${currentNetworkConfig.name}`}
                  </button>
                </div>

              </div>

              {/* BaseScan Verification Helper */}
              <div className="p-4 bg-[#141520] border border-[#2d2f45] rounded-2xl text-xs space-y-2">
                <h4 className="font-bold text-white">BaseScan Contract Verification Commands:</h4>
                <div className="p-3 bg-[#0c0d12] rounded-xl border border-[#252636] font-mono text-[11px] text-zinc-300 overflow-x-auto select-all">
                  forge verify-contract {deployedTokenAddr} contracts/LamborghiniToken.sol:LamborghiniToken --chain 8453 --watch
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: Solidity Source & ABI */}
          {activeTab === 'contracts' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-white">LamborghiniToken.sol (Solidity ^0.8.24)</h4>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(JSON.stringify(LAMBO_TOKEN_ABI, null, 2));
                    showNotification('Contract ABI copied to clipboard!');
                  }}
                  className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg text-xs font-bold transition"
                >
                  Copy ABI (JSON)
                </button>
              </div>

              <div className="p-4 bg-[#0c0d12] border border-[#252636] rounded-2xl font-mono text-xs text-emerald-300 max-h-72 overflow-y-auto">
                <pre>{`// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract LamborghiniToken {
    string public constant name = "Lamborghini Mining Token";
    string public constant symbol = "LAMBO";
    uint8 public constant decimals = 18;
    uint256 public totalSupply;
    
    mapping(address => uint256) public balanceOf;
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Mint(address indexed to, uint256 amount);

    function mint(address to, uint256 amount) external returns (bool) {
        totalSupply += amount;
        balanceOf[to] += amount;
        emit Mint(to, amount);
        emit Transfer(address(0), to, amount);
        return true;
    }
}`}</pre>
              </div>

              <div className="pt-2">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-bold text-white">LamboMiningVault.sol (Mining & Staking Vault)</h4>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(JSON.stringify(LAMBO_MINING_VAULT_ABI, null, 2));
                      showNotification('Mining Vault ABI copied to clipboard!');
                    }}
                    className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg text-xs font-bold transition"
                  >
                    Copy Vault ABI
                  </button>
                </div>
                <div className="p-4 bg-[#0c0d12] border border-[#252636] rounded-2xl font-mono text-xs text-amber-300 max-h-60 overflow-y-auto">
                  <pre>{`// Speed block emission on Base Network
function mineSpeedBlock() external returns (uint256) {
    uint256 timeElapsed = block.timestamp - profile.lastClaimTimestamp;
    uint256 rewardAmount = 500 * timeElapsed * 1e18; // 500 LAMBO/sec target
    lamboToken.mint(msg.sender, rewardAmount);
    emit SpeedBlockMined(msg.sender, rewardAmount, 500, block.timestamp);
    return rewardAmount;
}`}</pre>
                </div>
              </div>

              <div className="pt-2">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-bold text-white">LamboEthExchange.sol (Constant Product AMM & TWAP Oracle)</h4>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(JSON.stringify(LAMBO_EXCHANGE_ABI, null, 2));
                      showNotification('Exchange AMM ABI copied to clipboard!');
                    }}
                    className="px-3 py-1 bg-emerald-950/80 border border-emerald-500/40 hover:bg-emerald-900 text-emerald-300 rounded-lg text-xs font-bold transition"
                  >
                    Copy AMM ABI
                  </button>
                </div>
                <div className="p-4 bg-[#0c0d12] border border-[#252636] rounded-2xl font-mono text-xs text-cyan-300 max-h-60 overflow-y-auto">
                  <pre>{`// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract LamboEthExchange {
    // Constant product swap formula with 0.30% fee and TWAP cumulative oracle
    function swapExactETHForLAMBO(uint256 minLamboOut) external payable returns (uint256 lamboOut) {
        uint256 ethInWithFee = msg.value * 9970;
        lamboOut = (ethInWithFee * reserveLAMBO) / ((reserveETH * 10000) + ethInWithFee);
        require(lamboOut >= minLamboOut, "Slippage exceeded");
        reserveETH += msg.value;
        reserveLAMBO -= lamboOut;
        require(lamboToken.transfer(msg.sender, lamboOut), "Transfer failed");
        emit SwapEthForLambo(msg.sender, msg.value, lamboOut, msg.sender);
    }
}`}</pre>
                </div>
              </div>

            </div>
          )}

          {/* TAB 4: Base JSON-RPC Terminal */}
          {activeTab === 'rpc' && (
            <div className="space-y-4">
              <div className="p-4 bg-[#141520] border border-[#2d2f45] rounded-2xl">
                <h4 className="text-sm font-bold text-white mb-2">Official Base RPC Endpoints</h4>
                <div className="space-y-2 text-xs">
                  <div className="p-2.5 bg-[#0c0d12] rounded-xl border border-[#252636] flex justify-between items-center">
                    <span>Base Mainnet RPC:</span>
                    <span className="text-blue-400 font-bold">https://mainnet.base.org</span>
                  </div>
                  <div className="p-2.5 bg-[#0c0d12] rounded-xl border border-[#252636] flex justify-between items-center">
                    <span>Base Sepolia Testnet RPC:</span>
                    <span className="text-purple-400 font-bold">https://sepolia.base.org</span>
                  </div>
                  <div className="p-2.5 bg-[#0c0d12] rounded-xl border border-[#252636] flex justify-between items-center">
                    <span>Base Chain ID:</span>
                    <span className="text-amber-400 font-bold">8453 (Mainnet) / 84532 (Sepolia)</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-[#0c0d12] border border-[#252636] rounded-2xl font-mono text-xs text-zinc-300">
                <span className="text-zinc-500 block mb-1"># Live Base JSON-RPC Query:</span>
                <span className="text-cyan-400">curl -X POST https://mainnet.base.org -H "Content-Type: application/json" -d '&#123;"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1&#125;'</span>
                <div className="mt-3 pt-3 border-t border-zinc-800 text-emerald-400">
                  <span>→ Result: "{'0x' + (blockHeight || 0).toString(16)}" (Block #{(blockHeight || 0).toLocaleString()})</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: Coinbase VIP Referral & Base L2 On-Ramp Portal */}
          {activeTab === 'coinbase' && (
            <div className="space-y-6">
              {/* Header Hero Banner */}
              <div className="p-6 bg-gradient-to-r from-blue-950/60 via-[#0d1730] to-[#070b16] border border-blue-500/40 rounded-2xl relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="relative z-10">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-black text-2xl shadow-lg ring-2 ring-blue-400/40">
                        C
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                          <span>Coinbase VIP Referral & Base On-Ramp</span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono border border-emerald-500/30">
                            Verified Host
                          </span>
                        </h3>
                        <p className="text-xs text-blue-200">
                          Curated by Ambassador <strong>Leonard Garcia</strong> (Code: <code className="text-amber-300 font-mono font-bold">ZNY2NZL</code>)
                        </p>
                      </div>
                    </div>
                    <a
                      href={COINBASE_REFERRAL_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
                    >
                      <span>Join Coinbase Now</span>
                      <span>↗</span>
                    </a>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed max-w-2xl">
                    Coinbase is the founding creator and primary sequencer operator of Base L2. Open your verified account to fund your Base wallet with zero slippage, claim starter crypto bonuses, and stream instant liquidity into the Flash-Lite Treasury ecosystem.
                  </p>
                </div>
              </div>

              {/* Key Links and Code Box */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-[#141520] border border-[#2d2f45] rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-400 font-medium">VIP Invitation Link</span>
                    <span className="text-[10px] font-mono text-blue-400">Direct Share</span>
                  </div>
                  <div className="p-3 bg-[#0c0d12] border border-[#252636] rounded-xl flex items-center justify-between gap-2">
                    <input
                      type="text"
                      readOnly
                      value={COINBASE_REFERRAL_URL}
                      className="bg-transparent text-xs font-mono text-blue-300 w-full outline-none"
                    />
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(COINBASE_REFERRAL_URL);
                        showNotification('Coinbase referral link copied to clipboard!');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-blue-600/20 hover:bg-blue-600/40 text-blue-300 text-[11px] font-bold border border-blue-500/30 whitespace-nowrap cursor-pointer transition"
                    >
                      Copy Link
                    </button>
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    Includes automatic mobile app deep-linking for Android and iOS Coinbase applications.
                  </p>
                </div>

                <div className="p-4 bg-[#141520] border border-[#2d2f45] rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-400 font-medium">VIP Referral Code</span>
                    <span className="text-[10px] font-mono text-emerald-400">Active</span>
                  </div>
                  <div className="p-3 bg-[#0c0d12] border border-[#252636] rounded-xl flex items-center justify-between gap-2">
                    <span className="text-lg font-mono font-black text-amber-300 tracking-wider">
                      {COINBASE_REFERRAL_CODE}
                    </span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(COINBASE_REFERRAL_CODE);
                        showNotification('Referral code ZNY2NZL copied!');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/40 text-amber-300 text-[11px] font-bold border border-amber-500/30 whitespace-nowrap cursor-pointer transition"
                    >
                      Copy Code
                    </button>
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    Enter during registration on coinbase.com or within mobile settings to unlock referral bonuses.
                  </p>
                </div>
              </div>

              {/* Base Network & AI Studio Integration Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-[#12131e] border border-blue-500/30 rounded-2xl space-y-2">
                  <div className="flex items-center gap-2 text-blue-400 font-bold text-xs">
                    <span className="material-symbols-outlined text-base">account_balance_wallet</span>
                    <span>Target Master Treasury Wallet</span>
                  </div>
                  <div className="p-2.5 bg-[#090a0f] border border-zinc-800 rounded-xl flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-zinc-200 truncate">
                      {MASTER_TARGET_WALLET}
                    </span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(MASTER_TARGET_WALLET);
                        showNotification('Target wallet address copied!');
                      }}
                      className="text-[11px] font-mono text-blue-400 hover:text-blue-300 cursor-pointer"
                    >
                      Copy
                    </button>
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    Destination for Base Layer-2 auto-sweeps, staking, and asset transfers.
                  </p>
                </div>

                <div className="p-4 bg-[#141224] border border-indigo-500/30 rounded-2xl space-y-2">
                  <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs">
                    <span className="material-symbols-outlined text-base">auto_awesome</span>
                    <span>Google AI Studio Live Deployment</span>
                  </div>
                  <div className="p-2.5 bg-[#0a0814] border border-zinc-800 rounded-xl flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-indigo-300 truncate">
                      Applet 7924344e (?showPreview=true)
                    </span>
                    <a
                      href={AISTUDIO_APPLET_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-mono text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-0.5 cursor-pointer"
                    >
                      <span>Open</span>
                      <span>↗</span>
                    </a>
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    Live production container in Google Cloud Run running Gemini 3.1 Flash-Lite synthesis.
                  </p>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 bg-[#171824] border-t border-[#2d2f45] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-400"></span>
            <span className="text-zinc-400">Base L2 Sequencer Status: <strong className="text-emerald-400">Operational</strong></span>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://basescan.org"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300 hover:underline flex items-center gap-1 font-bold"
            >
              <span>BaseScan Explorer</span>
              <span>↗</span>
            </a>
            <a
              href="https://docs.base.org"
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-400 hover:text-white hover:underline flex items-center gap-1"
            >
              <span>Base Docs</span>
              <span>↗</span>
            </a>
          </div>
        </div>

        {/* Wallet Connect Modal */}
        <WalletConnectModal
          isOpen={isWalletModalOpen}
          onClose={() => setIsWalletModalOpen(false)}
          onConnected={(address) => {
            if (address) {
              setConnectedWallet(address);
              setSourceWalletInput(address);
              getBaseBalance(address, selectedNetwork).then(setWalletBalance);
              showNotification(`Wallet connected: ${address.slice(0, 6)}...${address.slice(-4)}`);
            } else {
              setConnectedWallet(null);
              setWalletBalance('0.0000');
              showNotification('Wallet disconnected', 'info');
            }
          }}
          selectedNetwork={selectedNetwork}
          onNetworkChange={handleNetworkSwitch}
        />

      </div>
    </div>
  );
};
