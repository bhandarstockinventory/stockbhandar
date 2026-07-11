import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { StyleSheet, View, Text, TextInput, Pressable, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { purchaseOrderActions, supplierActions } from '../../api/client';
import { getProducts } from '../../db/productQueries';
import * as Haptics from 'expo-haptics';
import LoadingOverlay from '../../shared/ui/LoadingOverlay';
import useDebounce from '../../hooks/useDebounce';

export default function CreatePurchaseOrderScreen({ navigation }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [showSupplierPicker, setShowSupplierPicker] = useState(false);
  const [supplierSearch, setSupplierSearch] = useState('');
  const [items, setItems] = useState([]);
  const [showProductPicker, setShowProductPicker] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    supplierActions.getAll().then(r => setSuppliers(r.data)).catch(() => {});
    getProducts().then(setProducts).catch(() => {});
  }, []);

  const addItem = (product) => {
    const existing = items.find(i => i.product_id === product.id);
    if (existing) {
      setItems(items.map(i => i.product_id === product.id ? { ...i, quantity: i.quantity + 1 } : i));
    } else {
      setItems([...items, {
        product_id: product.id,
        product_name: product.name,
        quantity: 1,
        unit_price: parseFloat(product.cost_price || product.price || 0),
      }]);
    }
    setShowProductPicker(false);
    setProductSearch('');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const updateItemQty = (idx, qty) => {
    const q = parseInt(qty, 10);
    if (isNaN(q) || q < 1) return;
    setItems(items.map((item, i) => i === idx ? { ...item, quantity: q } : item));
  };

  const updateItemPrice = (idx, price) => {
    setItems(items.map((item, i) => i === idx ? { ...item, unit_price: parseFloat(price) || 0 } : item));
  };

  const removeItem = (idx) => {
    setItems(items.filter((_, i) => i !== idx));
  };

  const grandTotal = items.reduce((sum, i) => sum + (i.quantity * i.unit_price), 0);

  const handleSave = async () => {
    if (!selectedSupplier) return Alert.alert('Required', 'Please select a supplier');
    if (items.length === 0) return Alert.alert('Required', 'Please add at least one item');

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsLoading(true);
    try {
      await purchaseOrderActions.create({
        supplierId: selectedSupplier.id,
        notes: notes.trim() || null,
        items: items.map(i => ({
          productId: i.product_id,
          quantity: i.quantity,
          unitCost: i.unit_price,
          gstPercent: 0,
        })),
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.goBack();
    } catch (e) {
      console.error('Create PO error:', e);
      Alert.alert('Error', e.response?.data?.error || 'Failed to create purchase order');
    } finally {
      setIsLoading(false);
    }
  };

  const debouncedSupplierSearch = useDebounce(supplierSearch, 300);
  const debouncedProductSearch = useDebounce(productSearch, 300);

  const filteredSuppliers = suppliers.filter(s =>
    s.name.toLowerCase().includes(debouncedSupplierSearch.toLowerCase())
  );

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(debouncedProductSearch.toLowerCase()) ||
    (p.barcode && p.barcode.includes(debouncedProductSearch))
  );

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <LoadingOverlay visible={isLoading} message="Creating PO..." />
      
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Supplier Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>SUPPLIER</Text>
          <Pressable style={styles.pickerBtn} onPress={() => setShowSupplierPicker(!showSupplierPicker)}>
            {selectedSupplier ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                <Feather name="truck" size={16} color={theme.colors.primary} style={{ marginRight: 10 }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.pickerValue}>{selectedSupplier.name}</Text>
                  {selectedSupplier.phone && <Text style={styles.pickerSub}>{selectedSupplier.phone}</Text>}
                </View>
              </View>
            ) : (
              <Text style={styles.pickerPlaceholder}>Select supplier...</Text>
            )}
            <Feather name="chevron-down" size={18} color={theme.colors.textMuted} />
          </Pressable>

          {showSupplierPicker && (
            <View style={styles.dropdownContainer}>
              <TextInput
                style={styles.dropdownSearch}
                placeholder="Search suppliers..."
                placeholderTextColor={theme.colors.textMuted}
                value={supplierSearch}
                onChangeText={setSupplierSearch}
                autoFocus
              />
              <ScrollView style={{ maxHeight: 200 }} nestedScrollEnabled>
                {filteredSuppliers.map(s => (
                  <Pressable
                    key={s.id}
                    style={styles.dropdownItem}
                    onPress={() => {
                      setSelectedSupplier(s);
                      setShowSupplierPicker(false);
                      setSupplierSearch('');
                    }}
                  >
                    <Text style={styles.dropdownItemText}>{s.name}</Text>
                    {s.phone && <Text style={styles.dropdownItemSub}>{s.phone}</Text>}
                  </Pressable>
                ))}
                {filteredSuppliers.length === 0 && (
                  <Text style={styles.dropdownEmpty}>No suppliers found</Text>
                )}
              </ScrollView>
            </View>
          )}
        </View>

        {/* Items */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>ITEMS ({items.length})</Text>
            <Pressable style={styles.addItemBtn} onPress={() => setShowProductPicker(true)}>
              <Feather name="plus" size={16} color="#fff" />
              <Text style={styles.addItemBtnText}>Add</Text>
            </Pressable>
          </View>

          {items.map((item, idx) => (
            <View key={idx} style={styles.itemRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemName} numberOfLines={1}>{item.product_name}</Text>
                <Text style={styles.itemLineTotal}>₹{(item.quantity * item.unit_price).toFixed(2)}</Text>
              </View>
              <View style={styles.itemControls}>
                <TextInput
                  style={styles.qtyInput}
                  value={item.quantity.toString()}
                  onChangeText={v => updateItemQty(idx, v)}
                  keyboardType="number-pad"
                />
                <Text style={styles.itemX}>×</Text>
                <TextInput
                  style={styles.priceInput}
                  value={item.unit_price.toString()}
                  onChangeText={v => updateItemPrice(idx, v)}
                  keyboardType="decimal-pad"
                />
                <Pressable onPress={() => removeItem(idx)} style={styles.removeBtn}>
                  <Feather name="trash-2" size={14} color={theme.colors.critical} />
                </Pressable>
              </View>
            </View>
          ))}

          {items.length === 0 && (
            <View style={styles.emptyItems}>
              <Feather name="package" size={24} color={theme.colors.textMuted} />
              <Text style={styles.emptyItemsText}>No items added yet</Text>
            </View>
          )}
        </View>

        {/* Product Picker Dropdown */}
        {showProductPicker && (
          <View style={[styles.section, { zIndex: 100 }]}>
            <TextInput
              style={styles.dropdownSearch}
              placeholder="Search products by name or barcode..."
              placeholderTextColor={theme.colors.textMuted}
              value={productSearch}
              onChangeText={setProductSearch}
              autoFocus
            />
            <ScrollView style={{ maxHeight: 250 }} nestedScrollEnabled>
              {filteredProducts.slice(0, 20).map(p => (
                <Pressable key={p.id} style={styles.dropdownItem} onPress={() => addItem(p)}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.dropdownItemText}>{p.name}</Text>
                    <Text style={styles.dropdownItemSub}>Stock: {p.stock} · Cost: ₹{parseFloat(p.cost_price || p.price || 0).toFixed(2)}</Text>
                  </View>
                  <Feather name="plus-circle" size={18} color={theme.colors.primary} />
                </Pressable>
              ))}
            </ScrollView>
            <Pressable style={styles.closePicker} onPress={() => { setShowProductPicker(false); setProductSearch(''); }}>
              <Text style={styles.closePickerText}>Done</Text>
            </Pressable>
          </View>
        )}

        {/* Notes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>NOTES</Text>
          <TextInput
            style={[styles.notesInput]}
            placeholder="Add notes for this order..."
            placeholderTextColor={theme.colors.textMuted}
            value={notes}
            onChangeText={setNotes}
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Summary */}
        {items.length > 0 && (
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Items</Text>
              <Text style={styles.summaryValue}>{items.length}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total Quantity</Text>
              <Text style={styles.summaryValue}>{items.reduce((s, i) => s + i.quantity, 0)}</Text>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Grand Total</Text>
              <Text style={styles.totalValue}>₹{grandTotal.toFixed(2)}</Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <Pressable style={styles.discardBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.discardBtnText}>Discard</Text>
        </Pressable>
        <Pressable style={styles.saveBtn} onPress={handleSave}>
          <Feather name="check" size={18} color="#fff" style={{ marginRight: 8 }} />
          <Text style={styles.saveBtnText}>Create PO</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  scrollContent: { padding: 16, paddingBottom: 100 },
  section: { marginBottom: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 11, fontWeight: '700', color: theme.colors.textMuted, letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 10 },
  pickerBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: theme.colors.surface, padding: 14, borderRadius: theme.borderRadius.md, borderWidth: 1, borderColor: theme.colors.border },
  pickerValue: { fontSize: 14, fontWeight: '600', color: theme.colors.text },
  pickerSub: { fontSize: 12, color: theme.colors.textSecondary, marginTop: 2 },
  pickerPlaceholder: { fontSize: 14, color: theme.colors.textMuted },
  dropdownContainer: { backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.borderRadius.md, marginTop: 8, overflow: 'hidden', ...theme.shadows.card },
  dropdownSearch: { padding: 12, fontSize: 14, color: theme.colors.text, borderBottomWidth: 1, borderColor: theme.colors.border },
  dropdownItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 12, borderBottomWidth: 1, borderColor: theme.colors.borderSubdued },
  dropdownItemText: { fontSize: 14, fontWeight: '500', color: theme.colors.text },
  dropdownItemSub: { fontSize: 12, color: theme.colors.textMuted, marginTop: 2 },
  dropdownEmpty: { padding: 20, textAlign: 'center', color: theme.colors.textMuted, fontSize: 13 },
  addItemBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: theme.colors.primary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: theme.borderRadius.md },
  addItemBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  itemRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.surface, padding: 12, borderRadius: theme.borderRadius.md, marginBottom: 8, borderWidth: 1, borderColor: theme.colors.border },
  itemName: { fontSize: 14, fontWeight: '600', color: theme.colors.text, marginBottom: 2 },
  itemLineTotal: { fontSize: 12, color: theme.colors.primary, fontWeight: '600' },
  itemControls: { flexDirection: 'row', alignItems: 'center', gap: 6, marginLeft: 12 },
  qtyInput: { width: 44, height: 36, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 8, textAlign: 'center', fontSize: 14, fontWeight: '600', color: theme.colors.text, backgroundColor: theme.colors.background },
  itemX: { fontSize: 12, color: theme.colors.textMuted },
  priceInput: { width: 70, height: 36, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 8, textAlign: 'center', fontSize: 13, color: theme.colors.text, backgroundColor: theme.colors.background },
  removeBtn: { padding: 8 },
  emptyItems: { alignItems: 'center', padding: 32, gap: 8 },
  emptyItemsText: { fontSize: 13, color: theme.colors.textMuted },
  closePicker: { padding: 12, alignItems: 'center', borderTopWidth: 1, borderColor: theme.colors.border },
  closePickerText: { fontSize: 14, fontWeight: '600', color: theme.colors.primary },
  notesInput: { backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.borderRadius.md, padding: 12, fontSize: 14, color: theme.colors.text, minHeight: 80 },
  summaryCard: { backgroundColor: theme.colors.surface, borderRadius: theme.borderRadius.lg, padding: 16, borderWidth: 1, borderColor: theme.colors.border, ...theme.shadows.card },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  summaryLabel: { fontSize: 13, color: theme.colors.textSecondary },
  summaryValue: { fontSize: 13, fontWeight: '600', color: theme.colors.text },
  totalRow: { borderTopWidth: 1, borderColor: theme.colors.border, paddingTop: 10, marginTop: 4 },
  totalLabel: { fontSize: 16, fontWeight: '700', color: theme.colors.text },
  totalValue: { fontSize: 18, fontWeight: '800', color: theme.colors.primary },
  footer: { flexDirection: 'row', padding: 16, borderTopWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surface, gap: 12 },
  discardBtn: { flex: 1, height: 48, borderRadius: theme.borderRadius.md, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: theme.colors.border },
  discardBtnText: { fontSize: 14, fontWeight: '600', color: theme.colors.text },
  saveBtn: { flex: 2, height: 48, backgroundColor: theme.colors.primary, borderRadius: theme.borderRadius.md, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  saveBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
