package com.bizflow;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class BizFlowApplication {
    public static void main(String[] args) {
        SpringApplication.run(BizFlowApplication.class, args);
    }
}

# BizFlow — Database Schema

PostgreSQL database `bizflow`. Schema managed by **Flyway** migrations in `backend/src/main/resources/db/migration/`.

## Entity-Relationship Diagram

```mermaid
erDiagram
    USERS {
        bigint id PK
        varchar username UK
        varchar email UK
        varchar password_hash
        varchar role
        boolean enabled
        timestamp created_at
    }

    PRODUCTS {
        bigint id PK
        varchar name
        varchar category
        numeric unit_price
        int stock_quantity
        int reorder_level
        boolean active
        timestamp created_at
        timestamp updated_at
    }

    SALES {
        bigint id PK
        bigint product_id FK
        int quantity
        numeric unit_price
        numeric total_amount
        timestamp sale_date
        varchar status
    }

    EXPENSES {
        bigint id PK
        varchar category
        varchar description
        numeric amount
        timestamp expense_date
        timestamp created_at
    }

    ACTIVITY_LOGS {
        bigint id PK
        varchar action
        varchar description
        varchar username
        timestamp created_at
    }

    PRODUCTS ||--o{ SALES : "sold in"
```

## Tables

### `users`

Stores authenticated application users.

| Column | Type | Constraints |
|--------|------|-------------|
| id | bigint | PK, auto-increment |
| username | varchar(50) | UNIQUE, NOT NULL |
| email | varchar(100) | UNIQUE, NOT NULL |
| password_hash | varchar(255) | NOT NULL, BCrypt hash |
| role | varchar(20) | NOT NULL, default `STAFF` |
| enabled | boolean | NOT NULL, default true |
| created_at | timestamp | NOT NULL |

**Indexes:** `idx_users_username`, `idx_users_email`

### `products`

Product catalogue with inventory tracking.

| Column | Type | Constraints |
|--------|------|-------------|
| id | bigint | PK, auto-increment |
| name | varchar(100) | NOT NULL |
| category | varchar(50) | nullable |
| unit_price | numeric(12,2) | NOT NULL, CHECK >= 0 |
| stock_quantity | int | NOT NULL, CHECK >= 0 |
| reorder_level | int | NOT NULL, CHECK >= 0 |
| active | boolean | NOT NULL, default true |
| created_at | timestamp | NOT NULL |
| updated_at | timestamp | NOT NULL |

**Constraints:** `chk_products_price`, `chk_products_stock`, `chk_products_reorder`
**Indexes:** `idx_products_category`, `idx_products_active`

### `sales`

Recorded sales orders. Each row references one product.

| Column | Type | Constraints |
|--------|------|-------------|
| id | bigint | PK, auto-increment |
| product_id | bigint | FK -> products(id), NOT NULL, ON DELETE RESTRICT |
| quantity | int | NOT NULL, CHECK > 0 |
| unit_price | numeric(12,2) | NOT NULL, snapshot at sale time |
| total_amount | numeric(12,2) | NOT NULL, CHECK >= 0 |
| sale_date | timestamp | NOT NULL |
| status | varchar(20) | NOT NULL, default `COMPLETED` |

**Constraints:** `chk_sales_qty`, `chk_sales_total`
**Indexes:** `idx_sales_product_id`, `idx_sales_date`
**FK behavior:** `ON DELETE RESTRICT` prevents deleting a product that has sales at the DB level, in addition to the service-layer check.

### `expenses`

Business expenses feeding the Net Profit KPI.

| Column | Type | Constraints |
|--------|------|-------------|
| id | bigint | PK, auto-increment |
| category | varchar(50) | NOT NULL |
| description | varchar(255) | nullable |
| amount | numeric(12,2) | NOT NULL, CHECK > 0 |
| expense_date | timestamp | NOT NULL |
| created_at | timestamp | NOT NULL |

**Constraints:** `chk_expenses_amount`
**Indexes:** `idx_expenses_date`

### `activity_logs`

Audit trail of key business actions.

| Column | Type | Constraints |
|--------|------|-------------|
| id | bigint | PK, auto-increment |
| action | varchar(50) | NOT NULL |
| description | varchar(1000) | nullable |
| username | varchar(255) | default `Demo User` |
| created_at | timestamp | NOT NULL |

**Indexes:** `idx_activity_created_at` (DESC)

## Flyway Migrations

All schema changes are versioned in `backend/src/main/resources/db/migration/`. Flyway applies them in order on startup.

| Version | File | Purpose |
|---------|------|---------|
| 0 | `<< Flyway Baseline >>` | Marker for pre-existing Hibernate-created schema |
| 1 | `V1__baseline.sql` | No-op baseline |
| 2 | `V2__add_indexes.sql` | Performance indexes on hot columns |
| 3 | `V3__add_constraints.sql` | CHECK constraints for business rules |
| 4 | `V4__products_soft_delete.sql` | Adds `products.active` column + index |

Configuration in `application.properties`:

```properties
spring.flyway.enabled=true
spring.flyway.baseline-on-migrate=true
spring.flyway.baseline-version=0
spring.jpa.hibernate.ddl-auto=validate
```

Hibernate now only validates entities against the schema. Flyway owns schema evolution.

## Performance Notes

- `idx_sales_date` supports monthly revenue aggregation.
- `idx_sales_product_id` supports the safe-delete check (`existsByProductId`) and top-products aggregation.
- `idx_expenses_date` supports monthly expenses aggregation.
- `idx_products_category` supports the Inventory category filter.
- `idx_activity_created_at DESC` supports newest-first activity listing.
- `idx_products_active` supports filtering active-only products.

## Transactional Behavior

The critical invariant, stock reduction on sale, is enforced at two levels:

1. Service layer: `SaleService.createSale` runs inside `@Transactional`, validates `stockQuantity >= quantity`, decrements stock, inserts the sale. Any failure rolls back the entire transaction.
2. Database layer: `chk_sales_qty`, `chk_sales_total`, `chk_products_stock` prevent invalid values from being committed.

Automated test `SaleServiceTest.saleWithInsufficientStockIsRejected` verifies rollback: a failed sale leaves `products.stock_quantity` unchanged and inserts no sales row.

## Backup / Restore

Scripts in `scripts/`:

- `scripts/backup.ps1` runs `pg_dump -Fc` into `scripts/backups/bizflow_YYYYMMDD_HHMMSS.dump`
- `scripts/restore.ps1 -File <path>` runs `pg_restore --clean --if-exists`

Usage:

```powershell
$env:PGPASSWORD = "your_password"
.\scripts\backup.ps1
.\scripts\restore.ps1 -File .\scripts\backups\bizflow_20261231_120000.dump
```

Both scripts default to `C:\Program Files\PostgreSQL\17\bin`. Update `$psqlBin` in each script if your version differs.

## Local Development Notes

- Local PostgreSQL on port `5432` is the default dev database.
- Docker Compose maps container Postgres to host port `5433`, so it coexists with local Postgres.
- Tests use H2 in-memory via `src/test/resources/application.properties`, with no dependency on local Postgres or env vars.