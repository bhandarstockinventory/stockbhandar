# Retail OS V2 Functional Feature Matrix

This document maps the complete functional scope of the modules in the Retail OS ecosystem. It defines what capabilities are available in each business domain.

---

## 1. POS & Checkout Operations

| Feature | Code Identifier | Description / Functional Scope |
| :--- | :--- | :--- |
| **Keyboard-First Billing** | `pos:keyboard_checkout` | Full hotkey support allowing cashiers to select items, adjust quantities, apply discounts, choose payment methods, and finalize checkout without mouse interaction. |
| **Rapid Barcode Scanning** | `pos:barcode_scan` | Keyboard-wedge scanner listener that instantly identifies a product SKU/barcode, adds it to the active cart, or increments quantity. |
| **Multi-Payment Settlement** | `pos:multi_payment` | Support for settling a single receipt with multiple payment methods (e.g., cash, UPI, card, and customer account credit). |
| **Parked Carts (Suspended Sales)**| `pos:suspend_resume` | Suspend active draft cart to free up checkout terminal. Retrieve and resume the cart at a later time. |
| **Receipt Printing (Thermal/A4)**| `pos:receipt_print` | Automatic generation and output of receipts to ESC/POS thermal printers (2-inch or 3-inch) or full-sheet A4 PDFs. |
| **Discount Engine** | `pos:discounts` | Apply item-level or overall invoice-level discounts (flat amount or percentage). |
| **Line-Item Tax Breakdown** | `pos:tax_breakdown` | Real-time derivation of GST (CGST + SGST for intra-state sales, IGST for inter-state sales) with HSN codes locked on receipt. |
| **Cash Drawer Session Shifts** | `pos:shift_tracking` | Opening cash declaration, audit log of cash in/out, cashier cash count on closing, and discrepancy reporting. |

---

## 2. Inventory & Warehouse Management

| Feature | Code Identifier | Description / Functional Scope |
| :--- | :--- | :--- |
| **Product Variations Matrix** | `inventory:variants` | Manage multi-dimensional variants (e.g., Size, Color, Weight) under a single parent SKU. |
| **Event-Sourced Ledger** | `inventory:stock_ledger` | Immutable Stock Move history tracking all stock changes. Current stock levels are dynamically calculated. |
| **Multi-Godown / Multi-Branch** | `inventory:multi_location` | Manage inventory counts separately across physical stores and distant warehouses/godowns. |
| **Inter-Branch Stock Transfers** | `inventory:stock_transfer` | Process stock movements between locations using virtual transit gates to ensure in-transit accountability. |
| **Low Stock Warnings** | `inventory:low_stock_alert` | Auto-calculates stock levels against defined product reorder thresholds. Triggers dashboard flags. |
| **Barcode & QR Label Generator** | `inventory:barcode_print` | Generate and print barcode label sheets (A4 or thermal label printer sheets) for items without manufacturing barcodes. |

---

## 3. CRM & Khata Customer Credit

| Feature | Code Identifier | Description / Functional Scope |
| :--- | :--- | :--- |
| **Customer Credit Ledger** | `crm:khata_ledger` | Digital ledger tracking outstanding buyer debt ("Udhaar"). Supports payment posting and credit adjustments. |
| **Credit Risk Limits** | `crm:credit_limit` | Configurable credit ceiling per customer. POS system blocks credit checkout if limit is exceeded without authorization. |
| **Credit Aging Report** | `crm:credit_aging` | Visual dashboard detailing outstanding dues categorized by age (0-30 days, 31-60 days, 61-90 days, and 90+ days). |
| **Loyalty Program Engine** | `crm:loyalty` | Point generation rules (e.g., $1$ point earned per $₹100$ spent) and redemption flows validated during checkout. |
| **WhatsApp Invoices & Reminders** | `crm:whatsapp_notify` | Distribute digital invoices and payment due reminders directly through WhatsApp. |

---

## 4. Procurement & Supplier Relations

| Feature | Code Identifier | Description / Functional Scope |
| :--- | :--- | :--- |
| **Purchase Order (PO) Management**| `procurement:po` | Draft, approve, and issue Purchase Orders to suppliers. |
| **Goods Receipt Note (GRN)** | `procurement:grn` | Ingestion flow for incoming goods. Compares actual physical arrivals against PO quantities and auto-generates stock moves. |
| **Supplier Ledger & Accounts Payable**| `procurement:ap` | Tracks outstanding supplier invoice balances and logs debit payments. |

---

## 5. Indian Accounting & GST Compliance

| Feature | Code Identifier | Description / Functional Scope |
| :--- | :--- | :--- |
| **Indian GST Compliance** | `accounting:gst` | Automates calculation of SGST, CGST, and IGST based on the business operating address and customer registration state. |
| **E-Invoicing Integration** | `accounting:e_invoice` | Auto-generation of Invoice Reference Numbers (IRN) and secure QR codes via IRP APIs for B2B compliance. |
| **E-Way Bills** | `accounting:e_way_bill` | Direct integration to auto-generate E-Way transport documents for orders exceeding regulatory limits. |
| **Financial Journals** | `accounting:journals` | Generation of Cash Book, Day Book, and Sales/Purchase Registers directly from transactions. |
| **Export for Tax Filings** | `accounting:tax_exports` | One-click export of data formatted for GSTR-1 and GSTR-3B filings, alongside Tally XML imports. |

---

## 6. Dashboards & Reports

| Feature | Code Identifier | Description / Functional Scope |
| :--- | :--- | :--- |
| **Daily Sales & Margin Summary** | `reports:daily_metrics` | Interactive dashboard displaying net revenue, cost of goods sold, net profit margins, and shift receipts. |
| **P&L Reporting** | `reports:pl_statement` | Real-time Profit & Loss statement combining sales margin with logged shop expenses. |
| **Tax Summary Report** | `reports:gst_summary` | Summary of tax collected on sales vs tax paid on procurement. |
| **Top Products & Dead Stock** | `reports:stock_velocity` | Analysis showing fastest-moving inventory items by margin, and dead stock (items with no sales in $90+$ days). |
