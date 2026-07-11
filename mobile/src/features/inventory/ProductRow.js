import React, { useMemo } from 'react';
import { StyleSheet, View, Text, Pressable, Image } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../context/ThemeContext';
import { getUnitShortLabel } from '../../utils/unitConversions';

/**
 * ProductRow — Memoized, accessible product list row.
 * 
 * Displays product thumbnail (or image), name, price/unit, status badge,
 * inventory level with color coding, and category (desktop only).
 *
 * @param {object} product - Product data from DB
 * @param {boolean} isSelected - Multi-select state
 * @param {boolean} isDesktop - Desktop layout flag
 * @param {function} onPress - Row press handler
 * @param {function} onLongPress - Long press to start multi-select
 * @param {function} onToggleSelect - Checkbox toggle
 */
const ProductRow = React.memo(function ProductRow({
  product,
  isSelected = false,
  isDesktop = false,
  onPress,
  onLongPress,
  onToggleSelect,
}) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const status = product.status || 'active';
  const category = product.category || 'General';
  const unit = product.unit || 'pcs';
  const unitLabel = unit !== 'pcs' ? `/${getUnitShortLabel(unit)}` : '';
  const isLowStock = product.track_inventory !== 0 && product.stock > 0 && product.stock <= (product.low_stock_threshold || 10);
  const isOutOfStock = product.track_inventory !== 0 && product.stock <= 0;

  const stockText = product.track_inventory === 0
    ? 'Not tracked'
    : `${product.stock} in stock`;

  const statusConfig = {
    active: { bg: theme.colors.successLight, text: theme.colors.success, label: 'Active' },
    draft: { bg: theme.colors.warningLight, text: theme.colors.warning, label: 'Draft' },
    archived: { bg: theme.colors.surfaceSubdued, text: theme.colors.textMuted, label: 'Archived' },
  };
  const statusStyle = statusConfig[status] || statusConfig.active;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onLongPress?.();
      }}
      style={({ pressed }) => [
        styles.row,
        isSelected && styles.rowSelected,
        pressed && styles.rowPressed,
      ]}
      accessibilityLabel={`${product.name}, ${statusStyle.label}, ${stockText}`}
      accessibilityRole="button"
    >
      {/* Checkbox */}
      <Pressable
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onToggleSelect?.();
        }}
        style={styles.checkboxCell}
        accessibilityLabel={isSelected ? 'Deselect product' : 'Select product'}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: isSelected }}
      >
        <View style={[styles.checkbox, isSelected && styles.checkboxChecked]}>
          {isSelected && <Feather name="check" size={12} color="white" />}
        </View>
      </Pressable>

      {/* Product: Thumbnail + Name + Price */}
      <View style={[styles.productCell, { flex: 3 }]}>
        {product.image_uri ? (
          <Image source={{ uri: product.image_uri }} style={styles.productThumb} />
        ) : (
          <View style={styles.productThumbEmpty}>
            <Feather name="image" size={16} color={theme.colors.textMuted} />
          </View>
        )}
        <View style={styles.productNameCol}>
          <Text style={styles.productName} numberOfLines={1}>{product.name}</Text>
          <Text style={styles.productPrice}>
            ₹{parseFloat(product.price).toFixed(2)}{unitLabel}
          </Text>
        </View>
      </View>

      {/* Status Badge */}
      <View style={{ flex: 1, alignItems: 'center' }}>
        <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
          <Text style={[styles.statusText, { color: statusStyle.text }]}>
            {statusStyle.label}
          </Text>
        </View>
      </View>

      {/* Inventory */}
      <View style={{ flex: 1.5 }}>
        <Text style={[
          styles.inventoryText,
          isOutOfStock && styles.inventoryOut,
          isLowStock && styles.inventoryLow,
        ]}>{stockText}</Text>
        {isLowStock && (
          <Text style={styles.lowStockHint}>Low stock</Text>
        )}
      </View>

      {/* Category (desktop only) */}
      {isDesktop && (
        <View style={{ flex: 2 }}>
          <Text style={styles.categoryText} numberOfLines={1}>{category}</Text>
        </View>
      )}
    </Pressable>
  );
});

export default ProductRow;

const createStyles = (theme) => StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderSubdued,
    backgroundColor: theme.colors.surface,
    minHeight: 56,
  },
  rowSelected: { backgroundColor: theme.colors.interactiveLight },
  rowPressed: { backgroundColor: theme.colors.surfaceHovered },
  checkboxCell: { width: 44, alignItems: 'center', justifyContent: 'center' },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
  },
  checkboxChecked: { backgroundColor: theme.colors.interactive, borderColor: theme.colors.interactive },
  productCell: { flexDirection: 'row', alignItems: 'center', paddingRight: 8 },
  productThumb: {
    width: 40,
    height: 40,
    borderRadius: 8,
    marginRight: 12,
    resizeMode: 'cover',
  },
  productThumbEmpty: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: theme.colors.surfaceSubdued,
    borderWidth: 1,
    borderColor: theme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  productNameCol: { flex: 1 },
  productName: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.interactive,
  },
  productPrice: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: theme.borderRadius.pill,
  },
  statusText: { fontSize: 12, fontWeight: '600' },
  inventoryText: { fontSize: 13, color: theme.colors.textSecondary },
  inventoryOut: { color: theme.colors.critical, fontWeight: '600' },
  inventoryLow: { color: theme.colors.warning, fontWeight: '600' },
  lowStockHint: { fontSize: 10, color: theme.colors.warning, marginTop: 1 },
  categoryText: { fontSize: 13, color: theme.colors.interactive },
});
