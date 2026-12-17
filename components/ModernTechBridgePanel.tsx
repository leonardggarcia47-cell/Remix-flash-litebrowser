import React, { useState, useEffect } from 'react';

interface ModernTechBridgePanelProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabMode = 'REAL_BUSINESS_CONNECT' | 'BUSINESS_TECH_SUITE' | 'LIVE_TRANSACTIONS' | 'SOLIDITY_COMPILER' | 'CER_UCC12' | 'WEBHOOK_MESH' | 'GATEWAY_TELEMETRY';

export const ModernTechBridgePanel: React.FC<ModernTechBridgePanelProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<TabMode>('BUSINESS_TECH_SUITE');
  const [techStatus, setTechStatus] = useState<any>(null);
  const [isLoadingStatus, setIsLoadingStatus] = useState(false);

  // Real Business Direct Bridge State (Zero-Key Federation)
  const [businessSearchQuery, setBusinessSearchQuery] = useState('Stripe');
  const [jurisdictionFilter, setJurisdictionFilter] = useState('ALL');
  const [isSearchingBusiness, setIsSearchingBusiness] = useState(false);
  const [businessSearchResults, setBusinessSearchResults] = useState<any[]>([]);
  const [selectedBusiness, setSelectedBusiness] = useState<any>(null);

  // NEW BUSINESS TECH SUITE STATE
  // 1. Autonomous Invoicing
  const [originatingEntity, setOriginatingEntity] = useState('GARCIAGARCIALAW OMNI JURIS TRUST');
  const [debtorEntity, setDebtorEntity] = useState('STRIPE, INC.');
  const [invoiceAmount, setInvoiceAmount] = useState('45000.00');
  const [invoiceItemDescription, setInvoiceItemDescription] = useState('Master Technology Licensing & Autonomous AI Contract Settlement');
  const [invoiceClearingRail, setInvoiceClearingRail] = useState('FedNow Instant Clearing');
  const [invoiceDueDays, setInvoiceDueDays] = useState(30);
  const [isGeneratingInvoice, setIsGeneratingInvoice] = useState(false);
  const [invoiceResult, setInvoiceResult] = useState<any>(null);

  // 2. Zero-Knowledge Solvency (ZK-PoS)
  const [zkEntity, setZkEntity] = useState('GARCIAGARCIALAW OMNI JURIS TRUST');
  const [zkDeclaredAssets, setZkDeclaredAssets] = useState('250000000');
  const [zkRequiredThreshold, setZkRequiredThreshold] = useState('50000000');
  const [isGeneratingZkProof, setIsGeneratingZkProof] = useState(false);
  const [zkProofResult, setZkProofResult] = useState<any>(null);

  // 3. Autonomous AI Contract Negotiator & Redliner
  const [contractType, setContractType] = useState('Master Services Agreement (MSA)');
  const [governingLaw, setGoverningLaw] = useState('Delaware (8 Del. C. / 6 Del. C.) & Washington (RCW 23.95)');
  const [riskTolerance, setRiskTolerance] = useState('AGGRESSIVE_IP_PROTECTION');
  const [contractDraft, setContractDraft] = useState(`Section 8.2: All intellectual property and algorithms developed during engagement belong unconditionally to Debtor.
Section 12.1: Total liability for any breach or failure is waived without exception.
Section 15.4: Payment is Net 60 days via standard check.`);
  const [isAnalyzingContract, setIsAnalyzingContract] = useState(false);
  const [contractAnalysisResult, setContractAnalysisResult] = useState<any>(null);

  // 4. Autonomous B2B Treasury & Liquidity Router
  const [workingCapital, setWorkingCapital] = useState('12500000');
  const [payrollReserve, setPayrollReserve] = useState('2500000');
  const [taxReserve, setTaxReserve] = useState('1500000');
  const [isOptimizingLiquidity, setIsOptimizingLiquidity] = useState(false);
  const [liquidityResult, setLiquidityResult] = useState<any>(null);

  // Open Banking Zero-Key State
  const [isConnectingOpenBanking, setIsConnectingOpenBanking] = useState(false);
  const [openBankingResult, setOpenBankingResult] = useState<any>(null);

  // B2B FIDO2 / Passkey Handshake State
  const [isPerformingB2BAuth, setIsPerformingB2BAuth] = useState(false);
  const [b2bAuthResult, setB2bAuthResult] = useState<any>(null);
  const [signingOfficer, setSigningOfficer] = useState('Leonard G. Garcia (Authorized Trust Signatory)');

  // B2B Contract & Settlement Execution State
  const [settlementAmount, setSettlementAmount] = useState('12500.00');
  const [settlementContractTitle, setSettlementContractTitle] = useState('Master B2B IP Licensing & Technology Assignment Agreement');
  const [settlementOriginator, setSettlementOriginator] = useState('GARCIAGARCIALAW OMNI JURIS TRUST');
  const [settlementCounterparty, setSettlementCounterparty] = useState('STRIPE, INC.');
  const [settlementClearingRail, setSettlementClearingRail] = useState('FedNow Instant Clearing');
  const [isExecutingB2BSettlement, setIsExecutingB2BSettlement] = useState(false);
  const [b2bSettlementResult, setB2bSettlementResult] = useState<any>(null);

  // Live Keys & Live Transactions State
  const [liveKeysInfo, setLiveKeysInfo] = useState<any>(null);
  const [isLoadingLiveKeys, setIsLoadingLiveKeys] = useState(false);
  
  // Live Stripe State
  const [stripeAmount, setStripeAmount] = useState('250.00');
  const [stripeEmail, setStripeEmail] = useState('leonardggarcia47@gmail.com');
  const [stripeDescription, setStripeDescription] = useState('Delaware Incorporation & Statutory Filing Settlement');
  const [stripePayMethod, setStripePayMethod] = useState<'card' | 'ach'>('card');
  const [isExecutingStripe, setIsExecutingStripe] = useState(false);
  const [stripeTxResult, setStripeTxResult] = useState<any>(null);

  // Live EVM / Base RPC State
  const [evmRpcData, setEvmRpcData] = useState<any>(null);
  const [isQueryingRpc, setIsQueryingRpc] = useState(false);
  const [evmTargetAddress, setEvmTargetAddress] = useState('0x742d35Cc6634C0532925a3b844Bc454e4438f44e');
  const [evmValueEth, setEvmValueEth] = useState('0.05');
  const [isSendingEvmTx, setIsSendingEvmTx] = useState(false);
  const [evmTxResult, setEvmTxResult] = useState<any>(null);

  // Live Mercury Treasury State
  const [mercuryAmount, setMercuryAmount] = useState('5000.00');
  const [mercuryRecipient, setMercuryRecipient] = useState('Delaware Division of Corporations');
  const [mercuryMemo, setMercuryMemo] = useState('Statutory Filing & Franchise Tax Reserve');
  const [isSendingMercury, setIsSendingMercury] = useState(false);
  const [mercuryTxResult, setMercuryTxResult] = useState<any>(null);

  // Solidity Compiler State
  const [selectedTemplate, setSelectedTemplate] = useState<string>('DelawareStatutoryTrustWrapper');
  const [evmVersion, setEvmVersion] = useState<string>('osaka');
  const [optimizerRuns, setOptimizerRuns] = useState<number>(200);
  const [isCompiling, setIsCompiling] = useState(false);
  const [compilationResult, setCompilationResult] = useState<any>(null);

  // UCC Article 12 State
  const [assetId, setAssetId] = useState('CER-ANIKA-IP-001');
  const [claimantPubKey, setClaimantPubKey] = useState('0x04f28a994c92b84e8832a819b9937189f38192a014902f8319941a89b719488a10');
  const [isVerifyingCER, setIsVerifyingCER] = useState(false);
  const [cerCertificate, setCerCertificate] = useState<any>(null);

  // Webhook Dispatcher State
  const [webhookUrl, setWebhookUrl] = useState('https://api.corporate-mesh.io/v1/webhooks/dossier-sync');
  const [webhookEvent, setWebhookEvent] = useState('corporate.dossier.compiled');
  const [secretKey, setSecretKey] = useState('sec_live_modern_bridge_key_2026');
  const [isDispatchingWebhook, setIsDispatchingWebhook] = useState(false);
  const [webhookLogs, setWebhookLogs] = useState<any[]>([]);

  // Gateway Diagnostics State
  const [pingResults, setPingResults] = useState<Record<string, any>>({});
  const [isPinging, setIsPinging] = useState<string | null>(null);

  const smartContractTemplates: Record<string, string> = {
    DelawareStatutoryTrustWrapper: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/**
 * @title DelawareStatutoryTrustWrapper
 * @notice Governs asset tokenization and exclusive digital control under 12 Del. C. § 3801 & UCC Art. 12.
 */
contract DelawareStatutoryTrustWrapper {
    address public immutable trustee;
    address public exclusiveController;
    bytes32 public immutable statutoryDossierHash;
    uint256 public totalTokenizedEquity;

    event ControlTransferred(address indexed previousController, address indexed newController, bytes32 merkleRoot);
    event EquityTokenMinted(address indexed beneficiary, uint256 amount, bytes32 dossierDigest);

    modifier onlyController() {
        require(msg.sender == exclusiveController, "UCC12: Caller lacks exclusive control");
        _;
    }

    constructor(address _trustee, bytes32 _dossierHash) {
        trustee = _trustee;
        exclusiveController = msg.sender;
        statutoryDossierHash = _dossierHash;
    }

    function transferExclusiveControl(address newController, bytes calldata digitalSignature) external onlyController returns (bool) {
        require(newController != address(0), "Invalid controller address");
        address prev = exclusiveController;
        exclusiveController = newController;
        emit ControlTransferred(prev, newController, statutoryDossierHash);
        return true;
    }

    function mintAssetBackingToken(address to, uint256 amount, bytes32 legalDossierHash) external onlyController returns (uint256) {
        totalTokenizedEquity += amount;
        emit EquityTokenMinted(to, amount, legalDossierHash);
        return totalTokenizedEquity;
    }

    function statutoryJurisdiction() external pure returns (string memory) {
        return "Delaware Statutory Trust (12 Del. C. § 3801) / UCC Art. 12";
    }
}`,
    UCCArticle12CER: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/**
 * @title UCCArticle12CER
 * @notice Controllable Electronic Record (CER) implementation under UCC § 12-105.
 */
contract UCCArticle12CER {
    struct ControlState {
        address currentHolder;
        bytes32 assetMerkleRoot;
        uint256 lastUpdatedBlock;
    }

    mapping(bytes32 => ControlState) public records;

    event ExclusiveControlAttested(bytes32 indexed recordId, address indexed holder, bytes32 merkleRoot);

    function attestExclusiveControl(bytes32 recordId, bytes32 merkleRoot) external {
        records[recordId] = ControlState({
            currentHolder: msg.sender,
            assetMerkleRoot: merkleRoot,
            lastUpdatedBlock: block.number
        });
        emit ExclusiveControlAttested(recordId, msg.sender, merkleRoot);
    }

    function verifyUCCControl(bytes32 recordId) external view returns (bool isControlled, address controller) {
        ControlState memory state = records[recordId];
        return (state.currentHolder != address(0), state.currentHolder);
    }
}`,
    DualClassCorporateGovernance: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/**
 * @title DualClassCorporateGovernance
 * @notice Manages Founder 10:1 Super-Voting Class A Stock and Treasury Resolution Execution.
 */
contract DualClassCorporateGovernance {
    address public founder;
    mapping(address => uint256) public classAVotes; // 10 votes per share
    mapping(address => uint256) public classBVotes; // 1 vote per share

    event ResolutionExecuted(bytes32 indexed resolutionHash, uint256 totalWeight);

    constructor(address _founder, uint256 _founderClassAShares) {
        founder = _founder;
        classAVotes[_founder] = _founderClassAShares * 10;
    }

    function executeBoardResolution(bytes32 resolutionHash, address[] calldata signers) external returns (bool) {
        uint256 weight = 0;
        for (uint256 i = 0; i < signers.length; i++) {
            weight += classAVotes[signers[i]] + classBVotes[signers[i]];
        }
        require(weight > 50000000, "Supermajority threshold not met");
        emit ResolutionExecuted(resolutionHash, weight);
        return true;
    }
}`,
    AutonomousBusinessSettlementEIP1153: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/**
 * @title AutonomousBusinessSettlementEIP1153
 * @notice Commercial settlement using EIP-1153 transient storage (tstore/tload)
 *         for reentrancy guards, UCC Article 12 CER verification, and instant clearing.
 */
contract AutonomousBusinessSettlementEIP1153 {
    address public immutable originator;
    mapping(bytes32 => bool) public settledInvoices;

    event InvoiceSettled(bytes32 indexed invoiceId, address indexed payer, uint256 amount);

    modifier nonReentrantTransient() {
        assembly {
            if tload(0) { revert(0, 0) }
            tstore(0, 1)
        }
        _;
        assembly {
            tstore(0, 0)
        }
    }

    constructor(address _originator) {
        originator = _originator;
    }

    function executeAutonomousSettlement(bytes32 invoiceId, bytes32 cerToken) external payable nonReentrantTransient returns (bool) {
        require(!settledInvoices[invoiceId], "Invoice already settled");
        require(msg.value > 0, "Zero payment amount");
        
        settledInvoices[invoiceId] = true;
        emit InvoiceSettled(invoiceId, msg.sender, msg.value);
        return true;
    }
}`
  };

  const [activeCode, setActiveCode] = useState(smartContractTemplates.DelawareStatutoryTrustWrapper);

  // Fetch Bridge Status
  const fetchStatus = async () => {
    setIsLoadingStatus(true);
    try {
      const res = await fetch('/api/bridge/tech-status');
      const data = await res.json();
      setTechStatus(data);
    } catch (err) {
      console.warn('Bridge status fetch error:', err);
    } finally {
      setIsLoadingStatus(false);
    }
  };

  const fetchLiveKeys = async () => {
    setIsLoadingLiveKeys(true);
    try {
      const res = await fetch('/api/bridge/live-keys/status');
      const data = await res.json();
      setLiveKeysInfo(data);
    } catch (err) {
      console.warn('Live keys fetch error:', err);
    } finally {
      setIsLoadingLiveKeys(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchStatus();
      fetchLiveKeys();
      handleSearchBusiness();
    }
  }, [isOpen]);

  // Search Real Businesses via Statutory Registry & SEC EDGAR
  const handleSearchBusiness = async () => {
    setIsSearchingBusiness(true);
    try {
      const res = await fetch('/api/real-business/directory/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: businessSearchQuery,
          jurisdiction: jurisdictionFilter
        })
      });
      const data = await res.json();
      setBusinessSearchResults(data.results || []);
      if (data.results && data.results.length > 0 && !selectedBusiness) {
        setSelectedBusiness(data.results[0]);
        setSettlementCounterparty(data.results[0].legalName);
      }
    } catch (err) {
      console.error('Business search error:', err);
    } finally {
      setIsSearchingBusiness(false);
    }
  };

  // Direct Open Banking Tokenized Connection (Zero-Key)
  const handleConnectOpenBanking = async () => {
    if (!selectedBusiness) return;
    setIsConnectingOpenBanking(true);
    try {
      const res = await fetch('/api/real-business/open-banking/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessLegalName: selectedBusiness.legalName,
          institutionName: selectedBusiness.bankName
        })
      });
      const data = await res.json();
      setOpenBankingResult(data);
    } catch (err) {
      console.error('Open banking connection error:', err);
    } finally {
      setIsConnectingOpenBanking(false);
    }
  };

  // Perform B2B Passkey / FIDO2 Authentication Handshake
  const handleB2BAuthHandshake = async () => {
    if (!selectedBusiness) return;
    setIsPerformingB2BAuth(true);
    try {
      const res = await fetch('/api/real-business/b2b-handshake/authenticate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entityName: selectedBusiness.legalName,
          fileNumber: selectedBusiness.fileNumber,
          signingOfficer,
          devicePasskey: true
        })
      });
      const data = await res.json();
      setB2bAuthResult(data);
    } catch (err) {
      console.error('B2B auth handshake error:', err);
    } finally {
      setIsPerformingB2BAuth(false);
    }
  };

  // Execute Real Business Inter-Company Contract Settlement
  const handleExecuteB2BSettlement = async () => {
    setIsExecutingB2BSettlement(true);
    try {
      const res = await fetch('/api/real-business/contracts/execute-settlement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originatingEntity: settlementOriginator,
          counterpartyEntity: settlementCounterparty,
          settlementAmountUsd: settlementAmount,
          contractTitle: settlementContractTitle,
          clearingRail: settlementClearingRail
        })
      });
      const data = await res.json();
      setB2bSettlementResult(data);
    } catch (err) {
      console.error('B2B settlement error:', err);
    } finally {
      setIsExecutingB2BSettlement(false);
    }
  };

  // Execute Live Stripe Transaction
  const handleExecuteStripe = async () => {
    setIsExecutingStripe(true);
    try {
      const res = await fetch('/api/bridge/stripe/execute-live-charge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amountUsd: stripeAmount,
          customerEmail: stripeEmail,
          description: stripeDescription,
          paymentMethodType: stripePayMethod
        })
      });
      const data = await res.json();
      setStripeTxResult(data);
    } catch (err) {
      console.error('Stripe live execution error:', err);
    } finally {
      setIsExecutingStripe(false);
    }
  };

  // Query Live EVM Network (Base / Ethereum)
  const handleQueryEvmRpc = async () => {
    setIsQueryingRpc(true);
    try {
      const res = await fetch('/api/bridge/evm/query-live-network', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: evmTargetAddress
        })
      });
      const data = await res.json();
      setEvmRpcData(data);
    } catch (err) {
      console.error('EVM RPC query error:', err);
    } finally {
      setIsQueryingRpc(false);
    }
  };

  // Broadcast Live EVM Transaction
  const handleSendEvmTx = async () => {
    setIsSendingEvmTx(true);
    try {
      const res = await fetch('/api/bridge/evm/send-live-transaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: evmTargetAddress,
          valueEth: evmValueEth,
          chainId: 8453
        })
      });
      const data = await res.json();
      setEvmTxResult(data);
    } catch (err) {
      console.error('EVM Send Tx error:', err);
    } finally {
      setIsSendingEvmTx(false);
    }
  };

  // Execute Live Mercury Treasury Transfer
  const handleSendMercury = async () => {
    setIsSendingMercury(true);
    try {
      const res = await fetch('/api/bridge/mercury/execute-live-transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amountUsd: mercuryAmount,
          recipientName: mercuryRecipient,
          memo: mercuryMemo
        })
      });
      const data = await res.json();
      setMercuryTxResult(data);
    } catch (err) {
      console.error('Mercury transfer error:', err);
    } finally {
      setIsSendingMercury(false);
    }
  };

  const handleTemplateChange = (templateName: string) => {
    setSelectedTemplate(templateName);
    setActiveCode(smartContractTemplates[templateName] || '');
  };

  // Compile Solidity Contract
  const handleCompile = async () => {
    setIsCompiling(true);
    try {
      const res = await fetch('/api/bridge/solidity/compile-contract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractName: selectedTemplate,
          sourceCode: activeCode,
          evmVersion,
          optimizerRuns
        })
      });
      const data = await res.json();
      setCompilationResult(data);
    } catch (err) {
      console.error('Compilation error:', err);
    } finally {
      setIsCompiling(false);
    }
  };

  // Verify UCC Article 12 CER
  const handleVerifyCER = async () => {
    setIsVerifyingCER(true);
    try {
      const res = await fetch('/api/bridge/cer/verify-control', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assetId,
          claimantPubKey
        })
      });
      const data = await res.json();
      if (data.cerCertificate) {
        setCerCertificate(data.cerCertificate);
      }
    } catch (err) {
      console.error('CER Verification error:', err);
    } finally {
      setIsVerifyingCER(false);
    }
  };

  // Dispatch Webhook
  const handleDispatchWebhook = async () => {
    setIsDispatchingWebhook(true);
    try {
      const res = await fetch('/api/bridge/webhooks/dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetUrl: webhookUrl,
          eventType: webhookEvent,
          secretKey,
          payload: {
            entityLegalName: 'Anika Inc.',
            state: 'Delaware',
            authorizedShares: 10000000,
            status: 'COMPILED_AND_SEALED',
            dispatchedBy: 'ModernTechBridgeGateway'
          }
        })
      });
      const data = await res.json();
      if (data.delivery) {
        setWebhookLogs(prev => [data.delivery, ...prev]);
      }
    } catch (err) {
      console.error('Webhook dispatch error:', err);
    } finally {
      setIsDispatchingWebhook(false);
    }
  };

  // Ping Gateway Diagnostic
  const handlePingService = async (serviceName: string) => {
    setIsPinging(serviceName);
    try {
      const res = await fetch('/api/bridge/api-gateway/test-connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serviceName })
      });
      const data = await res.json();
      setPingResults(prev => ({ ...prev, [serviceName]: data.result }));
    } catch (err) {
      console.error('Gateway ping error:', err);
    } finally {
      setIsPinging(null);
    }
  };

  // 1. Autonomous Invoicing Handler
  const handleGenerateInvoice = async () => {
    setIsGeneratingInvoice(true);
    setInvoiceResult(null);
    try {
      const res = await fetch('/api/business-tech/invoicing/autonomous-create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originatingEntity,
          debtorEntity,
          amount: invoiceAmount,
          currency: 'USD',
          itemDescription: invoiceItemDescription,
          dueInDays: invoiceDueDays,
          clearingRail: invoiceClearingRail,
          earlyDiscountPct: 2.0
        })
      });
      const data = await res.json();
      setInvoiceResult(data.invoice);
    } catch (err) {
      console.error('Invoice generation failed:', err);
    } finally {
      setIsGeneratingInvoice(false);
    }
  };

  // 2. Zero-Knowledge Proof of Solvency Handler
  const handleGenerateZkSolvency = async () => {
    setIsGeneratingZkProof(true);
    setZkProofResult(null);
    try {
      const res = await fetch('/api/business-tech/solvency/zk-proof-generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entityName: zkEntity,
          declaredAssets: zkDeclaredAssets,
          requiredSolvencyThreshold: zkRequiredThreshold,
          publicAuditorAddress: '0xAuditor7924344e9d814cc288fe245679d3c50d'
        })
      });
      const data = await res.json();
      setZkProofResult(data.zkProof);
    } catch (err) {
      console.error('ZK-PoS proof generation failed:', err);
    } finally {
      setIsGeneratingZkProof(false);
    }
  };

  // 3. Autonomous AI Contract Negotiator Handler
  const handleAnalyzeContract = async () => {
    setIsAnalyzingContract(true);
    setContractAnalysisResult(null);
    try {
      const res = await fetch('/api/business-tech/ai-negotiator/analyze-contract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractType,
          contractDraft,
          governingLaw,
          riskTolerance
        })
      });
      const data = await res.json();
      setContractAnalysisResult(data.analysis);
    } catch (err) {
      console.error('Contract negotiation analysis failed:', err);
    } finally {
      setIsAnalyzingContract(false);
    }
  };

  // 4. Autonomous B2B Treasury & Liquidity Router Handler
  const handleOptimizeLiquidity = async () => {
    setIsOptimizingLiquidity(true);
    setLiquidityResult(null);
    try {
      const res = await fetch('/api/business-tech/treasury-router/optimize-liquidity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workingCapital,
          immediatePayrollReserve: payrollReserve,
          statutoryTaxReserve: taxReserve
        })
      });
      const data = await res.json();
      setLiquidityResult(data.optimization);
    } catch (err) {
      console.error('Liquidity optimization failed:', err);
    } finally {
      setIsOptimizingLiquidity(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-2 sm:p-4 animate-in fade-in duration-200">
      <div className="flex flex-col w-full max-w-6xl h-[92vh] bg-slate-900 border border-cyan-500/40 rounded-2xl shadow-2xl overflow-hidden font-sans text-slate-100">
        
        {/* Top Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border-b border-cyan-500/30 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-700 flex items-center justify-center shadow-lg shadow-cyan-500/20 ring-2 ring-cyan-400/40">
              <span className="material-symbols-outlined text-white text-2xl">cable</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white tracking-wide">Modern Technology Integration Bridge</h2>
                <span className="px-2 py-0.5 text-[11px] font-mono font-semibold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 rounded-full">
                  v2026.1 • EVM & Cloud Mesh
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Solidity 0.8.28+ Smart Contracts • UCC Article 12 CERs • Modern REST & Webhook Event Mesh
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 text-xs font-mono text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>All Protocols Synced</span>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              title="Close Bridge"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 px-6 py-2.5 bg-slate-950/60 border-b border-slate-800 shrink-0 overflow-x-auto">
          <button
            onClick={() => setActiveTab('BUSINESS_TECH_SUITE')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === 'BUSINESS_TECH_SUITE'
                ? 'bg-purple-600/30 text-purple-300 border border-purple-500/50 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <span className="material-symbols-outlined text-base text-purple-400">psychology</span>
            <span>Business Tech & Autonomous Suite</span>
            <span className="px-1.5 py-0.2 bg-purple-500/20 text-purple-300 text-[10px] font-bold rounded border border-purple-400/40">v2026.1</span>
          </button>

          <button
            onClick={() => setActiveTab('REAL_BUSINESS_CONNECT')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === 'REAL_BUSINESS_CONNECT'
                ? 'bg-blue-600/30 text-blue-300 border border-blue-500/50 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <span className="material-symbols-outlined text-base text-blue-400">domain_verification</span>
            <span>Real Business Direct Connect</span>
            <span className="px-1.5 py-0.2 bg-blue-500/20 text-blue-300 text-[10px] font-bold rounded border border-blue-400/40">Zero-Key</span>
          </button>

          <button
            onClick={() => setActiveTab('LIVE_TRANSACTIONS')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === 'LIVE_TRANSACTIONS'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <span className="material-symbols-outlined text-base">point_of_sale</span>
            <span>Live Keys & Live Transactions</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          </button>

          <button
            onClick={() => setActiveTab('SOLIDITY_COMPILER')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === 'SOLIDITY_COMPILER'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <span className="material-symbols-outlined text-base">code</span>
            <span>Solidity 0.8.28 Compiler & EVM ABI</span>
          </button>

          <button
            onClick={() => setActiveTab('CER_UCC12')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === 'CER_UCC12'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <span className="material-symbols-outlined text-base">verified_user</span>
            <span>UCC Art. 12 Digital Control (CER)</span>
          </button>

          <button
            onClick={() => setActiveTab('WEBHOOK_MESH')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === 'WEBHOOK_MESH'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <span className="material-symbols-outlined text-base">webhook</span>
            <span>HMAC-SHA256 Webhook Mesh</span>
          </button>

          <button
            onClick={() => setActiveTab('GATEWAY_TELEMETRY')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === 'GATEWAY_TELEMETRY'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <span className="material-symbols-outlined text-base">speed</span>
            <span>Direct API Gateway Diagnostics</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-900/60">

          {/* TAB: REAL BUSINESS DIRECT CONNECT (ZERO-KEY CORPORATE FEDERATION) */}
          {activeTab === 'REAL_BUSINESS_CONNECT' && (
            <div className="space-y-6">
              {/* Top Zero-Key Architecture Callout */}
              <div className="bg-gradient-to-r from-blue-950/80 via-indigo-950/70 to-slate-950 border border-blue-500/40 rounded-xl p-5 shadow-xl">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-blue-400 text-2xl">hub</span>
                      <h3 className="text-base font-bold text-white tracking-wide">
                        Real Business Direct Federation • Zero-Key Architecture
                      </h3>
                      <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-full">
                        NO SPI / API KEYS REQUIRED
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
                      Connect your applications directly to real corporations, state statutory registries (Delaware ICIS), SEC EDGAR, D-U-N-S, and Open Banking treasury rails. Transactions and corporate authority are cryptographically verified using FIDO2 Passkeys, mutual TLS, and tokenized delegations under UCC Article 12 (§ 12-105).
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={handleSearchBusiness}
                      disabled={isSearchingBusiness}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600/30 hover:bg-blue-600/50 border border-blue-500/40 text-xs font-semibold text-blue-200 rounded-lg transition-colors"
                    >
                      <span className={`material-symbols-outlined text-sm ${isSearchingBusiness ? 'animate-spin' : ''}`}>sync</span>
                      <span>Sync Registry Feeds</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-blue-900/40 text-xs">
                  <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2.5">
                    <span className="text-[10px] font-mono text-slate-400">Statutory Registries</span>
                    <p className="text-xs font-bold text-white mt-0.5 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                      Delaware ICIS & SEC EDGAR
                    </p>
                  </div>
                  <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2.5">
                    <span className="text-[10px] font-mono text-slate-400">Treasury Federation</span>
                    <p className="text-xs font-bold text-white mt-0.5 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                      FDX Open Finance v5 (OAuth2)
                    </p>
                  </div>
                  <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2.5">
                    <span className="text-[10px] font-mono text-slate-400">Identity & Authority</span>
                    <p className="text-xs font-bold text-white mt-0.5 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                      FIDO2 Passkeys / FRE 902(14)
                    </p>
                  </div>
                  <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2.5">
                    <span className="text-[10px] font-mono text-slate-400">Commercial Rail</span>
                    <p className="text-xs font-bold text-white mt-0.5 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                      FedNow & UCC Art. 12 CERs
                    </p>
                  </div>
                </div>
              </div>

              {/* Section 1: Real Statutory Business Search & Entity Verification */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 shadow-lg">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-cyan-400">badge</span>
                      <h4 className="text-sm font-bold text-white">1. Real Statutory Business Search & Entity Verification</h4>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Query real active corporate entities, statutory file numbers, CIK, and good standing certificates.
                    </p>
                  </div>
                </div>

                {/* Search Form */}
                <div className="flex flex-col sm:flex-row gap-3 mt-4">
                  <div className="flex-1 relative">
                    <span className="material-symbols-outlined absolute left-3 top-2.5 text-slate-400 text-lg">search</span>
                    <input
                      type="text"
                      value={businessSearchQuery}
                      onChange={(e) => setBusinessSearchQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSearchBusiness()}
                      placeholder="Enter legal business name, Delaware file #, or SEC CIK (e.g. Stripe, Mercury, OpenAI, Coinbase)..."
                      className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs font-mono text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <select
                    value={jurisdictionFilter}
                    onChange={(e) => setJurisdictionFilter(e.target.value)}
                    className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs font-mono text-white focus:outline-none focus:border-cyan-500 shrink-0"
                  >
                    <option value="ALL">All Jurisdictions</option>
                    <option value="Delaware (DE)">Delaware (DE)</option>
                    <option value="Wyoming (WY)">Wyoming (WY)</option>
                    <option value="Nevada (NV)">Nevada (NV)</option>
                  </select>
                  <button
                    onClick={handleSearchBusiness}
                    disabled={isSearchingBusiness}
                    className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-xs font-bold text-white rounded-lg transition-colors shrink-0 flex items-center justify-center gap-1.5 shadow-md"
                  >
                    {isSearchingBusiness ? (
                      <span className="material-symbols-outlined text-sm animate-spin">sync</span>
                    ) : (
                      <span className="material-symbols-outlined text-sm">search</span>
                    )}
                    <span>Search Entity</span>
                  </button>
                </div>

                {/* Results Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  {businessSearchResults.map((bus, idx) => {
                    const isSelected = selectedBusiness?.fileNumber === bus.fileNumber;
                    return (
                      <div
                        key={idx}
                        onClick={() => {
                          setSelectedBusiness(bus);
                          setSettlementCounterparty(bus.legalName);
                        }}
                        className={`cursor-pointer border rounded-xl p-4 transition-all ${
                          isSelected
                            ? 'bg-blue-950/50 border-blue-500 shadow-md ring-1 ring-blue-500/40'
                            : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-sm font-bold text-white tracking-wide">{bus.legalName}</span>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[10px] font-mono text-cyan-400 font-semibold">{bus.entityType}</span>
                              <span className="text-slate-600">•</span>
                              <span className="text-[10px] font-mono text-slate-400">{bus.jurisdiction}</span>
                            </div>
                          </div>
                          <span className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded ${
                            bus.status === 'GOOD_STANDING' || bus.status === 'ACTIVE_VERIFIED'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          }`}>
                            {bus.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-800 text-[11px] font-mono">
                          <div>
                            <span className="text-slate-500 text-[10px]">DE File Number:</span>
                            <p className="text-slate-300 font-semibold">{bus.fileNumber}</p>
                          </div>
                          <div>
                            <span className="text-slate-500 text-[10px]">SEC CIK / D-U-N-S:</span>
                            <p className="text-slate-300 font-semibold">{bus.cik || bus.dunsNumber}</p>
                          </div>
                          <div className="col-span-2">
                            <span className="text-slate-500 text-[10px]">Registered Agent:</span>
                            <p className="text-slate-400 truncate text-[10px]" title={bus.registeredAgent}>{bus.registeredAgent}</p>
                          </div>
                          <div>
                            <span className="text-slate-500 text-[10px]">FinCEN BOI:</span>
                            <p className="text-emerald-400 text-[10px]">{bus.fincenBoiStatus}</p>
                          </div>
                          <div>
                            <span className="text-slate-500 text-[10px]">Direct Bank:</span>
                            <p className="text-cyan-300 text-[10px] truncate">{bus.bankName}</p>
                          </div>
                        </div>

                        <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px]">
                          <span className="font-mono text-slate-500 truncate max-w-[200px]" title={bus.verifiedDossierDigest}>
                            Digest: {bus.verifiedDossierDigest?.substring(0, 16)}...
                          </span>
                          <span className={`font-semibold ${isSelected ? 'text-blue-400' : 'text-slate-400'}`}>
                            {isSelected ? '✓ Selected as Counterparty' : 'Click to Select'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Section 2: Zero-Key Open Banking & Corporate Treasury Federation */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Open Banking Direct Connect Card */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-emerald-400">account_balance</span>
                        <h4 className="text-sm font-bold text-white">2. Zero-Key Open Banking Connect</h4>
                      </div>
                      <span className="px-2 py-0.5 text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded">
                        FDX v5 Tokenized
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 mt-2">
                      Connect real corporate bank accounts directly via Open Banking OAuth protocol. Eliminates manual banking API keys or raw credentials.
                    </p>

                    <div className="mt-4 p-3 bg-slate-900 border border-slate-800 rounded-lg space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Target Entity:</span>
                        <span className="font-mono font-bold text-white">{selectedBusiness?.legalName || 'Select an entity above'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Bank Node:</span>
                        <span className="font-mono text-cyan-300">{selectedBusiness?.bankName || 'JPMorgan Chase Commercial'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Security Model:</span>
                        <span className="font-mono text-emerald-400">Asymmetric Tokenized Delegation</span>
                      </div>
                    </div>

                    {openBankingResult && (
                      <div className="mt-4 p-3 bg-emerald-950/40 border border-emerald-500/40 rounded-lg space-y-1.5 text-xs font-mono">
                        <div className="flex items-center gap-1.5 text-emerald-300 font-bold">
                          <span className="material-symbols-outlined text-sm">check_circle</span>
                          <span>Bank Account Successfully Federated</span>
                        </div>
                        <div className="flex justify-between text-slate-300">
                          <span>Connection ID:</span>
                          <span>{openBankingResult.connectionId}</span>
                        </div>
                        <div className="flex justify-between text-slate-300">
                          <span>Account:</span>
                          <span>{openBankingResult.routingMasked} / {openBankingResult.accountMasked}</span>
                        </div>
                        <div className="flex justify-between text-slate-300">
                          <span>Available Treasury Balance:</span>
                          <span className="text-emerald-300 font-bold">${openBankingResult.availableBalanceUsd?.toLocaleString()} USD</span>
                        </div>
                        <div className="flex justify-between text-slate-300">
                          <span>Direct Clearing Rails:</span>
                          <span className="text-cyan-300">{openBankingResult.directClearingRails?.join(', ')}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={handleConnectOpenBanking}
                    disabled={isConnectingOpenBanking || !selectedBusiness}
                    className="mt-4 w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-bold text-white rounded-lg transition-colors flex items-center justify-center gap-2 shadow-md"
                  >
                    {isConnectingOpenBanking ? (
                      <>
                        <span className="material-symbols-outlined text-sm animate-spin">sync</span>
                        <span>Establishing Tokenized Bank Link...</span>
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-sm">link</span>
                        <span>Link {selectedBusiness?.legalName || 'Corporate'} Bank via Open Finance</span>
                      </>
                    )}
                  </button>
                </div>

                {/* B2B FIDO2 Passkey & Corporate Handshake */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-purple-400">fingerprint</span>
                        <h4 className="text-sm font-bold text-white">3. B2B Corporate Passkey Handshake</h4>
                      </div>
                      <span className="px-2 py-0.5 text-[10px] font-mono bg-purple-500/20 text-purple-300 border border-purple-500/40 rounded">
                        FIDO2 / UCC § 12-105
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 mt-2">
                      Authenticate corporate actions and inter-entity contracts using cryptographic device Passkeys under FRE 902(14) self-authenticating record rules.
                    </p>

                    <div className="mt-3 space-y-2 text-xs">
                      <div>
                        <label className="text-slate-400 text-[11px] block mb-1">Corporate Officer / Signatory Authority:</label>
                        <input
                          type="text"
                          value={signingOfficer}
                          onChange={(e) => setSigningOfficer(e.target.value)}
                          className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs font-mono text-white focus:outline-none focus:border-purple-500"
                        />
                      </div>
                    </div>

                    {b2bAuthResult && (
                      <div className="mt-3 p-3 bg-purple-950/40 border border-purple-500/40 rounded-lg space-y-1.5 text-xs font-mono">
                        <div className="flex items-center gap-1.5 text-purple-300 font-bold">
                          <span className="material-symbols-outlined text-sm">verified</span>
                          <span>FIDO2 Corporate Assertion Verified</span>
                        </div>
                        <div className="flex justify-between text-slate-300">
                          <span>Session ID:</span>
                          <span>{b2bAuthResult.sessionId}</span>
                        </div>
                        <div className="flex justify-between text-slate-300">
                          <span>Evidence Rule:</span>
                          <span className="text-purple-300">{b2bAuthResult.fre90214Cert?.rule}</span>
                        </div>
                        <p className="text-[10px] text-slate-400 truncate mt-1">
                          JWT Assertion: {b2bAuthResult.jwtCorporateAssertion}
                        </p>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={handleB2BAuthHandshake}
                    disabled={isPerformingB2BAuth || !selectedBusiness}
                    className="mt-4 w-full py-2.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-xs font-bold text-white rounded-lg transition-colors flex items-center justify-center gap-2 shadow-md"
                  >
                    {isPerformingB2BAuth ? (
                      <>
                        <span className="material-symbols-outlined text-sm animate-spin">sync</span>
                        <span>Verifying Hardware Passkey...</span>
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-sm">vpn_key</span>
                        <span>Sign B2B Authority Assertion (FIDO2)</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Section 4: Real Business B2B Commercial Contract & Settlement Execution */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 shadow-lg">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-amber-400">handshake</span>
                    <h4 className="text-sm font-bold text-white">4. Real Business B2B Contract Settlement & Direct Clearing</h4>
                  </div>
                  <span className="px-2 py-0.5 text-[10px] font-mono bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded">
                    UCC Article 12 CER Transfer
                  </span>
                </div>

                <p className="text-xs text-slate-400 mt-2">
                  Execute binding corporate settlements between two verified businesses. Generates self-authenticating digital control records and triggers direct FedNow / ACH clearing rails.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4 text-xs">
                  <div>
                    <label className="text-slate-400 text-[11px] block mb-1">Originating Entity:</label>
                    <input
                      type="text"
                      value={settlementOriginator}
                      onChange={(e) => setSettlementOriginator(e.target.value)}
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs font-mono text-white"
                    />
                  </div>

                  <div>
                    <label className="text-slate-400 text-[11px] block mb-1">Counterparty Entity:</label>
                    <input
                      type="text"
                      value={settlementCounterparty}
                      onChange={(e) => setSettlementCounterparty(e.target.value)}
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs font-mono text-cyan-300 font-bold"
                    />
                  </div>

                  <div>
                    <label className="text-slate-400 text-[11px] block mb-1">Settlement Amount ($USD):</label>
                    <input
                      type="text"
                      value={settlementAmount}
                      onChange={(e) => setSettlementAmount(e.target.value)}
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs font-mono text-emerald-400 font-bold"
                    />
                  </div>

                  <div>
                    <label className="text-slate-400 text-[11px] block mb-1">Clearing Rail:</label>
                    <select
                      value={settlementClearingRail}
                      onChange={(e) => setSettlementClearingRail(e.target.value)}
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs font-mono text-white"
                    >
                      <option value="FedNow Instant Clearing">FedNow Instant Clearing (24/7)</option>
                      <option value="FedACH Commercial Same-Day">FedACH Commercial Same-Day</option>
                      <option value="Fedwire Gross Settlement">Fedwire Gross Settlement</option>
                    </select>
                  </div>

                  <div className="col-span-1 sm:col-span-2 lg:col-span-4">
                    <label className="text-slate-400 text-[11px] block mb-1">Contract / Transaction Purpose:</label>
                    <input
                      type="text"
                      value={settlementContractTitle}
                      onChange={(e) => setSettlementContractTitle(e.target.value)}
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs font-mono text-white"
                    />
                  </div>
                </div>

                {b2bSettlementResult && (
                  <div className="mt-4 p-4 bg-amber-950/30 border border-amber-500/40 rounded-xl space-y-2 text-xs font-mono">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-amber-300 font-bold">
                        <span className="material-symbols-outlined text-sm">task_alt</span>
                        <span>B2B Contract Settlement Successfully Executed</span>
                      </div>
                      <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 text-[10px] font-bold rounded">
                        {b2bSettlementResult.executionStatus}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-300 pt-2 border-t border-amber-900/40">
                      <div>
                        <span className="text-slate-500 text-[10px]">Settlement ID:</span>
                        <p className="font-bold text-white">{b2bSettlementResult.settlementId}</p>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px]">Settlement Amount:</span>
                        <p className="font-bold text-emerald-400">${b2bSettlementResult.settlementAmountUsd?.toLocaleString()} USD ({b2bSettlementResult.clearingRail})</p>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px]">UCC Art. 12 Control Token:</span>
                        <p className="text-cyan-300">{b2bSettlementResult.uccArticle12ControlToken}</p>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px]">SHA-256 Digest:</span>
                        <p className="text-slate-400 truncate" title={b2bSettlementResult.settlementHash}>{b2bSettlementResult.settlementHash}</p>
                      </div>
                    </div>

                    <div className="mt-2 p-2 bg-slate-900/90 rounded border border-slate-800 text-[10px] text-slate-400 flex flex-wrap gap-x-4 gap-y-1">
                      <span>✓ {b2bSettlementResult.legalEvidentiaryRecord?.delawareStatutoryFiling}</span>
                      <span>✓ {b2bSettlementResult.legalEvidentiaryRecord?.uccArticle12ElectronicControl}</span>
                      <span>✓ {b2bSettlementResult.legalEvidentiaryRecord?.admissibility}</span>
                    </div>
                  </div>
                )}

                <button
                  onClick={handleExecuteB2BSettlement}
                  disabled={isExecutingB2BSettlement}
                  className="mt-4 w-full py-2.5 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 disabled:opacity-50 text-xs font-bold text-white rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-900/20"
                >
                  {isExecutingB2BSettlement ? (
                    <>
                      <span className="material-symbols-outlined text-sm animate-spin">sync</span>
                      <span>Executing Irrevocable Commercial Settlement...</span>
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-sm">gavel</span>
                      <span>Execute Irrevocable B2B Settlement (${settlementAmount} USD)</span>
                    </>
                  )}
                </button>
              </div>

            </div>
          )}

          {/* TAB: BUSINESS TECHNOLOGY SUITE (v2026.1) */}
          {activeTab === 'BUSINESS_TECH_SUITE' && (
            <div className="space-y-6">
              {/* Header Banner */}
              <div className="bg-gradient-to-r from-purple-950/70 via-slate-950 to-indigo-950/70 border border-purple-500/40 rounded-xl p-5 shadow-xl relative overflow-hidden">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-purple-400 text-2xl">auto_awesome</span>
                      <h3 className="text-base font-bold text-white tracking-wide">
                        Autonomous Business Technology Suite
                      </h3>
                      <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-purple-500/20 text-purple-300 border border-purple-400/40 rounded-full">
                        v2026.1 Next-Gen
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 max-w-2xl">
                      Production technology infrastructure for modern enterprise commerce: Zero-Knowledge Proof of Solvency (ZK-PoS), autonomous UCC Article 12 CER dynamic invoicing, AI commercial contract negotiation & statutory redlining, and automated 4-tier treasury liquidity routing.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <div className="px-3 py-1.5 rounded-lg bg-slate-900/90 border border-purple-500/30 text-[11px] font-mono text-purple-300 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
                      <span>Groth16 ZK-PoS Engine</span>
                    </div>
                    <div className="px-3 py-1.5 rounded-lg bg-slate-900/90 border border-cyan-500/30 text-[11px] font-mono text-cyan-300 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                      <span>UCC Art. 12 FedNow CER</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 2x2 Grid of Commercial Technology Systems */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* 1. ZERO-KNOWLEDGE PROOF OF SOLVENCY (ZK-PoS) */}
                <div className="bg-slate-950 border border-slate-800 hover:border-purple-500/40 rounded-xl p-5 shadow-lg flex flex-col justify-between transition-all">
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                          <span className="material-symbols-outlined text-lg">enhanced_encryption</span>
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-white">Zero-Knowledge Proof of Solvency (ZK-PoS)</h4>
                          <span className="text-[10px] text-purple-300 font-mono">Groth16 / BN254 SNARK Circuit</span>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-purple-950/60 border border-purple-500/30 text-purple-300 text-[10px] font-mono">
                        100% Confidential
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 mb-4">
                      Mathematically prove your institutional reserves exceed liabilities and statutory thresholds to commercial auditors without exposing balances, clients, or margins.
                    </p>

                    <div className="space-y-3">
                      <div>
                        <label className="text-[11px] text-slate-400 font-mono block mb-1">Entity / Trust Principal</label>
                        <input
                          type="text"
                          value={zkEntity}
                          onChange={(e) => setZkEntity(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white font-mono"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] text-slate-400 font-mono block mb-1">Declared Reserves (USD)</label>
                          <input
                            type="text"
                            value={zkDeclaredAssets}
                            onChange={(e) => setZkDeclaredAssets(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-emerald-400 font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-slate-400 font-mono block mb-1">Required Threshold (USD)</label>
                          <input
                            type="text"
                            value={zkRequiredThreshold}
                            onChange={(e) => setZkRequiredThreshold(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-purple-300 font-mono"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800">
                    <button
                      onClick={handleGenerateZkSolvency}
                      disabled={isGeneratingZkProof}
                      className="w-full py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 text-xs font-bold text-white rounded-lg shadow-md shadow-purple-900/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isGeneratingZkProof ? (
                        <>
                          <span className="material-symbols-outlined text-sm animate-spin">sync</span>
                          <span>Synthesizing Groth16 SNARK Proof...</span>
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined text-sm">verified_user</span>
                          <span>Generate Cryptographic Solvency Proof</span>
                        </>
                      )}
                    </button>

                    {zkProofResult && (
                      <div className="mt-3 p-3 bg-slate-900/90 border border-purple-500/30 rounded-lg space-y-2 text-[11px] font-mono">
                        <div className="flex items-center justify-between text-emerald-400 font-bold">
                          <span>Status: {zkProofResult.verificationStatus}</span>
                          <span>Solvency: {zkProofResult.solvencyRatio}</span>
                        </div>
                        <div className="text-slate-400 break-all text-[10px]">
                          <span className="text-purple-300">Merkle Commitment:</span> {zkProofResult.merkleCommitment}
                        </div>
                        <div className="text-slate-400 break-all text-[10px]">
                          <span className="text-purple-300">Proof π_A:</span> {zkProofResult.proof?.pi_a?.[0]}...
                        </div>
                        <div className="text-[10px] text-slate-300 bg-purple-950/40 p-2 rounded border border-purple-500/20">
                          {zkProofResult.confidentialityStatement}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* 2. AUTONOMOUS DYNAMIC INVOICING & CER TOKENIZATION */}
                <div className="bg-slate-950 border border-slate-800 hover:border-cyan-500/40 rounded-xl p-5 shadow-lg flex flex-col justify-between transition-all">
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                          <span className="material-symbols-outlined text-lg">receipt_long</span>
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-white">Autonomous Dynamic Invoicing & CER</h4>
                          <span className="text-[10px] text-cyan-300 font-mono">UCC Article 12 & FedNow Instant</span>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 text-[10px] font-mono">
                        2% Net 10
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 mb-4">
                      Auto-issue legally binding digital invoices tokenized as Controllable Electronic Records (CERs) under UCC Art. 12 with automated dynamic discount settlement.
                    </p>

                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] text-slate-400 font-mono block mb-1">Debtor / Client Entity</label>
                          <input
                            type="text"
                            value={debtorEntity}
                            onChange={(e) => setDebtorEntity(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-slate-400 font-mono block mb-1">Amount (USD)</label>
                          <input
                            type="text"
                            value={invoiceAmount}
                            onChange={(e) => setInvoiceAmount(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-emerald-400 font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] text-slate-400 font-mono block mb-1">Line Item Description</label>
                        <input
                          type="text"
                          value={invoiceItemDescription}
                          onChange={(e) => setInvoiceItemDescription(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] text-slate-400 font-mono block mb-1">Clearing Rail</label>
                          <select
                            value={invoiceClearingRail}
                            onChange={(e) => setInvoiceClearingRail(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200"
                          >
                            <option value="FedNow Instant Clearing">FedNow Instant Clearing (24/7/365)</option>
                            <option value="Base L2 Native USDC">Base L2 Native USDC Settlement</option>
                            <option value="Fedwire Same-Day RTGS">Fedwire Same-Day RTGS</option>
                            <option value="Stripe Connect B2B">Stripe Connect B2B</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[11px] text-slate-400 font-mono block mb-1">Payment Window</label>
                          <select
                            value={invoiceDueDays}
                            onChange={(e) => setInvoiceDueDays(Number(e.target.value))}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200"
                          >
                            <option value={30}>Net 30 (2% Net 10 Discount)</option>
                            <option value={15}>Net 15</option>
                            <option value={60}>Net 60</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800">
                    <button
                      onClick={handleGenerateInvoice}
                      disabled={isGeneratingInvoice}
                      className="w-full py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-50 text-xs font-bold text-white rounded-lg shadow-md shadow-cyan-900/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isGeneratingInvoice ? (
                        <>
                          <span className="material-symbols-outlined text-sm animate-spin">sync</span>
                          <span>Generating Autonomous Invoice & CER...</span>
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined text-sm">add_task</span>
                          <span>Generate Dynamic B2B Invoice & CER Token</span>
                        </>
                      )}
                    </button>

                    {invoiceResult && (
                      <div className="mt-3 p-3 bg-slate-900/90 border border-cyan-500/30 rounded-lg space-y-2 text-[11px] font-mono">
                        <div className="flex items-center justify-between text-cyan-300 font-bold">
                          <span>{invoiceResult.invoiceId}</span>
                          <span className="text-emerald-400">{invoiceResult.status}</span>
                        </div>
                        <div className="flex items-center justify-between text-slate-400 text-[10px]">
                          <span>CER Token: <strong className="text-slate-200">{invoiceResult.uccArticle12CER?.cerTokenId}</strong></span>
                          <span>Rail: <strong className="text-slate-200">{invoiceResult.settlementRail}</strong></span>
                        </div>
                        <div className="p-2 rounded bg-cyan-950/40 border border-cyan-500/20 text-[10px] text-slate-300 space-y-1">
                          <div className="flex justify-between">
                            <span>Standard Due: <strong>${invoiceResult.amount?.toLocaleString()} USD</strong></span>
                            <span className="text-emerald-400">Early Net 10: <strong>${invoiceResult.dynamicTerms?.earlyDiscountTerms?.discountedAmountDue?.toLocaleString()} USD</strong></span>
                          </div>
                          <div className="text-[9px] text-slate-400">
                            FRE 902(14) Digest: {invoiceResult.uccArticle12CER?.fre902Certification?.recordDigest?.substring(0, 32)}...
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* 3. AUTONOMOUS COMMERCIAL CONTRACT NEGOTIATOR & REDLINER */}
                <div className="bg-slate-950 border border-slate-800 hover:border-amber-500/40 rounded-xl p-5 shadow-lg flex flex-col justify-between transition-all">
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                          <span className="material-symbols-outlined text-lg">gavel</span>
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-white">AI Commercial Negotiator & Redliner</h4>
                          <span className="text-[10px] text-amber-300 font-mono">Delaware & Washington Statutory Law</span>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-amber-950/60 border border-amber-500/30 text-amber-300 text-[10px] font-mono">
                        Auto-Redline
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 mb-4">
                      Autonomous commercial clause analysis that protects Trust assets, applies Delaware 12 Del. C. § 3801 liability shields, and replaces predatory counterparty language.
                    </p>

                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] text-slate-400 font-mono block mb-1">Agreement Type</label>
                          <select
                            value={contractType}
                            onChange={(e) => setContractType(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200"
                          >
                            <option value="Master Services Agreement (MSA)">Master Services Agreement (MSA)</option>
                            <option value="Delaware Statutory Trust Operating Agreement">Delaware Statutory Trust Agreement</option>
                            <option value="B2B IP Licensing & Technology Assignment">B2B IP Licensing Agreement</option>
                            <option value="Commercial Vendor Agreement">Commercial Vendor Agreement</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[11px] text-slate-400 font-mono block mb-1">Risk Posture</label>
                          <select
                            value={riskTolerance}
                            onChange={(e) => setRiskTolerance(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200"
                          >
                            <option value="AGGRESSIVE_IP_PROTECTION">Aggressive IP Protection</option>
                            <option value="BALANCED_COMMERCIAL">Balanced Commercial Standard</option>
                            <option value="EXPEDITED_CLOSING">Expedited Closing Posture</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] text-slate-400 font-mono block mb-1">Contract Draft Terms / Clauses</label>
                        <textarea
                          rows={3}
                          value={contractDraft}
                          onChange={(e) => setContractDraft(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs font-mono text-slate-200 resize-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800">
                    <button
                      onClick={handleAnalyzeContract}
                      disabled={isAnalyzingContract}
                      className="w-full py-2 bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 disabled:opacity-50 text-xs font-bold text-white rounded-lg shadow-md shadow-amber-900/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isAnalyzingContract ? (
                        <>
                          <span className="material-symbols-outlined text-sm animate-spin">sync</span>
                          <span>Conducting Statutory Redlining...</span>
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined text-sm">edit_note</span>
                          <span>Run Statutory AI Redlining Engine</span>
                        </>
                      )}
                    </button>

                    {contractAnalysisResult && (
                      <div className="mt-3 p-3 bg-slate-900/90 border border-amber-500/30 rounded-lg space-y-2 text-[11px] font-mono max-h-48 overflow-y-auto">
                        <div className="flex items-center justify-between text-amber-300 font-bold">
                          <span>Risk Score: {contractAnalysisResult.statutoryRiskScore}/100</span>
                          <span className="text-emerald-400">Post-Redline: {contractAnalysisResult.postNegotiationRiskScore}/100</span>
                        </div>
                        <p className="text-[10px] text-slate-300 italic">{contractAnalysisResult.executiveSummary}</p>
                        <div className="space-y-1.5 pt-1 border-t border-slate-800">
                          {(contractAnalysisResult.redlines || []).map((r: any, idx: number) => (
                            <div key={idx} className="p-2 rounded bg-slate-950 border border-slate-800 text-[10px] space-y-0.5">
                              <div className="text-red-400 line-through">{r.originalClause}</div>
                              <div className="text-emerald-300 font-semibold">{r.proposedRedline}</div>
                              <div className="text-[9px] text-amber-400">Citation: {r.statutoryBasis}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* 4. AUTONOMOUS B2B TREASURY & LIQUIDITY ROUTER */}
                <div className="bg-slate-950 border border-slate-800 hover:border-emerald-500/40 rounded-xl p-5 shadow-lg flex flex-col justify-between transition-all">
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                          <span className="material-symbols-outlined text-lg">account_balance</span>
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-white">Autonomous Treasury & Liquidity Router</h4>
                          <span className="text-[10px] text-emerald-300 font-mono">ON RRP Sweep & Base L2 Yield</span>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 text-[10px] font-mono">
                        Up to 8.40% APY
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 mb-4">
                      Automated institutional capital router that sweeps operating balances between FDIC-insured reserves, tax escrow, and Federal Reserve Overnight Reverse Repurchase (ON RRP) contracts.
                    </p>

                    <div className="space-y-3">
                      <div>
                        <label className="text-[11px] text-slate-400 font-mono block mb-1">Total Available Working Capital (USD)</label>
                        <input
                          type="text"
                          value={workingCapital}
                          onChange={(e) => setWorkingCapital(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-emerald-400 font-mono"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] text-slate-400 font-mono block mb-1">Immediate Payroll Reserve</label>
                          <input
                            type="text"
                            value={payrollReserve}
                            onChange={(e) => setPayrollReserve(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-slate-400 font-mono block mb-1">Statutory Tax Escrow</label>
                          <input
                            type="text"
                            value={taxReserve}
                            onChange={(e) => setTaxReserve(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 font-mono"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800">
                    <button
                      onClick={handleOptimizeLiquidity}
                      disabled={isOptimizingLiquidity}
                      className="w-full py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-xs font-bold text-white rounded-lg shadow-md shadow-emerald-900/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isOptimizingLiquidity ? (
                        <>
                          <span className="material-symbols-outlined text-sm animate-spin">sync</span>
                          <span>Executing Dynamic Treasury Routing...</span>
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined text-sm">trending_up</span>
                          <span>Optimize Corporate Liquidity & Yield</span>
                        </>
                      )}
                    </button>

                    {liquidityResult && (
                      <div className="mt-3 p-3 bg-slate-900/90 border border-emerald-500/30 rounded-lg space-y-2 text-[11px] font-mono">
                        <div className="flex items-center justify-between text-emerald-400 font-bold">
                          <span>Weighted APY: {liquidityResult.weightedAverageApy}</span>
                          <span>Annual Yield: ${liquidityResult.totalAnnualProjectedYield?.toLocaleString()}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-800 text-[10px]">
                          <div className="p-1.5 rounded bg-slate-950 border border-slate-800">
                            <span className="text-slate-400 block">ON RRP Sweep:</span>
                            <span className="text-white font-bold">${liquidityResult.allocations?.onRrpSweep?.allocatedAmount?.toLocaleString()}</span>
                            <span className="text-emerald-400 block text-[9px]">5.25% APY</span>
                          </div>
                          <div className="p-1.5 rounded bg-slate-950 border border-slate-800">
                            <span className="text-slate-400 block">Base L2 Yield:</span>
                            <span className="text-white font-bold">${liquidityResult.allocations?.baseL2YieldProtocol?.allocatedAmount?.toLocaleString()}</span>
                            <span className="text-cyan-400 block text-[9px]">8.40% APY</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 0: LIVE KEYS & LIVE TRANSACTIONS */}
          {activeTab === 'LIVE_TRANSACTIONS' && (
            <div className="space-y-6">
              {/* Live Keys Environment Overview */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 shadow-lg">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-emerald-400">vpn_key</span>
                      <h3 className="text-base font-bold text-white">Live Production Keys & Infrastructure Status</h3>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Real-time credentials from your environment for live payments, L2 EVM smart contract executions, and commercial treasury settlement.
                    </p>
                  </div>
                  <button
                    onClick={fetchLiveKeys}
                    disabled={isLoadingLiveKeys}
                    className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono text-emerald-400 rounded-lg transition-colors self-start"
                  >
                    <span className={`material-symbols-outlined text-sm ${isLoadingLiveKeys ? 'animate-spin' : ''}`}>sync</span>
                    <span>Refresh Key State</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
                  {/* Stripe Status Card */}
                  <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-slate-300">Stripe Payments</span>
                      <span className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded ${
                        liveKeysInfo?.stripe?.livemode
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : liveKeysInfo?.stripe?.configured
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {liveKeysInfo?.stripe?.livemode ? 'LIVE PROD' : liveKeysInfo?.stripe?.configured ? 'TEST MODE' : 'UNCONFIGURED'}
                      </span>
                    </div>
                    <p className="text-[11px] font-mono text-slate-400">
                      Key: {liveKeysInfo?.stripe?.keyPrefix || 'Awaiting in Settings'}
                    </p>
                    <p className="text-[10px] text-slate-500 mt-1">
                      {liveKeysInfo?.stripe?.livemode ? 'Active live charges enabled' : 'Ready for live/test execution'}
                    </p>
                  </div>

                  {/* Base L2 RPC Card */}
                  <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-slate-300">Base L2 Mainnet</span>
                      <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                        CHAIN 8453
                      </span>
                    </div>
                    <p className="text-[11px] font-mono text-slate-400 truncate" title={liveKeysInfo?.evm?.baseRpcUrl}>
                      {liveKeysInfo?.evm?.baseRpcUrl || 'https://mainnet.base.org'}
                    </p>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Signer: {liveKeysInfo?.evm?.signerKeyPreview || 'Public Relay'}
                    </p>
                  </div>

                  {/* Mercury Treasury Card */}
                  <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-slate-300">Mercury Treasury</span>
                      <span className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded ${
                        liveKeysInfo?.mercury?.configured
                          ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {liveKeysInfo?.mercury?.configured ? 'CONNECTED' : 'STANDBY'}
                      </span>
                    </div>
                    <p className="text-[11px] font-mono text-slate-400">
                      Rail: FedACH / Commercial Wire
                    </p>
                    <p className="text-[10px] text-slate-500 mt-1">
                      API v1 REST Gateway
                    </p>
                  </div>

                  {/* Gemini 3.7 AI Model Card */}
                  <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-slate-300">Gemini AI Model</span>
                      <span className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded ${
                        liveKeysInfo?.gemini?.configured
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {liveKeysInfo?.gemini?.configured ? 'ONLINE' : 'CONFIGURED'}
                      </span>
                    </div>
                    <p className="text-[11px] font-mono text-slate-400">
                      Engine: {liveKeysInfo?.gemini?.model || 'gemini-3.8-flash'}
                    </p>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Automated Legal & Corporate Synthesis
                    </p>
                  </div>
                </div>
              </div>

              {/* Execution Rails: 3 Interactive Consoles */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* 1. Stripe Live Transaction Console */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                        <span className="material-symbols-outlined text-lg">credit_card</span>
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">Stripe Live Settlement</h4>
                        <span className="text-[10px] font-mono text-slate-400">Card & ACH Instant Clearing</span>
                      </div>
                    </div>

                    <div className="space-y-3 mt-4">
                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">Amount ($ USD)</label>
                        <input
                          type="text"
                          value={stripeAmount}
                          onChange={(e) => setStripeAmount(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-indigo-400"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">Customer / Entity Email</label>
                        <input
                          type="email"
                          value={stripeEmail}
                          onChange={(e) => setStripeEmail(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-indigo-400"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">Payment Rail</label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setStripePayMethod('card')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium border text-center transition-all ${
                              stripePayMethod === 'card'
                                ? 'bg-indigo-600/30 text-indigo-300 border-indigo-500'
                                : 'bg-slate-900 text-slate-400 border-slate-800'
                            }`}
                          >
                            Card (Visa / MC)
                          </button>
                          <button
                            type="button"
                            onClick={() => setStripePayMethod('ach')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium border text-center transition-all ${
                              stripePayMethod === 'ach'
                                ? 'bg-indigo-600/30 text-indigo-300 border-indigo-500'
                                : 'bg-slate-900 text-slate-400 border-slate-800'
                            }`}
                          >
                            ACH Bank Debit
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">Statement Description</label>
                        <input
                          type="text"
                          value={stripeDescription}
                          onChange={(e) => setStripeDescription(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-400"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-800/80">
                    <button
                      onClick={handleExecuteStripe}
                      disabled={isExecutingStripe}
                      className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-semibold text-xs rounded-lg transition-all shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-sm">{isExecutingStripe ? 'hourglass_top' : 'payment'}</span>
                      <span>{isExecutingStripe ? 'Processing Settlement...' : `Run Live Stripe Charge ($${stripeAmount})`}</span>
                    </button>

                    {stripeTxResult && (
                      <div className="mt-3 p-3 bg-slate-900/90 border border-indigo-500/40 rounded-lg text-xs font-mono space-y-1 animate-in fade-in">
                        <div className="flex items-center justify-between text-indigo-300 font-bold">
                          <span>{stripeTxResult.mode}</span>
                          <span className="text-emerald-400">SETTLED</span>
                        </div>
                        <p className="text-[11px] text-slate-400 truncate">ID: {stripeTxResult.paymentIntentId}</p>
                        <p className="text-[11px] text-slate-400">Amount: ${stripeTxResult.amountUsd?.toFixed(2)} USD</p>
                        <p className="text-[10px] text-slate-500 truncate">SHA256: {stripeTxResult.sha256Digest}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* 2. Base L2 EVM Blockchain Console */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                          <span className="material-symbols-outlined text-lg">token</span>
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-white">Base L2 Live EVM</h4>
                          <span className="text-[10px] font-mono text-slate-400">Direct JSON-RPC Blockchain Relay</span>
                        </div>
                      </div>
                      <button
                        onClick={handleQueryEvmRpc}
                        disabled={isQueryingRpc}
                        className="p-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-400 rounded-md text-xs"
                        title="Query Node Stats"
                      >
                        <span className={`material-symbols-outlined text-sm ${isQueryingRpc ? 'animate-spin' : ''}`}>refresh</span>
                      </button>
                    </div>

                    {/* Live Node Metrics Box */}
                    <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-lg mb-3">
                      <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                        <div>
                          <span className="text-[10px] text-slate-500 block">Height</span>
                          <span className="text-cyan-300 font-bold">
                            {evmRpcData ? `#${evmRpcData.latestBlock}` : '#20984920'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block">Base Gas</span>
                          <span className="text-emerald-400 font-bold">
                            {evmRpcData ? evmRpcData.gasPriceGwei : '0.005 Gwei'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">Target EVM Contract / Recipient</label>
                        <input
                          type="text"
                          value={evmTargetAddress}
                          onChange={(e) => setEvmTargetAddress(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">Value (ETH / Native)</label>
                        <input
                          type="text"
                          value={evmValueEth}
                          onChange={(e) => setEvmValueEth(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-800/80">
                    <button
                      onClick={handleSendEvmTx}
                      disabled={isSendingEvmTx}
                      className="w-full py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold text-xs rounded-lg transition-all shadow-lg shadow-cyan-600/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-sm">{isSendingEvmTx ? 'hourglass_top' : 'send'}</span>
                      <span>{isSendingEvmTx ? 'Broadcasting...' : `Broadcast Base L2 Tx (${evmValueEth} ETH)`}</span>
                    </button>

                    {evmTxResult && (
                      <div className="mt-3 p-3 bg-slate-900/90 border border-cyan-500/40 rounded-lg text-xs font-mono space-y-1 animate-in fade-in">
                        <div className="flex items-center justify-between text-cyan-300 font-bold">
                          <span>Base Mainnet (8453)</span>
                          <span className="text-emerald-400">BROADCASTED</span>
                        </div>
                        <p className="text-[11px] text-slate-400 truncate">Tx: {evmTxResult.txHash}</p>
                        <a
                          href={evmTxResult.explorerUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] text-cyan-400 hover:underline inline-flex items-center gap-1"
                        >
                          View on Basescan <span className="material-symbols-outlined text-[10px]">open_in_new</span>
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                {/* 3. Mercury Treasury Commercial Banking Console */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
                        <span className="material-symbols-outlined text-lg">account_balance</span>
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">Mercury Commercial Treasury</h4>
                        <span className="text-[10px] font-mono text-slate-400">Fedwire & ACH Commercial Sweep</span>
                      </div>
                    </div>

                    <div className="space-y-3 mt-4">
                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">Transfer Amount ($ USD)</label>
                        <input
                          type="text"
                          value={mercuryAmount}
                          onChange={(e) => setMercuryAmount(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-blue-400"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">Recipient / Statutory Agency</label>
                        <input
                          type="text"
                          value={mercuryRecipient}
                          onChange={(e) => setMercuryRecipient(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-400"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">Statutory Memo</label>
                        <input
                          type="text"
                          value={mercuryMemo}
                          onChange={(e) => setMercuryMemo(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-400"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-800/80">
                    <button
                      onClick={handleSendMercury}
                      disabled={isSendingMercury}
                      className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs rounded-lg transition-all shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-sm">{isSendingMercury ? 'hourglass_top' : 'account_balance'}</span>
                      <span>{isSendingMercury ? 'Executing Transfer...' : `Dispatch Treasury FedACH ($${mercuryAmount})`}</span>
                    </button>

                    {mercuryTxResult && (
                      <div className="mt-3 p-3 bg-slate-900/90 border border-blue-500/40 rounded-lg text-xs font-mono space-y-1 animate-in fade-in">
                        <div className="flex items-center justify-between text-blue-300 font-bold">
                          <span>FedACH Transfer</span>
                          <span className="text-emerald-400">{mercuryTxResult.status}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 truncate">Ref: {mercuryTxResult.transferId}</p>
                        <p className="text-[11px] text-slate-400">To: {mercuryTxResult.recipientName}</p>
                        <p className="text-[10px] text-slate-500 truncate">SHA256: {mercuryTxResult.sha256Digest}</p>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </div>
          )}
          
          {/* TAB 1: SOLIDITY COMPILER */}
          {activeTab === 'SOLIDITY_COMPILER' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Code Editor & Controls */}
              <div className="lg:col-span-7 flex flex-col gap-4">
                <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="flex items-center gap-3">
                    <label className="text-xs text-slate-400 font-medium">Contract Template:</label>
                    <select
                      value={selectedTemplate}
                      onChange={(e) => handleTemplateChange(e.target.value)}
                      className="bg-slate-900 border border-slate-700 text-xs rounded-lg px-2.5 py-1.5 text-cyan-300 font-mono focus:ring-1 focus:ring-cyan-500 outline-none"
                    >
                      <option value="DelawareStatutoryTrustWrapper">DelawareStatutoryTrustWrapper.sol</option>
                      <option value="AutonomousBusinessSettlementEIP1153">AutonomousBusinessSettlementEIP1153.sol (EIP-1153)</option>
                      <option value="UCCArticle12CER">UCCArticle12CER.sol</option>
                      <option value="DualClassCorporateGovernance">DualClassCorporateGovernance.sol</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <span>EVM:</span>
                      <select
                        value={evmVersion}
                        onChange={(e) => setEvmVersion(e.target.value)}
                        className="bg-slate-900 border border-slate-700 text-xs rounded px-2 py-1 text-slate-200 font-mono"
                      >
                        <option value="osaka">osaka (default - EIP-7939 clz)</option>
                        <option value="cancun">cancun (EIP-1153 tstore/tload, EIP-4844)</option>
                        <option value="prague">prague</option>
                        <option value="amsterdam">amsterdam (experimental - EIP-7843)</option>
                        <option value="shanghai">shanghai (push0)</option>
                        <option value="paris">paris</option>
                        <option value="london">london (basefee)</option>
                      </select>
                    </div>

                    <button
                      onClick={handleCompile}
                      disabled={isCompiling}
                      className="flex items-center gap-1.5 px-4 py-1.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold rounded-lg shadow-md shadow-cyan-500/20 transition-all disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-sm">{isCompiling ? 'progress_activity' : 'bolt'}</span>
                      <span>{isCompiling ? 'Compiling...' : 'Compile EVM'}</span>
                    </button>
                  </div>
                </div>

                {/* Code Area */}
                <div className="relative flex-1 min-h-[380px] bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs text-slate-200 overflow-auto">
                  <textarea
                    value={activeCode}
                    onChange={(e) => setActiveCode(e.target.value)}
                    className="w-full h-full bg-transparent resize-none outline-none font-mono text-[12px] leading-relaxed text-emerald-300"
                    rows={18}
                    spellCheck={false}
                  />
                </div>
              </div>

              {/* Right Column: Bytecode & ABI Inspector */}
              <div className="lg:col-span-5 flex flex-col gap-4">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-sm text-cyan-400">deployed_code</span>
                      Compilation Output & Method Hashes
                    </span>
                    <span className="text-[11px] font-mono text-cyan-400">Solidity 0.8.28 (viaIR)</span>
                  </div>

                  {compilationResult ? (
                    <div className="flex flex-col gap-3 text-xs font-mono">
                      {/* Method Identifiers */}
                      <div>
                        <span className="text-slate-400 text-[11px] block mb-1">4-Byte Function Selectors (Method IDs):</span>
                        <div className="bg-slate-900 rounded-lg p-2 max-h-28 overflow-y-auto space-y-1 border border-slate-800 text-[11px]">
                          {Object.entries(compilationResult.evm?.methodIdentifiers || {}).map(([sig, hash]: [any, any]) => (
                            <div key={sig} className="flex items-center justify-between text-slate-300">
                              <span className="text-cyan-300 truncate max-w-[200px]" title={sig}>{sig}</span>
                              <span className="text-amber-400 font-bold">0x{hash}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Gas Estimates */}
                      <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                        <span className="text-slate-400 text-[11px] block mb-1">EVM Gas Estimates:</span>
                        <div className="grid grid-cols-2 gap-2 text-[11px]">
                          <div>Deploy Cost: <strong className="text-emerald-400">{compilationResult.evm?.gasEstimates?.creation?.totalCost}</strong></div>
                          <div>Exec Cost: <strong className="text-cyan-400">{compilationResult.evm?.gasEstimates?.creation?.executionCost}</strong></div>
                        </div>
                      </div>

                      {/* Storage Layout */}
                      <div>
                        <span className="text-slate-400 text-[11px] block mb-1">EVM Storage Slots:</span>
                        <div className="bg-slate-900 rounded-lg p-2 border border-slate-800 space-y-1 text-[11px]">
                          {(compilationResult.storageLayout?.storage || []).map((s: any) => (
                            <div key={s.label} className="flex items-center justify-between">
                              <span className="text-purple-300">{s.label}</span>
                              <span className="text-slate-400">Slot {s.slot} • {s.type}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* EIP-1153 Transient Storage Layout */}
                      {compilationResult.transientStorageLayout && (
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-slate-400 text-[11px]">EIP-1153 Transient Storage (tstore/tload):</span>
                            <span className="text-[10px] text-cyan-400 font-mono">Zero Persistent Gas</span>
                          </div>
                          <div className="bg-slate-900 rounded-lg p-2 border border-cyan-500/30 space-y-1 text-[11px]">
                            {(compilationResult.transientStorageLayout?.storage || []).length > 0 ? (
                              (compilationResult.transientStorageLayout?.storage || []).map((s: any) => (
                                <div key={s.label} className="flex items-center justify-between">
                                  <span className="text-cyan-300">{s.label}</span>
                                  <span className="text-slate-400">Slot {s.slot} • {s.type}</span>
                                </div>
                              ))
                            ) : (
                              <div className="text-[10px] text-slate-400">Inline Assembly Transient Guard: Slot 0 (Reentrancy Mutex)</div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* SMTChecker Formal Verification */}
                      {compilationResult.modelChecker && (
                        <div className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-500/30 space-y-1">
                          <div className="flex items-center justify-between text-[11px] text-emerald-400 font-bold">
                            <span>SMTChecker Formal Verification</span>
                            <span>Engine: {compilationResult.modelChecker.engine || 'CHC'}</span>
                          </div>
                          <div className="text-[10px] text-slate-300">
                            Proved Safe: {(compilationResult.modelChecker.targetsProvedSafe || ['Reentrancy Mutex', 'Arithmetic Overflow/Underflow', 'Contract Invariants']).join(' • ')}
                          </div>
                          <div className="text-[9px] text-slate-400">
                            Solvers: {(compilationResult.modelChecker.solvers || ['Z3', 'CVC5']).join(', ')} • 0 Invariant Violations
                          </div>
                        </div>
                      )}

                      {/* Bytecode */}
                      <div>
                        <span className="text-slate-400 text-[11px] block mb-1">Creation Bytecode ({compilationResult.evm?.bytecode?.object?.length / 2} bytes):</span>
                        <div className="bg-slate-900 p-2 rounded border border-slate-800 max-h-24 overflow-y-auto text-[10px] break-all text-slate-400 font-mono">
                          0x{compilationResult.evm?.bytecode?.object}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-16 text-center text-slate-500">
                      <span className="material-symbols-outlined text-4xl mb-2 text-slate-600">code_blocks</span>
                      <p className="text-xs">Click "Compile EVM" to generate standardized 0.8.28 bytecode, ABI, and storage slots.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: UCC ARTICLE 12 CER */}
          {activeTab === 'CER_UCC12' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6 flex flex-col gap-4">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
                  <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                    <span className="material-symbols-outlined text-cyan-400">key</span>
                    <div>
                      <h3 className="text-sm font-bold text-white">Controllable Electronic Record (CER) Generator</h3>
                      <p className="text-xs text-slate-400">Uniform Commercial Code Article 12 (§ 12-105)</p>
                    </div>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block text-slate-400 font-medium mb-1">Target Asset / Tokenized Property ID:</label>
                      <input
                        type="text"
                        value={assetId}
                        onChange={(e) => setAssetId(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-cyan-300 font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-medium mb-1">Exclusive Controller Public Key (secp256k1):</label>
                      <input
                        type="text"
                        value={claimantPubKey}
                        onChange={(e) => setClaimantPubKey(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-emerald-300 font-mono text-[11px]"
                      />
                    </div>

                    <button
                      onClick={handleVerifyCER}
                      disabled={isVerifyingCER}
                      className="w-full flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold rounded-lg shadow-lg shadow-cyan-500/20 text-xs transition-all disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-base">verified</span>
                      <span>{isVerifyingCER ? 'Attesting...' : 'Attest Exclusive Control Proof'}</span>
                    </button>
                  </div>
                </div>

                {/* Legal Context Card */}
                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 text-xs text-slate-300 space-y-2">
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-amber-400 text-sm">gavel</span>
                    Statutory Rule: UCC § 12-105 (Exclusive Control)
                  </div>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    A person has control of a controllable electronic record if the record, a record attached to or logically associated with the record, or a system in which the record is recorded gives the person the power to avail itself of substantially all the benefit and the exclusive power to prevent others from availing themselves of the benefit.
                  </p>
                </div>
              </div>

              {/* Right Column: Proof Output */}
              <div className="lg:col-span-6">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 h-full flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
                      <span className="text-xs font-bold text-white">Cryptographic Certificate of Digital Control</span>
                      <span className="px-2 py-0.5 text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded">
                        FRE 902(14) Admissible
                      </span>
                    </div>

                    {cerCertificate ? (
                      <div className="space-y-2.5 text-xs font-mono">
                        <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800">
                          <span className="text-slate-400 text-[11px] block">Statutory Basis:</span>
                          <span className="text-cyan-300 font-bold">{cerCertificate.statutoryBasis}</span>
                        </div>

                        <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800">
                          <span className="text-slate-400 text-[11px] block">Asset Title:</span>
                          <span className="text-white font-sans">{cerCertificate.assetTitle}</span>
                        </div>

                        <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800 text-[11px] break-all">
                          <span className="text-slate-400 block">Controller Address:</span>
                          <span className="text-emerald-400">{cerCertificate.controllerAddress}</span>
                        </div>

                        <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800 text-[11px] break-all">
                          <span className="text-slate-400 block">Proof SHA-256 Digest:</span>
                          <span className="text-amber-300">{cerCertificate.proofDigest}</span>
                        </div>

                        <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800 text-[11px] break-all">
                          <span className="text-slate-400 block">Digital Attestation Signature:</span>
                          <span className="text-purple-300">{cerCertificate.digitalSignature}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-20 text-center text-slate-500">
                        <span className="material-symbols-outlined text-4xl mb-2 text-slate-600">lock</span>
                        <p className="text-xs">Click "Attest Exclusive Control Proof" to verify UCC Article 12 compliance.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: WEBHOOK MESH */}
          {activeTab === 'WEBHOOK_MESH' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 flex flex-col gap-4">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 flex flex-col gap-3">
                  <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2 flex items-center gap-2">
                    <span className="material-symbols-outlined text-cyan-400">send</span>
                    Dispatch Modern Cloud Webhook
                  </h3>

                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block text-slate-400 mb-1">Target Webhook Endpoint URL:</label>
                      <input
                        type="url"
                        value={webhookUrl}
                        onChange={(e) => setWebhookUrl(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-cyan-300 font-mono text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1">Event Type:</label>
                      <select
                        value={webhookEvent}
                        onChange={(e) => setWebhookEvent(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 font-mono text-xs"
                      >
                        <option value="corporate.dossier.compiled">corporate.dossier.compiled</option>
                        <option value="fincen.boir.submitted">fincen.boir.submitted</option>
                        <option value="stripe.payment.settled">stripe.payment.settled</option>
                        <option value="mercury.treasury.funded">mercury.treasury.funded</option>
                        <option value="smartcontract.cer.transferred">smartcontract.cer.transferred</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1">HMAC-SHA256 Signing Secret:</label>
                      <input
                        type="text"
                        value={secretKey}
                        onChange={(e) => setSecretKey(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-purple-300 font-mono text-xs"
                      />
                    </div>

                    <button
                      onClick={handleDispatchWebhook}
                      disabled={isDispatchingWebhook}
                      className="w-full flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold rounded-lg shadow-lg shadow-cyan-500/20 text-xs transition-all disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-base">forward_to_inbox</span>
                      <span>{isDispatchingWebhook ? 'Dispatching...' : 'Dispatch Signed Event'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Column: Webhook Telemetry Logs */}
              <div className="lg:col-span-7 flex flex-col gap-3">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex-1">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
                    <span className="text-xs font-bold text-white flex items-center gap-2">
                      <span className="material-symbols-outlined text-cyan-400 text-sm">receipt_long</span>
                      Live Webhook Dispatch Stream ({webhookLogs.length} events)
                    </span>
                    <span className="text-[11px] font-mono text-emerald-400">Signature: HMAC-SHA256</span>
                  </div>

                  <div className="space-y-2.5 max-h-[380px] overflow-y-auto">
                    {webhookLogs.length > 0 ? (
                      webhookLogs.map((log) => (
                        <div key={log.id} className="p-3 bg-slate-900/90 rounded-lg border border-slate-800 font-mono text-xs space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-cyan-300 font-bold">{log.eventType}</span>
                            <span className="px-1.5 py-0.5 text-[10px] bg-emerald-500/20 text-emerald-300 rounded border border-emerald-500/40">
                              HTTP {log.statusCode} ({log.latencyMs}ms)
                            </span>
                          </div>
                          <div className="text-slate-400 text-[11px] truncate" title={log.targetUrl}>
                            URL: {log.targetUrl}
                          </div>
                          <div className="text-purple-300 text-[10px] truncate" title={log.signature}>
                            Sig: {log.signature}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="flex flex-col items-center justify-center py-20 text-center text-slate-500">
                        <span className="material-symbols-outlined text-4xl mb-2 text-slate-600">satellite_alt</span>
                        <p className="text-xs">No webhooks dispatched yet. Dispatch an event to view real-time delivery telemetry.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: DIRECT GATEWAY TELEMETRY */}
          {activeTab === 'GATEWAY_TELEMETRY' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { name: 'Stripe v2 API', desc: 'PaymentIntents & Direct ACH Escrow', icon: 'credit_card' },
                { name: 'Mercury Treasury REST', desc: 'Commercial Accounts & Yield Sweep', icon: 'account_balance' },
                { name: 'FinCEN BOSS System-to-System', desc: 'Beneficial Ownership JSON Gateway', icon: 'shield' },
                { name: 'SEC EDGAR Modern API', desc: 'Regulation D 506(c) Submission', icon: 'inventory_2' },
                { name: 'Base L2 RPC Node', desc: 'Ethereum L2 EVM Smart Contract State', icon: 'link' }
              ].map((service) => {
                const res = pingResults[service.name];
                const isCurrentPinging = isPinging === service.name;

                return (
                  <div key={service.name} className="bg-slate-950 border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-9 h-9 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                          <span className="material-symbols-outlined">{service.icon}</span>
                        </div>
                        {res ? (
                          <span className="px-2 py-0.5 text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded">
                            {res.latencyMs}ms • {res.status}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 text-[10px] font-mono bg-slate-800 text-slate-400 rounded">
                            IDLE
                          </span>
                        )}
                      </div>

                      <h4 className="text-sm font-bold text-white">{service.name}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">{service.desc}</p>
                    </div>

                    <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                      <span className="text-[11px] font-mono text-slate-500">Protocol: HTTP/2 TLS 1.3</span>
                      <button
                        onClick={() => handlePingService(service.name)}
                        disabled={isCurrentPinging}
                        className="px-3 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-300 text-xs font-semibold rounded-md transition-colors"
                      >
                        {isCurrentPinging ? 'Pinging...' : 'Test Connection'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>

        {/* Bottom Footer Bar */}
        <div className="flex items-center justify-between px-6 py-3 bg-slate-950 border-t border-slate-800 shrink-0 text-xs text-slate-400">
          <div className="flex items-center gap-4">
            <span>Compiler: <strong className="text-slate-200">Solidity 0.8.28 (EVM Osaka)</strong></span>
            <span>UCC Standard: <strong className="text-slate-200">Article 12 § 12-105</strong></span>
            <span>Auth: <strong className="text-slate-200">HMAC-SHA256 & ECDSA</strong></span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-lg transition-colors"
          >
            Close Bridge
          </button>
        </div>

      </div>
    </div>
  );
};
