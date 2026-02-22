import type { Permission } from '../constants/permissions';

// User Types (RBAC: menu and route guards use user.permissions)
export interface User {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  permissions: Permission[];
}

// Auth Types
export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
  requiresOtp: boolean;
}

export interface OtpVerification {
  token: string;
  otp: string;
}

// Account Types
export interface Account {
  id: string;
  accountNumber: string;
  type: 'checking' | 'savings' | 'deposit';
  balance: number;
  currency: string;
  status: 'active' | 'blocked' | 'closed';
  createdAt: string;
}

// Card Types
export interface Card {
  id: string;
  cardNumber: string;
  type: 'debit' | 'credit';
  accountId: string;
  holderName: string;
  expiryDate: string;
  cvv?: string;
  status: 'active' | 'blocked' | 'expired';
  isCredit?: boolean;
  creditLimit?: number;
  usedCredit?: number;
  availableCredit?: number;
  interestRate?: number;
  minPayment?: number;
  nextPaymentDate?: string;
}

// Transaction Types
export interface Transaction {
  id: string;
  accountId: string;
  type: 'debit' | 'credit' | 'transfer' | 'payment' | 'fee';
  amount: number;
  currency: string;
  description: string;
  date: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  fee?: number;
  country?: string;
  isInternational?: boolean;
  recipientAccount?: string;
}

// Transfer Types
export interface Transfer {
  id: string;
  fromAccountId: string;
  toAccountId?: string;
  toAccountNumber?: string;
  amount: number;
  currency: string;
  fee: number;
  description?: string;
  date: string;
  status: 'pending' | 'completed' | 'failed';
  type: 'internal' | 'external' | 'international';
  country?: string;
}

export interface TransferLimits {
  dailyLimit: number;
  monthlyLimit: number;
  internationalLimit: number;
  dailyUsed: number;
  monthlyUsed: number;
  internationalUsed: number;
}

// Loan Types
export interface Loan {
  id: string;
  accountId: string;
  amount: number;
  remainingAmount: number;
  interestRate: number;
  monthlyPayment: number;
  nextPaymentDate: string;
  startDate: string;
  endDate: string;
  status: 'active' | 'paid' | 'overdue';
  paymentSchedule: LoanPayment[];
}

export interface LoanPayment {
  date: string;
  amount: number;
  principal: number;
  interest: number;
  status: 'pending' | 'paid' | 'overdue';
}

// Fee Types
export interface Fee {
  id: string;
  type: 'transfer' | 'international_transfer' | 'withdrawal' | 'card_service' | 'loan';
  amount: number;
  currency: string;
  description: string;
  date: string;
  transactionId?: string;
}

// Client Registration Types
export interface ClientRegistration {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  passportUploaded: boolean;
  photoUploaded: boolean;
  documentsSigned: boolean;
  status: 'pending' | 'in_review' | 'approved' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

export type RegistrationStep = 'passport' | 'photo' | 'documents' | 'review';

export * from './entities';
