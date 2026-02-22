import type { Customer, CoreAccount, Payment, CrmCase } from '../../../types/entities';
import type { CardDetail } from '../../../types/entities';
import type { FilterValues } from '../../../shared/types/listPage';
import type { SortDirection } from '../../../shared/types/listPage';

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Mock data: customers with id as customerId for display
const MOCK_CUSTOMERS: (Customer & { customerId?: string })[] = [
  {
    id: 'cust-001',
    customerId: 'cust-001',
    type: 'individual',
    name: 'Alice Smith',
    nationalId: '123456789',
    residency: 'IL',
    riskLevel: 'low',
    status: 'active',
    createdAt: '2023-01-15T10:00:00Z',
  },
  {
    id: 'cust-002',
    customerId: 'cust-002',
    type: 'business',
    name: 'Beta Ltd',
    nationalId: '987654321',
    residency: 'IL',
    riskLevel: 'medium',
    status: 'active',
    createdAt: '2023-03-20T14:30:00Z',
  },
  {
    id: 'cust-003',
    customerId: 'cust-003',
    type: 'individual',
    name: 'Charlie Brown',
    nationalId: '456789123',
    residency: 'US',
    riskLevel: 'high',
    status: 'active',
    createdAt: '2022-11-01T09:00:00Z',
  },
];

const MOCK_ACCOUNTS: Record<string, CoreAccount[]> = {
  'cust-001': [
    { id: 'acc-1', customerId: 'cust-001', currency: 'ILS', balance: 50000, status: 'active', createdAt: '2023-01-16T00:00:00Z', localAccount: 'IL123456' },
    { id: 'acc-2', customerId: 'cust-001', currency: 'USD', balance: 12000, status: 'active', createdAt: '2023-02-01T00:00:00Z', iban: 'US123456789' },
  ],
  'cust-002': [
    { id: 'acc-3', customerId: 'cust-002', currency: 'ILS', balance: 200000, status: 'active', createdAt: '2023-03-21T00:00:00Z', localAccount: 'IL789012' },
  ],
  'cust-003': [],
};

const MOCK_CARDS: Record<string, CardDetail[]> = {
  'cust-001': [
    { id: 'card-1', customerId: 'cust-001', maskedPan: '****1234', status: 'active', product: 'Debit' },
    { id: 'card-2', customerId: 'cust-001', maskedPan: '****5678', status: 'active', product: 'Credit' },
  ],
  'cust-002': [{ id: 'card-3', customerId: 'cust-002', maskedPan: '****9012', status: 'active', product: 'Corporate' }],
  'cust-003': [],
};

const MOCK_PAYMENTS: Record<string, Payment[]> = {
  'cust-001': [
    { id: 'pay-1', channel: 'MASAV', status: 'completed', amount: 1000, currency: 'ILS', createdAt: '2024-01-10T12:00:00Z' },
    { id: 'pay-2', channel: 'INTERNAL', status: 'pending', amount: 500, currency: 'ILS', createdAt: '2024-01-12T09:00:00Z' },
  ],
  'cust-002': [],
  'cust-003': [{ id: 'pay-3', channel: 'SWIFT', status: 'completed', amount: 5000, currency: 'USD', createdAt: '2024-01-05T14:00:00Z' }],
};

const MOCK_CASES: Record<string, CrmCase[]> = {
  'cust-001': [{ id: 'case-1', customerId: 'cust-001', subject: 'Account inquiry', status: 'open', dueAt: '2024-02-01' }],
  'cust-002': [],
  'cust-003': [{ id: 'case-2', customerId: 'cust-003', subject: 'Complaint', status: 'in_progress' }],
};

export interface GetCustomersParams {
  page: number;
  pageSize: number;
  sortBy?: string;
  sortDir?: SortDirection;
  filters?: FilterValues;
}

function filterAndSort(
  list: (Customer & { customerId?: string })[],
  params: GetCustomersParams
): { data: (Customer & { customerId?: string })[]; total: number } {
  let result = list.map((c) => ({ ...c, customerId: c.customerId ?? c.id }));

  const { filters } = params;
  if (filters) {
    if (filters.name && String(filters.name).trim()) {
      const q = String(filters.name).toLowerCase();
      result = result.filter((c) => c.name.toLowerCase().includes(q));
    }
    if (filters.type) {
      result = result.filter((c) => c.type === filters.type);
    }
    if (filters.status) {
      result = result.filter((c) => c.status === filters.status);
    }
    if (filters.riskLevel) {
      result = result.filter((c) => c.riskLevel === filters.riskLevel);
    }
    if (filters.createdAt) {
      const d = String(filters.createdAt).slice(0, 10);
      result = result.filter((c) => c.createdAt.slice(0, 10) === d);
    }
  }

  const total = result.length;
  const { sortBy, sortDir } = params;
  if (sortBy) {
    result = [...result].sort((a, b) => {
      const key = sortBy as keyof Customer;
      const av = a[key];
      const bv = b[key];
      const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
      return sortDir === 'desc' ? -cmp : cmp;
    });
  }
  const { page, pageSize } = params;
  const start = (page - 1) * pageSize;
  result = result.slice(start, start + pageSize);
  return { data: result, total };
}

export async function getCustomers(
  params: GetCustomersParams
): Promise<{ data: (Customer & { customerId?: string })[]; total: number }> {
  await delay(400);
  return filterAndSort(MOCK_CUSTOMERS, params);
}

export async function getCustomerById(id: string): Promise<Customer | null> {
  await delay(200);
  const c = MOCK_CUSTOMERS.find((x) => x.id === id || x.customerId === id);
  if (!c) return null;
  return { ...c, customerId: c.customerId ?? c.id } as Customer & { customerId: string };
}

export async function getCustomerAccounts(customerId: string): Promise<CoreAccount[]> {
  await delay(250);
  return MOCK_ACCOUNTS[customerId] ?? [];
}

export async function getCustomerCards(customerId: string): Promise<CardDetail[]> {
  await delay(250);
  return MOCK_CARDS[customerId] ?? [];
}

export async function getCustomerPayments(customerId: string): Promise<Payment[]> {
  await delay(250);
  return MOCK_PAYMENTS[customerId] ?? [];
}

export async function getCustomerCases(customerId: string): Promise<CrmCase[]> {
  await delay(250);
  return MOCK_CASES[customerId] ?? [];
}
