import React, { useState, useMemo } from 'react';
import { StyleSheet, View, Text, TextInput, Pressable, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { returnActions, saleActions } from '../../api/client';
import * as Haptics from 'expo-haptics';
import LoadingOverlay from '../../shared/ui/LoadingOverlay';
import EmptyState from '../../shared/ui/EmptyState';

const REFUND_METHODS = [
  { key: 'cash', label: 'Cash', icon: 'dollar-sign' },
  { key: 'store_credit', label: 'Store Credit', icon: 'credit-card' },
  { key: 'upi', label: 'UPI Refund', icon: 'smartphone' },
];

export default function CreateReturnScreen({ navigation }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [saleId, setSaleId] = useState('');
  const [sale, setSale] = useState(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [selectedItems, setSelectedItems] = useState({}); // { itemId: returnQty }
  const [reason, setReason] = useState('');
  const [refundMethod, setRefundMethod] = useState('cash');
  const [isLoading, setIsLoading] = useState(false);

  const lookupSale = async () => {
    if (!saleId.trim()) return Alert.alert('Required', 'Enter a sale ID to look up');
    setLookupLoading(true);
    try {
      const res = await saleActions.getById(saleId.trim());
      setSale(res.data);
      // Pre-select all items with qty 0
      const items = {};
      (res.data.items || []).forEach(i => { items[i.id] = 0; });
      setSelectedItems(items);
    } catch (e) {
      Alert.alert('Not Found', 'Could not find sale with that ID');
      setSale(null);
    } finally {
      setLookupLoading(false);
    }
  };

  const toggleItem = (itemId, maxQty) => {
    setSelectedItems(prev => ({
      ...prev,
      [itemId]: prev[itemId] > 0 ? 0 : maxQty,
    }));
  };

  const setItemQty = (itemId, qty) => {
    const q = parseInt(qty, 10);
    if (isNaN(q) || q < 0) return;
    setSelectedItems(prev => ({ ...prev, [itemId]: q }));
  };

  const selectedCount = Object.values(selectedItems).filter(q => q > 0).length;
  const totalRefund = sale?.items?.reduce((sum, item) => {
    const qty = selectedItems[item.id] || 0;
    return sum + (qty * parseFloat(item.price));
  }, 0) || 0;

  const handleSubmit = async () => {
    if (selectedCount === 0) return Alert.alert('Required', 'Select at least one item to return');

    const items = sale.items
      .filter(i => (selectedItems[i.id] || 0) > 0)
      .map(i => ({
        productId: i.product_id,
        quantity: selectedItems[i.id],
        unitPrice: parseFloat(i.price),
        reason: reason.trim() || 'Customer return',
      }));

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsLoading(true);
    try {
      await returnActions.create({
        saleId: sale.id,
        reason: reason.trim() || 'Customer return',
        refundMethod: refundMethod === 'store_credit' ? 'credit' : refundMethod,
        items,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.goBack();
    } catch (e) {
      console.error('Create return error:', e);
      Alert.alert('Error', e.response?.data?.error || 'Failed to create return');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <LoadingOverlay visible={isLoading} message="Processing return..." />

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Sale Lookup */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>FIND ORIGINAL SALE</Text>
          <View style={styles.lookupRow}>
            <TextInput
              style={styles.lookupInput}
              placeholder="Enter Sale ID..."
              placeholderTextColor={theme.colors.textMuted}
              value={saleId}
              onChangeText={setSaleId}
              keyboardType="number-pad"
            />
            <Pressable style={styles.lookupBtn} onPress={lookupSale} disabled={lookupLoading}>
              <Feather name={lookupLoading ? 'loader' : 'search'} size={18} color="#fff" />
              <Text style={styles.lookupBtnText}>Find</Text>
            </Pressable>
          </View>
        </View>

        {/* Sale Items */}
        {sale ? (
          <>
            <View style={styles.saleInfoCard}>
              <View style={styles.saleInfoRow}>
                <Text style={styles.saleInfoLabel}>Sale #{sale.id}</Text>
                <Text style={styles.saleInfoValue}>₹{parseFloat(sale.total).toFixed(2)}</Text>
              </View>
              <Text style={styles.saleInfoDate}>
                {new Date(sale.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                {' · '}{sale.payment_type?.toUpperCase()}
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>SELECT ITEMS TO RETURN</Text>
              {(sale.items || []).map(item => {
                const returnQty = selectedItems[item.id] || 0;
                const isSelected = returnQty > 0;
                return (
                  <View key={item.id} style={[styles.itemCard, isSelected && styles.itemCardSelected]}>
                    <Pressable style={styles.itemCheckbox} onPress={() => toggleItem(item.id, item.quantity)}>
                      <View style={[styles.checkbox, isSelected && styles.checkboxChecked]}>
                        {isSelected && <Feather name="check" size={12} color="#fff" />}
                      </View>
                    </Pressable>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemName}>{item.product_name || `Product #${item.product_id}`}</Text>
                      <Text style={styles.itemMeta}>Qty: {item.quantity} × ₹{parseFloat(item.price).toFixed(2)}</Text>
                    </View>
                    {isSelected && (
                      <View style={styles.qtyControl}>
                        <Pressable onPress={() => setItemQty(item.id, Math.max(0, returnQty - 1))} style={styles.qtyBtn}>
                          <Feather name="minus" size={14} color={theme.colors.text} />
                        </Pressable>
                        <Text style={styles.qtyText}>{returnQty}</Text>
                        <Pressable onPress={() => setItemQty(item.id, Math.min(item.quantity, returnQty + 1))} style={styles.qtyBtn}>
                          <Feather name="plus" size={14} color={theme.colors.text} />
                        </Pressable>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>

            {/* Reason */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>REASON</Text>
              <TextInput
                style={styles.reasonInput}
                placeholder="e.g. Defective product, wrong item..."
                placeholderTextColor={theme.colors.textMuted}
                value={reason}
                onChangeText={setReason}
              />
            </View>

            {/* Refund Method */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>REFUND METHOD</Text>
              <View style={styles.methodRow}>
                {REFUND_METHODS.map(m => (
                  <Pressable
                    key={m.key}
                    style={[styles.methodChip, refundMethod === m.key && styles.methodChipActive]}
                    onPress={() => setRefundMethod(m.key)}
                  >
                    <Feather name={m.icon} size={14} color={refundMethod === m.key ? '#fff' : theme.colors.text} />
                    <Text style={[styles.methodText, refundMethod === m.key && styles.methodTextActive]}>{m.label}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Summary */}
            {selectedCount > 0 && (
              <View style={styles.summaryCard}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Items to return</Text>
                  <Text style={styles.summaryValue}>{selectedCount}</Text>
                </View>
                <View style={[styles.summaryRow, styles.totalRow]}>
                  <Text style={styles.totalLabel}>Total Refund</Text>
                  <Text style={styles.totalValue}>-₹{totalRefund.toFixed(2)}</Text>
                </View>
              </View>
            )}
          </>
        ) : (
          <EmptyState
            icon="rotate-ccw"
            title="Look up a sale"
            subtitle="Enter the sale ID to find items available for return"
          />
        )}
      </ScrollView>

      {/* Footer */}
      {sale && (
        <View style={styles.footer}>
          <Pressable style={styles.discardBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.discardBtnText}>Cancel</Text>
          </Pressable>
          <Pressable style={[styles.submitBtn, selectedCount === 0 && { opacity: 0.5 }]} onPress={handleSubmit}>
            <Feather name="rotate-ccw" size={18} color="#fff" style={{ marginRight: 8 }} />
            <Text style={styles.submitBtnText}>Process Return</Text>
          </Pressable>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  scrollContent: { padding: 16, paddingBottom: 100 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 11, fontWeight: '700', color: theme.colors.textMuted, letterSpacing: 0.8, marginBottom: 10 },
  lookupRow: { flexDirection: 'row', gap: 10 },
  lookupInput: { flex: 1, height: 48, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.borderRadius.md, paddingHorizontal: 14, fontSize: 15, color: theme.colors.text },
  lookupBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: theme.colors.primary, paddingHorizontal: 20, borderRadius: theme.borderRadius.md },
  lookupBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  saleInfoCard: { backgroundColor: theme.colors.surface, borderRadius: theme.borderRadius.lg, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: theme.colors.border, ...theme.shadows.card },
  saleInfoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  saleInfoLabel: { fontSize: 15, fontWeight: '700', color: theme.colors.text },
  saleInfoValue: { fontSize: 18, fontWeight: '800', color: theme.colors.text },
  saleInfoDate: { fontSize: 12, color: theme.colors.textMuted, marginTop: 4 },
  itemCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.surface, padding: 14, borderRadius: theme.borderRadius.md, marginBottom: 8, borderWidth: 1, borderColor: theme.colors.border },
  itemCardSelected: { borderColor: theme.colors.primary, backgroundColor: theme.colors.primary + '08' },
  itemCheckbox: { marginRight: 12 },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: theme.colors.border, justifyContent: 'center', alignItems: 'center' },
  checkboxChecked: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  itemName: { fontSize: 14, fontWeight: '600', color: theme.colors.text, marginBottom: 2 },
  itemMeta: { fontSize: 12, color: theme.colors.textSecondary },
  qtyControl: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  qtyBtn: { width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: theme.colors.border, justifyContent: 'center', alignItems: 'center' },
  qtyText: { fontSize: 16, fontWeight: '700', color: theme.colors.text, minWidth: 24, textAlign: 'center' },
  reasonInput: { height: 48, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.borderRadius.md, paddingHorizontal: 14, fontSize: 14, color: theme.colors.text },
  methodRow: { flexDirection: 'row', gap: 8 },
  methodChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 10, borderRadius: theme.borderRadius.md, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surface },
  methodChipActive: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  methodText: { fontSize: 13, fontWeight: '600', color: theme.colors.text },
  methodTextActive: { color: '#fff' },
  summaryCard: { backgroundColor: theme.colors.surface, borderRadius: theme.borderRadius.lg, padding: 16, borderWidth: 1, borderColor: theme.colors.border, ...theme.shadows.card },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  summaryLabel: { fontSize: 13, color: theme.colors.textSecondary },
  summaryValue: { fontSize: 13, fontWeight: '600', color: theme.colors.text },
  totalRow: { borderTopWidth: 1, borderColor: theme.colors.border, paddingTop: 10, marginTop: 4 },
  totalLabel: { fontSize: 16, fontWeight: '700', color: theme.colors.text },
  totalValue: { fontSize: 18, fontWeight: '800', color: theme.colors.critical },
  footer: { flexDirection: 'row', padding: 16, borderTopWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surface, gap: 12 },
  discardBtn: { flex: 1, height: 48, borderRadius: theme.borderRadius.md, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: theme.colors.border },
  discardBtnText: { fontSize: 14, fontWeight: '600', color: theme.colors.text },
  submitBtn: { flex: 2, height: 48, backgroundColor: theme.colors.critical, borderRadius: theme.borderRadius.md, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  submitBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
