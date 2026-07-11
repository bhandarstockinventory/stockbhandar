import React, { useMemo } from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import { useTheme } from '../../../context/ThemeContext';
import { formatCurrency } from '../utils/cartHelpers';

/**
 * FloatingCartBar — Mobile-only floating bar at bottom of catalog showing cart summary.
 * Tapping opens the cart view.
 * Extracted from BillingScreen lines 507-517.
 */
export default function FloatingCartBar({ cart, grandTotal, onPress }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  if (cart.length === 0) return null;

  const totalItems = cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <Pressable
      style={styles.bar}
      onPress={onPress}
      accessibilityLabel={`View cart, ${totalItems} items, total ${formatCurrency(grandTotal)}`}
      accessibilityRole="button"
    >
      <View style={styles.left}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{totalItems}</Text>
        </View>
        <Text style={styles.label}>View Cart</Text>
      </View>
      <Text style={styles.total}>{formatCurrency(grandTotal)}</Text>
    </Pressable>
  );
}

const createStyles = (theme) => StyleSheet.create({
  bar: {
    position: 'absolute',
    bottom: 40,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: theme.borderRadius.lg,
    ...theme.shadows.medium,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  badge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '800',
  },
  label: {
    color: 'white',
    fontSize: 15,
    fontWeight: '600',
  },
  total: {
    color: 'white',
    fontSize: 17,
    fontWeight: '800',
  },
});
