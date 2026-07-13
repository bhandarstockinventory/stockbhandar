CREATE TABLE IF NOT EXISTS audit_logs (
  id integer NOT NULL DEFAULT nextval('audit_logs_id_seq'::regclass),
  business_id integer NOT NULL,
  user_id integer,
  action character varying NOT NULL,
  entity_type character varying,
  entity_id integer,
  details jsonb,
  ip_address character varying,
  created_at timestamp with time zone DEFAULT now());

CREATE TABLE IF NOT EXISTS business_module_overrides (
  id integer NOT NULL DEFAULT nextval('business_module_overrides_id_seq'::regclass),
  business_id integer NOT NULL,
  module_key character varying NOT NULL,
  enabled boolean NOT NULL,
  reason text);

CREATE TABLE IF NOT EXISTS business_subscriptions (
  id integer NOT NULL DEFAULT nextval('business_subscriptions_id_seq'::regclass),
  business_id integer NOT NULL,
  plan_id integer NOT NULL,
  status character varying DEFAULT 'active'::character varying,
  started_at timestamp with time zone DEFAULT now(),
  expires_at timestamp with time zone,
  payment_method character varying,
  razorpay_subscription_id character varying);

CREATE TABLE IF NOT EXISTS businesses (
  id integer NOT NULL DEFAULT nextval('businesses_id_seq'::regclass),
  name character varying NOT NULL,
  gst_number character varying,
  plan character varying DEFAULT 'free'::character varying,
  created_at timestamp with time zone DEFAULT now(),
  address text,
  city character varying,
  state character varying,
  pincode character varying,
  pan_number character varying,
  owner_name character varying,
  phone character varying,
  email character varying,
  logo_url text,
  currency character varying DEFAULT 'INR'::character varying,
  tax_label character varying DEFAULT 'GST'::character varying,
  gstin character varying,
  state_code character varying,
  upi_id character varying,
  sequence_number bigint DEFAULT 0);

CREATE TABLE IF NOT EXISTS cash_in_out (
  id integer NOT NULL DEFAULT nextval('cash_in_out_id_seq'::regclass),
  session_id integer NOT NULL,
  business_id integer NOT NULL,
  type character varying NOT NULL,
  amount numeric NOT NULL,
  reason text,
  created_at timestamp with time zone DEFAULT now());

CREATE TABLE IF NOT EXISTS custom_units (
  id integer NOT NULL DEFAULT nextval('custom_units_id_seq'::regclass),
  business_id integer NOT NULL,
  group_name character varying NOT NULL,
  key character varying NOT NULL,
  label character varying NOT NULL,
  factor numeric NOT NULL,
  created_at timestamp with time zone DEFAULT now());

CREATE TABLE IF NOT EXISTS customers (
  id integer NOT NULL DEFAULT nextval('customers_id_seq'::regclass),
  business_id integer NOT NULL,
  name character varying NOT NULL,
  phone character varying,
  email character varying,
  total_due numeric DEFAULT 0,
  created_at timestamp with time zone DEFAULT now(),
  address text,
  gstin character varying,
  state_code character varying,
  seq bigint DEFAULT 0);

CREATE TABLE IF NOT EXISTS expense_categories (
  id integer NOT NULL DEFAULT nextval('expense_categories_id_seq'::regclass),
  business_id integer NOT NULL,
  name character varying NOT NULL,
  icon character varying DEFAULT 'credit-card'::character varying,
  color character varying DEFAULT '#6366f1'::character varying,
  is_default boolean DEFAULT false);

CREATE TABLE IF NOT EXISTS expenses (
  id integer NOT NULL DEFAULT nextval('expenses_id_seq'::regclass),
  business_id integer NOT NULL,
  category_id integer,
  amount numeric NOT NULL,
  description text,
  payment_method character varying DEFAULT 'cash'::character varying,
  reference character varying,
  expense_date timestamp with time zone DEFAULT now(),
  created_by integer,
  created_at timestamp with time zone DEFAULT now());

CREATE TABLE IF NOT EXISTS idempotency_keys (
  key character varying NOT NULL,
  business_id integer NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  result jsonb);

CREATE TABLE IF NOT EXISTS inventory_logs (
  id integer NOT NULL DEFAULT nextval('inventory_logs_id_seq'::regclass),
  product_id integer NOT NULL,
  business_id integer NOT NULL,
  change integer NOT NULL,
  reason character varying,
  created_at timestamp with time zone DEFAULT now());

CREATE TABLE IF NOT EXISTS invoice_items (
  id integer NOT NULL DEFAULT nextval('invoice_items_id_seq'::regclass),
  invoice_id integer NOT NULL,
  product_id integer,
  description text,
  hsn_code character varying,
  quantity numeric NOT NULL,
  unit_price numeric NOT NULL,
  discount_percent numeric DEFAULT 0,
  taxable_amount numeric NOT NULL,
  gst_percent numeric DEFAULT 0,
  cgst_amount numeric DEFAULT 0,
  sgst_amount numeric DEFAULT 0,
  igst_amount numeric DEFAULT 0,
  total numeric NOT NULL);

CREATE TABLE IF NOT EXISTS invoice_settings (
  id integer NOT NULL DEFAULT nextval('invoice_settings_id_seq'::regclass),
  business_id integer NOT NULL,
  theme_template character varying DEFAULT 'modern'::character varying,
  theme_color character varying DEFAULT '#1a56db'::character varying,
  auto_luxury_theme boolean DEFAULT true,
  show_party_balance boolean DEFAULT true,
  enable_free_item_qty boolean DEFAULT true,
  show_item_description boolean DEFAULT true,
  show_alternate_unit boolean DEFAULT false,
  show_phone_number boolean DEFAULT true,
  show_time_on_invoice boolean DEFAULT false,
  show_price_history boolean DEFAULT false,
  industry_type character varying DEFAULT 'General'::character varying,
  show_po_number boolean DEFAULT false,
  show_eway_bill boolean DEFAULT false,
  show_vehicle_number boolean DEFAULT false,
  custom_invoice_fields jsonb DEFAULT '[]'::jsonb,
  show_billing_address boolean DEFAULT true,
  show_shipping_address boolean DEFAULT false,
  show_party_gstin boolean DEFAULT true,
  show_price_column boolean DEFAULT true,
  show_quantity_column boolean DEFAULT true,
  show_batch_no boolean DEFAULT false,
  show_exp_date boolean DEFAULT false,
  show_mfg_date boolean DEFAULT false,
  custom_item_columns jsonb DEFAULT '[]'::jsonb,
  bank_account_name character varying,
  bank_account_number character varying,
  bank_ifsc character varying,
  bank_name character varying,
  terms_and_conditions text,
  notes_default text,
  invoice_prefix character varying DEFAULT 'INV'::character varying,
  updated_at timestamp with time zone DEFAULT now());

CREATE TABLE IF NOT EXISTS invoices (
  id integer NOT NULL DEFAULT nextval('invoices_id_seq'::regclass),
  business_id integer NOT NULL,
  sale_id integer,
  customer_id integer,
  invoice_number character varying NOT NULL,
  invoice_date timestamp with time zone DEFAULT now(),
  due_date timestamp with time zone,
  status character varying DEFAULT 'ISSUED'::character varying,
  supply_type character varying DEFAULT 'B2C'::character varying,
  place_of_supply character varying,
  subtotal numeric DEFAULT 0,
  discount_amount numeric DEFAULT 0,
  cgst_amount numeric DEFAULT 0,
  sgst_amount numeric DEFAULT 0,
  igst_amount numeric DEFAULT 0,
  total_gst numeric DEFAULT 0,
  grand_total numeric DEFAULT 0,
  notes text,
  irn character varying,
  qr_code text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now());

CREATE TABLE IF NOT EXISTS locations (
  id integer NOT NULL DEFAULT nextval('locations_id_seq'::regclass),
  business_id integer NOT NULL,
  name character varying NOT NULL,
  type character varying NOT NULL);

CREATE TABLE IF NOT EXISTS payments (
  id integer NOT NULL DEFAULT nextval('payments_id_seq'::regclass),
  business_id integer NOT NULL,
  subscription_id integer,
  amount numeric NOT NULL,
  method character varying NOT NULL,
  razorpay_payment_id character varying,
  status character varying DEFAULT 'success'::character varying,
  notes text,
  created_by integer,
  created_at timestamp with time zone DEFAULT now());

CREATE TABLE IF NOT EXISTS plan_modules (
  id integer NOT NULL DEFAULT nextval('plan_modules_id_seq'::regclass),
  plan_id integer NOT NULL,
  module_key character varying NOT NULL);

CREATE TABLE IF NOT EXISTS plans (
  id integer NOT NULL DEFAULT nextval('plans_id_seq'::regclass),
  key character varying NOT NULL,
  name character varying NOT NULL,
  price_monthly numeric DEFAULT 0,
  price_yearly numeric DEFAULT 0,
  max_products integer DEFAULT '-1'::integer,
  max_users integer DEFAULT 1,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now());

CREATE TABLE IF NOT EXISTS pos_sessions (
  id integer NOT NULL DEFAULT nextval('pos_sessions_id_seq'::regclass),
  business_id integer NOT NULL,
  user_id integer NOT NULL,
  status character varying DEFAULT 'OPEN'::character varying,
  opening_cash numeric DEFAULT 0,
  closing_cash numeric,
  expected_cash numeric,
  opened_at timestamp with time zone DEFAULT now(),
  closed_at timestamp with time zone);

CREATE TABLE IF NOT EXISTS pos_settings (
  id integer NOT NULL DEFAULT nextval('pos_settings_id_seq'::regclass),
  business_id integer NOT NULL,
  receipt_language character varying DEFAULT 'en'::character varying,
  receipt_second_language character varying DEFAULT NULL::character varying,
  show_gst_on_receipt boolean DEFAULT true,
  show_hsn_on_receipt boolean DEFAULT false,
  show_mrp_on_receipt boolean DEFAULT false,
  show_savings_on_receipt boolean DEFAULT true,
  receipt_footer_text text DEFAULT 'Thank you for your visit!'::text,
  receipt_header_text text,
  gst_inclusive_pricing boolean DEFAULT true,
  auto_detect_supply_type boolean DEFAULT true,
  default_gst_slab numeric DEFAULT 0,
  enable_mrp_mode boolean DEFAULT false,
  show_discount_on_receipt boolean DEFAULT true,
  allow_below_cost_sale boolean DEFAULT false,
  enable_loose_billing boolean DEFAULT false,
  default_unit character varying DEFAULT 'pcs'::character varying,
  enable_tare_weight boolean DEFAULT false,
  enable_upi_payment boolean DEFAULT true,
  enable_credit_payment boolean DEFAULT true,
  enable_cheque_payment boolean DEFAULT false,
  track_cash_denominations boolean DEFAULT false,
  fssai_license character varying DEFAULT NULL::character varying,
  drug_license character varying DEFAULT NULL::character varying,
  show_fssai_on_receipt boolean DEFAULT false,
  show_drug_license_on_receipt boolean DEFAULT false,
  auto_print_receipt boolean DEFAULT false,
  sound_on_scan boolean DEFAULT true,
  require_customer_for_credit boolean DEFAULT true,
  enable_hold_sale boolean DEFAULT true,
  max_discount_percent numeric DEFAULT 100,
  whatsapp_receipt_auto boolean DEFAULT false,
  whatsapp_daily_summary boolean DEFAULT false,
  owner_whatsapp_number character varying DEFAULT NULL::character varying,
  updated_at timestamp with time zone DEFAULT now());

CREATE TABLE IF NOT EXISTS product_settings (
  id integer NOT NULL DEFAULT nextval('product_settings_id_seq'::regclass),
  business_id integer NOT NULL,
  default_category character varying DEFAULT 'General'::character varying,
  default_gst_percent numeric DEFAULT 0,
  default_unit character varying DEFAULT 'pcs'::character varying,
  default_low_stock_threshold integer DEFAULT 10,
  track_inventory_default boolean DEFAULT true,
  auto_enable_fractions boolean DEFAULT true,
  show_cost_in_list boolean DEFAULT false,
  show_margin_in_list boolean DEFAULT false,
  default_list_view character varying DEFAULT 'list'::character varying,
  products_per_page integer DEFAULT 50,
  auto_generate_barcode boolean DEFAULT false,
  barcode_format character varying DEFAULT 'CODE128'::character varying,
  label_size character varying DEFAULT 'medium'::character varying,
  include_mrp_on_label boolean DEFAULT true,
  include_store_on_label boolean DEFAULT true,
  updated_at timestamp with time zone DEFAULT now());

CREATE TABLE IF NOT EXISTS products (
  id integer NOT NULL DEFAULT nextval('products_id_seq'::regclass),
  business_id integer NOT NULL,
  name character varying NOT NULL,
  sku character varying,
  barcode character varying,
  price numeric NOT NULL DEFAULT 0,
  cost_price numeric DEFAULT 0,
  gst_percent numeric DEFAULT 0,
  stock integer NOT NULL DEFAULT 0,
  low_stock_threshold integer DEFAULT 10,
  category character varying DEFAULT 'General'::character varying,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  is_deleted boolean DEFAULT false,
  product_type character varying DEFAULT 'goods'::character varying,
  weight numeric DEFAULT 0,
  volume numeric DEFAULT 0,
  description text,
  internal_notes text,
  reference character varying,
  tags text,
  track_inventory boolean DEFAULT true,
  hsn_code character varying,
  mrp numeric DEFAULT NULL::numeric,
  unit character varying DEFAULT 'pcs'::character varying,
  status character varying DEFAULT 'active'::character varying,
  allow_fractions boolean DEFAULT false,
  image_url text,
  sort_order integer DEFAULT 0,
  seq bigint DEFAULT 0);

CREATE TABLE IF NOT EXISTS purchase_order_items (
  id integer NOT NULL DEFAULT nextval('purchase_order_items_id_seq'::regclass),
  po_id integer NOT NULL,
  product_id integer,
  description text,
  quantity numeric NOT NULL,
  unit_cost numeric NOT NULL,
  gst_percent numeric DEFAULT 0,
  total numeric NOT NULL,
  received_qty numeric DEFAULT 0);

CREATE TABLE IF NOT EXISTS purchase_orders (
  id integer NOT NULL DEFAULT nextval('purchase_orders_id_seq'::regclass),
  business_id integer NOT NULL,
  supplier_id integer NOT NULL,
  po_number character varying NOT NULL,
  status character varying DEFAULT 'DRAFT'::character varying,
  order_date timestamp with time zone DEFAULT now(),
  expected_delivery timestamp with time zone,
  subtotal numeric DEFAULT 0,
  gst_amount numeric DEFAULT 0,
  grand_total numeric DEFAULT 0,
  notes text,
  received_at timestamp with time zone,
  created_by integer,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now());

CREATE TABLE IF NOT EXISTS return_items (
  id integer NOT NULL DEFAULT nextval('return_items_id_seq'::regclass),
  return_id integer NOT NULL,
  product_id integer NOT NULL,
  quantity numeric NOT NULL,
  unit_price numeric NOT NULL,
  total_price numeric NOT NULL,
  reason text);

CREATE TABLE IF NOT EXISTS sale_items (
  id integer NOT NULL DEFAULT nextval('sale_items_id_seq'::regclass),
  sale_id integer NOT NULL,
  product_id integer NOT NULL,
  quantity integer NOT NULL DEFAULT 1,
  unit_price numeric NOT NULL,
  total_price numeric NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  unit character varying DEFAULT 'pcs'::character varying,
  input_unit character varying,
  input_qty numeric);

CREATE TABLE IF NOT EXISTS sales (
  id integer NOT NULL DEFAULT nextval('sales_id_seq'::regclass),
  business_id integer NOT NULL,
  user_id integer NOT NULL,
  subtotal numeric NOT NULL DEFAULT 0,
  discount_amount numeric DEFAULT 0,
  gst_amount numeric DEFAULT 0,
  total numeric NOT NULL DEFAULT 0,
  payment_type character varying NOT NULL DEFAULT 'cash'::character varying,
  created_at timestamp with time zone DEFAULT now(),
  session_id integer,
  customer_id integer,
  status character varying DEFAULT 'PAID'::character varying,
  seq bigint DEFAULT 0);

CREATE TABLE IF NOT EXISTS sales_returns (
  id integer NOT NULL DEFAULT nextval('sales_returns_id_seq'::regclass),
  business_id integer NOT NULL,
  sale_id integer NOT NULL,
  credit_note_number character varying,
  return_date timestamp with time zone DEFAULT now(),
  subtotal numeric DEFAULT 0,
  gst_amount numeric DEFAULT 0,
  total_refund numeric DEFAULT 0,
  refund_method character varying DEFAULT 'cash'::character varying,
  reason text,
  status character varying DEFAULT 'COMPLETED'::character varying,
  created_by integer,
  created_at timestamp with time zone DEFAULT now());

CREATE TABLE IF NOT EXISTS stock_moves (
  id integer NOT NULL DEFAULT nextval('stock_moves_id_seq'::regclass),
  business_id integer NOT NULL,
  product_id integer NOT NULL,
  qty integer NOT NULL,
  source_location_id integer,
  dest_location_id integer,
  reference character varying,
  created_at timestamp with time zone DEFAULT now(),
  user_id integer);

CREATE TABLE IF NOT EXISTS suppliers (
  id integer NOT NULL DEFAULT nextval('suppliers_id_seq'::regclass),
  business_id integer NOT NULL,
  name character varying NOT NULL,
  contact_person character varying,
  phone character varying,
  email character varying,
  gstin character varying,
  address text,
  city character varying,
  state_code character varying,
  payment_terms character varying DEFAULT 'Net 30'::character varying,
  notes text,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now());

CREATE TABLE IF NOT EXISTS users (
  id integer NOT NULL DEFAULT nextval('users_id_seq'::regclass),
  business_id integer NOT NULL,
  name character varying NOT NULL,
  phone character varying NOT NULL,
  password_hash character varying NOT NULL,
  role character varying DEFAULT 'owner'::character varying,
  created_at timestamp with time zone DEFAULT now(),
  is_active boolean DEFAULT true,
  invited_by integer,
  last_login timestamp with time zone
);
