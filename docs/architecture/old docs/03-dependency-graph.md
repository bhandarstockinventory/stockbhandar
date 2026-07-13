# 03. Dependency Graphs

These graphs represent the required Target V2 architecture dependency flows, transitioning from the current highly coupled state to a strict DAG (Directed Acyclic Graph).

## 1. Package Dependency Graph (Target V2)
```text
[apps/mobile] ---> [packages/ui]
[apps/mobile] ---> [packages/sales]
[apps/mobile] ---> [packages/inventory]
[apps/mobile] ---> [packages/local-db]
[apps/mobile] ---> [packages/sync]

[services/api] ---> [packages/sales]
[services/api] ---> [packages/inventory]
[services/api] ---> [packages/database]
[services/api] ---> [packages/events]

[packages/sales] ---> [packages/inventory] (Read-Only)
[packages/sales] ---> [packages/auth]

[packages/inventory] ---> (No Domain Dependencies)
[packages/inventory] ---> [packages/auth]

[packages/sync] ---> [packages/sales]
[packages/sync] ---> [packages/inventory]

ALL DOMAINS ---> [packages/validation]
ALL DOMAINS ---> [packages/repositories] (Interfaces only)
```

## 2. API Dependency Graph
```text
Client Request (Mobile/Web)
       ↓
[Fastify Router] (e.g., /api/v1/sales)
       ↓
[Zod Validator] (@app/validation)
       ↓
[Auth Middleware] (Injects TenantContext)
       ↓
[Sales Controller]
       ↓
[Checkout Application Service]
       ↓
[Sale Domain Entity] (Calculates & Validates)
       ↓
[SaleRepository] (Interface)
       ↓
[Drizzle Postgres Implementation]
```

## 3. Database Dependency Graph (Entity Relationships)
```text
businesses (Platform)
   ├── users (Identity)
   ├── plans (Platform)
   │
   ├── locations (Inventory)
   │     └── stock_moves (Inventory)
   │
   ├── products (Inventory)
   │     ├── stock_moves (Inventory)
   │     └── sale_items (Sales)
   │
   ├── customers (CRM)
   │     └── customer_ledgers (CRM)
   │
   └── sales (Sales)
         ├── sale_items (Sales)
         └── pos_sessions (Sales)
```

## 4. Feature Dependency Graph (Mobile)
```text
[Main App Shell]
  ├── [Sync Engine Daemon] (Runs invisibly)
  │
  ├── [POS Screen] ──> [Cart UI] ──> [Checkout Flow]
  │      │                 │
  │      └──> [Local DB] <─┘
  │
  ├── [Inventory Screen] ──> [Product Form]
  │      │
  │      └──> [Local DB]
  │
  └── [Dashboard Screen] ──> [Reporting Views]
```
