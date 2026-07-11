import React, { useState, useEffect, useMemo } from 'react';
import { StyleSheet, View, Text, Pressable, Modal, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';
import { formatCurrency } from '../utils/cartHelpers';

export default function DiscountModal({ visible, onClose, onApply, currentDiscount, cartSubtotal }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [type, setType] = useState('percentage'); // 'percentage' | 'fixed'
  const [value, setValue] = useState('');

  useEffect(() => {
    if (visible) {
      setType(currentDiscount?.type || 'percentage');
      setValue(currentDiscount?.value ? String(currentDiscount.value) : '');
    }
  }, [visible, currentDiscount]);

  const calculatedDiscountAmount = useMemo(() => {
    const val = parseFloat(value) || 0;
    if (type === 'percentage') {
      return cartSubtotal * (val / 100);
    }
    return val;
  }, [type, value, cartSubtotal]);

  const handleApply = () => {
    const val = parseFloat(value) || 0;
    onApply(type, val);
    onClose();
  };

  const handleClear = () => {
    onApply('percentage', 0);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardAvoid}
        >
          <View style={styles.container}>
            <View style={styles.header}>
              <Text style={styles.title}>Apply Cart Discount</Text>
              <Pressable onPress={onClose} hitSlop={8}>
                <Feather name="x" size={20} color={theme.colors.textMuted} />
              </Pressable>
            </View>

            <Text style={styles.subtotalLabel}>
              Cart Subtotal: <Text style={styles.subtotalValue}>{formatCurrency(cartSubtotal)}</Text>
            </Text>

            {/* Selector for % vs ₹ */}
            <View style={styles.typeSelectorRow}>
              <Pressable
                style={[styles.typeBtn, type === 'percentage' && styles.typeBtnActive]}
                onPress={() => setType('percentage')}
              >
                <Text style={[styles.typeBtnText, type === 'percentage' && styles.typeBtnTextActive]}>
                  Percentage (%)
                </Text>
              </Pressable>
              <Pressable
                style={[styles.typeBtn, type === 'fixed' && styles.typeBtnActive]}
                onPress={() => setType('fixed')}
              >
                <Text style={[styles.typeBtnText, type === 'fixed' && styles.typeBtnTextActive]}>
                  Fixed Value (₹)
                </Text>
              </Pressable>
            </View>

            {/* Input field */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputPrefix}>
                {type === 'percentage' ? '%' : '₹'}
              </Text>
              <TextInput
                style={styles.input}
                placeholder="0.00"
                placeholderTextColor={theme.colors.textMuted}
                keyboardType="numeric"
                value={value}
                onChangeText={setValue}
                autoFocus
                selectTextOnFocus
              />
            </View>

            {/* Summary preview */}
            {calculatedDiscountAmount > 0 && (
              <View style={styles.summaryBox}>
                <Text style={styles.summaryText}>
                  Total Discount Amount: <Text style={styles.summaryAmount}>-{formatCurrency(calculatedDiscountAmount)}</Text>
                </Text>
                <Text style={styles.summaryText}>
                  New Total: <Text style={styles.summaryNewTotal}>{formatCurrency(Math.max(0, cartSubtotal - calculatedDiscountAmount))}</Text>
                </Text>
              </View>
            )}

            {/* Actions */}
            <View style={styles.actionRow}>
              {currentDiscount?.value > 0 && (
                <Pressable style={styles.clearBtn} onPress={handleClear}>
                  <Text style={styles.clearBtnText}>Remove</Text>
                </Pressable>
              )}
              <Pressable style={styles.cancelBtn} onPress={onClose}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.applyBtn} onPress={handleApply}>
                <Text style={styles.applyBtnText}>Apply</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const createStyles = (theme) => StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  keyboardAvoid: {
    width: '90%',
    maxWidth: 400,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '100%',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: 20,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.medium,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    ...theme.typography.headingMd,
    color: theme.colors.text,
    fontWeight: '700',
  },
  subtotalLabel: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 16,
  },
  subtotalValue: {
    fontWeight: '700',
    color: theme.colors.text,
  },
  typeSelectorRow: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    padding: 4,
    marginBottom: 16,
  },
  typeBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: theme.borderRadius.sm,
  },
  typeBtnActive: {
    backgroundColor: theme.colors.surface,
    ...theme.shadows.card,
  },
  typeBtnText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  typeBtnTextActive: {
    color: theme.colors.primary,
    fontWeight: '700',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: 12,
    height: 52,
    backgroundColor: theme.colors.background,
    marginBottom: 16,
  },
  inputPrefix: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    marginRight: 8,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 18,
    color: theme.colors.text,
    fontWeight: '600',
  },
  summaryBox: {
    backgroundColor: theme.colors.successLight,
    padding: 12,
    borderRadius: theme.borderRadius.md,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: theme.colors.success + '20',
  },
  summaryText: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  summaryAmount: {
    color: theme.colors.success,
    fontWeight: '700',
  },
  summaryNewTotal: {
    color: theme.colors.text,
    fontWeight: '800',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  cancelBtn: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
  },
  cancelBtnText: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  clearBtn: {
    marginRight: 'auto',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    backgroundColor: theme.colors.criticalLight,
  },
  clearBtnText: {
    color: theme.colors.critical,
    fontSize: 14,
    fontWeight: '600',
  },
  applyBtn: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    ...theme.shadows.card,
  },
  applyBtnText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '700',
  },
});
