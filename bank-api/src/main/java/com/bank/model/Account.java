package com.bank.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "accounts")
public class Account {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String accountNumber;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Currency currency;

    @Column(nullable = false, precision = 19, scale = 4)
    private BigDecimal balance = BigDecimal.ZERO;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @OneToMany(mappedBy = "account", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Transaction> transactions = new ArrayList<>();

    public Account() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getAccountNumber() { return accountNumber; }
    public void setAccountNumber(String accountNumber) { this.accountNumber = accountNumber; }
    public Currency getCurrency() { return currency; }
    public void setCurrency(Currency currency) { this.currency = currency; }
    public BigDecimal getBalance() { return balance; }
    public void setBalance(BigDecimal balance) { this.balance = balance; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public List<Transaction> getTransactions() { return transactions; }
    public void setTransactions(List<Transaction> transactions) { this.transactions = transactions; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private Long id;
        private String accountNumber;
        private Currency currency;
        private BigDecimal balance = BigDecimal.ZERO;
        private User user;
        private List<Transaction> transactions = new ArrayList<>();

        public Builder id(Long id) { this.id = id; return this; }
        public Builder accountNumber(String v) { this.accountNumber = v; return this; }
        public Builder currency(Currency v) { this.currency = v; return this; }
        public Builder balance(BigDecimal v) { this.balance = v; return this; }
        public Builder user(User v) { this.user = v; return this; }
        public Builder transactions(List<Transaction> v) { this.transactions = v; return this; }

        public Account build() {
            Account a = new Account();
            a.id = id; a.accountNumber = accountNumber; a.currency = currency;
            a.balance = balance; a.user = user; a.transactions = transactions;
            return a;
        }
    }
}
