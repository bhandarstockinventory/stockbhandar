import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { StyleSheet, View, Text, ScrollView, Pressable, Dimensions, RefreshControl } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { analyticsActions } from '../../api/client';

const PERIODS = [
  { key: 'today', label: 'Today' },
  { key: '7d', label: '7 Days' },
  { key: '30d', label: '30 Days' },
  { key: '90d', label: '90 Days' },
  { key: '1y', label: '1 Year' },
];

export default function AnalyticsScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [period, setPeriod] = useState('30d');
  const [salesTrend, setSalesTrend] = useState(null);
  const [categories, setCategories] = useState([]);
  const [profit, setProfit] = useState(null);
  const [gst, setGst] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    try {
      const [trendRes, catRes, profitRes, gstRes] = await Promise.all([
        analyticsActions.salesTrend({ period }),
        analyticsActions.categoryBreakdown({ period }),
        analyticsActions.profitAnalysis({ period }),
        analyticsActions.gstSummary({ period }),
      ]);
      setSalesTrend(trendRes.data);
      setCategories(catRes.data);
      setProfit(profitRes.data);
      setGst(gstRes.data);
    } catch (e) {
      console.error('Analytics fetch error:', e.message);
    }
  }, [period]);

  useEffect(() => {
    setIsLoading(true);
    fetchAll().finally(() => setIsLoading(false));
  }, [fetchAll]);

  const maxRevenue = salesTrend?.trend?.length > 0 
    ? Math.max(...salesTrend.trend.map(d => d.revenue)) 
    : 1;

  const categoryColors = ['#6366f1', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

  return (
    <ScrollView 
      style={styles.container} 
      contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      refreshControl={<RefreshControl refreshing={isLoading} onRefresh={fetchAll} colors={[theme.colors.primary]} />}
    >
      {/* Period Filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
        {PERIODS.map(p => (
          <Pressable 
            key={p.key} 
            style={[styles.filterChip, period === p.key && styles.filterChipActive]}
            onPress={() => setPeriod(p.key)}
          >
            <Text style={[styles.filterText, period === p.key && styles.filterTextActive]}>{p.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Summary Cards */}
      {salesTrend && (
        <View style={styles.summaryGrid}>
          <View style={[styles.summaryCard, { borderLeftColor: theme.colors.success }]}>
            <Feather name="trending-up" size={18} color={theme.colors.success} />
            <Text style={styles.summaryValue}>₹{salesTrend.summary.totalRevenue.toLocaleString('en-IN')}</Text>
            <Text style={styles.summaryLabel}>Revenue</Text>
          </View>
          <View style={[styles.summaryCard, { borderLeftColor: theme.colors.interactive }]}>
            <Feather name="shopping-bag" size={18} color={theme.colors.interactive} />
            <Text style={styles.summaryValue}>{salesTrend.summary.totalOrders}</Text>
            <Text style={styles.summaryLabel}>Orders</Text>
          </View>
          <View style={[styles.summaryCard, { borderLeftColor: theme.colors.warning }]}>
            <Feather name="dollar-sign" size={18} color={theme.colors.warning} />
            <Text style={styles.summaryValue}>₹{salesTrend.summary.avgOrderValue.toLocaleString('en-IN')}</Text>
            <Text style={styles.summaryLabel}>Avg Order</Text>
          </View>
          {profit && (
            <View style={[styles.summaryCard, { borderLeftColor: theme.colors.critical }]}>
              <Feather name="percent" size={18} color={theme.colors.critical} />
              <Text style={styles.summaryValue}>{profit.summary.marginPercent}%</Text>
              <Text style={styles.summaryLabel}>Margin</Text>
            </View>
          )}
        </View>
      )}

      {/* Sales Trend Chart */}
      {salesTrend?.trend?.length > 0 && (
        <View style={styles.chartCard}>
          <Text style={styles.sectionTitle}>Sales Trend</Text>
          <View style={styles.barChart}>
            {salesTrend.trend.slice(-14).map((d, i) => {
              const height = maxRevenue > 0 ? (d.revenue / maxRevenue) * 120 : 0;
              return (
                <View key={i} style={styles.barCol}>
                  <Text style={styles.barValue}>₹{(d.revenue / 1000).toFixed(0)}k</Text>
                  <View style={[styles.bar, { height: Math.max(height, 4), backgroundColor: theme.colors.primary }]} />
                  <Text style={styles.barLabel}>{new Date(d.date).getDate()}</Text>
                </View>
              );
            })}
          </View>
        </View>
      )}

      {/* Category Breakdown */}
      {categories.length > 0 && (
        <View style={styles.chartCard}>
          <Text style={styles.sectionTitle}>Category Breakdown</Text>
          {categories.map((cat, i) => {
            const totalRev = categories.reduce((s, c) => s + c.revenue, 0);
            const pct = totalRev > 0 ? ((cat.revenue / totalRev) * 100).toFixed(1) : 0;
            return (
              <View key={i} style={styles.catRow}>
                <View style={[styles.catDot, { backgroundColor: categoryColors[i % categoryColors.length] }]} />
                <View style={{ flex: 1 }}>
                  <View style={styles.catHeader}>
                    <Text style={styles.catName}>{cat.category}</Text>
                    <Text style={styles.catRevenue}>₹{cat.revenue.toLocaleString('en-IN')}</Text>
                  </View>
                  <View style={styles.catBarBg}>
                    <View style={[styles.catBarFill, { width: `${pct}%`, backgroundColor: categoryColors[i % categoryColors.length] }]} />
                  </View>
                  <Text style={styles.catMeta}>{cat.unitsSold} units • {cat.orders} orders • {pct}%</Text>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* Profit Analysis - Top Products */}
      {profit?.topProducts?.length > 0 && (
        <View style={styles.chartCard}>
          <Text style={styles.sectionTitle}>Top Products by Profit</Text>
          {profit.topProducts.map((p, i) => (
            <View key={i} style={styles.profitRow}>
              <View style={styles.profitRank}>
                <Text style={styles.profitRankText}>#{i + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.profitName} numberOfLines={1}>{p.name}</Text>
                <Text style={styles.profitMeta}>{p.qty} sold • Revenue ₹{p.revenue.toLocaleString('en-IN')}</Text>
              </View>
              <View style={styles.profitRight}>
                <Text style={styles.profitAmount}>₹{p.profit.toLocaleString('en-IN')}</Text>
                <Text style={[styles.profitMargin, { color: p.marginPercent >= 30 ? theme.colors.success : theme.colors.warning }]}>{p.marginPercent}%</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* GST Summary */}
      {gst && (
        <View style={styles.chartCard}>
          <View style={styles.sectionTitleRow}>
            <Text style={styles.sectionTitle}>GST Summary</Text>
            <View style={styles.gstBadge}><Text style={styles.gstBadgeText}>{gst.outward.invoiceCount} invoices</Text></View>
          </View>
          <View style={styles.gstGrid}>
            <View style={styles.gstCell}>
              <Text style={styles.gstLabel}>Taxable Value</Text>
              <Text style={styles.gstValue}>₹{gst.outward.taxableValue.toLocaleString('en-IN')}</Text>
            </View>
            <View style={styles.gstCell}>
              <Text style={styles.gstLabel}>CGST</Text>
              <Text style={[styles.gstValue, { color: '#6366f1' }]}>₹{gst.outward.totalCgst.toLocaleString('en-IN')}</Text>
            </View>
            <View style={styles.gstCell}>
              <Text style={styles.gstLabel}>SGST</Text>
              <Text style={[styles.gstValue, { color: '#8b5cf6' }]}>₹{gst.outward.totalSgst.toLocaleString('en-IN')}</Text>
            </View>
            <View style={styles.gstCell}>
              <Text style={styles.gstLabel}>IGST</Text>
              <Text style={[styles.gstValue, { color: '#ec4899' }]}>₹{gst.outward.totalIgst.toLocaleString('en-IN')}</Text>
            </View>
          </View>

          {gst.byRate.length > 0 && (
            <>
              <Text style={styles.subSection}>By GST Rate</Text>
              {gst.byRate.map((r, i) => (
                <View key={i} style={styles.rateRow}>
                  <Text style={styles.rateLabel}>{r.gstPercent}%</Text>
                  <Text style={styles.rateValue}>₹{r.taxableValue.toLocaleString('en-IN')}</Text>
                  <Text style={styles.rateTax}>Tax: ₹{(r.cgst + r.sgst + r.igst).toLocaleString('en-IN')}</Text>
                </View>
              ))}
            </>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  filterRow: { marginBottom: 16, flexGrow: 0 },
  filterChip: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 24, backgroundColor: theme.colors.surface, marginRight: 8, borderWidth: 1, borderColor: theme.colors.border },
  filterChipActive: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  filterText: { fontSize: 13, fontWeight: '600', color: theme.colors.textMuted },
  filterTextActive: { color: 'white' },

  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  summaryCard: { flex: 1, minWidth: '46%', backgroundColor: theme.colors.surface, borderRadius: 14, padding: 16, borderLeftWidth: 4, borderWidth: 1, borderColor: theme.colors.border },
  summaryValue: { fontSize: 22, fontWeight: '800', color: theme.colors.text, marginTop: 8 },
  summaryLabel: { fontSize: 12, fontWeight: '600', color: theme.colors.textMuted, marginTop: 2 },

  chartCard: { backgroundColor: theme.colors.surface, borderRadius: 16, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: theme.colors.border },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: theme.colors.text, marginBottom: 16 },
  sectionTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },

  barChart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 160 },
  barCol: { alignItems: 'center', flex: 1 },
  barValue: { fontSize: 9, color: theme.colors.textMuted, marginBottom: 4 },
  bar: { width: 14, borderRadius: 4 },
  barLabel: { fontSize: 10, color: theme.colors.textMuted, marginTop: 6 },

  catRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 16, gap: 12 },
  catDot: { width: 12, height: 12, borderRadius: 6, marginTop: 4 },
  catHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  catName: { fontSize: 14, fontWeight: '600', color: theme.colors.text },
  catRevenue: { fontSize: 14, fontWeight: '700', color: theme.colors.text },
  catBarBg: { height: 6, backgroundColor: theme.colors.border, borderRadius: 3, marginTop: 8, overflow: 'hidden' },
  catBarFill: { height: 6, borderRadius: 3 },
  catMeta: { fontSize: 12, color: theme.colors.textMuted, marginTop: 4 },

  profitRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderColor: theme.colors.border + '60', gap: 12 },
  profitRank: { width: 32, height: 32, borderRadius: 10, backgroundColor: theme.colors.primary + '15', justifyContent: 'center', alignItems: 'center' },
  profitRankText: { fontSize: 13, fontWeight: '800', color: theme.colors.primary },
  profitName: { fontSize: 14, fontWeight: '600', color: theme.colors.text },
  profitMeta: { fontSize: 12, color: theme.colors.textMuted, marginTop: 2 },
  profitRight: { alignItems: 'flex-end' },
  profitAmount: { fontSize: 15, fontWeight: '700', color: theme.colors.text },
  profitMargin: { fontSize: 12, fontWeight: '700', marginTop: 2 },

  gstGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  gstCell: { width: '47%', backgroundColor: theme.colors.background, borderRadius: 12, padding: 14 },
  gstLabel: { fontSize: 11, fontWeight: '600', color: theme.colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  gstValue: { fontSize: 18, fontWeight: '800', color: theme.colors.text, marginTop: 6 },
  gstBadge: { backgroundColor: theme.colors.primary + '15', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  gstBadgeText: { fontSize: 12, fontWeight: '700', color: theme.colors.primary },
  subSection: { fontSize: 13, fontWeight: '700', color: theme.colors.textMuted, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
  rateRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderColor: theme.colors.border + '60' },
  rateLabel: { fontSize: 14, fontWeight: '700', color: theme.colors.text, width: 50 },
  rateValue: { fontSize: 14, color: theme.colors.text, flex: 1 },
  rateTax: { fontSize: 13, color: theme.colors.primary, fontWeight: '600' },
});
