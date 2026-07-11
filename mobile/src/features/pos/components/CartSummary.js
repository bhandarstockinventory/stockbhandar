import React, { useMemo } from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';
import { formatCurrency } from '../utils/cartHelpers';
import Numpad from '../Numpad';

/**
 * CartSummary — Bottom control area with totals, action pills, numpad, and payment button.
 * Extracted from BillingScreen bottomControlArea.
 */
export default function CartSummary({
  grandTotal,
  numpadMode,
  onNumpad,
  onPayment,
  onCustomerPress,
  selectedCustomer,
  checkoutStep,
  selectedItem = null,
  onQuickAmount = null,
  customUnits = [],
  cartDiscount = { type: 'percentage', value: 0 },
  onDiscountPress,
  cartSubtotal = 0,
  localSettings = {},
  onNotePress = null,
  onReprintLast = null,
  lastSaleExists = false,
}) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);


  const showSubtotal = cartDiscount && cartDiscount.value > 0;

  return (
    <View style={styles.container}>
      {showSubtotal && (
        <View style={styles.subtotalRow}>
          <Text style={styles.subtotalLabel}>Subtotal</Text>
          <Text style={styles.subtotalValue}>{formatCurrency(cartSubtotal)}</Text>
        </View>
      )}

      {showSubtotal && (
        <View style={styles.discountRow}>
          <Text style={styles.discountLabel}>
            Discount ({cartDiscount.type === 'percentage' ? `${cartDiscount.value}%` : 'Flat'})
          </Text>
          <Text style={styles.discountValue}>
            -{formatCurrency(cartSubtotal - grandTotal)}
          </Text>
        </View>
      )}

      <View style={styles.totalsRow}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue} accessibilityLabel={`Total amount ${formatCurrency(grandTotal)}`}>
          {formatCurrency(grandTotal)}
        </Text>
      </View>

      <View style={styles.actionPillsRow}>
        <Pressable
          style={styles.actionPill}
          onPress={onCustomerPress}
          accessibilityLabel={selectedCustomer ? `Customer: ${selectedCustomer.name}` : 'Select customer'}
          accessibilityRole="button"
        >
          <Feather
            name="user"
            size={14}
            color={selectedCustomer ? theme.colors.primary : theme.colors.textMuted}
          />
          <Text style={[
            styles.actionPillText,
            selectedCustomer && { color: theme.colors.primary, fontWeight: '700' }
          ]}>
            {selectedCustomer ? selectedCustomer.name : 'Customer'}
          </Text>
        </Pressable>

        <Pressable
          style={[
            styles.actionPill,
            showSubtotal && { borderColor: theme.colors.success, backgroundColor: theme.colors.successLight }
          ]}
          onPress={onDiscountPress}
          accessibilityLabel={showSubtotal ? `Discount applied: ${cartDiscount.value}` : 'Apply discount'}
          accessibilityRole="button"
        >
          <Feather
            name="percent"
            size={14}
            color={showSubtotal ? theme.colors.success : theme.colors.textMuted}
          />
          <Text style={[
            styles.actionPillText,
            showSubtotal && { color: theme.colors.success, fontWeight: '700' }
          ]}>
            {showSubtotal 
              ? `${cartDiscount.type === 'percentage' ? `${cartDiscount.value}%` : `₹${cartDiscount.value}`} Off`
              : 'Discount'
            }
          </Text>
        </Pressable>

        {localSettings.pos_enable_order_notes !== false && (
          <Pressable style={styles.actionPill} onPress={onNotePress} accessibilityLabel="Add order note" accessibilityRole="button">
            <Feather name="edit-3" size={14} color={theme.colors.textMuted} />
            <Text style={styles.actionPillText}>Note</Text>
          </Pressable>
        )}

        {localSettings.pos_enable_quick_custom !== false && (
          <Pressable 
            style={styles.actionPillIcon} 
            onPress={() => onQuickAmount && onQuickAmount()} 
            accessibilityLabel="Quick custom amount" 
            accessibilityRole="button"
          >
            <Feather name="zap" size={16} color={theme.colors.warning} />
          </Pressable>
        )}

        {lastSaleExists && (
          <Pressable 
            style={styles.actionPillIcon} 
            onPress={onReprintLast} 
            accessibilityLabel="Reprint last receipt" 
            accessibilityRole="button"
          >
            <Feather name="printer" size={16} color={theme.colors.primary} />
          </Pressable>
        )}
      </View>


      {checkoutStep !== 'payment' && (
        <View style={styles.numpadWrapper}>
          <Numpad
            mode="register"
            activeMode={numpadMode}
            onKeyPress={onNumpad}
            selectedItem={selectedItem}
            onQuickAmount={onQuickAmount}
            customUnits={customUnits}
          />
        </View>
      )}

      <Pressable
        style={styles.mainPaymentBtn}
        onPress={onPayment}
        accessibilityLabel={`Go to payment. Total: ${formatCurrency(grandTotal)}`}
        accessibilityRole="button"
      >
        <Text style={styles.mainPaymentBtnText}>Payment</Text>
      </Pressable>
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingTop: 8,
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderColor: theme.colors.border,
  },
  subtotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  subtotalLabel: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  subtotalValue: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    fontWeight: '600',
  },
  discountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  discountLabel: {
    fontSize: 14,
    color: theme.colors.success,
  },
  discountValue: {
    fontSize: 14,
    color: theme.colors.success,
    fontWeight: '600',
  },
  totalsRow: {

    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  totalLabel: {
    ...theme.typography.displayMd,
    color: theme.colors.text,
  },
  totalValue: {
    ...theme.typography.displayMd,
    color: theme.colors.text,
    fontWeight: '800',
  },
  actionPillsRow: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 8,
  },
  actionPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: theme.colors.surface,
  },
  actionPillText: {
    fontSize: 13,
    fontWeight: '500',
    color: theme.colors.textSecondary,
  },
  actionPillIcon: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
  },
  numpadWrapper: { marginBottom: 12 },
  mainPaymentBtn: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 14,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    marginBottom: 8,
  },
  mainPaymentBtnText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
});
