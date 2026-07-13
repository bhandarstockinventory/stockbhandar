# Retail OS V2 Indian Accounting & GST Specification

This document defines the accounting standards, tax calculation engines, ledger accounts, journals, and financial export formats required to comply with Indian business standards.

---

## 1. Indian GST Engine Calculations
Tax is calculated dynamically at the cart/item level during checkout or billing and locked on invoice creation.

### A. GST Types Allocation Rules
* **Operating State (Business State)**: The state code where the retail store/godown is registered.
* **Customer State (Destination State)**: Mapped from the customer profile shipping address (or defaulting to Business State if billing anonymously).
* **Tax Split logic**:
  - **Intra-state transaction** (Business State === Destination State): Split tax rate equally between **CGST** (Central GST) and **SGST** (State GST).
    $$\text{Tax Rate} = 18\% \implies \text{CGST} = 9\%, \text{SGST} = 9\%$$
  - **Inter-state transaction** (Business State !== Destination State): Map 100% of tax rate to **IGST** (Integrated GST).
    $$\text{Tax Rate} = 18\% \implies \text{IGST} = 18\%$$

### B. HSN & SAC Structuring
* **HSN Codes (Goods)**: Mandatory 4-digit or 6-digit classification codes associated with products (e.g. `0401` for milk/dairy). Printed on every invoice.
* **SAC Codes (Services)**: 6-digit classification codes for services (e.g. delivery fee, packaging fee).
* **Reverse Charge Mechanism (RCM)**: Indicator flag on procurement items. If active, the GST tax liability is marked as "paid by buyer (tenant)" rather than "collected by seller". It creates a separate input tax credit ledger adjustment.

---

## 2. Registers & Financial Journals
The system automatically populates these books from command outbox transactions:

### A. Day Book & Cash Book
* **Day Book**: chronological log of every business transaction (Sales, Returns, Purchases, Expenses) recorded on a single day.
* **Cash Book**: tracks cash movements. Divided into:
  - **Debits (Receipts)**: Session openings, Cash sales, Customer debt payments.
  - **Credits (Payments)**: Cash expenses, cash supplier payments, cash deposits to bank.

### B. Purchase & Sales Registers
* **Sales Register**: List of all tax invoices issued. Categorized by:
  - Taxable Value
  - CGST Amount
  - SGST Amount
  - IGST Amount
  - Round off (+/-)
  - Gross Invoice Value
* **Purchase Register**: List of all GRN bills received from vendors, tracking input tax credits.

---

## 3. General Ledger & Double-Entry Mapping
To support accounting handoffs, transactions generate double-entry journal logs:

```text
1. Standard Cash Sale:
   DEBIT  Asset:Cash Drawer Account                  (Grand Total)
   CREDIT Revenue:POS Sales Account                  (Subtotal)
   CREDIT Liability:GST Payable (CGST/SGST/IGST)     (Tax Total)

2. Khata (Credit) Sale:
   DEBIT  Asset:Customer Accounts Receivable         (Grand Total)
   CREDIT Revenue:POS Sales Account                  (Subtotal)
   CREDIT Liability:GST Payable                      (Tax Total)

3. Cash Expense:
   DEBIT  Expense:Shop Expenses (Rent/Tea/Salary)    (Expense Amount)
   CREDIT Asset:Cash Drawer Account                  (Expense Amount)
```

---

## 4. Reports & Extracts for CAs
* **Trial Balance**: Summary of all ledger balances (Assets, Liabilities, Equity, Revenues, Expenses).
* **Profit & Loss (P&L) Statement**: Formulated live:
  $$\text{Net Revenue} - \text{COGS (Cost of Goods Sold)} - \text{Expenses}$$
* **Balance Sheet**: Displays Assets, Liabilities, and Owner Equity.

---

## 5. Exports Specifications

### A. Tally XML Export
* Generates an XML structure containing voucher entries, ledgers, and accounts mapping for direct import into TallyPrime.
* Example payload structure defined for POS sales:
```xml
<ENVELOPE>
  <HEADER>
    <TALLYREQUEST>Import Data</TALLYREQUEST>
  </HEADER>
  <BODY>
    <IMPORTDATA>
      <REQUESTDESC>
        <REPORTNAME>Vouchers</REPORTNAME>
      </REQUESTDESC>
      <REQUESTDATA>
        <TALLYMESSAGE xmlns:UDF="TallyUDF">
          <VOUCHER VCHTYPE="Sales" ACTION="Create">
            <DATE>20260713</DATE>
            <VOUCHERNUMBER>INV-MUM-0024</VOUCHERNUMBER>
            <PARTYLEDGERNAME>Cash</PARTYLEDGERNAME>
            <!-- Ledger entries follow -->
          </VOUCHER>
        </TALLYMESSAGE>
      </REQUESTDATA>
    </IMPORTDATA>
  </BODY>
</ENVELOPE>
```

### B. GST Returns Extracts
* **GSTR-1 (Sales Return)**: CSV/JSON extract mapping B2B sales (requires customer GSTIN) and B2CS sales (State-wise summaries of retail transactions).
* **GSTR-3B (Summary Return)**: Summarized monthly metrics detailing Total Outward Taxable Supplies (Liability) and Eligible Input Tax Credit (ITC).
