import apiClient from './client';
import type { Account, Card } from '../../types';
import { mockAccountsApi } from './mockAccounts';

const USE_MOCKS = true;

export const accountsApi = {
  getAccounts: async (): Promise<Account[]> => {
    if (USE_MOCKS) {
      return mockAccountsApi.getAccounts();
    }
    const response = await apiClient.get<Account[]>('/accounts');
    return response.data;
  },

  getAccount: async (id: string): Promise<Account> => {
    if (USE_MOCKS) {
      return mockAccountsApi.getAccount(id);
    }
    const response = await apiClient.get<Account>(`/accounts/${id}`);
    return response.data;
  },

  getCards: async (): Promise<Card[]> => {
    if (USE_MOCKS) {
      return mockAccountsApi.getCards();
    }
    const response = await apiClient.get<Card[]>('/cards');
    return response.data;
  },

  getDebitCards: async (): Promise<Card[]> => {
    if (USE_MOCKS) {
      return mockAccountsApi.getDebitCards();
    }
    const response = await apiClient.get<Card[]>('/cards/debit');
    return response.data;
  },

  getCreditCards: async (): Promise<Card[]> => {
    if (USE_MOCKS) {
      return mockAccountsApi.getCreditCards();
    }
    const response = await apiClient.get<Card[]>('/cards/credit');
    return response.data;
  },

  getCard: async (id: string): Promise<Card> => {
    if (USE_MOCKS) {
      return mockAccountsApi.getCard(id);
    }
    const response = await apiClient.get<Card>(`/cards/${id}`);
    return response.data;
  },

  blockCard: async (id: string): Promise<void> => {
    if (USE_MOCKS) {
      return mockAccountsApi.blockCard(id);
    }
    await apiClient.post(`/cards/${id}/block`);
  },

  unblockCard: async (id: string): Promise<void> => {
    if (USE_MOCKS) {
      return mockAccountsApi.unblockCard(id);
    }
    await apiClient.post(`/cards/${id}/unblock`);
  },
};
