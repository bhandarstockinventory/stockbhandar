import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { StyleSheet, View, Text, ScrollView, ActivityIndicator, Image } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { getSaleById } from '../db/saleQueries';
import { Feather } from '@expo/vector-icons';

export default function SalesOrderDetailScreen({ route }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { orderId } = route.params;
  
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchOrderDetails = useCallback(async () => {
    try {
      const data = await getSaleById(orderId);
      setOrder(data);
    } catch (error) {
      console.error('Failed to fetch order details:', error);
    }
  }, [orderId]);

  useEffect(() => {
    fetchOrderDetails().finally(() => setIsLoading(false));
  }, [fetchOrderDetails]);

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.centerContainer}>
        <Feather name="alert-circle" size={48} color={theme.colors.border} />
        <Text style={styles.emptyText}>Order not found</Text>
      </View>
    );
  }

  const dateObj = new Date(order.created_at);
  const dateStr = dateObj.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
  const timeStr = dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Header Info */}
      <View style={styles.header}>
        <Text style={styles.orderId}>Order #{order.id.substring(0, 8).toUpperCase()}</Text>
        <Text style={styles.dateText}>{dateStr} at {timeStr}</Text>
        <View style={styles.statusBadge}>
          <Feather name="check-circle" size={14} color={theme.colors.success} />
          <Text style={styles.statusText}>Fulfilled</Text>
        </View>
      </View>

      {/* Customer / Fulfillment Info */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Feather name="user" size={16} color={theme.colors.textSecondary} />
          <Text style={styles.cardTitle}>Customer Details</Text>
        </View>
        <View style={styles.cardBody}>
          {order.customer_name ? (
            <>
              <Text style={styles.customerName}>{order.customer_name}</Text>
              {order.customer_phone && <Text style={styles.customerPhone}>{order.customer_phone}</Text>}
            </>
          ) : (
            <Text style={styles.walkInText}>Walk-in Customer</Text>
          )}
        </View>
      </View>

      {/* Order Items */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Feather name="package" size={16} color={theme.colors.textSecondary} />
          <Text style={styles.cardTitle}>Fulfillment Items</Text>
        </View>
        <View style={styles.cardBody}>
          {order.items?.map((item, index) => (
            <View key={item.id || index} style={[styles.itemRow, index === order.items.length - 1 && styles.lastItemRow]}>
              <View style={styles.itemImagePlaceholder}>
                <Feather name="image" size={16} color={theme.colors.textMuted} />
              </View>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.product_name}</Text>
                <Text style={styles.itemMeta}>₹{parseFloat(item.price).toLocaleString()} × {item.quantity}</Text>
              </View>
              <Text style={styles.itemTotal}>₹{(item.price * item.quantity).toLocaleString()}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Payment Summary */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Feather name="credit-card" size={16} color={theme.colors.textSecondary} />
          <Text style={styles.cardTitle}>Payment Summary</Text>
        </View>
        <View style={styles.cardBody}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Payment Method</Text>
            <Text style={[styles.summaryValue, { textTransform: 'capitalize' }]}>{order.payment_type || 'Cash'}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabelBold}>Total</Text>
            <Text style={styles.summaryValueBold}>₹{parseFloat(order.total).toLocaleString()}</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    maxWidth: 800,
    alignSelf: 'center',
    width: '100%',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  emptyText: {
    marginTop: 12,
    color: theme.colors.textSecondary,
    fontSize: 16,
  },
  header: {
    marginBottom: 20,
  },
  orderId: {
    ...theme.typography.headingLg,
    marginBottom: 4,
  },
  dateText: {
    ...theme.typography.bodyMd,
    color: theme.colors.textSecondary,
    marginBottom: 12,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.successLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: theme.borderRadius.full,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.success,
    marginLeft: 6,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.card,
    marginBottom: 16,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderSubdued,
    backgroundColor: theme.colors.background,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    marginLeft: 8,
  },
  cardBody: {
    padding: 16,
  },
  customerName: {
    fontSize: 15,
    fontWeight: '500',
    color: theme.colors.text,
    marginBottom: 4,
  },
  customerPhone: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  walkInText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderSubdued,
  },
  lastItemRow: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  itemImagePlaceholder: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.sm,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text,
    marginBottom: 4,
  },
  itemMeta: {
    fontSize: 13,
    color: theme.colors.textSecondary,
  },
  itemTotal: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  summaryLabel: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  summaryValue: {
    fontSize: 14,
    color: theme.colors.text,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.borderSubdued,
    marginVertical: 12,
  },
  summaryLabelBold: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
  },
  summaryValueBold: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.primary,
  },
});
