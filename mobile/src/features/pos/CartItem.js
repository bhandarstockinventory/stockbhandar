import React, { useRef, useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View, Pressable, Animated, ScrollView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import { useTheme } from '../../context/ThemeContext';
import { formatCartItemQty, formatCartItemPrice } from './utils/cartHelpers';
import { getCompatibleUnits, getQuickSelectOptions, getUnitShortLabel } from '../../utils/unitConversions';

/**
 * Cart row for Billing Screen — Shopify POS style.
 * v2: Added unit selector for loose items and quick-select amount chips.
 */
export default function CartItem({
  item,
  isSelected,
  onSelect,
  onUpdateQuantity,
  onRemove,
  onChangeUnit,
  onQuickAmount,
  customUnits = [],
  numpadMode = 'qty',
}) {

  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { name, price, quantity, _localTotal, discountPercent, allowFractions, inputUnit, priceUnit } = item;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [showUnitPicker, setShowUnitPicker] = useState(false);

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
  }, []);

  const formattedTotal = `₹${parseFloat(_localTotal).toFixed(2)}`;
  const effectiveInputUnit = inputUnit || item.unit || 'pcs';
  const effectivePriceUnit = priceUnit || item.unit || 'pcs';
  const isLooseItem = allowFractions && effectivePriceUnit !== 'pcs';
  const unitLabel = getUnitShortLabel(effectiveInputUnit, customUnits);
  const compatibleUnits = useMemo(
    () => isLooseItem ? getCompatibleUnits(effectivePriceUnit, customUnits) : [],
    [isLooseItem, effectivePriceUnit, customUnits]
  );
  const quickOptions = useMemo(
    () => isLooseItem ? getQuickSelectOptions(effectivePriceUnit, customUnits) : [],
    [isLooseItem, effectivePriceUnit, customUnits]
  );

  const renderRightActions = () => (
    <Pressable
      style={styles.swipeDeleteBtn}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        onRemove();
      }}
    >
      <Feather name="trash-2" size={16} color="#fff" />
      <Text style={styles.swipeDeleteText}>Delete</Text>
    </Pressable>
  );

  return (
    <Swipeable renderRightActions={renderRightActions} friction={1.5} rightThreshold={40}>
      <Pressable onPress={onSelect}>
        <Animated.View style={[
          styles.container,
          { opacity: fadeAnim },
          isSelected && styles.containerSelected
        ]}>
          <View style={styles.lineNumber}>
            <Text style={styles.lineNumberText}>{item.index}</Text>
          </View>

          <View style={styles.infoContainer}>
            <Text style={styles.name} numberOfLines={1}>{name}</Text>
            <View style={styles.metaRow}>
              <Text style={[
                styles.price,
                isSelected && numpadMode === 'price' && styles.priceSelected
              ]}>
                {formatCartItemPrice(item, customUnits)}
              </Text>
              {(discountPercent > 0 || (isSelected && numpadMode === 'disc')) && (
                <View style={[
                  styles.discountBadge,
                  isSelected && numpadMode === 'disc' && styles.discountBadgeSelected
                ]}>
                  <Text style={[
                    styles.discountBadgeText,
                    isSelected && numpadMode === 'disc' && { color: 'white', fontWeight: 'bold' }
                  ]}>
                    -{discountPercent}%
                  </Text>
                </View>
              )}
            </View>

          </View>

          {/* Quantity controller with unit */}
          <View style={styles.qtyContainer}>
            <Pressable
              style={styles.qtyBtn}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                if (quantity > 1 || (isLooseItem && quantity > 0)) {
                  const step = isLooseItem ? 0.1 : 1;
                  const newQty = Math.max(0, parseFloat((quantity - step).toFixed(4)));
                  if (newQty <= 0) onRemove();
                  else onUpdateQuantity(newQty);
                } else {
                  onRemove();
                }
              }}
              hitSlop={6}
            >
              <Feather name="minus" size={12} color={theme.colors.textSecondary} />
            </Pressable>

            <View style={[
              styles.qtyTextWrap,
              isSelected && numpadMode === 'qty' && styles.qtyTextWrapSelected
            ]}>
              <Text style={styles.qtyText}>
                {formatCartItemQty(item, customUnits)}
              </Text>
            </View>


            <Pressable
              style={styles.qtyBtn}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                const step = isLooseItem ? 0.1 : 1;
                onUpdateQuantity(parseFloat((quantity + step).toFixed(4)));
              }}
              hitSlop={6}
            >
              <Feather name="plus" size={12} color={theme.colors.textSecondary} />
            </Pressable>

            {/* Unit toggle for loose items */}
            {isLooseItem && compatibleUnits.length > 1 && (
              <Pressable
                style={styles.unitToggle}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setShowUnitPicker(!showUnitPicker);
                }}
                hitSlop={4}
              >
                <Text style={styles.unitToggleText}>{unitLabel}</Text>
                <Feather name="chevron-down" size={10} color={theme.colors.primary} />
              </Pressable>
            )}
          </View>

          <Text style={styles.total}>{formattedTotal}</Text>

          <Pressable
            style={styles.removeBtn}
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onRemove(); }}
            hitSlop={8}
          >
            <Feather name="x" size={14} color={theme.colors.textMuted} />
          </Pressable>
        </Animated.View>

        {/* Expanded: Unit picker + Quick amount chips */}
        {isSelected && isLooseItem && (
          <View style={styles.loosePanel}>
            {/* Unit selector chips */}
            {showUnitPicker && (
              <View style={styles.unitPickerRow}>
                <Text style={styles.unitPickerLabel}>Unit:</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                  {compatibleUnits.map(u => {
                    const isActive = u.key === effectiveInputUnit;
                    return (
                      <Pressable
                        key={u.key}
                        style={[styles.unitChip, isActive && styles.unitChipActive]}
                        onPress={() => {
                          if (onChangeUnit) onChangeUnit(item.id, u.key);
                          setShowUnitPicker(false);
                        }}
                      >
                        <Text style={[styles.unitChipText, isActive && styles.unitChipTextActive]}>
                          {u.short}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            )}

            {/* Quick amount buttons */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickRow}>
              {quickOptions.map((opt, idx) => (
                <Pressable
                  key={idx}
                  style={styles.quickChip}
                  onPress={() => {
                    if (onQuickAmount) onQuickAmount(item.id, opt.qty, opt.unit);
                  }}
                >
                  <Text style={styles.quickChipText}>{opt.label}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}
      </Pressable>
    </Swipeable>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: {
    backgroundColor: theme.colors.surface,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: theme.borderRadius.md,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: 'transparent',
    flexDirection: 'row',
    alignItems: 'center',
  },
  containerSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
  },
  lineNumber: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: theme.colors.surfaceSubdued,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  lineNumberText: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.colors.textSecondary,
  },
  infoContainer: {
    flex: 1,
    marginRight: 12,
  },
  name: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text,
    marginBottom: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  price: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  discountBadge: {
    backgroundColor: theme.colors.successLight,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
  },
  discountBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: theme.colors.success,
  },
  qtyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surfaceSubdued,
    borderRadius: theme.borderRadius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 2,
    marginRight: 8,
  },
  qtyBtn: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: theme.borderRadius.sm,
  },
  qtyTextWrap: {
    paddingHorizontal: 4,
    minWidth: 28,
    alignItems: 'center',
    borderRadius: 3,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  qtyTextWrapSelected: {
    backgroundColor: theme.colors.interactiveLight,
    borderColor: theme.colors.interactive,
  },
  qtyText: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.text,
    textAlign: 'center',
  },
  priceSelected: {
    color: theme.colors.decorativePurple,
    fontWeight: '700',
    backgroundColor: theme.colors.highlightLight,
    paddingHorizontal: 4,
    borderRadius: 3,
  },
  discountBadgeSelected: {
    backgroundColor: theme.colors.success,
    borderColor: theme.colors.successPressed,
  },

  unitToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 2,
    borderLeftWidth: 1,
    borderLeftColor: theme.colors.border,
    gap: 2,
  },
  unitToggleText: {
    fontSize: 11,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  total: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.text,
    marginRight: 8,
  },
  removeBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.surfaceSubdued,
    justifyContent: 'center',
    alignItems: 'center',
  },
  swipeDeleteBtn: {
    backgroundColor: theme.colors.danger || '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    height: '100%',
    borderRadius: theme.borderRadius.md,
    marginBottom: 4,
    marginLeft: 8,
  },
  swipeDeleteText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },

  // ─── Loose Item Panel ───
  loosePanel: {
    backgroundColor: theme.colors.surfaceSubdued,
    borderRadius: theme.borderRadius.sm,
    marginBottom: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: -2,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderTopWidth: 0,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
  },
  unitPickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  unitPickerLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: theme.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  unitChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: theme.borderRadius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  unitChipActive: {
    backgroundColor: theme.colors.primaryLight,
    borderColor: theme.colors.primary,
  },
  unitChipText: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.textSecondary,
  },
  unitChipTextActive: {
    color: theme.colors.primary,
    fontWeight: '700',
  },
  quickRow: {
    gap: 6,
    paddingVertical: 2,
  },
  quickChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: theme.borderRadius.pill,
    backgroundColor: theme.colors.interactiveLight,
    borderWidth: 1,
    borderColor: theme.colors.interactive + '30',
  },
  quickChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.interactive,
  },
});
