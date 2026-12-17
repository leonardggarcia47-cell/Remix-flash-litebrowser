import React, { useState, useEffect } from 'react';
import {
  DiscoveredWalletProvider,
  getAvailableWalletProviders,
  connectWeb3Wallet,
  connectCustomWallet,
  connectEphemeralWallet,
  connectMasterReserveWallet,
  disconnectWeb3Wallet,
  getStoredWalletSession,
  getOrCreateEphemeralWallet,
  isRunningInIframe,
  openAppInNewTab,
  getBaseBalance,
  WalletSession,
  switchToBaseNetwork
} from '../services/baseWeb3Service';
import { BASE_NETWORKS } from '../contracts/baseContractsData';

interface WalletConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConnected: (address: string) => void;
  selectedNetwork: 'baseMainnet' | 'baseSepolia';
  onNetworkChange?: (network: 'baseMainnet' | 'baseSepolia') => void;
}

const MASTER_WALLET_PRESET = '0x2E85106E70B556bc88dd36131A2650b1bd81dF16';

export const WalletConnectModal: React.FC<WalletConnectModalProps> = ({
  isOpen,
  onClose,
  onConnected,
  selectedNetwork,
  onNetworkChange
}) => {
  const [activeTab, setActiveTab] = useState<'extensions' | 'custom' | 'inapp' | 'active'>('extensions');
  const [providers, setProviders] = useState<DiscoveredWalletProvider[]>([]);
  const [customAddress, setCustomAddress] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<boolean>(false);
  const [copiedAddress, setCopiedAddress] = useState<boolean>(false);
  const [currentSession, setCurrentSession] = useState<WalletSession | null>(null);
  const [liveBalance, setLiveBalance] = useState<string>('0.0000');
  const [showPrivateKey, setShowPrivateKey] = useState<boolean>(false);
  const inIframe = isRunningInIframe();

  // Load available providers & current session
  useEffect(() => {
    if (isOpen) {
      const detected = getAvailableWalletProviders();
      setProviders(detected);
      const session = getStoredWalletSession();
      setCurrentSession(session);
      if (session) {
        setActiveTab('active');
        getBaseBalance(session.address, selectedNetwork).then(setLiveBalance);
      } else {
        setActiveTab('extensions');
      }
      setErrorMessage(null);
    }
  }, [isOpen, selectedNetwork]);

  if (!isOpen) return null;

  const handleConnectProvider = async (p?: DiscoveredWalletProvider) => {
    try {
      setIsConnecting(true);
      setErrorMessage(null);
      const address = await connectWeb3Wallet(p?.provider, p?.name);
      if (address) {
        onConnected(address);
        const updated = getStoredWalletSession();
        setCurrentSession(updated);
        setActiveTab('active');
        const bal = await getBaseBalance(address, selectedNetwork);
        setLiveBalance(bal);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to connect wallet');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleConnectCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setErrorMessage(null);
      const addr = connectCustomWallet(customAddress);
      onConnected(addr);
      const updated = getStoredWalletSession();
      setCurrentSession(updated);
      setActiveTab('active');
      const bal = await getBaseBalance(addr, selectedNetwork);
      setLiveBalance(bal);
    } catch (err: any) {
      setErrorMessage(err.message || 'Invalid address');
    }
  };

  const handleConnectEphemeral = async () => {
    try {
      setErrorMessage(null);
      const account = connectEphemeralWallet();
      onConnected(account.address);
      const updated = getStoredWalletSession();
      setCurrentSession(updated);
      setActiveTab('active');
      const bal = await getBaseBalance(account.address, selectedNetwork);
      setLiveBalance(bal);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to generate in-app wallet');
    }
  };

  const handleConnectMaster = async () => {
    try {
      setErrorMessage(null);
      const addr = connectMasterReserveWallet(MASTER_WALLET_PRESET);
      onConnected(addr);
      const updated = getStoredWalletSession();
      setCurrentSession(updated);
      setActiveTab('active');
      const bal = await getBaseBalance(addr, selectedNetwork);
      setLiveBalance(bal);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to connect master wallet');
    }
  };

  const handleDisconnect = () => {
    disconnectWeb3Wallet();
    setCurrentSession(null);
    setActiveTab('extensions');
    onConnected('');
  };

  const handleCopy = (text: string, isAddr: boolean) => {
    navigator.clipboard.writeText(text);
    if (isAddr) {
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2000);
    } else {
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    }
  };

  const ephemeralAccount = getOrCreateEphemeralWallet();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg bg-[#0e1017] border border-[#272a3d] rounded-2xl shadow-2xl overflow-hidden text-slate-200">
        
        {/* Header */}
        <div className="p-5 border-b border-[#1f2233] bg-[#131622] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <span className="material-symbols-outlined text-[22px]">account_balance_wallet</span>
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Connect Web3 Wallet
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  {BASE_NETWORKS[selectedNetwork].name}
                </span>
              </h2>
              <p className="text-xs text-slate-400">Seamlessly connect to Base L2 via Extensions, Direct Address, or In-App Account</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-[#1b1e2e] hover:bg-[#282c42] text-slate-400 hover:text-white flex items-center justify-center transition cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Iframe Notice & One-Click Top-Level Launcher */}
        {inIframe && (
          <div className="p-3 bg-amber-500/10 border-b border-amber-500/20 px-5 flex items-center justify-between text-xs text-amber-300">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px] text-amber-400">info</span>
              <span>Running in preview iframe. Extension popups require full-window permission.</span>
            </div>
            <button
              onClick={openAppInNewTab}
              className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-black font-bold text-[11px] rounded-lg transition flex items-center gap-1 cursor-pointer"
            >
              <span>Open Tab</span>
              <span className="material-symbols-outlined text-[14px]">open_in_new</span>
            </button>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="grid grid-cols-4 border-b border-[#1f2233] bg-[#11131c] text-xs font-semibold">
          <button
            onClick={() => setActiveTab('extensions')}
            className={`py-3 text-center transition border-b-2 ${
              activeTab === 'extensions'
                ? 'border-blue-500 text-blue-400 bg-blue-500/10'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            Extensions
          </button>
          <button
            onClick={() => setActiveTab('custom')}
            className={`py-3 text-center transition border-b-2 ${
              activeTab === 'custom'
                ? 'border-blue-500 text-blue-400 bg-blue-500/10'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            Direct Address
          </button>
          <button
            onClick={() => setActiveTab('inapp')}
            className={`py-3 text-center transition border-b-2 ${
              activeTab === 'inapp'
                ? 'border-blue-500 text-blue-400 bg-blue-500/10'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            In-App Key
          </button>
          <button
            onClick={() => setActiveTab('active')}
            className={`py-3 text-center transition border-b-2 ${
              activeTab === 'active'
                ? 'border-emerald-500 text-emerald-400 bg-emerald-500/10'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            {currentSession ? '● Connected' : 'Status'}
          </button>
        </div>

        {/* Error Notification */}
        {errorMessage && (
          <div className="m-4 p-3 bg-red-500/15 border border-red-500/30 rounded-xl text-red-300 text-xs flex items-start gap-2">
            <span className="material-symbols-outlined text-[16px] mt-0.5 text-red-400">error</span>
            <div className="flex-1">{errorMessage}</div>
            <button onClick={() => setErrorMessage(null)} className="text-red-400 hover:text-red-200">✕</button>
          </div>
        )}

        {/* Content Body */}
        <div className="p-5 max-h-[420px] overflow-y-auto">

          {/* TAB 1: Browser Extensions */}
          {activeTab === 'extensions' && (
            <div className="space-y-3">
              <div className="text-xs text-slate-400 mb-2">
                Connect via installed browser wallet extension or EIP-6963 provider:
              </div>

              {/* Detected Providers */}
              {providers.length > 0 ? (
                providers.map((p) => (
                  <button
                    key={p.id}
                    disabled={isConnecting}
                    onClick={() => handleConnectProvider(p)}
                    className="w-full p-3.5 bg-[#141724] hover:bg-[#1c2033] border border-[#272a3d] hover:border-blue-500/50 rounded-xl transition flex items-center justify-between group cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      {p.icon ? (
                        <img src={p.icon} alt={p.name} className="w-7 h-7 rounded-lg object-contain bg-white/5 p-1" />
                      ) : (
                        <div className="w-7 h-7 rounded-lg bg-blue-600/20 flex items-center justify-center text-blue-400 font-bold text-xs">
                          {p.name.charAt(0)}
                        </div>
                      )}
                      <div className="text-left">
                        <div className="text-sm font-bold text-white group-hover:text-blue-400 transition">{p.name}</div>
                        <div className="text-[11px] text-emerald-400 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                          <span>Detected & Ready</span>
                        </div>
                      </div>
                    </div>
                    <span className="px-3 py-1 bg-blue-600 group-hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition">
                      {isConnecting ? 'Connecting...' : 'Connect'}
                    </span>
                  </button>
                ))
              ) : (
                <div className="p-4 bg-[#141724] border border-[#272a3d] rounded-xl text-center space-y-3">
                  <div className="w-10 h-10 mx-auto rounded-full bg-slate-800 flex items-center justify-center text-slate-400">
                    <span className="material-symbols-outlined text-[20px]">extension_off</span>
                  </div>
                  <div className="text-xs text-slate-300">
                    No browser extension automatically detected in this view.
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2 justify-center">
                    <button
                      onClick={() => handleConnectProvider()}
                      disabled={isConnecting}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition cursor-pointer"
                    >
                      {isConnecting ? 'Prompting...' : 'Trigger Default Injected'}
                    </button>
                    {inIframe && (
                      <button
                        onClick={openAppInNewTab}
                        className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-black text-xs font-bold rounded-xl transition cursor-pointer"
                      >
                        Open In New Tab
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Popular Wallets Reference */}
              <div className="pt-3 border-t border-[#1f2233] text-[11px] text-slate-400">
                <span>Compatible with: MetaMask, Coinbase Wallet, Rabby, OKX, Phantom, Rainbow, Brave Wallet, and all EIP-1193 / EIP-6963 providers.</span>
              </div>
            </div>
          )}

          {/* TAB 2: Direct Address (Zero Extension) */}
          {activeTab === 'custom' && (
            <div className="space-y-4">
              <div className="text-xs text-slate-400">
                Connect any Ethereum / Base 0x address in Watch & Operation mode. Instantly track live balances, execute simulated transfers, and route mining rewards without needing an extension.
              </div>

              <form onSubmit={handleConnectCustom} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 uppercase mb-1">Enter 0x Wallet Address</label>
                  <input
                    type="text"
                    required
                    placeholder="0x..."
                    value={customAddress}
                    onChange={(e) => setCustomAddress(e.target.value)}
                    className="w-full p-3 bg-[#141724] border border-[#272a3d] focus:border-blue-500 rounded-xl text-xs font-mono text-white placeholder-slate-600 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold rounded-xl transition shadow cursor-pointer"
                >
                  Connect & Query Live Base Balance
                </button>
              </form>

              <div className="space-y-2 pt-2 border-t border-[#1f2233]">
                <div className="text-[11px] font-semibold text-slate-400 uppercase">Quick Presets</div>
                <button
                  onClick={handleConnectMaster}
                  className="w-full p-2.5 bg-[#141724] hover:bg-[#1b1f30] border border-[#272a3d] rounded-xl flex items-center justify-between text-xs text-left cursor-pointer"
                >
                  <div>
                    <div className="font-bold text-amber-400">Master Reserve & Treasury Wallet</div>
                    <div className="text-[10px] font-mono text-slate-400">{MASTER_WALLET_PRESET.slice(0, 10)}...{MASTER_WALLET_PRESET.slice(-8)}</div>
                  </div>
                  <span className="text-[11px] px-2 py-0.5 bg-amber-500/20 text-amber-300 rounded border border-amber-500/30">Connect</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: Instant In-App Cryptographic Account */}
          {activeTab === 'inapp' && (
            <div className="space-y-4">
              <div className="text-xs text-slate-400">
                Generate an instant cryptographic Web3 account locally inside your browser storage. Ideal for mining, continuous test operations, and AMM testing without installing third-party software.
              </div>

              <div className="p-4 bg-[#141724] border border-[#272a3d] rounded-xl space-y-3 font-mono text-xs">
                <div>
                  <div className="text-[10px] uppercase text-slate-400">Generated Public Address</div>
                  <div className="text-white break-all select-all font-bold bg-[#0c0e15] p-2 rounded-lg mt-1 border border-[#1f2233]">
                    {ephemeralAccount.address}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[10px] uppercase text-slate-400">
                    <span>Cryptographic Private Key</span>
                    <button
                      type="button"
                      onClick={() => setShowPrivateKey(!showPrivateKey)}
                      className="text-blue-400 hover:text-blue-300 text-[10px]"
                    >
                      {showPrivateKey ? 'Hide' : 'Reveal'}
                    </button>
                  </div>
                  <div className="text-slate-300 break-all select-all bg-[#0c0e15] p-2 rounded-lg mt-1 border border-[#1f2233]">
                    {showPrivateKey ? ephemeralAccount.privateKey : '••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••'}
                  </div>
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleCopy(ephemeralAccount.address, true)}
                    className="flex-1 py-1.5 bg-[#1b1f30] hover:bg-[#252a42] text-slate-300 text-[11px] font-semibold rounded-lg transition text-center cursor-pointer"
                  >
                    {copiedAddress ? '✓ Copied Address' : 'Copy Address'}
                  </button>
                  {showPrivateKey && (
                    <button
                      type="button"
                      onClick={() => handleCopy(ephemeralAccount.privateKey, false)}
                      className="flex-1 py-1.5 bg-[#1b1f30] hover:bg-[#252a42] text-amber-300 text-[11px] font-semibold rounded-lg transition text-center cursor-pointer"
                    >
                      {copiedKey ? '✓ Copied Key' : 'Copy Private Key'}
                    </button>
                  )}
                </div>
              </div>

              <button
                onClick={handleConnectEphemeral}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition shadow cursor-pointer"
              >
                Use In-App Account for Base Operations
              </button>
            </div>
          )}

          {/* TAB 4: Active Connection Status */}
          {activeTab === 'active' && (
            <div className="space-y-4">
              {currentSession ? (
                <div className="space-y-4">
                  <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase text-emerald-400 flex items-center gap-1.5 font-bold">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                        Active Connection Established
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#131622] text-slate-300 border border-[#272a3d]">
                        {currentSession.providerName || currentSession.connectionType}
                      </span>
                    </div>

                    <div>
                      <div className="text-[10px] font-mono text-slate-400 uppercase">Connected 0x Address</div>
                      <div className="text-sm font-mono font-bold text-white break-all bg-[#0c0e15] p-2.5 rounded-lg mt-1 border border-[#1f2233]">
                        {currentSession.address}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                      <div className="p-2.5 bg-[#131622] rounded-lg border border-[#272a3d]">
                        <span className="text-[10px] text-slate-400 block">BASE ETH BALANCE</span>
                        <span className="text-white font-bold">{liveBalance} ETH</span>
                      </div>
                      <div className="p-2.5 bg-[#131622] rounded-lg border border-[#272a3d]">
                        <span className="text-[10px] text-slate-400 block">ACTIVE NETWORK</span>
                        <span className="text-blue-400 font-bold">{BASE_NETWORKS[selectedNetwork].name}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleCopy(currentSession.address, true)}
                      className="flex-1 py-2.5 bg-[#141724] hover:bg-[#1c2033] border border-[#272a3d] text-slate-300 text-xs font-semibold rounded-xl transition cursor-pointer"
                    >
                      {copiedAddress ? '✓ Copied' : 'Copy Address'}
                    </button>
                    {onNetworkChange && (
                      <button
                        onClick={async () => {
                          const nextNet = selectedNetwork === 'baseMainnet' ? 'baseSepolia' : 'baseMainnet';
                          onNetworkChange(nextNet);
                          if (currentSession.connectionType === 'injected') {
                            await switchToBaseNetwork(nextNet);
                          }
                          const bal = await getBaseBalance(currentSession.address, nextNet);
                          setLiveBalance(bal);
                        }}
                        className="flex-1 py-2.5 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-300 text-xs font-semibold rounded-xl transition cursor-pointer"
                      >
                        Switch to {selectedNetwork === 'baseMainnet' ? 'Sepolia' : 'Mainnet'}
                      </button>
                    )}
                    <button
                      onClick={handleDisconnect}
                      className="px-4 py-2.5 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-300 text-xs font-semibold rounded-xl transition cursor-pointer"
                    >
                      Disconnect
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-6 bg-[#141724] border border-[#272a3d] rounded-xl text-center space-y-3">
                  <div className="w-12 h-12 mx-auto rounded-full bg-slate-800 flex items-center justify-center text-slate-400">
                    <span className="material-symbols-outlined text-[24px]">link_off</span>
                  </div>
                  <div className="text-sm font-bold text-white">No Wallet Currently Connected</div>
                  <p className="text-xs text-slate-400">Choose a method above to link your browser wallet or track any Base account.</p>
                  <button
                    onClick={() => setActiveTab('extensions')}
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
                  >
                    Select Wallet Connection Method
                  </button>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 bg-[#11131c] border-t border-[#1f2233] flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
            <span>Base L2 Chain ID: {BASE_NETWORKS[selectedNetwork].chainId}</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[#1b1e2e] hover:bg-[#282c42] text-slate-300 hover:text-white font-semibold text-xs rounded-lg transition cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
