import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';
import { getDB } from '../db/database';
import * as Network from 'expo-network';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from '../api/client';
import { ProductSchema, SaleSchema, CustomerSchema } from '@app/validation';

export const enqueueAction = async (action, payload) => {
  // Validate payloads before queuing to prevent syncing garbage
  try {
    if (action === 'create_product' || action === 'update_product') {
      ProductSchema.parse(payload);
    } else if (action === 'create_sale') {
      SaleSchema.parse(payload);
    } else if (action === 'create_customer') {
      CustomerSchema.parse(payload);
    }
  } catch (error) {
    console.error(`Validation failed for action ${action}:`, error.errors);
    throw new Error('Invalid payload data: ' + error.message);
  }

  const db = getDB();
  const now = new Date().toISOString();
  const idempotencyKey = uuidv4();

  await db.runAsync(
    `INSERT INTO sync_queue (idempotency_key, action, payload, created_at, status, retry_count)
     VALUES (?, ?, ?, ?, 'pending', 0)`,
    [idempotencyKey, action, JSON.stringify(payload), now]
  );
};

/** Return true when we have a stored auth token AND network connectivity. */
const canSync = async () => {
  try {
    const token = await AsyncStorage.getItem('userToken');
    if (!token) return false;
    const net = await Network.getNetworkStateAsync();
    return net.isConnected && net.isInternetReachable;
  } catch { return false; }
};

/** Track whether our token is still valid — prevents retry-flood on 401 */
let authValid = true;

const isAuthError = (error) => error?.response?.status === 401;

/** Reset auth validity — call after login */
export const resetSyncAuth = () => { authValid = true; };

export const processQueue = async () => {
  try {
    if (!authValid || !(await canSync())) return;

    const db = getDB();
    const pendingItems = await db.getAllAsync(`SELECT * FROM sync_queue WHERE status = 'pending' AND retry_count <= 5 ORDER BY created_at ASC LIMIT 50`);
    
    if (pendingItems.length === 0) return;

    const batchData = pendingItems.map(item => ({
      queue_id: item.id, // Legacy compatibility
      idempotency_key: item.idempotency_key, // Sprint 5B feature
      action: item.action,
      payload: JSON.parse(item.payload)
    }));

    const response = await apiClient.post('/sync/batch', batchData);
    const results = response.data.results || [];

    for (const result of results) {
      if (result.status === 'success') {
        // If it was cached, we know the backend already processed this key
        await db.runAsync(`UPDATE sync_queue SET status = 'synced' WHERE id = ?`, [result.queue_id]);
        
        const matchedItem = batchData.find(i => i.queue_id === result.queue_id);
        if (matchedItem && matchedItem.payload) {
          const localId = matchedItem.payload.id;
          if (result.action === 'create_product') {
              await db.runAsync(`UPDATE products SET remote_id = ?, sync_status = 'synced' WHERE id = ?`, [result.remote_id, localId]);
          } else if (result.action === 'create_sale') {
              await db.runAsync(`UPDATE sales SET remote_id = ?, sync_status = 'synced' WHERE id = ?`, [result.remote_id, localId]);
          } else if (result.action === 'create_customer') {
              await db.runAsync(`UPDATE customers SET remote_id = ?, sync_status = 'synced' WHERE id = ?`, [result.remote_id, localId]);
          }
        }
      } else {
        await db.runAsync(`UPDATE sync_queue SET retry_count = retry_count + 1 WHERE id = ?`, [result.queue_id]);
      }
    }
  } catch (error) {
    if (isAuthError(error)) {
      authValid = false;
      console.warn('Sync paused: authentication required');
      return;
    }
    console.warn('Batch sync push failed, will retry later.', error.message);
    try {
      const db = getDB();
      const pendingItems = await db.getAllAsync(`SELECT * FROM sync_queue WHERE status = 'pending'`);
      for (const item of pendingItems) {
        await db.runAsync(`UPDATE sync_queue SET retry_count = retry_count + 1 WHERE id = ?`, [item.id]);
      }
    } catch(e) {}
  }
  
  try {
    const db = getDB();
    await db.runAsync(`UPDATE sync_queue SET status = 'failed' WHERE retry_count > 5`);
  } catch (e) {}
};

const getLastSequence = async () => {
  const db = getDB();
  const record = await db.getFirstAsync(`SELECT value FROM sync_meta WHERE key = 'last_sequence_number'`);
  return record ? parseInt(record.value, 10) : 0;
};

const updateLastSequence = async (sequence) => {
  const db = getDB();
  await db.runAsync(`INSERT OR REPLACE INTO sync_meta (key, value) VALUES ('last_sequence_number', ?)`, [sequence.toString()]);
};

export const pullSync = async () => {
    try {
        if (!authValid || !(await canSync())) return;

        const lastSequence = await getLastSequence();
        const db = getDB();

        // New Sprint 5A endpoint
        const response = await apiClient.get(`/sync/pull?since=${lastSequence}`);
        const { sequence, changes } = response.data;

        if (changes) {
            // Process Products
            if (changes.products && changes.products.length > 0) {
                for (const p of changes.products) {
                    const localProd = await db.getFirstAsync(`SELECT id FROM products WHERE id = ? OR remote_id = ?`, [p.id, p.remote_id || p.id]);
                    if (localProd) {
                        await db.runAsync(`
                            UPDATE products 
                            SET name = ?, price = ?, cost_price = ?, gst_percent = ?, stock = ?, barcode = ?, 
                                category = ?, reference = ?, product_type = ?, low_stock_threshold = ?, track_inventory = ?,
                                tags = ?, description = ?, weight = ?, volume = ?, internal_notes = ?,
                                updated_at = ?, is_deleted = ?, sync_status = 'synced', remote_id = ?, status = ?, hsn_code = ?, unit = ?, allow_fractions = ?, image_uri = ?, sort_order = ?
                            WHERE id = ?`, 
                            [p.name, p.price, p.cost_price || 0, p.gst_percent || 0, p.stock, p.barcode,
                             p.category || 'General', p.reference, p.product_type || 'goods', p.low_stock_threshold || 10, p.track_inventory !== false ? 1 : 0,
                             p.tags, p.description, p.weight || 0, p.volume || 0, p.internal_notes,
                             p.updated_at, p.is_deleted ? 1 : 0, p.remote_id || p.id, p.status || 'active', p.hsn_code, p.unit || 'pcs', p.allow_fractions ? 1 : 0, p.image_url, p.sort_order || 0, localProd.id]
                        );
                    } else {
                        await db.runAsync(`
                            INSERT INTO products (id, remote_id, name, price, cost_price, gst_percent, stock, barcode,
                                category, reference, product_type, low_stock_threshold, track_inventory,
                                tags, description, weight, volume, internal_notes,
                                updated_at, is_deleted, sync_status, status, hsn_code, unit, allow_fractions, image_uri, sort_order)
                            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'synced', ?, ?, ?, ?, ?, ?)`,
                            [p.id, p.remote_id || p.id, p.name, p.price, p.cost_price || 0, p.gst_percent || 0, p.stock, p.barcode,
                             p.category || 'General', p.reference, p.product_type || 'goods', p.low_stock_threshold || 10, p.track_inventory !== false ? 1 : 0,
                             p.tags, p.description, p.weight || 0, p.volume || 0, p.internal_notes,
                             p.updated_at, p.is_deleted ? 1 : 0, p.status || 'active', p.hsn_code, p.unit || 'pcs', p.allow_fractions ? 1 : 0, p.image_url, p.sort_order || 0]
                        );
                    }
                }
            }

            // Process Customers
            if (changes.customers && changes.customers.length > 0) {
                for (const c of changes.customers) {
                    const localCust = await db.getFirstAsync(`SELECT id FROM customers WHERE id = ? OR remote_id = ?`, [c.id, c.remote_id || c.id]);
                    if (localCust) {
                        await db.runAsync(`
                            UPDATE customers
                            SET name = ?, phone = ?, balance = ?, updated_at = ?, sync_status = 'synced', remote_id = ?
                            WHERE id = ?`,
                            [c.name, c.phone, c.total_due || 0, c.updated_at, c.remote_id || c.id, localCust.id]
                        );
                    } else {
                        await db.runAsync(`
                            INSERT INTO customers (id, remote_id, name, phone, balance, updated_at, sync_status)
                            VALUES (?, ?, ?, ?, ?, ?, 'synced')`,
                            [c.id, c.remote_id || c.id, c.name, c.phone, c.total_due || 0, c.updated_at]
                        );
                    }
                }
            }
            
            // Note: processing sales pulling isn't strictly necessary for offline POS unless they edit sales from multiple devices.
            // We focus on products and customers for now.
        }

        if (sequence > lastSequence) {
            await updateLastSequence(sequence);
        }
    } catch (e) {
        if (isAuthError(e)) {
          authValid = false;
          console.warn('Sync paused: authentication required');
          return;
        }
        console.warn('Pull sync failed:', e.message);
    }
};

let syncInterval = null;

export const setupSyncTriggers = () => {
    setTimeout(async () => {
      try {
        const db = getDB();
        await db.runAsync(`UPDATE sync_queue SET status = 'pending', retry_count = 0 WHERE status = 'failed'`);
      } catch (e) {}
      await processQueue();
      await pullSync();
    }, 3000);

    syncInterval = setInterval(async () => {
        await processQueue();
        await pullSync();
    }, 15000); 

    const { AppState } = require('react-native');
    AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'active') {
        processQueue().then(() => pullSync());
      }
    });
};

export const triggerImmediateSync = async () => {
  try {
    await processQueue();
    await pullSync();
  } catch (e) {
    console.warn('Immediate sync failed:', e.message);
  }
};
