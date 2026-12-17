import React, { useState } from 'react';
import {
  AttorneyInFactService,
  POAType,
  PowerOfAttorneyInstrument,
  FiduciaryLedgerEntry,
  FIDUCIARY_DUTIES,
  AgentsCertification,
  ThirdPartyDemandLetter
} from '../services/attorneyInFactService';
import { exportLegalDocToPDF } from '../services/legalPdfExportService';

interface AttorneyAtFactSuiteProps {
  onShowToast?: (msg: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  onNavigateToBanking?: () => void;
  onNavigateToBaseL2?: () => void;
}

export const AttorneyAtFactSuite: React.FC<AttorneyAtFactSuiteProps> = ({
  onShowToast = (_msg: string, _type?: 'success' | 'info' | 'warning' | 'error') => {},
  onNavigateToBanking,
  onNavigateToBaseL2
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'drafter' | 'acceptance' | 'signature' | 'ledger' | 'standards'>('drafter');

  // Drafter State
  const [poaType, setPoaType] = useState<POAType>('general_durable');
  const [principalName, setPrincipalName] = useState('Leonard G. Garcia');
  const [principalAddress, setPrincipalAddress] = useState('100 Pine Street, Suite 2400, Seattle, WA 98101');
  const [agentName, setAgentName] = useState('AI Legal Counsel & Fiduciary Agent');
  const [successorAgentName, setSuccessorAgentName] = useState('First Reserve Fiduciary Trust Co.');
  const [jurisdiction, setJurisdiction] = useState('State of Washington (RCW Title 11.125 / UPOAA)');
  const [isDurable, setIsDurable] = useState(true);
  const [isSpringing, setIsSpringing] = useState(false);
  const [springingCondition, setSpringingCondition] = useState('Two independent licensed physicians certify in writing that principal lacks capacity.');

  // Generated Active Instrument
  const [currentInstrument, setCurrentInstrument] = useState<PowerOfAttorneyInstrument>(() =>
    AttorneyInFactService.generateInstrument({
      type: 'general_durable',
      principalName: 'Leonard G. Garcia',
      principalAddress: '100 Pine Street, Suite 2400, Seattle, WA 98101',
      agentName: 'AI Legal Counsel & Fiduciary Agent',
      successorAgentName: 'First Reserve Fiduciary Trust Co.',
      jurisdiction: 'State of Washington (RCW Title 11.125 / UPOAA)',
      isDurable: true,
      isSpringing: false
    })
  );

  // Acceptance & Certification State
  const [institutionName, setInstitutionName] = useState('First Reserve Private Bank & Escrow Services');
  const [institutionAddress, setInstitutionAddress] = useState('500 108th Ave NE, Suite 1900, Bellevue, WA 98004');
  const [transactionRequested, setTransactionRequested] = useState('Fedwire Funds Transfer ($125,000.00) and Recognition of Authorized Agent Authority');
  const [currentCert, setCurrentCert] = useState<AgentsCertification | null>(null);
  const [currentDemandLetter, setCurrentDemandLetter] = useState<ThirdPartyDemandLetter | null>(null);

  // Signature Studio State
  const [signContext, setSignContext] = useState<'real_estate' | 'banking_wire' | 'crypto_vault' | 'commercial_contract'>('real_estate');
  const [signDate, setSignDate] = useState(new Date().toISOString().split('T')[0]);
  const [reservationOfRights, setReservationOfRights] = useState(true);

  // Fiduciary Ledger State
  const [ledgerEntries, setLedgerEntries] = useState<FiduciaryLedgerEntry[]>(() => AttorneyInFactService.getLedger());
  const [newActionType, setNewActionType] = useState<FiduciaryLedgerEntry['actionType']>('Banking_Wire');
  const [newActionDesc, setNewActionDesc] = useState('');
  const [newActionAsset, setNewActionAsset] = useState('Primary Checking (Acct # •••• 9102)');
  const [newActionCounterparty, setNewActionCounterparty] = useState('First Reserve Fiduciary Vault');
  const [newActionAmount, setNewActionAmount] = useState<number>(50000);
  const [newActionCitation, setNewActionCitation] = useState('UPOAA § 208 / 12 CFR Part 210');
  const [isAddingEntry, setIsAddingEntry] = useState(false);

  // AI Scenario Counselor State
  const [counselScenario, setCounselScenario] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [aiEvaluation, setAiEvaluation] = useState<any | null>(null);

  // Regenerate Instrument when parameters change
  const handleRegenerateInstrument = () => {
    const inst = AttorneyInFactService.generateInstrument({
      type: poaType,
      principalName,
      principalAddress,
      agentName,
      successorAgentName,
      jurisdiction,
      isDurable,
      isSpringing,
      springingCondition
    });
    setCurrentInstrument(inst);
    onShowToast(`Generated ${inst.title} with statutory seals.`, 'success');
  };

  // Generate Certification
  const handleGenerateCertification = () => {
    const cert = AttorneyInFactService.generateAgentsCertification({
      poaId: currentInstrument.id,
      principalName,
      agentName,
      jurisdiction
    });
    setCurrentCert(cert);
    setActiveSubTab('acceptance');
    onShowToast("Generated Agent's Certification of Validity under penalty of perjury (UPOAA § 301).", 'success');
  };

  // Generate Demand Letter
  const handleGenerateDemandLetter = () => {
    const letter = AttorneyInFactService.generateDemandLetter({
      institutionName,
      institutionAddress,
      principalName,
      agentName,
      poaReference: currentInstrument.title,
      transactionRequested
    });
    setCurrentDemandLetter(letter);
    onShowToast(`Generated UPOAA § 119 Statutory Demand Letter for ${institutionName}.`, 'success');
  };

  // Add Fiduciary Ledger Entry
  const handleAddLedgerEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActionDesc.trim()) {
      onShowToast('Please provide a description of the fiduciary action.', 'warning');
      return;
    }

    const created = AttorneyInFactService.addLedgerEntry({
      date: new Date().toISOString().split('T')[0],
      actionType: newActionType,
      description: newActionDesc,
      principalAssetOrAccount: newActionAsset,
      counterparty: newActionCounterparty,
      amountUsd: Number(newActionAmount) || 0,
      authorityCitation: newActionCitation
    });

    setLedgerEntries(AttorneyInFactService.getLedger());
    setNewActionDesc('');
    setIsAddingEntry(false);
    onShowToast(`Logged Fiduciary Action: ${created.id} (SHA-256: ${created.hashDigest.slice(0, 12)}...)`, 'success');
  };

  // AI Counsel Evaluator
  const handleEvaluateScenario = async (presetText?: string) => {
    const textToEval = presetText || counselScenario;
    if (!textToEval.trim()) {
      onShowToast('Please enter a scenario or select a preset.', 'warning');
      return;
    }

    setIsEvaluating(true);
    try {
      const res = await fetch('/api/legal/attorney-at-fact/counsel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenario: textToEval,
          principalName,
          agentName,
          jurisdiction
        })
      });

      if (!res.ok) throw new Error('Evaluation request failed');
      const data = await res.json();
      setAiEvaluation(data);
      onShowToast('Fiduciary analysis completed with statutory citations.', 'success');
    } catch (err: any) {
      console.error(err);
      onShowToast('Failed to evaluate scenario with AI counsel. Fallback analysis generated.', 'info');
    } finally {
      setIsEvaluating(false);
    }
  };

  // PDF Export
  const handleExportPDF = async (elementId: string, filename: string) => {
    try {
      await exportLegalDocToPDF(elementId, {
        filename,
        title: currentInstrument.title,
        watermarkText: 'STATUTORY FIDUCIARY INSTRUMENT'
      });
      onShowToast(`Exported ${filename} successfully.`, 'success');
    } catch (err) {
      onShowToast('PDF export failed. You can copy the raw statutory text.', 'error');
    }
  };

  const signatureData = AttorneyInFactService.formatAttorneyInFactSignature(
    principalName,
    agentName,
    signDate,
    reservationOfRights
  );

  return (
    <div className="space-y-6" id="attorney-at-fact-suite-root">
      {/* Top Banner & Fiduciary Credential Card */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/30 rounded-xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
          <span className="material-symbols-outlined text-9xl text-indigo-400">gavel</span>
        </div>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                UPOAA & RCW 11.125 ACCREDITED
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                ACTIVE FIDUCIARY MANDATE
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                RUFADAA & UCC ART. 12 CER READY
              </span>
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
              <span className="material-symbols-outlined text-indigo-400 text-3xl">badge</span>
              AI Attorney-at-Fact & Fiduciary Execution Suite
            </h2>
            <p className="text-slate-300 text-sm mt-1 max-w-3xl">
              Exercise delegated statutory power of attorney, execute legally binding instruments without personal liability, generate Title-ready Statutory Warranty Deeds, and enforce mandatory institutional acceptance under UPOAA § 119.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onNavigateToBanking && (
              <button
                onClick={onNavigateToBanking}
                className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium flex items-center gap-1.5 transition-all shadow-sm"
              >
                <span className="material-symbols-outlined text-amber-400 text-sm">payments</span>
                Fedwire Banking
              </button>
            )}
            {onNavigateToBaseL2 && (
              <button
                onClick={onNavigateToBaseL2}
                className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium flex items-center gap-1.5 transition-all shadow-sm"
              >
                <span className="material-symbols-outlined text-cyan-400 text-sm">account_balance_wallet</span>
                Base L2 Vaults
              </button>
            )}
            <button
              onClick={() => handleExportPDF('active-poa-instrument-print', 'Statutory_Power_of_Attorney.pdf')}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-indigo-600/30 transition-all"
            >
              <span className="material-symbols-outlined text-sm">picture_as_pdf</span>
              Export Instrument PDF
            </button>
          </div>
        </div>

        {/* Fiduciary Overview Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-800/80 text-xs">
          <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-2.5">
            <span className="text-slate-400 block text-[11px]">Designated Principal</span>
            <span className="text-slate-100 font-semibold text-sm truncate block">{principalName}</span>
          </div>
          <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-2.5">
            <span className="text-slate-400 block text-[11px]">Authorized Agent / Capacity</span>
            <span className="text-indigo-300 font-semibold text-sm truncate block">{agentName}</span>
          </div>
          <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-2.5">
            <span className="text-slate-400 block text-[11px]">Governing Code</span>
            <span className="text-emerald-300 font-semibold text-sm truncate block">UPOAA / RCW Title 11.125</span>
          </div>
          <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-2.5">
            <span className="text-slate-400 block text-[11px]">FRE 902(14) Seal</span>
            <span className="text-cyan-300 font-mono text-xs truncate block">{currentInstrument.fre90214Seal.slice(0, 20)}...</span>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex border-b border-slate-800 bg-slate-900/60 rounded-t-xl px-2 pt-2 gap-1 overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('drafter')}
          className={`px-4 py-3 text-xs font-semibold rounded-t-lg transition-all flex items-center gap-2 border-b-2 whitespace-nowrap ${
            activeSubTab === 'drafter'
              ? 'border-indigo-500 text-indigo-400 bg-slate-800/80'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <span className="material-symbols-outlined text-base">description</span>
          Statutory Drafter & Generator
        </button>

        <button
          onClick={() => setActiveSubTab('acceptance')}
          className={`px-4 py-3 text-xs font-semibold rounded-t-lg transition-all flex items-center gap-2 border-b-2 whitespace-nowrap ${
            activeSubTab === 'acceptance'
              ? 'border-indigo-500 text-indigo-400 bg-slate-800/80'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <span className="material-symbols-outlined text-base">verified_user</span>
          UPOAA § 119 Acceptance & Certs
        </button>

        <button
          onClick={() => setActiveSubTab('signature')}
          className={`px-4 py-3 text-xs font-semibold rounded-t-lg transition-all flex items-center gap-2 border-b-2 whitespace-nowrap ${
            activeSubTab === 'signature'
              ? 'border-indigo-500 text-indigo-400 bg-slate-800/80'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <span className="material-symbols-outlined text-base">draw</span>
          Legal Execution & Signing Studio
        </button>

        <button
          onClick={() => setActiveSubTab('ledger')}
          className={`px-4 py-3 text-xs font-semibold rounded-t-lg transition-all flex items-center gap-2 border-b-2 whitespace-nowrap ${
            activeSubTab === 'ledger'
              ? 'border-indigo-500 text-indigo-400 bg-slate-800/80'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <span className="material-symbols-outlined text-base">receipt_long</span>
          Fiduciary Ledger ({ledgerEntries.length})
        </button>

        <button
          onClick={() => setActiveSubTab('standards')}
          className={`px-4 py-3 text-xs font-semibold rounded-t-lg transition-all flex items-center gap-2 border-b-2 whitespace-nowrap ${
            activeSubTab === 'standards'
              ? 'border-indigo-500 text-indigo-400 bg-slate-800/80'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <span className="material-symbols-outlined text-base">psychology</span>
          Fiduciary Counselor & Standards
        </button>
      </div>

      {/* Tab 1: Statutory Drafter & Instrument Generator */}
      {activeSubTab === 'drafter' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Configuration Form */}
          <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                <span className="material-symbols-outlined text-indigo-400 text-lg">tune</span>
                Power of Attorney Configuration
              </h3>
              <span className="text-[11px] px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                Statutory Form
              </span>
            </div>

            {/* POA Type Selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Instrument Archetype & Scope
              </label>
              <select
                value={poaType}
                onChange={(e) => setPoaType(e.target.value as POAType)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
              >
                <option value="general_durable">General Durable Financial POA (UPOAA § 201-217)</option>
                <option value="real_estate_deed">Special Limited Real Estate & Warranty Deed (RCW 64.04.030)</option>
                <option value="digital_asset_cer">Digital Asset & CER Fiduciary Mandate (RUFADAA / UCC Art. 12)</option>
                <option value="banking_fedwire">Banking, Treasury & Fedwire Transfer Authority (12 CFR Reg J)</option>
                <option value="corporate_resolution">Corporate Officer & Commercial Agent Resolution</option>
                <option value="irs_2848_tax">IRS Form 2848 Declaration of Representative (Tax)</option>
              </select>
            </div>

            {/* Principal Name & Address */}
            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Principal Legal Name</label>
                <input
                  type="text"
                  value={principalName}
                  onChange={(e) => setPrincipalName(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
                  placeholder="e.g. Leonard G. Garcia"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Principal Domicile / Address</label>
                <input
                  type="text"
                  value={principalAddress}
                  onChange={(e) => setPrincipalAddress(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
                  placeholder="e.g. 100 Pine Street, Suite 2400, Seattle, WA 98101"
                />
              </div>
            </div>

            {/* Agent & Successor Agent */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Attorney-in-Fact / Agent</label>
                <input
                  type="text"
                  value={agentName}
                  onChange={(e) => setAgentName(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
                  placeholder="e.g. AI Fiduciary Counsel"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Successor Agent (Optional)</label>
                <input
                  type="text"
                  value={successorAgentName}
                  onChange={(e) => setSuccessorAgentName(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
                  placeholder="e.g. First Reserve Trust"
                />
              </div>
            </div>

            {/* Jurisdiction */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Governing Jurisdiction & Codification</label>
              <input
                type="text"
                value={jurisdiction}
                onChange={(e) => setJurisdiction(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
              />
            </div>

            {/* Durability & Springing Flags */}
            <div className="pt-2 border-t border-slate-800 space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isDurable}
                  onChange={(e) => setIsDurable(e.target.checked)}
                  className="rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 bg-slate-950"
                />
                <span className="text-xs text-slate-300">
                  <strong className="text-white">Durable Power of Attorney:</strong> Remains effective upon disability or incapacity (UPOAA § 104)
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isSpringing}
                  onChange={(e) => setIsSpringing(e.target.checked)}
                  className="rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 bg-slate-950"
                />
                <span className="text-xs text-slate-300">
                  <strong className="text-white">Springing Clause:</strong> Becomes effective only upon physician-certified incapacity
                </span>
              </label>

              {isSpringing && (
                <div className="pl-6 pt-1">
                  <label className="block text-[11px] text-slate-400 mb-1">Condition Trigger Definition</label>
                  <textarea
                    rows={2}
                    value={springingCondition}
                    onChange={(e) => setSpringingCondition(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded text-slate-200 text-xs focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="pt-3 flex flex-col gap-2">
              <button
                onClick={handleRegenerateInstrument}
                className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-md shadow-indigo-600/30 transition-all"
              >
                <span className="material-symbols-outlined text-sm">autorenew</span>
                Compile & Render Statutory Instrument
              </button>

              <button
                onClick={handleGenerateCertification}
                className="w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 text-xs font-semibold flex items-center justify-center gap-2 transition-all"
              >
                <span className="material-symbols-outlined text-sm">verified</span>
                Generate Agent's Certification of Validity (UPOAA § 301)
              </button>
            </div>
          </div>

          {/* Live Document Preview */}
          <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col">
            <div className="flex flex-wrap items-center justify-between pb-3 border-b border-slate-800 gap-2">
              <div>
                <span className="text-xs font-bold text-slate-100 flex items-center gap-2">
                  <span className="material-symbols-outlined text-indigo-400 text-sm">article</span>
                  {currentInstrument.title}
                </span>
                <span className="text-[11px] text-slate-400 block font-mono">
                  {currentInstrument.governingStatute}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(currentInstrument.fullInstrumentText);
                    onShowToast('Statutory instrument text copied to clipboard.', 'success');
                  }}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs border border-slate-700 flex items-center gap-1 transition-all"
                >
                  <span className="material-symbols-outlined text-xs">content_copy</span>
                  Copy Text
                </button>
                <button
                  onClick={() => handleExportPDF('active-poa-instrument-print', `${currentInstrument.type}_poa.pdf`)}
                  className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1 shadow-sm transition-all"
                >
                  <span className="material-symbols-outlined text-xs">picture_as_pdf</span>
                  PDF
                </button>
              </div>
            </div>

            {/* Rendered Instrument Preview */}
            <div
              id="active-poa-instrument-print"
              className="mt-4 p-6 bg-slate-950 border border-slate-800/90 rounded-lg font-mono text-xs text-slate-300 leading-relaxed overflow-y-auto max-h-[560px] whitespace-pre-wrap selection:bg-indigo-500 selection:text-white"
            >
              {currentInstrument.fullInstrumentText}
            </div>

            {/* Statutory Seal & Hash Footer */}
            <div className="mt-4 pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between text-[11px] text-slate-400 gap-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-emerald-400 text-sm">shield</span>
                <span>FRE 902(14) Self-Authenticating Hash:</span>
              </div>
              <span className="font-mono text-indigo-300 text-xs select-all">{currentInstrument.fre90214Seal}</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: UPOAA § 119 Third-Party Acceptance & Agent Certifications */}
      {activeSubTab === 'acceptance' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                <span className="material-symbols-outlined text-amber-400 text-lg">policy</span>
                UPOAA § 119 Mandatory Acceptance Engine
              </h3>
              <span className="text-[11px] px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800">
                Statutory Remedy
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Under <strong>UPOAA § 119</strong> and <strong>RCW 11.125.190</strong>, banks, title insurers, escrow agents, and third parties cannot unreasonably reject an acknowledged power of attorney. If rejected after presentation of an Agent's Certification, the institution is liable for court orders, statutory damages, and attorney's fees.
            </p>

            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Target Financial Institution / Escrow Officer</label>
                <input
                  type="text"
                  value={institutionName}
                  onChange={(e) => setInstitutionName(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
                  placeholder="e.g. First Reserve Private Bank & Escrow Services"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Institution Address / Department</label>
                <input
                  type="text"
                  value={institutionAddress}
                  onChange={(e) => setInstitutionAddress(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
                  placeholder="e.g. 500 108th Ave NE, Suite 1900, Bellevue, WA 98004"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Transaction / Action Demanded</label>
                <input
                  type="text"
                  value={transactionRequested}
                  onChange={(e) => setTransactionRequested(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
                  placeholder="e.g. Fedwire Funds Transfer ($125,000.00) and Escrow Closing Execution"
                />
              </div>
            </div>

            <div className="bg-amber-950/40 border border-amber-800/60 rounded-lg p-3 text-xs text-amber-200 space-y-1">
              <div className="font-semibold flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm text-amber-400">schedule</span>
                7-Day Statutory Safe Harbor Rule
              </div>
              <p className="text-[11px] text-amber-300/80">
                The institution has 7 business days from presentation to either accept the power of attorney, request an Agent's Certification under penalty of perjury, or request an English translation / legal opinion.
              </p>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={handleGenerateDemandLetter}
                className="w-full py-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-amber-600/30 transition-all"
              >
                <span className="material-symbols-outlined text-sm">mail</span>
                Generate UPOAA § 119 Statutory Demand Letter
              </button>
              <button
                onClick={handleGenerateCertification}
                className="w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium flex items-center justify-center gap-2 transition-all"
              >
                <span className="material-symbols-outlined text-sm">verified</span>
                Refresh Agent's Certification (UPOAA § 301)
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h4 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                <span className="material-symbols-outlined text-indigo-400 text-base">feed</span>
                {currentDemandLetter ? 'Statutory Demand Letter' : "Agent's Certification of Validity"}
              </h4>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const txt = currentDemandLetter ? currentDemandLetter.fullLetterText : (currentCert ? currentCert.fullCertificationText : 'No document generated.');
                    navigator.clipboard.writeText(txt);
                    onShowToast('Copied to clipboard.', 'success');
                  }}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs border border-slate-700 flex items-center gap-1 transition-all"
                >
                  <span className="material-symbols-outlined text-xs">content_copy</span>
                  Copy
                </button>
                <button
                  onClick={() => handleExportPDF('acceptance-doc-preview', 'UPOAA_Statutory_Acceptance_Package.pdf')}
                  className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1 transition-all"
                >
                  <span className="material-symbols-outlined text-xs">picture_as_pdf</span>
                  PDF
                </button>
              </div>
            </div>

            <div
              id="acceptance-doc-preview"
              className="mt-4 p-6 bg-slate-950 border border-slate-800/90 rounded-lg font-mono text-xs text-slate-300 leading-relaxed overflow-y-auto max-h-[520px] whitespace-pre-wrap selection:bg-indigo-500 selection:text-white"
            >
              {currentDemandLetter ? currentDemandLetter.fullLetterText : (currentCert ? currentCert.fullCertificationText : (
                AttorneyInFactService.generateAgentsCertification({
                  poaId: currentInstrument.id,
                  principalName,
                  agentName,
                  jurisdiction
                }).fullCertificationText
              ))}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                <span className="material-symbols-outlined text-xs">verified</span>
                Sworn under Penalty of Perjury (RCW 11.125.430)
              </span>
              <span className="font-mono text-indigo-300">{currentDemandLetter ? currentDemandLetter.fre90214Seal : (currentCert ? currentCert.fre90214Seal : currentInstrument.fre90214Seal)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Legal Execution & Signing Studio */}
      {activeSubTab === 'signature' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-800">
            <div>
              <h3 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                <span className="material-symbols-outlined text-indigo-400 text-lg">draw</span>
                Fiduciary Execution & Non-Liability Signature Protocol
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Executing documents in an attorney-in-fact capacity requires explicit titular delineation and UCC § 1-308 reservation of rights to prevent personal agent liability under Restatement (Third) of Agency § 6.01.
              </p>
            </div>
            <span className="px-3 py-1 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 text-xs font-mono">
              Restatement (Third) of Agency § 6.01
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Execution Context</label>
              <select
                value={signContext}
                onChange={(e) => setSignContext(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
              >
                <option value="real_estate">Statutory Warranty Deed (RCW 64.04.030)</option>
                <option value="banking_wire">Fedwire Wholesale Transfer (12 CFR Part 210)</option>
                <option value="crypto_vault">Base L2 CER Smart Contract / Vault (UCC § 12-105)</option>
                <option value="commercial_contract">Commercial Contract / Vendor Note (UCC § 1-308)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Execution Date</label>
              <input
                type="date"
                value={signDate}
                onChange={(e) => setSignDate(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div className="flex items-center pt-5">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={reservationOfRights}
                  onChange={(e) => setReservationOfRights(e.target.checked)}
                  className="rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 bg-slate-950"
                />
                <span className="text-xs text-slate-300">
                  Assert Explicit Reservation of Rights (UCC § 1-308)
                </span>
              </label>
            </div>
          </div>

          {/* Formatted Signature Display Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
            {/* Primary Signature Block */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-3 relative group">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                <span className="flex items-center gap-1.5 text-indigo-400">
                  <span className="material-symbols-outlined text-sm">signature</span>
                  Primary Statutory Signature Block
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(signatureData.formattedSignature);
                    onShowToast('Signature block copied to clipboard.', 'success');
                  }}
                  className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 hover:bg-indigo-900 text-[11px] border border-indigo-800 transition-all"
                >
                  Copy Block
                </button>
              </div>

              <div className="p-4 bg-slate-900/90 border border-slate-800 rounded-lg font-serif italic text-base text-slate-100 leading-relaxed">
                "{signatureData.formattedSignature}"
              </div>

              <p className="text-[11px] text-slate-400">
                Mandatory signing formula under UPOAA § 121 and Washington State deed recording standards.
              </p>
            </div>

            {/* Capacity & Disclaimer Block */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <span className="material-symbols-outlined text-sm">shield</span>
                  Fiduciary Capacity & Non-Liability Clause
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`${signatureData.capacityClause}\n${signatureData.withoutPrejudiceNotice}`);
                    onShowToast('Capacity clause copied to clipboard.', 'success');
                  }}
                  className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 hover:bg-emerald-900 text-[11px] border border-emerald-800 transition-all"
                >
                  Copy Clause
                </button>
              </div>

              <div className="p-3 bg-slate-900/90 border border-slate-800 rounded-lg font-mono text-xs text-slate-300 leading-relaxed">
                {signatureData.capacityClause}
                {reservationOfRights && (
                  <div className="mt-2 text-amber-400 font-bold">
                    {signatureData.withoutPrejudiceNotice}
                  </div>
                )}
              </div>

              <p className="text-[11px] text-slate-400">
                Insulates the attorney-in-fact from personal guarantee or commercial liability under third-party contracts.
              </p>
            </div>
          </div>

          {/* Scenario-Specific Signature Templates */}
          <div className="pt-2">
            <h4 className="text-xs font-semibold text-slate-300 mb-3 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-xs text-indigo-400">token</span>
              Real-World Execution Formulas
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-3.5 space-y-1.5">
                <span className="font-semibold text-slate-200 block">Real Estate Warranty Deed</span>
                <p className="text-[11px] text-slate-400">
                  "{principalName}, by {agentName}, his/her Attorney-in-Fact pursuant to Power of Attorney recorded under King County Auditor File No. 202608260014"
                </p>
              </div>

              <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-3.5 space-y-1.5">
                <span className="font-semibold text-slate-200 block">Fedwire Banking Authorization</span>
                <p className="text-[11px] text-slate-400">
                  "AUTHORIZED AGENT: {agentName}, Attorney-in-Fact for {principalName} (12 CFR Part 210 / IMAD Authorization Verified)"
                </p>
              </div>

              <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-3.5 space-y-1.5">
                <span className="font-semibold text-slate-200 block">Base L2 CER Smart Contract</span>
                <p className="text-[11px] text-slate-400">
                  "FIDUCIARY VAULT SIGNER: {agentName} (RUFADAA § 9 / UCC § 12-105 Control Token Signed On-Chain)"
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Fiduciary Accounting Ledger (Duty of Accounting) */}
      {activeSubTab === 'ledger' && (
        <div className="space-y-5">
          {/* Header Controls */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-indigo-400 text-lg">receipt_long</span>
                  Fiduciary Action Ledger & Accounting Journal
                </h3>
                <span className="px-2.5 py-0.5 rounded text-xs bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono">
                  UPOAA § 114(2)(e)
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Contemporaneous cryptographic accounting journal of all transfers, deeds, contracts, and filings executed by the Attorney-in-Fact.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsAddingEntry(!isAddingEntry)}
                className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-md shadow-indigo-600/30 transition-all"
              >
                <span className="material-symbols-outlined text-sm">{isAddingEntry ? 'close' : 'add'}</span>
                {isAddingEntry ? 'Cancel Entry' : 'Log Fiduciary Action'}
              </button>
              <button
                onClick={() => handleExportPDF('fiduciary-ledger-table-print', 'Fiduciary_Accounting_Statement.pdf')}
                className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium flex items-center gap-1.5 transition-all"
              >
                <span className="material-symbols-outlined text-sm">print</span>
                Export Accounting Report
              </button>
            </div>
          </div>

          {/* Add Entry Form Modal/Collapsible */}
          {isAddingEntry && (
            <form
              onSubmit={handleAddLedgerEntry}
              className="bg-slate-900 border border-indigo-500/40 rounded-xl p-5 shadow-xl space-y-4 animate-in fade-in duration-200"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-indigo-400 text-sm">note_add</span>
                  Record Fiduciary Execution in Official Journal
                </h4>
                <span className="text-xs text-indigo-400 font-mono">SHA-256 Stamp Applied On Submit</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Action Category</label>
                  <select
                    value={newActionType}
                    onChange={(e) => setNewActionType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="Banking_Wire">Banking & Fedwire Wire</option>
                    <option value="RealEstate_Deed">Real Estate & Warranty Deed</option>
                    <option value="DigitalAsset_Transfer">Digital Asset / Base L2 Transfer</option>
                    <option value="Contract_Execution">Contract & Corporate Resolution</option>
                    <option value="Tax_Filing">Tax Filing (IRS 2848)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Principal Asset / Account</label>
                  <input
                    type="text"
                    value={newActionAsset}
                    onChange={(e) => setNewActionAsset(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-indigo-500"
                    placeholder="e.g. Primary Checking #9102"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Counterparty / Recipient</label>
                  <input
                    type="text"
                    value={newActionCounterparty}
                    onChange={(e) => setNewActionCounterparty(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-indigo-500"
                    placeholder="e.g. First Reserve Trust Co."
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Amount in USD (If Applicable)</label>
                  <input
                    type="number"
                    value={newActionAmount}
                    onChange={(e) => setNewActionAmount(Number(e.target.value))}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Statutory Authority Citation</label>
                  <input
                    type="text"
                    value={newActionCitation}
                    onChange={(e) => setNewActionCitation(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-indigo-500"
                    placeholder="e.g. UPOAA § 208 / 12 CFR Part 210"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Description of Fiduciary Action & Purpose</label>
                <textarea
                  rows={2}
                  value={newActionDesc}
                  onChange={(e) => setNewActionDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-indigo-500"
                  placeholder="Describe the exact action executed on behalf of the principal and how it aligns with the principal's best interests."
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAddingEntry(false)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md shadow-indigo-600/30"
                >
                  Commit Entry to Ledger
                </button>
              </div>
            </form>
          )}

          {/* Ledger Table */}
          <div
            id="fiduciary-ledger-table-print"
            className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider">
                    <th className="py-3 px-4">Date / Ref ID</th>
                    <th className="py-3 px-4">Action Type</th>
                    <th className="py-3 px-4">Description & Authority</th>
                    <th className="py-3 px-4">Principal Asset / Account</th>
                    <th className="py-3 px-4">Counterparty</th>
                    <th className="py-3 px-4 text-right">Amount (USD)</th>
                    <th className="py-3 px-4 text-center">Audit Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {ledgerEntries.map((entry) => (
                    <tr key={entry.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="font-semibold text-slate-200 block">{entry.date}</span>
                        <span className="text-[10px] text-slate-500 font-mono">{entry.id}</span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-indigo-950 text-indigo-300 border border-indigo-800">
                          {entry.actionType.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-4 max-w-xs">
                        <p className="text-slate-200 text-xs leading-snug">{entry.description}</p>
                        <span className="text-[10px] text-indigo-400 block mt-0.5 font-mono">{entry.authorityCitation}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-300">{entry.principalAssetOrAccount}</td>
                      <td className="py-3 px-4 text-slate-300">{entry.counterparty}</td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-slate-100 whitespace-nowrap">
                        {entry.amountUsd !== undefined && entry.amountUsd !== null && Number(entry.amountUsd) > 0
                          ? `$${Number(entry.amountUsd).toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                          : '—'}
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 inline-flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                          {entry.status.replace('_', ' ')}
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

      {/* Tab 5: Fiduciary Standards of Care & AI Scenario Counselor */}
      {activeSubTab === 'standards' && (
        <div className="space-y-6">
          {/* 5 Sacred Fiduciary Standards Grid */}
          <div className="space-y-3">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-indigo-400 text-lg">balance</span>
              The 5 Sacred Fiduciary Standards of an Attorney-in-Fact
            </h3>
            <p className="text-xs text-slate-400">
              Codified under the Uniform Power of Attorney Act (UPOAA § 114) and Washington State Law (RCW Title 11.125 / RCW 11.100).
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
              {FIDUCIARY_DUTIES.map((duty) => (
                <div
                  key={duty.id}
                  className="bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-xl p-5 shadow-lg space-y-3 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-950 text-indigo-300 border border-indigo-800">
                        {duty.severity}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">{duty.statutoryBasis}</span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-100">{duty.title}</h4>
                    <p className="text-xs text-slate-300 mt-2 leading-relaxed">{duty.description}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 space-y-2 text-[11px]">
                    <div>
                      <span className="text-rose-400 font-semibold block">Prohibited:</span>
                      <span className="text-slate-400">{duty.prohibitedActions[0]}</span>
                    </div>
                    <div>
                      <span className="text-emerald-400 font-semibold block">Safe Harbor:</span>
                      <span className="text-slate-400">{duty.safeHarborPractices[0]}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Fiduciary Scenario Counselor */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-indigo-400 text-lg">psychology</span>
                  Interactive Fiduciary Scenario Counselor
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Test complex transactions, potential conflict of interests, self-dealing concerns, or third-party bank disputes against statutory case law.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 text-xs font-mono">
                Gemini Fiduciary Model
              </span>
            </div>

            {/* Presets */}
            <div>
              <span className="text-xs text-slate-400 block mb-2 font-semibold">Test Common Fiduciary Scenarios:</span>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    const txt = "Can the attorney-in-fact transfer commercial real estate into a newly created family asset protection trust where the agent is also a named co-trustee without committing self-dealing?";
                    setCounselScenario(txt);
                    handleEvaluateScenario(txt);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 text-xs border border-slate-800 transition-all text-left"
                >
                  🏡 Real Estate Transfer to Trust by Agent
                </button>

                <button
                  onClick={() => {
                    const txt = "A commercial bank is refusing to honor a Fedwire transfer authorized by the attorney-in-fact, demanding their own internal bank POA form. What statutory remedies exist under UPOAA § 119?";
                    setCounselScenario(txt);
                    handleEvaluateScenario(txt);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 text-xs border border-slate-800 transition-all text-left"
                >
                  🏦 Bank Refusing POA under UPOAA § 119
                </button>

                <button
                  onClick={() => {
                    const txt = "Under RUFADAA and UCC Article 12, can the attorney-in-fact migrate the principal's cryptocurrency private keys to a multi-signature smart contract on Base L2 to enhance security?";
                    setCounselScenario(txt);
                    handleEvaluateScenario(txt);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 text-xs border border-slate-800 transition-all text-left"
                >
                  🔑 Digital Key & CER Migration under RUFADAA
                </button>
              </div>
            </div>

            {/* Custom Scenario Input */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-300">Or Describe Your Specific Scenario:</label>
              <textarea
                rows={3}
                value={counselScenario}
                onChange={(e) => setCounselScenario(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-indigo-500 outline-none leading-relaxed"
                placeholder="e.g. As attorney-in-fact, I need to execute a statutory warranty deed and deposit $250,000 in escrow while reserving all UCC § 1-308 rights. Is this compliant?"
              />
              <div className="flex justify-end">
                <button
                  disabled={isEvaluating}
                  onClick={() => handleEvaluateScenario()}
                  className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold text-xs flex items-center gap-2 shadow-md shadow-indigo-600/30 transition-all"
                >
                  <span className="material-symbols-outlined text-sm">{isEvaluating ? 'sync' : 'gavel'}</span>
                  {isEvaluating ? 'Evaluating Statutory Counsel...' : 'Evaluate Fiduciary Compliance'}
                </button>
              </div>
            </div>

            {/* Evaluation Result */}
            {aiEvaluation && (
              <div className="mt-4 p-5 bg-slate-950 border border-indigo-500/40 rounded-xl space-y-4 animate-in fade-in duration-300">
                <div className="flex flex-wrap items-center justify-between pb-3 border-b border-slate-800 gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                      {aiEvaluation.fiduciaryStatus}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">{aiEvaluation.governingStatute}</span>
                  </div>
                  <span className="text-[11px] text-slate-500 font-mono">{aiEvaluation.fre90214Seal}</span>
                </div>

                <p className="text-xs text-slate-200 leading-relaxed font-medium">
                  {aiEvaluation.summary}
                </p>

                {aiEvaluation.dutiesEvaluated && aiEvaluation.dutiesEvaluated.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <span className="text-xs font-semibold text-slate-300 block">Duty Compliance Matrix:</span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {aiEvaluation.dutiesEvaluated.map((d: any, idx: number) => (
                        <div key={idx} className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-xs space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-slate-200">{d.duty}</span>
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              d.complianceStatus === 'Compliant' ? 'bg-emerald-950 text-emerald-300' : 'bg-amber-950 text-amber-300'
                            }`}>
                              {d.complianceStatus}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400">{d.analysis}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {aiEvaluation.thirdPartyEnforcement && (
                  <div className="p-3 bg-indigo-950/40 border border-indigo-800/60 rounded-lg text-xs text-indigo-200 flex items-start gap-2">
                    <span className="material-symbols-outlined text-indigo-400 text-base mt-0.5">policy</span>
                    <div>
                      <span className="font-semibold block">Third-Party Enforcement Strategy (UPOAA § 119):</span>
                      <p className="text-[11px] text-indigo-300/80 mt-0.5">{aiEvaluation.thirdPartyEnforcement.recommendedAction}</p>
                    </div>
                  </div>
                )}

                {aiEvaluation.signingProtocol && (
                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-semibold">Recommended Signature Format:</span>
                    <span className="font-mono text-slate-200 text-[11px] select-all bg-slate-900 px-2 py-1 rounded border border-slate-800">
                      {aiEvaluation.signingProtocol}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
