package com.bank.controller;

import com.bank.dto.BankDtos.*;
import com.bank.service.AccountService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class BankController {

    private final AccountService accountService;

    public BankController(AccountService accountService) {
        this.accountService = accountService;
    }

    @GetMapping("/users/{userId}")
    public ResponseEntity<UserResponse> getUser(@PathVariable Long userId) {
        return ResponseEntity.ok(accountService.getUserById(userId));
    }

    @GetMapping("/users/{userId}/accounts")
    public ResponseEntity<List<AccountResponse>> getUserAccounts(@PathVariable Long userId) {
        return ResponseEntity.ok(accountService.getAccountsByUser(userId));
    }

    @PostMapping("/accounts")
    public ResponseEntity<AccountResponse> createAccount(@Valid @RequestBody CreateAccountRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(accountService.createAccount(request));
    }

    @GetMapping("/accounts/{accountId}")
    public ResponseEntity<AccountResponse> getAccount(@PathVariable Long accountId) {
        return ResponseEntity.ok(accountService.getAccountById(accountId));
    }

    @GetMapping("/accounts/{accountId}/balance")
    public ResponseEntity<Map<String, Object>> getBalance(@PathVariable Long accountId) {
        BigDecimal balance = accountService.getBalance(accountId);
        AccountResponse account = accountService.getAccountById(accountId);
        return ResponseEntity.ok(Map.of(
                "accountId", accountId,
                "balance", balance,
                "currency", account.getCurrency()
        ));
    }

    @PostMapping("/accounts/{accountId}/deposit")
    public ResponseEntity<TransactionResponse> deposit(
            @PathVariable Long accountId,
            @Valid @RequestBody DepositRequest request) {
        return ResponseEntity.ok(accountService.deposit(accountId, request));
    }

    @PostMapping("/accounts/{accountId}/debit")
    public ResponseEntity<TransactionResponse> debit(
            @PathVariable Long accountId,
            @Valid @RequestBody DebitRequest request) {
        return ResponseEntity.ok(accountService.debit(accountId, request));
    }

    @GetMapping("/accounts/{accountId}/transactions")
    public ResponseEntity<PagedTransactionsResponse> getTransactions(
            @PathVariable Long accountId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(accountService.getTransactions(accountId, page, size));
    }

    @GetMapping("/transactions/{transactionId}")
    public ResponseEntity<TransactionResponse> getTransaction(@PathVariable Long transactionId) {
        return ResponseEntity.ok(accountService.getTransactionById(transactionId));
    }

    @PostMapping("/exchange")
    public ResponseEntity<List<TransactionResponse>> exchange(@Valid @RequestBody ExchangeRequest request) {
        return ResponseEntity.ok(accountService.exchange(request));
    }

    @GetMapping("/exchange/rates")
    public ResponseEntity<List<ExchangeRateResponse>> getExchangeRates() {
        return ResponseEntity.ok(accountService.getAllExchangeRates());
    }
}
