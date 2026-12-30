# BizFlow

**Turn business data into better decisions.**

A full-stack business intelligence and spreadsheet management web application for small businesses. Built with React + Spring Boot + H2.

## Problem

Small businesses maintain sales, stock, and expense records in separate spreadsheets. Manual updates cause calculation mistakes, duplicate data, and delayed reporting.

## Solution

BizFlow provides a central dashboard and data-management workspace. Users update business records, see calculated totals, identify low-stock products, and review business performance — all validated by backend business rules.

## Features

- **Dashboard** — Total Revenue, Expenses, Net Profit, Products, Low Stock, Sales count + monthly revenue chart + top products chart
- **Inventory** — Add / edit / delete products, search, filter by category and stock status, low-stock warnings
- **Sales** — Record sales with automatic total calculation and transactional stock reduction (rejects insufficient stock)
- **Data Workspace** — Spreadsheet-style inline editable grid with validation, calculated stock value, unsaved-change tracking
- **Activity Log** — Records product changes and sale events
- **CSV Export** — Products and sales export
- **Demo Authentication** — Simple login (demo / demo123)

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, React Router, Recharts, Axios, react-hot-toast, lucide-react |
| Backend | Java 17, Spring Boot 3.2, Spring Web, Spring Data JPA, Bean Validation |
| Database | H2 (in-memory) — designed for easy PostgreSQL swap |
| Build | Maven (backend), npm (frontend) |

## Architecture


**Key design decisions:**
- Business logic lives in `service` classes, not controllers
- `@Transactional` on `SaleService.createSale` ensures stock check + decrement + sale insert are atomic
- Centralized exception handling in `GlobalExceptionHandler` returns clean JSON errors (no stack traces)
- Money uses `BigDecimal` (not float/double) to avoid rounding errors

---

## Database Design

### Product
| Field | Type | Notes |
|-------|------|-------|
| id | Long | PK, auto-generated |
| name | String | required |
| category | String | |
| unitPrice | BigDecimal | >= 0 |
| stockQuantity | Integer | >= 0 |
| reorderLevel | Integer | >= 0 |
| createdAt | LocalDateTime | |
| updatedAt | LocalDateTime | |

### Sale
| Field | Type | Notes |
|-------|------|-------|
| id | Long | PK |
| product | ManyToOne → Product | |
| quantity | Integer | > 0 |
| unitPrice | BigDecimal | copied from product at sale time |
| totalAmount | BigDecimal | quantity × unitPrice |
| saleDate | LocalDateTime | |
| status | String | COMPLETED |

### ActivityLog
| Field | Type | Notes |
|-------|------|-------|
| id | Long | PK |
| action | String | e.g. PRODUCT_CREATED |
| description | String | |
| username | String | "Demo User" |
| createdAt | LocalDateTime | |

**Expenses note:** The MVP does not have a full expense module. Net profit is calculated as `Revenue − Expenses`, where seeded expenses = 40% of revenue (clearly labelled as simplified in `DashboardService`). A dedicated expense entity is future scope.

---

## Prerequisites

- Java 17+
- Maven 3.9+ (or use the bundled Maven path in instructions)
- Node.js 18+
- Git
- (Optional) PostgreSQL 15+ for production-style run

---

## Backend Setup

### 1. Get the code
```powershell
git clone <your-repo-url>
cd bizflow/backend