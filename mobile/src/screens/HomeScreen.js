import React, { useContext, useRef, useEffect, useMemo } from 'react';
import { StyleSheet, Text, View, Pressable, Animated, useWindowDimensions, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useAuthStore } from '../shared/store/useAuthStore';
import { useTheme } from '../context/ThemeContext';
import { sessionActions } from '../api/client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ModuleGate from '../components/ModuleGate';
import { useModules } from '../hooks/useModules';
import { useSyncStatus } from '../hooks/useSyncStatus';

export default function HomeScreen({ navigation }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const user = useAuthStore(state => state.user);
  const logout = useAuthStore(state => state.logout);
  const { isExpired } = useModules();
  const { pendingCount, isOnline, isSyncing } = useSyncStatus();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;

  const NAV_ITEMS = useMemo(() => [
    { key: 'pos', title: 'Point of Sale', icon: 'shopping-cart', subtitle: 'Start billing customers', color: theme.colors.primary, module: 'pos' },
    { key: 'products', title: 'Products', icon: 'box', subtitle: 'Manage your catalog', color: theme.colors.interactive, module: 'inventory' },
    { key: 'inventory', title: 'Inventory', icon: 'package', subtitle: 'Stock & transfers', color: theme.colors.decorativeAmber, module: 'inventory' },
    { key: 'salesOrders', title: 'Sales Orders', icon: 'truck', subtitle: 'Fulfillment & history', color: '#0ea5e9', module: 'dashboard' },
    { key: 'dashboard', title: 'Dashboard', icon: 'bar-chart-2', subtitle: 'Sales & insights', color: theme.colors.highlight, module: 'dashboard' },
    { key: 'customers', title: 'Customers', icon: 'users', subtitle: 'Customer ledger', color: theme.colors.decorativePink, module: 'customers' },
    { key: 'invoices', title: 'GST Invoices', icon: 'file-text', subtitle: 'Tax invoices & billing', color: '#6366f1', module: null },
    { key: 'suppliers', title: 'Suppliers', icon: 'truck', subtitle: 'Manage vendors', color: '#0891b2', module: null },
    { key: 'purchaseOrders', title: 'Purchase Orders', icon: 'clipboard', subtitle: 'Procurement & receiving', color: '#ca8a04', module: null },
    { key: 'analytics', title: 'Analytics', icon: 'pie-chart', subtitle: 'Reports & insights', color: '#7c3aed', module: null },
    { key: 'expenses', title: 'Expenses', icon: 'credit-card', subtitle: 'Track costs & spending', color: '#ef4444', module: null },
    { key: 'team', title: 'Team', icon: 'shield', subtitle: 'Users & access control', color: '#f97316', module: null },
    { key: 'export', title: 'Export & Labels', icon: 'download', subtitle: 'CSV reports & barcodes', color: '#14b8a6', module: null },
    { key: 'returns', title: 'Returns', icon: 'rotate-ccw', subtitle: 'Refunds & credit notes', color: '#dc2626', module: null },
    { key: 'settings', title: 'Settings', icon: 'settings', subtitle: 'Store configuration', color: theme.colors.textSecondary, module: null },
  ], [theme]);

  const fadeIn = useRef(new Animated.Value(0)).current;
  const slideUp = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeIn, { toValue: 1, duration: 400, delay: 100, useNativeDriver: true }),
      Animated.timing(slideUp, { toValue: 0, duration: 400, delay: 100, useNativeDriver: true }),
    ]).start();
  }, []);

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'short', day: 'numeric',
  });

  const handleNavPress = async (key) => {
    if (key === 'pos') {
      try {
        const res = await sessionActions.getActive();
        // Cache the session for offline use
        AsyncStorage.setItem('cachedSession', JSON.stringify(res.data)).catch(() => {});
        navigation.navigate('Billing');
      } catch (e) {
        if (e.response?.status === 404) {
          navigation.navigate('Session');
        } else {
          // Offline or network error — try cached session
          try {
            const cached = await AsyncStorage.getItem('cachedSession');
            if (cached) {
              navigation.navigate('Billing');
            } else {
              navigation.navigate('Session');
            }
          } catch {
            navigation.navigate('Session');
          }
        }
      }
    } else if (key === 'products') {
      navigation.navigate('Products');
    } else if (key === 'inventory') {
      navigation.navigate('Inventory');
    } else if (key === 'salesOrders') {
      navigation.navigate('RecentOrders');
    } else if (key === 'dashboard') {
      navigation.navigate('Dashboard');
    } else if (key === 'customers') {
      navigation.navigate('Customers');
    } else if (key === 'settings') {
      navigation.navigate('Settings');
    } else if (key === 'invoices') {
      navigation.navigate('Invoices');
    } else if (key === 'suppliers') {
      navigation.navigate('Suppliers');
    } else if (key === 'purchaseOrders') {
      navigation.navigate('PurchaseOrders');
    } else if (key === 'analytics') {
      navigation.navigate('Analytics');
    } else if (key === 'expenses') {
      navigation.navigate('Expenses');
    } else if (key === 'team') {
      navigation.navigate('Team');
    } else if (key === 'export') {
      navigation.navigate('Export');
    } else if (key === 'returns') {
      navigation.navigate('Returns');
    }
  };

  const renderNavCard = (item, index) => {
    const delay = 150 + index * 60;
    const itemFade = useRef(new Animated.Value(0)).current;
    const itemSlide = useRef(new Animated.Value(16)).current;

    useEffect(() => {
      Animated.parallel([
        Animated.timing(itemFade, { toValue: 1, duration: 300, delay, useNativeDriver: true }),
        Animated.timing(itemSlide, { toValue: 0, duration: 300, delay, useNativeDriver: true }),
      ]).start();
    }, []);

    const card = (
      <Animated.View key={item.key} style={[styles.navCard, isDesktop && styles.navCardDesktop, { opacity: itemFade, transform: [{ translateY: itemSlide }] }]}>
        <Pressable
          onPress={() => handleNavPress(item.key)}
          style={({ pressed }) => [styles.navCardInner, pressed && styles.navCardPressed]}
        >
          <View style={[styles.navIconCircle, { backgroundColor: item.color + '14' }]}>
            <Feather name={item.icon} size={20} color={item.color} />
          </View>
          <View style={styles.navTextCol}>
            <Text style={styles.navTitle}>{item.title}</Text>
            <Text style={styles.navSubtitle}>{item.subtitle}</Text>
          </View>
          <Feather name="chevron-right" size={18} color={theme.colors.textMuted} />
        </Pressable>
      </Animated.View>
    );

    if (item.module) {
      return <ModuleGate key={item.key} moduleKey={item.module}>{card}</ModuleGate>;
    }
    return card;
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Animated.View style={[styles.header, { opacity: fadeIn, transform: [{ translateY: slideUp }] }]}>
          <View>
            <Text style={styles.dateText}>{today}</Text>
            <Text style={styles.greeting}>Hello, {user?.name?.split(' ')[0] || 'Admin'}</Text>
          </View>
          <Pressable onPress={logout} style={({ pressed }) => [styles.logoutBtn, pressed && { backgroundColor: theme.colors.surfacePressed }]}>
            <Feather name="log-out" size={16} color={theme.colors.textSecondary} style={{ marginRight: 6 }} />
            <Text style={styles.logoutText}>Log out</Text>
          </Pressable>
        </Animated.View>

        {/* Sync Status Indicator */}
        <View style={styles.syncStatusRow}>
          {isOnline ? (
            isSyncing ? (
              <View style={styles.syncBadge}>
                <Feather name="refresh-cw" size={13} color="#92400e" />
                <Text style={styles.syncBadgeText}>{pendingCount} pending</Text>
              </View>
            ) : (
              <View style={styles.syncBadgeDone}>
                <Feather name="check-circle" size={13} color={theme.colors.primary} />
                <Text style={styles.syncBadgeDoneText}>All synced</Text>
              </View>
            )
          ) : (
            <View style={styles.syncBadgeOffline}>
              <Feather name="wifi-off" size={13} color="#92400e" />
              <Text style={styles.syncBadgeText}>Offline</Text>
            </View>
          )}
        </View>

        {isExpired && (
          <View style={styles.expiredBanner}>
            <Feather name="alert-circle" size={16} color={theme.colors.critical} style={{ marginRight: 8 }} />
            <Text style={styles.expiredBannerText}>Your subscription has expired. Some features are restricted.</Text>
          </View>
        )}

        {/* Offline Banner */}
        {!isOnline && (
          <View style={styles.offlineBanner}>
            <Feather name="wifi-off" size={16} color="#92400e" style={{ marginRight: 8 }} />
            <Text style={styles.offlineBannerText}>You're offline. Changes will sync when connected.</Text>
          </View>
        )}

        {/* Daily Operations */}
        <Text style={styles.sectionLabel}>Daily Operations</Text>
        <View style={[styles.navGrid, isDesktop && styles.navGridDesktop]}>
          {NAV_ITEMS.filter(i => ['pos', 'products', 'inventory', 'salesOrders', 'dashboard'].includes(i.key)).map((item, index) => renderNavCard(item, index))}
        </View>

        {/* Management */}
        <Text style={styles.sectionLabel}>Management</Text>
        <View style={[styles.navGrid, isDesktop && styles.navGridDesktop]}>
          {NAV_ITEMS.filter(i => ['customers', 'invoices', 'suppliers', 'purchaseOrders', 'expenses', 'returns'].includes(i.key)).map((item, index) => renderNavCard(item, index + 4))}
        </View>

        {/* Reports & Tools */}
        <Text style={styles.sectionLabel}>Reports & Tools</Text>
        <View style={[styles.navGrid, isDesktop && styles.navGridDesktop]}>
          {NAV_ITEMS.filter(i => ['analytics', 'team', 'export', 'settings'].includes(i.key)).map((item, index) => renderNavCard(item, index + 10))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    maxWidth: 800,
    alignSelf: 'center',
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    paddingTop: 8,
  },
  dateText: {
    ...theme.typography.caption,
    marginBottom: 2,
  },
  greeting: {
    ...theme.typography.displayMd,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  logoutText: {
    fontSize: 13,
    fontWeight: '500',
    color: theme.colors.textSecondary,
  },
  expiredBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.criticalLight,
    padding: 12,
    borderRadius: theme.borderRadius.md,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FEB2B2',
  },
  expiredBannerText: {
    color: theme.colors.critical,
    fontSize: 13,
    fontWeight: '500',
    flex: 1,
  },
  syncStatusRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  syncBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  syncBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#92400e',
  },
  syncBadgeDone: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: theme.colors.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  syncBadgeDoneText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  syncBadgeOffline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderRadius: theme.borderRadius.md,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  offlineBannerText: {
    color: '#92400e',
    fontSize: 13,
    fontWeight: '500',
    flex: 1,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: 12,
    marginBottom: 8,
    paddingLeft: 4,
  },
  navGrid: {
    gap: 8,
    marginBottom: 8,
  },
  navGridDesktop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  navCard: {
    width: '100%',
  },
  navCardDesktop: {
    width: '48.5%',
  },
  navCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    padding: 16,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.card,
  },
  navCardPressed: {
    backgroundColor: theme.colors.surfaceHovered,
  },
  navIconCircle: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  navTextCol: {
    flex: 1,
  },
  navTitle: {
    ...theme.typography.headingSm,
    marginBottom: 2,
  },
  navSubtitle: {
    ...theme.typography.bodySm,
    color: theme.colors.textSecondary,
  },
});
