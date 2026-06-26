import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Account, Transaction, PagedTransactions, User, ExchangeRate } from '../models/bank.models';

@Injectable({ providedIn: 'root' })
export class BankService {
  private readonly API = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  getUser(userId: number): Observable<User> {
    return this.http.get<User>(`${this.API}/users/${userId}`);
  }

  getUserAccounts(userId: number): Observable<Account[]> {
    return this.http.get<Account[]>(`${this.API}/users/${userId}/accounts`);
  }

  getAccount(accountId: number): Observable<Account> {
    return this.http.get<Account>(`${this.API}/accounts/${accountId}`);
  }

  getTransactions(accountId: number, page = 0, size = 10): Observable<PagedTransactions> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PagedTransactions>(`${this.API}/accounts/${accountId}/transactions`, { params });
  }

  getTransaction(transactionId: number): Observable<Transaction> {
    return this.http.get<Transaction>(`${this.API}/transactions/${transactionId}`);
  }

  deposit(accountId: number, amount: number, description?: string): Observable<Transaction> {
    return this.http.post<Transaction>(`${this.API}/accounts/${accountId}/deposit`, { amount, description });
  }

  debit(accountId: number, amount: number, description?: string): Observable<Transaction> {
    return this.http.post<Transaction>(`${this.API}/accounts/${accountId}/debit`, { amount, description });
  }

  exchange(fromAccountId: number, toAccountId: number, amount: number): Observable<Transaction[]> {
    return this.http.post<Transaction[]>(`${this.API}/exchange`, { fromAccountId, toAccountId, amount });
  }

  getExchangeRates(): Observable<ExchangeRate[]> {
    return this.http.get<ExchangeRate[]>(`${this.API}/exchange/rates`);
  }
}
