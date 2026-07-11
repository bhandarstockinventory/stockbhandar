import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { StyleSheet, View, Text, Pressable, ScrollView, Alert, RefreshControl } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../context/ThemeContext';
import { productSettingsActions } from '../../api/client';
import { getCustomUnits, saveCustomUnit, deleteCustomUnit } from '../../db/productQueries';
import FormField from '../../shared/ui/FormField';
import LoadingOverlay from '../../shared/ui/LoadingOverlay';
import {
  GST_SLABS, BARCODE_FORMATS, LABEL_SIZES, LIST_VIEWS, PRODUCTS_PER_PAGE_OPTIONS,
} from './productConstants';

/**
 * ProductSettingsScreen — Business-level product defaults and configuration.
 * 
 * Sections:
 * 1. Product Defaults (category, GST, unit, low stock threshold)
 * 2. Display Preferences (list view, show cost/margin, per page)
 * 3. Barcode & Label Config
 * 4. Custom Units Management (CRUD)
 */
export default function ProductSettingsScreen({ navigation }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [customUnits, setCustomUnits] = useState([]);
  const [isDirty, setIsDirty] = useState(false);

  const [settings, setSettings] = useState({
    default_category: 'General',
    default_gst_percent: 0,
    default_unit: 'pcs',
    default_low_stock_threshold: 10,
    track_inventory_default: true,
    auto_enable_fractions: true,
    show_cost_in_list: false,
    show_margin_in_list: false,
    default_list_view: 'list',
    products_per_page: 50,
    auto_generate_barcode: false,
    barcode_format: 'CODE128',
    label_size: 'medium',
    include_mrp_on_label: true,
    include_store_on_label: true,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [settingsRes, unitsData] = await Promise.all([
        productSettingsActions.get().catch(() => null),
        getCustomUnits(),
      ]);

      if (settingsRes?.data) {
        setSettings(prev => ({ ...prev, ...settingsRes.data }));
      }
      setCustomUnits(unitsData || []);
    } catch (e) {
      console.error('Failed to load product settings:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadData();
    setIsRefreshing(false);
  };

  const handleChange = useCallback((field, value) => {
    setSettings(prev => ({ ...prev, [field]: value }));
    setIsDirty(true);
  }, []);

  const handleSave = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsSaving(true);
    try {
      await productSettingsActions.update(settings);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setIsDirty(false);
      Alert.alert('Saved', 'Product settings updated successfully.');
    } catch (e) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Error', 'Failed to save settings. Changes saved locally.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddCustomUnit = async (unitData) => {
    try {
      const result = await saveCustomUnit(unitData);
      setCustomUnits(prev => [...prev, result]);
      // Also save to server
      try {
        await productSettingsActions.createCustomUnit(unitData);
      } catch (e) {
        // Server save failed — will sync later
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e) {
      Alert.alert('Error', 'Failed to add custom unit.');
    }
  };

  const handleDeleteCustomUnit = async (id) => {
    Alert.alert('Delete Unit', 'Are you sure? Products using this unit will default to pcs.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try {
          await deleteCustomUnit(id);
          setCustomUnits(prev => prev.filter(u => u.id !== id));
          try {
            await productSettingsActions.deleteCustomUnit(id);
          } catch (e) {}
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } catch (e) {
          Alert.alert('Error', 'Failed to delete unit.');
        }
      }},
    ]);
  };

  // Group custom units by group_name
  const groupedUnits = useMemo(() => {
    const groups = {};
    for (const u of customUnits) {
      const g = u.group_name || 'count';
      if (!groups[g]) groups[g] = [];
      groups[g].push(u);
    }
    return groups;
  }, [customUnits]);

  const baseUnitLabel = (group) => {
    switch (group) {
      case 'weight': return 'kg';
      case 'volume': return 'L';
      case 'length': return 'm';
      default: return 'pcs';
    }
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <LoadingOverlay visible message="Loading settings..." />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LoadingOverlay visible={isSaving} message="Saving settings..." />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} colors={[theme.colors.primary]} />}
      >
        {/* ═══ Product Defaults ═══ */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Feather name="settings" size={16} color={theme.colors.text} />
            <Text style={styles.sectionTitle}>Product Defaults</Text>
          </View>
          <Text style={styles.sectionDesc}>
            Default values applied when creating new products.
          </Text>

          <FormField
            label="Default Category"
            value={settings.default_category}
            onChange={(v) => handleChange('default_category', v)}
            placeholder="General"
          />
          <FormField
            label="Default GST %"
            type="chips"
            value={String(settings.default_gst_percent)}
            onChange={(v) => handleChange('default_gst_percent', parseFloat(v))}
            options={GST_SLABS}
          />
          <FormField
            label="Default Unit"
            type="chips"
            value={settings.default_unit}
            onChange={(v) => handleChange('default_unit', v)}
            options={[
              { key: 'pcs', label: 'Pieces' },
              { key: 'kg', label: 'Kilogram' },
              { key: 'g', label: 'Gram' },
              { key: 'L', label: 'Litre' },
              { key: 'mL', label: 'Millilitre' },
              { key: 'm', label: 'Metre' },
            ]}
          />
          <FormField
            label="Default Low Stock Threshold"
            type="numeric"
            value={String(settings.default_low_stock_threshold)}
            onChange={(v) => handleChange('default_low_stock_threshold', parseInt(v) || 10)}
            placeholder="10"
          />
          <FormField
            label="Track Inventory by Default"
            type="switch"
            value={settings.track_inventory_default}
            onChange={(v) => handleChange('track_inventory_default', v)}
            hint="New products will have inventory tracking enabled"
          />
          <FormField
            label="Auto-enable Fractions for Measurable Units"
            type="switch"
            value={settings.auto_enable_fractions}
            onChange={(v) => handleChange('auto_enable_fractions', v)}
            hint="When selecting kg/L/m, fractional billing is enabled automatically"
          />
        </View>

        {/* ═══ Display Preferences ═══ */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Feather name="layout" size={16} color={theme.colors.text} />
            <Text style={styles.sectionTitle}>Display Preferences</Text>
          </View>

          <FormField
            label="Default Product List View"
            type="chips"
            value={settings.default_list_view}
            onChange={(v) => handleChange('default_list_view', v)}
            options={LIST_VIEWS}
          />
          <FormField
            label="Products Per Page"
            type="chips"
            value={String(settings.products_per_page)}
            onChange={(v) => handleChange('products_per_page', parseInt(v))}
            options={PRODUCTS_PER_PAGE_OPTIONS}
          />
          <FormField
            label="Show Cost Price in List"
            type="switch"
            value={settings.show_cost_in_list}
            onChange={(v) => handleChange('show_cost_in_list', v)}
            hint="Show cost price column in the products list"
          />
          <FormField
            label="Show Profit Margin in List"
            type="switch"
            value={settings.show_margin_in_list}
            onChange={(v) => handleChange('show_margin_in_list', v)}
            hint="Show margin % column in the products list"
          />
        </View>

        {/* ═══ Barcode & Labels ═══ */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Feather name="maximize" size={16} color={theme.colors.text} />
            <Text style={styles.sectionTitle}>Barcodes & Labels</Text>
          </View>

          <FormField
            label="Auto-generate Barcode"
            type="switch"
            value={settings.auto_generate_barcode}
            onChange={(v) => handleChange('auto_generate_barcode', v)}
            hint="Automatically generate a barcode when creating new products"
          />
          <FormField
            label="Barcode Format"
            type="chips"
            value={settings.barcode_format}
            onChange={(v) => handleChange('barcode_format', v)}
            options={BARCODE_FORMATS}
          />
          <FormField
            label="Label Size"
            type="chips"
            value={settings.label_size}
            onChange={(v) => handleChange('label_size', v)}
            options={LABEL_SIZES}
          />
          <FormField
            label="Include MRP on Label"
            type="switch"
            value={settings.include_mrp_on_label}
            onChange={(v) => handleChange('include_mrp_on_label', v)}
          />
          <FormField
            label="Include Store Name on Label"
            type="switch"
            value={settings.include_store_on_label}
            onChange={(v) => handleChange('include_store_on_label', v)}
          />
        </View>

        {/* ═══ Custom Units ═══ */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Feather name="box" size={16} color={theme.colors.text} />
            <Text style={styles.sectionTitle}>Custom Units</Text>
          </View>
          <Text style={styles.sectionDesc}>
            Create units specific to your business (e.g. "Theli" = 250g, "Crate" = 24 pcs).
          </Text>

          {Object.keys(groupedUnits).length === 0 ? (
            <View style={styles.emptyUnits}>
              <Feather name="package" size={32} color={theme.colors.textMuted} />
              <Text style={styles.emptyUnitsText}>No custom units yet</Text>
            </View>
          ) : (
            Object.entries(groupedUnits).map(([group, units]) => (
              <View key={group} style={styles.unitGroup}>
                <Text style={styles.unitGroupLabel}>{group.toUpperCase()}</Text>
                {units.map(u => (
                  <View key={u.id} style={styles.unitRow}>
                    <View style={styles.unitInfo}>
                      <Text style={styles.unitName}>{u.label}</Text>
                      <Text style={styles.unitFactor}>1 {u.label} = {u.factor} {baseUnitLabel(group)}</Text>
                    </View>
                    <Pressable
                      style={styles.unitDeleteBtn}
                      onPress={() => handleDeleteCustomUnit(u.id)}
                      accessibilityLabel={`Delete ${u.label} unit`}
                    >
                      <Feather name="trash-2" size={14} color={theme.colors.critical} />
                    </Pressable>
                  </View>
                ))}
              </View>
            ))
          )}

          <Pressable
            style={styles.addUnitBtn}
            onPress={() => {
              // Navigate to a flow or open a modal — using the UnitSelector modal
              Alert.prompt?.(
                'Add Custom Unit',
                'Use the unit selector on product forms to add custom units.',
                [{ text: 'OK' }]
              ) || Alert.alert(
                'Add Custom Unit',
                'You can add custom units from the Unit Selector when creating or editing a product.',
                [{ text: 'OK' }]
              );
            }}
            accessibilityLabel="Add custom unit"
            accessibilityRole="button"
          >
            <Feather name="plus-circle" size={16} color={theme.colors.primary} />
            <Text style={styles.addUnitBtnText}>Add Custom Unit</Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* ═══ Save Button ═══ */}
      {isDirty && (
        <View style={styles.footer}>
          <Pressable style={styles.saveBtn} onPress={handleSave} accessibilityLabel="Save settings" accessibilityRole="button">
            <Feather name="check" size={18} color="white" style={{ marginRight: 8 }} />
            <Text style={styles.saveBtnText}>Save Settings</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  scrollContent: { padding: 16, paddingBottom: 100, maxWidth: 700, alignSelf: 'center', width: '100%' },

  sectionCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
  },
  sectionDesc: {
    fontSize: 13,
    color: theme.colors.textMuted,
    marginBottom: 16,
    lineHeight: 18,
  },

  // Custom Units
  emptyUnits: {
    alignItems: 'center',
    paddingVertical: 24,
    gap: 8,
  },
  emptyUnitsText: {
    fontSize: 14,
    color: theme.colors.textMuted,
  },
  unitGroup: {
    marginBottom: 12,
  },
  unitGroupLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: theme.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  unitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: theme.colors.surfaceSubdued,
    borderRadius: theme.borderRadius.md,
    marginBottom: 6,
  },
  unitInfo: { flex: 1 },
  unitName: { fontSize: 14, fontWeight: '600', color: theme.colors.text },
  unitFactor: { fontSize: 12, color: theme.colors.textSecondary, marginTop: 2 },
  unitDeleteBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.criticalLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addUnitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.primary + '40',
    borderRadius: theme.borderRadius.md,
    borderStyle: 'dashed',
    marginTop: 8,
  },
  addUnitBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.primary,
  },

  // Footer
  footer: {
    padding: 16,
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.medium,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.primary,
    ...theme.shadows.card,
  },
  saveBtnText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 16,
  },
});
