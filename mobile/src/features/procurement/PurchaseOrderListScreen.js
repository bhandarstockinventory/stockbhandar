import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { StyleSheet, View, Text, Pressable, RefreshControl, Alert } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { purchaseOrderActions } from '../../api/client';
import EmptyState from '../../shared/ui/EmptyState';
import * as Haptics from 'expo-haptics';

export default function PurchaseOrderListScreen({ navigation }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetch = useCallback(async () => {
    try {
      const res = await purchaseOrderActions.getAll();
      setOrders(res.data);
    } catch (e) { console.error('Fetch PO error:', e.message); }
  }, []);

  useEffect(() => { fetch().finally(() => setIsLoading(false)); }, [fetch]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'DRAFT': return theme.colors.textMuted;
      case 'SENT': return '#2563eb';
      case 'RECEIVED': return '#16a34a';
      case 'CANCELLED': return '#dc2626';
      default: return theme.colors.text;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'DRAFT': return 'edit-3';
      case 'SENT': return 'send';
      case 'RECEIVED': return 'check-circle';
      case 'CANCELLED': return 'x-circle';
      default: return 'file-text';
    }
  };

  const handleReceive = useCallback(async (id, poNumber) => {
    Alert.alert('Receive PO', `Mark ${poNumber} as received? This will add stock for all items.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Receive', style: 'default', onPress: async () => {
        try {
          await purchaseOrderActions.receive(id);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          fetch();
        } catch (e) { Alert.alert('Error', e.response?.data?.error || 'Failed'); }
      }},
    ]);
  }, [fetch]);

  const renderOrder = useCallback(({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View>
          <Text style={styles.poNumber}>{item.po_number}</Text>
          <View style={styles.supplierRow}>
            <Feather name="truck" size={13} color={theme.colors.textMuted} />
            <Text style={styles.supplierName}>{item.supplier_name}</Text>
          </View>
        </View>
        <View style={styles.cardRight}>
          <Text style={styles.grandTotal}>₹{parseFloat(item.grand_total).toFixed(0)}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '18' }]}>
            <Feather name={getStatusIcon(item.status)} size={11} color={getStatusColor(item.status)} />
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{item.status}</Text>
          </View>
        </View>
      </View>

      <View style={styles.cardBottom}>
        <Text style={styles.dateText}>
          {new Date(item.order_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
        </Text>
        {item.status === 'DRAFT' || item.status === 'SENT' ? (
          <Pressable style={styles.receiveBtn} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); handleReceive(item.id, item.po_number); }}>
            <Feather name="package" size={14} color="white" />
            <Text style={styles.receiveBtnText}>Receive</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  ), [styles, theme, handleReceive]);

  return (
    <View style={styles.container}>
      <FlashList
        estimatedItemSize={120}
        data={orders}
        keyExtractor={i => i.id.toString()}
        renderItem={renderOrder}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={false} onRefresh={fetch} colors={[theme.colors.primary]} />}
        ListEmptyComponent={!isLoading && (
          <EmptyState
            icon="clipboard"
            title="No Purchase Orders"
            subtitle="Create POs to track your procurement from suppliers"
            actionLabel="Create PO"
            onAction={() => navigation.navigate('CreatePurchaseOrder')}
            actionIcon="plus"
          />
        )}
      />
      {/* FAB */}
      {orders.length > 0 && (
        <Pressable
          style={styles.fab}
          onPress={() => navigation.navigate('CreatePurchaseOrder')}
        >
          <Feather name="plus" size={22} color="#fff" />
        </Pressable>
      )}
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  list: { padding: 16, paddingBottom: 100 },
  card: { backgroundColor: theme.colors.surface, borderRadius: 14, padding: 18, marginBottom: 12, borderWidth: 1, borderColor: theme.colors.border },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  poNumber: { fontSize: 15, fontWeight: '700', color: theme.colors.text, letterSpacing: 0.3 },
  supplierRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  supplierName: { fontSize: 13, color: theme.colors.textMuted },
  cardRight: { alignItems: 'flex-end' },
  grandTotal: { fontSize: 18, fontWeight: '800', color: theme.colors.text },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statusText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  cardBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderColor: theme.colors.border, paddingTop: 12 },
  dateText: { fontSize: 12, color: theme.colors.textMuted },
  receiveBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#16a34a', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10 },
  receiveBtnText: { color: 'white', fontSize: 13, fontWeight: '700' },
  fab: { position: 'absolute', bottom: 24, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: theme.colors.primary, justifyContent: 'center', alignItems: 'center', elevation: 6, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
});
