import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { StyleSheet, Text, View, TextInput, Pressable, KeyboardAvoidingView, ScrollView, Platform, Alert, Animated, useWindowDimensions } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Feather } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { productActions } from '../../api/client';
import { createProduct, updateProduct, getProductById, isBarcodeUnique, getCustomUnits } from '../../db/productQueries';
import { enqueueAction } from '../../services/syncService';
import { useTheme } from '../../context/ThemeContext';
import { unitSupportsFractions, formatPricePerUnit } from '../../utils/unitConversions';
import LoadingOverlay from '../../shared/ui/LoadingOverlay';
import AutocompleteInput from '../../shared/ui/AutocompleteInput';
import FormField from '../../shared/ui/FormField';
import UnitSelector from '../../shared/ui/UnitSelector';
import ProductImagePicker from '../../shared/ui/ImagePicker';
import * as Print from 'expo-print';
import {
  PRODUCT_TYPES, STATUS_OPTIONS, GST_SLABS,
  getDefaultFormValues,
} from './productConstants';

const DRAFT_KEY = 'product_form_draft';

export default function AddProductScreen({ navigation, route }) {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;
  const styles = useMemo(() => createStyles(theme, isDesktop), [theme, isDesktop]);
  const editId = route?.params?.productId || null;

  const [isLoading, setIsLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [customUnits, setCustomUnits] = useState([]);
  const [errors, setErrors] = useState({});
  const [isDirty, setIsDirty] = useState(false);
  const [initialForm, setInitialForm] = useState(null);

  const [form, setForm] = useState(getDefaultFormValues());
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [activeTab, setActiveTab] = useState('pricing');

  useEffect(() => {
    loadCategories();
    loadCustomUnits();
    if (editId) {
      loadProduct();
    } else {
      loadDraft();
    }
  }, []);

  // Auto-save draft every 10 seconds
  useEffect(() => {
    if (editId || !isDirty) return;
    const timer = setInterval(() => {
      AsyncStorage.setItem(DRAFT_KEY, JSON.stringify(form)).catch(() => {});
    }, 10000);
    return () => clearInterval(timer);
  }, [form, isDirty, editId]);

  // Unsaved changes guard
  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      if (!isDirty) return;
      e.preventDefault();
      Alert.alert('Discard changes?', 'You have unsaved changes. Are you sure you want to leave?', [
        { text: 'Stay', style: 'cancel' },
        { text: 'Discard', style: 'destructive', onPress: () => {
          AsyncStorage.removeItem(DRAFT_KEY).catch(() => {});
          navigation.dispatch(e.data.action);
        }},
      ]);
    });
    return unsubscribe;
  }, [navigation, isDirty]);

  // Auto-enable fractions when unit supports it
  useEffect(() => {
    if (unitSupportsFractions(form.unit, customUnits) && !editId) {
      setForm(prev => ({ ...prev, allowFractions: true }));
    }
  }, [form.unit, customUnits]);

  const loadCategories = async () => {
    try {
      const { data } = await productActions.getCategories();
      setCategories(data);
    } catch (e) {}
  };

  const loadCustomUnits = async () => {
    try {
      const units = await getCustomUnits();
      setCustomUnits(units);
    } catch (e) {}
  };

  const loadDraft = async () => {
    try {
      const draft = await AsyncStorage.getItem(DRAFT_KEY);
      if (draft) {
        const parsed = JSON.parse(draft);
        if (parsed.name) {
          Alert.alert('Resume Draft', `Continue editing "${parsed.name}"?`, [
            { text: 'Discard', onPress: () => AsyncStorage.removeItem(DRAFT_KEY) },
            { text: 'Continue', onPress: () => {
              setForm(parsed);
              setIsDirty(true);
            }},
          ]);
        }
      }
    } catch (e) {}
  };

  const loadProduct = async () => {
    setIsLoading(true);
    try {
      const p = await getProductById(editId);
      if (!p) throw new Error("Not found");
      const loaded = {
        name: p.name || '',
        productType: p.product_type || 'goods',
        price: p.price?.toString() || '',
        costPrice: p.cost_price?.toString() || '',
        gstPercent: p.gst_percent?.toString() || '',
        category: p.category || '',
        reference: p.reference || '',
        barcode: p.barcode || '',
        stock: p.stock?.toString() || '',
        lowStockThreshold: p.low_stock_threshold?.toString() || '10',
        trackInventory: p.track_inventory !== false && p.track_inventory !== 0,
        tags: p.tags || '',
        description: p.description || '',
        weight: p.weight?.toString() || '',
        volume: p.volume?.toString() || '',
        internalNotes: p.internal_notes || '',
        status: p.status || 'active',
        hsnCode: p.hsn_code || '',
        unit: p.unit || 'pcs',
        allowFractions: p.allow_fractions === 1 || p.allow_fractions === true,
        imageUri: p.image_uri || null,
      };
      setForm(loaded);
      setInitialForm(loaded);
    } catch (e) {
      Alert.alert('Error', 'Could not load product from local database.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = useCallback((field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setIsDirty(true);
    // Clear field error on change
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  }, [errors]);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Product name is required';
    if (!form.price || parseFloat(form.price) <= 0) errs.price = 'Price must be greater than 0';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleBarcodeBlur = async () => {
    if (!form.barcode) return;
    const unique = await isBarcodeUnique(form.barcode, editId);
    if (!unique) {
      setErrors(prev => ({ ...prev, barcode: 'This barcode is already used by another product' }));
    }
  };

  const handleSave = async (saveAndAdd = false) => {
    if (!validate()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsLoading(true);
    try {
      const payload = {
        name: form.name.trim(),
        productType: form.productType,
        price: parseFloat(form.price) || 0,
        costPrice: parseFloat(form.costPrice) || 0,
        gstPercent: parseFloat(form.gstPercent) || 0,
        category: form.category.trim() || 'General',
        reference: form.reference || null,
        barcode: form.barcode || null,
        stock: parseInt(form.stock, 10) || 0,
        lowStockThreshold: parseInt(form.lowStockThreshold, 10) || 10,
        trackInventory: form.trackInventory,
        tags: form.tags || null,
        description: form.description || null,
        weight: parseFloat(form.weight) || 0,
        volume: parseFloat(form.volume) || 0,
        internalNotes: form.internalNotes || null,
        status: form.status || 'active',
        hsnCode: form.hsnCode || null,
        unit: form.unit || 'pcs',
        allowFractions: form.allowFractions,
        imageUri: form.imageUri || null,
      };

      if (editId) {
        await updateProduct(editId, payload);
        await enqueueAction('update_product', { id: editId, ...payload });
      } else {
        const result = await createProduct(payload);
        await enqueueAction('create_product', result);
      }

      // Upload image to server if present
      if (form.imageUri && form.imageUri.startsWith('data:')) {
        try {
          const productId = editId || 'pending';
          await productActions.uploadImage(productId, form.imageUri);
        } catch (e) {
          // Image upload is non-blocking — syncs later
        }
      }

      // Clear draft
      AsyncStorage.removeItem(DRAFT_KEY).catch(() => {});
      setIsDirty(false);

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      if (saveAndAdd) {
        setForm(getDefaultFormValues());
        Alert.alert('Success', 'Product created! Add another.');
      } else {
        Alert.alert('Success', editId ? 'Product updated!' : 'Product created!', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (e) {
      console.error(e);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Error', 'Failed to save product locally.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrintLabel = async () => {
    if (!form.name) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const unitLabel = form.unit && form.unit !== 'pcs' ? `/${form.unit}` : '';
      const html = `
        <!DOCTYPE html><html><head><meta charset="utf-8">
        <style>
          body { margin: 0; padding: 8px; font-family: sans-serif; }
          .label { border: 1px dashed #999; padding: 8px 12px; width: 200px; text-align: center; }
          .name { font-size: 11px; font-weight: 700; margin-bottom: 4px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
          .price { font-size: 14px; font-weight: 800; margin-bottom: 4px; }
          .barcode { font-size: 10px; color: #666; font-family: monospace; letter-spacing: 2px; }
        </style></head><body>
          <div class="label">
            <div class="name">${form.name}</div>
            <div class="price">₹${parseFloat(form.price || 0).toFixed(2)}${unitLabel}</div>
            ${form.barcode ? `<div class="barcode">${form.barcode}</div>` : ''}
          </div>
        </body></html>
      `;
      await Print.printAsync({ html });
    } catch (e) {
      Alert.alert('Error', 'Label printing failed');
    }
  };

  // ─── Price per unit preview ───
  const pricePreview = useMemo(() => {
    if (!form.price || form.unit === 'pcs') return null;
    return formatPricePerUnit(parseFloat(form.price), form.unit, customUnits);
  }, [form.price, form.unit, customUnits]);

  // ─── UI Sections ───
  const renderCoreCard = () => (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>Basic Details</Text>
      
      {/* Product Title / Name Input */}
      <View style={{ marginBottom: 14 }}>
        <Text style={styles.coreInputLabel}>Product Name <Text style={{ color: theme.colors.critical }}>*</Text></Text>
        <TextInput
          style={[styles.nameInput, errors.name && styles.nameInputError]}
          placeholder="Product Title, e.g. Amul Butter 500g"
          placeholderTextColor={theme.colors.textMuted}
          value={form.name}
          onChangeText={(v) => handleChange('name', v)}
          autoFocus={!editId}
          accessibilityLabel="Product name"
        />
        {errors.name && (
          <View style={styles.nameErrorRow}>
            <Feather name="alert-circle" size={12} color={theme.colors.critical} />
            <Text style={styles.nameErrorText}>{errors.name}</Text>
          </View>
        )}
      </View>

      {/* Grid containing Category, Price, Stock, Barcode */}
      <View style={styles.coreGrid}>
        <View style={styles.coreGridCol}>
          <AutocompleteInput
            label="Category"
            placeholder="e.g. Food, Grocery"
            value={form.category}
            onChangeText={(v) => handleChange('category', v)}
            onSelect={(v) => handleChange('category', v)}
            suggestions={categories}
            containerStyle={styles.coreFormField}
          />
        </View>

        <View style={styles.coreGridCol}>
          <FormField
            label="Sales Price"
            type="numeric"
            value={form.price}
            onChange={(v) => handleChange('price', v)}
            placeholder="₹ 0.00"
            required
            error={errors.price}
            containerStyle={styles.coreFormField}
            rightElement={pricePreview ? (
              <View style={styles.pricePreview}>
                <Text style={styles.pricePreviewText}>{pricePreview}</Text>
              </View>
            ) : null}
          />
        </View>

        <View style={styles.coreGridCol}>
          <FormField
            label="Stock on Hand"
            type="numeric"
            value={form.stock}
            onChange={(v) => handleChange('stock', v)}
            placeholder="0"
            containerStyle={styles.coreFormField}
          />
        </View>

        <View style={styles.coreGridCol}>
          <FormField
            label="Barcode (Optional)"
            value={form.barcode}
            onChange={(v) => handleChange('barcode', v)}
            placeholder="Scan/Type Barcode"
            error={errors.barcode}
            containerStyle={styles.coreFormField}
            inputProps={{ onBlur: handleBarcodeBlur }}
            rightElement={
              <Pressable style={styles.scanBtn} accessibilityLabel="Scan barcode" accessibilityRole="button">
                <Feather name="maximize" size={18} color={theme.colors.primary} />
              </Pressable>
            }
          />
        </View>
      </View>
    </View>
  );

  const renderGeneral = () => (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>Description & Notes</Text>
      <FormField
        label="Description"
        type="textarea"
        value={form.description}
        onChange={(v) => handleChange('description', v)}
        placeholder="This note is added to sales orders and invoices."
      />
      <View style={{ marginTop: 12 }}>
        <FormField
          label="Internal Notes"
          type="textarea"
          value={form.internalNotes}
          onChange={(v) => handleChange('internalNotes', v)}
          placeholder="Only visible to staff."
        />
      </View>
    </View>
  );

  const renderInventory = () => (
    <View style={[styles.sectionCard, styles.highlightCard, { paddingVertical: 12 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Feather name="package" size={16} color={theme.colors.primary} />
          <Text style={{ fontSize: 14, fontWeight: '600', color: theme.colors.text }}>Inventory Alert</Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ fontSize: 13, fontWeight: '500', color: theme.colors.textSecondary }}>Track Inventory</Text>
            <FormField
              type="switch"
              value={form.trackInventory}
              onChange={(v) => handleChange('trackInventory', v)}
              containerStyle={{ marginBottom: 0 }}
            />
          </View>

          {form.trackInventory && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={{ fontSize: 13, fontWeight: '500', color: theme.colors.textSecondary }}>Low Alert Threshold</Text>
              <TextInput
                style={{
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                  borderRadius: theme.borderRadius.md,
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  fontSize: 13,
                  color: theme.colors.text,
                  backgroundColor: theme.colors.background,
                  width: 60,
                  textAlign: 'center',
                }}
                keyboardType="numeric"
                value={form.lowStockThreshold}
                onChangeText={(v) => handleChange('lowStockThreshold', v)}
                placeholder="10"
              />
            </View>
          )}
        </View>
      </View>
    </View>
  );

  const renderPricing = () => (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>Taxation & Costs</Text>
      <View style={styles.fieldsGrid}>
        <View style={[styles.fieldGroup, styles.fieldHalf]}>
          <FormField
            label="Cost Price"
            type="numeric"
            value={form.costPrice}
            onChange={(v) => handleChange('costPrice', v)}
            placeholder="₹ 0.00"
          />
        </View>
        <View style={[styles.fieldGroup, styles.fieldHalf]}>
          <FormField
            label="HSN/SAC Code"
            value={form.hsnCode}
            onChange={(v) => handleChange('hsnCode', v)}
            placeholder="e.g. 0701"
            hint="Used for GST compliance"
          />
        </View>
        <View style={styles.fieldGroup}>
          <FormField
            label="GST Slab %"
            type="chips"
            value={form.gstPercent || '0'}
            onChange={(v) => handleChange('gstPercent', v)}
            options={GST_SLABS}
          />
        </View>
      </View>
    </View>
  );

  const renderLogistics = () => (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>Logistics & Units</Text>
      <UnitSelector
        value={form.unit}
        onChange={(v) => handleChange('unit', v)}
        customUnits={customUnits}
      />
      {unitSupportsFractions(form.unit, customUnits) && (
        <View style={{ marginTop: 16, marginBottom: 16 }}>
          <FormField
            label="Allow Fractional Quantities"
            type="switch"
            value={form.allowFractions}
            onChange={(v) => handleChange('allowFractions', v)}
            hint="Let customers buy 250g of a 1kg product"
          />
        </View>
      )}
      <View style={styles.fieldsGrid}>
        <View style={[styles.fieldGroup, styles.fieldHalf]}>
          <FormField
            label="Weight (kg)"
            type="numeric"
            value={form.weight}
            onChange={(v) => handleChange('weight', v)}
            placeholder="0.00"
          />
        </View>
        <View style={[styles.fieldGroup, styles.fieldHalf]}>
          <FormField
            label="Volume (m³)"
            type="numeric"
            value={form.volume}
            onChange={(v) => handleChange('volume', v)}
            placeholder="0.00"
          />
        </View>
      </View>
    </View>
  );

  const renderMedia = () => (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>Media</Text>
      <ProductImagePicker
        value={form.imageUri}
        onChange={(v) => handleChange('imageUri', v)}
        label=""
      />
    </View>
  );

  const renderStatusAndOrg = () => (
    <View style={[styles.sectionCard, { zIndex: 20 }]}>
      <Text style={styles.sectionTitle}>Status & Details</Text>
      <FormField
        type="chips"
        value={form.status}
        onChange={(v) => handleChange('status', v)}
        options={STATUS_OPTIONS.map(s => ({ key: s.key, label: s.label }))}
      />

      <Text style={[styles.sectionTitle, { marginTop: 16 }]}>Product Type</Text>
      <View style={styles.typeRow}>
        {PRODUCT_TYPES.map(pt => (
          <Pressable
            key={pt.key}
            style={[styles.typeChip, form.productType === pt.key && styles.typeChipActive]}
            onPress={() => handleChange('productType', pt.key)}
            accessibilityRole="radio"
            accessibilityState={{ selected: form.productType === pt.key }}
          >
            <Feather name={pt.icon} size={14} color={form.productType === pt.key ? theme.colors.primary : theme.colors.textMuted} style={{ marginRight: 6 }} />
            <Text style={[styles.typeChipText, form.productType === pt.key && styles.typeChipTextActive]}>{pt.label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={{ marginTop: 16 }}>
        <FormField
          label="Reference / SKU"
          value={form.reference}
          onChange={(v) => handleChange('reference', v)}
          placeholder="e.g. PROD-001"
        />
      </View>
      <View style={{ marginTop: 12 }}>
        <FormField
          label="Tags"
          value={form.tags}
          onChange={(v) => handleChange('tags', v)}
          placeholder="e.g. bestseller, new-arrival"
          hint="Comma separated"
        />
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
      <LoadingOverlay visible={isLoading} message={editId ? 'Loading product...' : 'Saving product...'} />

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.pageHeader}>
          <Pressable style={styles.backBtn} onPress={() => navigation.goBack()} accessibilityRole="button">
            <Feather name="arrow-left" size={24} color={theme.colors.text} />
          </Pressable>
          <Text style={styles.pageTitleText}>{editId ? 'Edit Product' : 'Add Product'}</Text>
        </View>

        <View style={isDesktop ? styles.desktopGrid : styles.mobileGrid}>
          {isDesktop ? (
            <View style={{ flex: 1, gap: 20 }}>
              {renderCoreCard()}
              
              <Pressable
                style={styles.advancedToggleBtn}
                onPress={() => setShowAdvanced(!showAdvanced)}
              >
                <Text style={styles.advancedToggleText}>
                  {showAdvanced ? 'Hide Advanced Options' : 'Show Advanced Options (GST, Units, Media...)'}
                </Text>
                <Feather
                  name={showAdvanced ? 'chevron-up' : 'chevron-down'}
                  size={16}
                  color={theme.colors.primary}
                />
              </Pressable>

              {showAdvanced && (
                <View style={styles.desktopColumns}>
                  <View style={styles.leftWrapper}>
                    {renderPricing()}
                    {renderInventory()}
                    {renderLogistics()}
                    {renderGeneral()}
                  </View>
                  <View style={styles.rightWrapper}>
                    {renderMedia()}
                    {renderStatusAndOrg()}
                  </View>
                </View>
              )}
            </View>
          ) : (
            <View style={{ flex: 1, gap: 16 }}>
              {renderCoreCard()}
              
              <Pressable
                style={styles.advancedToggleBtn}
                onPress={() => setShowAdvanced(!showAdvanced)}
              >
                <Text style={styles.advancedToggleText}>
                  {showAdvanced ? 'Hide Advanced Settings' : 'Show Advanced Settings (GST, Units, Media...)'}
                </Text>
                <Feather
                  name={showAdvanced ? 'chevron-up' : 'chevron-down'}
                  size={16}
                  color={theme.colors.primary}
                />
              </Pressable>

              {showAdvanced && (
                <View style={{ gap: 16 }}>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.mobileTabBar}>
                    {[
                      { id: 'pricing', label: 'Pricing & Tax' },
                      { id: 'inventory', label: 'Inventory' },
                      { id: 'status', label: 'Status' },
                      { id: 'logistics', label: 'Units' },
                      { id: 'media', label: 'Media' },
                      { id: 'general', label: 'Notes' },
                    ].map(tab => (
                      <Pressable 
                        key={tab.id} 
                        style={[styles.mobileTab, activeTab === tab.id && styles.mobileTabActive]}
                        onPress={() => setActiveTab(tab.id)}
                      >
                        <Text style={[styles.mobileTabText, activeTab === tab.id && styles.mobileTabTextActive]}>
                          {tab.label}
                        </Text>
                      </Pressable>
                    ))}
                  </ScrollView>

                  {activeTab === 'pricing' && renderPricing()}
                  {activeTab === 'inventory' && renderInventory()}
                  {activeTab === 'status' && renderStatusAndOrg()}
                  {activeTab === 'logistics' && renderLogistics()}
                  {activeTab === 'media' && renderMedia()}
                  {activeTab === 'general' && renderGeneral()}
                </View>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      {/* ─── Sticky Footer ─── */}
      <View style={styles.footer}>
        <Pressable style={styles.discardBtn} onPress={() => navigation.goBack()} accessibilityLabel="Discard changes" accessibilityRole="button">
          <Text style={styles.discardBtnText}>Discard</Text>
        </Pressable>
        {editId && (
          <Pressable style={[styles.discardBtn, { flexDirection: 'row', alignItems: 'center', gap: 6, marginLeft: 8 }]} onPress={handlePrintLabel} accessibilityLabel="Print product label" accessibilityRole="button">
            <Feather name="printer" size={14} color={theme.colors.text} />
            <Text style={styles.discardBtnText}>Print Label</Text>
          </Pressable>
        )}
        <View style={{ flex: 1 }} />
        {!editId && (
          <Pressable
            style={styles.saveAndAddBtn}
            onPress={() => handleSave(true)}
            accessibilityLabel="Save and add another product"
            accessibilityRole="button"
          >
            <Feather name="plus" size={16} color={theme.colors.primary} />
            <Text style={styles.saveAndAddText}>Save & Add</Text>
          </Pressable>
        )}
        <Pressable style={styles.saveBtn} onPress={() => handleSave(false)} accessibilityLabel={editId ? 'Update product' : 'Save product'} accessibilityRole="button">
          <Feather name="check" size={18} color="white" style={{ marginRight: 8 }} />
          <Text style={styles.saveBtnText}>{editId ? 'Update' : 'Save'}</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const createStyles = (theme, isDesktop) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  scrollContent: { padding: isDesktop ? 24 : 12, paddingBottom: 60, maxWidth: 1000, alignSelf: 'center', width: '100%' },

  // Page Header
  pageHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: isDesktop ? 20 : 12, gap: 12 },
  backBtn: { padding: 4 },
  pageTitleText: { ...theme.typography.h2, fontWeight: '700', color: theme.colors.text, fontSize: isDesktop ? 26 : 20 },

  // Grid Layout
  desktopGrid: { flexDirection: 'column', gap: 20 },
  mobileGrid: { flexDirection: 'column', gap: 16 },
  desktopColumns: { flexDirection: 'row', gap: 24, width: '100%' },
  leftWrapper: { flex: 2, zIndex: 10, gap: 20 },
  rightWrapper: { flex: 1, zIndex: 20, gap: 20 },

  // Core dense card grid
  coreInputLabel: { fontSize: 12, fontWeight: '600', color: theme.colors.textSecondary, marginBottom: 4 },
  nameInput: {
    fontSize: isDesktop ? 18 : 15,
    fontWeight: '600',
    color: theme.colors.text,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: theme.colors.background,
  },
  nameInputError: {
    borderColor: theme.colors.critical,
    backgroundColor: theme.colors.criticalLight,
  },
  nameErrorRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  nameErrorText: { fontSize: 12, fontWeight: '500', color: theme.colors.critical },
  coreGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 },
  coreGridCol: { paddingHorizontal: 6, width: isDesktop ? '25%' : '50%', marginBottom: 12 },
  coreFormField: { marginBottom: 0 },

  typeRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  typeChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: theme.borderRadius.md, backgroundColor: theme.colors.surfaceSubdued, borderWidth: 1, borderColor: theme.colors.border },
  typeChipActive: { backgroundColor: theme.colors.primaryLight, borderColor: theme.colors.primary },
  typeChipText: { fontSize: 12, fontWeight: '600', color: theme.colors.textMuted },
  typeChipTextActive: { color: theme.colors.primary },

  // Section Cards
  sectionCard: { backgroundColor: theme.colors.surface, borderRadius: theme.borderRadius.lg, padding: isDesktop ? 20 : 14, borderWidth: 1, borderColor: theme.colors.border, ...theme.shadows.soft },
  sectionHeaderRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { ...theme.typography.h4, fontWeight: '600', color: theme.colors.text, marginBottom: 12 },
  highlightCard: { borderColor: theme.colors.primary + '30', backgroundColor: theme.colors.primaryLight + '05' },

  // Mobile Tabs
  mobileTabBar: { flexDirection: 'row', gap: 8, paddingBottom: 4, paddingHorizontal: 2 },
  mobileTab: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: theme.borderRadius.pill, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border },
  mobileTabActive: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  mobileTabText: { fontSize: 13, fontWeight: '600', color: theme.colors.textSecondary },
  mobileTabTextActive: { color: '#fff' },

  // Advanced toggle button
  advancedToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.primary + '20',
    backgroundColor: theme.colors.primaryLight + '10',
    gap: 8,
    alignSelf: 'stretch',
  },
  advancedToggleText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.primary,
  },

  // Fields
  fieldsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  fieldGroup: { width: '100%' },
  fieldHalf: { width: isDesktop ? '47%' : '100%', flexGrow: 1, minWidth: isDesktop ? 180 : undefined },

  // Price preview
  pricePreview: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: theme.borderRadius.md, backgroundColor: theme.colors.successLight },
  pricePreviewText: { fontSize: 11, fontWeight: '700', color: theme.colors.success },

  // Scan button
  scanBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center', borderRadius: theme.borderRadius.md, borderWidth: 1, borderColor: theme.colors.primary + '30', backgroundColor: theme.colors.primaryLight },

  // Footer
  footer: { flexDirection: 'row', padding: isDesktop ? 14 : 10, gap: 8, backgroundColor: theme.colors.surface, borderTopWidth: 1, borderColor: theme.colors.border, ...theme.shadows.medium, alignItems: 'center' },
  discardBtn: { paddingHorizontal: isDesktop ? 14 : 10, paddingVertical: 10, borderRadius: theme.borderRadius.md, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.background, justifyContent: 'center' },
  discardBtnText: { fontWeight: '600', color: theme.colors.text, fontSize: 13 },
  saveAndAddBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: isDesktop ? 12 : 8, paddingVertical: 10, borderRadius: theme.borderRadius.md, borderWidth: 1, borderColor: theme.colors.primary, gap: 4, marginRight: 4 },
  saveAndAddText: { fontWeight: '600', color: theme.colors.primary, fontSize: 13 },
  saveBtn: { flexDirection: 'row', paddingHorizontal: isDesktop ? 20 : 14, paddingVertical: 10, borderRadius: theme.borderRadius.md, backgroundColor: theme.colors.primary, justifyContent: 'center', alignItems: 'center', ...theme.shadows.card },
  saveBtnText: { color: 'white', fontWeight: '700', fontSize: 14 },
});

