import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useModules } from '../hooks/useModules';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

export default function ModuleGate({ moduleKey, children, fallback }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { isEnabled } = useModules();

  if (isEnabled(moduleKey)) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  // Default locked state
  return (
    <View style={styles.lockedContainer}>
      <Feather name="lock" size={24} color={theme.colors.textMuted} />
      <Text style={styles.lockedText}>This feature is restricted by your subscription plan.</Text>
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  lockedContainer: {
    padding: 24,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
  },
  lockedText: {
    marginTop: 8,
    fontSize: 14,
    color: theme.colors.textMuted,
    textAlign: 'center',
  }
});
