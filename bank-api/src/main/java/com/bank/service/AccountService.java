package com.bank.service;

import com.bank.dto.BankDtos.*;
import com.bank.exception.AccountNotFoundException;
import com.bank.exception.InsufficientFundsException;
import com.bank.exception.InvalidOperationException;
import com.bank.exception.UserNotFoundException;
import com.bank.model.*;
import com.bank.repository.AccountRepository;
import com.bank.repository.TransactionRepository;
import com.bank.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class AccountService {

    private static final Logger log = LoggerFactory.getLogger(AccountService.class);

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;
    private final ExchangeRateService exchangeRateService;
    private final ExternalLoggingService externalLoggingService;

    public AccountService(AccountRepository accountRepository,
                          TransactionRepository transactionRepository,
                          UserRepository userRepository,
                          ExchangeRateService exchangeRateService,
                          ExternalLoggingService externalLoggingService) {
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
        this.exchangeRateService = exchangeRateService;
        this.externalLoggingService = externalLoggingService;
    }

    public UserResponse getUserById(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found: " + userId));
        List<Account> accounts = accountRepository.findByUserId(userId);
        return mapToUserResponse(user, accounts);
    }

    public List<AccountResponse> getAccountsByUser(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new UserNotFoundException("User not found: " + userId);
        }
        return accountRepository.findByUserId(userId).stream()
                .map(this::mapToAccountResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public AccountResponse createAccount(CreateAccountRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new UserNotFoundException("User not found: " + request.getUserId()));
        Account account = Account.builder()
                .accountNumber(generateAccountNumber())
                .currency(request.getCurrency())
                .balance(BigDecimal.ZERO)
                .user(user)
                .build();
        return mapToAccountResponse(accountRepository.save(account));
    }

    public AccountResponse getAccountById(Long accountId) {
        return mapToAccountResponse(findAccount(accountId));
    }

    @Transactional
    public TransactionResponse deposit(Long accountId, DepositRequest request) {
        Account account = findAccount(accountId);
        account.setBalance(account.getBalance().add(request.getAmount()));
        accountRepository.save(account);
        Transaction transaction = Transaction.builder()
                .account(account).type(TransactionType.DEPOSIT)
                .amount(request.getAmount()).currency(account.getCurrency())
                .balanceAfter(account.getBalance())
                .description(request.getDescription() != null ? request.getDescription() : "Deposit")
                .build();
        return mapToTransactionResponse(transactionRepository.save(transaction));
    }

    @Transactional
    public TransactionResponse debit(Long accountId, DebitRequest request) {
        Account account = findAccount(accountId);
        externalLoggingService.logDebitAttempt(accountId, request.getAmount(), account.getCurrency().name());
        if (account.getBalance().compareTo(request.getAmount()) < 0) {
            throw new InsufficientFundsException(
                    String.format("Insufficient funds. Balance: %s %s, requested: %s",
                            account.getBalance(), account.getCurrency(), request.getAmount()));
        }
        account.setBalance(account.getBalance().subtract(request.getAmount()));
        accountRepository.save(account);
        Transaction transaction = Transaction.builder()
                .account(account).type(TransactionType.DEBIT)
                .amount(request.getAmount().negate()).currency(account.getCurrency())
                .balanceAfter(account.getBalance())
                .description(request.getDescription() != null ? request.getDescription() : "Debit")
                .build();
        return mapToTransactionResponse(transactionRepository.save(transaction));
    }

    public BigDecimal getBalance(Long accountId) {
        return findAccount(accountId).getBalance();
    }

    @Transactional
    public List<TransactionResponse> exchange(ExchangeRequest request) {
        Account fromAccount = findAccount(request.getFromAccountId());
        Account toAccount = findAccount(request.getToAccountId());
        if (fromAccount.getCurrency() == toAccount.getCurrency()) {
            throw new InvalidOperationException("Cannot exchange between accounts with the same currency");
        }
        BigDecimal debitAmount = request.getAmount();
        if (fromAccount.getBalance().compareTo(debitAmount) < 0) {
            throw new InsufficientFundsException(
                    String.format("Insufficient funds in source account. Balance: %s %s",
                            fromAccount.getBalance(), fromAccount.getCurrency()));
        }
        BigDecimal creditAmount = exchangeRateService.convert(debitAmount, fromAccount.getCurrency(), toAccount.getCurrency());
        fromAccount.setBalance(fromAccount.getBalance().subtract(debitAmount));
        accountRepository.save(fromAccount);
        toAccount.setBalance(toAccount.getBalance().add(creditAmount));
        accountRepository.save(toAccount);

        String rateInfo = String.format("Exchange: 1 %s = %s %s",
                fromAccount.getCurrency(),
                exchangeRateService.getRate(fromAccount.getCurrency(), toAccount.getCurrency()),
                toAccount.getCurrency());

        Transaction outTx = Transaction.builder()
                .account(fromAccount).type(TransactionType.EXCHANGE_OUT)
                .amount(debitAmount.negate()).currency(fromAccount.getCurrency())
                .balanceAfter(fromAccount.getBalance()).description(rateInfo).build();
        outTx = transactionRepository.save(outTx);

        Transaction inTx = Transaction.builder()
                .account(toAccount).type(TransactionType.EXCHANGE_IN)
                .amount(creditAmount).currency(toAccount.getCurrency())
                .balanceAfter(toAccount.getBalance()).description(rateInfo)
                .relatedTransactionId(outTx.getId()).build();
        inTx = transactionRepository.save(inTx);

        outTx.setRelatedTransactionId(inTx.getId());
        transactionRepository.save(outTx);

        return List.of(mapToTransactionResponse(outTx), mapToTransactionResponse(inTx));
    }

    public PagedTransactionsResponse getTransactions(Long accountId, int page, int size) {
        if (!accountRepository.existsById(accountId)) {
            throw new AccountNotFoundException("Account not found: " + accountId);
        }
        Pageable pageable = PageRequest.of(page, size);
        Page<Transaction> txPage = transactionRepository.findByAccountIdOrderByCreatedAtDesc(accountId, pageable);
        List<TransactionResponse> transactions = txPage.getContent().stream()
                .map(this::mapToTransactionResponse).collect(Collectors.toList());
        PagedTransactionsResponse resp = new PagedTransactionsResponse();
        resp.setTransactions(transactions);
        resp.setPage(page);
        resp.setSize(size);
        resp.setTotalElements(txPage.getTotalElements());
        resp.setTotalPages(txPage.getTotalPages());
        resp.setHasNext(txPage.hasNext());
        return resp;
    }

    public TransactionResponse getTransactionById(Long transactionId) {
        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new AccountNotFoundException("Transaction not found: " + transactionId));
        return mapToTransactionResponse(transaction);
    }

    public List<ExchangeRateResponse> getAllExchangeRates() {
        return Arrays.stream(Currency.values())
                .flatMap(from -> Arrays.stream(Currency.values())
                        .filter(to -> from != to)
                        .map(to -> {
                            ExchangeRateResponse r = new ExchangeRateResponse();
                            r.setFrom(from); r.setTo(to);
                            r.setRate(exchangeRateService.getRate(from, to));
                            r.setInverseRate(exchangeRateService.getRate(to, from));
                            return r;
                        }))
                .collect(Collectors.toList());
    }

    private Account findAccount(Long accountId) {
        return accountRepository.findById(accountId)
                .orElseThrow(() -> new AccountNotFoundException("Account not found: " + accountId));
    }

    private String generateAccountNumber() {
        return "ACC-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    private AccountResponse mapToAccountResponse(Account account) {
        AccountResponse r = new AccountResponse();
        r.setId(account.getId());
        r.setAccountNumber(account.getAccountNumber());
        r.setCurrency(account.getCurrency());
        r.setBalance(account.getBalance());
        r.setUserId(account.getUser().getId());
        r.setUsername(account.getUser().getUsername());
        return r;
    }

    private TransactionResponse mapToTransactionResponse(Transaction tx) {
        TransactionResponse r = new TransactionResponse();
        r.setId(tx.getId());
        r.setAccountId(tx.getAccount().getId());
        r.setAccountNumber(tx.getAccount().getAccountNumber());
        r.setType(tx.getType());
        r.setAmount(tx.getAmount());
        r.setCurrency(tx.getCurrency());
        r.setBalanceAfter(tx.getBalanceAfter());
        r.setDescription(tx.getDescription());
        r.setCreatedAt(tx.getCreatedAt());
        r.setRelatedTransactionId(tx.getRelatedTransactionId());
        return r;
    }

    private UserResponse mapToUserResponse(User user, List<Account> accounts) {
        UserResponse r = new UserResponse();
        r.setId(user.getId());
        r.setUsername(user.getUsername());
        r.setFullName(user.getFullName());
        r.setAccounts(accounts.stream().map(this::mapToAccountResponse).collect(Collectors.toList()));
        return r;
    }
}
