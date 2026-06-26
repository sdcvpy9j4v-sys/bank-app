package com.bank.config;

import com.bank.model.*;
import com.bank.repository.AccountRepository;
import com.bank.repository.TransactionRepository;
import com.bank.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;

    public DataInitializer(UserRepository userRepository,
                           AccountRepository accountRepository,
                           TransactionRepository transactionRepository) {
        this.userRepository = userRepository;
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
    }

    @Override
    public void run(String... args) {
        log.info("Initializing test data...");

        User alice = new User();
        alice.setUsername("alice"); alice.setFullName("Alice Johnson");
        alice = userRepository.save(alice);

        User bob = new User();
        bob.setUsername("bob"); bob.setFullName("Bob Smith");
        bob = userRepository.save(bob);

        Account aliceEur = saveAccount("ACC-" + uid(), Currency.EUR, new BigDecimal("5000.00"), alice);
        Account aliceUsd = saveAccount("ACC-" + uid(), Currency.USD, new BigDecimal("3000.00"), alice);
        Account aliceSek = saveAccount("ACC-" + uid(), Currency.SEK, new BigDecimal("50000.00"), alice);
        Account bobGbp   = saveAccount("ACC-" + uid(), Currency.GBP, new BigDecimal("2000.00"), bob);
        Account bobVnd   = saveAccount("ACC-" + uid(), Currency.VND, new BigDecimal("10000000.00"), bob);

        LocalDateTime now = LocalDateTime.now();
        BigDecimal bal = BigDecimal.ZERO;
        Object[][] seedTxs = {
            { TransactionType.DEPOSIT, "1000.00",  "Initial deposit",   now.minusDays(30) },
            { TransactionType.DEPOSIT, "2000.00",  "Salary",            now.minusDays(25) },
            { TransactionType.DEBIT,   "-200.00",  "Rent payment",      now.minusDays(20) },
            { TransactionType.DEPOSIT, "500.00",   "Freelance income",  now.minusDays(15) },
            { TransactionType.DEBIT,   "-100.00",  "Grocery shopping",  now.minusDays(12) },
            { TransactionType.DEPOSIT, "2000.00",  "Salary",            now.minusDays(10) },
            { TransactionType.DEBIT,   "-300.00",  "Utilities",         now.minusDays(8)  },
            { TransactionType.EXCHANGE_OUT, "-200.00", "Exchange EUR->USD", now.minusDays(5) },
            { TransactionType.DEPOSIT, "500.00",   "Bonus",             now.minusDays(3)  },
            { TransactionType.DEBIT,   "-100.00",  "Online shopping",   now.minusDays(1)  },
        };

        for (Object[] row : seedTxs) {
            BigDecimal amount = new BigDecimal((String) row[1]);
            bal = bal.add(amount);
            Transaction tx = new Transaction();
            tx.setAccount(aliceEur);
            tx.setType((TransactionType) row[0]);
            tx.setAmount(amount);
            tx.setCurrency(Currency.EUR);
            tx.setBalanceAfter(bal);
            tx.setDescription((String) row[2]);
            tx.setCreatedAt((LocalDateTime) row[3]);
            transactionRepository.save(tx);
        }

        Transaction bobTx = new Transaction();
        bobTx.setAccount(bobGbp); bobTx.setType(TransactionType.DEPOSIT);
        bobTx.setAmount(new BigDecimal("2000.00")); bobTx.setCurrency(Currency.GBP);
        bobTx.setBalanceAfter(new BigDecimal("2000.00")); bobTx.setDescription("Initial deposit");
        bobTx.setCreatedAt(now.minusDays(10));
        transactionRepository.save(bobTx);

        log.info("Test data initialized: alice(id={}), bob(id={})", alice.getId(), bob.getId());
        log.info("Alice accounts: EUR id={}, USD id={}, SEK id={}", aliceEur.getId(), aliceUsd.getId(), aliceSek.getId());
        log.info("Bob accounts: GBP id={}, VND id={}", bobGbp.getId(), bobVnd.getId());
    }

    private Account saveAccount(String number, Currency currency, BigDecimal balance, User user) {
        Account a = new Account();
        a.setAccountNumber(number); a.setCurrency(currency); a.setBalance(balance); a.setUser(user);
        return accountRepository.save(a);
    }

    private String uid() {
        return UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }
}
