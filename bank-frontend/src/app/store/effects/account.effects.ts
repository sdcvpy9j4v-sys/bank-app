import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import * as BankActions from '../actions/bank.actions';
import { BankService } from '../../services/bank.service';

@Injectable()
export class AccountEffects {
  constructor(private actions$: Actions, private bankService: BankService) {}

  loadUserAccounts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BankActions.loadUserAccounts),
      switchMap(({ userId }) =>
        this.bankService.getUserAccounts(userId).pipe(
          map(accounts => BankActions.loadUserAccountsSuccess({ accounts })),
          catchError(err => of(BankActions.loadUserAccountsFailure({ error: err.message })))
        )
      )
    )
  );

  loadAccount$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BankActions.loadAccount),
      switchMap(({ accountId }) =>
        this.bankService.getAccount(accountId).pipe(
          map(account => BankActions.loadAccountSuccess({ account })),
          catchError(err => of(BankActions.loadAccountFailure({ error: err.message })))
        )
      )
    )
  );
}
