import React, { useMemo } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { useTheme } from '../../../context/ThemeContext';

export default function SalesChart({ data = [] }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  // Find max value to scale the bars
  const maxVal = Math.max(...data.map(d => d.daily_total), 1); // Avoid div by zero

  // Take only the last 7 points or spread appropriately to avoid crowding
  const displayData = data.length > 7 ? data.slice(-7) : data;

  if (displayData.length === 0) {
    return (
      <View style={[styles.container, styles.emptyContainer]}>
        <Text style={styles.emptyText}>No sales data available for this period.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sales Trend</Text>
      <View style={styles.chartArea}>
        {displayData.map((item, index) => {
          const heightPercent = (item.daily_total / maxVal) * 100;
          // Format date for display (e.g. "11 Jul" from "2026-07-11")
          const dateObj = new Date(item.date);
          const dateStr = dateObj.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });

          return (
            <View key={index} style={styles.barContainer}>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { height: `${heightPercent}%` }]} />
              </View>
              <Text style={styles.dateLabel} numberOfLines={1}>{dateStr}</Text>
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
    height: 200,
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
    height: 150,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  barContainer: {
    alignItems: 'center',
    flex: 1,
  },
  barTrack: {
    flex: 1,
    width: 20,
    backgroundColor: theme.colors.background,
    borderRadius: 10,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    marginBottom: 8,
  },
  barFill: {
    width: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: 10,
  },
  dateLabel: {
    fontSize: 10,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  }
});
