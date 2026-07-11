import * as SQLite from 'expo-sqlite';

let db;
export const getDB = () => {
  if (!db) {
    throw new Error('Database not initialized! Call initDB() first.');
  }
  return db;
};

// Initialize the Database Schema
export const initDB = async () => {
  if (!db) {
    db = await SQLite.openDatabaseAsync('pos_offline.db');
  }
  
  try {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      
      CREATE TABLE IF NOT EXISTS sync_meta (
        key TEXT PRIMARY KEY,
        value TEXT
      );

      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        remote_id TEXT UNIQUE,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        cost_price REAL DEFAULT 0,
        gst_percent REAL DEFAULT 0,
        stock INTEGER NOT NULL DEFAULT 0,
        barcode TEXT,
        category TEXT DEFAULT 'General',
        reference TEXT,
        product_type TEXT DEFAULT 'goods',
        low_stock_threshold INTEGER DEFAULT 10,
        track_inventory INTEGER DEFAULT 1,
        tags TEXT,
        description TEXT,
        weight REAL DEFAULT 0,
        volume REAL DEFAULT 0,
        internal_notes TEXT,
        status TEXT DEFAULT 'active',
        hsn_code TEXT,
        unit TEXT DEFAULT 'pcs',
        allow_fractions INTEGER DEFAULT 0,
        image_uri TEXT,
        sort_order INTEGER DEFAULT 0,
        updated_at TEXT NOT NULL,
        is_deleted INTEGER DEFAULT 0,
        sync_status TEXT DEFAULT 'pending'
      );

      CREATE TABLE IF NOT EXISTS custom_units (
        id TEXT PRIMARY KEY,
        group_name TEXT NOT NULL,
        key TEXT NOT NULL UNIQUE,
        label TEXT NOT NULL,
        factor REAL NOT NULL,
        updated_at TEXT NOT NULL,
        sync_status TEXT DEFAULT 'pending'
      );

      CREATE TABLE IF NOT EXISTS sales (
        id TEXT PRIMARY KEY,
        remote_id TEXT UNIQUE,
        session_id TEXT,
        total REAL NOT NULL,
        payment_type TEXT,
        created_at TEXT NOT NULL,
        sync_status TEXT DEFAULT 'pending'
      );

      CREATE TABLE IF NOT EXISTS sale_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sale_id TEXT NOT NULL,
        product_id TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        price REAL NOT NULL,
        FOREIGN KEY(sale_id) REFERENCES sales(id)
      );

      CREATE TABLE IF NOT EXISTS sync_queue (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        idempotency_key TEXT UNIQUE,
        action TEXT NOT NULL,
        payload TEXT NOT NULL,
        retry_count INTEGER DEFAULT 0,
        status TEXT DEFAULT 'pending',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS customers (
        id TEXT PRIMARY KEY,
        remote_id TEXT UNIQUE,
        name TEXT NOT NULL,
        phone TEXT,
        balance REAL DEFAULT 0,
        updated_at TEXT NOT NULL,
        sync_status TEXT DEFAULT 'pending'
      );

      CREATE TABLE IF NOT EXISTS draft_sales (
        id TEXT PRIMARY KEY,
        customer_id TEXT,
        cart_data TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
    \`);

    // Migration: Add columns for existing databases that may lack them
    const migrationCols = [
      { name: 'cost_price', sql: 'ALTER TABLE products ADD COLUMN cost_price REAL DEFAULT 0' },
      { name: 'gst_percent', sql: 'ALTER TABLE products ADD COLUMN gst_percent REAL DEFAULT 0' },
      { name: 'category', sql: "ALTER TABLE products ADD COLUMN category TEXT DEFAULT 'General'" },
      { name: 'reference', sql: 'ALTER TABLE products ADD COLUMN reference TEXT' },
      { name: 'product_type', sql: "ALTER TABLE products ADD COLUMN product_type TEXT DEFAULT 'goods'" },
      { name: 'low_stock_threshold', sql: 'ALTER TABLE products ADD COLUMN low_stock_threshold INTEGER DEFAULT 10' },
      { name: 'track_inventory', sql: 'ALTER TABLE products ADD COLUMN track_inventory INTEGER DEFAULT 1' },
      { name: 'tags', sql: 'ALTER TABLE products ADD COLUMN tags TEXT' },
      { name: 'description', sql: 'ALTER TABLE products ADD COLUMN description TEXT' },
      { name: 'weight', sql: 'ALTER TABLE products ADD COLUMN weight REAL DEFAULT 0' },
      { name: 'volume', sql: 'ALTER TABLE products ADD COLUMN volume REAL DEFAULT 0' },
      { name: 'internal_notes', sql: 'ALTER TABLE products ADD COLUMN internal_notes TEXT' },
      { name: 'customer_id_sales', sql: 'ALTER TABLE sales ADD COLUMN customer_id TEXT' },
      { name: 'session_id_sales', sql: 'ALTER TABLE sales ADD COLUMN session_id TEXT' },
      // Products module v2 — new columns
      { name: 'status', sql: "ALTER TABLE products ADD COLUMN status TEXT DEFAULT 'active'" },
      { name: 'hsn_code', sql: 'ALTER TABLE products ADD COLUMN hsn_code TEXT' },
      { name: 'unit', sql: "ALTER TABLE products ADD COLUMN unit TEXT DEFAULT 'pcs'" },
      { name: 'allow_fractions', sql: 'ALTER TABLE products ADD COLUMN allow_fractions INTEGER DEFAULT 0' },
      { name: 'image_uri', sql: 'ALTER TABLE products ADD COLUMN image_uri TEXT' },
      { name: 'sort_order', sql: 'ALTER TABLE products ADD COLUMN sort_order INTEGER DEFAULT 0' },
      // Sale items — unit tracking for fractional billing receipts
      { name: 'sale_items_unit', sql: "ALTER TABLE sale_items ADD COLUMN unit TEXT DEFAULT 'pcs'" },
      { name: 'sale_items_input_unit', sql: "ALTER TABLE sale_items ADD COLUMN input_unit TEXT" },
      { name: 'sale_items_input_qty', sql: 'ALTER TABLE sale_items ADD COLUMN input_qty REAL' },
      // Sync engine idempotency
      { name: 'sync_queue_idempotency_key', sql: 'ALTER TABLE sync_queue ADD COLUMN idempotency_key TEXT' },
    ];

    for (const col of migrationCols) {
      try {
        await db.runAsync(col.sql);
      } catch (e) {
        // Column already exists — safe to ignore
      }
    }

    console.log('Database initialized successfully.');
  } catch (error) {
    console.error('Error initializing database:', error);
  }
};

export const clearDB = async () => {
    try {
        if (!db) return;
        await db.execAsync(`
            DROP TABLE IF EXISTS sync_queue;
            DROP TABLE IF EXISTS sale_items;
            DROP TABLE IF EXISTS sales;
            DROP TABLE IF EXISTS products;
            DROP TABLE IF EXISTS custom_units;
            DROP TABLE IF EXISTS sync_meta;
        `);
    } catch(e) {
        console.error('Error clearing database', e);
    }
}
