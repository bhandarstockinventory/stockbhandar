# Product Quality Benchmarks (Reference Board)

Before writing any UI code, we measure against these industry benchmarks. We do not invent new interaction paradigms unless necessary; we adopt proven ones.

## 1. Shopify Admin (Products, Orders, Navigation)
**What to borrow:**
- **Sidebar Navigation:** Collapsible, dark-mode sidebar with active state highlights. Clean categorization (Orders, Products, Customers, Analytics).
- **Forms and Wizards:** Contextual setup blocks. When adding a product, it’s not a single 20-field form; it's card-based sections (Title & Description, Pricing, Inventory, Variants).
- **Sticky Actions:** The "Save" bar that appears at the top or bottom of the screen when unsaved changes exist.

## 2. Square POS (Checkout Flow)
**What to borrow:**
- **Split Screen Execution:** Left 30-40% is the ongoing cart/receipt. Right 60% is a highly tap-able grid of product categories and quick-add buttons.
- **Fat-finger Design:** Huge hit targets on touchscreen-first components.
- **Pay Button:** Distinct, massive button that clearly indicates readiness to finalize.

## 3. Stripe Dashboard (Tables, Detail Pages, Typography)
**What to borrow:**
- **Typography & Spacing:** Crisp Inter/Roboto font, high contrast but soft grays. 
- **Ledger/Table Views:** Clean borderless tables. Hovering over a row subtly highlights it. 
- **Detail Pages:** The "two-column" layout on detail pages where primary data (Customer details) is on the left, and metadata/activity log (Audits, Invoices) is on the right.
- **Status Badges:** Soft, pastel background colors with crisp text for statuses (e.g., green for `Paid`, orange for `Draft`, gray for `Canceled`).

## 4. Linear (Keyboard Interactions, Speed)
**What to borrow:**
- **Keyboard-First DNA:** Almost every action has a keyboard shortcut (`C` to create, `J/K` to navigate lists).
- **Zero Latency (Optimistic UI):** When an item is marked "Done", it disappears instantly while the network request happens in the background.
- **Micro-animations:** Barely noticeable layout transitions that give a premium feel.

## 5. Notion (Command Palette, Empty States)
**What to borrow:**
- **Command Palette (Cmd/Ctrl + K):** Global search that acts as a teleporter to any workspace or action.
- **Actionable Empty States:** "No products yet. [Create Product] or [Import CSV]" with a subtle illustration. Never just an empty table.
