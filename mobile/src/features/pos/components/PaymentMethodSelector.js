import React, { useMemo } from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';

/**
 * PaymentMethodSelector — Payment method selection list (Cash, Card, Customer Account).
 * Extracted from BillingScreen payment selection view.
 */

const BASE_PAYMENT_METHODS = [
  { key: 'Cash', icon: 'dollar-sign' },
  { key: 'UPI', icon: 'smartphone' },
  { key: 'Card', icon: 'credit-card' },
  { key: 'Customer Account', icon: 'user' },
];

export default function PaymentMethodSelector({ paymentMethod, onSelect, localSettings = {} }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const PAYMENT_METHODS = useMemo(() => {
    const methods = [...BASE_PAYMENT_METHODS];
    if (localSettings.pos_enable_split_payment) {
      methods.push({ key: 'Split', icon: 'pie-chart' });
    }
    return methods;
  }, [localSettings.pos_enable_split_payment]);

  return (
    <View style={styles.container}>
      {PAYMENT_METHODS.map(method => {
        const isActive = paymentMethod === method.key;
        return (
          <Pressable
            key={method.key}
            style={[styles.row, isActive && styles.rowActive]}
            onPress={() => onSelect(method.key)}
            accessibilityRole="radio"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={`Select ${method.key} payment`}
          >
            <Feather
              name={method.icon}
              size={20}
              color={isActive ? theme.colors.primary : theme.colors.text}
              style={styles.icon}
            />
            <Text style={[styles.text, isActive && styles.textActive]}>
              {method.key}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    marginBottom: 8,
  },
  rowActive: {
    backgroundColor: theme.colors.primaryLight,
    borderColor: theme.colors.primary,
  },
  icon: { marginRight: 14 },
  text: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
  },
  textActive: {
    color: theme.colors.primary,
  },
});
