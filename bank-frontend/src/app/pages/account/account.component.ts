import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable, Subject } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartType } from 'chart.js';
import { Account, Transaction } from '../../models/bank.models';
import { AppState } from '../../store/reducers';
import * as BankActions from '../../store/actions/bank.actions';
import {
  selectSelectedAccount,
  selectTransactions,
  selectTransactionsHasNext,
  selectTransactionsCurrentPage,
  selectTransactionsLoading,
} from '../../store/selectors/bank.selectors';

const PAGE_SIZE = 10;

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [CommonModule, RouterModule, BaseChartDirective],
  template: `
    <div class="page">
      <a class="back-link" routerLink="/">← Back to Accounts</a>

      <ng-container *ngIf="account$ | async as account">
        <header class="account-header">
          <div>
            <h1>{{ account.accountNumber }}</h1>
            <span class="badge">{{ account.currency }}</span>
          </div>
          <div class="balance-block">
            <div class="balance-label">Current Balance</div>
            <div class="balance-value">
              {{ account.balance | number:'1.2-2' }} {{ account.currency }}
            </div>
          </div>
        </header>
      </ng-container>

      <!-- Balance Chart -->
      <section class="chart-section" *ngIf="chartData.datasets[0].data.length > 0">
        <h2>Balance History</h2>
        <div class="chart-wrapper">
          <canvas baseChart
            [data]="chartData"
            [options]="chartOptions"
            [type]="'line'">
          </canvas>
        </div>
      </section>

      <!-- Transaction List -->
      <section class="transactions-section">
        <h2>Transactions</h2>

        <div *ngIf="transactions$ | async as transactions">
          <div *ngIf="transactions.length === 0 && !(loading$ | async)" class="empty">
            No transactions yet.
          </div>

          <div class="tx-list">
            <div
              class="tx-row"
              *ngFor="let tx of transactions"
              (click)="goToTransaction(tx.id)"
            >
              <div class="tx-type" [class]="'tx-type--' + tx.type.toLowerCase()">
                {{ typeLabel(tx.type) }}
              </div>
              <div class="tx-info">
                <div class="tx-desc">{{ tx.description || '—' }}</div>
                <div class="tx-date">{{ tx.createdAt | date:'medium' }}</div>
              </div>
              <div class="tx-amount" [class.positive]="tx.amount > 0" [class.negative]="tx.amount < 0">
                {{ tx.amount > 0 ? '+' : '' }}{{ tx.amount | number:'1.2-2' }} {{ tx.currency }}
              </div>
              <div class="tx-balance">{{ tx.balanceAfter | number:'1.2-2' }}</div>
            </div>
          </div>

          <div *ngIf="loading$ | async" class="loading">Loading...</div>

          <div *ngIf="hasNext$ | async" class="load-more-sentinel" #sentinel>
            <span *ngIf="!(loading$ | async)">Scroll for more</span>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .page { max-width: 960px; margin: 0 auto; padding: 24px 16px; }
    .back-link { color: #3c50e0; text-decoration: none; font-size: 14px; display: inline-block; margin-bottom: 20px; }
    .account-header {
      display: flex; justify-content: space-between; align-items: flex-start;
      background: #fff; border: 1px solid #e0e0e0; border-radius: 12px;
      padding: 24px; margin-bottom: 24px;
    }
    h1 { font-size: 22px; margin: 0 0 6px; color: #1a1a2e; font-family: monospace; }
    .badge {
      font-size: 12px; font-weight: 600; background: #eef0fd; color: #3c50e0;
      border-radius: 6px; padding: 2px 10px;
    }
    .balance-label { font-size: 12px; color: #999; text-align: right; }
    .balance-value { font-size: 28px; font-weight: 700; color: #1a1a2e; text-align: right; }
    .chart-section { background: #fff; border: 1px solid #e0e0e0; border-radius: 12px; padding: 24px; margin-bottom: 24px; }
    .chart-wrapper { height: 220px; }
    h2 { font-size: 16px; font-weight: 600; color: #333; margin: 0 0 16px; }
    .transactions-section { background: #fff; border: 1px solid #e0e0e0; border-radius: 12px; padding: 24px; }
    .tx-list { }
    .tx-row {
      display: flex; align-items: center; gap: 12px; padding: 14px 0;
      border-bottom: 1px solid #f0f0f0; cursor: pointer; transition: background 0.1s;
    }
    .tx-row:hover { background: #fafbff; }
    .tx-type {
      font-size: 11px; font-weight: 600; border-radius: 6px; padding: 3px 8px;
      white-space: nowrap; text-transform: uppercase;
    }
    .tx-type--deposit { background: #e8f5e9; color: #2e7d32; }
    .tx-type--debit { background: #ffebee; color: #c62828; }
    .tx-type--exchange_in { background: #e3f2fd; color: #1565c0; }
    .tx-type--exchange_out { background: #fff3e0; color: #e65100; }
    .tx-info { flex: 1; min-width: 0; }
    .tx-desc { font-size: 14px; color: #333; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .tx-date { font-size: 12px; color: #999; margin-top: 2px; }
    .tx-amount { font-weight: 600; white-space: nowrap; }
    .tx-amount.positive { color: #2e7d32; }
    .tx-amount.negative { color: #c62828; }
    .tx-balance { font-size: 13px; color: #666; white-space: nowrap; min-width: 80px; text-align: right; }
    .loading, .empty { text-align: center; padding: 24px; color: #999; }
    .load-more-sentinel { text-align: center; padding: 16px; color: #aaa; font-size: 13px; }
  `]
})
export class AccountComponent implements OnInit, OnDestroy {
  account$: Observable<Account | null>;
  transactions$: Observable<Transaction[]>;
  hasNext$: Observable<boolean>;
  loading$: Observable<boolean>;

  private destroy$ = new Subject<void>();
  private accountId!: number;
  private currentPage = 0;
  private isLoading = false;
  private hasNext = false;

  chartData: ChartConfiguration['data'] = {
    labels: [],
    datasets: [{
      data: [],
      label: 'Balance',
      borderColor: '#3c50e0',
      backgroundColor: 'rgba(60,80,224,0.08)',
      fill: true,
      tension: 0.3,
      pointRadius: 3,
    }]
  };

  chartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { maxTicksLimit: 6, font: { size: 11 } } },
      y: { ticks: { font: { size: 11 } } }
    }
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private store: Store<AppState>
  ) {
    this.account$ = this.store.select(selectSelectedAccount);
    this.transactions$ = this.store.select(selectTransactions);
    this.hasNext$ = this.store.select(selectTransactionsHasNext);
    this.loading$ = this.store.select(selectTransactionsLoading);
  }

  ngOnInit(): void {
    this.accountId = Number(this.route.snapshot.paramMap.get('id'));
    this.store.dispatch(BankActions.resetTransactions());
    this.store.dispatch(BankActions.loadAccount({ accountId: this.accountId }));
    this.loadPage(0);

    // Track state for infinite scroll
    this.store.select(selectTransactionsLoading)
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.isLoading = loading);

    this.store.select(selectTransactionsHasNext)
      .pipe(takeUntil(this.destroy$))
      .subscribe(h => this.hasNext = h);

    this.store.select(selectTransactionsCurrentPage)
      .pipe(takeUntil(this.destroy$))
      .subscribe(p => this.currentPage = p);

    // Build chart from transactions
    this.store.select(selectTransactions)
      .pipe(takeUntil(this.destroy$))
      .subscribe(txs => this.buildChart(txs));
  }

  @HostListener('window:scroll')
  onScroll(): void {
    const nearBottom = window.innerHeight + window.scrollY >= document.body.scrollHeight - 200;
    if (nearBottom && !this.isLoading && this.hasNext) {
      this.loadPage(this.currentPage + 1);
    }
  }

  private loadPage(page: number): void {
    this.store.dispatch(BankActions.loadTransactions({
      accountId: this.accountId,
      page,
      size: PAGE_SIZE
    }));
  }

  private buildChart(transactions: Transaction[]): void {
    // Transactions are newest-first; reverse for chronological chart
    const sorted = [...transactions].reverse();
    this.chartData = {
      labels: sorted.map(tx => new Date(tx.createdAt).toLocaleDateString()),
      datasets: [{
        ...this.chartData.datasets[0],
        data: sorted.map(tx => tx.balanceAfter)
      }]
    };
  }

  typeLabel(type: string): string {
    return { DEPOSIT: 'Deposit', DEBIT: 'Debit', EXCHANGE_IN: 'FX In', EXCHANGE_OUT: 'FX Out' }[type] ?? type;
  }

  goToTransaction(id: number): void {
    this.router.navigate(['/transaction', id]);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
