import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { StyleSheet, View, Text, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { getRecentOrders } from '../db/dashboardQueries';
import { Feather } from '@expo/vector-icons';

export default function RecentOrdersScreen({ navigation }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchOrders = useCallback(async () => {
    try {
      const data = await getRecentOrders(50); // Get top 50 recent orders
      setOrders(data);
    } catch (error) {
      console.error('Failed to fetch recent orders:', error);
    }
  }, []);

  useEffect(() => {
    setIsLoading(true);
    fetchOrders().finally(() => setIsLoading(false));
  }, [fetchOrders]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchOrders();
    setIsRefreshing(false);
  };

  const renderItem = ({ item }) => {
    const dateObj = new Date(item.created_at);
    const dateStr = dateObj.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
    const timeStr = dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const iconName = item.payment_type?.toLowerCase() === 'upi' ? 'smartphone' : 
                     item.payment_type?.toLowerCase() === 'card' ? 'credit-card' : 'dollar-sign';

    return (
      <TouchableOpacity 
        style={styles.orderCard}
        onPress={() => navigation.navigate('SalesOrderDetail', { orderId: item.id })}
        activeOpacity={0.7}
      >
        <View style={styles.orderHeader}>
          <Text style={styles.orderId} numberOfLines={1}>Order #{item.id.substring(0, 8).toUpperCase()}</Text>
          <Text style={styles.orderTotal}>₹{parseFloat(item.total).toLocaleString()}</Text>
        </View>
        <View style={styles.orderFooter}>
          <Text style={styles.orderDate}>{dateStr} at {timeStr}</Text>
          <View style={styles.paymentBadge}>
            <Feather name={iconName} size={12} color={theme.colors.primary} />
            <Text style={styles.paymentText}>{item.payment_type || 'Cash'}</Text>
          </View>
        </View>
        {item.customer_name && (
          <View style={styles.customerRow}>
            <Feather name="user" size={14} color={theme.colors.textSecondary} style={{ marginRight: 4 }} />
            <Text style={styles.customerName}>{item.customer_name}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} colors={[theme.colors.primary]} />}
        ListEmptyComponent={
          !isLoading && (
            <View style={styles.emptyContainer}>
              <View style={{ backgroundColor: theme.colors.surfaceSubdued, padding: 24, borderRadius: 100, marginBottom: 20 }}>
                <Feather name="shopping-bag" size={48} color={theme.colors.primary} />
              </View>
              <Text style={[styles.emptyText, { fontSize: 18, color: theme.colors.text, fontWeight: '600' }]}>No sales recorded yet</Text>
              <Text style={{ textAlign: 'center', marginTop: 8, color: theme.colors.textSecondary, maxWidth: '80%', lineHeight: 20 }}>
                Your recent orders will appear here. Go to the POS screen to ring up your first customer.
              </Text>
              <TouchableOpacity 
                style={{ marginTop: 24, backgroundColor: theme.colors.primary, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 8, flexDirection: 'row', alignItems: 'center' }}
                onPress={() => navigation.navigate('POS')}
              >
                <Feather name="shopping-cart" size={18} color="white" style={{ marginRight: 8 }} />
                <Text style={{ color: 'white', fontWeight: '600', fontSize: 16 }}>Open Register</Text>
              </TouchableOpacity>
            </View>
          )
        }
      />
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  orderCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.card,
    marginBottom: 12,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderId: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    flex: 1,
  },
  orderTotal: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderDate: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  paymentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary + '14', // 14 hex is ~8% opacity
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.full,
  },
  paymentText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.primary,
    marginLeft: 4,
    textTransform: 'capitalize',
  },
  customerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderSubdued,
  },
  customerName: {
    fontSize: 13,
    color: theme.colors.textSecondary,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 14,
    color: theme.colors.textSecondary,
  }
});
