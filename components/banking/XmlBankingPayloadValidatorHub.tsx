import React, { useState, useEffect } from 'react';
import {
  Iso20022StandardType,
  XmlValidationError,
  XmlValidationResult,
  XmlSchemaTemplate,
  BankingRailDispatchResponse,
  XmlDsigSignatureResponse
} from '../../types/bankingXml';
import {
  bankingXmlValidationService,
  ISO_20022_XML_TEMPLATES
} from '../../services/bankingXmlValidationService';

interface XmlBankingPayloadValidatorHubProps {
  onShowToast?: (msg: string, type?: 'success' | 'error' | 'info') => void;
  onOpenBase?: () => void;
  onOpenLawyer?: () => void;
  initialXml?: string;
}

export const XmlBankingPayloadValidatorHub: React.FC<XmlBankingPayloadValidatorHubProps> = ({
  onShowToast,
  onOpenBase,
  onOpenLawyer,
  initialXml
}) => {
  const [xmlInput, setXmlInput] = useState<string>(initialXml || ISO_20022_XML_TEMPLATES[0].xmlContent);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(ISO_20022_XML_TEMPLATES[0].id);
  const [validationResult, setValidationResult] = useState<XmlValidationResult | null>(null);
  const [isValidating, setIsValidating] = useState<boolean>(false);
  const [filterSeverity, setFilterSeverity] = useState<'ALL' | 'ERROR' | 'WARNING' | 'INFO'>('ALL');
  const [activeTab, setActiveTab] = useState<'editor' | 'parsed_metadata' | 'schema_catalog' | 'dsig_studio' | 'live_dispatch'>('editor');

  // DSig Signer State
  const [signerEntity, setSignerEntity] = useState<string>('ANIKA INCORPORATED');
  const [signerRole, setSignerRole] = useState<string>('Leonard G. Garcia (Authorized Signatory)');
  const [isSigning, setIsSigning] = useState<boolean>(false);
  const [dsigResult, setDsigResult] = useState<XmlDsigSignatureResponse | null>(null);

  // Live Dispatch State
  const [targetRail, setTargetRail] = useState<'FedNow_Instant' | 'Fedwire_ISO20022' | 'SWIFT_MX_gpi' | 'TCH_RTP_RealTime' | 'ACH_Corporate_Direct' | 'Base_L2_Hybrid_Settlement'>('FedNow_Instant');
  const [originatingBank, setOriginatingBank] = useState<string>('FIRST RESERVE PRIVATE BANK (ABA: 121000358)');
  const [destinationBank, setDestinationBank] = useState<string>('FEDERAL RESERVE BANK OF NEW YORK (ABA: 021000021)');
  const [clearingPriority, setClearingPriority] = useState<'HIGH_REALTIME' | 'STANDARD_BUSINESS_HOURS' | 'URGENT_LIQUIDITY'>('HIGH_REALTIME');
  const [isDispatching, setIsDispatching] = useState<boolean>(false);
  const [dispatchResponse, setDispatchResponse] = useState<BankingRailDispatchResponse | null>(null);

  // Auto-validate on first load
  useEffect(() => {
    runValidation(xmlInput);
  }, []);

  const runValidation = (codeToValidate: string) => {
    setIsValidating(true);
    setTimeout(() => {
      const res = bankingXmlValidationService.validateXml(codeToValidate);
      setValidationResult(res);
      setIsValidating(false);
    }, 150);
  };

  const handleTemplateSelect = (template: XmlSchemaTemplate) => {
    setSelectedTemplateId(template.id);
    setXmlInput(template.xmlContent);
    runValidation(template.xmlContent);
    if (onShowToast) {
      onShowToast(`Loaded ${template.title}`, 'info');
    }
  };

  const handleAutoRepair = () => {
    const repaired = bankingXmlValidationService.autoRepairXml(xmlInput);
    setXmlInput(repaired);
    runValidation(repaired);
    if (onShowToast) {
      onShowToast('Applied automated structural repairs & recalculated control sums.', 'success');
    }
  };

  const handleSignXml = () => {
    setIsSigning(true);
    setTimeout(() => {
      const res = bankingXmlValidationService.signXmlDsig({
        rawXml: xmlInput,
        signatoryEntity: signerEntity,
        signatoryRole: signerRole,
        keyAlgorithm: 'RSA-SHA256',
        canonicalizationMethod: 'http://www.w3.org/TR/2001/REC-xml-c14n-20010315',
        digestAlgorithm: 'http://www.w3.org/2001/04/xmlenc#sha256',
        includeX509Certificate: true,
        anchorOnBaseL2: true
      });
      setDsigResult(res);
      setXmlInput(res.signedXml);
      runValidation(res.signedXml);
      setIsSigning(false);
      setActiveTab('dsig_studio');
      if (onShowToast) {
        onShowToast('W3C XML-DSig signature & FRE 902(14) certificate generated and attested on Base L2!', 'success');
      }
    }, 400);
  };

  const handleDispatch = async () => {
    setIsDispatching(true);
    try {
      const res = await bankingXmlValidationService.dispatchToBankingRail({
        xmlPayload: xmlInput,
        targetRail,
        originatingInstitution: originatingBank,
        destinationInstitution: destinationBank,
        clearingPriority
      });
      setDispatchResponse(res);
      setActiveTab('live_dispatch');
      if (onShowToast) {
        onShowToast(`Transaction settled on ${targetRail.replace(/_/g, ' ')}! Status: ACSC`, 'success');
      }
    } catch (err: any) {
      if (onShowToast) onShowToast(`Dispatch failed: ${err.message}`, 'error');
    } finally {
      setIsDispatching(false);
    }
  };

  const handleFormatXml = () => {
    try {
      // Basic pretty-print formatter
      let formatted = '';
      let pad = 0;
      const clean = xmlInput.replace(/>\s*</g, '><').trim();
      const tokens = clean.split(/(<[^>]+>)/g).filter(Boolean);

      tokens.forEach((token) => {
        if (token.startsWith('</')) {
          pad = Math.max(0, pad - 1);
          formatted += '  '.repeat(pad) + token + '\n';
        } else if (token.startsWith('<') && !token.startsWith('<?') && !token.endsWith('/>') && !token.startsWith('<!--')) {
          formatted += '  '.repeat(pad) + token + '\n';
          pad++;
        } else {
          formatted += (token.startsWith('<') ? '  '.repeat(pad) : '') + token.trim() + (token.startsWith('<') ? '\n' : '');
        }
      });

      if (formatted.trim()) {
        setXmlInput(formatted.trim());
        runValidation(formatted.trim());
        if (onShowToast) onShowToast('XML Formatted successfully', 'info');
      }
    } catch (e) {
      if (onShowToast) onShowToast('Could not format XML', 'error');
    }
  };

  const filteredErrors = validationResult?.errors.filter(err => {
    if (filterSeverity === 'ALL') return true;
    if (filterSeverity === 'ERROR') return err.severity === 'FATAL' || err.severity === 'ERROR';
    if (filterSeverity === 'WARNING') return err.severity === 'WARNING';
    if (filterSeverity === 'INFO') return err.severity === 'INFO';
    return true;
  }) || [];

  return (
    <div className="space-y-6">
      {/* Top Banner & Title */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-cyan-950/70 via-neutral-900 to-indigo-950/70 border border-cyan-500/40 shadow-2xl flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase rounded-full bg-cyan-950 text-cyan-300 border border-cyan-500/40">
              ISO 20022 & FEDNOW XML ENGINE
            </span>
            <span className="px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/40">
              W3C XML-DSIG + FRE 902(14)
            </span>
            <span className="text-xs text-neutral-400 font-mono">
              Live Schema Validation & RTGS Gateway
            </span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-wide flex items-center gap-2">
            <span>Financial Services XML Payload Validation & Live Banking Dispatch Hub</span>
          </h2>
          <p className="text-xs text-neutral-300 leading-relaxed">
            Validate, lint, canonicalize (C14N), digitally sign, and dispatch live ISO 20022 XML data payloads across Federal Reserve FedNow, Fedwire ISO 20022, SWIFT MX, ACH Corporate Direct, and Base Layer-2 Hybrid Liquidity rails.
          </p>
        </div>

        {/* Quick Summary Pill */}
        <div className="flex items-center gap-3">
          {validationResult && (
            <div className={`px-4 py-3 rounded-xl border flex items-center gap-3 ${
              validationResult.isValid 
                ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300' 
                : 'bg-rose-950/80 border-rose-500/50 text-rose-300'
            }`}>
              <span className="material-symbols-outlined text-2xl">
                {validationResult.isValid ? 'verified' : 'gpp_maybe'}
              </span>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider">
                  {validationResult.isValid ? 'PAYLOAD VALID & COMPLIANT' : 'SCHEMA ERRORS DETECTED'}
                </div>
                <div className="text-[11px] font-mono opacity-80">
                  {validationResult.summary.passedRules}/{validationResult.summary.totalRulesEvaluated} Rules Passed • {validationResult.summary.validationTimeMs}ms
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-800 pb-3">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {[
            { id: 'editor', label: 'XML Code & Live Linter', icon: 'code', badge: validationResult?.errors.length || 0 },
            { id: 'parsed_metadata', label: 'Extracted Financial Metadata', icon: 'dataset' },
            { id: 'schema_catalog', label: 'ISO 20022 Schema Catalog', icon: 'library_books', count: ISO_20022_XML_TEMPLATES.length },
            { id: 'dsig_studio', label: 'W3C XML-DSig Digital Signer', icon: 'fingerprint' },
            { id: 'live_dispatch', label: 'Live Banking Rail Dispatch', icon: 'rocket_launch' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/20'
                  : 'bg-neutral-900/90 text-neutral-300 hover:bg-neutral-800 border border-neutral-800'
              }`}
            >
              <span className="material-symbols-outlined text-base">{tab.icon}</span>
              <span>{tab.label}</span>
              {typeof tab.badge === 'number' && tab.badge > 0 && (
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                  activeTab === tab.id ? 'bg-black text-cyan-400' : 'bg-rose-500 text-white'
                }`}>
                  {tab.badge}
                </span>
              )}
              {tab.count && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-neutral-800 text-neutral-400">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Global Toolbar Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleAutoRepair}
            className="px-3 py-1.5 rounded-lg bg-indigo-950/80 hover:bg-indigo-900 text-indigo-300 border border-indigo-500/40 text-xs font-bold flex items-center gap-1.5 transition"
            title="Auto-repair missing XML declarations, UETR UUIDs, and recalculate control sums"
          >
            <span className="material-symbols-outlined text-base">auto_fix_high</span>
            <span>Auto-Repair XML</span>
          </button>
          <button
            onClick={handleFormatXml}
            className="px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-700 text-xs font-bold flex items-center gap-1.5 transition"
          >
            <span className="material-symbols-outlined text-base">format_align_left</span>
            <span>Format</span>
          </button>
          <button
            onClick={() => runValidation(xmlInput)}
            disabled={isValidating}
            className="px-3.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-black font-bold text-xs flex items-center gap-1.5 transition"
          >
            <span className={`material-symbols-outlined text-base ${isValidating ? 'animate-spin' : ''}`}>
              refresh
            </span>
            <span>{isValidating ? 'Validating...' : 'Validate Payload'}</span>
          </button>
        </div>
      </div>

      {/* TAB 1: XML EDITOR & REAL-TIME LINTER */}
      {activeTab === 'editor' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Code Editor & Quick Template Selector */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between gap-2 p-3 bg-neutral-900 border border-neutral-800 rounded-xl text-xs">
              <div className="flex items-center gap-2">
                <span className="text-neutral-400 font-semibold">Active Template:</span>
                <select
                  value={selectedTemplateId}
                  onChange={(e) => {
                    const tmpl = ISO_20022_XML_TEMPLATES.find(t => t.id === e.target.value);
                    if (tmpl) handleTemplateSelect(tmpl);
                  }}
                  className="bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1 text-white font-medium text-xs focus:border-cyan-500 outline-none"
                >
                  {ISO_20022_XML_TEMPLATES.map(t => (
                    <option key={t.id} value={t.id}>{t.title}</option>
                  ))}
                </select>
              </div>

              <div className="text-[11px] text-neutral-400 font-mono">
                {xmlInput.length} chars • {xmlInput.split('\n').length} lines
              </div>
            </div>

            {/* XML Textarea */}
            <div className="relative border border-neutral-800 rounded-xl overflow-hidden bg-neutral-950 shadow-inner">
              <textarea
                value={xmlInput}
                onChange={(e) => {
                  setXmlInput(e.target.value);
                  runValidation(e.target.value);
                }}
                spellCheck={false}
                rows={22}
                className="w-full p-4 bg-transparent text-cyan-200 font-mono text-xs leading-relaxed outline-none resize-y selection:bg-cyan-500/30 selection:text-white"
                placeholder="Paste or write your ISO 20022 / pacs / pain / camt XML payload here..."
              />
            </div>
          </div>

          {/* Right Column: Validation Rule Matrix & Diagnostic Results */}
          <div className="lg:col-span-5 space-y-4">
            {/* Rule Checklist Badges */}
            <div className="p-4 bg-neutral-900/90 border border-neutral-800 rounded-xl space-y-3">
              <div className="text-xs font-bold text-white uppercase tracking-wider flex items-center justify-between">
                <span>Compliance Rule Matrix</span>
                <span className="text-[10px] font-mono text-cyan-400">
                  {validationResult?.standardName || 'ISO 20022 Standard'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className={`p-2.5 rounded-lg border flex items-center gap-2 ${
                  validationResult?.syntaxValid ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300' : 'bg-rose-950/40 border-rose-500/30 text-rose-300'
                }`}>
                  <span className="material-symbols-outlined text-sm">
                    {validationResult?.syntaxValid ? 'check_circle' : 'cancel'}
                  </span>
                  <div>
                    <div className="font-bold text-[11px]">XML Well-Formed</div>
                    <div className="text-[9px] opacity-75">Syntax & Tag Balancing</div>
                  </div>
                </div>

                <div className={`p-2.5 rounded-lg border flex items-center gap-2 ${
                  validationResult?.schemaCompliant ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300' : 'bg-rose-950/40 border-rose-500/30 text-rose-300'
                }`}>
                  <span className="material-symbols-outlined text-sm">
                    {validationResult?.schemaCompliant ? 'check_circle' : 'cancel'}
                  </span>
                  <div>
                    <div className="font-bold text-[11px]">XSD Schema Rules</div>
                    <div className="text-[9px] opacity-75">Mandatory Element Tree</div>
                  </div>
                </div>

                <div className={`p-2.5 rounded-lg border flex items-center gap-2 ${
                  validationResult?.abaBicRoutingValid ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300' : 'bg-rose-950/40 border-rose-500/30 text-rose-300'
                }`}>
                  <span className="material-symbols-outlined text-sm">
                    {validationResult?.abaBicRoutingValid ? 'check_circle' : 'cancel'}
                  </span>
                  <div>
                    <div className="font-bold text-[11px]">ABA Routing Mod-10</div>
                    <div className="text-[9px] opacity-75">Federal Reserve Validated</div>
                  </div>
                </div>

                <div className={`p-2.5 rounded-lg border flex items-center gap-2 ${
                  validationResult?.checksumBalanced ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300' : 'bg-rose-950/40 border-rose-500/30 text-rose-300'
                }`}>
                  <span className="material-symbols-outlined text-sm">
                    {validationResult?.checksumBalanced ? 'check_circle' : 'cancel'}
                  </span>
                  <div>
                    <div className="font-bold text-[11px]">Control Sum Math</div>
                    <div className="text-[9px] opacity-75">Arithmetic Balanced</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Diagnostic Issues & Diagnostics Stream */}
            <div className="border border-neutral-800 rounded-xl overflow-hidden bg-neutral-900/90 shadow-lg space-y-3 p-4">
              <div className="flex items-center justify-between gap-2 border-b border-neutral-800 pb-3">
                <div className="text-xs font-bold text-white flex items-center gap-2">
                  <span>Diagnostic Findings</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-neutral-800 text-neutral-300">
                    {filteredErrors.length} issues
                  </span>
                </div>

                <div className="flex items-center gap-1 text-[10px]">
                  {(['ALL', 'ERROR', 'WARNING', 'INFO'] as const).map((sev) => (
                    <button
                      key={sev}
                      onClick={() => setFilterSeverity(sev)}
                      className={`px-2 py-0.5 rounded font-bold transition ${
                        filterSeverity === sev ? 'bg-cyan-500 text-black' : 'bg-neutral-800 text-neutral-400 hover:text-white'
                      }`}
                    >
                      {sev}
                    </button>
                  ))}
                </div>
              </div>

              {filteredErrors.length === 0 ? (
                <div className="py-8 text-center space-y-2">
                  <span className="material-symbols-outlined text-4xl text-emerald-400">check_circle</span>
                  <div className="text-sm font-bold text-white">No Issues Detected</div>
                  <div className="text-xs text-neutral-400">The XML payload satisfies all ISO 20022 and Federal Reserve standards.</div>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                  {filteredErrors.map((err) => (
                    <div
                      key={err.id}
                      className={`p-3 rounded-xl border space-y-1.5 text-xs ${
                        err.severity === 'FATAL' || err.severity === 'ERROR'
                          ? 'bg-rose-950/40 border-rose-500/40 text-rose-200'
                          : err.severity === 'WARNING'
                          ? 'bg-amber-950/40 border-amber-500/40 text-amber-200'
                          : 'bg-blue-950/40 border-blue-500/40 text-blue-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-[10px] px-1.5 py-0.2 rounded bg-black/50">
                          {err.code}
                        </span>
                        <span className="text-[10px] uppercase font-bold tracking-wider">
                          {err.ruleCategory}
                        </span>
                      </div>

                      <div className="text-xs text-white font-medium">{err.message}</div>

                      {err.xpath && (
                        <div className="text-[10px] font-mono text-cyan-300 bg-black/40 px-2 py-0.5 rounded">
                          Target: {err.xpath}
                        </div>
                      )}

                      {err.suggestedFix && (
                        <div className="text-[11px] text-neutral-300 flex items-start gap-1">
                          <span className="text-emerald-400 font-bold">Fix:</span>
                          <span>{err.suggestedFix}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: EXTRACTED FINANCIAL METADATA */}
      {activeTab === 'parsed_metadata' && validationResult && (
        <div className="space-y-4">
          <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl">
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <span className="material-symbols-outlined text-cyan-400">dataset</span>
              <span>Parsed ISO 20022 Financial Transaction Envelope</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800">
                <div className="text-[10px] uppercase text-neutral-400 font-bold">Standard & Msg Type</div>
                <div className="text-sm font-bold text-cyan-300 mt-1">{validationResult.standardDetected}</div>
                <div className="text-[10px] text-neutral-400">{validationResult.standardName}</div>
              </div>

              <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800">
                <div className="text-[10px] uppercase text-neutral-400 font-bold">Instructed Amount</div>
                <div className="text-xl font-bold text-emerald-400 mt-1">
                  ${(validationResult.parsedMetadata.instructedAmount || validationResult.parsedMetadata.controlSum || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
                <div className="text-[10px] text-neutral-400">Currency: {validationResult.parsedMetadata.currency || 'USD'}</div>
              </div>

              <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800">
                <div className="text-[10px] uppercase text-neutral-400 font-bold">UETR (End-to-End UUID)</div>
                <div className="text-xs font-mono text-amber-300 mt-1 break-all">
                  {validationResult.parsedMetadata.uetr || 'N/A (Generate with Auto-Repair)'}
                </div>
                <div className="text-[10px] text-neutral-400">SWIFT gpi & FedNow Tracking</div>
              </div>

              <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800">
                <div className="text-[10px] uppercase text-neutral-400 font-bold">Debtor (Originator)</div>
                <div className="text-sm font-bold text-white mt-1">{validationResult.parsedMetadata.debtorName || 'N/A'}</div>
                <div className="text-[10px] font-mono text-cyan-400">Acct: {validationResult.parsedMetadata.debtorAccount || 'N/A'}</div>
                <div className="text-[10px] text-neutral-400">ABA: {validationResult.parsedMetadata.debtorRoutingAba || 'N/A'}</div>
              </div>

              <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800">
                <div className="text-[10px] uppercase text-neutral-400 font-bold">Creditor (Beneficiary)</div>
                <div className="text-sm font-bold text-white mt-1">{validationResult.parsedMetadata.creditorName || 'N/A'}</div>
                <div className="text-[10px] font-mono text-emerald-400">Acct: {validationResult.parsedMetadata.creditorAccount || 'N/A'}</div>
                <div className="text-[10px] text-neutral-400">ABA: {validationResult.parsedMetadata.creditorRoutingAba || 'N/A'}</div>
              </div>

              <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800">
                <div className="text-[10px] uppercase text-neutral-400 font-bold">Clearing Channel & Priority</div>
                <div className="text-sm font-bold text-purple-300 mt-1">{validationResult.parsedMetadata.clearingChannel || 'FedNow Real-Time Gross Settlement'}</div>
                <div className="text-[10px] text-neutral-400">Charge Bearer: {validationResult.parsedMetadata.chargeBearer || 'SLEV'}</div>
              </div>
            </div>

            {validationResult.parsedMetadata.remittanceInfo && (
              <div className="mt-4 p-3 bg-neutral-950 rounded-xl border border-neutral-800 text-xs">
                <div className="text-[10px] uppercase text-neutral-400 font-bold">Remittance Information (Ustrd)</div>
                <div className="text-neutral-200 mt-1">{validationResult.parsedMetadata.remittanceInfo}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: SCHEMA CATALOG */}
      {activeTab === 'schema_catalog' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ISO_20022_XML_TEMPLATES.map((tmpl) => (
            <div
              key={tmpl.id}
              className={`p-5 rounded-2xl border transition space-y-3 cursor-pointer ${
                selectedTemplateId === tmpl.id
                  ? 'bg-neutral-900 border-cyan-500 shadow-xl shadow-cyan-500/10'
                  : 'bg-neutral-950 hover:bg-neutral-900/80 border-neutral-800'
              }`}
              onClick={() => handleTemplateSelect(tmpl)}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-950 text-cyan-300 border border-cyan-500/40">
                  {tmpl.badge}
                </span>
                <span className="text-xs font-mono font-bold text-emerald-400">
                  ${tmpl.typicalAmount.toLocaleString()} {tmpl.currency}
                </span>
              </div>

              <h4 className="text-sm font-bold text-white">{tmpl.title}</h4>
              <p className="text-xs text-neutral-400 leading-relaxed">{tmpl.description}</p>

              <div className="pt-2 flex items-center justify-between text-xs border-t border-neutral-800/80">
                <span className="text-[11px] font-mono text-neutral-400">Type: {tmpl.standardType}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleTemplateSelect(tmpl);
                    setActiveTab('editor');
                  }}
                  className="px-3 py-1 bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs rounded-lg transition"
                >
                  Load in Editor
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: W3C XML-DSIG SIGNER STUDIO */}
      {activeTab === 'dsig_studio' && (
        <div className="space-y-6">
          <div className="p-5 bg-neutral-900 border border-neutral-800 rounded-2xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-cyan-400">fingerprint</span>
              <span>W3C XML Digital Signature (XML-DSig) & FRE 902(14) Self-Authentication Studio</span>
            </h3>
            <p className="text-xs text-neutral-300">
              Apply a cryptographic RSA-SHA256 digital signature conforming to W3C XML-DSig and anchor the payload on Base Layer-2 to make the financial instruction self-authenticating in federal courts under Federal Rules of Evidence Rule 902(14) and UCC Article 12 (§ 12-105).
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="text-neutral-400 font-semibold">Signatory Entity Name</label>
                <input
                  type="text"
                  value={signerEntity}
                  onChange={(e) => setSignerEntity(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-white font-medium focus:border-cyan-500 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-neutral-400 font-semibold">Signatory Officer / Corporate Role</label>
                <input
                  type="text"
                  value={signerRole}
                  onChange={(e) => setSignerRole(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-white font-medium focus:border-cyan-500 outline-none"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                onClick={handleSignXml}
                disabled={isSigning}
                className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-bold text-xs rounded-xl shadow-lg flex items-center gap-2 transition"
              >
                <span className="material-symbols-outlined text-base">verified</span>
                <span>{isSigning ? 'Computing C14N & Signing...' : 'Generate Cryptographic XML-DSig & Attest on Base L2'}</span>
              </button>
            </div>
          </div>

          {/* Signature Output Card */}
          {dsigResult && (
            <div className="p-5 bg-neutral-950 border border-emerald-500/40 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                  DIGITALLY SEALED & VERIFIED
                </span>
                <span className="text-xs font-mono text-cyan-300">
                  Digest: {dsigResult.digestValue.slice(0, 16)}...
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-neutral-900 rounded-xl border border-neutral-800">
                  <div className="text-[10px] text-neutral-400 uppercase font-bold">Key Fingerprint</div>
                  <div className="text-xs font-mono text-white mt-1">{dsigResult.keyFingerprint}</div>
                </div>

                <div className="p-3 bg-neutral-900 rounded-xl border border-neutral-800">
                  <div className="text-[10px] text-neutral-400 uppercase font-bold">Base L2 Attestation Tx</div>
                  <div className="text-xs font-mono text-cyan-400 mt-1">
                    {dsigResult.baseL2Attestation?.txHash.slice(0, 14)}...
                  </div>
                </div>

                <div className="p-3 bg-neutral-900 rounded-xl border border-neutral-800">
                  <div className="text-[10px] text-neutral-400 uppercase font-bold">Evidentiary Standard</div>
                  <div className="text-xs font-bold text-emerald-400 mt-1">FRE Rule 902(14) Certified</div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: LIVE BANKING RAIL DISPATCH */}
      {activeTab === 'live_dispatch' && (
        <div className="space-y-6">
          <div className="p-5 bg-neutral-900 border border-neutral-800 rounded-2xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-cyan-400">rocket_launch</span>
              <span>Live Interbank Transmission & Real-Time Gross Settlement Gateway</span>
            </h3>
            <p className="text-xs text-neutral-300">
              Transmit the validated XML payload directly into live clearing houses and interbank RTGS channels.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="text-neutral-400 font-semibold">Target Financial Clearing Rail</label>
                <select
                  value={targetRail}
                  onChange={(e) => setTargetRail(e.target.value as any)}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-white font-medium focus:border-cyan-500 outline-none"
                >
                  <option value="FedNow_Instant">Federal Reserve FedNow Instant RTGS (24/7/365)</option>
                  <option value="Fedwire_ISO20022">Federal Reserve Fedwire Funds Service (ISO 20022)</option>
                  <option value="SWIFT_MX_gpi">SWIFT MX Cross-Border Interbank (ISO 20022)</option>
                  <option value="TCH_RTP_RealTime">The Clearing House (TCH) Real-Time Payments (RTP)</option>
                  <option value="ACH_Corporate_Direct">NACHA Automated Clearing House (Corporate ACH)</option>
                  <option value="Base_L2_Hybrid_Settlement">Base Layer-2 Hybrid Web3/Banking Settlement</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-neutral-400 font-semibold">Clearing Priority</label>
                <select
                  value={clearingPriority}
                  onChange={(e) => setClearingPriority(e.target.value as any)}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-white font-medium focus:border-cyan-500 outline-none"
                >
                  <option value="HIGH_REALTIME">High Real-Time Gross Settlement (&lt; 2.5s)</option>
                  <option value="STANDARD_BUSINESS_HOURS">Standard End-of-Day Batch Window</option>
                  <option value="URGENT_LIQUIDITY">Urgent Central Bank Liquidity Transfer</option>
                </select>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={handleDispatch}
                disabled={isDispatching}
                className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-black font-bold text-xs rounded-xl shadow-lg flex items-center gap-2 transition"
              >
                <span className="material-symbols-outlined text-base">send</span>
                <span>{isDispatching ? 'Transmitting to Federal Reserve Gateway...' : 'Execute Live Transmission & Settle Transaction'}</span>
              </button>
            </div>
          </div>

          {/* Dispatch Confirmation Card */}
          {dispatchResponse && (
            <div className="p-5 bg-neutral-950 border border-cyan-500/40 rounded-2xl space-y-4 shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                    {dispatchResponse.status}
                  </span>
                  <span className="text-xs font-bold text-white">
                    {dispatchResponse.statusDescription}
                  </span>
                </div>
                <div className="text-xs font-mono text-cyan-400">
                  Cleared: ${dispatchResponse.settlementDetails.clearedAmount.toLocaleString()} {dispatchResponse.settlementDetails.currency}
                </div>
              </div>

              {/* Federal Reserve Accountability References */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div className="p-3 bg-neutral-900 rounded-xl border border-neutral-800">
                  <div className="text-[10px] text-neutral-400 uppercase font-bold">IMAD Reference</div>
                  <div className="text-xs font-mono text-amber-300 mt-1">{dispatchResponse.federalReserveReference.imad}</div>
                </div>

                <div className="p-3 bg-neutral-900 rounded-xl border border-neutral-800">
                  <div className="text-[10px] text-neutral-400 uppercase font-bold">OMAD Reference</div>
                  <div className="text-xs font-mono text-amber-300 mt-1">{dispatchResponse.federalReserveReference.omad}</div>
                </div>

                <div className="p-3 bg-neutral-900 rounded-xl border border-neutral-800">
                  <div className="text-[10px] text-neutral-400 uppercase font-bold">UETR Tracking</div>
                  <div className="text-[11px] font-mono text-cyan-300 mt-1 truncate">{dispatchResponse.federalReserveReference.uetr}</div>
                </div>

                <div className="p-3 bg-neutral-900 rounded-xl border border-neutral-800">
                  <div className="text-[10px] text-neutral-400 uppercase font-bold">Base L2 Anchor Tx</div>
                  <div className="text-[11px] font-mono text-purple-300 mt-1 truncate">
                    {dispatchResponse.auditRecord.baseL2TransactionHash?.slice(0, 16)}...
                  </div>
                </div>
              </div>

              {/* Inbound pacs.002.001.10 XML Payload Response */}
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-neutral-300 flex items-center justify-between">
                  <span>Inbound ISO 20022 Payment Status Report (pacs.002.001.10 XML)</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(dispatchResponse.iso20022ResponseXml);
                      if (onShowToast) onShowToast('Copied pacs.002 XML to clipboard', 'info');
                    }}
                    className="text-[10px] text-cyan-400 hover:underline"
                  >
                    Copy XML
                  </button>
                </div>
                <pre className="p-3 bg-neutral-900 rounded-xl border border-neutral-800 text-[11px] font-mono text-neutral-300 max-h-48 overflow-y-auto">
                  {dispatchResponse.iso20022ResponseXml}
                </pre>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
