import type {
  InternationalTransfer,
  InternationalTransferFees,
  IntlTransferProviderKey,
  TransferPreview,
  TransferPreviewCheck,
} from '../../../types/entities';
import type { ListQueryParams } from '../../../shared/types/listPage';
import { logAudit } from '../../../shared/api/auditStub';

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

// --- Provider routing rules ---
export function selectProvider(params: { country: string; currency: string }): { providerKey: IntlTransferProviderKey; reason: string } {
  const { country, currency } = params;
  if (country === 'TH' || currency === 'THB') {
    return { providerKey: 'SMART_SWIFT', reason: 'Thailand THB routed via SmartSwift' };
  }
  if (country === 'IN' || currency === 'INR') {
    return { providerKey: 'THUNES', reason: 'India INR routed via Thunes' };
  }
  if (country === 'CN' || currency === 'CNY') {
    return { providerKey: 'CHINA_BANK', reason: 'China CNY routed via ChinaBank' };
  }
  return { providerKey: 'OTHER', reason: 'Default provider' };
}

function computeFees(amount: number, providerKey: IntlTransferProviderKey, sourceCurrency: string, targetCurrency: string, overrides?: Partial<InternationalTransferFees>): InternationalTransferFees {
  const isCrossCurrency = sourceCurrency !== targetCurrency;
  let bankFee = 15;
  if (amount > 10000) bankFee = 25;
  if (amount > 50000) bankFee = 40;
  let providerFee = 5;
  if (providerKey === 'SMART_SWIFT') providerFee = 8;
  if (providerKey === 'THUNES') providerFee = 6;
  if (providerKey === 'CHINA_BANK') providerFee = 10;
  const fxFee = isCrossCurrency ? amount * 0.005 : 0;
  const total = bankFee + providerFee + fxFee;
  if (overrides) {
    return {
      bankFee: overrides.bankFee ?? bankFee,
      providerFee: overrides.providerFee ?? providerFee,
      fxFee: overrides.fxFee ?? fxFee,
      total: (overrides.bankFee ?? bankFee) + (overrides.providerFee ?? providerFee) + (overrides.fxFee ?? fxFee),
    };
  }
  return { bankFee, providerFee, fxFee, total };
}

function complianceChecks(amount: number): TransferPreviewCheck[] {
  const checks: TransferPreviewCheck[] = [
    { name: 'Sanctions screening', status: 'PASS' },
    { name: 'AML rules', status: amount > 5000 ? 'WARN' : 'PASS', note: amount > 5000 ? 'Amount above 5000 may require review' : undefined },
    { name: 'Limits', status: amount > 20000 ? 'FAIL' : 'PASS', note: amount > 20000 ? 'Amount exceeds 20000 limit' : undefined },
  ];
  return checks;
}

// --- Mock data ---
let MOCK_TRANSFERS: InternationalTransfer[] = [
  {
    transferId: 'intl-001',
    customerId: 'cust-001',
    customerName: 'Alice Smith',
    sourceAccountId: 'acc-1',
    beneficiaryId: 'ben-1',
    beneficiaryName: 'Siam Bank Recipient',
    country: 'TH',
    currency: 'THB',
    amount: 5000,
    fees: { bankFee: 15, providerFee: 8, fxFee: 25, total: 48 },
    fxRate: 3.8,
    providerKey: 'SMART_SWIFT',
    status: 'DELIVERED',
    createdAt: '2024-01-10T09:00:00Z',
    updatedAt: '2024-01-11T14:00:00Z',
    purpose: 'Family support',
    timeline: [
      { at: '2024-01-10T09:00:00Z', status: 'DRAFT' },
      { at: '2024-01-10T09:05:00Z', status: 'CHECKS', note: 'Compliance passed' },
      { at: '2024-01-10T10:00:00Z', status: 'SENT' },
      { at: '2024-01-11T14:00:00Z', status: 'DELIVERED' },
    ],
  },
  {
    transferId: 'intl-002',
    customerId: 'cust-001',
    customerName: 'Alice Smith',
    sourceAccountId: 'acc-2',
    beneficiaryId: 'ben-2',
    beneficiaryName: 'India Recipient',
    country: 'IN',
    currency: 'INR',
    amount: 15000,
    fees: { bankFee: 25, providerFee: 6, fxFee: 75, total: 106 },
    fxRate: 83,
    providerKey: 'THUNES',
    status: 'SENT',
    createdAt: '2024-01-15T11:00:00Z',
    updatedAt: '2024-01-15T11:30:00Z',
    timeline: [
      { at: '2024-01-15T11:00:00Z', status: 'DRAFT' },
      { at: '2024-01-15T11:10:00Z', status: 'CHECKS' },
      { at: '2024-01-15T11:30:00Z', status: 'SENT' },
    ],
  },
  {
    transferId: 'intl-003',
    customerId: 'cust-002',
    customerName: 'Beta Ltd',
    sourceAccountId: 'acc-3',
    beneficiaryId: 'ben-3',
    beneficiaryName: 'China Corp',
    country: 'CN',
    currency: 'CNY',
    amount: 8000,
    fees: { bankFee: 15, providerFee: 10, fxFee: 40, total: 65 },
    providerKey: 'CHINA_BANK',
    status: 'PENDING_APPROVAL',
    createdAt: '2024-01-18T08:00:00Z',
    updatedAt: '2024-01-18T08:00:00Z',
    timeline: [{ at: '2024-01-18T08:00:00Z', status: 'PENDING_APPROVAL' }],
  },
];

const MOCK_PAYLOADS: Record<string, { request: object; response: object }> = {
  'intl-001': {
    request: { type: 'remittance', amount: 5000, currency: 'THB', beneficiaryId: 'ben-1', reference: 'REF-TH-001' },
    response: { status: 'accepted', providerRef: 'SS-12345', eta: '2024-01-11' },
  },
  'intl-002': {
    request: { type: 'remittance', amount: 15000, currency: 'INR', beneficiaryId: 'ben-2' },
    response: { status: 'sent', providerRef: 'TH-67890' },
  },
  'intl-003': { request: {}, response: { status: 'pending' } },
};

// --- API ---
export async function getInternationalTransfers(params: ListQueryParams): Promise<{ data: InternationalTransfer[]; total: number }> {
  await delay(400);
  let result = [...MOCK_TRANSFERS];
  const f = params.filters;
  if (f) {
    if (f.providerKey) result = result.filter((t) => t.providerKey === f.providerKey);
    if (f.country) result = result.filter((t) => t.country === f.country);
    if (f.currency) result = result.filter((t) => t.currency === f.currency);
    if (f.status) result = result.filter((t) => t.status === f.status);
    if (f.customerId && String(f.customerId).trim()) {
      const q = String(f.customerId).toLowerCase();
      result = result.filter((t) => t.customerId.toLowerCase().includes(q) || t.customerName.toLowerCase().includes(q));
    }
    if (f.dateFrom) result = result.filter((t) => t.createdAt.slice(0, 10) >= String(f.dateFrom).slice(0, 10));
    if (f.dateTo) result = result.filter((t) => t.createdAt.slice(0, 10) <= String(f.dateTo).slice(0, 10));
  }
  const total = result.length;
  const { sortBy, sortDir } = params;
  if (sortBy) {
    result = [...result].sort((a, b) => {
      const av = (a as unknown as Record<string, unknown>)[sortBy];
      const bv = (b as unknown as Record<string, unknown>)[sortBy];
      const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
      return sortDir === 'desc' ? -cmp : cmp;
    });
  }
  const start = (params.page - 1) * params.pageSize;
  result = result.slice(start, start + params.pageSize);
  return { data: result, total };
}

export async function getInternationalTransferById(transferId: string): Promise<InternationalTransfer | null> {
  await delay(200);
  const t = MOCK_TRANSFERS.find((x) => x.transferId === transferId);
  return t ?? null;
}

export interface CreateTransferPayload {
  customerId: string;
  customerName: string;
  sourceAccountId: string;
  beneficiaryId: string;
  beneficiaryName: string;
  country: string;
  currency: string;
  amount: number;
  purpose?: string;
  providerKey?: IntlTransferProviderKey;
  feesOverride?: Partial<InternationalTransferFees>;
}

export async function previewInternationalTransfer(payload: {
  country: string;
  currency: string;
  amount: number;
  sourceCurrency: string;
  providerKeyOverride?: IntlTransferProviderKey;
  feesOverride?: Partial<InternationalTransferFees>;
}): Promise<TransferPreview> {
  await delay(300);
  const { providerKey, reason } = payload.providerKeyOverride
    ? { providerKey: payload.providerKeyOverride, reason: 'Manually overridden' }
    : selectProvider({ country: payload.country, currency: payload.currency });
  const fees = computeFees(
    payload.amount,
    providerKey,
    payload.sourceCurrency,
    payload.currency,
    payload.feesOverride
  );
  const checks = complianceChecks(payload.amount);
  const fxRate = payload.sourceCurrency !== payload.currency ? 3.8 : undefined;
  return {
    providerKey,
    reason,
    fees,
    fxRate,
    eta: '1-2 business days',
    checks,
  };
}

export async function createInternationalTransfer(payload: CreateTransferPayload): Promise<InternationalTransfer> {
  await delay(400);
  const preview = await previewInternationalTransfer({
    country: payload.country,
    currency: payload.currency,
    amount: payload.amount,
    sourceCurrency: 'ILS',
    providerKeyOverride: payload.providerKey,
    feesOverride: payload.feesOverride,
  });
  const transferId = `intl-${Date.now()}`;
  const now = new Date().toISOString();
  const transfer: InternationalTransfer = {
    transferId,
    customerId: payload.customerId,
    customerName: payload.customerName,
    sourceAccountId: payload.sourceAccountId,
    beneficiaryId: payload.beneficiaryId,
    beneficiaryName: payload.beneficiaryName,
    country: payload.country,
    currency: payload.currency,
    amount: payload.amount,
    fees: preview.fees,
    fxRate: preview.fxRate,
    providerKey: payload.providerKey ?? preview.providerKey,
    status: 'PENDING_APPROVAL',
    createdAt: now,
    updatedAt: now,
    purpose: payload.purpose,
    timeline: [{ at: now, status: 'PENDING_APPROVAL' }],
  };
  MOCK_TRANSFERS = [transfer, ...MOCK_TRANSFERS];
  await logAudit({
    action: 'create_international_transfer',
    entityType: 'international_transfer',
    entityId: transferId,
    after: transfer,
    correlationId: transferId,
  });
  return transfer;
}

export async function retryInternationalTransfer(transferId: string): Promise<void> {
  await delay(300);
  const t = MOCK_TRANSFERS.find((x) => x.transferId === transferId);
  if (t) {
    t.status = 'CHECKS';
    t.updatedAt = new Date().toISOString();
    t.timeline.push({ at: t.updatedAt, status: 'CHECKS', note: 'Retry requested' });
  }
  await logAudit({ action: 'retry_transfer', entityType: 'international_transfer', entityId: transferId });
}

export async function cancelInternationalTransfer(transferId: string): Promise<void> {
  await delay(300);
  const t = MOCK_TRANSFERS.find((x) => x.transferId === transferId);
  if (t) {
    t.status = 'CANCELED';
    t.updatedAt = new Date().toISOString();
    t.timeline.push({ at: t.updatedAt, status: 'CANCELED' });
  }
  await logAudit({ action: 'cancel_transfer', entityType: 'international_transfer', entityId: transferId });
}

export async function getInternationalTransferPayload(transferId: string): Promise<{ request: object; response: object }> {
  await delay(200);
  const p = MOCK_PAYLOADS[transferId];
  if (p) return p;
  return { request: { transferId }, response: {} };
}
