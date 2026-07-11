import { getDB } from './database';
import * as Crypto from 'expo-crypto';

// ═══════════════════════════════════════════════════════════════════════
// Core CRUD
// ═══════════════════════════════════════════════════════════════════════

export const getProducts = async (filters = {}) => {
  const db = getDB();
  const { status, category, sortBy = 'name', sortOrder = 'ASC', limit, offset } = filters;

  let query = 'SELECT * FROM products WHERE is_deleted = 0';
  const params = [];

  if (status && status !== 'all') {
    params.push(status);
    query += ` AND status = ?`;
  }

  if (category) {
    params.push(category);
    query += ` AND category = ?`;
  }

  // Validate sort column to prevent SQL injection
  const validSorts = ['name', 'price', 'stock', 'category', 'updated_at', 'sort_order', 'cost_price'];
  const safeSort = validSorts.includes(sortBy) ? sortBy : 'name';
  const safeOrder = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
  query += ` ORDER BY ${safeSort} ${safeOrder}`;

  if (limit) {
    params.push(limit);
    query += ` LIMIT ?`;
    if (offset) {
      params.push(offset);
      query += ` OFFSET ?`;
    }
  }

  return await db.getAllAsync(query, params);
};

export const getProductById = async (id) => {
  const db = getDB();
  return await db.getFirstAsync(`SELECT * FROM products WHERE id = ?`, [id]);
};

export const getProductByBarcode = async (barcode) => {
  const db = getDB();
  return await db.getFirstAsync(`SELECT * FROM products WHERE barcode = ? AND is_deleted = 0`, [barcode]);
};

export const searchProducts = async (searchQuery, filters = {}) => {
  const db = getDB();
  const { status, category, limit = 50, offset = 0 } = filters;
  const q = `%${searchQuery}%`;

  let query = `SELECT * FROM products WHERE is_deleted = 0 AND (
    name LIKE ? OR barcode LIKE ? OR reference LIKE ? OR category LIKE ? OR hsn_code LIKE ?
  )`;
  const params = [q, q, q, q, q];

  if (status && status !== 'all') {
    params.push(status);
    query += ` AND status = ?`;
  }

  if (category) {
    params.push(category);
    query += ` AND category = ?`;
  }

  query += ` ORDER BY name ASC LIMIT ? OFFSET ?`;
  params.push(limit, offset);

  return await db.getAllAsync(query, params);
};

export const createProduct = async (productData) => {
  const db = getDB();
  const id = Crypto.randomUUID();
  const now = new Date().toISOString();

  const {
    name, price, costPrice = 0, gstPercent = 0, stock = 0, barcode = null,
    category = 'General', reference = null, productType = 'goods',
    lowStockThreshold = 10, trackInventory = true,
    tags = null, description = null, weight = 0, volume = 0, internalNotes = null,
    status = 'active', hsnCode = null, unit = 'pcs', allowFractions = false,
    imageUri = null, sortOrder = 0,
  } = productData;

  await db.runAsync(
    `INSERT INTO products (id, name, price, cost_price, gst_percent, stock, barcode, category, reference, product_type, low_stock_threshold, track_inventory, tags, description, weight, volume, internal_notes, status, hsn_code, unit, allow_fractions, image_uri, sort_order, updated_at, sync_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
    [id, name, price, costPrice, gstPercent, stock, barcode, category, reference, productType, lowStockThreshold, trackInventory ? 1 : 0, tags, description, weight, volume, internalNotes, status, hsnCode, unit, allowFractions ? 1 : 0, imageUri, sortOrder, now]
  );

  return {
    id, name, price, cost_price: costPrice, gst_percent: gstPercent, stock, barcode,
    category, reference, product_type: productType, low_stock_threshold: lowStockThreshold,
    track_inventory: trackInventory ? 1 : 0, tags, description, weight, volume,
    internal_notes: internalNotes, status, hsn_code: hsnCode, unit,
    allow_fractions: allowFractions ? 1 : 0, image_uri: imageUri, sort_order: sortOrder,
    updated_at: now, sync_status: 'pending',
  };
};

export const updateProduct = async (id, updates) => {
  const db = getDB();
  const now = new Date().toISOString();

  // Map camelCase keys from the form to snake_case DB columns
  const keyMap = {
    name: 'name',
    price: 'price',
    costPrice: 'cost_price',
    gstPercent: 'gst_percent',
    stock: 'stock',
    barcode: 'barcode',
    category: 'category',
    reference: 'reference',
    productType: 'product_type',
    lowStockThreshold: 'low_stock_threshold',
    trackInventory: 'track_inventory',
    tags: 'tags',
    description: 'description',
    weight: 'weight',
    volume: 'volume',
    internalNotes: 'internal_notes',
    is_deleted: 'is_deleted',
    status: 'status',
    hsnCode: 'hsn_code',
    unit: 'unit',
    allowFractions: 'allow_fractions',
    imageUri: 'image_uri',
    sortOrder: 'sort_order',
  };

  const updateArr = [];
  const params = [];

  for (const [camelKey, snakeKey] of Object.entries(keyMap)) {
    if (updates[camelKey] !== undefined) {
      updateArr.push(`${snakeKey} = ?`);
      let val = updates[camelKey];
      // Convert booleans to integers for SQLite
      if (typeof val === 'boolean') val = val ? 1 : 0;
      params.push(val);
    }
  }

  if (updateArr.length === 0) return null;

  updateArr.push(`updated_at = ?`);
  params.push(now);

  updateArr.push(`sync_status = ?`);
  params.push('pending');

  params.push(id);

  await db.runAsync(
    `UPDATE products SET ${updateArr.join(', ')} WHERE id = ?`,
    params
  );

  return await getProductById(id);
};

export const deleteProducts = async (ids) => {
  const db = getDB();
  const now = new Date().toISOString();
  const placeholders = ids.map(() => '?').join(',');
  await db.runAsync(
    `UPDATE products SET is_deleted = 1, updated_at = ?, sync_status = 'pending' WHERE id IN (${placeholders})`,
    [now, ...ids]
  );
};

export const markProductSynced = async (localId, remoteId) => {
  const db = getDB();
  await db.runAsync(
    `UPDATE products SET remote_id = ?, sync_status = 'synced' WHERE id = ?`,
    [remoteId, localId]
  );
};

// ═══════════════════════════════════════════════════════════════════════
// Product Counts & Stats (for tab badges)
// ═══════════════════════════════════════════════════════════════════════

export const getProductCounts = async () => {
  const db = getDB();
  const result = await db.getFirstAsync(`
    SELECT
      COUNT(*) as total,
      SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active,
      SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) as draft,
      SUM(CASE WHEN status = 'archived' THEN 1 ELSE 0 END) as archived,
      SUM(CASE WHEN stock <= low_stock_threshold AND stock > 0 AND track_inventory = 1 THEN 1 ELSE 0 END) as low_stock,
      SUM(CASE WHEN stock <= 0 AND track_inventory = 1 THEN 1 ELSE 0 END) as out_of_stock
    FROM products WHERE is_deleted = 0
  `);
  return result || { total: 0, active: 0, draft: 0, archived: 0, low_stock: 0, out_of_stock: 0 };
};

// ═══════════════════════════════════════════════════════════════════════
// Bulk Operations
// ═══════════════════════════════════════════════════════════════════════

export const bulkUpdateStatus = async (ids, status) => {
  const db = getDB();
  const now = new Date().toISOString();
  const placeholders = ids.map(() => '?').join(',');
  await db.runAsync(
    `UPDATE products SET status = ?, updated_at = ?, sync_status = 'pending' WHERE id IN (${placeholders})`,
    [status, now, ...ids]
  );
};

export const bulkUpdateCategory = async (ids, category) => {
  const db = getDB();
  const now = new Date().toISOString();
  const placeholders = ids.map(() => '?').join(',');
  await db.runAsync(
    `UPDATE products SET category = ?, updated_at = ?, sync_status = 'pending' WHERE id IN (${placeholders})`,
    [category, now, ...ids]
  );
};

// ═══════════════════════════════════════════════════════════════════════
// Categories
// ═══════════════════════════════════════════════════════════════════════

export const getLocalCategories = async () => {
  const db = getDB();
  const rows = await db.getAllAsync(
    `SELECT DISTINCT category, COUNT(*) as count FROM products WHERE is_deleted = 0 AND category IS NOT NULL GROUP BY category ORDER BY category`
  );
  return rows;
};

// ═══════════════════════════════════════════════════════════════════════
// Custom Units (local storage for offline)
// ═══════════════════════════════════════════════════════════════════════

export const getCustomUnits = async () => {
  const db = getDB();
  return await db.getAllAsync(`SELECT * FROM custom_units ORDER BY group_name, label`);
};

export const saveCustomUnit = async (unitData) => {
  const db = getDB();
  const id = Crypto.randomUUID();
  const now = new Date().toISOString();

  const { groupName, key, label, factor } = unitData;

  await db.runAsync(
    `INSERT OR REPLACE INTO custom_units (id, group_name, key, label, factor, updated_at, sync_status)
     VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
    [id, groupName, key, label, factor, now]
  );

  return { id, group_name: groupName, key, label, factor, updated_at: now };
};

export const deleteCustomUnit = async (id) => {
  const db = getDB();
  await db.runAsync(`DELETE FROM custom_units WHERE id = ?`, [id]);
};

// ═══════════════════════════════════════════════════════════════════════
// Barcode Uniqueness Check
// ═══════════════════════════════════════════════════════════════════════

export const isBarcodeUnique = async (barcode, excludeProductId = null) => {
  if (!barcode) return true;
  const db = getDB();
  let query = `SELECT id FROM products WHERE barcode = ? AND is_deleted = 0`;
  const params = [barcode];

  if (excludeProductId) {
    query += ` AND id != ?`;
    params.push(excludeProductId);
  }

  const result = await db.getFirstAsync(query, params);
  return !result;
};
