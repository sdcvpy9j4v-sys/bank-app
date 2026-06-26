export type Currency = 'EUR' | 'USD' | 'SEK' | 'GBP' | 'VND';
export type TransactionType = 'DEPOSIT' | 'DEBIT' | 'EXCHANGE_IN' | 'EXCHANGE_OUT';

export interface Account {
  id: number;
  accountNumber: string;
  currency: Currency;
  balance: number;
  userId: number;
  username: string;
}

export interface Transaction {
  id: number;
  accountId: number;
  accountNumber: string;
  type: TransactionType;
  amount: number;
  currency: Currency;
  balanceAfter: number;
  description: string;
  createdAt: string;
  relatedTransactionId?: number;
}

export interface PagedTransactions {
  transactions: Transaction[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
}

export interface User {
  id: number;
  username: string;
  fullName: string;
  accounts: Account[];
}

export interface ExchangeRate {
  from: Currency;
  to: Currency;
  rate: number;
  inverseRate: number;
}
