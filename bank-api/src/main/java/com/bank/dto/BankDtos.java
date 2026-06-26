package com.bank.dto;

import com.bank.model.Currency;
import com.bank.model.TransactionType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class BankDtos {

    public static class DepositRequest {
        @NotNull @DecimalMin("0.01")
        private BigDecimal amount;
        private String description;
        public BigDecimal getAmount() { return amount; }
        public void setAmount(BigDecimal amount) { this.amount = amount; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
    }

    public static class DebitRequest {
        @NotNull @DecimalMin("0.01")
        private BigDecimal amount;
        private String description;
        public BigDecimal getAmount() { return amount; }
        public void setAmount(BigDecimal amount) { this.amount = amount; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
    }

    public static class ExchangeRequest {
        @NotNull private Long fromAccountId;
        @NotNull private Long toAccountId;
        @NotNull @DecimalMin("0.01") private BigDecimal amount;
        public Long getFromAccountId() { return fromAccountId; }
        public void setFromAccountId(Long v) { this.fromAccountId = v; }
        public Long getToAccountId() { return toAccountId; }
        public void setToAccountId(Long v) { this.toAccountId = v; }
        public BigDecimal getAmount() { return amount; }
        public void setAmount(BigDecimal v) { this.amount = v; }
    }

    public static class CreateAccountRequest {
        @NotNull private Long userId;
        @NotNull private Currency currency;
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public Currency getCurrency() { return currency; }
        public void setCurrency(Currency currency) { this.currency = currency; }
    }

    public static class AccountResponse {
        private Long id; private String accountNumber; private Currency currency;
        private BigDecimal balance; private Long userId; private String username;
        public Long getId() { return id; } public void setId(Long id) { this.id = id; }
        public String getAccountNumber() { return accountNumber; } public void setAccountNumber(String v) { this.accountNumber = v; }
        public Currency getCurrency() { return currency; } public void setCurrency(Currency v) { this.currency = v; }
        public BigDecimal getBalance() { return balance; } public void setBalance(BigDecimal v) { this.balance = v; }
        public Long getUserId() { return userId; } public void setUserId(Long v) { this.userId = v; }
        public String getUsername() { return username; } public void setUsername(String v) { this.username = v; }
    }

    public static class TransactionResponse {
        private Long id; private Long accountId; private String accountNumber;
        private TransactionType type; private BigDecimal amount; private Currency currency;
        private BigDecimal balanceAfter; private String description;
        private LocalDateTime createdAt; private Long relatedTransactionId;
        public Long getId() { return id; } public void setId(Long v) { this.id = v; }
        public Long getAccountId() { return accountId; } public void setAccountId(Long v) { this.accountId = v; }
        public String getAccountNumber() { return accountNumber; } public void setAccountNumber(String v) { this.accountNumber = v; }
        public TransactionType getType() { return type; } public void setType(TransactionType v) { this.type = v; }
        public BigDecimal getAmount() { return amount; } public void setAmount(BigDecimal v) { this.amount = v; }
        public Currency getCurrency() { return currency; } public void setCurrency(Currency v) { this.currency = v; }
        public BigDecimal getBalanceAfter() { return balanceAfter; } public void setBalanceAfter(BigDecimal v) { this.balanceAfter = v; }
        public String getDescription() { return description; } public void setDescription(String v) { this.description = v; }
        public LocalDateTime getCreatedAt() { return createdAt; } public void setCreatedAt(LocalDateTime v) { this.createdAt = v; }
        public Long getRelatedTransactionId() { return relatedTransactionId; } public void setRelatedTransactionId(Long v) { this.relatedTransactionId = v; }
    }

    public static class UserResponse {
        private Long id; private String username; private String fullName; private List<AccountResponse> accounts;
        public Long getId() { return id; } public void setId(Long v) { this.id = v; }
        public String getUsername() { return username; } public void setUsername(String v) { this.username = v; }
        public String getFullName() { return fullName; } public void setFullName(String v) { this.fullName = v; }
        public List<AccountResponse> getAccounts() { return accounts; } public void setAccounts(List<AccountResponse> v) { this.accounts = v; }
    }

    public static class ExchangeRateResponse {
        private Currency from; private Currency to; private BigDecimal rate; private BigDecimal inverseRate;
        public Currency getFrom() { return from; } public void setFrom(Currency v) { this.from = v; }
        public Currency getTo() { return to; } public void setTo(Currency v) { this.to = v; }
        public BigDecimal getRate() { return rate; } public void setRate(BigDecimal v) { this.rate = v; }
        public BigDecimal getInverseRate() { return inverseRate; } public void setInverseRate(BigDecimal v) { this.inverseRate = v; }
    }

    public static class PagedTransactionsResponse {
        private List<TransactionResponse> transactions; private int page; private int size;
        private long totalElements; private int totalPages; private boolean hasNext;
        public List<TransactionResponse> getTransactions() { return transactions; } public void setTransactions(List<TransactionResponse> v) { this.transactions = v; }
        public int getPage() { return page; } public void setPage(int v) { this.page = v; }
        public int getSize() { return size; } public void setSize(int v) { this.size = v; }
        public long getTotalElements() { return totalElements; } public void setTotalElements(long v) { this.totalElements = v; }
        public int getTotalPages() { return totalPages; } public void setTotalPages(int v) { this.totalPages = v; }
        public boolean isHasNext() { return hasNext; } public void setHasNext(boolean v) { this.hasNext = v; }
    }
}
