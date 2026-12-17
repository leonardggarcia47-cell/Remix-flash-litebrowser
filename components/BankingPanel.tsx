import React, { useState, useEffect } from 'react';
import {
  BankAccount,
  BankTransaction,
  BankCard,
  BankTransferPayload,
  FinancialAnalytics,
  BankRecipient,
  BillPayment,
  FinancialInstitutionStatus,
  StripePaymentIntentPayload,
  StripeChargePayload,
  StripePayoutPayload,
  StripeTransactionReceipt
} from '../types/banking';
import { bankingService } from '../services/bankingService';
import { FedwireModal } from './FedwireModal';
import { CryptoPortfolioView } from './CryptoPortfolioView';
import { TreasuryBatchView } from './banking/TreasuryBatchView';
import { CommercialLendingView } from './banking/CommercialLendingView';
import { MultiCurrencyFxView } from './banking/MultiCurrencyFxView';
import { RemoteCheckDepositView } from './banking/RemoteCheckDepositView';
import { EscrowAgreementsView } from './banking/EscrowAgreementsView';
import { ProofOfFundsView } from './banking/ProofOfFundsView';
import { ComplianceOfacView } from './banking/ComplianceOfacView';
import { GoogleNexusPartnershipView } from './banking/GoogleNexusPartnershipView';
import { IpCollateralEngineView } from './banking/IpCollateralEngineView';
import { InterbankInstitutionsView } from './banking/InterbankInstitutionsView';
import { AgenticNexusDashboard } from './banking/AgenticNexusDashboard';
import { AgenticNexusLedger } from './banking/AgenticNexusLedger';
import { PatentValidationEngine } from './PatentValidationEngine';
import { BankingInfrastructureHub } from './banking/BankingInfrastructureHub';
import { XmlBankingPayloadValidatorHub } from './banking/XmlBankingPayloadValidatorHub';
import { ClosedLoopBankingSuite } from './banking/ClosedLoopBankingSuite';
import { ApexBankingCoreSuite } from './banking/ApexBankingCoreSuite';
import { LeonardGarciaAssetFunnelSuite } from './banking/LeonardGarciaAssetFunnelSuite';

export type BankingTabType =
  | 'leonard_garcia_funnel'
  | 'apex_banking_core'
  | 'closed_loop_banking'
  | 'banking_infrastructure'
  | 'xml_validator'
  | 'overview'
  | 'agentic_nexus_ledger'
  | 'agentic_nexus'
  | 'patent_validation'
  | 'google_nexus'
  | 'ip_collateral'
  | 'interbank_diagnostics'
  | 'treasury'
  | 'lending'
  | 'fx'
  | 'rdc'
  | 'escrow'
  | 'statements'
  | 'compliance'
  | 'portfolio'
  | 'accounts'
  | 'transfers'
  | 'stripe'
  | 'cards'
  | 'analytics'
  | 'bills';

interface BankingPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenBase?: () => void;
  onOpenLawyer?: () => void;
  onOpenAuditLog?: () => void;
  onOpenLamborghini?: () => void;
  onOpenCoinbasePortal?: () => void;
  onOpenJumpstrMesh?: (tab?: 'Pulse' | 'Cash' | 'Clearing' | 'IP Vault' | 'Patent' | 'Mesh') => void;
  initialTab?: BankingTabType;
}

export const BankingPanel: React.FC<BankingPanelProps> = ({
  isOpen,
  onClose,
  onOpenBase,
  onOpenLawyer,
  onOpenAuditLog,
  onOpenLamborghini,
  onOpenCoinbasePortal,
  onOpenJumpstrMesh,
  initialTab
}) => {
  const [activeTab, setActiveTab] = useState<BankingTabType>(initialTab || 'overview');
  
  // State from BankingService
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [transactions, setTransactions] = useState<BankTransaction[]>([]);
  const [cards, setCards] = useState<BankCard[]>([]);
  const [recipients, setRecipients] = useState<BankRecipient[]>([]);
  const [bills, setBills] = useState<BillPayment[]>([]);
  const [analytics, setAnalytics] = useState<FinancialAnalytics | null>(null);
  const [institutionStatus, setInstitutionStatus] = useState<FinancialInstitutionStatus | null>(null);

  // Stripe Receipts State
  const [stripeReceipts, setStripeReceipts] = useState<StripeTransactionReceipt[]>([]);
  const [receiptFilter, setReceiptFilter] = useState<'all' | 'completed' | 'pending'>('all');
  const [receiptSearch, setReceiptSearch] = useState<string>('');
  const [selectedReceipt, setSelectedReceipt] = useState<StripeTransactionReceipt | null>(null);
  const [copiedReceiptId, setCopiedReceiptId] = useState<string | null>(null);
  const [copiedTxId, setCopiedTxId] = useState<string | null>(null);
  const [copiedChargeId, setCopiedChargeId] = useState<string | null>(null);

  // Filter state for transactions
  const [selectedAccountId, setSelectedAccountId] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Transfer Form State
  const [transferFrom, setTransferFrom] = useState<string>('');
  const [transferTo, setTransferTo] = useState<string>('');
  const [transferAmount, setTransferAmount] = useState<string>('');
  const [transferType, setTransferType] = useState<'internal' | 'ach' | 'wire' | 'instant_base_l2' | 'zelle'>('internal');
  const [transferMemo, setTransferMemo] = useState<string>('');
  const [customRecipient, setCustomRecipient] = useState<string>('');
  
  // Stripe Forms State
  const [stripeDepositAmount, setStripeDepositAmount] = useState<string>('5000');
  const [stripeDepositAccount, setStripeDepositAccount] = useState<string>('');
  const [stripeCardholder, setStripeCardholder] = useState<string>('LEONARD G. GARCIA');
  const [stripeCardNumber, setStripeCardNumber] = useState<string>('4242 •••• •••• 4242');
  const [stripeExp, setStripeExp] = useState<string>('12/28');
  const [stripeCvc, setStripeCvc] = useState<string>('884');
  const [isProcessingStripe, setIsProcessingStripe] = useState<boolean>(false);

  // Stripe Payout State
  const [stripePayoutAmount, setStripePayoutAmount] = useState<string>('2500');
  const [stripePayoutAccount, setStripePayoutAccount] = useState<string>('');
  const [stripePayoutRecipient, setStripePayoutRecipient] = useState<string>('Leonard Garcia');
  const [stripePayoutRouting, setStripePayoutRouting] = useState<string>('121000358');
  const [stripePayoutBankNum, setStripePayoutBankNum] = useState<string>('948201948291');
  const [isProcessingPayout, setIsProcessingPayout] = useState<boolean>(false);

  // Check Deposit Modal / Form
  const [isDepositOpen, setIsDepositOpen] = useState<boolean>(false);
  const [isFedwireOpen, setIsFedwireOpen] = useState<boolean>(false);
  const [depositAccount, setDepositAccount] = useState<string>('');
  const [depositAmount, setDepositAmount] = useState<string>('');
  const [checkNumber, setCheckNumber] = useState<string>('');

  // New Virtual Card Modal
  const [isNewCardOpen, setIsNewCardOpen] = useState<boolean>(false);
  const [cardholderInput, setCardholderInput] = useState<string>('LEONARD G. GARCIA');
  const [cardLimitInput, setCardLimitInput] = useState<string>('10000');
  const [cardAccountSelect, setCardAccountSelect] = useState<string>('');

  // Notifications / Toast
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' | 'info' } | null>(null);

  const refreshData = async () => {
    const accs = bankingService.getAccounts();
    setAccounts(accs);
    setTransactions(bankingService.getTransactions(selectedAccountId, selectedCategory, searchQuery));
    setCards(bankingService.getCards());
    setRecipients(bankingService.getRecipients());
    setBills(bankingService.getBillPayments());
    setAnalytics(bankingService.getFinancialAnalytics());

    if (accs.length > 0) {
      if (!transferFrom) setTransferFrom(accs[0].id);
      if (!transferTo && accs.length > 1) setTransferTo(accs[1].id);
      if (!depositAccount) setDepositAccount(accs[0].id);
      if (!cardAccountSelect) setCardAccountSelect(accs[0].id);
      if (!stripeDepositAccount) setStripeDepositAccount(accs[0].id);
      if (!stripePayoutAccount) setStripePayoutAccount(accs[0].id);
    }

    try {
      const status = await bankingService.getFinancialInstitutionStatus();
      setInstitutionStatus(status);
      const receipts = await bankingService.getStripeReceipts();
      setStripeReceipts(receipts);
      await bankingService.syncWithBackend();
    } catch (e) {
      console.warn("Backend status load note:", e);
    }
  };

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  useEffect(() => {
    if (isOpen) {
      refreshData();
    }
  }, [isOpen, selectedAccountId, selectedCategory, searchQuery]);

  const showToast = (msg: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4500);
  };

  if (!isOpen) return null;

  const handleExecuteTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(transferAmount);
    if (isNaN(amt) || amt <= 0) {
      showToast('Please enter a valid positive transfer amount', 'error');
      return;
    }

    const payload: BankTransferPayload = {
      fromAccountId: transferFrom,
      toAccountId: transferTo,
      amount: amt,
      type: transferType,
      memo: transferMemo || `Transfer - ${new Date().toLocaleDateString()}`,
      recipientName: customRecipient || undefined
    };

    const res = bankingService.executeTransfer(payload);
    if (res.success) {
      showToast(res.message, 'success');
      setTransferAmount('');
      setTransferMemo('');
      setCustomRecipient('');
      refreshData();
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleDepositCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(depositAmount);
    if (isNaN(amt) || amt <= 0) {
      showToast('Enter a valid check amount', 'error');
      return;
    }
    if (!checkNumber) {
      showToast('Enter the check number', 'error');
      return;
    }
    const res = bankingService.depositCheck(depositAccount, amt, checkNumber);
    if (res.success) {
      showToast(res.message, 'success');
      setDepositAmount('');
      setCheckNumber('');
      setIsDepositOpen(false);
      refreshData();
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleToggleCard = (cardId: string) => {
    const res = bankingService.toggleCardLock(cardId);
    if (res.success) {
      showToast(`Card status updated to ${res.status.toUpperCase()}`, 'info');
      refreshData();
    }
  };

  const handleCreateVirtualCard = (e: React.FormEvent) => {
    e.preventDefault();
    const limit = parseFloat(cardLimitInput) || 5000;
    const card = bankingService.createVirtualCard(cardAccountSelect, cardholderInput, limit);
    showToast(`Virtual Card ending in ${card.last4} issued!`, 'success');
    setIsNewCardOpen(false);
    refreshData();
  };

  const handleProcessStripeDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(stripeDepositAmount);
    if (isNaN(amt) || amt <= 0) {
      showToast('Please enter a valid deposit amount', 'error');
      return;
    }

    setIsProcessingStripe(true);
    try {
      const payload: StripeChargePayload = {
        amount: amt,
        currency: 'usd',
        destinationAccountId: stripeDepositAccount,
        customerEmail: 'leonardggarcia47@gmail.com',
        cardNumber: stripeCardNumber.replace(/\s/g, ''),
        expMonth: stripeExp.split('/')[0] || '12',
        expYear: stripeExp.split('/')[1] || '28',
        cvc: stripeCvc,
        description: `Stripe Direct Inbound Settlement into ${accounts.find(a => a.id === stripeDepositAccount)?.name || 'Reserve'}`
      };

      const res = await bankingService.processStripeCharge(payload);
      showToast(res.message, 'success');
      refreshData();
    } catch (err: any) {
      showToast(err.message || 'Stripe deposit failed', 'error');
    } finally {
      setIsProcessingStripe(false);
    }
  };

  const handleProcessStripePayout = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(stripePayoutAmount);
    if (isNaN(amt) || amt <= 0) {
      showToast('Please enter a valid payout amount', 'error');
      return;
    }

    if (!stripePayoutRecipient || !stripePayoutRouting || !stripePayoutBankNum) {
      showToast('Please complete all recipient banking details', 'error');
      return;
    }

    setIsProcessingPayout(true);
    try {
      const payload: StripePayoutPayload = {
        amount: amt,
        sourceAccountId: stripePayoutAccount,
        destinationBankRouting: stripePayoutRouting,
        destinationBankAccount: stripePayoutBankNum,
        recipientName: stripePayoutRecipient,
        statementDescriptor: 'FIRST RESERVE PAYOUT'
      };

      const res = await bankingService.createStripePayout(payload);
      showToast(res.message, 'success');
      refreshData();
    } catch (err: any) {
      showToast(err.message || 'Stripe payout failed', 'error');
    } finally {
      setIsProcessingPayout(false);
    }
  };

  const handleExportCsv = () => {
    const csvData = bankingService.exportTransactionsToCsv();
    const blob = new Blob([csvData], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `banking_ledger_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported complete banking ledger to CSV', 'success');
  };

  const totalLiquid = accounts.reduce((acc, a) => a.balance > 0 ? acc + a.balance : acc, 0);
  const totalDebt = accounts.reduce((acc, a) => a.balance < 0 ? acc + Math.abs(a.balance) : acc, 0);
  const netWorth = totalLiquid - totalDebt;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/80 backdrop-blur-md animate-fade-in font-sans">
      <div className="relative w-full max-w-6xl h-[92vh] bg-[#0c0d14] border border-[#23263b] rounded-3xl shadow-2xl flex flex-col overflow-hidden text-zinc-100">
        
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#23263b] bg-[#121420]/90">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white shadow-lg shadow-emerald-900/30">
              <span className="material-symbols-outlined text-[24px]">account_balance</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white tracking-wide">First Reserve Private & Commercial Bank</h2>
                <span className="px-2 py-0.5 text-[11px] font-mono font-semibold rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  FDIC & SIPC Insured
                </span>
                <span className="px-2 py-0.5 text-[11px] font-mono font-semibold rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/30">
                  Base L2 Gateway
                </span>
              </div>
              <p className="text-xs text-zinc-400">Institutional Wealth Management • Multi-Currency • Real-time Web3 Settlement</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setActiveTab('leonard_garcia_funnel')}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-400 text-zinc-950 text-xs font-black rounded-xl transition shadow-lg shadow-amber-500/30 cursor-pointer animate-pulse"
              title="Leonard Garcia Asset Funnel & Connected Base Wallets"
            >
              <span className="material-symbols-outlined text-[16px]">filter_alt</span>
              Asset Funnel & Wallets
            </button>
            <button
              onClick={() => setActiveTab('banking_infrastructure')}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white text-xs font-bold rounded-xl transition shadow-lg shadow-cyan-900/30 cursor-pointer"
              title="Connect All Banking Rails & Manage EVM Infrastructure"
            >
              <span className="material-symbols-outlined text-[16px]">hub</span>
              Infrastructure & Connect All
            </button>
            {onOpenJumpstrMesh && (
              <button
                onClick={() => {
                  onClose();
                  onOpenJumpstrMesh('Mesh');
                }}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold rounded-xl transition shadow-lg shadow-cyan-900/30 cursor-pointer"
                title="Jumpstr Institution Mesh (23 Nodes: FRBNY, CHIPS, DTCC, USPTO, Canton)"
              >
                <span className="material-symbols-outlined text-[16px]">hub</span>
                Jumpstr Mesh OS
              </button>
            )}
            {onOpenBase && (
              <button
                onClick={() => {
                  onClose();
                  onOpenBase();
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-blue-600/30 to-cyan-600/30 hover:from-blue-600/40 hover:to-cyan-600/40 border border-blue-500/50 text-blue-300 text-xs font-semibold rounded-xl transition shadow cursor-pointer"
                title="Open Base Network Web3 Hub & DEX"
              >
                <span className="material-symbols-outlined text-[16px]">currency_exchange</span>
                Base Web3 Hub
              </button>
            )}
            {onOpenLawyer && (
              <button
                onClick={() => {
                  onClose();
                  onOpenLawyer();
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-600/30 to-yellow-600/30 hover:from-amber-600/40 hover:to-yellow-600/40 border border-amber-500/50 text-amber-300 text-xs font-semibold rounded-xl transition shadow cursor-pointer"
                title="Open AI Legal Counsel & Real-time Law Dictionary"
              >
                <span className="material-symbols-outlined text-[16px]">gavel</span>
                Legal Counsel & Dictionary
              </button>
            )}
            <button
              onClick={() => setIsFedwireOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-emerald-600/30 to-teal-600/30 hover:from-emerald-600/40 hover:to-teal-600/40 border border-emerald-500/50 text-emerald-300 text-xs font-semibold rounded-xl transition shadow"
            >
              <span className="material-symbols-outlined text-[16px]">account_balance</span>
              Fedwire® RTGS
            </button>
            <button
              onClick={() => setIsDepositOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1c1f30] hover:bg-[#282c44] border border-[#2f334d] text-zinc-200 text-xs font-semibold rounded-xl transition shadow"
            >
              <span className="material-symbols-outlined text-[16px]">qr_code_scanner</span>
              Deposit Check
            </button>
            <button
              onClick={handleExportCsv}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1c1f30] hover:bg-[#282c44] border border-[#2f334d] text-zinc-200 text-xs font-semibold rounded-xl transition shadow"
            >
              <span className="material-symbols-outlined text-[16px]">download</span>
              Export CSV
            </button>
            <button
              onClick={onClose}
              className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#1c1f30] hover:bg-[#2f334d] text-zinc-400 hover:text-white transition"
              title="Close Banking Portal"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center px-6 border-b border-[#23263b] bg-[#0e1019] gap-2 overflow-x-auto py-2 custom-scrollbar">
          {[
            { id: 'leonard_garcia_funnel', label: 'Leonard Garcia Funnel & Wallets', icon: 'account_balance_wallet', highlight: true },
            { id: 'apex_banking_core', label: 'Apex Quantum Core & RTGS Engine', icon: 'bolt', highlight: true },
            { id: 'closed_loop_banking', label: 'Closed-Loop Institutional Banking', icon: 'security', highlight: true },
            { id: 'banking_infrastructure', label: '12-Rail Infrastructure & Solidity', icon: 'hub', highlight: true },
            { id: 'xml_validator', label: 'ISO 20022 XML Validator & RTGS', icon: 'data_object', highlight: true },
            { id: 'overview', label: 'Overview', icon: 'dashboard' },
            { id: 'agentic_nexus_ledger', label: 'Agentic Nexus D3 Ledger', icon: 'account_tree', highlight: true },
            { id: 'agentic_nexus', label: 'Agentic Nexus Clearing', icon: 'alt_route', highlight: true },
            { id: 'patent_validation', label: 'USPTO Patent Validation Engine', icon: 'verified_user', highlight: true },
            { id: 'google_nexus', label: 'Google & Nexus Brain', icon: 'hub', highlight: true },
            { id: 'ip_collateral', label: 'IP Collateral & Lending', icon: 'verified_user', highlight: true },
            { id: 'interbank_diagnostics', label: 'Interbank & Diagnostics', icon: 'network_check', highlight: true },
            { id: 'treasury', label: 'Treasury & ISO 20022', icon: 'account_tree' },
            { id: 'lending', label: 'Commercial Lending & Margin', icon: 'monetization_on' },
            { id: 'fx', label: 'Multi-Currency FX', icon: 'currency_exchange' },
            { id: 'rdc', label: 'Remote Checks & Cashier', icon: 'document_scanner' },
            { id: 'escrow', label: 'Escrow & Letters of Credit', icon: 'lock_person' },
            { id: 'statements', label: 'Proof of Funds (POF)', icon: 'verified' },
            { id: 'compliance', label: 'Compliance & OFAC', icon: 'policy' },
            { id: 'portfolio', label: 'Base L2 Vaults', icon: 'pie_chart' },
            { id: 'accounts', label: 'All Accounts', icon: 'wallet' },
            { id: 'transfers', label: 'Wire & Instant', icon: 'sync_alt' },
            { id: 'stripe', label: 'Stripe Gateway', icon: 'payments' },
            { id: 'cards', label: 'Cards', icon: 'credit_card' },
            { id: 'analytics', label: 'Analytics', icon: 'monitoring' },
            { id: 'bills', label: 'Bill Pay', icon: 'receipt_long' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl transition whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? (tab.highlight
                      ? 'bg-gradient-to-r from-cyan-600/30 via-indigo-600/30 to-purple-600/30 text-cyan-300 border border-cyan-500/50 shadow-md ring-1 ring-cyan-500/30'
                      : 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/40 shadow-sm')
                  : (tab.highlight
                      ? 'text-cyan-400/90 bg-cyan-950/30 border border-cyan-500/30 hover:bg-cyan-950/50 hover:text-cyan-300'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#161826]')
              }`}
            >
              <span className={`material-symbols-outlined text-[18px] ${tab.highlight ? 'text-cyan-400 animate-pulse' : ''}`}>{tab.icon}</span>
              {tab.label}
              {tab.highlight && (
                <span className="ml-0.5 px-1.5 py-0.2 text-[9px] font-mono font-black uppercase rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  New
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Toast Alert */}
        {toast && (
          <div className={`mx-6 mt-4 p-3 rounded-xl border flex items-center gap-3 text-xs font-medium animate-slide-down ${
            toast.type === 'success' ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300' :
            toast.type === 'error' ? 'bg-rose-950/70 border-rose-500/50 text-rose-300' :
            'bg-blue-950/70 border-blue-500/50 text-blue-300'
          }`}>
            <span className="material-symbols-outlined text-[18px]">
              {toast.type === 'success' ? 'check_circle' : toast.type === 'error' ? 'error' : 'info'}
            </span>
            <span>{toast.msg}</span>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          
          {/* TAB: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Financial Hero Metric Grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-5 bg-gradient-to-br from-[#151829] to-[#0f111d] border border-[#272b44] rounded-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10 text-emerald-400">
                    <span className="material-symbols-outlined text-[64px]">account_balance</span>
                  </div>
                  <span className="text-xs text-zinc-400 font-mono block mb-1">TOTAL NET WORTH</span>
                  <div className="text-2xl font-black text-white font-mono tracking-tight">
                    ${netWorth.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <div className="flex items-center gap-1 mt-2 text-[11px] text-emerald-400 font-medium">
                    <span className="material-symbols-outlined text-[14px]">trending_up</span>
                    +$18,500.00 this month (+1.28%)
                  </div>
                </div>

                <div className="p-5 bg-gradient-to-br from-[#151829] to-[#0f111d] border border-[#272b44] rounded-2xl">
                  <span className="text-xs text-zinc-400 font-mono block mb-1">TOTAL LIQUID CAPITAL</span>
                  <div className="text-2xl font-bold text-emerald-400 font-mono tracking-tight">
                    ${totalLiquid.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <div className="flex items-center gap-1 mt-2 text-[11px] text-zinc-400">
                    <span>Across 4 Active Reserve Accounts</span>
                  </div>
                </div>

                <div
                  onClick={() => setActiveTab('portfolio')}
                  className="p-5 bg-gradient-to-br from-[#151829] to-[#0f111d] border border-[#272b44] hover:border-cyan-500/50 rounded-2xl cursor-pointer transition group"
                  title="Click to view live Base token holdings"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-400 font-mono block mb-1">BASE L2 ASSETS (VAULT)</span>
                    <span className="material-symbols-outlined text-xs text-cyan-400 opacity-0 group-hover:opacity-100 transition">arrow_forward</span>
                  </div>
                  <div className="text-2xl font-bold text-cyan-400 font-mono tracking-tight">
                    $412,840.50
                  </div>
                  <div className="flex items-center gap-1 mt-2 text-[11px] text-cyan-300 font-medium">
                    <span>View Live On-Chain Tokens →</span>
                  </div>
                </div>

                <div className="p-5 bg-gradient-to-br from-[#151829] to-[#0f111d] border border-[#272b44] rounded-2xl">
                  <span className="text-xs text-zinc-400 font-mono block mb-1">CREDIT SCORE / STANDING</span>
                  <div className="text-2xl font-bold text-amber-400 font-mono tracking-tight">
                    812 <span className="text-xs text-zinc-400 font-normal">/ 850</span>
                  </div>
                  <div className="flex items-center gap-1 mt-2 text-[11px] text-amber-300 font-medium">
                    <span>Exceptional Tier (Top 2% Prime)</span>
                  </div>
                </div>
              </div>

              {/* Google Financial System & The Nexus Brain Partnership Spotlight Banner */}
              <div
                onClick={() => setActiveTab('google_nexus')}
                className="relative overflow-hidden p-5 rounded-2xl bg-gradient-to-r from-[#0c1428] via-[#101830] to-[#1c122e] border border-cyan-500/40 hover:border-cyan-400/80 transition-all cursor-pointer group shadow-xl"
              >
                <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-cyan-500/10 via-purple-500/10 to-transparent pointer-events-none" />
                <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-purple-600 p-0.5 flex items-center justify-center shadow-lg shadow-cyan-900/30">
                      <div className="w-full h-full bg-[#0a0d1a] rounded-[10px] flex items-center justify-center">
                        <span className="material-symbols-outlined text-2xl text-cyan-400 group-hover:scale-110 transition-transform">hub</span>
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                          Google Financial System × The Nexus Brain Partnership Branch
                        </h3>
                        <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                          Active $5.43B Facility
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Autonomous Neural Liquidity Matrix, Cloud Spanner Global Ledgers & Quantum-Resistant Settlement Bridge.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-400 group-hover:translate-x-1 transition-transform">
                    <span>Open Partnership Core</span>
                    <span className="material-symbols-outlined text-sm">arrow_forward</span>
                  </div>
                </div>
              </div>

              {/* Account Quick Cards Carousel */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Your Treasury Accounts</h3>
                  <button onClick={() => setActiveTab('accounts')} className="text-xs text-emerald-400 hover:underline">
                    View Full Account Details & Routing &rarr;
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {accounts.slice(0, 3).map(acc => (
                    <div
                      key={acc.id}
                      className="p-5 bg-[#121422] border border-[#252840] hover:border-emerald-500/50 rounded-2xl transition cursor-pointer group shadow-lg"
                      onClick={() => {
                        setSelectedAccountId(acc.id);
                        setActiveTab('accounts');
                      }}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${acc.color} flex items-center justify-center text-white text-xs`}>
                            <span className="material-symbols-outlined text-[16px]">{acc.icon}</span>
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-white group-hover:text-emerald-400 transition">{acc.name}</h4>
                            <p className="text-[10px] text-zinc-400 font-mono">{acc.displayNumber}</p>
                          </div>
                        </div>
                        {acc.apy && (
                          <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-md text-[10px] font-mono font-bold">
                            {acc.apy}% APY
                          </span>
                        )}
                      </div>
                      <div className="mt-2">
                        <span className="text-[10px] text-zinc-400 uppercase font-mono">Available Balance</span>
                        <div className="text-xl font-bold text-white font-mono mt-0.5">
                          ${(acc.availableBalance ?? acc.balance ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Transactions Ledger */}
              <div className="bg-[#121422] border border-[#252840] rounded-2xl p-5 shadow-lg">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Live Transaction Activity</h3>
                    <p className="text-xs text-zinc-400">Real-time ledger updates across ACH, Fedwire, and Base Network L2</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Search transactions..."
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      className="px-3 py-1.5 bg-[#0c0d14] border border-[#23263b] text-xs rounded-xl text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#23263b] text-zinc-400 font-mono text-[11px]">
                        <th className="pb-3">DATE / TIME</th>
                        <th className="pb-3">DESCRIPTION / COUNTERPARTY</th>
                        <th className="pb-3">ACCOUNT</th>
                        <th className="pb-3">CHANNEL</th>
                        <th className="pb-3 text-right">AMOUNT</th>
                        <th className="pb-3 text-center">STATUS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1b1e2e]">
                      {transactions.slice(0, 6).map(tx => (
                        <tr key={tx.id} className="hover:bg-[#161928] transition group">
                          <td className="py-3 font-mono text-zinc-400 text-[11px] whitespace-nowrap">
                            {tx.date}
                          </td>
                          <td className="py-3">
                            <div className="font-semibold text-white group-hover:text-emerald-300 transition">
                              {tx.description}
                            </div>
                            <div className="text-[10px] text-zinc-400 font-mono">
                              {tx.counterparty} • Ref: {tx.referenceNumber}
                              {tx.txHash && (
                                <span className="ml-1 text-blue-400 font-mono">
                                  [Base: {tx.txHash.slice(0, 10)}...]
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 text-zinc-300 font-medium whitespace-nowrap">
                            {tx.accountName}
                          </td>
                          <td className="py-3 font-mono text-[11px] text-zinc-400">
                            <span className="px-2 py-0.5 bg-[#1a1d2e] rounded border border-[#272b44]">
                              {tx.type}
                            </span>
                          </td>
                          <td className={`py-3 text-right font-bold font-mono text-sm ${
                            (tx.amount || 0) > 0 ? 'text-emerald-400' : 'text-zinc-200'
                          }`}>
                            {(tx.amount || 0) > 0 ? `+$${(tx.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}` : `-$${Math.abs(tx.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
                          </td>
                          <td className="py-3 text-center">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                              {tx.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB: CRYPTO PORTFOLIO */}
          {activeTab === 'portfolio' && (
            <CryptoPortfolioView
              onShowToast={showToast}
              onOpenBasePanel={onOpenBase}
              onOpenCoinbasePortal={onOpenCoinbasePortal}
            />
          )}

          {/* TAB: ACCOUNTS */}
          {activeTab === 'accounts' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {accounts.map(acc => (
                  <div key={acc.id} className="p-6 bg-[#121422] border border-[#252840] rounded-2xl space-y-4 shadow-lg">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${acc.color} flex items-center justify-center text-white shadow-lg`}>
                          <span className="material-symbols-outlined text-[24px]">{acc.icon}</span>
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-white">{acc.name}</h3>
                          <p className="text-xs text-zinc-400">{acc.institution}</p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 text-[11px] font-mono font-bold rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                        {acc.status.toUpperCase()}
                      </span>
                    </div>

                    <div className="p-4 bg-[#0a0b12] border border-[#1e2133] rounded-xl grid grid-cols-2 gap-3 font-mono text-xs">
                      <div>
                        <span className="text-[10px] text-zinc-500 block">ACCOUNT NUMBER</span>
                        <span className="text-zinc-200 font-semibold">{acc.accountNumber}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-zinc-500 block">ROUTING / CHAIN ID</span>
                        <span className="text-zinc-200 font-semibold">{acc.routingNumber}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-zinc-500 block">SWIFT / BIC</span>
                        <span className="text-zinc-200 font-semibold">{acc.swiftBic}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-zinc-500 block">IBAN</span>
                        <span className="text-zinc-200 font-semibold truncate block" title={acc.iban}>{acc.iban}</span>
                      </div>
                    </div>

                    <div className="flex items-end justify-between pt-2 border-t border-[#1e2133]">
                      <div>
                        <span className="text-xs text-zinc-400 block font-mono">AVAILABLE LIQUID BALANCE</span>
                        <div className="text-2xl font-black text-white font-mono mt-0.5">
                          ${(acc.availableBalance ?? acc.balance ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                      </div>
                      {acc.interestEarnedYtd != null && acc.interestEarnedYtd > 0 && (
                        <div className="text-right">
                          <span className="text-[10px] text-zinc-500 block font-mono">INTEREST YTD</span>
                          <span className="text-xs text-emerald-400 font-mono font-bold">
                            +${(acc.interestEarnedYtd || 0).toLocaleString()}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: TRANSFERS */}
          {activeTab === 'transfers' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 p-6 bg-[#121422] border border-[#252840] rounded-2xl shadow-lg space-y-5">
                <div>
                  <h3 className="text-base font-bold text-white">Execute Fund Transfer & Wire</h3>
                  <p className="text-xs text-zinc-400">Transfer funds between internal accounts, ACH to external banks, Fedwire, or Instant Base L2 On-chain</p>
                </div>

                <form onSubmit={handleExecuteTransfer} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1.5">FROM ACCOUNT</label>
                      <select
                        value={transferFrom}
                        onChange={e => setTransferFrom(e.target.value)}
                        className="w-full px-3 py-2 bg-[#0c0d14] border border-[#23263b] rounded-xl text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
                      >
                        {accounts.map(a => (
                          <option key={a.id} value={a.id}>
                            {a.name} (${(a.availableBalance ?? a.balance ?? 0).toLocaleString()})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1.5">TRANSFER CHANNEL</label>
                      <select
                        value={transferType}
                        onChange={e => setTransferType(e.target.value as any)}
                        className="w-full px-3 py-2 bg-[#0c0d14] border border-[#23263b] rounded-xl text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
                      >
                        <option value="internal">Internal Account Transfer (Instant / Free)</option>
                        <option value="ach">ACH Standard Direct Transfer (1-2 Days)</option>
                        <option value="wire">Fedwire Express Wire Transfer (Same-day)</option>
                        <option value="instant_base_l2">Instant Base L2 Web3 On-Chain Settlement (3 sec)</option>
                        <option value="zelle">Zelle Instant P2P Payment</option>
                      </select>
                    </div>
                  </div>

                  {transferType === 'internal' ? (
                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1.5">TO INTERNAL ACCOUNT</label>
                      <select
                        value={transferTo}
                        onChange={e => setTransferTo(e.target.value)}
                        className="w-full px-3 py-2 bg-[#0c0d14] border border-[#23263b] rounded-xl text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
                      >
                        {accounts.filter(a => a.id !== transferFrom).map(a => (
                          <option key={a.id} value={a.id}>
                            {a.name} ({a.displayNumber})
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1.5">
                        {transferType === 'instant_base_l2' ? 'BASE L2 RECIPIENT ADDRESS / VAULT' : (transferType === 'zelle' ? 'ZELLE EMAIL / PHONE NUMBER' : 'RECIPIENT NAME & ROUTING')}
                      </label>
                      <input
                        type="text"
                        placeholder={transferType === 'instant_base_l2' ? '0x89b142ef57b856c803e108849b29188820c0f99a' : (transferType === 'zelle' ? 'leonardggarcia47@gmail.com' : 'Apex Quantum Technologies (Routing: 121000358)')}
                        value={customRecipient}
                        onChange={e => setCustomRecipient(e.target.value)}
                        className="w-full px-3 py-2 bg-[#0c0d14] border border-[#23263b] rounded-xl text-xs text-zinc-200 focus:outline-none focus:border-emerald-500 font-mono"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1.5">AMOUNT (USD)</label>
                      <div className="relative">
                        <span className="absolute left-3 top-2 text-zinc-500 text-xs font-mono">$</span>
                        <input
                          type="number"
                          step="0.01"
                          placeholder="5000.00"
                          value={transferAmount}
                          onChange={e => setTransferAmount(e.target.value)}
                          className="w-full pl-7 pr-3 py-2 bg-[#0c0d14] border border-[#23263b] rounded-xl text-xs text-zinc-200 font-mono focus:outline-none focus:border-emerald-500"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-mono text-zinc-400 block mb-1.5">MEMO / REFERENCE</label>
                      <input
                        type="text"
                        placeholder="Investment allocation / Advisory payout"
                        value={transferMemo}
                        onChange={e => setTransferMemo(e.target.value)}
                        className="w-full px-3 py-2 bg-[#0c0d14] border border-[#23263b] rounded-xl text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      type="submit"
                      className="flex-1 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-900/30 transition flex items-center justify-center gap-2"
                    >
                      <span className="material-symbols-outlined text-[18px]">send</span>
                      Authorize & Execute Transfer
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsFedwireOpen(true)}
                      className="py-3 px-4 bg-[#1b1f33] hover:bg-[#252b47] border border-emerald-500/40 text-emerald-300 font-bold text-xs rounded-xl transition flex items-center justify-center gap-2"
                    >
                      <span className="material-symbols-outlined text-[18px]">account_balance</span>
                      Open Fedwire® Terminal
                    </button>
                  </div>
                </form>
              </div>

              {/* Saved Contacts & Recipients */}
              <div className="p-6 bg-[#121422] border border-[#252840] rounded-2xl shadow-lg space-y-4">
                <h3 className="text-sm font-bold text-white uppercase font-mono tracking-wider">Verified Recipients</h3>
                <div className="space-y-3">
                  {recipients.map(rcp => (
                    <div
                      key={rcp.id}
                      onClick={() => {
                        setTransferType(rcp.type === 'crypto_vault' ? 'instant_base_l2' : (rcp.zelleHandle ? 'zelle' : 'ach'));
                        setCustomRecipient(rcp.baseL2Address || rcp.zelleHandle || `${rcp.name} (${rcp.accountNumber})`);
                      }}
                      className="p-3 bg-[#0a0b12] border border-[#1e2133] hover:border-emerald-500/50 rounded-xl cursor-pointer transition"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">{rcp.name}</span>
                        <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                          {rcp.type.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-400 mt-1">{rcp.bankName}</p>
                      <p className="text-[10px] text-zinc-500 font-mono mt-0.5">
                        {rcp.zelleHandle || rcp.baseL2Address || `Acct: ${rcp.accountNumber}`}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: CARDS */}
          {activeTab === 'cards' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">Your Commercial & Personal Cards</h3>
                  <p className="text-xs text-zinc-400">Manage virtual tokens, physical debit cards, and metal reserve lines with instant freeze protection</p>
                </div>
                <button
                  onClick={() => setIsNewCardOpen(true)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-bold rounded-xl shadow transition"
                >
                  <span className="material-symbols-outlined text-[18px]">add_card</span>
                  Issue New Virtual Card
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {cards.map(card => (
                  <div key={card.id} className="space-y-4">
                    {/* Realistic Visual Card Mockup */}
                    <div className={`p-6 rounded-3xl bg-gradient-to-tr ${card.color} border border-white/20 shadow-2xl relative overflow-hidden text-white flex flex-col justify-between h-56 transition transform hover:-translate-y-1`}>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold tracking-widest text-zinc-300 uppercase">
                          {card.brand}
                        </span>
                        <span className="material-symbols-outlined text-[28px] opacity-80">contactless</span>
                      </div>

                      <div className="font-mono text-lg tracking-widest font-bold my-auto drop-shadow">
                        {card.status === 'locked' ? '•••• •••• •••• ' + card.last4 : card.cardNumber}
                      </div>

                      <div className="flex items-end justify-between font-mono text-xs">
                        <div>
                          <span className="text-[9px] text-zinc-400 block tracking-wider uppercase">CARDHOLDER</span>
                          <span className="font-bold tracking-wide">{card.cardholderName}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[9px] text-zinc-400 block tracking-wider uppercase">EXPIRES</span>
                          <span className="font-bold">{card.expMonth}/{card.expYear}</span>
                        </div>
                      </div>
                    </div>

                    {/* Card Controls Panel */}
                    <div className="p-4 bg-[#121422] border border-[#252840] rounded-2xl space-y-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-400">Card Status</span>
                        <span className={`px-2 py-0.5 rounded-full font-mono font-bold text-[10px] ${
                          card.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                        }`}>
                          {card.status.toUpperCase()}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-zinc-400">Monthly Spend / Limit</span>
                        <span className="font-mono text-zinc-200">
                          ${(card.spentThisMonth ?? 0).toLocaleString()} / ${(card.spendingLimit ?? 0).toLocaleString()}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-[#1e2133]">
                        <button
                          onClick={() => handleToggleCard(card.id)}
                          className={`flex-1 py-1.5 rounded-xl font-semibold text-xs transition flex items-center justify-center gap-1 ${
                            card.status === 'active'
                              ? 'bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30'
                              : 'bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[16px]">
                            {card.status === 'active' ? 'lock' : 'lock_open'}
                          </span>
                          {card.status === 'active' ? 'Freeze Card' : 'Unfreeze Card'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: ANALYTICS */}
          {activeTab === 'analytics' && analytics && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-5 bg-[#121422] border border-[#252840] rounded-2xl">
                  <span className="text-xs text-zinc-400 font-mono block mb-1">MONTHLY INFLOW</span>
                  <div className="text-2xl font-bold text-emerald-400 font-mono">
                    +${(analytics.monthlyInflow ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </div>
                </div>
                <div className="p-5 bg-[#121422] border border-[#252840] rounded-2xl">
                  <span className="text-xs text-zinc-400 font-mono block mb-1">MONTHLY OUTFLOW</span>
                  <div className="text-2xl font-bold text-rose-400 font-mono">
                    -${(analytics.monthlyOutflow ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </div>
                </div>
                <div className="p-5 bg-[#121422] border border-[#252840] rounded-2xl">
                  <span className="text-xs text-zinc-400 font-mono block mb-1">SAVINGS RATE</span>
                  <div className="text-2xl font-bold text-blue-400 font-mono">
                    {(analytics.savingsRatePercent ?? 0).toFixed(1)}%
                  </div>
                </div>
              </div>

              {/* FX & Web3 Live Rates */}
              <div className="p-5 bg-[#121422] border border-[#252840] rounded-2xl">
                <h3 className="text-sm font-bold text-white font-mono uppercase mb-3">Live FX & Currency Exchange Rates</h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {analytics.fxRates.map((fx, i) => (
                    <div key={i} className="p-3 bg-[#0a0b12] border border-[#1e2133] rounded-xl font-mono">
                      <span className="text-[10px] text-zinc-400 block">{fx.pair}</span>
                      <div className="text-sm font-bold text-white mt-0.5">{fx.rate}</div>
                      <span className={`text-[10px] ${fx.change24h >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {fx.change24h >= 0 ? `+${fx.change24h}%` : `${fx.change24h}%`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: BILLS */}
          {activeTab === 'bills' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">Scheduled Bills & AutoPay</h3>
                  <p className="text-xs text-zinc-400">Automated recurring utility and service disbursements</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {bills.map(bill => (
                  <div key={bill.id} className="p-5 bg-[#121422] border border-[#252840] rounded-2xl space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-white">{bill.billerName}</h4>
                        <span className="text-[10px] text-zinc-400">{bill.category}</span>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        {bill.status.toUpperCase()}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-[#1e2133] flex items-end justify-between font-mono">
                      <div>
                        <span className="text-[10px] text-zinc-500 block">AMOUNT DUE</span>
                        <span className="text-lg font-bold text-white">${bill.amountDue.toFixed(2)}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-zinc-500 block">DUE DATE</span>
                        <span className="text-xs text-zinc-300 font-semibold">{bill.dueDate}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: STRIPE & CLEARING GATEWAY */}
          {activeTab === 'stripe' && (
            <div className="space-y-6 animate-fade-in">
              {/* Institution Header Card */}
              <div className="p-6 bg-gradient-to-br from-[#131626] via-[#10121d] to-[#0a0b12] border border-[#2a2f4a] rounded-3xl relative overflow-hidden shadow-xl">
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 text-[11px] font-mono font-bold rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                        {institutionStatus?.charterId || 'FRB-FED-8453-CORP'}
                      </span>
                      <span className="px-2.5 py-1 text-[11px] font-mono font-bold rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                        FEDWIRE / RTP CLEARED
                      </span>
                      <span className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded-lg flex items-center gap-1 ${
                        institutionStatus?.stripeConnected
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      }`}>
                        <span className="material-symbols-outlined text-[14px]">bolt</span>
                        {institutionStatus?.stripeConnected ? 'STRIPE LIVE CONNECTED' : 'STRIPE GATEWAY ACTIVE'}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-white tracking-tight">
                      {institutionStatus?.institutionName || 'First Reserve Private Financial Institution'}
                    </h3>
                    <p className="text-xs text-zinc-400 max-w-2xl leading-relaxed">
                      Integrated Clearinghouse & Automated Treasury Router. Execute instant credit card merchant deposits, Stripe ACH direct debits, and automated disbursements into high-yield commercial accounts.
                    </p>
                  </div>

                  {/* Stripe Balance Box */}
                  <div className="p-4 bg-[#0a0b12] border border-[#22263d] rounded-2xl font-mono min-w-[240px]">
                    <div className="flex items-center justify-between text-xs text-zinc-400 mb-1">
                      <span>STRIPE CLEARING BALANCE</span>
                      <span className="text-[10px] text-purple-400 font-bold">USD</span>
                    </div>
                    <div className="text-2xl font-black text-white">
                      ${(institutionStatus?.stripeBalance?.available ?? 148500.00).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-zinc-400 mt-2 pt-2 border-t border-[#1c1f33]">
                      <span>Pending Settlement:</span>
                      <span className="text-amber-400 font-bold">
                        ${(institutionStatus?.stripeBalance?.pending ?? 8240.00).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Supported Rails Pills */}
                <div className="mt-6 pt-4 border-t border-[#1e2238] flex flex-wrap items-center gap-2">
                  <span className="text-[11px] text-zinc-400 font-medium mr-2">Institutional Rails:</span>
                  {(institutionStatus?.supportedRails || [
                    "Stripe Card Clearing (Visa / MC / Amex)",
                    "Stripe ACH Direct Debit & Instant Payouts",
                    "Fedwire Direct Routing",
                    "The Clearing House RTP",
                    "Base L2 Smart Vault Settlement"
                  ]).map((rail, idx) => (
                    <span key={idx} className="px-2.5 py-1 bg-[#181c2e] border border-[#2b304f] rounded-lg text-[11px] text-zinc-300 font-mono">
                      {rail}
                    </span>
                  ))}
                </div>
              </div>

              {/* Two-Column Execution Grid: Inbound Deposit & Outbound Payout */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* 1. Stripe Inbound Card / ACH Deposit */}
                <div className="p-6 bg-[#121422] border border-[#252840] rounded-3xl space-y-4 shadow-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                        <span className="material-symbols-outlined text-[20px]">credit_card</span>
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">Stripe Inbound Merchant Deposit</h4>
                        <p className="text-[11px] text-zinc-400">Instant credit card or bank debit to reserve account</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                      INSTANT SETTLE
                    </span>
                  </div>

                  <form onSubmit={handleProcessStripeDeposit} className="space-y-4 pt-2">
                    <div>
                      <label className="text-xs text-zinc-400 block mb-1">DESTINATION RESERVE ACCOUNT</label>
                      <select
                        value={stripeDepositAccount}
                        onChange={e => setStripeDepositAccount(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 focus:outline-none focus:border-purple-500"
                      >
                        {accounts.map(a => (
                          <option key={a.id} value={a.id}>
                            {a.name} (${(a.balance ?? a.availableBalance ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs text-zinc-400 block mb-1">DEPOSIT AMOUNT (USD)</label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-2.5 text-zinc-500 font-mono text-xs">$</span>
                        <input
                          type="number"
                          step="0.01"
                          placeholder="5000.00"
                          value={stripeDepositAmount}
                          onChange={e => setStripeDepositAmount(e.target.value)}
                          className="w-full pl-8 pr-3.5 py-2.5 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 font-mono focus:outline-none focus:border-purple-500"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-zinc-400 block mb-1">CARDHOLDER NAME</label>
                        <input
                          type="text"
                          value={stripeCardholder}
                          onChange={e => setStripeCardholder(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 font-mono uppercase focus:outline-none focus:border-purple-500"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-xs text-zinc-400 block mb-1">CARD / ACCOUNT NUMBER</label>
                        <input
                          type="text"
                          value={stripeCardNumber}
                          onChange={e => setStripeCardNumber(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 font-mono focus:outline-none focus:border-purple-500"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-zinc-400 block mb-1">EXPIRY (MM/YY)</label>
                        <input
                          type="text"
                          value={stripeExp}
                          onChange={e => setStripeExp(e.target.value)}
                          placeholder="12/28"
                          className="w-full px-3.5 py-2.5 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 font-mono focus:outline-none focus:border-purple-500"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-xs text-zinc-400 block mb-1">CVC / SECURITY CODE</label>
                        <input
                          type="password"
                          value={stripeCvc}
                          onChange={e => setStripeCvc(e.target.value)}
                          placeholder="•••"
                          maxLength={4}
                          className="w-full px-3.5 py-2.5 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 font-mono focus:outline-none focus:border-purple-500"
                          required
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isProcessingStripe}
                      className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-900/20 transition flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isProcessingStripe ? (
                        <>
                          <span className="material-symbols-outlined text-[16px] animate-spin">progress_activity</span>
                          Authorizing Stripe Gateway...
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined text-[16px]">lock</span>
                          Process Stripe Deposit (${parseFloat(stripeDepositAmount || '0').toLocaleString('en-US', { minimumFractionDigits: 2 })})
                        </>
                      )}
                    </button>
                  </form>
                </div>

                {/* 2. Stripe Outward Payout & Bank Disbursement */}
                <div className="p-6 bg-[#121422] border border-[#252840] rounded-3xl space-y-4 shadow-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                        <span className="material-symbols-outlined text-[20px]">account_balance</span>
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">Stripe ACH Payout & Disbursement</h4>
                        <p className="text-[11px] text-zinc-400">Disburse institutional funds to external bank accounts</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/30">
                      FEDACH / RTP
                    </span>
                  </div>

                  <form onSubmit={handleProcessStripePayout} className="space-y-4 pt-2">
                    <div>
                      <label className="text-xs text-zinc-400 block mb-1">SOURCE FUNDING ACCOUNT</label>
                      <select
                        value={stripePayoutAccount}
                        onChange={e => setStripePayoutAccount(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
                      >
                        {accounts.map(a => (
                          <option key={a.id} value={a.id}>
                            {a.name} (${(a.balance ?? a.availableBalance ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-zinc-400 block mb-1">PAYOUT AMOUNT (USD)</label>
                        <div className="relative">
                          <span className="absolute left-3.5 top-2.5 text-zinc-500 font-mono text-xs">$</span>
                          <input
                            type="number"
                            step="0.01"
                            placeholder="2500.00"
                            value={stripePayoutAmount}
                            onChange={e => setStripePayoutAmount(e.target.value)}
                            className="w-full pl-8 pr-3.5 py-2.5 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 font-mono focus:outline-none focus:border-emerald-500"
                            required
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-xs text-zinc-400 block mb-1">BENEFICIARY NAME</label>
                        <input
                          type="text"
                          value={stripePayoutRecipient}
                          onChange={e => setStripePayoutRecipient(e.target.value)}
                          placeholder="e.g. Leonard Garcia"
                          className="w-full px-3.5 py-2.5 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-zinc-400 block mb-1">ROUTING NUMBER (ABA)</label>
                        <input
                          type="text"
                          value={stripePayoutRouting}
                          onChange={e => setStripePayoutRouting(e.target.value)}
                          placeholder="121000358"
                          className="w-full px-3.5 py-2.5 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 font-mono focus:outline-none focus:border-emerald-500"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-xs text-zinc-400 block mb-1">ACCOUNT NUMBER</label>
                        <input
                          type="text"
                          value={stripePayoutBankNum}
                          onChange={e => setStripePayoutBankNum(e.target.value)}
                          placeholder="948201948291"
                          className="w-full px-3.5 py-2.5 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 font-mono focus:outline-none focus:border-emerald-500"
                          required
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isProcessingPayout}
                      className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-900/20 transition flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isProcessingPayout ? (
                        <>
                          <span className="material-symbols-outlined text-[16px] animate-spin">progress_activity</span>
                          Submitting ACH Payout...
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined text-[16px]">send</span>
                          Execute Stripe Payout (${parseFloat(stripePayoutAmount || '0').toLocaleString('en-US', { minimumFractionDigits: 2 })})
                        </>
                      )}
                    </button>
                  </form>
                </div>

              </div>

              {/* Recent Stripe Transaction Receipts Section */}
              <div className="p-6 bg-[#121422] border border-[#252840] rounded-3xl space-y-6 shadow-xl">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-900/30">
                        <span className="material-symbols-outlined text-[18px]">receipt_long</span>
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-white flex items-center gap-2">
                          Recent Stripe Transaction Receipts
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/30">
                            {stripeReceipts.length} Recorded
                          </span>
                        </h4>
                        <p className="text-xs text-zinc-400">Itemized electronic payment receipts with real-time settlement lifecycle status</p>
                      </div>
                    </div>
                  </div>

                  {/* Summary Metrics */}
                  <div className="flex items-center gap-3">
                    <div className="px-3.5 py-2 bg-[#0d0f1a] border border-[#1f2238] rounded-xl text-right">
                      <div className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold">Settled Volume</div>
                      <div className="text-xs font-mono font-bold text-emerald-400">
                        ${stripeReceipts
                          .filter(r => r.status === 'completed')
                          .reduce((acc, curr) => acc + curr.amount, 0)
                          .toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </div>
                    </div>
                    <div className="px-3.5 py-2 bg-[#0d0f1a] border border-[#1f2238] rounded-xl text-right">
                      <div className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold">Pending Clearing</div>
                      <div className="text-xs font-mono font-bold text-amber-400">
                        ${stripeReceipts
                          .filter(r => r.status === 'pending')
                          .reduce((acc, curr) => acc + curr.amount, 0)
                          .toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </div>
                    </div>
                    <button
                      onClick={refreshData}
                      className="p-2.5 bg-[#1b1e30] hover:bg-[#252942] border border-[#2d3250] rounded-xl text-zinc-300 hover:text-white transition shadow"
                      title="Refresh Receipts"
                    >
                      <span className="material-symbols-outlined text-[18px]">sync</span>
                    </button>
                  </div>
                </div>

                {/* Filter and Search Bar */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
                  <div className="flex items-center gap-1.5 bg-[#0a0b12] p-1 rounded-xl border border-[#1e2133]">
                    <button
                      onClick={() => setReceiptFilter('all')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                        receiptFilter === 'all'
                          ? 'bg-[#232742] text-white shadow'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      All Receipts ({stripeReceipts.length})
                    </button>
                    <button
                      onClick={() => setReceiptFilter('completed')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                        receiptFilter === 'completed'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'text-zinc-400 hover:text-emerald-400'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                      Completed ({stripeReceipts.filter(r => r.status === 'completed').length})
                    </button>
                    <button
                      onClick={() => setReceiptFilter('pending')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                        receiptFilter === 'pending'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'text-zinc-400 hover:text-amber-400'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                      Pending ({stripeReceipts.filter(r => r.status === 'pending').length})
                    </button>
                  </div>

                  <div className="relative flex-1 max-w-xs">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 text-[16px]">
                      search
                    </span>
                    <input
                      type="text"
                      placeholder="Search receipt #, customer, email..."
                      value={receiptSearch}
                      onChange={e => setReceiptSearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-1.5 bg-[#0a0b12] border border-[#1e2133] focus:border-purple-500 rounded-xl text-xs text-zinc-200 placeholder-zinc-500 outline-none transition"
                    />
                    {receiptSearch && (
                      <button
                        onClick={() => setReceiptSearch('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                      >
                        <span className="material-symbols-outlined text-[14px]">cancel</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Receipts List */}
                <div className="divide-y divide-[#1e2133] border border-[#1e2133] rounded-2xl overflow-hidden bg-[#090b12]/80">
                  {stripeReceipts
                    .filter(r => {
                      if (receiptFilter === 'completed') return r.status === 'completed';
                      if (receiptFilter === 'pending') return r.status === 'pending';
                      return true;
                    })
                    .filter(r => {
                      if (!receiptSearch) return true;
                      const q = receiptSearch.toLowerCase();
                      return (
                        r.receiptNumber.toLowerCase().includes(q) ||
                        (r.transactionId && r.transactionId.toLowerCase().includes(q)) ||
                        (r.vendorName && r.vendorName.toLowerCase().includes(q)) ||
                        r.customerName.toLowerCase().includes(q) ||
                        r.customerEmail.toLowerCase().includes(q) ||
                        r.description.toLowerCase().includes(q) ||
                        r.paymentMethod.toLowerCase().includes(q)
                      );
                    })
                    .map(receipt => (
                      <div
                        key={receipt.id}
                        onClick={() => setSelectedReceipt(receipt)}
                        className="p-4 hover:bg-[#151829]/95 cursor-pointer transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4 group"
                      >
                        {/* Status Icon & Main Meta */}
                        <div className="flex items-start sm:items-center gap-3.5">
                          {/* Status Icon */}
                          <div className="mt-0.5 sm:mt-0">
                            {receipt.status === 'completed' ? (
                              <div
                                className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-sm group-hover:scale-105 transition-transform"
                                title="Status: Completed / Settled"
                              >
                                <span className="material-symbols-outlined text-[20px]">check_circle</span>
                              </div>
                            ) : receipt.status === 'pending' ? (
                              <div
                                className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-sm group-hover:scale-105 transition-transform"
                                title="Status: Pending Clearing"
                              >
                                <span className="material-symbols-outlined text-[20px] animate-pulse">schedule</span>
                              </div>
                            ) : (
                              <div
                                className="w-10 h-10 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shadow-sm group-hover:scale-105 transition-transform"
                                title="Status: Processing"
                              >
                                <span className="material-symbols-outlined text-[20px] animate-spin">sync</span>
                              </div>
                            )}
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-mono font-bold text-white tracking-wide group-hover:text-purple-300 transition-colors">
                                {receipt.receiptNumber}
                              </span>
                              {/* Status Badge */}
                              {receipt.status === 'completed' ? (
                                <span className="flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                                  <span className="material-symbols-outlined text-[12px]">done</span>
                                  COMPLETED
                                </span>
                              ) : (
                                <span className="flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/30">
                                  <span className="material-symbols-outlined text-[12px] animate-spin">hourglass_bottom</span>
                                  PENDING
                                </span>
                              )}

                              {/* Payment Method Badge */}
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#1e2238] text-zinc-300 border border-[#2e3455]">
                                {receipt.paymentMethod}
                              </span>

                              {/* Vendor Tag */}
                              <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-300 border border-purple-500/20">
                                {receipt.vendorName || 'Stripe Clearinghouse'}
                              </span>
                            </div>

                            <div className="text-xs text-zinc-300 font-medium">
                              {receipt.description}
                            </div>

                            <div className="text-[11px] text-zinc-400 flex items-center gap-2 flex-wrap">
                              <span className="text-zinc-300 font-medium">{receipt.customerName}</span>
                              <span>•</span>
                              <span className="text-zinc-500 font-mono">{receipt.customerEmail}</span>
                              <span>•</span>
                              <span className="text-purple-400 font-mono">
                                {receipt.date} ({new Date(receipt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Financial Amounts & Action */}
                        <div className="flex items-center justify-between md:justify-end gap-4 self-end md:self-center border-t md:border-t-0 border-[#1e2133] pt-3 md:pt-0 w-full md:w-auto">
                          <div className="text-left md:text-right font-mono">
                            <div className="text-sm font-bold text-white">
                              ${(receipt.amount ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })} <span className="text-[10px] text-zinc-500 font-normal">{(receipt.currency || 'USD').toUpperCase()}</span>
                            </div>
                            <div className="text-[10px] text-zinc-400 flex items-center md:justify-end gap-1.5">
                              <span>Fee: ${(receipt.feeAmount || receipt.fee || 0).toFixed(2)}</span>
                              <span>•</span>
                              <span className="text-emerald-400 font-semibold">Net: ${(receipt.netAmount ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5" onClick={e => e.stopPropagation()}>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(receipt.receiptNumber);
                                setCopiedReceiptId(receipt.id);
                                showToast(`Receipt # copied: ${receipt.receiptNumber}`, 'info');
                                setTimeout(() => setCopiedReceiptId(null), 2000);
                              }}
                              className="p-2 rounded-xl bg-[#181a29] hover:bg-[#232740] text-zinc-400 hover:text-zinc-200 border border-[#252840] transition"
                              title="Copy Receipt Number"
                            >
                              <span className="material-symbols-outlined text-[16px]">
                                {copiedReceiptId === receipt.id ? 'check' : 'content_copy'}
                              </span>
                            </button>

                            <button
                              onClick={() => setSelectedReceipt(receipt)}
                              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/40 text-xs font-semibold transition"
                            >
                              <span className="material-symbols-outlined text-[15px]">visibility</span>
                              Breakdown
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}

                  {stripeReceipts.length === 0 && (
                    <div className="p-8 text-center space-y-2">
                      <span className="material-symbols-outlined text-zinc-600 text-[36px]">receipt_long</span>
                      <div className="text-sm font-medium text-zinc-400">No transaction receipts available</div>
                      <p className="text-xs text-zinc-500">Initiate an inbound Stripe deposit or payout to generate electronic transaction slips</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Live Clearing Ledger */}
              <div className="p-6 bg-[#121422] border border-[#252840] rounded-3xl space-y-4 shadow-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-white">Institutional Clearinghouse Activity</h4>
                    <p className="text-[11px] text-zinc-400">Real-time Stripe and Fedwire settlements processed across network rails</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsFedwireOpen(true)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-emerald-600/20 to-teal-600/20 hover:from-emerald-600/30 hover:to-teal-600/30 border border-emerald-500/40 rounded-xl text-xs text-emerald-300 font-semibold transition"
                    >
                      <span className="material-symbols-outlined text-[16px]">account_balance</span>
                      Fedwire® Ledger
                    </button>
                    <button
                      onClick={refreshData}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1b1e30] hover:bg-[#252942] border border-[#2d3250] rounded-xl text-xs text-zinc-300 font-semibold transition"
                    >
                      <span className="material-symbols-outlined text-[16px]">sync</span>
                      Sync Network
                    </button>
                  </div>
                </div>

                <div className="divide-y divide-[#1e2133] border border-[#1e2133] rounded-2xl overflow-hidden">
                  {transactions.slice(0, 8).map(tx => (
                    <div key={tx.id} className="p-4 bg-[#0a0b12]/60 hover:bg-[#151829] transition flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold ${
                          tx.amount > 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-zinc-800 text-zinc-300'
                        }`}>
                          <span className="material-symbols-outlined text-[18px]">
                            {tx.amount > 0 ? 'arrow_downward' : 'arrow_upward'}
                          </span>
                        </div>
                        <div>
                          <div className="text-xs font-bold text-white">{tx.description}</div>
                          <div className="text-[10px] text-zinc-500 font-mono">
                            {tx.counterparty} • Ref: {tx.referenceNumber} • {tx.date}
                          </div>
                        </div>
                      </div>

                      <div className="text-right font-mono">
                        <div className={`text-xs font-bold ${(tx.amount || 0) > 0 ? 'text-emerald-400' : 'text-zinc-200'}`}>
                          {(tx.amount || 0) > 0 ? `+$${(tx.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}` : `-$${Math.abs(tx.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
                        </div>
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {(tx.status || 'completed').toUpperCase()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          {activeTab === 'bills' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white tracking-wide">Automated Bill Pay & Recurring Fiduciary Schedules</h3>
                  <p className="text-xs text-zinc-400">Manage institutional utilities, retainers, cloud infrastructure, and legal subscriptions.</p>
                </div>
              </div>
              <div className="p-6 bg-[#121420] border border-[#23263b] rounded-2xl">
                <div className="divide-y divide-[#1e2133]">
                  {bills.map(b => (
                    <div key={b.id} className="py-3 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-bold text-white">{b.billerName}</div>
                        <div className="text-[10px] text-zinc-500 font-mono">Due: {b.dueDate} • Acct: {b.accountNumber}</div>
                      </div>
                      <div className="text-right font-mono">
                        <div className="text-xs font-bold text-white">${(b.amount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded uppercase ${
                          b.status === 'paid' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                        }`}>
                          {b.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: TREASURY & ISO 20022 */}
          {activeTab === 'treasury' && (
            <TreasuryBatchView
              accounts={accounts}
              onRefresh={refreshData}
              onShowToast={showToast}
            />
          )}

          {/* TAB: COMMERCIAL LENDING & MARGIN */}
          {activeTab === 'lending' && (
            <CommercialLendingView
              accounts={accounts}
              onRefresh={refreshData}
              onShowToast={showToast}
            />
          )}

          {/* TAB: MULTI-CURRENCY GLOBAL FX */}
          {activeTab === 'fx' && (
            <MultiCurrencyFxView
              onRefresh={refreshData}
              onShowToast={showToast}
            />
          )}

          {/* TAB: REMOTE CHECK DEPOSIT & CASHIER */}
          {activeTab === 'rdc' && (
            <RemoteCheckDepositView
              accounts={accounts}
              onRefresh={refreshData}
              onShowToast={showToast}
            />
          )}

          {/* TAB: ESCROW & LETTERS OF CREDIT */}
          {activeTab === 'escrow' && (
            <EscrowAgreementsView
              accounts={accounts}
              onRefresh={refreshData}
              onShowToast={showToast}
            />
          )}

          {/* TAB: STATEMENTS & PROOF OF FUNDS (POF) */}
          {activeTab === 'statements' && (
            <ProofOfFundsView
              accounts={accounts}
              onShowToast={showToast}
            />
          )}

          {/* TAB: COMPLIANCE, OFAC & FINCEN SAR */}
          {activeTab === 'compliance' && (
            <ComplianceOfacView
              onShowToast={showToast}
            />
          )}

          {/* TAB: AGENTIC NEXUS D3 INTERBANK LEDGER */}
          {activeTab === 'agentic_nexus_ledger' && (
            <AgenticNexusLedger />
          )}

          {/* TAB: AGENTIC NEXUS CLEARING & SELF-AWARENESS DASHBOARD */}
          {activeTab === 'agentic_nexus' && (
            <AgenticNexusDashboard
              accounts={accounts}
              onRefreshParent={refreshData}
              onShowToast={showToast}
            />
          )}

          {/* TAB: USPTO PATENT VALIDATION ENGINE */}
          {activeTab === 'patent_validation' && (
            <PatentValidationEngine
              onOpenCollateralEngine={() => setActiveTab('ip_collateral')}
            />
          )}

          {/* TAB: GOOGLE FINANCIAL SYSTEM & THE NEXUS BRAIN PARTNERSHIP */}
          {activeTab === 'google_nexus' && (
            <GoogleNexusPartnershipView
              onShowToast={showToast}
              onRefreshParent={refreshData}
            />
          )}

          {/* TAB: INTELLECTUAL PROPERTY (IP) COLLATERAL & LENDING ENGINE */}
          {activeTab === 'ip_collateral' && (
            <IpCollateralEngineView
              accounts={accounts}
              onRefresh={refreshData}
              onShowToast={showToast}
            />
          )}

          {/* TAB: INTERBANK INSTITUTION NETWORK & SYSTEM DIAGNOSTICS */}
          {activeTab === 'interbank_diagnostics' && (
            <InterbankInstitutionsView
              accounts={accounts}
              onRefresh={refreshData}
              onShowToast={showToast}
            />
          )}

          {/* TAB: LEONARD GARCIA ASSET FUNNEL & CONNECTED BASE WALLETS */}
          {activeTab === 'leonard_garcia_funnel' && (
            <LeonardGarciaAssetFunnelSuite
              onRefreshData={refreshData}
              onOpenBase={onOpenBase}
            />
          )}

          {/* TAB: APEX QUANTUM BANKING CORE & NEXT-GEN FINANCIAL ENGINE */}
          {activeTab === 'apex_banking_core' && (
            <ApexBankingCoreSuite
              onOpenSolidityHub={() => setActiveTab('banking_infrastructure')}
              onOpenXmlValidator={() => setActiveTab('xml_validator')}
              onOpenClosedLoopBanking={() => setActiveTab('closed_loop_banking')}
            />
          )}

          {/* TAB: INSTITUTIONAL CLOSED-LOOP BANKING ENGINE (ZERO OUTSIDE INFRASTRUCTURE) */}
          {activeTab === 'closed_loop_banking' && (
            <ClosedLoopBankingSuite
              onShowToast={showToast}
              onOpenBase={onOpenBase}
              onOpenLawyer={onOpenLawyer}
              onOpenAuditLog={onOpenAuditLog}
              onOpenLamborghini={onOpenLamborghini}
            />
          )}

          {/* TAB: UNIVERSAL BANKING INFRASTRUCTURE & SOLIDITY HUB */}
          {activeTab === 'banking_infrastructure' && (
            <BankingInfrastructureHub
              onShowToast={showToast}
              onOpenBase={onOpenBase}
              onOpenLawyer={onOpenLawyer}
            />
          )}

          {/* TAB: ISO 20022 XML PAYLOAD VALIDATOR & RTGS GATEWAY HUB */}
          {activeTab === 'xml_validator' && (
            <XmlBankingPayloadValidatorHub
              onShowToast={showToast}
              onOpenBaseModal={onOpenBase}
            />
          )}

        </div>

        {/* Modal: Remote Check Deposit */}
        {isDepositOpen && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <div className="w-full max-w-md bg-[#121422] border border-[#2c304c] rounded-2xl p-6 space-y-4 shadow-2xl text-zinc-100">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white font-mono uppercase">Remote Check Mobile Deposit</h3>
                <button onClick={() => setIsDepositOpen(false)} className="text-zinc-400 hover:text-white">
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              <form onSubmit={handleDepositCheck} className="space-y-4">
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">DEPOSIT TO ACCOUNT</label>
                  <select
                    value={depositAccount}
                    onChange={e => setDepositAccount(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200"
                  >
                    {accounts.map(a => (
                      <option key={a.id} value={a.id}>{a.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-zinc-400 block mb-1">CHECK AMOUNT ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="2500.00"
                    value={depositAmount}
                    onChange={e => setDepositAmount(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs text-zinc-400 block mb-1">CHECK NUMBER</label>
                  <input
                    type="text"
                    placeholder="10492"
                    value={checkNumber}
                    onChange={e => setCheckNumber(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 font-mono"
                    required
                  />
                </div>

                <div className="p-3 bg-[#0a0b12] border border-[#1e2133] rounded-xl text-[11px] text-zinc-400 space-y-1">
                  <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                    <span className="material-symbols-outlined text-[14px]">verified</span>
                    Instant Mobile OCR Verification Active
                  </div>
                  <p>Funds are credited immediately upon automated cryptographic endorsement verification.</p>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow transition"
                >
                  Submit & Credit Deposit
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Create Virtual Card */}
        {isNewCardOpen && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <div className="w-full max-w-md bg-[#121422] border border-[#2c304c] rounded-2xl p-6 space-y-4 shadow-2xl text-zinc-100">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white font-mono uppercase">Issue Instant Virtual Card</h3>
                <button onClick={() => setIsNewCardOpen(false)} className="text-zinc-400 hover:text-white">
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              <form onSubmit={handleCreateVirtualCard} className="space-y-4">
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">FUNDING ACCOUNT</label>
                  <select
                    value={cardAccountSelect}
                    onChange={e => setCardAccountSelect(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200"
                  >
                    {accounts.map(a => (
                      <option key={a.id} value={a.id}>{a.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-zinc-400 block mb-1">NAME ON CARD</label>
                  <input
                    type="text"
                    value={cardholderInput}
                    onChange={e => setCardholderInput(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 uppercase font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs text-zinc-400 block mb-1">MONTHLY SPEND LIMIT ($)</label>
                  <input
                    type="number"
                    value={cardLimitInput}
                    onChange={e => setCardLimitInput(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0a0b12] border border-[#23263b] rounded-xl text-xs text-zinc-200 font-mono"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white font-bold text-xs rounded-xl shadow transition"
                >
                  Generate & Activate Virtual Card
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Digital Stripe Receipt Inspector & Detailed Breakdown */}
        {selectedReceipt && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
            <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#111320] border border-[#2e3352] rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl text-zinc-100 relative custom-scrollbar">
              {/* Top Header with Brand & Close */}
              <div className="flex items-center justify-between pb-4 border-b border-[#232742]">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-purple-700 to-indigo-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-purple-900/40">
                    <span className="material-symbols-outlined text-[24px]">receipt_long</span>
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      Transaction Receipt Breakdown
                    </h3>
                    <p className="text-xs text-zinc-400 font-mono flex items-center gap-1.5">
                      <span>Receipt:</span>
                      <span className="text-purple-300 font-bold">{selectedReceipt.receiptNumber}</span>
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedReceipt(null)}
                  className="w-8 h-8 rounded-xl bg-[#1c2035] hover:bg-[#282d4a] text-zinc-400 hover:text-white flex items-center justify-center transition"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>

              {/* Status & Date Banner */}
              <div className={`p-4 rounded-2xl border flex items-center justify-between ${
                selectedReceipt.status === 'completed'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
              }`}>
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[26px]">
                    {selectedReceipt.status === 'completed' ? 'verified' : 'hourglass_top'}
                  </span>
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider">
                      {selectedReceipt.status === 'completed' ? 'Transaction Completed & Settled' : 'Transaction Pending Clearing'}
                    </div>
                    <div className="text-[11px] opacity-90 font-mono">
                      {selectedReceipt.date || new Date(selectedReceipt.timestamp).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })} at {new Date(selectedReceipt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className={`text-[11px] font-mono font-bold px-2.5 py-1 rounded-lg uppercase ${
                    selectedReceipt.status === 'completed'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  }`}>
                    {selectedReceipt.status}
                  </span>
                </div>
              </div>

              {/* Amount Display */}
              <div className="text-center py-3 bg-[#090b14] border border-[#1b1e33] rounded-2xl space-y-1">
                <div className="text-[11px] text-zinc-400 uppercase tracking-wider font-semibold">Total Transaction Amount</div>
                <div className="text-3xl font-mono font-extrabold text-white">
                  ${(selectedReceipt.amount ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })} <span className="text-xs text-zinc-400 font-normal">{(selectedReceipt.currency || 'USD').toUpperCase()}</span>
                </div>
                <div className="text-xs text-emerald-400 font-mono font-medium flex items-center justify-center gap-2">
                  <span>Net Credited: ${(selectedReceipt.netAmount ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                  <span>•</span>
                  <span className="text-rose-400">Fee: -${(selectedReceipt.feeAmount || selectedReceipt.fee || 0).toFixed(2)}</span>
                </div>
              </div>

              {/* Prominent Transaction ID Box with Copy-to-Clipboard Button */}
              <div className="p-3.5 bg-[#151829] border border-[#2a2f4c] rounded-2xl flex items-center justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <div className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[13px] text-purple-400">key</span>
                    Transaction ID
                  </div>
                  <div className="text-xs font-mono font-bold text-white truncate select-all">
                    {selectedReceipt.transactionId || `txn_${selectedReceipt.chargeId.replace('ch_', '')}_live`}
                  </div>
                </div>

                <button
                  onClick={() => {
                    const txId = selectedReceipt.transactionId || `txn_${selectedReceipt.chargeId.replace('ch_', '')}_live`;
                    navigator.clipboard.writeText(txId);
                    setCopiedTxId(txId);
                    showToast(`Transaction ID copied: ${txId}`, 'success');
                    setTimeout(() => setCopiedTxId(null), 2500);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition shrink-0 ${
                    copiedTxId === (selectedReceipt.transactionId || `txn_${selectedReceipt.chargeId.replace('ch_', '')}_live`)
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : 'bg-purple-600/20 hover:bg-purple-600/30 text-purple-200 border-purple-500/30 hover:border-purple-500/50'
                  }`}
                  title="Copy Transaction ID to Clipboard"
                >
                  <span className="material-symbols-outlined text-[15px]">
                    {copiedTxId === (selectedReceipt.transactionId || `txn_${selectedReceipt.chargeId.replace('ch_', '')}_live`) ? 'check' : 'content_copy'}
                  </span>
                  <span>{copiedTxId === (selectedReceipt.transactionId || `txn_${selectedReceipt.chargeId.replace('ch_', '')}_live`) ? 'Copied' : 'Copy ID'}</span>
                </button>
              </div>

              {/* Itemized Table Breakdown */}
              <div className="space-y-2 text-xs divide-y divide-[#1b1e33] border border-[#1b1e33] rounded-2xl p-4 bg-[#0c0e18]">
                {/* Full Vendor Name */}
                <div className="flex justify-between items-center py-2">
                  <span className="text-zinc-400 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[14px] text-zinc-500">storefront</span>
                    Full Vendor Name
                  </span>
                  <span className="text-white font-bold text-right text-purple-300">
                    {selectedReceipt.vendorName || 'Stripe Financial Infrastructure Clearinghouse US'}
                  </span>
                </div>

                {/* Date */}
                <div className="flex justify-between items-center py-2">
                  <span className="text-zinc-400 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[14px] text-zinc-500">calendar_month</span>
                    Date & Time
                  </span>
                  <span className="text-zinc-200 font-mono text-right">
                    {selectedReceipt.date || new Date(selectedReceipt.timestamp).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })} • {new Date(selectedReceipt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                {/* Description */}
                <div className="flex justify-between items-center py-2">
                  <span className="text-zinc-400 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[14px] text-zinc-500">description</span>
                    Description
                  </span>
                  <span className="text-white font-medium text-right max-w-xs">{selectedReceipt.description}</span>
                </div>

                {/* Customer Information */}
                <div className="flex justify-between items-center py-2">
                  <span className="text-zinc-400 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[14px] text-zinc-500">person</span>
                    Customer Name
                  </span>
                  <span className="text-white font-medium">{selectedReceipt.customerName}</span>
                </div>

                <div className="flex justify-between items-center py-2">
                  <span className="text-zinc-400 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[14px] text-zinc-500">mail</span>
                    Customer Email
                  </span>
                  <span className="text-zinc-300 font-mono">{selectedReceipt.customerEmail}</span>
                </div>

                {/* Payment Method */}
                <div className="flex justify-between items-center py-2">
                  <span className="text-zinc-400 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[14px] text-zinc-500">credit_card</span>
                    Payment Method
                  </span>
                  <span className="text-zinc-200 font-mono font-semibold">{selectedReceipt.paymentMethod}</span>
                </div>

                {/* Stripe Charge ID */}
                <div className="flex justify-between items-center py-2">
                  <span className="text-zinc-400 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[14px] text-zinc-500">tag</span>
                    Stripe Charge ID
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-zinc-400 font-mono text-[11px]">{selectedReceipt.chargeId}</span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(selectedReceipt.chargeId);
                        setCopiedChargeId(selectedReceipt.chargeId);
                        showToast(`Charge ID copied: ${selectedReceipt.chargeId}`, 'info');
                        setTimeout(() => setCopiedChargeId(null), 2000);
                      }}
                      className="text-zinc-500 hover:text-zinc-300 transition"
                      title="Copy Charge ID"
                    >
                      <span className="material-symbols-outlined text-[14px]">
                        {copiedChargeId === selectedReceipt.chargeId ? 'check' : 'content_copy'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Stripe Processing Fee */}
                <div className="flex justify-between items-center py-2">
                  <span className="text-zinc-400 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[14px] text-zinc-500">percent</span>
                    Stripe Processing Fee
                  </span>
                  <span className="text-rose-400 font-mono font-semibold">-${(selectedReceipt.feeAmount || selectedReceipt.fee || 0).toFixed(2)} USD</span>
                </div>

                {/* Destination Account */}
                <div className="flex justify-between items-center py-2">
                  <span className="text-zinc-400 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[14px] text-zinc-500">account_balance</span>
                    Destination Account
                  </span>
                  <span className="text-purple-300 font-mono font-semibold">
                    {accounts.find(a => a.id === selectedReceipt.destinationAccountId)?.name || selectedReceipt.destinationAccountId}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                <button
                  onClick={() => {
                    const txId = selectedReceipt.transactionId || `txn_${selectedReceipt.chargeId.replace('ch_', '')}_live`;
                    navigator.clipboard.writeText(txId);
                    setCopiedTxId(txId);
                    showToast(`Transaction ID copied: ${txId}`, 'success');
                    setTimeout(() => setCopiedTxId(null), 2500);
                  }}
                  className="w-full sm:flex-1 py-2.5 bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-200 font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    {copiedTxId ? 'check' : 'content_copy'}
                  </span>
                  Copy Transaction ID
                </button>

                <button
                  onClick={() => {
                    navigator.clipboard.writeText(JSON.stringify(selectedReceipt, null, 2));
                    showToast('Receipt JSON copied to clipboard', 'info');
                  }}
                  className="w-full sm:flex-1 py-2.5 bg-[#181a2b] hover:bg-[#242740] border border-[#2c3150] text-zinc-200 font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[16px]">data_object</span>
                  Copy Slip JSON
                </button>

                <button
                  onClick={() => {
                    showToast(`Simulated PDF downloaded for receipt ${selectedReceipt.receiptNumber}`, 'success');
                  }}
                  className="w-full sm:flex-1 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-900/30 transition flex items-center justify-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[16px]">download</span>
                  Download PDF
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Fedwire Federal Reserve Clearing Engine Modal */}
        {isFedwireOpen && (
          <FedwireModal
            isOpen={isFedwireOpen}
            onClose={() => setIsFedwireOpen(false)}
            accounts={accounts}
            onWireSuccess={(msg) => {
              showToast(msg, 'success');
              refreshData();
            }}
          />
        )}

      </div>
    </div>
  );
};
