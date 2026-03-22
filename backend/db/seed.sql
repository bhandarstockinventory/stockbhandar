-- =============================================
-- Custom POS — Seed Data (MVP Testing)
-- =============================================
-- Default password for seed user: admin123
-- bcrypt hash of 'admin123' (10 rounds)

-- 1. Sample Business
INSERT INTO businesses (name, gst_number, plan)
VALUES ('Mumbai Demo Store', '27AABCU9603R1ZM', 'free')
ON CONFLICT DO NOTHING;

-- 2. Sample User (phone: 9999999999 / password: admin123)
INSERT INTO users (business_id, name, phone, password_hash, role)
VALUES (
  1,
  'Admin User',
  '9999999999',
  '$2b$10$7Q6KjGzKrZ5Q6KjGzKrZ5OeYz6LZvE2jF8tRnKqWdY0mH3pX1uGi2',
  'owner'
) ON CONFLICT (phone) DO NOTHING;

-- 3. Sample Products
INSERT INTO products (business_id, name, sku, barcode, price, cost_price, gst_percent, stock, low_stock_threshold) VALUES
  (1, 'Parle-G Biscuits',       'PLG-001',  '8901725133602', 10.00,   7.00,  5.00, 200, 20),
  (1, 'Amul Butter 500g',       'AMB-001',  '8901030711114', 270.00, 230.00, 12.00, 50, 10),
  (1, 'Tata Salt 1kg',          'TTS-001',  '8901725181123', 28.00,  22.00,  5.00, 150, 25),
  (1, 'Maggi Noodles Pack',     'MGI-001',  '8901058851564', 14.00,  10.00, 12.00, 300, 30),
  (1, 'Britannia Bread',        'BRB-001',  '8901063010109', 45.00,  35.00,  0.00,  80, 15)
ON CONFLICT DO NOTHING;

-- 4. Sample Sale
INSERT INTO sales (business_id, user_id, subtotal, discount_amount, gst_amount, total, payment_type)
VALUES
  (1, 1, 284.00, 0, 34.08, 318.08, 'cash'),
  (1, 1, 28.00, 0, 1.40, 29.40, 'upi');

-- 5. Sample Sale Items
INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, total_price) VALUES
  (1, 2, 1, 270.00, 270.00),
  (1, 4, 1, 14.00, 14.00),
  (2, 3, 1, 28.00, 28.00);

-- 6. Sample Inventory Logs
INSERT INTO inventory_logs (product_id, business_id, change, reason) VALUES
  (2, 1, -1, 'Sold via POS'),
  (4, 1, -1, 'Sold via POS'),
  (3, 1, -1, 'Sold via POS'),
  (1, 1, 50, 'Stock received from supplier');
