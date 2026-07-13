# Retail OS V2 Product Specification

> **These documents collectively define the Retail OS product and architecture. If an implementation conflicts with this specification, the implementation is considered incorrect. The specification is the source of truth. Changes to the specification require an Architecture Decision Record (ADR) and must be approved before implementation.**

---

## 1. Product Vision & Target Audience
Retail OS V2 is a category-defining, offline-first operating system designed for the ambitious Indian SMB. Unlike traditional ERPs (e.g., Tally, Marg) which are over-engineered and require extensive training, or simple POS apps (e.g., Khatabook, Vyapar) which lack robust inventory ledgers and scalability, Retail OS V2 is built for **extreme billing speed, seamless credit management (Khata), and complete inventory control.**

### Target Audience
* **Independent Retailers:** Kirana, Grocery, Electronics, Clothing, Hardware, and Pharmacy stores.
* **Wholesalers and Distributors:** High-volume operations requiring rapid billing, credit tracking, and multi-warehouse stock control.
* **Store Operators:** Cashiers, store managers, warehouse staff, and business owners.

### Strategic Differentiator
* **Speed of Billing:** Rapid barcode scan-to-checkout sequence optimized for keyboard-only input.
* **Offline-First Resilience:** Zero dependency on constant internet connectivity. Stores can continue billing seamlessly. Sync occurs asynchronously in the background.
* **Dual-Engine Ledger:** Blending Odoo-style event-sourced stock movement with double-entry matching for financial accounts.

---

## 2. Bounded Context Architecture
To maintain a strict Separation of Concerns and clean package boundaries as the product scales, the system is divided into three bounded contexts sharing a unified core platform:

```mermaid
graph TD
    subgraph PlatformContext ["Retail OS Platform (SaaS Core)"]
        A[Super Admin Dashboard] --> B[Tenant Isolation Engine]
        B --> C[Subscription & Licensing]
        C --> D[Feature Flags & Entitlements]
    end

    subgraph ManagementSuite ["Retail Management Suite (Back Office)"]
        E[Owner Dashboard] --> F[Inventory Management]
        F --> G[Procurement & WMS]
        G --> H[CRM & Khata Credit]
        H --> I[Indian Accounting & GST]
    end

    subgraph StoreOperations ["Store Operations (POS Frontline)"]
        J[Cashier POS Billing] --> K[Register Sessions & Shifts]
        K --> L[Thermal/A4 Invoice Printing]
        L --> M[Barcode Scanning]
    end

    PlatformContext --> ManagementSuite
    PlatformContext --> StoreOperations
    StoreOperations -.->|Offline Sync Queue| ManagementSuite
```

### A. Retail OS Platform
* **Purpose**: Manages multi-tenant isolation, subscription tiers, and feature licensing.
* **Key Capabilities**:
  - Tenant Management (creation, suspension, archival).
  - Subscription Engine (Starter, Growth, Professional plans).
  - Feature Flag Enforcement (runtime module gating based on active subscription).
  - Platform Analytics (usage telemetry, transaction counts, load tracking).

### B. Retail Management Suite
* **Purpose**: Manages back-office administrative tasks, inventory configuration, reporting, and accounting.
* **Key Capabilities**:
  - Inventory Control (product variations, pricing tiers, multi-godown transfers).
  - Procurement (Purchase Orders, supplier bills, payment tracking).
  - Customer CRM & Khata Ledger (aging balances, credit risk limits, loyalty points).
  - Compliance & Accounting (double-entry ledger, Indian GST, P&L reporting).

### C. Store Operations
* **Purpose**: Powers the active sales counter, checkout flows, session cash reconciliation, and peripheral hardware.
* **Key Capabilities**:
  - Point of Sale (fast product search, keyboard shortcuts, barcode reader inputs).
  - Shift Tracking (drawer open cash, cashier transactions, closing cash checks).
  - Hardware Integrations (direct ESC/POS thermal printing, label stickers, USB barcode scanners).

---

## 3. Product Benchmarks & Core Metrics
To ensure the product feels premium and outperforms "pen + paper + Excel", all implementations must meet the following metrics:
* **POS Keyboard-First Checkout**: A skilled cashier must be able to lookup, cart, apply a discount, choose cash, and print a bill in **under 5 seconds** without touching a mouse.
* **Local POS Database Latency**: Querying the local SQLite/IndexedDB catalog for barcode lookups must complete in **under 10 milliseconds**.
* **Stateless API Performance**: Cloud API response times for standard reads and command dispatches must stay below **50 milliseconds** (excluding network transit).
* **UI Smoothness**: FlashLists and collection scroll views must maintain a consistent **60 FPS** on standard Android tablets (e.g., $₹10,000$ tablets).
* **Sync Efficiency**: Sync batches must load in chunks of maximum **500 records** to prevent payload timeouts or memory crashes on mobile clients.

---

## 4. Multi-Vertical Roadmap
While the core system focuses on standard retail, the architecture must support discrete vertical roadmaps without polluting the core package namespaces:

```text
                               ┌───────────────┐
                               │   Retail OS   │
                               └───────┬───────┘
                                       │
        ┌──────────────────────────────┼──────────────────────────────┐
        ▼                              ▼                              ▼
┌───────────────┐              ┌───────────────┐              ┌───────────────┐
│  Retail POS   │              │Restaurant POS │              │ B2B Wholesale │
├───────────────┤              ├───────────────┤              ├───────────────┤
│ • Barcodes    │              │ • Table Maps  │              │ • Price Lists │
│ • Quick Cart  │              │ • KOT Printing│              │ • Bulk Qty    │
│ • Self Checkout│             │ • Recipe BOM  │              │ • Credit Aging│
└───────────────┘              └───────────────┘              └───────────────┘
```

### A. Retail POS (Core Build)
* Focuses on unit sales, scanning, fast cash drops, and standard receipt layouts.

### B. Restaurant POS (Extension Module)
To support food and beverage merchants, the restaurant extension introduces:
* **Table & Area Mapping**: Visual grid layout representing restaurant sections, tables, and occupation status.
* **Kitchen Order Tickets (KOT)**: Generation and routing of KOT commands to dedicated kitchen printers or Kitchen Display Systems (KDS) with tracking of preparation states (`Pending` $\rightarrow$ `Cooking` $\rightarrow$ `Ready` $\rightarrow$ `Served`).
* **Recipe & Ingredient Inventory (BOM)**: Associating menu items with raw ingredient weights. When a KOT is completed, the system auto-deducts raw ingredients (e.g., subtracting $50\text{g}$ coffee beans and $150\text{ml}$ milk when a Cappuccino is sold) and tracks preparation wastage logs.
* **Split Billing & Tips**: Splitting tickets by item or by seat count, managing cash/digital tips, and auto-calculating local service charges.

### C. B2B Wholesale (Extension Module)
* Supports bulk distributors with multi-tier price lists, credit limit authorizations, volume-based discounts, and delivery dispatch routes (Challans).

---

## 5. Document References
This specification is cross-referenced with:
* **Domain definitions**: [RetailOS_Domain_Model.md](file:///c:/Users/skhad/Desktop/Custom%20POS/docs/product/RetailOS_Domain_Model.md)
* **Underlying tables**: [RetailOS_Data_Model.md](file:///c:/Users/skhad/Desktop/Custom%20POS/docs/product/RetailOS_Data_Model.md)
* **Functional capabilities**: [RetailOS_Feature_Matrix.md](file:///c:/Users/skhad/Desktop/Custom%20POS/docs/product/RetailOS_Feature_Matrix.md)
* **SaaS structure**: [RetailOS_Commercial_Plans.md](file:///c:/Users/skhad/Desktop/Custom%20POS/docs/product/RetailOS_Commercial_Plans.md)
* **Accounting flows**: [RetailOS_Accounting.md](file:///c:/Users/skhad/Desktop/Custom%20POS/docs/product/RetailOS_Accounting.md)
* **Developer guidelines**: [UI_CONTRACT.md](file:///c:/Users/skhad/Desktop/Custom%20POS/docs/architecture/UI_CONTRACT.md)
