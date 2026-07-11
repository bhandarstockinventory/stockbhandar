import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { posSettingsActions } from '../../../api/client';

const CACHE_KEY = 'pos_settings_cache';

/**
 * Default POS settings — used when offline and no cache exists.
 * Mirrors the database defaults from the pos_settings table.
 */
const DEFAULT_SETTINGS = {
  // Receipt & Billing
  receipt_language: 'en',
  receipt_second_language: null,
  show_gst_on_receipt: true,
  show_hsn_on_receipt: false,
  show_mrp_on_receipt: false,
  show_savings_on_receipt: true,
  receipt_footer_text: 'Thank you for your visit!',
  receipt_header_text: null,

  // Tax Behavior
  gst_inclusive_pricing: true,
  auto_detect_supply_type: true,
  default_gst_slab: 0,

  // Pricing
  enable_mrp_mode: false,
  show_discount_on_receipt: true,
  allow_below_cost_sale: false,

  // Quantity & Units
  enable_loose_billing: false,
  default_unit: 'pcs',
  enable_tare_weight: false,

  // Payment Methods
  enable_upi_payment: true,
  enable_credit_payment: true,
  enable_cheque_payment: false,
  track_cash_denominations: false,

  // Indian Compliance
  fssai_license: null,
  drug_license: null,
  show_fssai_on_receipt: false,
  show_drug_license_on_receipt: false,

  // Behavior
  auto_print_receipt: false,
  sound_on_scan: true,
  require_customer_for_credit: true,
  enable_hold_sale: true,
  max_discount_percent: 100,

  // WhatsApp
  whatsapp_receipt_auto: false,
  whatsapp_daily_summary: false,
  owner_whatsapp_number: null,
};

/**
 * usePOSSettings — Fetches POS settings from API with offline AsyncStorage cache.
 *
 * Returns:
 *  - settings: Current settings object
 *  - isLoading: Whether initial fetch is in progress
 *  - updateSetting(key, value): Update a single setting
 *  - updateSettings(partialObj): Update multiple settings at once
 *  - refreshSettings(): Force re-fetch from API
 */
export default function usePOSSettings() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  // Load settings: cache first, then API
  const loadSettings = useCallback(async () => {
    // 1. Read cache first for instant UI
    try {
      const cached = await AsyncStorage.getItem(CACHE_KEY);
      if (cached) {
        setSettings(prev => ({ ...DEFAULT_SETTINGS, ...JSON.parse(cached) }));
      }
    } catch {}

    // 2. Fetch from API and update cache
    try {
      const { data } = await posSettingsActions.get();
      const merged = { ...DEFAULT_SETTINGS, ...data };
      setSettings(merged);
      AsyncStorage.setItem(CACHE_KEY, JSON.stringify(merged)).catch(() => {});
    } catch (e) {
      console.warn('Failed to fetch POS settings from API, using cache/defaults:', e.message);
    }
  }, []);

  useEffect(() => {
    loadSettings().finally(() => setIsLoading(false));
  }, [loadSettings]);

  // Update a single setting
  const updateSetting = useCallback(async (key, value) => {
    // Optimistic update
    setSettings(prev => {
      const updated = { ...prev, [key]: value };
      AsyncStorage.setItem(CACHE_KEY, JSON.stringify(updated)).catch(() => {});
      return updated;
    });

    // Persist to API
    try {
      await posSettingsActions.update({ [key]: value });
    } catch (e) {
      console.warn('Failed to save POS setting to API:', e.message);
      // Setting is still saved in cache, will be correct on next API fetch
    }
  }, []);

  // Update multiple settings at once
  const updateSettings = useCallback(async (partialObj) => {
    setSettings(prev => {
      const updated = { ...prev, ...partialObj };
      AsyncStorage.setItem(CACHE_KEY, JSON.stringify(updated)).catch(() => {});
      return updated;
    });

    try {
      await posSettingsActions.update(partialObj);
    } catch (e) {
      console.warn('Failed to save POS settings to API:', e.message);
    }
  }, []);

  // Force refresh from API
  const refreshSettings = useCallback(async () => {
    setIsLoading(true);
    await loadSettings();
    setIsLoading(false);
  }, [loadSettings]);

  return {
    settings,
    isLoading,
    updateSetting,
    updateSettings,
    refreshSettings,
  };
}
