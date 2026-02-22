export * from './colors';
export * from './permissions';

// API Configuration
export const API_BASE_URL = '/api';

// Auth Configuration
export const AUTH_CONFIG = {
  TEST_USER: {
    username: 'admin',
    password: 'admin',
    otp: '000000',
  },
  TOKEN_STORAGE_KEY: 'monox_auth_token',
};
