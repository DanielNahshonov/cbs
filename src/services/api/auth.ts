import apiClient from './client';
import type { LoginCredentials, AuthResponse, OtpVerification, User } from '../../types';
import { mockAuthApi } from './mockAuth';

// Use mocks for now (will switch to real API later)
const USE_MOCKS = true;

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    if (USE_MOCKS) {
      return mockAuthApi.login(credentials);
    }
    const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
    return response.data;
  },

  verifyOtp: async (data: OtpVerification): Promise<AuthResponse> => {
    if (USE_MOCKS) {
      return mockAuthApi.verifyOtp(data.token, data.otp);
    }
    const response = await apiClient.post<AuthResponse>('/auth/verify-otp', data);
    return response.data;
  },

  logout: async (): Promise<void> => {
    if (USE_MOCKS) {
      return mockAuthApi.logout();
    }
    await apiClient.post('/auth/logout');
  },

  getCurrentUser: async (): Promise<User> => {
    if (USE_MOCKS) {
      return mockAuthApi.getCurrentUser();
    }
    const response = await apiClient.get<User>('/auth/me');
    return response.data;
  },

  refreshToken: async (): Promise<{ token: string }> => {
    const response = await apiClient.post<{ token: string }>('/auth/refresh');
    return response.data;
  },
};
