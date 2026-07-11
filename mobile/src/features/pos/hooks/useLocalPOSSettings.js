import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LOCAL_CACHE_KEY = '@pos_local_settings';

const DEFAULT_LOCAL_SETTINGS = {
  pos_enable_quick_custom: true,
  pos_enable_split_payment: false,
  pos_enable_order_notes: true,
  pos_enable_fast_cash: false,
  pos_rounding_mode: 'none', // 'none', 'nearest_1', 'nearest_5'
  pos_default_payment: 'Cash',
};

export default function useLocalPOSSettings() {
  const [localSettings, setLocalSettings] = useState(DEFAULT_LOCAL_SETTINGS);
  const [isLocalLoading, setIsLocalLoading] = useState(true);

  const loadLocalSettings = useCallback(async () => {
    try {
      const cached = await AsyncStorage.getItem(LOCAL_CACHE_KEY);
      if (cached) {
        setLocalSettings(prev => ({ ...DEFAULT_LOCAL_SETTINGS, ...JSON.parse(cached) }));
      }
    } catch {}
    setIsLocalLoading(false);
  }, []);

  useEffect(() => {
    loadLocalSettings();
  }, [loadLocalSettings]);

  const updateLocalSetting = useCallback(async (key, value) => {
    setLocalSettings(prev => {
      const updated = { ...prev, [key]: value };
      AsyncStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  return {
    localSettings,
    isLocalLoading,
    updateLocalSetting,
  };
}
