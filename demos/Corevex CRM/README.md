# CoreVex CRM

> **100% Offline, Single-User Desktop CRM Software for Small Businesses**

Built with **Electron 43.1.0**, **React 18.3.1**, **sql.js (WebAssembly SQLite)**, and **Vite**.

---

## 🌟 Overview & Key Architectural Highlights

- **100% Offline & Private:** No cloud servers, no account logins, no telemetry or trackers. All CRM records stay strictly on your local PC in an SQLite database file.
- **In-Memory SQLite Performance with Instant Persistence:** Powered by `sql.js` (SQLite compiled to WebAssembly) running in the Electron main process. Ultra-fast in-memory reads and atomic disk persistence on every write.
- **Data Portability:** Single `.db` file in user data. One-click **Backup Database** and **Restore Database**, plus full CSV export across all records.
- **Print-Ready PDF Invoicing & Quotations:** Generates branded, vector-sharp A4 PDF documents with custom company logos, itemized lines, and tax calculations.
- **Native Windows Desktop Integration:** System notifications for overdue follow-ups, keyboard shortcuts (Esc to close, Enter to submit), global search, and quick actions.

---

## 📁 Project Structure

```
Corevex CRM/
├── electron/
│   ├── main.js          # Electron main process (lifecycle, IPC channels, security, SMTP retry queue)
│   ├── database.js      # Database layer (sql.js wrapper, schema, migrations, auto-save)
│   └── preload.js       # Context-isolated safe IPC API exposed to React renderer
├── src/
│   ├── components/      # Reusable UI components
│   │   ├── Layout.jsx           # App shell with Sidebar, Topbar, and Quick-Action modal
│   │   ├── Sidebar.jsx          # Left navigation with 10 modules + offline indicator
│   │   ├── Topbar.jsx           # Global live search across all tables + Quick New button
│   │   ├── Modal.jsx            # Keyboard-friendly modal (Esc to close, backdrop dismiss)
│   │   ├── KpiCard.jsx          # Metric cards with accent borders and icons
│   │   ├── StatusBadge.jsx      # Colored pill badges for stages and statuses
│   │   └── QuickActionModal.jsx # Rapid create modal for leads, customers, deals, tasks, products
│   ├── pages/           # The 11 Core Functional Modules
│   │   ├── Onboarding.jsx       # First-run setup form with countries-list & email confirmation
│   │   ├── Dashboard.jsx        # Real-time KPIs, Recharts pipeline & revenue, activity feed, overdue task alert
│   │   ├── Leads.jsx            # 7-stage pipeline (Kanban & Table), log calls, convert to customer
│   │   ├── Customers.jsx        # Customer directory & full profile view with history
│   │   ├── Deals.jsx            # 6-stage pipeline with weighted probability revenue forecasting
│   │   ├── Tasks.jsx            # Task tracker with polymorphic links & native OS notifications
│   │   ├── Products.jsx         # Product & service catalogue with price, stock, category
│   │   ├── Quotations.jsx       # Multi-item quotation builder, jsPDF generator, convert to invoice
│   │   ├── Invoices.jsx         # Tax invoicing (VAT/GST), payment tracking, branded jsPDF export
│   │   ├── Reports.jsx          # Sales, revenue trends, and conversion donut charts + CSV export
│   │   └── Settings.jsx         # Company branding, logo upload, currency, tax rate, backup/restore
│   ├── styles/
│   │   └── index.css            # Slate/indigo design system (#f1f5f9 background, card shadows)
│   ├── utils/
│   │   ├── api.js               # Safe window.api.invoke IPC wrapper
│   │   ├── formatters.js        # Currency, date, and numbers formatting
│   │   ├── pdfGenerator.js      # Professional jsPDF A4 quotation & invoice layout
│   │   └── csvExporter.js       # PapaParse CSV export utility
│   ├── App.jsx          # HashRouter routing & first-run onboarding gatekeeper
│   └── main.jsx         # React DOM root with react-hot-toast Toaster
├── assets/
│   └── logo.png         # CoreVex CRM desktop icon & window logo
├── dist/                # Vite production build output
├── electron-builder.yml # Windows NSIS installer packaging configuration
└── package.json         # Dependencies, dev tooling, and build scripts
```

---

## 📦 Database Schema (Verbatim 12 Tables)

The local SQLite database file `crm_database.db` is maintained in `app.getPath('userData')`:
1. `leads`: id, name, email, phone, company, status, source, follow_up_date, notes, assigned_to, created_at, updated_at
2. `customers`: id, name, email, phone, company, address, city, state, zip, notes, created_at, updated_at
3. `deals`: id, title, customer_id, value, stage, expected_close_date, notes, created_at, updated_at
4. `tasks`: id, title, description, assigned_to, due_date, status, priority, related_type, related_id, created_at, updated_at
5. `products`: id, name, description, price, category, stock_quantity, is_active, created_at, updated_at
6. `quotations`: id, quotation_number, customer_id, date, valid_until, status, notes, subtotal, tax_rate, tax, total, created_at, updated_at
7. `quotation_items`: id, quotation_id, product_id, description, quantity, price, total
8. `invoices`: id, invoice_number, customer_id, quotation_id, date, due_date, status, notes, subtotal, tax_rate, tax, total, created_at, updated_at
9. `invoice_items`: id, invoice_id, product_id, description, quantity, price, total
10. `activity_log`: id, type, description, related_type, related_id, user_id, created_at
11. `call_logs`: id, task_id, customer_id, contact_name, duration, outcome, notes, created_at
12. `settings`: id, key, value

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Run in Development Mode
Starts the Vite dev server on `http://localhost:5173` and launches the Electron desktop shell with hot-reload enabled:
```bash
npm run dev
```

### 3. Build the Production Windows Installer (.exe)
Compiles the React frontend via Vite and packages the single-click NSIS installer for 64-bit Windows:
```bash
npm run build
```
The output installer will be created inside the `release/` folder:
`release/CoreVex CRM-Setup-1.0.4.exe`

---

## 🔒 Security Hardening

- `contextIsolation: true`, `nodeIntegration: false` in BrowserWindow webPreferences.
- `setWindowOpenHandler(() => ({ action: 'deny' }))` blocks arbitrary popups.
- `setPermissionRequestHandler((_, __, callback) => callback(false))` disables permission grants.
- `will-navigate` blocks navigation to any remote external URL.
- Zero analytics, telemetry, or third-party web fonts tracking at runtime.
