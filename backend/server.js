require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth.routes');
const productRoutes = require('./routes/product.routes');
const saleRoutes = require('./routes/sale.routes');
const inventoryRoutes = require('./routes/inventory.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const sessionRoutes = require('./routes/session.routes');
const customerRoutes = require('./routes/customer.routes');
const reportRoutes = require('./routes/report.routes');
const adminRoutes = require('./routes/admin.routes');
const settingsRoutes = require('./routes/settings.routes');
const syncRoutes = require('./routes/sync.routes');
const invoiceRoutes = require('./routes/invoice.routes');
const supplierRoutes = require('./routes/supplier.routes');
const analyticsRoutes = require('./routes/analytics.routes');
const expenseRoutes = require('./routes/expense.routes');
const teamRoutes = require('./routes/team.routes');
const exportRoutes = require('./routes/export.routes');
const invoiceSettingsRoutes = require('./routes/invoiceSettings.routes');
const returnRoutes = require('./routes/return.routes');
const posSettingsRoutes = require('./routes/posSettings.routes');
const productSettingsRoutes = require('./routes/productSettings.routes');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// --------------- Middleware ---------------
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Serve uploaded product images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --------------- Health Check ---------------
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// --------------- Routes ---------------
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/sales', saleRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/sync', syncRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api', supplierRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/team', teamRoutes);
app.use('/api/export', exportRoutes);
app.use('/api/invoice-settings', invoiceSettingsRoutes);
app.use('/api/returns', returnRoutes);
app.use('/api/pos-settings', posSettingsRoutes);
app.use('/api/product-settings', productSettingsRoutes);

// --------------- Global Error Handler ---------------
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// --------------- Start ---------------
const db = require('./config/db');
db.query(`
  ALTER TABLE products ADD COLUMN IF NOT EXISTS category VARCHAR(100) DEFAULT 'General';
  ALTER TABLE products ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();
  ALTER TABLE products ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN DEFAULT false;
  
  CREATE TABLE IF NOT EXISTS pos_sessions (
    id SERIAL PRIMARY KEY,
    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id),
    status VARCHAR(20) DEFAULT 'OPEN',
    opening_cash NUMERIC(12,2) DEFAULT 0,
    closing_cash NUMERIC(12,2),
    expected_cash NUMERIC(12,2),
    opened_at TIMESTAMPTZ DEFAULT NOW(),
    closed_at TIMESTAMPTZ
  );

  ALTER TABLE sales ADD COLUMN IF NOT EXISTS session_id INTEGER;

  CREATE TABLE IF NOT EXISTS customers (
    id SERIAL PRIMARY KEY,
    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(100),
    total_due NUMERIC(12,2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
  );

  ALTER TABLE sales ADD COLUMN IF NOT EXISTS customer_id INTEGER REFERENCES customers(id);
  ALTER TABLE sales ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'PAID';

  CREATE TABLE IF NOT EXISTS cash_in_out (
    id SERIAL PRIMARY KEY,
    session_id INTEGER NOT NULL REFERENCES pos_sessions(id),
    business_id INTEGER NOT NULL,
    type VARCHAR(10) NOT NULL,
    amount NUMERIC(12,2) NOT NULL,
    reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
  );

  ALTER TABLE products ADD COLUMN IF NOT EXISTS product_type VARCHAR(20) DEFAULT 'goods';
  ALTER TABLE products ADD COLUMN IF NOT EXISTS weight NUMERIC(10,3) DEFAULT 0;
  ALTER TABLE products ADD COLUMN IF NOT EXISTS volume NUMERIC(10,3) DEFAULT 0;
  ALTER TABLE products ADD COLUMN IF NOT EXISTS description TEXT;
  ALTER TABLE products ADD COLUMN IF NOT EXISTS internal_notes TEXT;
  ALTER TABLE products ADD COLUMN IF NOT EXISTS reference VARCHAR(100);
  ALTER TABLE products ADD COLUMN IF NOT EXISTS tags TEXT;
  ALTER TABLE products ADD COLUMN IF NOT EXISTS track_inventory BOOLEAN DEFAULT true;

  CREATE TABLE IF NOT EXISTS locations (
    id SERIAL PRIMARY KEY,
    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL
  );

  CREATE TABLE IF NOT EXISTS stock_moves (
    id SERIAL PRIMARY KEY,
    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    qty INTEGER NOT NULL,
    source_location_id INTEGER REFERENCES locations(id),
    dest_location_id INTEGER REFERENCES locations(id),
    reference VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    user_id INTEGER REFERENCES users(id)
  );

  -- Seed default locations (assuming admin business_id is 1 for MVP)
  INSERT INTO locations (business_id, name, type)
  SELECT 1, 'Main Store', 'INTERNAL' WHERE NOT EXISTS (SELECT 1 FROM locations WHERE business_id = 1 AND name = 'Main Store');
  INSERT INTO locations (business_id, name, type)
  SELECT 1, 'Supplier', 'SUPPLIER' WHERE NOT EXISTS (SELECT 1 FROM locations WHERE business_id = 1 AND name = 'Supplier');
  INSERT INTO locations (business_id, name, type)
  SELECT 1, 'Customer', 'CUSTOMER' WHERE NOT EXISTS (SELECT 1 FROM locations WHERE business_id = 1 AND name = 'Customer');
  INSERT INTO locations (business_id, name, type)
  SELECT 1, 'Damage/Scrap', 'LOSS' WHERE NOT EXISTS (SELECT 1 FROM locations WHERE business_id = 1 AND name = 'Damage/Scrap');
  -- Phase 10: Settings, Subscriptions, and Modules
  ALTER TABLE businesses ADD COLUMN IF NOT EXISTS address TEXT;
  ALTER TABLE businesses ADD COLUMN IF NOT EXISTS city VARCHAR(100);
  ALTER TABLE businesses ADD COLUMN IF NOT EXISTS state VARCHAR(100);
  ALTER TABLE businesses ADD COLUMN IF NOT EXISTS pincode VARCHAR(10);
  ALTER TABLE businesses ADD COLUMN IF NOT EXISTS pan_number VARCHAR(20);
  ALTER TABLE businesses ADD COLUMN IF NOT EXISTS owner_name VARCHAR(255);
  ALTER TABLE businesses ADD COLUMN IF NOT EXISTS phone VARCHAR(20);
  ALTER TABLE businesses ADD COLUMN IF NOT EXISTS email VARCHAR(100);
  ALTER TABLE businesses ADD COLUMN IF NOT EXISTS logo_url TEXT;
  ALTER TABLE businesses ADD COLUMN IF NOT EXISTS currency VARCHAR(10) DEFAULT 'INR';
  ALTER TABLE businesses ADD COLUMN IF NOT EXISTS tax_label VARCHAR(20) DEFAULT 'GST';

  CREATE TABLE IF NOT EXISTS plans (
    id SERIAL PRIMARY KEY,
    key VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    price_monthly NUMERIC(10,2) DEFAULT 0,
    price_yearly NUMERIC(10,2) DEFAULT 0,
    max_products INT DEFAULT -1,
    max_users INT DEFAULT 1,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS plan_modules (
    id SERIAL PRIMARY KEY,
    plan_id INT NOT NULL REFERENCES plans(id),
    module_key VARCHAR(50) NOT NULL,
    UNIQUE(plan_id, module_key)
  );

  CREATE TABLE IF NOT EXISTS business_subscriptions (
    id SERIAL PRIMARY KEY,
    business_id INT NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    plan_id INT NOT NULL REFERENCES plans(id),
    status VARCHAR(20) DEFAULT 'active',
    started_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ,
    payment_method VARCHAR(20),
    razorpay_subscription_id VARCHAR(100),
    UNIQUE(business_id)
  );

  CREATE TABLE IF NOT EXISTS payments (
    id SERIAL PRIMARY KEY,
    business_id INT NOT NULL REFERENCES businesses(id),
    subscription_id INT REFERENCES business_subscriptions(id),
    amount NUMERIC(10,2) NOT NULL,
    method VARCHAR(20) NOT NULL,
    razorpay_payment_id VARCHAR(100),
    status VARCHAR(20) DEFAULT 'success',
    notes TEXT,
    created_by INT REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS business_module_overrides (
    id SERIAL PRIMARY KEY,
    business_id INT NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    module_key VARCHAR(50) NOT NULL,
    enabled BOOLEAN NOT NULL,
    reason TEXT,
    UNIQUE(business_id, module_key)
  );

  -- Seed Plans
  INSERT INTO plans (key, name, price_monthly) VALUES
    ('free', 'Free', 0),
    ('starter', 'Starter', 499),
    ('pro', 'Pro', 999)
  ON CONFLICT (key) DO NOTHING;

  -- Seed Plan Modules
  INSERT INTO plan_modules (plan_id, module_key)
  SELECT id, m.module_key FROM plans CROSS JOIN (VALUES
    ('pos'), ('inventory'), ('dashboard'), ('customers'), ('barcode'), ('reports'), ('multi_user')
  ) AS m(module_key) WHERE key = 'pro'
  ON CONFLICT DO NOTHING;

  INSERT INTO plan_modules (plan_id, module_key)
  SELECT id, m.module_key FROM plans CROSS JOIN (VALUES
    ('pos'), ('dashboard')
  ) AS m(module_key) WHERE key = 'free'
  ON CONFLICT DO NOTHING;

  INSERT INTO plan_modules (plan_id, module_key)
  SELECT id, m.module_key FROM plans CROSS JOIN (VALUES
    ('pos'), ('inventory'), ('dashboard'), ('customers'), ('barcode')
  ) AS m(module_key) WHERE key = 'starter'
  ON CONFLICT DO NOTHING;

  -- Seed Super Admin
  INSERT INTO businesses (name)
  SELECT 'Stock Bhandar Admin'
  WHERE NOT EXISTS (SELECT 1 FROM businesses WHERE name = 'Stock Bhandar Admin');

  INSERT INTO users (business_id, name, phone, password_hash, role)
  SELECT b.id, 'Super Admin', '0000000000', '$2b$10$w4B.iK2C7I9IqA3B.mB2qOGjXhO2.z9Y9A/rQWj/S4pI/X/TTrnqy', 'super_admin'
  FROM businesses b WHERE b.name = 'Stock Bhandar Admin'
  AND NOT EXISTS (SELECT 1 FROM users WHERE phone = '0000000000');

  -- Phase 11: GST Invoicing
  ALTER TABLE businesses ADD COLUMN IF NOT EXISTS gstin VARCHAR(20);
  ALTER TABLE businesses ADD COLUMN IF NOT EXISTS state_code VARCHAR(5);
  ALTER TABLE customers ADD COLUMN IF NOT EXISTS address TEXT;
  ALTER TABLE customers ADD COLUMN IF NOT EXISTS gstin VARCHAR(20);
  ALTER TABLE customers ADD COLUMN IF NOT EXISTS state_code VARCHAR(5);
  ALTER TABLE products ADD COLUMN IF NOT EXISTS hsn_code VARCHAR(20);

  CREATE TABLE IF NOT EXISTS invoices (
    id SERIAL PRIMARY KEY,
    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    sale_id INTEGER REFERENCES sales(id),
    customer_id INTEGER REFERENCES customers(id),
    invoice_number VARCHAR(50) UNIQUE NOT NULL,
    invoice_date TIMESTAMPTZ DEFAULT NOW(),
    due_date TIMESTAMPTZ,
    status VARCHAR(20) DEFAULT 'ISSUED',
    supply_type VARCHAR(20) DEFAULT 'B2C',
    place_of_supply VARCHAR(5),
    subtotal NUMERIC(12,2) DEFAULT 0,
    discount_amount NUMERIC(12,2) DEFAULT 0,
    cgst_amount NUMERIC(12,2) DEFAULT 0,
    sgst_amount NUMERIC(12,2) DEFAULT 0,
    igst_amount NUMERIC(12,2) DEFAULT 0,
    total_gst NUMERIC(12,2) DEFAULT 0,
    grand_total NUMERIC(12,2) DEFAULT 0,
    notes TEXT,
    irn VARCHAR(100),
    qr_code TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS invoice_items (
    id SERIAL PRIMARY KEY,
    invoice_id INTEGER NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    product_id INTEGER REFERENCES products(id),
    description TEXT,
    hsn_code VARCHAR(20),
    quantity NUMERIC(10,3) NOT NULL,
    unit_price NUMERIC(12,2) NOT NULL,
    discount_percent NUMERIC(5,2) DEFAULT 0,
    taxable_amount NUMERIC(12,2) NOT NULL,
    gst_percent NUMERIC(5,2) DEFAULT 0,
    cgst_amount NUMERIC(12,2) DEFAULT 0,
    sgst_amount NUMERIC(12,2) DEFAULT 0,
    igst_amount NUMERIC(12,2) DEFAULT 0,
    total NUMERIC(12,2) NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_invoices_business ON invoices(business_id);
  CREATE INDEX IF NOT EXISTS idx_invoices_customer ON invoices(customer_id);
  CREATE INDEX IF NOT EXISTS idx_invoices_number ON invoices(invoice_number);
  CREATE INDEX IF NOT EXISTS idx_invoice_items_invoice ON invoice_items(invoice_id);

  -- Phase 12: Suppliers & Purchase Orders
  CREATE TABLE IF NOT EXISTS suppliers (
    id SERIAL PRIMARY KEY,
    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL,
    contact_person VARCHAR(100),
    phone VARCHAR(20),
    email VARCHAR(100),
    gstin VARCHAR(20),
    address TEXT,
    city VARCHAR(100),
    state_code VARCHAR(5),
    payment_terms VARCHAR(50) DEFAULT 'Net 30',
    notes TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS purchase_orders (
    id SERIAL PRIMARY KEY,
    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    supplier_id INTEGER NOT NULL REFERENCES suppliers(id),
    po_number VARCHAR(50) UNIQUE NOT NULL,
    status VARCHAR(20) DEFAULT 'DRAFT',
    order_date TIMESTAMPTZ DEFAULT NOW(),
    expected_delivery TIMESTAMPTZ,
    subtotal NUMERIC(12,2) DEFAULT 0,
    gst_amount NUMERIC(12,2) DEFAULT 0,
    grand_total NUMERIC(12,2) DEFAULT 0,
    notes TEXT,
    received_at TIMESTAMPTZ,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS purchase_order_items (
    id SERIAL PRIMARY KEY,
    po_id INTEGER NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
    product_id INTEGER REFERENCES products(id),
    description TEXT,
    quantity NUMERIC(10,3) NOT NULL,
    unit_cost NUMERIC(12,2) NOT NULL,
    gst_percent NUMERIC(5,2) DEFAULT 0,
    total NUMERIC(12,2) NOT NULL,
    received_qty NUMERIC(10,3) DEFAULT 0
  );

  CREATE INDEX IF NOT EXISTS idx_suppliers_business ON suppliers(business_id);
  CREATE INDEX IF NOT EXISTS idx_po_business ON purchase_orders(business_id);
  CREATE INDEX IF NOT EXISTS idx_po_supplier ON purchase_orders(supplier_id);
  CREATE INDEX IF NOT EXISTS idx_po_items_po ON purchase_order_items(po_id);

  -- Phase 13: Expense Tracking
  CREATE TABLE IF NOT EXISTS expense_categories (
    id SERIAL PRIMARY KEY,
    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    icon VARCHAR(30) DEFAULT 'credit-card',
    color VARCHAR(10) DEFAULT '#6366f1',
    is_default BOOLEAN DEFAULT false,
    UNIQUE(business_id, name)
  );

  CREATE TABLE IF NOT EXISTS expenses (
    id SERIAL PRIMARY KEY,
    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    category_id INTEGER REFERENCES expense_categories(id),
    amount NUMERIC(12,2) NOT NULL,
    description TEXT,
    payment_method VARCHAR(30) DEFAULT 'cash',
    reference VARCHAR(100),
    expense_date TIMESTAMPTZ DEFAULT NOW(),
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
  );

  CREATE INDEX IF NOT EXISTS idx_expenses_business ON expenses(business_id);
  CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(expense_date);
  CREATE INDEX IF NOT EXISTS idx_expenses_category ON expenses(category_id);

  -- Seed default expense categories
  INSERT INTO expense_categories (business_id, name, icon, color, is_default)
  SELECT b.id, cat.name, cat.icon, cat.color, true
  FROM businesses b
  CROSS JOIN (VALUES
    ('Rent', 'home', '#ef4444'),
    ('Utilities', 'zap', '#f59e0b'),
    ('Salaries', 'users', '#6366f1'),
    ('Transport', 'truck', '#0891b2'),
    ('Supplies', 'package', '#10b981'),
    ('Marketing', 'volume-2', '#ec4899'),
    ('Other', 'more-horizontal', '#64748b')
  ) AS cat(name, icon, color)
  WHERE NOT EXISTS (SELECT 1 FROM expense_categories WHERE business_id = b.id AND name = cat.name);

  UPDATE expense_categories SET icon = 'volume-2' WHERE icon = 'megaphone';

  -- Phase 14: Multi-User Roles & Audit Logs
  ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;
  ALTER TABLE users ADD COLUMN IF NOT EXISTS invited_by INTEGER REFERENCES users(id);
  ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login TIMESTAMPTZ;

  CREATE TABLE IF NOT EXISTS audit_logs (
    id SERIAL PRIMARY KEY,
    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id),
    action VARCHAR(50) NOT NULL,
    entity_type VARCHAR(30),
    entity_id INTEGER,
    details JSONB,
    ip_address VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT NOW()
  );

  CREATE INDEX IF NOT EXISTS idx_audit_business ON audit_logs(business_id);
  CREATE INDEX IF NOT EXISTS idx_audit_user ON audit_logs(user_id);
  CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_logs(action);
  CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at);

  -- Phase 15: Invoice Settings
  CREATE TABLE IF NOT EXISTS invoice_settings (
    id SERIAL PRIMARY KEY,
    business_id INTEGER NOT NULL UNIQUE REFERENCES businesses(id) ON DELETE CASCADE,
    -- Theme
    theme_template VARCHAR(30) DEFAULT 'modern',
    theme_color VARCHAR(10) DEFAULT '#1a56db',
    auto_luxury_theme BOOLEAN DEFAULT true,
    -- Theme Settings toggles
    show_party_balance BOOLEAN DEFAULT true,
    enable_free_item_qty BOOLEAN DEFAULT true,
    show_item_description BOOLEAN DEFAULT true,
    show_alternate_unit BOOLEAN DEFAULT false,
    show_phone_number BOOLEAN DEFAULT true,
    show_time_on_invoice BOOLEAN DEFAULT false,
    show_price_history BOOLEAN DEFAULT false,
    -- Invoice Details
    industry_type VARCHAR(50) DEFAULT 'General',
    show_po_number BOOLEAN DEFAULT false,
    show_eway_bill BOOLEAN DEFAULT false,
    show_vehicle_number BOOLEAN DEFAULT false,
    custom_invoice_fields JSONB DEFAULT '[]',
    -- Party Details
    show_billing_address BOOLEAN DEFAULT true,
    show_shipping_address BOOLEAN DEFAULT false,
    show_party_gstin BOOLEAN DEFAULT true,
    -- Item Table Columns
    show_price_column BOOLEAN DEFAULT true,
    show_quantity_column BOOLEAN DEFAULT true,
    show_batch_no BOOLEAN DEFAULT false,
    show_exp_date BOOLEAN DEFAULT false,
    show_mfg_date BOOLEAN DEFAULT false,
    custom_item_columns JSONB DEFAULT '[]',
    -- Miscellaneous
    bank_account_name VARCHAR(200),
    bank_account_number VARCHAR(50),
    bank_ifsc VARCHAR(20),
    bank_name VARCHAR(100),
    terms_and_conditions TEXT,
    notes_default TEXT,
    -- Prefix
    invoice_prefix VARCHAR(20) DEFAULT 'INV',
    updated_at TIMESTAMPTZ DEFAULT NOW()
  );

  -- Phase 16: Returns & Credit Notes
  CREATE TABLE IF NOT EXISTS sales_returns (
    id SERIAL PRIMARY KEY,
    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    sale_id INTEGER NOT NULL REFERENCES sales(id),
    credit_note_number VARCHAR(50),
    return_date TIMESTAMPTZ DEFAULT NOW(),
    subtotal NUMERIC(14,2) DEFAULT 0,
    gst_amount NUMERIC(12,2) DEFAULT 0,
    total_refund NUMERIC(14,2) DEFAULT 0,
    refund_method VARCHAR(30) DEFAULT 'cash',
    reason TEXT,
    status VARCHAR(20) DEFAULT 'COMPLETED',
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS return_items (
    id SERIAL PRIMARY KEY,
    return_id INTEGER NOT NULL REFERENCES sales_returns(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id),
    quantity NUMERIC(10,2) NOT NULL,
    unit_price NUMERIC(12,2) NOT NULL,
    total_price NUMERIC(14,2) NOT NULL,
    reason TEXT
  );

  CREATE INDEX IF NOT EXISTS idx_returns_business ON sales_returns(business_id);
  CREATE INDEX IF NOT EXISTS idx_returns_sale ON sales_returns(sale_id);
  CREATE INDEX IF NOT EXISTS idx_returns_date ON sales_returns(return_date);
  CREATE INDEX IF NOT EXISTS idx_return_items_return ON return_items(return_id);

  -- Phase 17: UPI ID for receipts
  ALTER TABLE businesses ADD COLUMN IF NOT EXISTS upi_id VARCHAR(100);

  -- Phase 18: POS Settings
  CREATE TABLE IF NOT EXISTS pos_settings (
    id SERIAL PRIMARY KEY,
    business_id INTEGER NOT NULL UNIQUE REFERENCES businesses(id) ON DELETE CASCADE,
    -- Receipt & Billing
    receipt_language VARCHAR(10) DEFAULT 'en',
    receipt_second_language VARCHAR(10) DEFAULT NULL,
    show_gst_on_receipt BOOLEAN DEFAULT true,
    show_hsn_on_receipt BOOLEAN DEFAULT false,
    show_mrp_on_receipt BOOLEAN DEFAULT false,
    show_savings_on_receipt BOOLEAN DEFAULT true,
    receipt_footer_text TEXT DEFAULT 'Thank you for your visit!',
    receipt_header_text TEXT DEFAULT NULL,
    -- Tax Behavior
    gst_inclusive_pricing BOOLEAN DEFAULT true,
    auto_detect_supply_type BOOLEAN DEFAULT true,
    default_gst_slab NUMERIC(5,2) DEFAULT 0,
    -- Pricing
    enable_mrp_mode BOOLEAN DEFAULT false,
    show_discount_on_receipt BOOLEAN DEFAULT true,
    allow_below_cost_sale BOOLEAN DEFAULT false,
    -- Quantity & Units
    enable_loose_billing BOOLEAN DEFAULT false,
    default_unit VARCHAR(10) DEFAULT 'pcs',
    enable_tare_weight BOOLEAN DEFAULT false,
    -- Payment Methods
    enable_upi_payment BOOLEAN DEFAULT true,
    enable_credit_payment BOOLEAN DEFAULT true,
    enable_cheque_payment BOOLEAN DEFAULT false,
    track_cash_denominations BOOLEAN DEFAULT false,
    -- Indian Compliance
    fssai_license VARCHAR(20) DEFAULT NULL,
    drug_license VARCHAR(30) DEFAULT NULL,
    show_fssai_on_receipt BOOLEAN DEFAULT false,
    show_drug_license_on_receipt BOOLEAN DEFAULT false,
    -- Behavior
    auto_print_receipt BOOLEAN DEFAULT false,
    sound_on_scan BOOLEAN DEFAULT true,
    require_customer_for_credit BOOLEAN DEFAULT true,
    enable_hold_sale BOOLEAN DEFAULT true,
    max_discount_percent NUMERIC(5,2) DEFAULT 100,
    -- WhatsApp
    whatsapp_receipt_auto BOOLEAN DEFAULT false,
    whatsapp_daily_summary BOOLEAN DEFAULT false,
    owner_whatsapp_number VARCHAR(15) DEFAULT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
  );

  -- Phase 18: Product MRP and Unit columns
  ALTER TABLE products ADD COLUMN IF NOT EXISTS mrp NUMERIC(12,2) DEFAULT NULL;
  ALTER TABLE products ADD COLUMN IF NOT EXISTS unit VARCHAR(10) DEFAULT 'pcs';

  -- Phase 19: Products Module v2 — Status, Units, Images, Settings
  ALTER TABLE products ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'active';
  ALTER TABLE products ADD COLUMN IF NOT EXISTS hsn_code VARCHAR(20);
  ALTER TABLE products ADD COLUMN IF NOT EXISTS allow_fractions BOOLEAN DEFAULT false;
  ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url TEXT;
  ALTER TABLE products ADD COLUMN IF NOT EXISTS sort_order INTEGER DEFAULT 0;

  -- Sale items: track units for fractional billing on receipts
  ALTER TABLE sale_items ADD COLUMN IF NOT EXISTS unit VARCHAR(20) DEFAULT 'pcs';
  ALTER TABLE sale_items ADD COLUMN IF NOT EXISTS input_unit VARCHAR(20);
  ALTER TABLE sale_items ADD COLUMN IF NOT EXISTS input_qty NUMERIC(12,4);

  -- Custom units per business (e.g. "Theli" = 250g, "Crate" = 24 pcs)
  CREATE TABLE IF NOT EXISTS custom_units (
    id SERIAL PRIMARY KEY,
    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    group_name VARCHAR(20) NOT NULL,
    key VARCHAR(50) NOT NULL,
    label VARCHAR(100) NOT NULL,
    factor NUMERIC(15,6) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(business_id, key)
  );

  -- Product settings per business (defaults, display, barcode config)
  CREATE TABLE IF NOT EXISTS product_settings (
    id SERIAL PRIMARY KEY,
    business_id INTEGER UNIQUE NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    default_category VARCHAR(100) DEFAULT 'General',
    default_gst_percent NUMERIC(5,2) DEFAULT 0,
    default_unit VARCHAR(20) DEFAULT 'pcs',
    default_low_stock_threshold INTEGER DEFAULT 10,
    track_inventory_default BOOLEAN DEFAULT true,
    auto_enable_fractions BOOLEAN DEFAULT true,
    show_cost_in_list BOOLEAN DEFAULT false,
    show_margin_in_list BOOLEAN DEFAULT false,
    default_list_view VARCHAR(10) DEFAULT 'list',
    products_per_page INTEGER DEFAULT 50,
    auto_generate_barcode BOOLEAN DEFAULT false,
    barcode_format VARCHAR(20) DEFAULT 'CODE128',
    label_size VARCHAR(10) DEFAULT 'medium',
    include_mrp_on_label BOOLEAN DEFAULT true,
    include_store_on_label BOOLEAN DEFAULT true,
    updated_at TIMESTAMPTZ DEFAULT NOW()
  );
  -- Phase 20: Sync Engine (Sprint 5A)
  ALTER TABLE businesses ADD COLUMN IF NOT EXISTS sequence_number BIGINT DEFAULT 0;
  ALTER TABLE products ADD COLUMN IF NOT EXISTS seq BIGINT DEFAULT 0;
  ALTER TABLE sales ADD COLUMN IF NOT EXISTS seq BIGINT DEFAULT 0;
  ALTER TABLE customers ADD COLUMN IF NOT EXISTS seq BIGINT DEFAULT 0;

  CREATE TABLE IF NOT EXISTS idempotency_keys (
    key VARCHAR(255) PRIMARY KEY,
    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    result JSONB
  );

  -- Trigger function to auto-increment sequence on mutations
  CREATE OR REPLACE FUNCTION increment_sequence()
  RETURNS TRIGGER AS $$
  DECLARE
    next_seq BIGINT;
  BEGIN
    -- For UPDATEs, if the sequence was already incremented explicitly, skip
    IF TG_OP = 'UPDATE' THEN
      IF NEW.seq IS DISTINCT FROM OLD.seq THEN
        RETURN NEW;
      END IF;
    END IF;

    -- Only increment for UPDATE if a sync-relevant field changed (or on INSERT/DELETE)
    -- This requires a global sequence bump on the business
    UPDATE businesses SET sequence_number = sequence_number + 1
    WHERE id = NEW.business_id
    RETURNING sequence_number INTO next_seq;

    IF TG_OP = 'DELETE' THEN
       RETURN OLD;
    END IF;

    NEW.seq = next_seq;
    RETURN NEW;
  END;
  $$ LANGUAGE plpgsql;

  -- Since PGlite/Postgres uses IF NOT EXISTS for triggers differently, we drop and recreate
  DROP TRIGGER IF EXISTS trg_products_seq ON products;
  CREATE TRIGGER trg_products_seq
  BEFORE INSERT OR UPDATE ON products
  FOR EACH ROW
  EXECUTE FUNCTION increment_sequence();

  DROP TRIGGER IF EXISTS trg_sales_seq ON sales;
  CREATE TRIGGER trg_sales_seq
  BEFORE INSERT OR UPDATE ON sales
  FOR EACH ROW
  EXECUTE FUNCTION increment_sequence();

  DROP TRIGGER IF EXISTS trg_customers_seq ON customers;
  CREATE TRIGGER trg_customers_seq
  BEFORE INSERT OR UPDATE ON customers
  FOR EACH ROW
  EXECUTE FUNCTION increment_sequence();
`)
  .then(() => console.log('✅ Synchronized database schema for Phase 6-19'))
  .catch(e => console.error('Migration error:', e.message));

app.listen(PORT, () => {
  console.log(`🚀 Custom POS API running on port ${PORT}`);
});

module.exports = app;
