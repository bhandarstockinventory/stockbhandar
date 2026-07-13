# Retail OS V2 Printing Specification

This document defines the printing layouts, formatting sizes, templates, and communication protocols for physical print jobs.

---

## 1. Supported Formats & Dimensions

```text
       Thermal Receipt Layout               A4 PDF Invoice Layout
     +--------------------------+        +--------------------------+
     |       BUSINESS LOGO      |        |        TAX INVOICE       |
     |     Store Address, Tel   |        |  Business Info           |
     |  Inv: INV-24  Date: 13/7 |        |  GSTIN: XXXXXXXXXXXXX    |
     |  ----------------------- |        |  ----------------------  |
     |  Item       Qty    Price |        |  Bill To:                |
     |  Milk       2L     80.00 |        |  Customer Details        |
     |  Bread      1      40.00 |        |  ----------------------  |
     |  ----------------------- |        |  S.No | HSN | Qty | Total|
     |  CGST (9%)          7.20 |        |  ----------------------  |
     |  SGST (9%)          7.20 |        |  CGST  | SGST  | IGST    |
     |  TOTAL            134.40 |        |  ----------------------  |
     |  ----------------------- |        |  Authorized Signatory    |
     |       Thank You!         |        |  ----------------------  |
     +--------------------------+        +--------------------------+
```

### A. ESC/POS Thermal Receipts
* **3-inch (80mm)**: Standard checkout receipt width. Fits up to $48$ characters per line in normal font size.
* **2-inch (58mm)**: Compact receipt width. Fits up to $32$ characters per line. Used in hand-held POS terminals.
* **Character Formatting**: Direct raw byte formatting (bold, double-height, paper cut commands).

### B. A4 PDF Documents
* standard full-sheet layout for wholesale B2B invoices, delivery challans, estimates, and supplier purchase orders.

### C. Sticky Labels
* **Barcode Labels**: $38\text{mm} \times 25\text{mm}$ or $50\text{mm} \times 25\text{mm}$ rolls. Contains Product Name, Price, Barcode/QR, and SKU.
* **Shelf Labels**: Display product price, HSN code, and tax percentage for retail racks.

---

## 2. Document Templates Specification

### A. POS Tax Receipt (3-inch Thermal)
* **Header**: Shop name, address, GSTIN, phone, cashier name, date/time.
* **Items Grid**: Product title, HSN, quantity, unit price, discounts, and item total.
* **GST summary**: Table splitting taxable amounts at 5%, 12%, 18%, 28% into CGST and SGST totals.
* **Footer**: Pay mode, cash change returned, barcode of sale UUID, and promotional messages.

### B. Kitchen Order Ticket (KOT)
* Printed in kitchen on 3-inch thermal printers.
* **Content**: Session ID, table number, waiter name, date/time, list of cooking items (large font) with custom comments (e.g. "No sugar", "Extra spicy").
* *Rule*: No pricing or tax information is printed on the KOT.

### C. Tax Invoice (A4 PDF)
* Strictly formatted according to Indian GST invoicing regulations.
* Displays supplier state code, customer billing and shipping addresses, GSTINs, detailed HSN table, and signatures.

### D. Delivery Challan (A4 PDF)
* Issued during stock movement or transport without immediate payment. Displays item description and quantity. Prominently labeled: **"Delivery Challan - Not for Sale"**.

---

## 3. Communication Protocols
* **Bluetooth (BLE)**: Used on mobile Android tablets to connect directly to portable receipt printers. Writes raw binary buffers to printer characteristics.
* **USB / Network (IP)**: Used in web dashboards to target static kitchen or desktop label printers via direct ESC/POS socket connection.
* **PDF rendering**: A4 PDFs are generated server-side or local client-side via a unified headless PDF engine and sent to the OS print spooler.
