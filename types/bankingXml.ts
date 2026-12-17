export type Iso20022StandardType =
  | 'pacs.008.001.08' // Financial Institutional Customer Credit Transfer (FedNow / Fedwire / SEPA)
  | 'pacs.009.001.08' // Financial Institution Direct Interbank Settlement (Core RTGS)
  | 'pacs.002.001.10' // Payment Status Report (Settlement Confirmation / Reject)
  | 'pacs.004.001.09' // Payment Return / Reversal
  | 'pain.001.001.09' // Customer Credit Transfer Initiation (Corporate Treasury / Batch Payroll)
  | 'pain.002.001.10' // Customer Payment Status Report
  | 'camt.053.001.08' // Bank-to-Customer Statement (End-of-day electronic reconciliation)
  | 'camt.054.001.08' // Bank-to-Customer Debit/Credit Notification
  | 'head.001.001.02' // Business Application Header (BAH Envelope)
  | 'fednow.pacs.008' // Federal Reserve FedNow Instant Rail
  | 'fedwire.iso20022' // Federal Reserve Fedwire Funds Service
  | 'nacha.xml.ach'   // NACHA Corporate ISO XML-ACH
  | 'swift.mx.crossborder' // SWIFT MX ISO 20022 Cross-Border Wire
  | 'custom.xml.dsig'; // W3C Signed XML-DSig Financial Payload

export type ValidationSeverity = 'FATAL' | 'ERROR' | 'WARNING' | 'INFO';

export interface XmlValidationError {
  id: string;
  code: string;
  severity: ValidationSeverity;
  message: string;
  xpath?: string;
  lineNumber?: number;
  columnNumber?: number;
  ruleCategory: 'SYNTAX' | 'SCHEMA_XSD' | 'ROUTING_ABA_BIC' | 'CHECKSUM_AMOUNT' | 'IDENTITY_UETR' | 'CRYPTOGRAPHIC_DSIG' | 'STATUTORY_UCC';
  suggestedFix?: string;
  canAutoFix?: boolean;
}

export interface XmlValidationResult {
  isValid: boolean;
  standardDetected: Iso20022StandardType | 'UNKNOWN_XML';
  standardName: string;
  syntaxValid: boolean;
  schemaCompliant: boolean;
  abaBicRoutingValid: boolean;
  checksumBalanced: boolean;
  digitalSignatureValid: boolean;
  uccArticle12Compliant: boolean;
  summary: {
    totalRulesEvaluated: number;
    passedRules: number;
    errorsCount: number;
    warningsCount: number;
    infoCount: number;
    validationTimeMs: number;
  };
  errors: XmlValidationError[];
  parsedMetadata: {
    messageId?: string;
    creationDateTime?: string;
    numberOfTransactions?: number;
    controlSum?: number;
    currency?: string;
    instructedAmount?: number;
    endToEndId?: string;
    uetr?: string;
    debtorName?: string;
    debtorAccount?: string;
    debtorRoutingAba?: string;
    creditorName?: string;
    creditorAccount?: string;
    creditorRoutingAba?: string;
    clearingChannel?: string;
    chargeBearer?: string;
    remittanceInfo?: string;
    signatureDigest?: string;
    certificateSubject?: string;
    baseL2MerkleRoot?: string;
  };
  repairedXml?: string;
}

export interface XmlDsigSignatureRequest {
  rawXml: string;
  signatoryEntity: string;
  signatoryRole: string;
  keyAlgorithm: 'RSA-SHA256' | 'ECDSA-SECP256K1' | 'ED25519';
  canonicalizationMethod: 'http://www.w3.org/TR/2001/REC-xml-c14n-20010315' | 'http://www.w3.org/2001/10/xml-exc-c14n#';
  digestAlgorithm: 'http://www.w3.org/2001/04/xmlenc#sha256';
  includeX509Certificate: boolean;
  anchorOnBaseL2: boolean;
}

export interface XmlDsigSignatureResponse {
  success: boolean;
  signedXml: string;
  digestValue: string;
  signatureValue: string;
  keyFingerprint: string;
  canonicalXmlExcerpt: string;
  x509CertificatePem: string;
  timestamp: string;
  fre90214Certificate: {
    rule: string;
    certifier: string;
    sha256Hash: string;
    valid: boolean;
  };
  baseL2Attestation?: {
    txHash: string;
    blockNumber: number;
    chainId: number;
    timestamp: number;
  };
}

export interface BankingRailDispatchPayload {
  xmlPayload: string;
  targetRail: 'FedNow_Instant' | 'Fedwire_ISO20022' | 'SWIFT_MX_gpi' | 'TCH_RTP_RealTime' | 'ACH_Corporate_Direct' | 'Base_L2_Hybrid_Settlement';
  originatingInstitution: string;
  destinationInstitution: string;
  clearingPriority: 'HIGH_REALTIME' | 'STANDARD_BUSINESS_HOURS' | 'URGENT_LIQUIDITY';
  complianceBypassChecks?: boolean;
}

export interface BankingRailDispatchResponse {
  success: boolean;
  status: 'SETTLED_ACSC' | 'ACCEPTED_SETTLEMENT_IN_PROCESS_ACSP' | 'REJECTED_RJCT' | 'PENDING_OFAC_SCREENING';
  statusDescription: string;
  iso20022ResponseXml: string; // pacs.002.001.10 XML
  federalReserveReference: {
    imad: string; // Input Message Accountability Data
    omad: string; // Output Message Accountability Data
    uetr: string; // Unique End-to-End Transaction Reference
    clearingCycle: string;
    businessDate: string;
  };
  settlementDetails: {
    clearedAmount: number;
    currency: string;
    settledAt: string;
    clearingRail: string;
    interbankSettlementCode: string;
    feeDeductedUsd: number;
  };
  auditRecord: {
    dispatchId: string;
    sourceAba: string;
    destAba: string;
    sha256PayloadDigest: string;
    uccArticle12ControlToken: string;
    baseL2TransactionHash?: string;
  };
}

export interface XmlSchemaTemplate {
  id: string;
  title: string;
  standardType: Iso20022StandardType;
  category: 'FEDERAL_RESERVE' | 'INTERBANK_RTGS' | 'CORPORATE_TREASURY' | 'RECONCILIATION' | 'CRYPTOGRAPHIC_DSIG';
  description: string;
  badge: string;
  xmlContent: string;
  typicalAmount: number;
  currency: string;
}
