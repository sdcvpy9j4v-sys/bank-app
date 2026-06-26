import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { Transaction } from '../../models/bank.models';
import { AppState } from '../../store/reducers';
import * as BankActions from '../../store/actions/bank.actions';
import { selectSelectedTransaction, selectTransactionsLoading } from '../../store/selectors/bank.selectors';
import { PdfService } from '../../services/pdf.service';

@Component({
  selector: 'app-transaction',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="page">
      <a class="back-link" (click)="goBack()">← Back</a>

      <div *ngIf="loading$ | async" class="loading">Loading transaction...</div>

      <ng-container *ngIf="transaction$ | async as tx">
        <header class="tx-header">
          <div>
            <div class="tx-type-badge" [class]="'type--' + tx.type.toLowerCase()">
              {{ typeLabel(tx.type) }}
            </div>
            <h1>Transaction #{{ tx.id }}</h1>
          </div>
          <button class="btn-export" (click)="exportPdf(tx)">
            ⬇ Export PDF
          </button>
        </header>

        <div class="detail-card">
          <div class="detail-row">
            <span class="label">Account</span>
            <span class="value">{{ tx.accountNumber }}</span>
          </div>
          <div class="detail-row">
            <span class="label">Date & Time</span>
            <span class="value">{{ tx.createdAt | date:'medium' }}</span>
          </div>
          <div class="detail-row">
            <span class="label">Amount</span>
            <span class="value amount" [class.positive]="tx.amount > 0" [class.negative]="tx.amount < 0">
              {{ tx.amount > 0 ? '+' : '' }}{{ tx.amount | number:'1.2-4' }} {{ tx.currency }}
            </span>
          </div>
          <div class="detail-row">
            <span class="label">Balance After</span>
            <span class="value">{{ tx.balanceAfter | number:'1.2-4' }} {{ tx.currency }}</span>
          </div>
          <div class="detail-row" *ngIf="tx.description">
            <span class="label">Description</span>
            <span class="value">{{ tx.description }}</span>
          </div>
          <div class="detail-row" *ngIf="tx.relatedTransactionId">
            <span class="label">Related Transaction</span>
            <a class="value link" [routerLink]="['/transaction', tx.relatedTransactionId]">
              #{{ tx.relatedTransactionId }}
            </a>
          </div>
        </div>
      </ng-container>
    </div>
  `,
  styles: [`
    .page { max-width: 700px; margin: 0 auto; padding: 24px 16px; }
    .back-link { color: #3c50e0; text-decoration: none; font-size: 14px; cursor: pointer; display: inline-block; margin-bottom: 20px; }
    .tx-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; }
    h1 { font-size: 22px; margin: 8px 0 0; color: #1a1a2e; }
    .tx-type-badge {
      font-size: 12px; font-weight: 700; border-radius: 6px; padding: 3px 10px;
      display: inline-block; text-transform: uppercase;
    }
    .type--deposit { background: #e8f5e9; color: #2e7d32; }
    .type--debit { background: #ffebee; color: #c62828; }
    .type--exchange_in { background: #e3f2fd; color: #1565c0; }
    .type--exchange_out { background: #fff3e0; color: #e65100; }
    .btn-export {
      background: #3c50e0; color: #fff; border: none; border-radius: 8px;
      padding: 10px 18px; font-size: 14px; font-weight: 600; cursor: pointer;
    }
    .btn-export:hover { background: #2c3fc0; }
    .detail-card { background: #fff; border: 1px solid #e0e0e0; border-radius: 12px; overflow: hidden; }
    .detail-row {
      display: flex; justify-content: space-between; align-items: center;
      padding: 16px 24px; border-bottom: 1px solid #f0f0f0;
    }
    .detail-row:last-child { border-bottom: none; }
    .label { font-size: 14px; color: #888; }
    .value { font-size: 14px; color: #1a1a2e; font-weight: 500; }
    .value.amount { font-size: 18px; font-weight: 700; }
    .value.positive { color: #2e7d32; }
    .value.negative { color: #c62828; }
    .value.link { color: #3c50e0; cursor: pointer; }
    .loading { text-align: center; padding: 40px; color: #999; }
  `]
})
export class TransactionComponent implements OnInit {
  transaction$: Observable<Transaction | null>;
  loading$: Observable<boolean>;

  constructor(
    private route: ActivatedRoute,
    private store: Store<AppState>,
    private pdfService: PdfService
  ) {
    this.transaction$ = this.store.select(selectSelectedTransaction);
    this.loading$ = this.store.select(selectTransactionsLoading);
  }

  ngOnInit(): void {
    const transactionId = Number(this.route.snapshot.paramMap.get('id'));
    this.store.dispatch(BankActions.loadTransaction({ transactionId }));
  }

  typeLabel(type: string): string {
    return { DEPOSIT: 'Deposit', DEBIT: 'Debit', EXCHANGE_IN: 'Exchange In', EXCHANGE_OUT: 'Exchange Out' }[type] ?? type;
  }

  async exportPdf(tx: Transaction): Promise<void> {
    await this.pdfService.exportTransaction(tx);
  }

  goBack(): void {
    window.history.back();
  }
}
