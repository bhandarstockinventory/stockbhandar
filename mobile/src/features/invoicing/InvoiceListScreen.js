import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { StyleSheet, View, Text, Pressable, RefreshControl, Alert } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { invoiceActions } from '../../api/client';
import * as Haptics from 'expo-haptics';

export default function InvoiceListScreen({ navigation }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [invoices, setInvoices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchInvoices = useCallback(async () => {
    try {
      const res = await invoiceActions.getAll();
      setInvoices(res.data);
    } catch (e) {
      console.error('Failed to fetch invoices:', e.message);
    }
  }, []);

  useEffect(() => {
    fetchInvoices().finally(() => setIsLoading(false));
  }, [fetchInvoices]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchInvoices();
    setIsRefreshing(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PAID': return '#16a34a';
      case 'ISSUED': return theme.colors.primary;
      case 'OVERDUE': return '#dc2626';
      case 'CANCELLED': return theme.colors.textMuted;
      default: return theme.colors.text;
    }
  };

  const renderInvoice = useCallback(({ item }) => (
    <Pressable 
      style={styles.card} 
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        navigation.navigate('InvoiceDetail', { invoiceId: item.id });
      }}
    >
      <View style={styles.cardTop}>
        <View>
          <Text style={styles.invoiceNumber}>{item.invoice_number}</Text>
          <Text style={styles.customerName}>{item.customer_name || 'Walk-in Customer'}</Text>
        </View>
        <View style={styles.cardRight}>
          <Text style={styles.grandTotal}>₹{parseFloat(item.grand_total).toFixed(2)}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '18' }]}>
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{item.status}</Text>
          </View>
        </View>
      </View>

      <View style={styles.cardBottom}>
        <View style={styles.gstRow}>
          {parseFloat(item.cgst_amount) > 0 && (
            <Text style={styles.gstChip}>CGST ₹{parseFloat(item.cgst_amount).toFixed(2)}</Text>
          )}
          {parseFloat(item.sgst_amount) > 0 && (
            <Text style={styles.gstChip}>SGST ₹{parseFloat(item.sgst_amount).toFixed(2)}</Text>
          )}
          {parseFloat(item.igst_amount) > 0 && (
            <Text style={styles.gstChip}>IGST ₹{parseFloat(item.igst_amount).toFixed(2)}</Text>
          )}
        </View>
        <Text style={styles.dateText}>
          {new Date(item.invoice_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
        </Text>
      </View>
    </Pressable>
  ), [styles, theme, navigation]);

  return (
    <View style={styles.container}>
      <FlashList
        estimatedItemSize={120}
        data={invoices}
        keyExtractor={i => i.id.toString()}
        renderItem={renderInvoice}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} colors={[theme.colors.primary]} />}
        ListEmptyComponent={!isLoading && (
          <View style={styles.empty}>
            <Feather name="file-text" size={56} color={theme.colors.textMuted} style={{ opacity: 0.5, marginBottom: 16 }} />
            <Text style={styles.emptyTitle}>No Invoices Yet</Text>
            <Text style={styles.emptySubtitle}>Create your first GST invoice from a sale or manually</Text>
          </View>
        )}
      />
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  list: { padding: 16, paddingBottom: 100 },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: 14,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  invoiceNumber: { fontSize: 15, fontWeight: '700', color: theme.colors.text, letterSpacing: 0.3 },
  customerName: { fontSize: 13, color: theme.colors.textMuted, marginTop: 3 },
  cardRight: { alignItems: 'flex-end' },
  grandTotal: { fontSize: 18, fontWeight: '800', color: theme.colors.text },
  statusBadge: { marginTop: 6, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20 },
  statusText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderColor: theme.colors.border,
    paddingTop: 12,
  },
  gstRow: { flexDirection: 'row', gap: 8 },
  gstChip: { fontSize: 11, fontWeight: '600', color: theme.colors.primary, backgroundColor: theme.colors.primaryLight || theme.colors.primary + '15', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  dateText: { fontSize: 12, color: theme.colors.textMuted },
  empty: { paddingTop: 80, alignItems: 'center' },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: theme.colors.text, marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: theme.colors.textMuted, textAlign: 'center', maxWidth: 260 },
});
