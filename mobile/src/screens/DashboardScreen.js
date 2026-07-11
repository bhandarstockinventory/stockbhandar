import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { StyleSheet, ScrollView, View, Text, TouchableOpacity, RefreshControl, useWindowDimensions } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { getDashboardStats, getSalesTrend, getTopProducts, getCategorySales } from '../db/dashboardQueries';

import StatCard from '../features/dashboard/components/StatCard';
import SalesChart from '../features/dashboard/components/SalesChart';
import CategorySalesChart from '../features/dashboard/components/CategorySalesChart';
import TopProductsList from '../features/dashboard/components/TopProductsList';
import SkeletonLoader from '../shared/ui/SkeletonLoader';
import { Feather } from '@expo/vector-icons';

const DATE_RANGES = [
  { label: 'Today', value: 'today' },
  { label: '7 Days', value: '7d' },
  { label: '30 Days', value: '30d' },
];

export default function DashboardScreen({ navigation }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;
  
  const [activeRange, setActiveRange] = useState('today');
  const [stats, setStats] = useState(null);
  const [trendData, setTrendData] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const getDateRange = (range) => {
    const end = new Date();
    const start = new Date();
    
    if (range === 'today') {
      start.setHours(0, 0, 0, 0);
    } else if (range === '7d') {
      start.setDate(start.getDate() - 6);
      start.setHours(0, 0, 0, 0);
    } else if (range === '30d') {
      start.setDate(start.getDate() - 29);
      start.setHours(0, 0, 0, 0);
    }
    
    // SQLite uses ISO strings, so let's use toISOString
    return { startDate: start.toISOString(), endDate: end.toISOString() };
  };

  const fetchDashboardData = useCallback(async () => {
    try {
      const { startDate, endDate } = getDateRange(activeRange);
      
      const [fetchedStats, fetchedTrend, fetchedProducts, fetchedCategory] = await Promise.all([
        getDashboardStats(startDate, endDate),
        getSalesTrend(startDate, endDate),
        getTopProducts(5, startDate, endDate),
        getCategorySales(5, startDate, endDate)
      ]);
      
      setStats(fetchedStats);
      setTrendData(fetchedTrend);
      setTopProducts(fetchedProducts);
      setCategoryData(fetchedCategory);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    }
  }, [activeRange]);

  useEffect(() => {
    setIsLoading(true);
    fetchDashboardData().finally(() => setIsLoading(false));
  }, [fetchDashboardData]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchDashboardData();
    setIsRefreshing(false);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, isDesktop && { maxWidth: 800, alignSelf: 'center' }]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} colors={[theme.colors.primary]} />}
      >
        {/* Header & Date Range Picker */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Overview</Text>
          <View style={styles.rangeSelector}>
            {DATE_RANGES.map((range) => {
              const isActive = activeRange === range.value;
              return (
                <TouchableOpacity 
                  key={range.value} 
                  style={[styles.rangeButton, isActive && styles.rangeButtonActive]}
                  onPress={() => setActiveRange(range.value)}
                >
                  <Text style={[styles.rangeButtonText, isActive && styles.rangeButtonTextActive]}>
                    {range.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {isLoading && !isRefreshing ? (
          <SkeletonLoader count={4} />
        ) : stats ? (
          <>
            <View style={styles.grid}>
              <View style={styles.row}>
                <StatCard 
                  index={0} 
                  title="Total Sales" 
                  value={`₹${stats.totalSales.toLocaleString()}`} 
                  iconName="dollar-sign" 
                  style={styles.cardSpacing}
                />
                <StatCard 
                  index={1} 
                  title="Total Profit" 
                  value={`₹${stats.totalProfit.toLocaleString()}`} 
                  iconName="pie-chart" 
                />
              </View>
              <View style={[styles.row, { marginTop: 12 }]}>
                <StatCard 
                  index={2} 
                  title="Total Orders" 
                  value={stats.totalOrders.toString()} 
                  iconName="shopping-bag" 
                  style={styles.cardSpacing}
                />
                <StatCard 
                  index={3} 
                  title="Low Stock" 
                  value={stats.lowStockCount.toString()} 
                  iconName="alert-triangle" 
                  isPositive={stats.lowStockCount === 0}
                  trend={stats.lowStockCount > 0 ? 'Needs restock' : 'All good'}
                />
              </View>
            </View>

            <SalesChart data={trendData} />
            
            <CategorySalesChart data={categoryData} />
            
            <TopProductsList products={topProducts} />
            
            <TouchableOpacity 
              style={styles.recentOrdersButton}
              onPress={() => navigation.navigate('RecentOrders')}
            >
              <Text style={styles.recentOrdersText}>View Recent Orders</Text>
              <Feather name="chevron-right" size={16} color={theme.colors.primary} />
            </TouchableOpacity>
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  scrollContent: { padding: 16, paddingBottom: 40, width: '100%' },
  
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: {
    ...theme.typography.headingXl,
  },
  rangeSelector: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.full,
    padding: 4,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  rangeButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: theme.borderRadius.full,
  },
  rangeButtonActive: {
    backgroundColor: theme.colors.primary,
  },
  rangeButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  rangeButtonTextActive: {
    color: '#FFF',
  },

  grid: { marginBottom: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  cardSpacing: { marginRight: 12 },
  recentOrdersButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surface,
    padding: 16,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.card,
    marginTop: 16,
  },
  recentOrdersText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.primary,
    marginRight: 4,
  },
});
