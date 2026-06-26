# Bank App — Full Stack (Spring Boot + Angular)

## Project Structure

```
bank-api/          → Spring Boot REST API (Part 1)
bank-frontend/     → Angular 17 SPA (Part 2)
```

---

## Part 1 — Spring Boot REST API

### Tech Stack
- Java 17 + Spring Boot 3.2
- Spring Data JPA + H2 (in-memory)
- Spring WebFlux (WebClient for external HTTP call)
- Lombok

### Running the API

```bash
cd bank-api
./mvnw spring-boot:run
# API runs on http://localhost:8080
# H2 console: http://localhost:8080/h2-console  (JDBC URL: jdbc:h2:mem:bankdb)
```

### Preloaded Test Data

| User  | ID | Accounts |
|-------|----|----------|
| Alice | 1  | EUR (id=1), USD (id=2), SEK (id=3) |
| Bob   | 2  | GBP (id=4), VND (id=5) |

Alice's EUR account has 10 seed transactions for chart/scroll testing.

### API Endpoints

#### Users
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/users/{userId}` | Get user + accounts |
| GET | `/api/users/{userId}/accounts` | Get all accounts for user |

#### Accounts
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/accounts` | Create account |
| GET | `/api/accounts/{id}` | Get account |
| GET | `/api/accounts/{id}/balance` | Get balance |
| POST | `/api/accounts/{id}/deposit` | Deposit money |
| POST | `/api/accounts/{id}/debit` | Debit money (calls external logger first) |
| GET | `/api/accounts/{id}/transactions?page=0&size=10` | Paginated transaction history |

#### Transactions
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/transactions/{id}` | Get single transaction |

#### Exchange
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/exchange` | Exchange between two accounts |
| GET | `/api/exchange/rates` | All fixed exchange rates |

### Example Requests

```bash
# Deposit €100 to Alice's EUR account
curl -X POST http://localhost:8080/api/accounts/1/deposit \
  -H "Content-Type: application/json" \
  -d '{"amount": 100.00, "description": "Test deposit"}'

# Debit €50 (triggers external logging call to httpstat.us)
curl -X POST http://localhost:8080/api/accounts/1/debit \
  -H "Content-Type: application/json" \
  -d '{"amount": 50.00, "description": "Test debit"}'

# Exchange 100 EUR → USD
curl -X POST http://localhost:8080/api/exchange \
  -H "Content-Type: application/json" \
  -d '{"fromAccountId": 1, "toAccountId": 2, "amount": 100.00}'

# Get transactions (page 0, 10 per page)
curl http://localhost:8080/api/accounts/1/transactions?page=0&size=10
```

### Fixed Exchange Rates (relative to EUR)
| Currency | Rate vs EUR |
|----------|------------|
| EUR | 1.00 |
| USD | 1.08 |
| SEK | 11.25 |
| GBP | 0.86 |
| VND | 27500.00 |

### External Logging (Debit Simulation)
Before every debit, the service calls `https://httpstat.us/200` to simulate
an external compliance/logging system. If the call fails, a warning is logged
but the transaction proceeds (non-blocking fire-and-forget).

---

## Part 2 — Angular SPA

### Tech Stack
- Angular 17 (standalone components)
- NgRx Store + Effects + Selectors (state management)
- ng2-charts + Chart.js (balance line chart)
- jsPDF + jspdf-autotable (PDF export)

### Running the Frontend

```bash
cd bank-frontend
npm install
npm start
# App runs on http://localhost:4200
```

> Make sure the Spring Boot API is running first on port 8080.

### Pages

#### Home (`/`)
- Shows all accounts for the current user (Alice, userId=1)
- Displays balance and currency per account
- Click any account card → Account Overview

#### Account Overview (`/account/:id`)
- Account info (number, currency, balance)
- **Line chart** of historical balance over time
- **Infinite scroll** transaction list (loads 10 at a time as you scroll down)
- Click any transaction row → Transaction Overview

#### Transaction Overview (`/transaction/:id`)
- Full transaction details
- **Export PDF** button — downloads a formatted PDF summary
- Link to related transaction (for exchange operations)

### NgRx State Shape
```
AppState {
  accounts: {
    accounts: Account[]          // all user accounts
    selectedAccount: Account     // currently viewed account
    loading: boolean
    error: string | null
  }
  transactions: {
    transactions: Transaction[]  // accumulated (infinite scroll)
    selectedTransaction: Transaction
    currentPage: number
    totalPages: number
    hasNext: boolean
    loading: boolean
    error: string | null
  }
}
```

---

## Architecture Notes

- **Debiting** always contacts the external system first (httpstat.us). If it times out (5s), the debit still proceeds with a logged warning.
- **Currency exchange** is atomic — both the debit and credit happen in the same `@Transactional` method. Exchange transactions link to each other via `relatedTransactionId`.
- **Infinite scroll** is implemented with a `HostListener('window:scroll')` in the AccountComponent, dispatching NgRx `loadTransactions` actions with `append: true` for pages > 0.
- **PDF** is generated entirely client-side via jsPDF (no server involvement).
