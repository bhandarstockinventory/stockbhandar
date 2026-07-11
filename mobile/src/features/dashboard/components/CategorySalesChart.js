import React, { useMemo } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { useTheme } from '../../../context/ThemeContext';

export default function CategorySalesChart({ data = [] }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const maxVal = Math.max(...data.map(d => d.total_revenue), 1);

  if (data.length === 0) {
    return (
      <View style={[styles.container, styles.emptyContainer]}>
        <Text style={styles.emptyText}>No category data available.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sales by Category</Text>
      <View style={styles.chartArea}>
        {data.map((item, index) => {
          const widthPercent = (item.total_revenue / maxVal) * 100;
          return (
            <View key={index} style={styles.barRow}>
              <View style={styles.labelContainer}>
                <Text style={styles.categoryLabel} numberOfLines={1}>{item.category}</Text>
                <Text style={styles.revenueLabel}>₹{parseFloat(item.total_revenue).toLocaleString()}</Text>
              </View>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: `${widthPercent}%` }]} />
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.card,
    marginTop: 16,
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    height: 150,
  },
  emptyText: {
    color: theme.colors.textSecondary,
    fontSize: 14,
  },
  title: {
    ...theme.typography.headingMd,
    marginBottom: 16,
  },
  chartArea: {
    flexDirection: 'column',
  },
  barRow: {
    marginBottom: 12,
  },
  labelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  categoryLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: theme.colors.text,
    flex: 1,
  },
  revenueLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  barTrack: {
    height: 8,
    backgroundColor: theme.colors.background,
    borderRadius: 4,
    overflow: 'hidden',
    width: '100%',
  },
  barFill: {
    height: '100%',
    backgroundColor: theme.colors.highlight,
    borderRadius: 4,
  },
});
