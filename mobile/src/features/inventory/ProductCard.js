import React, { useRef, useMemo } from 'react';
import { StyleSheet, Text, View, Pressable, Animated } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

/**
 * Inventory list item card.
 * Color-coded stock badge, press animation using built-in Animated.
 */
export default function ProductCard({ product, onPress }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { name, stock, lowStockThreshold, price, barcode } = product;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.98, useNativeDriver: true, speed: 50 }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 20, bounciness: 6 }).start();
  };

  // Determine stock color status
  let badgeColor = theme.colors.primary;
  let badgeBg = theme.colors.primaryLight;
  let badgeText = `${stock} in stock`;

  if (stock <= lowStockThreshold) {
    badgeColor = theme.colors.danger;
    badgeBg = theme.colors.dangerLight;
    badgeText = `${stock} (Low)`;
  } else if (stock <= lowStockThreshold * 2) {
    badgeColor = theme.colors.warning;
    badgeBg = theme.colors.warningLight;
  }

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={styles.container}
      >
        <View style={styles.row}>
          <View style={styles.leftContent}>
            <Text style={styles.name} numberOfLines={1}>{name}</Text>
            <View style={styles.subtextContainer}>
              <Text style={styles.price}>₹ {parseFloat(price).toFixed(2)}</Text>
              {barcode ? <Text style={styles.barcode}> • {barcode}</Text> : null}
            </View>
          </View>

          <View style={styles.badgeContainer}>
            <View style={[styles.badge, { backgroundColor: badgeBg }]}>
              <Text style={[styles.badgeText, { color: badgeColor }]}>{badgeText}</Text>
            </View>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    ...theme.shadows.soft,
    borderWidth: 1,
    borderColor: theme.colors.background,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  leftContent: {
    flex: 1,
    paddingRight: theme.spacing.sm,
  },
  name: {
    ...theme.typography.bodyLg,
    fontWeight: '600',
    marginBottom: 4,
  },
  subtextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  price: {
    ...theme.typography.bodySm,
    fontWeight: '600',
    color: theme.colors.text,
  },
  barcode: {
    ...theme.typography.bodySm,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.pill,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
});

