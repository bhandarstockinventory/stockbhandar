import React, { useRef, useEffect, useMemo } from 'react';
import { View, Text, Pressable, StyleSheet, Animated } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';

/**
 * Premium empty state component with icon, message, and optional CTA.
 * 
 * @param {string} icon - Feather icon name
 * @param {string} title - Main heading
 * @param {string} subtitle - Supporting text
 * @param {string} [actionLabel] - Optional CTA button text
 * @param {function} [onAction] - Optional CTA handler
 * @param {string} [actionIcon] - Optional icon for the CTA
 * @param {boolean} [compact] - Smaller variant for inline use
 */
export default function EmptyState({ 
  icon = 'inbox', 
  title = 'Nothing here yet', 
  subtitle = '', 
  actionLabel, 
  onAction, 
  actionIcon = 'plus',
  compact = false 
}) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme, compact), [theme, compact]);

  const fadeIn = useRef(new Animated.Value(0)).current;
  const scaleIn = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeIn, { toValue: 1, duration: 400, delay: 150, useNativeDriver: true }),
      Animated.spring(scaleIn, { toValue: 1, delay: 150, useNativeDriver: true, tension: 50, friction: 8 }),
    ]).start();
  }, []);

  return (
    <Animated.View style={[styles.container, { opacity: fadeIn, transform: [{ scale: scaleIn }] }]}>
      <View style={styles.iconCircle}>
        <Feather name={icon} size={compact ? 24 : 36} color={theme.colors.textMuted} />
      </View>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      {actionLabel && onAction && (
        <Pressable 
          style={({ pressed }) => [styles.actionBtn, pressed && styles.actionBtnPressed]} 
          onPress={onAction}
        >
          <Feather name={actionIcon} size={16} color="#fff" style={{ marginRight: 6 }} />
          <Text style={styles.actionBtnText}>{actionLabel}</Text>
        </Pressable>
      )}
    </Animated.View>
  );
}

const createStyles = (theme, compact) => StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: compact ? 24 : 48,
    paddingVertical: compact ? 32 : 64,
  },
  iconCircle: {
    width: compact ? 56 : 80,
    height: compact ? 56 : 80,
    borderRadius: compact ? 28 : 40,
    backgroundColor: theme.colors.surfaceSubdued,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: compact ? 12 : 20,
    borderWidth: 1,
    borderColor: theme.colors.borderSubdued,
  },
  title: {
    fontSize: compact ? 15 : 18,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 6,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: compact ? 13 : 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: compact ? 18 : 20,
    maxWidth: 280,
    marginBottom: 4,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: theme.borderRadius.md,
    marginTop: 16,
  },
  actionBtnPressed: {
    backgroundColor: theme.colors.primaryPressed,
  },
  actionBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});
