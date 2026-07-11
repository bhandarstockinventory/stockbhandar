import { useState, useEffect, useCallback } from 'react';
import * as Network from 'expo-network';
import { getDB } from '../db/database';

/**
 * Hook to track sync queue status.
 * Returns: { pendingCount, isSyncing, isOnline, refresh }
 */
export const useSyncStatus = () => {
  const [pendingCount, setPendingCount] = useState(0);
  const [isOnline, setIsOnline] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const db = getDB();
      const result = await db.getFirstAsync(
        `SELECT COUNT(*) as count FROM sync_queue WHERE status = 'pending'`
      );
      setPendingCount(result?.count || 0);
    } catch (e) {
      // DB not ready yet
    }

    try {
      const net = await Network.getNetworkStateAsync();
      setIsOnline(net.isConnected && net.isInternetReachable);
    } catch (e) {
      setIsOnline(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 10000); // Check every 10s
    return () => clearInterval(interval);
  }, [refresh]);

  return { pendingCount, isOnline, isSyncing: pendingCount > 0, refresh };
};
