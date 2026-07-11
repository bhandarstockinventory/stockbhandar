import React, { useRef, useEffect, useMemo } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

/**
 * Skeleton shimmer placeholder for loading states.
 * 
 * @param {number} [width] - Width (default: 100%)
 * @param {number} [height] - Height (default: 16)
 * @param {number} [borderRadius] - Border radius (default: 8)
 * @param {object} [style] - Additional style overrides
 */
export function SkeletonLine({ width, height = 16, borderRadius = 8, style }) {
  const { theme } = useTheme();
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, { toValue: 1, duration: 1000, useNativeDriver: true }),
        Animated.timing(shimmer, { toValue: 0, duration: 1000, useNativeDriver: true }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);

  const opacity = shimmer.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <Animated.View
      style={[
        {
          height,
          borderRadius,
          backgroundColor: theme.colors.border,
          opacity,
          width: width || '100%',
        },
        style,
      ]}
    />
  );
}

/**
 * Skeleton card mimicking a product or list item layout.
 */
export function SkeletonCard() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.card}>
      <View style={styles.cardRow}>
        <SkeletonLine width={40} height={40} borderRadius={10} />
        <View style={styles.cardText}>
          <SkeletonLine width={140} height={14} />
          <SkeletonLine width={80} height={12} style={{ marginTop: 8 }} />
        </View>
        <SkeletonLine width={60} height={14} />
      </View>
    </View>
  );
}

/**
 * Full skeleton loading screen with multiple cards.
 * @param {number} [count] - Number of skeleton cards to show
 */
export default function SkeletonLoader({ count = 5 }) {
  return (
    <View style={{ padding: 16 }}>
      {/* Summary cards */}
      <View style={{ flexDirection: 'row', gap: 12, marginBottom: 20 }}>
        <SkeletonLine height={80} borderRadius={12} style={{ flex: 1 }} />
        <SkeletonLine height={80} borderRadius={12} style={{ flex: 1 }} />
      </View>
      {/* List items */}
      {Array.from({ length: count }, (_, i) => (
        <SkeletonCard key={i} />
      ))}
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: theme.colors.borderSubdued,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  cardText: {
    flex: 1,
  },
});
