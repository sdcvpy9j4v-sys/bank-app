import { createAction, props } from '@ngrx/store';
import { Account, Transaction, PagedTransactions, User } from '../../models/bank.models';

// Load user accounts
export const loadUserAccounts = createAction('[Account] Load User Accounts', props<{ userId: number }>());
export const loadUserAccountsSuccess = createAction('[Account] Load User Accounts Success', props<{ accounts: Account[] }>());
export const loadUserAccountsFailure = createAction('[Account] Load User Accounts Failure', props<{ error: string }>());

// Load single account
export const loadAccount = createAction('[Account] Load Account', props<{ accountId: number }>());
export const loadAccountSuccess = createAction('[Account] Load Account Success', props<{ account: Account }>());
export const loadAccountFailure = createAction('[Account] Load Account Failure', props<{ error: string }>());

// Load transactions (paginated)
export const loadTransactions = createAction('[Transaction] Load Transactions', props<{ accountId: number; page: number; size: number }>());
export const loadTransactionsSuccess = createAction('[Transaction] Load Transactions Success', props<{ paged: PagedTransactions; append: boolean }>());
export const loadTransactionsFailure = createAction('[Transaction] Load Transactions Failure', props<{ error: string }>());
export const resetTransactions = createAction('[Transaction] Reset Transactions');

// Load single transaction
export const loadTransaction = createAction('[Transaction] Load Transaction', props<{ transactionId: number }>());
export const loadTransactionSuccess = createAction('[Transaction] Load Transaction Success', props<{ transaction: Transaction }>());
export const loadTransactionFailure = createAction('[Transaction] Load Transaction Failure', props<{ error: string }>());
