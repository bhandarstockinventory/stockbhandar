import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { StyleSheet, View, Text, Pressable, TextInput, Modal, Alert, ScrollView, RefreshControl } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { expenseActions } from '../../api/client';
import * as Haptics from 'expo-haptics';

const PERIODS = [
  { key: 'today', label: 'Today' },
  { key: '7d', label: '7 Days' },
  { key: '30d', label: '30 Days' },
  { key: '90d', label: '90 Days' },
];

export default function ExpenseScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [period, setPeriod] = useState('30d');
  const [categories, setCategories] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ amount: '', description: '', categoryId: null, paymentMethod: 'cash' });

  const fetchAll = useCallback(async () => {
    try {
      const [catRes, expRes, sumRes] = await Promise.all([
        expenseActions.getCategories(),
        expenseActions.getAll({ limit: 30 }),
        expenseActions.getSummary({ period }),
      ]);
      setCategories(catRes.data);
      setExpenses(expRes.data);
      setSummary(sumRes.data);
    } catch (e) { console.error('Expense fetch error:', e.message); }
  }, [period]);

  useEffect(() => { setIsLoading(true); fetchAll().finally(() => setIsLoading(false)); }, [fetchAll]);

  const handleSave = async () => {
    if (!form.amount || parseFloat(form.amount) <= 0) return Alert.alert('Error', 'Enter a valid amount');
    try {
      await expenseActions.create({ ...form, amount: parseFloat(form.amount) });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShowModal(false);
      setForm({ amount: '', description: '', categoryId: null, paymentMethod: 'cash' });
      fetchAll();
    } catch (e) { Alert.alert('Error', e.response?.data?.error || 'Failed'); }
  };

  const handleDelete = (id) => {
    Alert.alert('Delete Expense', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        await expenseActions.delete(id);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        fetchAll();
      }},
    ]);
  };

  const maxCat = summary?.byCategory?.length > 0 ? Math.max(...summary.byCategory.map(c => c.total)) : 1;

  const renderExpense = useCallback(({ item }) => (
    <Pressable style={styles.card} onLongPress={() => handleDelete(item.id)}>
      <View style={[styles.cardIcon, { backgroundColor: (item.category_color || '#6366f1') + '18' }]}>
        <Feather name={item.category_icon || 'credit-card'} size={18} color={item.category_color || '#6366f1'} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.expDesc}>{item.description || item.category_name || 'Expense'}</Text>
        <Text style={styles.expMeta}>
          {new Date(item.expense_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} • {item.payment_method}
        </Text>
      </View>
      <Text style={styles.expAmount}>-₹{parseFloat(item.amount).toFixed(0)}</Text>
    </Pressable>
  ), [styles]);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }} refreshControl={<RefreshControl refreshing={isLoading} onRefresh={fetchAll} colors={[theme.colors.primary]} />}>
        {/* Period Filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
          {PERIODS.map(p => (
            <Pressable key={p.key} style={[styles.chip, period === p.key && styles.chipActive]} onPress={() => setPeriod(p.key)}>
              <Text style={[styles.chipText, period === p.key && styles.chipTextActive]}>{p.label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {summary && (
          <View style={styles.totalCard}>
            <Feather name="trending-down" size={22} color={theme.colors.critical} />
            <Text style={styles.totalLabel}>Total Expenses</Text>
            <Text style={styles.totalValue}>₹{summary.total.toLocaleString('en-IN')}</Text>
            <Text style={styles.totalMeta}>{summary.count} transactions</Text>
          </View>
        )}

        {/* Category Breakdown */}
        {summary?.byCategory?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>By Category</Text>
            {summary.byCategory.filter(c => c.total > 0).map((cat, i) => (
              <View key={i} style={styles.catRow}>
                <View style={[styles.catDot, { backgroundColor: cat.color }]} />
                <View style={{ flex: 1 }}>
                  <View style={styles.catHeader}>
                    <Text style={styles.catName}>{cat.name}</Text>
                    <Text style={styles.catTotal}>₹{cat.total.toLocaleString('en-IN')}</Text>
                  </View>
                  <View style={styles.catBarBg}>
                    <View style={[styles.catBarFill, { width: `${(cat.total / maxCat) * 100}%`, backgroundColor: cat.color }]} />
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Recent Expenses */}
        <Text style={styles.sectionTitle}>Recent Expenses</Text>
        {expenses.map(item => (
          <Pressable key={item.id} style={styles.card} onLongPress={() => handleDelete(item.id)}>
            <View style={[styles.cardIcon, { backgroundColor: (item.category_color || '#6366f1') + '18' }]}>
              <Feather name={item.category_icon || 'credit-card'} size={18} color={item.category_color || '#6366f1'} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.expDesc}>{item.description || item.category_name || 'Expense'}</Text>
              <Text style={styles.expMeta}>
                {new Date(item.expense_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} • {item.payment_method}
              </Text>
            </View>
            <Text style={styles.expAmount}>-₹{parseFloat(item.amount).toFixed(0)}</Text>
          </Pressable>
        ))}
        {expenses.length === 0 && !isLoading && (
          <View style={styles.empty}>
            <Feather name="inbox" size={40} color={theme.colors.textMuted} style={{ opacity: 0.5 }} />
            <Text style={styles.emptyText}>No expenses recorded</Text>
          </View>
        )}
      </ScrollView>

      {/* FAB */}
      <Pressable style={styles.fab} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setShowModal(true); }}>
        <Feather name="plus" size={24} color="white" />
      </Pressable>

      {/* Add Expense Modal */}
      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Expense</Text>
              <Pressable onPress={() => setShowModal(false)}><Feather name="x" size={24} color={theme.colors.text} /></Pressable>
            </View>

            {/* Amount */}
            <View style={styles.amountRow}>
              <Text style={styles.currency}>₹</Text>
              <TextInput
                style={styles.amountInput}
                value={form.amount}
                onChangeText={v => setForm(p => ({ ...p, amount: v }))}
                placeholder="0"
                placeholderTextColor={theme.colors.textMuted}
                keyboardType="numeric"
                autoFocus
              />
            </View>

            {/* Description */}
            <TextInput
              style={styles.descInput}
              value={form.description}
              onChangeText={v => setForm(p => ({ ...p, description: v }))}
              placeholder="What was this expense for?"
              placeholderTextColor={theme.colors.textMuted}
            />

            {/* Category Chips */}
            <Text style={styles.fieldLabel}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catChipRow}>
              {categories.map(cat => (
                <Pressable
                  key={cat.id}
                  style={[styles.catChip, form.categoryId === cat.id && { backgroundColor: cat.color + '25', borderColor: cat.color }]}
                  onPress={() => setForm(p => ({ ...p, categoryId: cat.id }))}
                >
                  <Feather name={cat.icon || 'tag'} size={14} color={form.categoryId === cat.id ? cat.color : theme.colors.textMuted} />
                  <Text style={[styles.catChipText, form.categoryId === cat.id && { color: cat.color }]}>{cat.name}</Text>
                </Pressable>
              ))}
            </ScrollView>

            {/* Payment Method */}
            <Text style={styles.fieldLabel}>Payment Method</Text>
            <View style={styles.payRow}>
              {['cash', 'upi', 'card', 'bank_transfer'].map(m => (
                <Pressable
                  key={m}
                  style={[styles.payChip, form.paymentMethod === m && styles.payChipActive]}
                  onPress={() => setForm(p => ({ ...p, paymentMethod: m }))}
                >
                  <Text style={[styles.payChipText, form.paymentMethod === m && styles.payChipTextActive]}>
                    {m === 'bank_transfer' ? 'Bank' : m.toUpperCase()}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>Save Expense</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  filterRow: { marginBottom: 16, flexGrow: 0 },
  chip: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 24, backgroundColor: theme.colors.surface, marginRight: 8, borderWidth: 1, borderColor: theme.colors.border },
  chipActive: { backgroundColor: theme.colors.critical, borderColor: theme.colors.critical },
  chipText: { fontSize: 13, fontWeight: '600', color: theme.colors.textMuted },
  chipTextActive: { color: 'white' },

  totalCard: { backgroundColor: theme.colors.surface, borderRadius: 16, padding: 24, alignItems: 'center', marginBottom: 20, borderWidth: 1, borderColor: theme.colors.border },
  totalLabel: { fontSize: 13, fontWeight: '600', color: theme.colors.textMuted, marginTop: 8 },
  totalValue: { fontSize: 36, fontWeight: '900', color: theme.colors.critical, marginTop: 4 },
  totalMeta: { fontSize: 13, color: theme.colors.textMuted, marginTop: 4 },

  section: { backgroundColor: theme.colors.surface, borderRadius: 16, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: theme.colors.border },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: theme.colors.text, marginBottom: 16 },

  catRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 14, gap: 12 },
  catDot: { width: 10, height: 10, borderRadius: 5, marginTop: 5 },
  catHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  catName: { fontSize: 14, fontWeight: '600', color: theme.colors.text },
  catTotal: { fontSize: 14, fontWeight: '700', color: theme.colors.text },
  catBarBg: { height: 5, backgroundColor: theme.colors.border, borderRadius: 3, marginTop: 6, overflow: 'hidden' },
  catBarFill: { height: 5, borderRadius: 3 },

  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.surface, borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: theme.colors.border, gap: 12 },
  cardIcon: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  expDesc: { fontSize: 14, fontWeight: '600', color: theme.colors.text },
  expMeta: { fontSize: 12, color: theme.colors.textMuted, marginTop: 2 },
  expAmount: { fontSize: 16, fontWeight: '800', color: theme.colors.critical },

  empty: { padding: 40, alignItems: 'center' },
  emptyText: { fontSize: 14, color: theme.colors.textMuted, marginTop: 12 },

  fab: { position: 'absolute', bottom: 24, right: 24, width: 60, height: 60, borderRadius: 30, backgroundColor: theme.colors.critical, justifyContent: 'center', alignItems: 'center', elevation: 6, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: theme.colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '85%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: theme.colors.text },

  amountRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  currency: { fontSize: 36, fontWeight: '800', color: theme.colors.textMuted, marginRight: 8 },
  amountInput: { flex: 1, fontSize: 42, fontWeight: '900', color: theme.colors.text, padding: 0 },

  descInput: { fontSize: 15, color: theme.colors.text, backgroundColor: theme.colors.background, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, marginBottom: 20, borderWidth: 1, borderColor: theme.colors.border },

  fieldLabel: { fontSize: 13, fontWeight: '600', color: theme.colors.textMuted, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
  catChipRow: { marginBottom: 20, flexGrow: 0 },
  catChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, backgroundColor: theme.colors.background, marginRight: 8, borderWidth: 1, borderColor: theme.colors.border },
  catChipText: { fontSize: 13, fontWeight: '600', color: theme.colors.textMuted },

  payRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  payChip: { flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: theme.colors.background, alignItems: 'center', borderWidth: 1, borderColor: theme.colors.border },
  payChipActive: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  payChipText: { fontSize: 13, fontWeight: '600', color: theme.colors.textMuted },
  payChipTextActive: { color: 'white' },

  saveBtn: { backgroundColor: theme.colors.critical, paddingVertical: 16, borderRadius: 14, alignItems: 'center' },
  saveBtnText: { color: 'white', fontSize: 16, fontWeight: '700' },
});
