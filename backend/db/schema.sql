-- =============================================
-- Custom POS — Database Schema (MVP)
-- Stack: PostgreSQL
-- =============================================

-- 1. Businesses (tenant isolation)
CREATE TABLE IF NOT EXISTS businesses (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(255) NOT NULL,
  gst_number    VARCHAR(20),
  plan          VARCHAR(50) DEFAULT 'free',
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Users (auth + roles)
CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  business_id   INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  name          VARCHAR(255) NOT NULL,
  phone         VARCHAR(15) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          VARCHAR(50) DEFAULT 'owner',
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Products (inventory items)
CREATE TABLE IF NOT EXISTS products (
  id                  SERIAL PRIMARY KEY,
  business_id         INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  name                VARCHAR(255) NOT NULL,
  sku                 VARCHAR(100),
  barcode             VARCHAR(100),
  price               NUMERIC(12,2) NOT NULL DEFAULT 0,
  cost_price          NUMERIC(12,2) DEFAULT 0,
  gst_percent         NUMERIC(5,2) DEFAULT 0,
  stock               INTEGER NOT NULL DEFAULT 0,
  low_stock_threshold INTEGER DEFAULT 10,
  category            VARCHAR(100) DEFAULT 'General',
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_business ON products(business_id);
CREATE INDEX IF NOT EXISTS idx_products_barcode ON products(barcode);

-- 4. Sales (completed transactions)
CREATE TABLE IF NOT EXISTS sales (
  id              SERIAL PRIMARY KEY,
  business_id     INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  user_id         INTEGER NOT NULL REFERENCES users(id),
  subtotal        NUMERIC(12,2) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(12,2) DEFAULT 0,
  gst_amount      NUMERIC(12,2) DEFAULT 0,
  total           NUMERIC(12,2) NOT NULL DEFAULT 0,
  payment_type    VARCHAR(20) NOT NULL DEFAULT 'cash',
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sales_business ON sales(business_id);
CREATE INDEX IF NOT EXISTS idx_sales_created ON sales(created_at);

-- 5. Sale Items (line items per sale)
CREATE TABLE IF NOT EXISTS sale_items (
  id            SERIAL PRIMARY KEY,
  sale_id       INTEGER NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
  product_id    INTEGER NOT NULL REFERENCES products(id),
  quantity      INTEGER NOT NULL DEFAULT 1,
  unit_price    NUMERIC(12,2) NOT NULL,
  total_price   NUMERIC(12,2) NOT NULL,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sale_items_sale ON sale_items(sale_id);

-- 6. Inventory Logs (stock audit trail)
CREATE TABLE IF NOT EXISTS inventory_logs (
  id            SERIAL PRIMARY KEY,
  product_id    INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  business_id   INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  change        INTEGER NOT NULL,
  reason        VARCHAR(255),
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inv_logs_product ON inventory_logs(product_id);
