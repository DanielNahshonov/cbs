import type { Beneficiary } from '../../../types/entities';
import type { ListQueryParams } from '../../../shared/types/listPage';
import { logAudit } from '../../../shared/api/auditStub';

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

const MOCK_BENEFICIARIES: Beneficiary[] = [
  {
    beneficiaryId: 'ben-1',
    customerId: 'cust-001',
    name: 'Siam Bank Recipient',
    country: 'TH',
    currency: 'THB',
    bankName: 'Bangkok Bank',
    accountNumber: 'TH1234567890',
    createdAt: '2023-06-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    beneficiaryId: 'ben-2',
    customerId: 'cust-001',
    name: 'India Recipient',
    country: 'IN',
    currency: 'INR',
    bankName: 'HDFC Bank',
    accountNumber: 'IN987654321',
    routingNumber: 'HDFC0001234',
    createdAt: '2023-08-15T00:00:00Z',
    updatedAt: '2024-01-10T00:00:00Z',
  },
  {
    beneficiaryId: 'ben-3',
    customerId: 'cust-002',
    name: 'China Corp',
    country: 'CN',
    currency: 'CNY',
    bankName: 'ICBC',
    accountNumber: 'CN1122334455',
    createdAt: '2023-09-20T00:00:00Z',
    updatedAt: '2024-01-05T00:00:00Z',
  },
];

let BENEFICIARIES = [...MOCK_BENEFICIARIES];

export async function getBeneficiaries(params: ListQueryParams): Promise<{ data: Beneficiary[]; total: number }> {
  await delay(350);
  let result = [...BENEFICIARIES];
  const f = params.filters;
  if (f) {
    if (f.customerId && String(f.customerId).trim()) {
      const q = String(f.customerId).toLowerCase();
      result = result.filter((b) => b.customerId.toLowerCase().includes(q));
    }
    if (f.country) result = result.filter((b) => b.country === f.country);
    if (f.currency) result = result.filter((b) => b.currency === f.currency);
    if (f.search && String(f.search).trim()) {
      const q = String(f.search).toLowerCase();
      result = result.filter((b) => b.name.toLowerCase().includes(q));
    }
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

export async function getBeneficiaryById(id: string): Promise<Beneficiary | null> {
  await delay(200);
  return BENEFICIARIES.find((b) => b.beneficiaryId === id) ?? null;
}

export type CreateBeneficiaryPayload = Omit<Beneficiary, 'beneficiaryId' | 'createdAt' | 'updatedAt'> & Partial<Pick<Beneficiary, 'beneficiaryId'>>;
export type UpdateBeneficiaryPayload = Partial<Omit<Beneficiary, 'beneficiaryId' | 'customerId' | 'createdAt'>>;

export async function createBeneficiary(payload: CreateBeneficiaryPayload): Promise<Beneficiary> {
  await delay(300);
  const now = new Date().toISOString();
  const beneficiary: Beneficiary = {
    beneficiaryId: `ben-${Date.now()}`,
    customerId: payload.customerId,
    name: payload.name,
    country: payload.country,
    currency: payload.currency,
    bankName: payload.bankName,
    swiftBic: payload.swiftBic,
    iban: payload.iban,
    accountNumber: payload.accountNumber,
    routingNumber: payload.routingNumber,
    nationalId: payload.nationalId,
    phone: payload.phone,
    address: payload.address,
    createdAt: now,
    updatedAt: now,
  };
  BENEFICIARIES = [beneficiary, ...BENEFICIARIES];
  await logAudit({ action: 'create_beneficiary', entityType: 'beneficiary', entityId: beneficiary.beneficiaryId, after: beneficiary });
  return beneficiary;
}

export async function updateBeneficiary(id: string, payload: UpdateBeneficiaryPayload): Promise<Beneficiary> {
  await delay(300);
  const idx = BENEFICIARIES.findIndex((b) => b.beneficiaryId === id);
  if (idx < 0) throw new Error('Beneficiary not found');
  const before = { ...BENEFICIARIES[idx] };
  const updated: Beneficiary = { ...before, ...payload, updatedAt: new Date().toISOString() };
  BENEFICIARIES[idx] = updated;
  await logAudit({ action: 'update_beneficiary', entityType: 'beneficiary', entityId: id, before, after: updated });
  return updated;
}

export async function deleteBeneficiary(id: string): Promise<void> {
  await delay(250);
  const before = BENEFICIARIES.find((b) => b.beneficiaryId === id);
  BENEFICIARIES = BENEFICIARIES.filter((b) => b.beneficiaryId !== id);
  if (before) await logAudit({ action: 'delete_beneficiary', entityType: 'beneficiary', entityId: id, before });
}
