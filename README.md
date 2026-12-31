# BizFlow

**Turn business data into better decisions.**

BizFlow is a full-stack business intelligence and spreadsheet management platform for small businesses. It centralises products, inventory, sales, expenses, and business performance in one dashboard with an editable spreadsheet-style data workspace.

---

## Problem Statement

Small businesses often maintain sales, stock, and expense records in separate spreadsheets. Manual updates cause calculation mistakes, duplicate data, and delayed reporting. BizFlow solves this with a central dashboard, automatic calculations, validation, real expense tracking, JWT authentication, and an audit trail.

---

## Features

### Authentication
- Real user accounts stored in PostgreSQL (`users` table)
- Passwords hashed with BCrypt
- JWT-based stateless authentication (HS384 signed)
- Register new account, login, logout
- Protected routes on frontend (axios interceptor adds `Authorization: Bearer <token>`)
- Seeded users: `admin / admin123` (ADMIN), `staff / staff123` (STAFF)
- 401/403 responses auto-redirect to login

### Dashboard
- KPI cards: Total Revenue, Total Expenses (real), Net Profit, Total Products, Low Stock Items, Total Sales
- Monthly revenue bar chart (last 6 months)
- Top-selling products pie chart
- Revenue / Expenses / Profit breakdown chart
- All values calculated from live database data

### Inventory Management
- Product table with ID, Name, Category, Unit Price, Stock, Reorder Level, Status
- Add, edit, delete products (delete blocked if sales reference the product)
- Search by name, filter by category, filter by stock status
- Low Stock badge when `stockQuantity <= reorderLevel`
- Bean Validation: name required, price/stock/reorder >= 0

### Sales Management
- Sales table with Order ID, Date, Product, Quantity, Unit Price, Total, Status
- Record a sale — total auto-calculated as `quantity × unitPrice`
- **Transactional stock reduction** with `@Transactional`
- **Insufficient stock rejected** with clear 400 error
- Failed sale does not partially update inventory

### Expense Management
- Real expenses table: Date, Category, Description, Amount
- Full CRUD with validation (amount > 0, category required)
- Category filter + search + running total badge
- Feeds the Dashboard's Total Expenses and Net Profit KPIs

### Spreadsheet-Style Data Workspace
- Editable grid with inline cell editing for Unit Price, Stock, Reorder Level
- Yellow highlight = unsaved changes, Red = invalid values
- Calculated column: Stock Value = Unit Price × Stock
- Save Changes persists via backend API
- Reset discards unsaved edits
- Search filter

### Activity Log
- Records: PRODUCT_CREATED, PRODUCT_UPDATED, PRODUCT_DELETED, SALE_CREATED, INVENTORY_UPDATED, EXPENSE_CREATED/UPDATED/DELETED
- Displays action badge, description, user, timestamp

### Export
- Export products to CSV (`/api/products/export`)
- Export sales to CSV (`/api/sales/export`)

---

## Tech Stack

### Backend
| Component | Technology |
|-----------|-----------|
| Language | Java 17 |
| Framework | Spring Boot 3.2.5 |
| Web | Spring Web (REST) |
| Security | Spring Security + JWT (jjwt 0.12.6) |
| Persistence | Spring Data JPA (Hibernate) |
| Validation | Bean Validation (DTO-level) |
| Database (prod) | PostgreSQL |
| Database (tests) | H2 in-memory |
| Build | Maven |

### Frontend
| Component | Technology |
|-----------|-----------|
| Framework | React 18 |
| Build tool | Vite |
| Routing | react-router-dom |
| HTTP | axios (with JWT interceptor) |
| Charts | recharts |
| Icons | lucide-react |
| Notifications | react-hot-toast |
| Styling | Custom CSS (`src/index.css`) |

---

## Architecture


**Key design decisions:**
- Business logic in `service` classes, not controllers
- `@Transactional` on `SaleService.createSale` ensures stock check + decrement + sale insert are atomic
- DTOs with Bean Validation (`ProductRequest`, `SaleRequest`, `ExpenseRequest`, `AuthRequest`, `RegisterRequest`) — controllers use `@Valid`, service-layer manual checks removed
- `GlobalExceptionHandler` returns field-level validation errors as JSON: `{"fieldErrors": {"unitPrice": "Unit price must be 0 or greater"}}`
- Money uses `BigDecimal` (not float/double) to avoid rounding errors
- Secrets (DB_PASSWORD, JWT_SECRET) come from environment variables / `.env` file — never committed

---

## Database Design

### Users
| Field | Type | Notes |
|-------|------|-------|
| id | Long | PK |
| username | String | unique, 3-50 chars |
| email | String | unique, valid email |
| passwordHash | String | BCrypt |
| role | String | ADMIN / STAFF |
| enabled | Boolean | default true |
| createdAt | LocalDateTime | |

### Products
| Field | Type | Notes |
|-------|------|-------|
| id | Long | PK |
| name | String | required, max 100 |
| category | String | max 50 |
| unitPrice | BigDecimal | >= 0 |
| stockQuantity | Integer | >= 0 |
| reorderLevel | Integer | >= 0 |
| createdAt | LocalDateTime | |
| updatedAt | LocalDateTime | |

### Sales
| Field | Type | Notes |
|-------|------|-------|
| id | Long | PK |
| product | ManyToOne → Product | |
| quantity | Integer | > 0 |
| unitPrice | BigDecimal | copied from product at sale time |
| totalAmount | BigDecimal | quantity × unitPrice |
| saleDate | LocalDateTime | |
| status | String | COMPLETED |

### Expenses
| Field | Type | Notes |
|-------|------|-------|
| id | Long | PK |
| category | String | required |
| description | String | optional |
| amount | BigDecimal | > 0 |
| expenseDate | LocalDateTime | default now |
| createdAt | LocalDateTime | |

### ActivityLog
| Field | Type | Notes |
|-------|------|-------|
| id | Long | PK |
| action | String | e.g. PRODUCT_CREATED |
| description | String | |
| username | String | "Demo User" |
| createdAt | LocalDateTime | |

---

## Prerequisites

- Java 17+
- Maven 3.9+
- Node.js 18+
- PostgreSQL 15+ (or Docker)
- Git

---

## Backend Setup

### Option A — Local PostgreSQL + Maven

1. **Create database** (via pgAdmin or psql):
```sql
CREATE DATABASE bizflow;
