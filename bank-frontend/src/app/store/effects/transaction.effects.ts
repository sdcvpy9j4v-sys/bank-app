import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import * as BankActions from '../actions/bank.actions';
import { BankService } from '../../services/bank.service';

@Injectable()
export class TransactionEffects {
  constructor(private actions$: Actions, private bankService: BankService) {}

  loadTransactions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BankActions.loadTransactions),
      switchMap(({ accountId, page, size }) =>
        this.bankService.getTransactions(accountId, page, size).pipe(
          map(paged => BankActions.loadTransactionsSuccess({ paged, append: page > 0 })),
          catchError(err => of(BankActions.loadTransactionsFailure({ error: err.message })))
        )
      )
    )
  );

  loadTransaction$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BankActions.loadTransaction),
      switchMap(({ transactionId }) =>
        this.bankService.getTransaction(transactionId).pipe(
          map(transaction => BankActions.loadTransactionSuccess({ transaction })),
          catchError(err => of(BankActions.loadTransactionFailure({ error: err.message })))
        )
      )
    )
  );
}
