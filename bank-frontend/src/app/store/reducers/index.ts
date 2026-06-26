import { createReducer, on, ActionReducerMap } from '@ngrx/store';
import { Account, Transaction } from '../../models/bank.models';
import * as BankActions from '../actions/bank.actions';

// --- Account State ---
export interface AccountState {
  accounts: Account[];
  selectedAccount: Account | null;
  loading: boolean;
  error: string | null;
}

const initialAccountState: AccountState = {
  accounts: [],
  selectedAccount: null,
  loading: false,
  error: null,
};

export const accountReducer = createReducer(
  initialAccountState,
  on(BankActions.loadUserAccounts, state => ({ ...state, loading: true, error: null })),
  on(BankActions.loadUserAccountsSuccess, (state, { accounts }) => ({ ...state, accounts, loading: false })),
  on(BankActions.loadUserAccountsFailure, (state, { error }) => ({ ...state, loading: false, error })),
  on(BankActions.loadAccount, state => ({ ...state, loading: true, error: null })),
  on(BankActions.loadAccountSuccess, (state, { account }) => ({ ...state, selectedAccount: account, loading: false })),
  on(BankActions.loadAccountFailure, (state, { error }) => ({ ...state, loading: false, error })),
);

// --- Transaction State ---
export interface TransactionState {
  transactions: Transaction[];
  selectedTransaction: Transaction | null;
  currentPage: number;
  totalPages: number;
  hasNext: boolean;
  loading: boolean;
  error: string | null;
}

const initialTransactionState: TransactionState = {
  transactions: [],
  selectedTransaction: null,
  currentPage: 0,
  totalPages: 0,
  hasNext: false,
  loading: false,
  error: null,
};

export const transactionReducer = createReducer(
  initialTransactionState,
  on(BankActions.resetTransactions, () => initialTransactionState),
  on(BankActions.loadTransactions, state => ({ ...state, loading: true, error: null })),
  on(BankActions.loadTransactionsSuccess, (state, { paged, append }) => ({
    ...state,
    transactions: append ? [...state.transactions, ...paged.transactions] : paged.transactions,
    currentPage: paged.page,
    totalPages: paged.totalPages,
    hasNext: paged.hasNext,
    loading: false,
  })),
  on(BankActions.loadTransactionsFailure, (state, { error }) => ({ ...state, loading: false, error })),
  on(BankActions.loadTransaction, state => ({ ...state, loading: true, error: null })),
  on(BankActions.loadTransactionSuccess, (state, { transaction }) => ({ ...state, selectedTransaction: transaction, loading: false })),
  on(BankActions.loadTransactionFailure, (state, { error }) => ({ ...state, loading: false, error })),
);

// --- Root State ---
export interface AppState {
  accounts: AccountState;
  transactions: TransactionState;
}

export const reducers: ActionReducerMap<AppState> = {
  accounts: accountReducer,
  transactions: transactionReducer,
};
