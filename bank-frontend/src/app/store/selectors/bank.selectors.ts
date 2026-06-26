import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AccountState, TransactionState } from '../reducers';

export const selectAccountState = createFeatureSelector<AccountState>('accounts');
export const selectTransactionState = createFeatureSelector<TransactionState>('transactions');

export const selectAllAccounts = createSelector(selectAccountState, s => s.accounts);
export const selectSelectedAccount = createSelector(selectAccountState, s => s.selectedAccount);
export const selectAccountsLoading = createSelector(selectAccountState, s => s.loading);
export const selectAccountsError = createSelector(selectAccountState, s => s.error);

export const selectTransactions = createSelector(selectTransactionState, s => s.transactions);
export const selectSelectedTransaction = createSelector(selectTransactionState, s => s.selectedTransaction);
export const selectTransactionsHasNext = createSelector(selectTransactionState, s => s.hasNext);
export const selectTransactionsCurrentPage = createSelector(selectTransactionState, s => s.currentPage);
export const selectTransactionsLoading = createSelector(selectTransactionState, s => s.loading);
