import type { LoginCredentials, AuthResponse, User } from '../../types';
import { AUTH_CONFIG } from '../../constants';
import { PERMISSIONS } from '../../constants/permissions';

const mockUser: User = {
  id: '1',
  username: 'admin',
  email: 'admin@monox.com',
  firstName: 'Admin',
  lastName: 'User',
  phone: '+7 (999) 123-45-67',
  permissions: Object.values(PERMISSIONS) as User['permissions'],
};

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const mockAuthApi = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    await delay(500);
    
    if (
      credentials.username === AUTH_CONFIG.TEST_USER.username &&
      credentials.password === AUTH_CONFIG.TEST_USER.password
    ) {
      return {
        token: 'temp_token_for_otp',
        user: mockUser,
        requiresOtp: true,
      };
    }
    
    throw new Error('Invalid credentials');
  },

  verifyOtp: async (_token: string, otp: string): Promise<AuthResponse> => {
    await delay(500);
    
    if (otp === AUTH_CONFIG.TEST_USER.otp) {
      return {
        token: 'mock_jwt_token_' + Date.now(),
        user: mockUser,
        requiresOtp: false,
      };
    }
    
    throw new Error('Invalid OTP');
  },

  getCurrentUser: async (): Promise<User> => {
    await delay(300);
    return mockUser;
  },

  logout: async (): Promise<void> => {
    await delay(200);
  },
};
