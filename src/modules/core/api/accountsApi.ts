import type {
  CoreAccount,
  AccountTransaction,
  Statement,
  AccountLimit,
  AccountHold,
} from '../../../types/entities';
import type { FilterValues } from '../../../shared/types/listPage';
import type { SortDirection } from '../../../shared/types/listPage';
import type { ListQueryParams } from '../../../shared/types/listPage';
import { logAudit } from '../../../shared/api/auditStub';

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Mock accounts (id used as accountId)
const MOCK_ACCOUNTS: (CoreAccount & { accountId?: string; customerName?: string; product?: string })[] = [
  { id: 'acc-1', accountId: 'acc-1', customerId: 'cust-001', customerName: 'Alice Smith', currency: 'ILS', balance: 50000, status: 'active', product: 'Current', productId: 'curr-1', createdAt: '2023-01-16T00:00:00Z', updatedAt: '2024-01-10T12:00:00Z', localAccount: 'IL123456' },
  { id: 'acc-2', accountId: 'acc-2', customerId: 'cust-001', customerName: 'Alice Smith', currency: 'USD', balance: 12000, status: 'active', product: 'Savings', productId: 'sav-1', createdAt: '2023-02-01T00:00:00Z', updatedAt: '2024-01-12T09:00:00Z', iban: 'US123456789' },
  { id: 'acc-3', accountId: 'acc-3', customerId: 'cust-002', customerName: 'Beta Ltd', currency: 'ILS', balance: 200000, status: 'active', product: 'Business', productId: 'biz-1', createdAt: '2023-03-21T00:00:00Z', updatedAt: '2024-01-15T14:00:00Z', localAccount: 'IL789012' },
  { id: 'acc-4', accountId: 'acc-4', customerId: 'cust-002', customerName: 'Beta Ltd', currency: 'EUR', balance: 8500, status: 'blocked', product: 'Current', productId: 'curr-1', createdAt: '2023-05-10T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
];

// Transactions by accountId
const MOCK_TRANSACTIONS: Record<string, AccountTransaction[]> = {
  'acc-1': [
    { id: 'tx-1', accountId: 'acc-1', amount: 1000, currency: 'ILS', direction: 'in', channel: 'MASAV', status: 'completed', valueDate: '2024-01-15', reference: 'REF001', e2eId: 'E2E-001' },
    { id: 'tx-2', accountId: 'acc-1', amount: 250, currency: 'ILS', direction: 'out', channel: 'INTERNAL', status: 'completed', valueDate: '2024-01-14', reference: 'REF002' },
    { id: 'tx-3', accountId: 'acc-1', amount: 5000, currency: 'ILS', direction: 'in', channel: 'SWIFT', status: 'pending', valueDate: '2024-01-16' },
  ],
  'acc-2': [
    { id: 'tx-4', accountId: 'acc-2', amount: 2000, currency: 'USD', direction: 'in', status: 'completed', valueDate: '2024-01-10' },
  ],
  'acc-3': [],
  'acc-4': [],
};

// Statements by accountId
const MOCK_STATEMENTS: Record<string, Statement[]> = {
  'acc-1': [
    { id: 'st-1', accountId: 'acc-1', fromDate: '2024-01-01', toDate: '2024-01-31', createdAt: '2024-02-01T10:00:00Z', fileName: 'statement-acc-1-2024-01.pdf' },
  ],
  'acc-2': [],
  'acc-3': [],
  'acc-4': [],
};

// Limits by accountId
const MOCK_LIMITS: Record<string, AccountLimit> = {
  'acc-1': { daily: 50000, monthly: 200000, perTx: 25000 },
  'acc-2': { daily: 10000, monthly: 50000, perTx: 5000 },
  'acc-3': { daily: 200000, monthly: 1000000, perTx: 100000 },
  'acc-4': { daily: 50000, monthly: 200000, perTx: 25000 },
};

// Holds by accountId
const MOCK_HOLDS: Record<string, AccountHold[]> = {
  'acc-1': [{ id: 'hold-1', reason: 'Dispute', amount: 500, status: 'active', createdAt: '2024-01-10T09:00:00Z' }],
  'acc-2': [],
  'acc-3': [],
  'acc-4': [],
};

function applyAccountFilters(
  list: (CoreAccount & { accountId?: string; customerName?: string; product?: string })[],
  params: ListQueryParams
): (CoreAccount & { accountId?: string; customerName?: string; product?: string })[] {
  let result = list.map((a) => ({ ...a, accountId: a.accountId ?? a.id }));

  const f = params.filters;
  if (f) {
    if (f.search && String(f.search).trim()) {
      const q = String(f.search).toLowerCase();
      result = result.filter(
        (a) =>
          a.id.toLowerCase().includes(q) ||
          a.customerId?.toLowerCase().includes(q) ||
          a.customerName?.toLowerCase().includes(q)
      );
    }
    if (f.status) result = result.filter((a) => a.status === f.status);
    if (f.currency) result = result.filter((a) => a.currency === f.currency);
    if (f.product) result = result.filter((a) => (a.product ?? a.productId) === f.product);
    const minB = typeof f.minBalance === 'number' && !Number.isNaN(f.minBalance) ? f.minBalance : undefined;
    const maxB = typeof f.maxBalance === 'number' && !Number.isNaN(f.maxBalance) ? f.maxBalance : undefined;
    if (minB != null) result = result.filter((a) => a.balance >= minB);
    if (maxB != null) result = result.filter((a) => a.balance <= maxB);
    if (f.createdAtFrom) {
      const d = String(f.createdAtFrom).slice(0, 10);
      result = result.filter((a) => a.createdAt.slice(0, 10) >= d);
    }
    if (f.createdAtTo) {
      const d = String(f.createdAtTo).slice(0, 10);
      result = result.filter((a) => a.createdAt.slice(0, 10) <= d);
    }
  }

  const { sortBy, sortDir } = params;
  if (sortBy) {
    result = [...result].sort((a, b) => {
      const aVal = a[sortBy as keyof CoreAccount] ?? (a as Record<string, unknown>)[sortBy];
      const bVal = b[sortBy as keyof CoreAccount] ?? (b as Record<string, unknown>)[sortBy];
      const cmp = String(aVal).localeCompare(String(bVal), undefined, { numeric: true });
      return sortDir === 'desc' ? -cmp : cmp;
    });
  }
  return result;
}

export async function getAccounts(params: ListQueryParams): Promise<{ data: CoreAccount[]; total: number }> {
  await delay(400);
  const filtered = applyAccountFilters(MOCK_ACCOUNTS, params);
  const total = filtered.length;
  const { page, pageSize } = params;
  const start = (page - 1) * pageSize;
  const data = filtered.slice(start, start + pageSize);
  return { data, total };
}

export async function getAccountById(accountId: string): Promise<CoreAccount | null> {
  await delay(200);
  const a = MOCK_ACCOUNTS.find((x) => x.id === accountId || x.accountId === accountId);
  if (!a) return null;
  return { ...a, accountId: a.accountId ?? a.id, customerName: a.customerName, product: a.product ?? a.productId };
}

export interface TransactionListParams {
  page: number;
  pageSize: number;
  sortBy?: string;
  sortDir?: SortDirection;
  filters?: FilterValues;
}

function applyTxFilters(list: AccountTransaction[], f?: FilterValues): AccountTransaction[] {
  if (!f) return list;
  let result = list;
  if (f.dateFrom) result = result.filter((t) => t.valueDate >= String(f!.dateFrom).slice(0, 10));
  if (f.dateTo) result = result.filter((t) => t.valueDate <= String(f!.dateTo).slice(0, 10));
  if (f.status) result = result.filter((t) => t.status === f.status);
  if (f.channel) result = result.filter((t) => t.channel === f.channel);
  const minA = typeof f.minAmount === 'number' && !Number.isNaN(f.minAmount) ? f.minAmount : undefined;
  const maxA = typeof f.maxAmount === 'number' && !Number.isNaN(f.maxAmount) ? f.maxAmount : undefined;
  if (minA != null) result = result.filter((t) => t.amount >= minA);
  if (maxA != null) result = result.filter((t) => t.amount <= maxA);
  if (f.search && String(f.search).trim()) {
    const q = String(f.search).toLowerCase();
    result = result.filter((t) => (t.reference?.toLowerCase().includes(q)) || (t.e2eId?.toLowerCase().includes(q)));
  }
  return result;
}

export async function getAccountTransactions(
  accountId: string,
  params: TransactionListParams
): Promise<{ data: AccountTransaction[]; total: number }> {
  await delay(300);
  let list = MOCK_TRANSACTIONS[accountId] ?? [];
  list = applyTxFilters(list, params.filters);
  const total = list.length;
  const { page, pageSize, sortBy, sortDir } = params;
  if (sortBy) {
    list = [...list].sort((a, b) => {
      const av = (a as unknown as Record<string, unknown>)[sortBy];
      const bv = (b as unknown as Record<string, unknown>)[sortBy];
      const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
      return sortDir === 'desc' ? -cmp : cmp;
    });
  }
  const start = (page - 1) * pageSize;
  list = list.slice(start, start + pageSize);
  return { data: list, total };
}

export async function getAccountStatements(accountId: string): Promise<Statement[]> {
  await delay(250);
  return MOCK_STATEMENTS[accountId] ?? [];
}

export async function generateAccountStatement(
  accountId: string,
  fromDate: string,
  toDate: string
): Promise<Statement> {
  await delay(400);
  await logAudit({ action: 'generate_statement', entityType: 'statement', entityId: accountId, after: { fromDate, toDate } });
  const st: Statement = {
    id: `st-gen-${Date.now()}`,
    accountId,
    fromDate: fromDate.slice(0, 10),
    toDate: toDate.slice(0, 10),
    createdAt: new Date().toISOString(),
    fileName: `statement-${accountId}-${fromDate.slice(0, 7)}.pdf`,
  };
  (MOCK_STATEMENTS[accountId] ??= []).push(st);
  return st;
}

export async function getAccountLimits(accountId: string): Promise<AccountLimit> {
  await delay(150);
  return MOCK_LIMITS[accountId] ?? { daily: 0, monthly: 0, perTx: 0 };
}

export async function updateAccountLimits(accountId: string, payload: AccountLimit): Promise<AccountLimit> {
  await delay(300);
  const before = MOCK_LIMITS[accountId] ?? {};
  MOCK_LIMITS[accountId] = { ...before, ...payload };
  await logAudit({ action: 'update_limits', entityType: 'account', entityId: accountId, before, after: MOCK_LIMITS[accountId] });
  return MOCK_LIMITS[accountId];
}

export async function getAccountHolds(accountId: string): Promise<AccountHold[]> {
  await delay(200);
  return MOCK_HOLDS[accountId] ?? [];
}

export async function createAccountHold(
  accountId: string,
  payload: { reason: string; amount?: number }
): Promise<AccountHold> {
  await delay(300);
  const hold: AccountHold = {
    id: `hold-${Date.now()}`,
    reason: payload.reason,
    amount: payload.amount,
    status: 'active',
    createdAt: new Date().toISOString(),
  };
  (MOCK_HOLDS[accountId] ??= []).push(hold);
  await logAudit({ action: 'create_hold', entityType: 'hold', entityId: hold.id, after: hold });
  return hold;
}

export async function releaseAccountHold(accountId: string, holdId: string): Promise<void> {
  await delay(250);
  const list = MOCK_HOLDS[accountId] ?? [];
  const idx = list.findIndex((h) => h.id === holdId);
  if (idx >= 0) {
    const before = list[idx];
    list.splice(idx, 1);
    await logAudit({ action: 'release_hold', entityType: 'hold', entityId: holdId, before });
  }
}
