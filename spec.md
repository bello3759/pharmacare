# PharmaCare - Pharmacy Management System

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add

**Authentication**
- Admin login with username/password
- Session management stored locally
- Protected routes for all screens

**Medicine Inventory Management**
- Add, edit, delete medicine records
- Fields: name, category, price, cost price, quantity, expiry date, reorder level
- Expiry date alert (alert when medicine expires within 30 days)
- Low stock alert (alert when quantity falls below reorder level)

**Sales Recording System**
- Create sales transactions (select medicines, quantities)
- Automatic profit calculation (price - cost price per unit)
- Generate/print receipt per sale
- Filter sales by day, week, month
- Daily/weekly/monthly totals

**Customer Management**
- Save customer name and phone number
- Track credit/debt per customer (amount owed)
- Record payments against debt
- Payment history per customer

**Supplier Management**
- Record supplier name, contact, address
- Record purchase orders (medicines received from supplier)
- Track restocking history per supplier

**Reports and Analytics**
- Profit and loss dashboard (revenue, cost, net profit)
- Best-selling medicines ranked by quantity sold
- Monthly report with revenue and profit breakdown

**Dashboard**
- Summary cards: total medicines, low stock count, expiring soon count, today's revenue
- Recent sales list
- Low stock and expiry alerts panel

**Backup and Export**
- Export inventory, sales, customers, suppliers to Excel/CSV
- Backup: export full data as JSON
- Restore: import JSON backup

**Notifications**
- In-app notification panel for expiry alerts and low stock reminders
- Notifications generated on login and on demand

### Modify
- None (new project)

### Remove
- None (new project)

## Implementation Plan

**Backend (Motoko)**
1. Auth canister: admin login, session token
2. Medicine canister: CRUD for medicines, query by category/expiry/stock
3. Sales canister: create sale, list sales by date range, profit aggregation
4. Customer canister: CRUD customers, record payments, debt balance
5. Supplier canister: CRUD suppliers, record purchases
6. Reports canister: aggregate queries for dashboard and reports
7. Notifications: query medicines with low stock or near expiry

**Frontend (React + TypeScript)**
1. Login page
2. Dashboard with summary cards and alerts
3. Inventory page: table + add/edit/delete modal
4. Sales page: new sale form + sales history with filters
5. Receipt modal with print support
6. Customers page: list + add/edit + debt/payment tracking
7. Suppliers page: list + add/edit + purchase history
8. Reports page: profit/loss chart, best sellers, monthly breakdown
9. Export/Backup page: CSV/JSON export and restore
10. Notifications panel (bell icon in header)
11. Green and white color theme with pharmacy icons throughout
