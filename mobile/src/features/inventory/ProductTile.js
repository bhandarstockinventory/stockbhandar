import React, { useRef, useMemo } from 'react';
import { StyleSheet, Text, View, Pressable, Animated, useWindowDimensions } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../context/ThemeContext';

/**
 * Product tile — Shopify-style.
 * Mobile: Full-width list rows matching Shopify admin Products list.
 * Desktop: Card tiles for the POS catalog grid.
 */

const getProductInitialsAndColor = (name, category = 'General') => {
  if (!name) return { initials: 'P', bgColor: '#6E7681' };

  const words = name.trim().split(/\s+/);
  let initials = '';
  if (words.length >= 2) {
    initials = (words[0][0] + words[1][0]).toUpperCase();
  } else if (words[0].length >= 2) {
    initials = words[0].substring(0, 2).toUpperCase();
  } else {
    initials = words[0][0].toUpperCase();
  }

  // Curated premium HSL-aligned color palette
  const colors = [
    '#2E7D32', // Emerald Green
    '#1976D2', // Ocean Blue
    '#7B1FA2', // Royal Purple
    '#C2185B', // Premium Rose
    '#F57C00', // Amber Orange
    '#0097A7', // Teal Blue
    '#5D4037', // Earth Brown
    '#455A64', // Blue Grey
  ];

  let hash = 0;
  const key = name + category;
  for (let i = 0; i < key.length; i++) {
    hash = key.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % colors.length;
  
  return { initials, bgColor: colors[index] };
};

export default function ProductTile({ product, cartQty = 0, onPress }) {

  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.timing(scaleAnim, { toValue: 0.97, useNativeDriver: true, duration: 80 }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 20, bounciness: 4 }).start();
  };
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress(product);
  };

  const isLowStock = product.stock <= (product.low_stock_threshold || 10);
  const isOutOfStock = product.stock <= 0;

  const productInfo = useMemo(
    () => getProductInitialsAndColor(product.name, product.category),
    [product.name, product.category]
  );

  // ─── Mobile: Shopify-style full-width product row ───
  if (isMobile) {
    return (
      <Pressable
        style={({ pressed }) => [styles.mRow, pressed && styles.mRowPressed]}
        onPress={handlePress}
      >
        {/* Product Image / Placeholder */}
        <View style={styles.mThumb}>
          {product.image_uri ? (
            <Feather name="image" size={20} color={theme.colors.textMuted} />
          ) : (
            <View style={[styles.avatarContainer, { backgroundColor: productInfo.bgColor }]}>
              <Text style={styles.avatarText}>{productInfo.initials}</Text>
            </View>
          )}
          {cartQty > 0 && (
            <View style={styles.mCartBadge}>
              <Text style={styles.mCartBadgeText}>{cartQty}</Text>
            </View>
          )}
        </View>


        {/* Product Info */}
        <View style={styles.mInfo}>
          <Text style={styles.mName} numberOfLines={1}>{product.name}</Text>
          <Text style={styles.mPrice}>₹{parseFloat(product.price).toFixed(2)}</Text>
        </View>

        {/* Status Badge — like Shopify's "Active" pill */}
        <View style={[styles.mStatusBadge, isOutOfStock && styles.mStatusDraft]}>
          <Text style={[styles.mStatusText, isOutOfStock && styles.mStatusTextDraft]}>
            {isOutOfStock ? 'Out' : 'Active'}
          </Text>
        </View>

        {/* Inventory Count */}
        <Text style={[styles.mStock, isLowStock && styles.mStockLow, isOutOfStock && styles.mStockOut]}>
          {product.stock} in stock
        </Text>
      </Pressable>
    );
  }

  // ─── Desktop: Card tile ───
  return (
    <Animated.View style={[styles.dWrapper, { transform: [{ scale: scaleAnim }] }]}>
      <Pressable
        style={styles.dContainer}
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <View style={styles.dImageArea}>
          {product.image_uri ? (
            <Feather name="package" size={28} color={theme.colors.textMuted} />
          ) : (
            <View style={[styles.avatarContainerD, { backgroundColor: productInfo.bgColor }]}>
              <Text style={styles.avatarTextD}>{productInfo.initials}</Text>
            </View>
          )}
          {cartQty > 0 && (
            <View style={styles.dCartBadge}>
              <Text style={styles.dCartBadgeText}>{cartQty}</Text>
            </View>
          )}
        </View>

        <View style={styles.dInfo}>
          <Text style={styles.dName} numberOfLines={2}>{product.name}</Text>
          <View style={styles.dRow}>
            <Text style={styles.dPrice}>₹{parseFloat(product.price).toFixed(2)}</Text>
            <View style={[styles.dStockBadge, isLowStock && styles.dStockBadgeLow]}>
              <Text style={[styles.dStockText, isLowStock && styles.dStockTextLow]}>
                {product.stock}
              </Text>
            </View>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  // ═══ Mobile — Shopify Admin Product List Row ═══
  mRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderSubdued,
    minHeight: 64,
  },
  mRowPressed: {
    backgroundColor: theme.colors.surfaceHovered,
  },

  // Square product thumbnail (like Shopify's product images)
  mThumb: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: theme.colors.surfaceSubdued,
    borderWidth: 1,
    borderColor: theme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  mCartBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  mCartBadgeText: {
    color: 'white',
    fontSize: 11,
    fontWeight: '700',
  },
  avatarContainer: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 6,
  },
  avatarText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '800',
  },


  // Product name + price
  mInfo: {
    flex: 1,
    marginRight: 12,
  },
  mName: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text,
    marginBottom: 2,
  },
  mPrice: {
    fontSize: 13,
    fontWeight: '400',
    color: theme.colors.textSecondary,
  },

  // Status badge — green "Active" or grey "Out"
  mStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 9999,
    backgroundColor: '#C8E6C9',
    marginRight: 12,
  },
  mStatusDraft: {
    backgroundColor: '#F5F5F5',
  },
  mStatusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2E7D32',
  },
  mStatusTextDraft: {
    color: theme.colors.textSecondary,
  },

  // Inventory text
  mStock: {
    fontSize: 13,
    fontWeight: '400',
    color: theme.colors.textSecondary,
    minWidth: 60,
    textAlign: 'right',
  },
  mStockLow: {
    color: theme.colors.warning,
  },
  mStockOut: {
    color: theme.colors.critical,
  },

  // ═══ Desktop — Card Tile ═══
  dWrapper: {
    width: '31%',
    minWidth: 140,
    maxWidth: 220,
    marginHorizontal: '1%',
    marginBottom: 12,
  },
  dContainer: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    ...theme.shadows.card,
    overflow: 'hidden',
    height: 170,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  dImageArea: {
    flex: 1,
    backgroundColor: theme.colors.surfaceSubdued,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  dInfo: {
    padding: 8,
    height: 64,
    justifyContent: 'space-between',
  },
  dName: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    lineHeight: 18,
  },
  avatarContainerD: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarTextD: {
    color: 'white',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.5,
  },

  dRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  dPrice: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.text,
  },
  dStockBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    backgroundColor: theme.colors.successLight,
  },
  dStockBadgeLow: {
    backgroundColor: theme.colors.criticalLight,
  },
  dStockText: {
    fontSize: 10,
    fontWeight: '700',
    color: theme.colors.success,
  },
  dStockTextLow: {
    color: theme.colors.critical,
  },
  dCartBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: theme.colors.text,
    borderTopLeftRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  dCartBadgeText: {
    color: 'white',
    fontSize: 11,
    fontWeight: '800',
  },
});

