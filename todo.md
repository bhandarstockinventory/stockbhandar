# 🚀 THE BIG TODO: Custom POS to Retail OS (2025 Edition)

This is the ultimate roadmap and checklist to transform the Custom POS MVP into a category-defining Retail OS for India.

## 🚨 IMMEDIATE FIXES & TECH DEBT
- [ ] **Bugfix:** Fix backend crash in `sync.controller.js` (`column si.price does not exist`).
- [ ] **Data Model:** Ensure `unit_price`, `cost_price`, `gst_percent` are properly mapped in sync payload between mobile and backend.
- [ ] **Offline Sync:** Add visual indicator (syncing icon/spinner) in the mobile app header when `processQueue` and `pullSync` are running.
- [ ] **Crash Analytics:** Integrate Sentry or standard error logging.
- [ ] **POS Settings:** Pass `customUnits` from product settings into `useCart` when settings are loaded to support custom metrics.
- [ ] **Backend Gateways:** Implement proper Postgres repository adapters for `getProductsInfo`, `getCustomerInfo`, and Procurement gateways in `registry.ts` (currently mocked).

---

## 🧾 PHASE 1: BILLING & GST COMPLIANCE (The "Must Haves")
*Goal: 100% compliant with Indian billing standards for 2025.*
- [ ] **Product Level GST:** Add HSN/SAC code lookup and mapping per product.
- [ ] **Intra vs Inter-State GST:** Auto-calculate CGST + SGST vs IGST based on customer/business state.
- [ ] **E-Invoicing Integration:** Integrate with IRP (ClearTax or govt portal API) to generate IRN & QR Codes (mandatory for >= ₹2Cr turnover by late 2025).
- [ ] **E-Way Bills:** Auto-generate E-Way bills for B2B/B2C transport > ₹50K.
- [ ] **Custom Invoices:** Add 3-5 thermal print & A4 PDF invoice templates with Business Logo.
- [ ] **Quotations & Proformas:** Allow converting a cart into a quotation instead of a sale.
- [ ] **GSTR Auto-Reports:** Generate JSON/Excel extracts for GSTR-1 and GSTR-3B filing directly from the POS.

---

## 📦 PHASE 2: INVENTORY & SUPPLY CHAIN (The "Wholesale & Godown" upgrade)
*Goal: Turn inventory tracking into a true Warehouse Management System (WMS).*
- [ ] **Purchase Orders (POs):** Create POs, send to suppliers via WhatsApp, track status.
- [ ] **Purchase Bills (GRN):** Receive stock against a PO, auto-update stock levels and moving average cost.
- [ ] **Supplier Management:** Supplier ledger, outstanding balances, and payment tracking.
- [ ] **Multi-Godown / Multi-Branch:** Track stock per location, facilitate and log inter-branch stock transfers.
- [ ] **Batch & Expiry Management:** Critical for FMCG/Pharma. Enforce FEFO (First Expiry First Out) stock deduction.
- [ ] **Barcode Generation:** Generate and print barcode/QR labels for non-barcoded items.

---

## 🛠️ PHASE 3: MANUFACTURING & BOM (The "Factory" upgrade)
*Goal: Support discrete manufacturing and assembly.*
- [ ] **Bill of Materials (BOM):** Link raw materials to a finished product.
- [ ] **Work Orders / Job Cards:** Schedule production runs.
- [ ] **Raw Material Consumption:** Automatically deduct raw materials when a finished product is packed/assembled.
- [ ] **Wastage Tracking:** Log manufacturing defect loss.

---

## 💬 PHASE 4: CRM, LOYALTY & OMNICHANNEL (The "Growth" upgrade)
*Goal: Help merchants sell more to existing customers.*
- [ ] **WhatsApp Business API:** 
  - Send instant PDF bills.
  - Send payment reminders for customer credit.
  - Send EOD sales summary to the owner.
- [ ] **Advanced Customer Ledger:** Track "Udhaar" (credit) with 30/60/90 days aging report.
- [ ] **Loyalty Program:** Points earned per ₹100 spent, redeemable via OTP.
- [ ] **Customer Grouping:** VIP, Wholesale, Retail pricing tiers.
- [ ] **Online Storefront (Dukaan/Bikayi clone):** Generate a web catalog link directly from the POS inventory for WhatsApp ordering.

---

## 🤖 PHASE 5: AI & AUTOMATION (The "2025 Edge")
*Goal: Make the software smarter than the competition.*
- [ ] **Predictive Reordering:** "You sell 50 Liters of Milk every weekend, you only have 20. Auto-generate PO?"
- [ ] **Smart Dashboard:** Show dead stock (items not sold in 90 days), top-moving items by margin.
- [ ] **Dynamic Pricing Alerts:** If wholesale cost average goes up, alert user to increase retail price.
- [ ] **AI Support Chatbot:** In-app assistant for non-tech-savvy merchants ("How do I add GST to an item?").

---

## 💼 PHASE 6: ACCOUNTING & ERP Integrations
*Goal: Connect the dots for the CA.*
- [ ] **Expense Management:** Track rent, salaries, electricity, tea/coffee expenses right in the POS.
- [ ] **Profit & Loss (P&L):** Live P&L based on Sales - Cost of Goods Sold - Expenses.
- [ ] **Tally Integration:** Export daily/weekly accounting entries in Tally-compatible XML.
- [ ] **Multi-User Roles:** Cashier (billing only), Manager (billing + stock edit), Owner (all access). Include audit logs.

---

## 📱 PHASE 7: HARDWARE & UX EXCELLENCE
- [ ] **Thermal Printer Connect:** Direct ESC/POS printing over Bluetooth/USB without Android dialogue boxes.
- [ ] **Scanner Optimize:** Prevent software keyboard from popping up continuously when using a physical USB/Bluetooth scanner.
- [ ] **Tablet/iPad View:** Split-screen POS view optimized specifically for 10"+ horizontal tablets.
- [ ] **NFC Payments / UPI Link:** Generate dynamic UPI QR codes directly on the customer-facing screen or paper bill.
