import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { StyleSheet, View, Text, Pressable, RefreshControl, Alert } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { returnActions } from '../../api/client';
import EmptyState from '../../shared/ui/EmptyState';
import * as Haptics from 'expo-haptics';

export default function ReturnsListScreen({ navigation }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [returns, setReturns] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetch = useCallback(async () => {
    try {
      const res = await returnActions.getAll();
      setReturns(res.data);
    } catch (e) { console.error('Fetch returns error:', e.message); }
  }, []);

  useEffect(() => { fetch().finally(() => setIsLoading(false)); }, [fetch]);

  const renderReturn = useCallback(({ item }) => (
    <Pressable 
      style={styles.card}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        navigation.navigate('ReturnDetail', { returnId: item.id });
      }}
    >
      <View style={styles.cardTop}>
        <View>
          <Text style={styles.cnNumber}>{item.credit_note_number}</Text>
          <Text style={styles.productNames} numberOfLines={1}>
            {item.product_names || 'Products returned'}
          </Text>
        </View>
        <View style={styles.cardRight}>
          <Text style={styles.refundAmount}>-₹{parseFloat(item.total_refund).toFixed(0)}</Text>
          <View style={[styles.statusBadge, { backgroundColor: theme.colors.critical + '18' }]}>
            <Feather name="rotate-ccw" size={11} color={theme.colors.critical} />
            <Text style={[styles.statusText, { color: theme.colors.critical }]}>{item.status}</Text>
          </View>
        </View>
      </View>

      <View style={styles.cardBottom}>
        <View style={styles.metaRow}>
          <Feather name="calendar" size={12} color={theme.colors.textMuted} />
          <Text style={styles.dateText}>
            {new Date(item.return_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
          </Text>
        </View>
        <View style={styles.metaRow}>
          <Feather name="shopping-cart" size={12} color={theme.colors.textMuted} />
          <Text style={styles.dateText}>Sale #{item.sale_id}</Text>
        </View>
        <View style={[styles.refundBadge, { backgroundColor: getRefundColor(item.refund_method) + '15' }]}>
          <Text style={[styles.refundBadgeText, { color: getRefundColor(item.refund_method) }]}>{item.refund_method.toUpperCase()}</Text>
        </View>
      </View>
    </Pressable>
  ), [styles, theme, navigation]);

  return (
    <View style={styles.container}>
      <FlashList
        estimatedItemSize={130}
        data={returns}
        keyExtractor={i => i.id.toString()}
        renderItem={renderReturn}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={false} onRefresh={fetch} colors={[theme.colors.primary]} />}
        ListEmptyComponent={!isLoading && (
          <EmptyState
            icon="rotate-ccw"
            title="No Returns Yet"
            subtitle="Product returns and credit notes will appear here"
            actionLabel="Process Return"
            onAction={() => navigation.navigate('CreateReturn')}
            actionIcon="plus"
          />
        )}
      />
      {returns.length > 0 && (
        <Pressable style={styles.fab} onPress={() => navigation.navigate('CreateReturn')}>
          <Feather name="plus" size={22} color="#fff" />
        </Pressable>
      )}
    </View>
  );
}

function getRefundColor(method) {
  switch (method) {
    case 'cash': return '#10b981';
    case 'upi': return '#6366f1';
    case 'card': return '#0891b2';
    case 'credit': return '#f59e0b';
    default: return '#64748b';
  }
}

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  list: { padding: 16, paddingBottom: 100 },

  card: { backgroundColor: theme.colors.surface, borderRadius: 14, padding: 18, marginBottom: 12, borderWidth: 1, borderColor: theme.colors.border },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  cnNumber: { fontSize: 14, fontWeight: '700', color: theme.colors.critical, letterSpacing: 0.3 },
  productNames: { fontSize: 13, color: theme.colors.textMuted, marginTop: 4, maxWidth: 200 },
  cardRight: { alignItems: 'flex-end' },
  refundAmount: { fontSize: 18, fontWeight: '800', color: theme.colors.critical },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 },
  statusText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },

  cardBottom: { flexDirection: 'row', alignItems: 'center', gap: 16, borderTopWidth: 1, borderColor: theme.colors.border, paddingTop: 12 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dateText: { fontSize: 12, color: theme.colors.textMuted },
  refundBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8, marginLeft: 'auto' },
  refundBadgeText: { fontSize: 10, fontWeight: '700' },
  fab: { position: 'absolute', bottom: 24, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: theme.colors.primary, justifyContent: 'center', alignItems: 'center', elevation: 6, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
});
