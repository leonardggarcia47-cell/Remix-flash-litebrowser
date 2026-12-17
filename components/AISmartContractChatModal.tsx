import React, { useState, useEffect, useRef } from 'react';

export interface SmartContractDeploymentPayload {
  contractName: string;
  soliditySource: string;
  explanation: string;
  constructorParams: Array<{ name: string; type: string; defaultValue: any; description: string }>;
  suggestedNetwork: string;
  evmVersion: string;
  compiler: string;
  estimatedGas: number;
  bytecode: string;
  methodIdentifiers: Record<string, string>;
  fre90214Seal: string;
}

export interface DeployedContractReceipt {
  contractAddress: string;
  transactionHash: string;
  blockNumber: number;
  gasUsed: number;
  totalCostEth: string;
  network: {
    chainId: number;
    name: string;
    explorer: string;
    txExplorer: string;
    gasGwei: string;
  };
  explorerUrl: string;
  txExplorerUrl: string;
  aiCounselNote: string;
  fre90214Seal: string;
  deployedAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  timestamp: string;
  text: string;
  contractDraft?: SmartContractDeploymentPayload;
  deploymentReceipt?: DeployedContractReceipt;
  interactionResult?: {
    methodName: string;
    result: any;
    isWrite: boolean;
    txReceipt?: any;
  };
  isDeploying?: boolean;
}

interface AISmartContractChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenBase?: () => void;
  onOpenModernBridge?: () => void;
  initialPrompt?: string;
}

export const AISmartContractChatModal: React.FC<AISmartContractChatModalProps> = ({
  isOpen,
  onClose,
  onOpenBase,
  onOpenModernBridge,
  initialPrompt
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg_welcome',
      sender: 'ai',
      timestamp: new Date().toISOString(),
      text: 'Greetings. I am Elena "Law Girl" Rostova, your Autonomous AI Smart Contract Architect & Statutory Counsel. Tell me what contract you need to deploy—such as an institutional ERC-20 reserve token, a Delaware Statutory Trust wrapper (12 Del. C. § 3801), an autonomous UCC Article 12 CER escrow with EIP-1153 transient storage, or a dual-class corporate governance contract. I will generate, compile, and deploy it to the blockchain right here inside our chat.'
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedNetwork, setSelectedNetwork] = useState<'baseMainnet' | 'baseSepolia' | 'ethereum' | 'sepolia' | 'simulated'>('baseMainnet');
  const [deployerMode, setDeployerMode] = useState<'ai-relayer' | 'simulated' | 'client-signed'>('ai-relayer');
  const [paramValues, setParamValues] = useState<Record<string, Record<string, any>>>({});
  const [expandedCodeMsgId, setExpandedCodeMsgId] = useState<string | null>(null);
  const [interactInputs, setInteractInputs] = useState<Record<string, { method: string; arg1: string; arg2: string }>>({});
  const [isInteracting, setIsInteracting] = useState<string | null>(null);
  const [copiedAddress, setCopiedAddress] = useState<string | null>(null);
  const [historyTab, setHistoryTab] = useState<'chat' | 'deployed_contracts'>('chat');
  const [allDeployedContracts, setAllDeployedContracts] = useState<any[]>([]);

  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      fetchDeployedContractsList();
      if (initialPrompt && messages.length <= 1) {
        handleSend(initialPrompt);
      }
    }
  }, [isOpen]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  const fetchDeployedContractsList = async () => {
    try {
      const res = await fetch('/api/ai/chat/smart-contract-list');
      if (res.ok) {
        const data = await res.json();
        setAllDeployedContracts(data.contracts || []);
      }
    } catch (err) {
      console.warn('Could not fetch deployed contracts list:', err);
    }
  };

  const handleSend = async (customPrompt?: string) => {
    const promptToSend = customPrompt || inputText;
    if (!promptToSend.trim() || isGenerating) return;

    const userMsgId = 'msg_user_' + Date.now();
    const newUserMsg: ChatMessage = {
      id: userMsgId,
      sender: 'user',
      timestamp: new Date().toISOString(),
      text: promptToSend
    };

    setMessages(prev => [...prev, newUserMsg]);
    setInputText('');
    setIsGenerating(true);

    try {
      const res = await fetch('/api/ai/chat/smart-contract-generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptToSend,
          targetNetwork: selectedNetwork,
          evmVersion: 'osaka'
        })
      });

      if (!res.ok) {
        throw new Error(`Server returned HTTP ${res.status}`);
      }

      const data = await res.json();

      // Initialize default constructor params for this message
      const defaultParams: Record<string, any> = {};
      (data.constructorParams || []).forEach((p: any) => {
        defaultParams[p.name] = p.defaultValue;
      });

      const aiMsgId = 'msg_ai_' + Date.now();
      setParamValues(prev => ({
        ...prev,
        [aiMsgId]: defaultParams
      }));

      // Initialize interact inputs
      setInteractInputs(prev => ({
        ...prev,
        [aiMsgId]: { method: 'owner', arg1: '', arg2: '' }
      }));

      const newAiMsg: ChatMessage = {
        id: aiMsgId,
        sender: 'ai',
        timestamp: new Date().toISOString(),
        text: data.explanation || `I have architected and compiled ${data.contractName} for you. Review the constructor parameters below and confirm deployment directly to the network.`,
        contractDraft: data
      };

      setMessages(prev => [...prev, newAiMsg]);
    } catch (err: any) {
      console.error('Failed to generate smart contract:', err);
      const errorMsg: ChatMessage = {
        id: 'msg_err_' + Date.now(),
        sender: 'ai',
        timestamp: new Date().toISOString(),
        text: `I encountered an operational issue while generating the contract: ${err.message || 'Unknown error'}. Please retry or select one of the suggested contract archetypes below.`
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDeployFromChat = async (msgId: string, draft: SmartContractDeploymentPayload) => {
    // Set deploying state for this message
    setMessages(prev =>
      prev.map(m => (m.id === msgId ? { ...m, isDeploying: true } : m))
    );

    try {
      const currentParams = paramValues[msgId] || {};
      const res = await fetch('/api/ai/chat/smart-contract-deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractName: draft.contractName,
          soliditySource: draft.soliditySource,
          constructorArgs: currentParams,
          network: selectedNetwork,
          deployerMode,
          evmVersion: draft.evmVersion || 'osaka'
        })
      });

      if (!res.ok) {
        throw new Error(`Deployment failed with HTTP ${res.status}`);
      }

      const deployData = await res.json();
      const receipt: DeployedContractReceipt = {
        contractAddress: deployData.contractAddress,
        transactionHash: deployData.transactionHash,
        blockNumber: deployData.blockNumber,
        gasUsed: deployData.gasUsed,
        totalCostEth: deployData.totalCostEth,
        network: deployData.network,
        explorerUrl: deployData.explorerUrl,
        txExplorerUrl: deployData.txExplorerUrl,
        aiCounselNote: deployData.aiCounselNote,
        fre90214Seal: deployData.fre90214Seal,
        deployedAt: new Date().toISOString()
      };

      // Update message with receipt and clear deploying state
      setMessages(prev =>
        prev.map(m =>
          m.id === msgId
            ? {
                ...m,
                isDeploying: false,
                deploymentReceipt: receipt
              }
            : m
        )
      );

      // Follow-up AI message confirming execution
      const followUpMsg: ChatMessage = {
        id: 'msg_ai_confirm_' + Date.now(),
        sender: 'ai',
        timestamp: new Date().toISOString(),
        text: `🎉 Formal Deployment Complete! **${draft.contractName}** is officially verified and live on **${receipt.network.name}** at contract address \`${receipt.contractAddress}\`. You can interact with its methods directly using the caller controls above, or view the on-chain confirmation on the block explorer.`
      };
      setMessages(prev => [...prev, followUpMsg]);

      // Refresh global deployed list
      fetchDeployedContractsList();
    } catch (err: any) {
      console.error('Deployment error:', err);
      setMessages(prev =>
        prev.map(m => (m.id === msgId ? { ...m, isDeploying: false } : m))
      );
      const failMsg: ChatMessage = {
        id: 'msg_deploy_fail_' + Date.now(),
        sender: 'ai',
        timestamp: new Date().toISOString(),
        text: `⚠️ Deployment execution error: ${err.message}. Ensure network connectivity or switch to Simulated Instant EVM.`
      };
      setMessages(prev => [...prev, failMsg]);
    }
  };

  const handleExecuteInteraction = async (msgId: string, contractAddress: string) => {
    const input = interactInputs[msgId] || { method: 'owner', arg1: '', arg2: '' };
    setIsInteracting(msgId);

    try {
      const args: any[] = [];
      if (input.arg1.trim()) args.push(input.arg1.trim());
      if (input.arg2.trim()) args.push(input.arg2.trim());

      const res = await fetch('/api/ai/chat/smart-contract-interact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractAddress,
          methodName: input.method,
          args,
          network: selectedNetwork
        })
      });

      if (!res.ok) throw new Error(`Interaction returned status ${res.status}`);
      const data = await res.json();

      setMessages(prev =>
        prev.map(m =>
          m.id === msgId
            ? {
                ...m,
                interactionResult: {
                  methodName: input.method,
                  result: data.result,
                  isWrite: data.isWrite,
                  txReceipt: data.txReceipt
                }
              }
            : m
        )
      );
    } catch (err: any) {
      console.error('Interaction error:', err);
      alert('Method call failed: ' + err.message);
    } finally {
      setIsInteracting(null);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedAddress(text);
    setTimeout(() => setCopiedAddress(null), 2000);
  };

  const PRESET_PROMPTS = [
    {
      title: 'Delaware Statutory Trust (12 Del. C. § 3801)',
      prompt: 'Deploy a Delaware Statutory Trust Smart Contract with series liability firewalls, UCC Art 12 CER integration, and fiduciary trustee controls on Base L2.'
    },
    {
      title: 'Institutional ERC-20 Commercial Token',
      prompt: 'Deploy an ERC20 token named "Apollo Commercial Reserve" with symbol "ACR" and 10,000,000 supply for trust asset backing.'
    },
    {
      title: 'Autonomous Escrow with EIP-1153 Transient Guard',
      prompt: 'Deploy an Autonomous Escrow contract with EIP-1153 transient storage reentrancy protection, buyer/seller settlement, and 14-day timelock.'
    },
    {
      title: 'UCC Article 12 CER Control Token',
      prompt: 'Deploy a Controllable Electronic Record (CER) smart contract with exclusive cryptographic control transfer and FRE 902(14) dossier hashes.'
    }
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-5xl h-[92vh] bg-[#0c0e17] border border-cyan-500/30 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100 font-sans">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#121524] border-b border-cyan-500/20 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-cyan-500/20 font-bold text-lg border border-cyan-300/30">
              ⚡
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-1.5">
                  AI Smart Contract In-Chat Deployer
                </h2>
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 rounded-full">
                  Solidity 0.8.28 viaIR
                </span>
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-full flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  Live Relayer Ready
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Elena "Law Girl" Rostova • Conversational Smart Contract Architecture, Compilation & Instant On-Chain Deployment
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* View switcher */}
            <div className="flex items-center bg-[#090b12] p-1 rounded-lg border border-slate-800 text-xs">
              <button
                onClick={() => setHistoryTab('chat')}
                className={`px-3 py-1 rounded-md transition font-medium ${
                  historyTab === 'chat' ? 'bg-cyan-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Chat & Deploy
              </button>
              <button
                onClick={() => setHistoryTab('deployed_contracts')}
                className={`px-3 py-1 rounded-md transition font-medium flex items-center gap-1 ${
                  historyTab === 'deployed_contracts' ? 'bg-cyan-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>Deployed</span>
                <span className="px-1.5 py-0.2 rounded-full bg-slate-800 text-[10px] font-mono">
                  {allDeployedContracts.length}
                </span>
              </button>
            </div>

            {/* Network selector */}
            <select
              value={selectedNetwork}
              onChange={(e) => setSelectedNetwork(e.target.value as any)}
              className="bg-[#090b12] border border-slate-700 text-xs rounded-lg px-2.5 py-1.5 text-cyan-300 font-mono outline-none focus:border-cyan-500"
            >
              <option value="baseMainnet">Base L2 Mainnet (Chain 8453)</option>
              <option value="baseSepolia">Base Sepolia Testnet (Chain 84532)</option>
              <option value="ethereum">Ethereum Mainnet (Chain 1)</option>
              <option value="sepolia">Sepolia Testnet (11155111)</option>
              <option value="simulated">Simulated Instant EVM (Zero-Gas)</option>
            </select>

            {/* Close button */}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition"
              title="Close Deployer Chat"
            >
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </div>
        </div>

        {/* Body Content */}
        {historyTab === 'chat' ? (
          <div className="flex-1 flex flex-col overflow-hidden bg-gradient-to-b from-[#0c0e17] to-[#090b12]">
            
            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} max-w-full`}
                >
                  {/* Sender Tag */}
                  <div className="flex items-center gap-2 mb-1 px-1">
                    {msg.sender === 'ai' ? (
                      <>
                        <span className="text-xs font-bold text-cyan-400 flex items-center gap-1">
                          ⚖️ Elena Rostova, Esq.
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {new Date(msg.timestamp).toLocaleTimeString()}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {new Date(msg.timestamp).toLocaleTimeString()}
                        </span>
                        <span className="text-xs font-bold text-amber-300">Client Counsel</span>
                      </>
                    )}
                  </div>

                  {/* Message Bubble */}
                  <div
                    className={`p-4 rounded-2xl max-w-3xl leading-relaxed text-sm shadow-md ${
                      msg.sender === 'user'
                        ? 'bg-blue-600/90 text-white rounded-tr-none border border-blue-400/40'
                        : 'bg-[#131627] text-slate-200 rounded-tl-none border border-[#232840]'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>

                    {/* SMART CONTRACT IN-CHAT DEPLOYMENT WIDGET */}
                    {msg.contractDraft && (
                      <div className="mt-4 pt-4 border-t border-cyan-500/30 space-y-4">
                        {/* Widget Header */}
                        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#090b14] p-3 rounded-xl border border-cyan-500/30">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-300 font-mono font-bold text-xs">
                              &lt;/&gt;
                            </div>
                            <div>
                              <h4 className="text-sm font-bold text-white font-mono flex items-center gap-2">
                                {msg.contractDraft.contractName}.sol
                                <span className="text-[10px] font-normal px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                                  {msg.contractDraft.compiler}
                                </span>
                              </h4>
                              <span className="text-[10px] text-slate-400 font-mono">
                                EVM Target: {msg.contractDraft.evmVersion} • Est. Gas: ~{msg.contractDraft.estimatedGas.toLocaleString()}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setExpandedCodeMsgId(expandedCodeMsgId === msg.id ? null : msg.id)}
                              className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-400 text-xs rounded-lg transition font-mono flex items-center gap-1"
                            >
                              <span className="material-symbols-outlined text-sm">
                                {expandedCodeMsgId === msg.id ? 'expand_less' : 'code'}
                              </span>
                              {expandedCodeMsgId === msg.id ? 'Hide Source' : 'View Code'}
                            </button>
                            <button
                              onClick={() => handleCopy(msg.contractDraft?.soliditySource || '')}
                              className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs rounded-lg transition font-mono"
                              title="Copy Solidity Source"
                            >
                              Copy
                            </button>
                          </div>
                        </div>

                        {/* Collapsible Solidity Code View */}
                        {expandedCodeMsgId === msg.id && (
                          <div className="bg-[#07090f] p-3.5 rounded-xl border border-slate-800 font-mono text-xs overflow-x-auto max-h-72">
                            <pre className="text-cyan-200/90 leading-relaxed font-mono whitespace-pre">
                              {msg.contractDraft.soliditySource}
                            </pre>
                          </div>
                        )}

                        {/* Dynamic Constructor Parameters Form */}
                        {msg.contractDraft.constructorParams && msg.contractDraft.constructorParams.length > 0 && !msg.deploymentReceipt && (
                          <div className="bg-[#0b0e1b] p-3.5 rounded-xl border border-slate-800 space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                                <span className="material-symbols-outlined text-sm">tune</span>
                                Constructor Parameters (Pre-Configured by AI)
                              </span>
                              <span className="text-[10px] text-slate-500 font-mono">Customize values prior to on-chain signing</span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {msg.contractDraft.constructorParams.map((param) => (
                                <div key={param.name} className="space-y-1">
                                  <label className="text-[11px] font-mono text-slate-400 flex items-center justify-between">
                                    <span>{param.name}</span>
                                    <span className="text-[10px] text-cyan-400/80">({param.type})</span>
                                  </label>
                                  <input
                                    type="text"
                                    value={paramValues[msg.id]?.[param.name] ?? param.defaultValue}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setParamValues(prev => ({
                                        ...prev,
                                        [msg.id]: {
                                          ...(prev[msg.id] || {}),
                                          [param.name]: val
                                        }
                                      }));
                                    }}
                                    placeholder={param.description}
                                    className="w-full bg-[#07080e] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono focus:border-cyan-500 outline-none"
                                  />
                                  <span className="text-[9px] text-slate-500 block truncate">{param.description}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Deployment Controls (If Not Yet Deployed) */}
                        {!msg.deploymentReceipt ? (
                          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#0f1322] p-3.5 rounded-xl border border-cyan-500/20">
                            <div className="flex items-center gap-2 text-xs">
                              <span className="text-slate-400">Deployer Signer:</span>
                              <select
                                value={deployerMode}
                                onChange={(e) => setDeployerMode(e.target.value as any)}
                                className="bg-[#090b12] border border-slate-700 text-xs rounded-md px-2 py-1 text-slate-200 font-mono"
                              >
                                <option value="ai-relayer">AI Institutional Relayer (Instant Gasless Relay)</option>
                                <option value="client-signed">Connected Web3 Wallet (MetaMask / Coinbase)</option>
                                <option value="simulated">Deterministic Simulated Key</option>
                              </select>
                            </div>

                            <button
                              onClick={() => handleDeployFromChat(msg.id, msg.contractDraft!)}
                              disabled={msg.isDeploying}
                              className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-cyan-500/25 transition-all disabled:opacity-50 cursor-pointer"
                            >
                              {msg.isDeploying ? (
                                <>
                                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                  <span>Signing & Broadcasting to Mempool...</span>
                                </>
                              ) : (
                                <>
                                  <span className="material-symbols-outlined text-sm">rocket_launch</span>
                                  <span>🚀 Deploy Contract to {selectedNetwork === 'baseMainnet' ? 'Base L2' : selectedNetwork}</span>
                                </>
                              )}
                            </button>
                          </div>
                        ) : (
                          /* LIVE DEPLOYED ON-CHAIN RECEIPT & INTERACTOR */
                          <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-950/40 via-[#0d1522] to-[#090e18] border border-emerald-500/40 shadow-xl space-y-4">
                            {/* Receipt Header */}
                            <div className="flex items-center justify-between border-b border-emerald-500/30 pb-3">
                              <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-emerald-400 text-xl">check_circle</span>
                                <div>
                                  <h4 className="text-sm font-bold text-white">Live On-Chain Deployment Confirmed</h4>
                                  <span className="text-[10px] text-emerald-400 font-mono">
                                    {msg.deploymentReceipt.network.name} • Block #{msg.deploymentReceipt.blockNumber}
                                  </span>
                                </div>
                              </div>
                              <span className="px-2.5 py-1 rounded bg-emerald-950 text-emerald-300 border border-emerald-600/40 text-[10px] font-mono">
                                FRE 902(14) Sealed
                              </span>
                            </div>

                            {/* Contract Address & Tx Hash */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                              <div className="p-2.5 bg-[#060a12] rounded-lg border border-slate-800 space-y-1">
                                <span className="text-[10px] text-slate-400 block uppercase">Contract Address</span>
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-cyan-300 font-bold truncate">
                                    {msg.deploymentReceipt.contractAddress}
                                  </span>
                                  <button
                                    onClick={() => handleCopy(msg.deploymentReceipt?.contractAddress || '')}
                                    className="text-slate-400 hover:text-white"
                                    title="Copy Address"
                                  >
                                    <span className="material-symbols-outlined text-sm">
                                      {copiedAddress === msg.deploymentReceipt.contractAddress ? 'done' : 'content_copy'}
                                    </span>
                                  </button>
                                </div>
                                <a
                                  href={msg.deploymentReceipt.explorerUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[10px] text-cyan-400 hover:underline inline-flex items-center gap-1"
                                >
                                  View on Explorer
                                  <span className="material-symbols-outlined text-[10px]">open_in_new</span>
                                </a>
                              </div>

                              <div className="p-2.5 bg-[#060a12] rounded-lg border border-slate-800 space-y-1">
                                <span className="text-[10px] text-slate-400 block uppercase">Transaction Hash</span>
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-amber-300 font-bold truncate">
                                    {msg.deploymentReceipt.transactionHash}
                                  </span>
                                  <button
                                    onClick={() => handleCopy(msg.deploymentReceipt?.transactionHash || '')}
                                    className="text-slate-400 hover:text-white"
                                    title="Copy Tx Hash"
                                  >
                                    <span className="material-symbols-outlined text-sm">
                                      {copiedAddress === msg.deploymentReceipt.transactionHash ? 'done' : 'content_copy'}
                                    </span>
                                  </button>
                                </div>
                                <a
                                  href={msg.deploymentReceipt.txExplorerUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[10px] text-amber-400 hover:underline inline-flex items-center gap-1"
                                >
                                  View Transaction Receipt
                                  <span className="material-symbols-outlined text-[10px]">open_in_new</span>
                                </a>
                              </div>
                            </div>

                            {/* Gas & Fee Stats */}
                            <div className="grid grid-cols-3 gap-2 p-2 bg-[#060a12] rounded-lg border border-slate-800 text-center font-mono text-[11px]">
                              <div>
                                <span className="text-[10px] text-slate-400 block">Gas Consumed</span>
                                <strong className="text-slate-200">{msg.deploymentReceipt.gasUsed.toLocaleString()}</strong>
                              </div>
                              <div>
                                <span className="text-[10px] text-slate-400 block">Effective Gas</span>
                                <strong className="text-cyan-400">{msg.deploymentReceipt.network.gasGwei} Gwei</strong>
                              </div>
                              <div>
                                <span className="text-[10px] text-slate-400 block">Total Settlement Fee</span>
                                <strong className="text-emerald-400">{msg.deploymentReceipt.totalCostEth}</strong>
                              </div>
                            </div>

                            {/* IN-CHAT LIVE METHOD CALLER */}
                            <div className="p-3 bg-[#080d1a] rounded-lg border border-cyan-500/30 space-y-2">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-bold text-cyan-300 flex items-center gap-1">
                                  <span className="material-symbols-outlined text-sm">terminal</span>
                                  Live In-Chat Method Caller
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono">Direct EVM JSON-RPC Dispatch</span>
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                <select
                                  value={interactInputs[msg.id]?.method || 'owner'}
                                  onChange={(e) => {
                                    const m = e.target.value;
                                    setInteractInputs(prev => ({
                                      ...prev,
                                      [msg.id]: { ...(prev[msg.id] || { arg1: '', arg2: '' }), method: m }
                                    }));
                                  }}
                                  className="bg-[#05070d] border border-slate-700 text-xs rounded-md px-2.5 py-1.5 text-cyan-200 font-mono"
                                >
                                  <option value="owner">call owner()</option>
                                  <option value="exclusiveController">call exclusiveController()</option>
                                  <option value="name">call name()</option>
                                  <option value="symbol">call symbol()</option>
                                  <option value="totalSupply">call totalSupply()</option>
                                  <option value="balanceOf">call balanceOf(deployer)</option>
                                  <option value="transferExclusiveControl">write transferExclusiveControl(newController)</option>
                                  <option value="transfer">write transfer(recipient, amount)</option>
                                </select>

                                {(interactInputs[msg.id]?.method === 'transferExclusiveControl' || interactInputs[msg.id]?.method === 'transfer') && (
                                  <input
                                    type="text"
                                    placeholder="Arg 1: Address (0x...)"
                                    value={interactInputs[msg.id]?.arg1 || ''}
                                    onChange={(e) => {
                                      const v = e.target.value;
                                      setInteractInputs(prev => ({
                                        ...prev,
                                        [msg.id]: { ...(prev[msg.id] || { method: 'owner', arg2: '' }), arg1: v }
                                      }));
                                    }}
                                    className="flex-1 bg-[#05070d] border border-slate-700 text-xs rounded-md px-2 py-1 text-white font-mono"
                                  />
                                )}

                                {interactInputs[msg.id]?.method === 'transfer' && (
                                  <input
                                    type="text"
                                    placeholder="Arg 2: Amount"
                                    value={interactInputs[msg.id]?.arg2 || ''}
                                    onChange={(e) => {
                                      const v = e.target.value;
                                      setInteractInputs(prev => ({
                                        ...prev,
                                        [msg.id]: { ...(prev[msg.id] || { method: 'transfer', arg1: '' }), arg2: v }
                                      }));
                                    }}
                                    className="w-24 bg-[#05070d] border border-slate-700 text-xs rounded-md px-2 py-1 text-white font-mono"
                                  />
                                )}

                                <button
                                  onClick={() => handleExecuteInteraction(msg.id, msg.deploymentReceipt!.contractAddress)}
                                  disabled={isInteracting === msg.id}
                                  className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-md text-xs font-bold transition flex items-center gap-1"
                                >
                                  {isInteracting === msg.id ? (
                                    <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                  ) : (
                                    <span className="material-symbols-outlined text-xs">play_arrow</span>
                                  )}
                                  <span>Execute</span>
                                </button>
                              </div>

                              {/* Interaction Output Result */}
                              {msg.interactionResult && (
                                <div className="p-2 bg-[#04060b] rounded border border-cyan-500/20 text-xs font-mono">
                                  <span className="text-[10px] text-cyan-400 block">
                                    Result for {msg.interactionResult.methodName}():
                                  </span>
                                  <span className="text-emerald-300 font-bold break-all">
                                    {typeof msg.interactionResult.result === 'object'
                                      ? JSON.stringify(msg.interactionResult.result)
                                      : String(msg.interactionResult.result)}
                                  </span>
                                  {msg.interactionResult.txReceipt && (
                                    <span className="text-[10px] text-slate-400 block mt-1">
                                      Tx Hash: {msg.interactionResult.txReceipt.transactionHash} (Gas: {msg.interactionResult.txReceipt.gasUsed})
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isGenerating && (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-[#131627] border border-[#232840] text-xs text-cyan-300 animate-pulse max-w-md">
                  <div className="w-5 h-5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
                  <span>Elena is architecting, compiling, and preparing your smart contract...</span>
                </div>
              )}

              <div ref={chatBottomRef} />
            </div>

            {/* Quick Consultation Presets Bar */}
            <div className="px-4 py-2.5 bg-[#0f121f] border-t border-slate-800 overflow-x-auto flex items-center gap-2 shrink-0">
              <span className="text-[10px] font-mono uppercase text-slate-500 shrink-0">One-Click Presets:</span>
              {PRESET_PROMPTS.map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(preset.prompt)}
                  disabled={isGenerating}
                  className="px-2.5 py-1 rounded-lg bg-[#161a2c] hover:bg-cyan-950/60 border border-[#262c45] hover:border-cyan-500/50 text-[11px] text-slate-300 hover:text-cyan-200 transition shrink-0 whitespace-nowrap"
                >
                  {preset.title}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <div className="p-3.5 bg-[#121524] border-t border-slate-800 shrink-0">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex items-center gap-2"
              >
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Describe any smart contract to deploy (e.g. 'Deploy an ERC20 token for my trust with 10M supply on Base L2')..."
                    className="w-full bg-[#080a12] border border-slate-700 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
                    disabled={isGenerating}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isGenerating || !inputText.trim()}
                  className="px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm shadow-lg shadow-cyan-500/20 transition disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">send</span>
                  <span>Ask & Deploy</span>
                </button>
              </form>
            </div>
          </div>
        ) : (
          /* DEPLOYED CONTRACTS AUDIT REGISTRY TAB */
          <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#0a0c16]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">All Deployed In-Chat Contracts</h3>
                <p className="text-xs text-slate-400">Complete immutable on-chain record of contracts created through AI Chat sessions.</p>
              </div>
              <button
                onClick={fetchDeployedContractsList}
                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-400 rounded-lg text-xs font-mono flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-sm">refresh</span>
                Refresh Registry
              </button>
            </div>

            {allDeployedContracts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center text-slate-500">
                <span className="material-symbols-outlined text-5xl mb-2 text-slate-600">developer_board_off</span>
                <p className="text-sm">No contracts deployed in this session yet.</p>
                <button
                  onClick={() => setHistoryTab('chat')}
                  className="mt-3 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded-lg"
                >
                  Return to Chat to Deploy
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {allDeployedContracts.map((c) => (
                  <div key={c.id || c.contractAddress} className="bg-[#121524] border border-slate-800 rounded-xl p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">{c.contractName}</span>
                        <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800 text-[10px] font-mono">
                          {c.network}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {new Date(c.deployedAt).toLocaleString()}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-mono">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Address:</span>
                        <div className="flex items-center gap-1 text-cyan-300">
                          <span className="truncate">{c.contractAddress}</span>
                          <button onClick={() => handleCopy(c.contractAddress)} className="text-slate-400 hover:text-white">
                            <span className="material-symbols-outlined text-xs">content_copy</span>
                          </button>
                        </div>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Tx Hash:</span>
                        <div className="flex items-center gap-1 text-amber-300">
                          <span className="truncate">{c.transactionHash}</span>
                          <button onClick={() => handleCopy(c.transactionHash)} className="text-slate-400 hover:text-white">
                            <span className="material-symbols-outlined text-xs">content_copy</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono pt-1">
                      <span>Gas: {c.gasUsed?.toLocaleString()} • Fee: {c.totalCostEth}</span>
                      <span className="text-emerald-400">{c.fre90214Seal ? 'FRE 902(14) Certified' : 'Verified'}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
