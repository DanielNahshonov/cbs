import type { Account, Card } from '../../types';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const mockAccounts: Account[] = [
  {
    id: '1',
    accountNumber: '40817810099910004312',
    type: 'checking',
    balance: 150000.50,
    currency: 'ILS',
    status: 'active',
    createdAt: '2024-01-15T10:00:00Z',
  },
  {
    id: '2',
    accountNumber: '40817810099910004313',
    type: 'savings',
    balance: 500000.00,
    currency: 'ILS',
    status: 'active',
    createdAt: '2024-02-01T10:00:00Z',
  },
];

const mockCards: Card[] = [
  {
    id: '1',
    cardNumber: '4111111111111111',
    type: 'debit',
    accountId: '1',
    holderName: 'ADMIN USER',
    expiryDate: '12/26',
    status: 'active',
  },
  {
    id: '2',
    cardNumber: '5555555555554444',
    type: 'credit',
    accountId: '1',
    holderName: 'ADMIN USER',
    expiryDate: '09/27',
    status: 'active',
    isCredit: true,
    creditLimit: 300000,
    usedCredit: 50000,
    availableCredit: 250000,
    interestRate: 18.5,
    minPayment: 5000,
    nextPaymentDate: '2026-03-15',
  },
];

export const mockAccountsApi = {
  getAccounts: async (): Promise<Account[]> => {
    await delay(300);
    return mockAccounts;
  },

  getAccount: async (id: string): Promise<Account> => {
    await delay(200);
    const account = mockAccounts.find(a => a.id === id);
    if (!account) {
      throw new Error('Account not found');
    }
    return account;
  },

  getCards: async (): Promise<Card[]> => {
    await delay(300);
    return mockCards;
  },

  getDebitCards: async (): Promise<Card[]> => {
    await delay(300);
    return mockCards.filter(c => c.type === 'debit');
  },

  getCreditCards: async (): Promise<Card[]> => {
    await delay(300);
    return mockCards.filter(c => c.type === 'credit');
  },

  getCard: async (id: string): Promise<Card> => {
    await delay(200);
    const card = mockCards.find(c => c.id === id);
    if (!card) {
      throw new Error('Card not found');
    }
    return card;
  },

  blockCard: async (id: string): Promise<void> => {
    await delay(300);
    const card = mockCards.find(c => c.id === id);
    if (card) {
      card.status = 'blocked';
    }
  },

  unblockCard: async (id: string): Promise<void> => {
    await delay(300);
    const card = mockCards.find(c => c.id === id);
    if (card) {
      card.status = 'active';
    }
  },
};
