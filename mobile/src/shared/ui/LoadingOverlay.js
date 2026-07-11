import React, { useRef, useEffect, useMemo } from 'react';
import { StyleSheet, View, ActivityIndicator, Text, Animated } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

/**
 * Full screen loading overlay with fade animation using built-in Animated.
 */
export default function LoadingOverlay({ visible = false, message = 'Loading...' }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: visible ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [visible]);

  if (!visible) return null;

  return (
    <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
      <View style={styles.container}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        {message ? <Text style={styles.message}>{message}</Text> : null}
      </View>
    </Animated.View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: theme.isDark ? 'rgba(0, 0, 0, 0.75)' : 'rgba(248, 250, 252, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
    elevation: 10,
  },
  container: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.xl,
    borderRadius: theme.borderRadius.lg,
    ...theme.shadows.medium,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 160,
  },
  message: {
    marginTop: theme.spacing.md,
    ...theme.typography.body,
    fontWeight: '600',
    color: theme.colors.text,
  },
});

