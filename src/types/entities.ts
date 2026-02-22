/**
 * Core data entities per Monox Plus Bank spec.
 * Used for list/detail pages, API stubs, and mock data.
 */

// Customer (Core)
export interface Customer {
  id: string;
  type: 'individual' | 'business';
  name: string;
  nationalId?: string;
  residency?: string;
  riskLevel: 'low' | 'medium' | 'high';
  status: string;
  createdAt: string;
}

// Account (Core) - extended for list/detail
export interface CoreAccount {
  id: string;
  accountId?: string; // display alias for id
  customerId: string;
  customerName?: string;
  iban?: string;
  localAccount?: string;
  currency: string;
  balance: number;
  status: string;
  productId?: string;
  product?: string;
  limits?: Record<string, number>;
  createdAt: string;
  updatedAt?: string;
}

// Account transaction (list/detail)
export interface AccountTransaction {
  id: string;
  accountId: string;
  amount: number;
  currency: string;
  direction: 'in' | 'out';
  channel?: string;
  status: string;
  valueDate: string;
  reference?: string;
  e2eId?: string;
}

// Statement
export interface Statement {
  id: string;
  accountId: string;
  fromDate: string;
  toDate: string;
  createdAt: string;
  fileName?: string;
}

// Account limits
export interface AccountLimit {
  daily?: number;
  monthly?: number;
  perTx?: number;
}

// Account hold
export interface AccountHold {
  id: string;
  reason: string;
  amount?: number;
  status: string;
  createdAt: string;
}

// Transaction (Core) - alias for compatibility
export interface CoreTransaction {
  id: string;
  accountId: string;
  amount: number;
  currency: string;
  direction: 'in' | 'out';
  channel?: string;
  status: string;
  valueDate: string;
  reference?: string;
  e2eId?: string;
}

// Payment (all channels)
export interface Payment {
  id: string;
  channel: 'MASAV' | 'SWIFT' | 'INTERNAL';
  status: string;
  amount: number;
  currency: string;
  debtor?: string;
  creditor?: string;
  messages?: unknown[];
  createdAt?: string;
}

// International Transfer (Remittance)
export type IntlTransferProviderKey = 'SMART_SWIFT' | 'THUNES' | 'CHINA_BANK' | 'OTHER';
export type IntlTransferStatus =
  | 'DRAFT'
  | 'PENDING_APPROVAL'
  | 'CHECKS'
  | 'SENT'
  | 'DELIVERED'
  | 'FAILED'
  | 'CANCELED';

export interface InternationalTransferFees {
  bankFee: number;
  providerFee: number;
  fxFee: number;
  total: number;
}

export interface InternationalTransfer {
  transferId: string;
  customerId: string;
  customerName: string;
  sourceAccountId: string;
  beneficiaryId: string;
  beneficiaryName: string;
  country: string;
  currency: string;
  amount: number;
  fees: InternationalTransferFees;
  fxRate?: number;
  providerKey: IntlTransferProviderKey;
  status: IntlTransferStatus;
  createdAt: string;
  updatedAt: string;
  purpose?: string;
  timeline: { at: string; status: string; note?: string }[];
}

// Beneficiary (country-specific bank/local fields)
export interface Beneficiary {
  beneficiaryId: string;
  customerId: string;
  name: string;
  country: string;
  currency: string;
  bankName?: string;
  swiftBic?: string;
  iban?: string;
  accountNumber?: string;
  routingNumber?: string;
  nationalId?: string;
  phone?: string;
  address?: string;
  createdAt: string;
  updatedAt: string;
}

// Transfer preview (routing + fees + compliance)
export type CheckStatus = 'PASS' | 'WARN' | 'FAIL';

export interface TransferPreviewCheck {
  name: string;
  status: CheckStatus;
  note?: string;
}

export interface TransferPreview {
  providerKey: IntlTransferProviderKey;
  reason: string;
  fees: InternationalTransferFees;
  fxRate?: number;
  eta?: string;
  checks: TransferPreviewCheck[];
}

// FX
export interface FXRate {
  base: string;
  quote: string;
  mid: number;
  spread?: number;
  source?: string;
  timestamp: string;
}

// Reconciliation
export interface ReconciliationItem {
  providerKey: string;
  batchId: string;
  status: string;
  mismatches?: number;
  totals?: unknown;
}

// Lending
export interface LoanApplication {
  id: string;
  customerId: string;
  amount: number;
  term: number;
  status: string;
  createdAt: string;
  assignedTo?: string;
}

export interface RepaymentSchedule {
  dueDate: string;
  amount: number;
  paid?: number;
  status: string;
}

export interface CollectionCase {
  id: string;
  loanId?: string;
  customerId?: string;
  daysOverdue: number;
  status: string;
  agent?: string;
}

// CRM
export interface Lead {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  stage: string;
  assignedTo?: string;
  createdAt: string;
}

export interface CrmCase {
  id: string;
  customerId?: string;
  subject?: string;
  status: string;
  dueAt?: string;
  breach?: boolean;
  assignedTo?: string;
}

export interface Task {
  id: string;
  title: string;
  status: string;
  dueAt?: string;
  assignedTo?: string;
}

export interface Complaint {
  id: string;
  customerId?: string;
  status: string;
  deadline?: string;
}

// Cards (extended)
export interface CardDetail {
  id: string;
  customerId: string;
  maskedPan: string;
  status: string;
  product?: string;
  limits?: unknown;
  has3ds?: boolean;
  transactions?: unknown[];
  authorizations?: unknown[];
}

export interface Dispute {
  id: string;
  cardId?: string;
  status: string;
  deadline?: string;
}

export interface FraudAlert {
  id: string;
  cardId?: string;
  severity: string;
  status: string;
}

// Audit & Regulatory
export interface AuditEvent {
  id: string;
  actor: string;
  action: string;
  entityType: string;
  entityId: string;
  before?: unknown;
  after?: unknown;
  ip?: string;
  createdAt: string;
  correlationId?: string;
}

export interface RegulatoryReport {
  key: string;
  name: string;
  params?: Record<string, unknown>;
  generatedFiles?: string[];
}

// Approval (4-eyes)
export interface Approval {
  id: string;
  type: 'payment' | 'limit' | 'kyc' | 'transfer';
  requester: string;
  amount?: number;
  status: string;
  createdAt: string;
}
