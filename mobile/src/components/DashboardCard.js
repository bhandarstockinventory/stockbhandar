import React, { useRef, useEffect, useMemo } from 'react';
import { StyleSheet, Text, View, Animated } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

/**
 * Shopify-style Dashboard Stat Card.
 * White card with colored icon, big number, and subtitle.
 */
export default function DashboardCard({ title, value, iconName, gradientColors, index = 0 }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;
  const iconColor = gradientColors?.[0] || theme.colors.primary;

  useEffect(() => {
    const delay = index * 100;
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, delay, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 300, delay, useNativeDriver: true }),
    ]).start();
  }, [index]);

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      <View style={styles.header}>
        <View style={[styles.iconCircle, { backgroundColor: iconColor + '14' }]}>
          <Feather name={iconName} size={18} color={iconColor} />
        </View>
      </View>
      <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text style={styles.title}>{title}</Text>
    </Animated.View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: {
    width: '47%',
    marginBottom: 10,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.surface,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.card,
    minHeight: 110,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  value: {
    ...theme.typography.displayLg,
    marginBottom: 4,
  },
  title: {
    ...theme.typography.caption,
  },
});
