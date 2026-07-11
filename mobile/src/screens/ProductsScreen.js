import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { StyleSheet, View, Text, FlatList, TextInput, Pressable, RefreshControl, Alert, useWindowDimensions, ScrollView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { getProducts, getProductCounts, deleteProducts, bulkUpdateStatus, searchProducts } from '../db/productQueries';
import { enqueueAction } from '../services/syncService';
import { exportActions } from '../api/client';
import { useTheme } from '../context/ThemeContext';
import SkeletonLoader from '../shared/ui/SkeletonLoader';
import EmptyState from '../shared/ui/EmptyState';
import ProductRow from '../features/inventory/ProductRow';
import useDebounce from '../hooks/useDebounce';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import * as Print from 'expo-print';
import * as WebBrowser from 'expo-web-browser';

const SORT_OPTIONS = [
  { key: 'name', label: 'Name' },
  { key: 'price', label: 'Price' },
  { key: 'stock', label: 'Stock' },
  { key: 'updated_at', label: 'Last Updated' },
];

export default function ProductsScreen({ navigation }) {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;
  const styles = useMemo(() => createStyles(theme, isDesktop), [theme, isDesktop]);

  const [products, setProducts] = useState([]);
  const [counts, setCounts] = useState({ total: 0, active: 0, draft: 0, archived: 0, low_stock: 0, out_of_stock: 0 });
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('ASC');
  const [showSortMenu, setShowSortMenu] = useState(false);
  const isMultiselect = selectedIds.size > 0;

  const debouncedSearch = useDebounce(searchQuery, 300);

  const fetchData = useCallback(async () => {
    try {
      const filters = {
        status: activeTab,
        sortBy,
        sortOrder,
      };

      let localProducts;
      if (debouncedSearch) {
        localProducts = await searchProducts(debouncedSearch, filters);
      } else {
        localProducts = await getProducts(filters);
      }
      setProducts(localProducts);

      const productCounts = await getProductCounts();
      setCounts(productCounts);
    } catch (e) {
      console.error('Failed to fetch products:', e);
    }
  }, [activeTab, sortBy, sortOrder, debouncedSearch]);

  useEffect(() => {
    fetchData().finally(() => setIsLoading(false));
    const unsub = navigation.addListener('focus', () => fetchData());
    return unsub;
  }, [fetchData, navigation]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchData();
    setIsRefreshing(false);
  };

  // ─── Selection ───
  const toggleSelect = (id) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedIds(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  };

  const selectAll = () => {
    if (selectedIds.size === products.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(products.map(p => p.id)));
  };

  const clearSelection = () => setSelectedIds(new Set());

  // ─── Bulk Operations ───
  const handleBulkDelete = () => {
    Alert.alert('Delete Products', `Delete ${selectedIds.size} product(s)? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        setIsLoading(true);
        try {
          const ids = Array.from(selectedIds);
          await deleteProducts(ids);
          for (const id of ids) await enqueueAction('update_product', { id, is_deleted: true });
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          setSelectedIds(new Set());
          await fetchData();
        } catch (e) { Alert.alert('Error', 'Failed to delete products.'); }
        finally { setIsLoading(false); }
      }},
    ]);
  };

  const handleBulkStatusChange = (newStatus) => {
    Alert.alert(
      `Mark as ${newStatus}`,
      `Change ${selectedIds.size} product(s) to "${newStatus}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm', onPress: async () => {
          setIsLoading(true);
          try {
            const ids = Array.from(selectedIds);
            await bulkUpdateStatus(ids, newStatus);
            for (const id of ids) await enqueueAction('update_product', { id, status: newStatus });
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setSelectedIds(new Set());
            await fetchData();
          } catch (e) { Alert.alert('Error', 'Failed to update status.'); }
          finally { setIsLoading(false); }
        }},
      ]
    );
  };

  const handlePrintBarcodes = async () => {
    if (selectedIds.size === 0) return;
    setIsLoading(true);
    try {
      const ids = Array.from(selectedIds);
      const res = await exportActions.barcodeLabels({ productIds: ids });
      await Print.printAsync({ html: res.data });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e) {
      Alert.alert('Error', 'Failed to generate barcode labels.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleProductPress = (product) => {
    if (isMultiselect) toggleSelect(product.id);
    else navigation.navigate('AddProduct', { productId: product.id });
  };

  const handleExportCSV = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const token = await AsyncStorage.getItem('userToken');
      const url = exportActions.inventoryCSV();
      const separator = url.includes('?') ? '&' : '?';
      await WebBrowser.openBrowserAsync(`${url}${separator}token=${token}`);
    } catch (e) {
      Alert.alert('Error', 'Failed to start export: ' + e.message);
    }
  };

  const handleImport = () => {
    Alert.alert(
      'Import Products',
      'XLSX import is coming soon! You can currently add products manually or via the API.',
      [{ text: 'OK' }]
    );
  };

  const toggleSort = (key) => {
    if (sortBy === key) {
      setSortOrder(prev => prev === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortBy(key);
      setSortOrder('ASC');
    }
    setShowSortMenu(false);
  };

  // ─── Status Tabs with Counts ───
  const tabs = useMemo(() => [
    { key: 'all', label: 'All', count: counts.total },
    { key: 'active', label: 'Active', count: counts.active },
    { key: 'draft', label: 'Draft', count: counts.draft },
    { key: 'archived', label: 'Archived', count: counts.archived },
  ], [counts]);

  // ─── Page Header ───
  const renderPageHeader = () => (
    <View style={styles.pageHeader}>
      <View style={styles.pageHeaderLeft}>
        <Feather name="tag" size={20} color={theme.colors.text} style={{ marginRight: 8 }} />
        <Text style={styles.pageTitle} accessibilityRole="header">Products</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countBadgeText}>{counts.total}</Text>
        </View>
      </View>
      <View style={styles.pageHeaderRight}>
        {isDesktop && (
          <>
            <Pressable style={styles.headerActionBtn} accessibilityLabel="Export products" accessibilityRole="button" onPress={handleExportCSV}>
              <Feather name="download" size={14} color={theme.colors.text} style={{ marginRight: 6 }} />
              <Text style={styles.headerActionBtnText}>Export</Text>
            </Pressable>
            <Pressable style={styles.headerActionBtn} accessibilityLabel="Import products" accessibilityRole="button" onPress={handleImport}>
              <Feather name="upload" size={14} color={theme.colors.text} style={{ marginRight: 6 }} />
              <Text style={styles.headerActionBtnText}>Import</Text>
            </Pressable>
            <Pressable style={styles.headerActionBtn} accessibilityLabel="Product settings" accessibilityRole="button" onPress={() => navigation.navigate('ProductSettings')}>
              <Feather name="settings" size={14} color={theme.colors.text} />
            </Pressable>
          </>
        )}
        <Pressable
          style={styles.addProductBtn}
          onPress={() => navigation.navigate('AddProduct')}
          accessibilityLabel="Add new product"
          accessibilityRole="button"
        >
          <Feather name="plus" size={16} color="white" style={{ marginRight: 4 }} />
          <Text style={styles.addProductBtnText}>Add product</Text>
        </Pressable>
      </View>
    </View>
  );

  // ─── Tab Bar + Search + Sort ───
  const renderTabBar = () => (
    <View style={styles.tabSection}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabRow}>
        {tabs.map(tab => (
          <Pressable
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => { setActiveTab(tab.key); setSelectedIds(new Set()); }}
            accessibilityLabel={`${tab.label} tab, ${tab.count} products`}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === tab.key }}
          >
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
              {tab.label}
            </Text>
            <View style={[styles.tabBadge, activeTab === tab.key && styles.tabBadgeActive]}>
              <Text style={[styles.tabBadgeText, activeTab === tab.key && styles.tabBadgeTextActive]}>
                {tab.count}
              </Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>
      <View style={styles.tabActions}>
        <Pressable
          style={styles.tabActionBtn}
          onPress={() => setShowSearch(!showSearch)}
          accessibilityLabel="Toggle search"
          accessibilityRole="button"
        >
          <Feather name="search" size={16} color={showSearch ? theme.colors.primary : theme.colors.textSecondary} />
        </Pressable>
        <Pressable
          style={styles.tabActionBtn}
          onPress={() => setShowSortMenu(!showSortMenu)}
          accessibilityLabel="Sort options"
          accessibilityRole="button"
        >
          <Feather name="sliders" size={16} color={showSortMenu ? theme.colors.primary : theme.colors.textSecondary} />
        </Pressable>
      </View>
    </View>
  );

  // ─── Search Bar ───
  const renderSearchBar = () => showSearch ? (
    <View style={styles.searchRow}>
      <View style={styles.searchBox}>
        <Feather name="search" size={16} color={theme.colors.textMuted} style={{ marginRight: 8 }} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name, barcode, SKU, HSN..."
          placeholderTextColor={theme.colors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoFocus
          accessibilityLabel="Search products"
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => setSearchQuery('')} accessibilityLabel="Clear search">
            <Feather name="x-circle" size={16} color={theme.colors.textMuted} />
          </Pressable>
        )}
      </View>
      <Pressable onPress={() => { setShowSearch(false); setSearchQuery(''); }} style={{ padding: 8 }} accessibilityLabel="Close search">
        <Feather name="x" size={18} color={theme.colors.textSecondary} />
      </Pressable>
    </View>
  ) : null;

  // ─── Sort Menu ───
  const renderSortMenu = () => showSortMenu ? (
    <View style={styles.sortMenu}>
      <Text style={styles.sortMenuLabel}>Sort by</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {SORT_OPTIONS.map(opt => {
          const isActive = sortBy === opt.key;
          return (
            <Pressable
              key={opt.key}
              style={[styles.sortChip, isActive && styles.sortChipActive]}
              onPress={() => toggleSort(opt.key)}
              accessibilityLabel={`Sort by ${opt.label}${isActive ? `, ${sortOrder}` : ''}`}
              accessibilityRole="radio"
              accessibilityState={{ selected: isActive }}
            >
              <Text style={[styles.sortChipText, isActive && styles.sortChipTextActive]}>{opt.label}</Text>
              {isActive && (
                <Feather name={sortOrder === 'ASC' ? 'arrow-up' : 'arrow-down'} size={12} color={theme.colors.primary} />
              )}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  ) : null;

  // ─── Bulk Action Bar ───
  const renderBulkBar = () => isMultiselect ? (
    <View style={styles.bulkBar}>
      <Pressable onPress={clearSelection} style={{ padding: 4 }} accessibilityLabel="Clear selection">
        <Feather name="x" size={18} color={theme.colors.text} />
      </Pressable>
      <Text style={styles.bulkCount}>{selectedIds.size} selected</Text>
      <View style={{ flex: 1 }} />

      {/* Bulk Status */}
      <Pressable
        onPress={() => handleBulkStatusChange('active')}
        style={[styles.bulkBtn, { backgroundColor: theme.colors.successLight, borderColor: theme.colors.success + '30' }]}
        accessibilityLabel={`Mark ${selectedIds.size} products as active`}
      >
        <Feather name="check-circle" size={13} color={theme.colors.success} />
        <Text style={[styles.bulkBtnText, { color: theme.colors.success }]}>Active</Text>
      </Pressable>
      <Pressable
        onPress={() => handleBulkStatusChange('archived')}
        style={[styles.bulkBtn, { backgroundColor: theme.colors.surfaceSubdued, borderColor: theme.colors.border }]}
        accessibilityLabel={`Archive ${selectedIds.size} products`}
      >
        <Feather name="archive" size={13} color={theme.colors.textMuted} />
        <Text style={[styles.bulkBtnText, { color: theme.colors.textMuted }]}>Archive</Text>
      </Pressable>

      <Pressable
        onPress={handlePrintBarcodes}
        style={[styles.bulkBtn, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
        accessibilityLabel="Print labels"
      >
        <Feather name="printer" size={13} color={theme.colors.text} />
        <Text style={[styles.bulkBtnText, { color: theme.colors.text }]}>Labels</Text>
      </Pressable>

      <Pressable onPress={handleBulkDelete} style={styles.bulkDeleteBtn} accessibilityLabel="Delete selected products">
        <Feather name="trash-2" size={13} color={theme.colors.critical} />
        <Text style={[styles.bulkBtnText, { color: theme.colors.critical }]}>Delete</Text>
      </Pressable>
    </View>
  ) : null;

  // ─── Table Header ───
  const renderTableHeader = () => (
    <View style={styles.tableHeader}>
      <Pressable onPress={selectAll} style={styles.checkboxCell} accessibilityLabel="Select all products" accessibilityRole="checkbox">
        <View style={[
          styles.checkbox,
          selectedIds.size > 0 && selectedIds.size === products.length && styles.checkboxChecked
        ]}>
          {selectedIds.size > 0 && selectedIds.size === products.length && (
            <Feather name="check" size={12} color="white" />
          )}
        </View>
      </Pressable>
      <Text style={[styles.colHeader, { flex: 3 }]}>Product</Text>
      <Text style={[styles.colHeader, { flex: 1, textAlign: 'center' }]}>Status</Text>
      <Text style={[styles.colHeader, { flex: 1.5 }]}>Inventory</Text>
      {isDesktop && <Text style={[styles.colHeader, { flex: 2 }]}>Category</Text>}
    </View>
  );

  // ─── Stock Alerts Summary ───
  const renderStockAlerts = () => {
    if (counts.low_stock === 0 && counts.out_of_stock === 0) return null;
    return (
      <View style={styles.alertsRow}>
        {counts.out_of_stock > 0 && (
          <View style={[styles.alertChip, { backgroundColor: theme.colors.criticalLight }]}>
            <Feather name="alert-triangle" size={12} color={theme.colors.critical} />
            <Text style={[styles.alertChipText, { color: theme.colors.critical }]}>
              {counts.out_of_stock} out of stock
            </Text>
          </View>
        )}
        {counts.low_stock > 0 && (
          <View style={[styles.alertChip, { backgroundColor: theme.colors.warningLight }]}>
            <Feather name="alert-circle" size={12} color={theme.colors.warning} />
            <Text style={[styles.alertChipText, { color: theme.colors.warning }]}>
              {counts.low_stock} low stock
            </Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {isLoading && !isRefreshing ? (
        <>{renderPageHeader()}<SkeletonLoader count={6} /></>
      ) : (
        <>
          {renderPageHeader()}
          {renderStockAlerts()}
          <View style={styles.tableCard}>
            {renderTabBar()}
            {renderSearchBar()}
            {renderSortMenu()}
            {renderBulkBar()}
            {renderTableHeader()}

            <FlatList
              data={products}
              keyExtractor={i => i.id.toString()}
              showsVerticalScrollIndicator={false}
              refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} colors={[theme.colors.primary]} />}
              renderItem={({ item }) => (
                <ProductRow
                  product={item}
                  isSelected={selectedIds.has(item.id)}
                  isDesktop={isDesktop}
                  onPress={() => handleProductPress(item)}
                  onLongPress={() => {
                    if (!isMultiselect) setSelectedIds(new Set([item.id]));
                  }}
                  onToggleSelect={() => toggleSelect(item.id)}
                />
              )}
              ListEmptyComponent={
                <EmptyState
                  icon="box"
                  title={searchQuery ? 'No products found' : 'Add your first product'}
                  subtitle={searchQuery ? 'Try different search terms' : 'Your product catalog is empty. Add products to start billing.'}
                  actionLabel={!searchQuery ? 'Add Product' : undefined}
                  onAction={!searchQuery ? () => navigation.navigate('AddProduct') : undefined}
                  actionIcon="plus"
                />
              }
            />
          </View>
        </>
      )}
    </View>
  );
}

const createStyles = (theme, isDesktop) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },

  // ═══ Page Header ═══
  pageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: theme.colors.background,
  },
  pageHeaderLeft: { flexDirection: 'row', alignItems: 'center' },
  pageTitle: { ...theme.typography.headingXl },
  countBadge: {
    marginLeft: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.pill,
    backgroundColor: theme.colors.surfaceSubdued,
  },
  countBadgeText: { fontSize: 12, fontWeight: '700', color: theme.colors.textSecondary },
  pageHeaderRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  headerActionBtnText: { fontSize: 13, fontWeight: '500', color: theme.colors.text },
  addProductBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.primary,
  },
  addProductBtnText: { color: 'white', fontSize: 13, fontWeight: '600' },

  // ═══ Alerts Row ═══
  alertsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 8,
    gap: 8,
  },
  alertChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: theme.borderRadius.pill,
  },
  alertChipText: { fontSize: 12, fontWeight: '600' },

  // ═══ Table Card ═══
  tableCard: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.card,
    overflow: 'hidden',
  },

  // ═══ Tab Bar ═══
  tabSection: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  tabRow: { flexDirection: 'row', paddingLeft: 4 },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: theme.colors.text },
  tabText: { fontSize: 13, fontWeight: '500', color: theme.colors.textSecondary },
  tabTextActive: { color: theme.colors.text, fontWeight: '600' },
  tabBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: theme.borderRadius.pill,
    backgroundColor: theme.colors.surfaceSubdued,
  },
  tabBadgeActive: { backgroundColor: theme.colors.primaryLight },
  tabBadgeText: { fontSize: 11, fontWeight: '700', color: theme.colors.textMuted },
  tabBadgeTextActive: { color: theme.colors.primary },
  tabActions: { flexDirection: 'row', marginLeft: 'auto', paddingRight: 8, gap: 2 },
  tabActionBtn: {
    width: 32,
    height: 32,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // ═══ Search Bar ═══
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 36,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: 10,
    backgroundColor: theme.colors.surface,
  },
  searchInput: { flex: 1, height: '100%', fontSize: 14, color: theme.colors.text },

  // ═══ Sort Menu ═══
  sortMenu: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    gap: 8,
  },
  sortMenuLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sortChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: theme.borderRadius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  sortChipActive: { borderColor: theme.colors.primary, backgroundColor: theme.colors.primaryLight },
  sortChipText: { fontSize: 12, fontWeight: '500', color: theme.colors.textSecondary },
  sortChipTextActive: { color: theme.colors.primary, fontWeight: '700' },

  // ═══ Bulk Bar ═══
  bulkBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: theme.colors.primaryLight,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    gap: 6,
    flexWrap: 'wrap',
  },
  bulkCount: { fontSize: 13, fontWeight: '600', color: theme.colors.text },
  bulkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
  },
  bulkBtnText: { fontSize: 12, fontWeight: '500' },
  bulkDeleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.criticalLight,
    borderWidth: 1,
    borderColor: theme.colors.criticalSubdued,
  },

  // ═══ Table Header ═══
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  colHeader: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.textSecondary,
    paddingHorizontal: 4,
  },

  // ═══ Checkbox ═══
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
});
