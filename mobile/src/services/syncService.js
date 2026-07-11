import { getDB } from '../db/database';
import * as Network from 'expo-network';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from '../api/client';

export const enqueueAction = async (action, payload) => {
  const db = getDB();
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO sync_queue (action, payload, created_at, status, retry_count)
     VALUES (?, ?, ?, 'pending', 0)`,
    [action, JSON.stringify(payload), now]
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
      queue_id: item.id,
      action: item.action,
      payload: JSON.parse(item.payload)
    }));

    const response = await apiClient.post('/sync/batch', batchData);
    const results = response.data.results || [];

    for (const result of results) {
      if (result.status === 'success') {
        await db.runAsync(`UPDATE sync_queue SET status = 'synced' WHERE id = ?`, [result.queue_id]);
        
        const matchedItem = batchData.find(i => i.queue_id === result.queue_id);
        if (matchedItem && matchedItem.payload) {
          const localId = matchedItem.payload.id;
          if (result.action === 'create_product') {
              await db.runAsync(`UPDATE products SET remote_id = ?, sync_status = 'synced' WHERE id = ?`, [result.remote_id, localId]);
          } else if (result.action === 'create_sale') {
              await db.runAsync(`UPDATE sales SET remote_id = ?, sync_status = 'synced' WHERE id = ?`, [result.remote_id, localId]);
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

const getLastSyncTime = async () => {
  const db = getDB();
  const record = await db.getFirstAsync(`SELECT value FROM sync_meta WHERE key = 'last_sync_at'`);
  return record ? record.value : '1970-01-01T00:00:00.000Z';
};

const updateLastSyncTime = async (timestamp) => {
  const db = getDB();
  await db.runAsync(`INSERT OR REPLACE INTO sync_meta (key, value) VALUES ('last_sync_at', ?)`, [timestamp]);
};

export const pullSync = async () => {
    try {
        if (!authValid || !(await canSync())) return;

        const lastSync = await getLastSyncTime();
        const db = getDB();
        const now = new Date().toISOString();
        let offset = 0;
        const limit = 500;
        let hasMore = true;

        while (hasMore) {
            const response = await apiClient.get(`/sync?since=${lastSync}&limit=${limit}&offset=${offset}`);
            const { products, pagination } = response.data;

            if (products && products.length > 0) {
                for (const p of products) {
                    const localProd = await db.getFirstAsync(`SELECT id, updated_at FROM products WHERE id = ? OR remote_id = ?`, [p.id, p.remote_id || p.id]);
                    
                    if (localProd) {
                        if (new Date(p.updated_at) > new Date(localProd.updated_at)) {
                            await db.runAsync(`
                                UPDATE products 
                                SET name = ?, price = ?, cost_price = ?, gst_percent = ?, stock = ?, barcode = ?, 
                                    category = ?, reference = ?, product_type = ?, low_stock_threshold = ?, track_inventory = ?,
                                    tags = ?, description = ?, weight = ?, volume = ?, internal_notes = ?,
                                    updated_at = ?, is_deleted = ?, sync_status = 'synced', remote_id = ?
                                WHERE id = ?`, 
                                [p.name, p.price, p.cost_price || 0, p.gst_percent || 0, p.stock, p.barcode,
                                 p.category || 'General', p.reference, p.product_type || 'goods', p.low_stock_threshold || 10, p.track_inventory !== false ? 1 : 0,
                                 p.tags, p.description, p.weight || 0, p.volume || 0, p.internal_notes,
                                 p.updated_at, p.is_deleted ? 1 : 0, p.remote_id || p.id, localProd.id]
                            );
                        }
                    } else {
                        await db.runAsync(`
                            INSERT INTO products (id, remote_id, name, price, cost_price, gst_percent, stock, barcode,
                                category, reference, product_type, low_stock_threshold, track_inventory,
                                tags, description, weight, volume, internal_notes,
                                updated_at, is_deleted, sync_status)
                            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'synced')`,
                            [p.id, p.remote_id || p.id, p.name, p.price, p.cost_price || 0, p.gst_percent || 0, p.stock, p.barcode,
                             p.category || 'General', p.reference, p.product_type || 'goods', p.low_stock_threshold || 10, p.track_inventory !== false ? 1 : 0,
                             p.tags, p.description, p.weight || 0, p.volume || 0, p.internal_notes,
                             p.updated_at, p.is_deleted ? 1 : 0]
                        );
                    }
                }
            }

            hasMore = pagination?.hasMore || false;
            offset = pagination?.nextOffset || 0;
        }

        await updateLastSyncTime(now);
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
    // Don't fire sync immediately — wait 3 seconds for auth to hydrate
    setTimeout(async () => {
      // Reset any failed items so they can retry with the corrected backend
      try {
        const db = getDB();
        await db.runAsync(`UPDATE sync_queue SET status = 'pending', retry_count = 0 WHERE status = 'failed'`);
      } catch (e) {}
      await processQueue();
      await pullSync();
    }, 3000);

    // Poll every 15 seconds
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

/** Call after a successful login to immediately sync data. */
export const triggerImmediateSync = async () => {
  try {
    await processQueue();
    await pullSync();
  } catch (e) {
    console.warn('Immediate sync failed:', e.message);
  }
};
