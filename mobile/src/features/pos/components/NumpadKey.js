import React, { useRef } from 'react';
import { StyleSheet, Text, Pressable, Animated } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../../context/ThemeContext';

/**
 * NumpadKey — Individual key button for the POS numpad.
 *
 * IMPORTANT: This was extracted from Numpad.js where useRef was being called
 * inside a render callback (renderKey), violating the Rules of Hooks.
 * Each NumpadKey is now its own component with its own hook lifecycle.
 */
export default function NumpadKey({ label, value, keyStyle = {}, textStyle = {}, icon = null, onPress }) {
  const { theme } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress(value);
  };

  return (
    <Animated.View style={[styles.keyWrapper(theme), { transform: [{ scale: scaleAnim }] }]}>
      <Pressable
        style={[styles.key(theme), keyStyle]}
        onPressIn={() => Animated.timing(scaleAnim, { toValue: 0.9, duration: 50, useNativeDriver: true }).start()}
        onPressOut={() => Animated.spring(scaleAnim, { toValue: 1, speed: 50, useNativeDriver: true }).start()}
        onPress={handlePress}
        accessibilityLabel={icon ? label : `${label}`}
        accessibilityRole="button"
      >
        {icon ? (
          <Feather name={icon} size={20} color={textStyle.color || theme.colors.text} />
        ) : (
          <Text style={[styles.keyText(theme), textStyle]}>{label}</Text>
        )}
      </Pressable>
    </Animated.View>
  );
}

// Using function-based styles since we can't use StyleSheet.create with dynamic theme here
const styles = {
  keyWrapper: (theme) => ({
    flex: 1,
    height: 60,
    backgroundColor: theme.colors.surface,
    borderWidth: 0.5,
    borderColor: theme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  }),
  key: (theme) => ({
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
  }),
  keyText: (theme) => ({
    ...theme.typography.body,
    fontWeight: '600',
  }),
};
