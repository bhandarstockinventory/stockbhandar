import React, { useMemo } from 'react';
import { StyleSheet, View, Text, Image } from 'react-native';
import { useTheme } from '../../../context/ThemeContext';

export default function TopProductsList({ products = [] }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  if (products.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Top Products</Text>
      
      <View style={styles.list}>
        {products.map((p, index) => (
          <View key={p.id} style={[styles.listItem, index === products.length - 1 && styles.lastItem]}>
            <View style={styles.rankBadge}>
              <Text style={styles.rankText}>{index + 1}</Text>
            </View>
            
            <View style={styles.itemInfo}>
              <Text style={styles.itemName} numberOfLines={1}>{p.name}</Text>
              <Text style={styles.itemMeta}>{p.total_sold} units sold</Text>
            </View>
            
            <Text style={styles.itemRevenue}>
              ₹{parseFloat(p.total_revenue || 0).toLocaleString()}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: {
    marginTop: 16,
  },
  title: {
    ...theme.typography.headingMd,
    marginBottom: 12,
    marginLeft: 4,
  },
  list: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.card,
    overflow: 'hidden',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderSubdued,
  },
  lastItem: {
    borderBottomWidth: 0,
  },
  rankBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  rankText: {
    color: theme.colors.textSecondary,
    fontWeight: '700',
    fontSize: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text,
    marginBottom: 2,
  },
  itemMeta: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  itemRevenue: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
  },
});
