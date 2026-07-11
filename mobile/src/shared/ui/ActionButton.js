import React, { useRef, useMemo } from 'react';
import { StyleSheet, Text, Animated, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';

/**
 * Large gradient action button for Home Screen.
 * Uses RN built-in Animated for press spring effect + Haptics.
 */
export default function ActionButton({ title, icon, gradientColors, onPress }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 20,
      bounciness: 6,
    }).start();
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress?.();
  };

  return (
    <Animated.View style={[styles.wrapper, { transform: [{ scale: scaleAnim }] }]}>
      <Pressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={{ flex: 1 }}
      >
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        >
          <Feather name={icon} size={36} color={theme.colors.surface} style={styles.icon} />
          <Text style={styles.title}>{title}</Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  wrapper: {
    width: '100%',
    minHeight: 140,
    borderRadius: theme.borderRadius.lg,
    ...theme.shadows.medium,
  },
  gradient: {
    flex: 1,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginBottom: theme.spacing.md,
  },
  title: {
    ...theme.typography.bodyLg,
    color: theme.colors.textInverse,
    fontWeight: '700',
    textAlign: 'center',
  },
});

