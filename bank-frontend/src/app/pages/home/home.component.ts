import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { Account } from '../../models/bank.models';
import { AppState } from '../../store/reducers';
import * as BankActions from '../../store/actions/bank.actions';
import { selectAllAccounts, selectAccountsLoading, selectAccountsError } from '../../store/selectors/bank.selectors';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <header class="page-header">
        <h1>My Bank Accounts</h1>
        <p class="subtitle">Welcome, Alice Johnson</p>
      </header>

      <div *ngIf="loading$ | async" class="loading">Loading accounts...</div>
      <div *ngIf="error$ | async as error" class="error">{{ error }}</div>

      <div class="accounts-grid" *ngIf="accounts$ | async as accounts">
        <div
          class="account-card"
          *ngFor="let account of accounts"
          (click)="goToAccount(account.id)"
        >
          <div class="account-currency">{{ account.currency }}</div>
          <div class="account-number">{{ account.accountNumber }}</div>
          <div class="account-balance">
            {{ account.balance | number:'1.2-2' }}
            <span class="currency-label">{{ account.currency }}</span>
          </div>
          <div class="account-arrow">→</div>
        </div>

        <div *ngIf="accounts.length === 0" class="empty">No accounts found.</div>
      </div>
    </div>
  `,
  styles: [`
    .page { max-width: 900px; margin: 0 auto; padding: 32px 16px; }
    .page-header { margin-bottom: 32px; }
    h1 { font-size: 28px; margin: 0 0 4px; color: #1a1a2e; }
    .subtitle { color: #666; margin: 0; }
    .accounts-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; }
    .account-card {
      background: #fff;
      border: 1px solid #e0e0e0;
      border-radius: 12px;
      padding: 24px;
      cursor: pointer;
      transition: box-shadow 0.2s, transform 0.1s;
      position: relative;
    }
    .account-card:hover { box-shadow: 0 4px 20px rgba(0,0,0,0.1); transform: translateY(-2px); }
    .account-currency {
      font-size: 13px;
      font-weight: 600;
      color: #3c50e0;
      background: #eef0fd;
      border-radius: 6px;
      padding: 2px 8px;
      display: inline-block;
      margin-bottom: 12px;
    }
    .account-number { font-size: 13px; color: #999; margin-bottom: 16px; font-family: monospace; }
    .account-balance { font-size: 26px; font-weight: 700; color: #1a1a2e; }
    .currency-label { font-size: 14px; font-weight: 400; color: #666; margin-left: 4px; }
    .account-arrow { position: absolute; right: 20px; top: 50%; transform: translateY(-50%); color: #ccc; font-size: 20px; }
    .loading, .error, .empty { padding: 32px; text-align: center; color: #666; }
    .error { color: #d32f2f; }
  `]
})
export class HomeComponent implements OnInit {
  // For simplicity, hardcode user ID = 1 (Alice). In a real app this would come from auth.
  readonly CURRENT_USER_ID = 1;

  accounts$: Observable<Account[]>;
  loading$: Observable<boolean>;
  error$: Observable<string | null>;

  constructor(private store: Store<AppState>, private router: Router) {
    this.accounts$ = this.store.select(selectAllAccounts);
    this.loading$ = this.store.select(selectAccountsLoading);
    this.error$ = this.store.select(selectAccountsError);
  }

  ngOnInit(): void {
    this.store.dispatch(BankActions.loadUserAccounts({ userId: this.CURRENT_USER_ID }));
  }

  goToAccount(accountId: number): void {
    this.router.navigate(['/account', accountId]);
  }
}
