import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { StyleSheet, View, Text, TextInput, Pressable, RefreshControl, Modal, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Feather } from '@expo/vector-icons';
import { productActions, inventoryActions } from '../../api/client';
import { getProducts } from '../../db/productQueries';
import { useTheme } from '../../context/ThemeContext';
import ProductRow from './ProductRow';
import LoadingOverlay from '../../shared/ui/LoadingOverlay';
import * as Haptics from 'expo-haptics';

export default function InventoryScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [activeTab, setActiveTab] = useState('stock'); // 'stock' or 'ledger'
  const [products, setProducts] = useState([]);
  const [moves, setMoves] = useState([]);
  const [locations, setLocations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Modal states
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [moveForm, setMoveForm] = useState({ productId: '', sourceLocationId: '', destLocationId: '', qty: '', reference: '' });

  const fetchData = useCallback(async () => {
    try {
      // Offline-first: read products instantly from SQLite
      const prodRes = await getProducts();
      setProducts(prodRes);

      const [moveRes, locRes] = await Promise.all([
        inventoryActions.getMoves(),
        inventoryActions.getLocations()
      ]);
      setMoves(moveRes.data);
      setLocations(locRes.data);
    } catch (error) {
      console.error('Failed to fetch inventory data:', error);
    }
  }, []);

  useEffect(() => {
    fetchData().finally(() => setIsLoading(false));
  }, [fetchData]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchData();
    setIsRefreshing(false);
  };

  const submitMove = async () => {
    const { productId, sourceLocationId, destLocationId, qty } = moveForm;
    if (!productId || !sourceLocationId || !destLocationId || !qty) {
      Alert.alert('Validation', 'Please select a product, source, destination, and quantity.');
      return;
    }
    if (sourceLocationId === destLocationId) {
      Alert.alert('Validation', 'Source and Destination cannot be the same.');
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsLoading(true);
    try {
      await inventoryActions.createMove(moveForm);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShowMoveModal(false);
      setMoveForm({ productId: '', sourceLocationId: '', destLocationId: '', qty: '', reference: '' });
      await fetchData();
    } catch (e) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Move Failed', e.response?.data?.error || 'Could not complete transfer.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderStockPill = (loc, isSource) => {
    const isSelected = isSource ? moveForm.sourceLocationId === loc.id : moveForm.destLocationId === loc.id;
    return (
      <Pressable 
        key={loc.id} 
        style={[styles.locPill, isSelected && styles.locPillActive]}
        onPress={() => setMoveForm(prev => ({ ...prev, [isSource ? 'sourceLocationId' : 'destLocationId']: loc.id }))}
      >
        <Text style={[styles.locPillText, isSelected && styles.locPillTextActive]}>{loc.name}</Text>
      </Pressable>
    );
  };

  const renderMoveItem = ({ item }) => (
    <View style={styles.moveCard}>
      <View style={styles.moveHeader}>
        <Text style={styles.moveDate}>{new Date(item.created_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</Text>
        <Text style={styles.moveRef}>{item.reference}</Text>
      </View>
      <Text style={styles.moveProduct}>{item.product_name}</Text>
      <View style={styles.moveRoute}>
        <View style={styles.routePill}><Text style={styles.routeText}>{item.source_name}</Text></View>
        <Feather name="arrow-right" size={16} color={theme.colors.textMuted} style={{ marginHorizontal: 8 }} />
        <View style={styles.routePill}><Text style={styles.routeText}>{item.dest_name}</Text></View>
        <View style={{ flex: 1 }} />
        <Text style={styles.moveQty}>{item.qty} units</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <LoadingOverlay visible={isLoading && !isRefreshing} message="Syncing Inventory..." />

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <Pressable style={[styles.tab, activeTab === 'stock' && styles.tabActive]} onPress={() => setActiveTab('stock')}>
          <Text style={[styles.tabText, activeTab === 'stock' && styles.tabTextActive]}>Current Stock</Text>
        </Pressable>
        <Pressable style={[styles.tab, activeTab === 'ledger' && styles.tabActive]} onPress={() => setActiveTab('ledger')}>
          <Text style={[styles.tabText, activeTab === 'ledger' && styles.tabTextActive]}>Stock Moves</Text>
        </Pressable>
      </View>

      <FlashList estimatedItemSize={80}
        data={activeTab === 'stock' ? products : moves}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} colors={[theme.colors.primary]} />}
        renderItem={activeTab === 'stock' ? ({ item }) => <ProductRow product={item} onPress={() => {}} /> : renderMoveItem}
        ListEmptyComponent={!isLoading && (
          <View style={styles.emptyContainer}>
            <View style={{ backgroundColor: theme.colors.surfaceSubdued, padding: 24, borderRadius: 100, marginBottom: 20 }}>
              <Feather name={activeTab === 'stock' ? 'package' : 'activity'} size={48} color={theme.colors.primary} />
            </View>
            <Text style={styles.emptyText}>
              {activeTab === 'stock' ? 'Your inventory is empty' : 'No stock movements yet'}
            </Text>
            <Text style={[styles.emptySubtext, { textAlign: 'center', marginTop: 8, maxWidth: '80%' }]}>
              {activeTab === 'stock' 
                ? 'Products you add will appear here. Track your stock levels across all locations.' 
                : 'Transfer stock between locations or receive new goods to see your ledger activity here.'}
            </Text>
            {activeTab === 'ledger' && (
              <Pressable 
                style={{ marginTop: 24, backgroundColor: theme.colors.primary, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 8, flexDirection: 'row', alignItems: 'center' }}
                onPress={() => setShowMoveModal(true)}
              >
                <Feather name="repeat" size={16} color="white" style={{ marginRight: 8 }} />
                <Text style={{ color: 'white', fontWeight: '600' }}>Transfer Stock</Text>
              </Pressable>
            )}
          </View>
        )}
      />

      <Pressable style={styles.fab} onPress={() => setShowMoveModal(true)}>
        <Feather name="repeat" size={24} color="white" />
      </Pressable>

      {/* Transfer Stock Modal */}
      <Modal visible={showMoveModal} transparent animationType="slide">
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Transfer Stock</Text>
            
            <ScrollView style={{ maxHeight: 500 }} showsVerticalScrollIndicator={false}>
              <Text style={styles.label}>Product</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizScroll}>
                {products.map(p => (
                  <Pressable key={p.id} style={[styles.locPill, moveForm.productId === p.id && styles.locPillActive]} onPress={() => setMoveForm(prev => ({ ...prev, productId: p.id }))}>
                    <Text style={[styles.locPillText, moveForm.productId === p.id && styles.locPillTextActive]}>{p.name}</Text>
                  </Pressable>
                ))}
              </ScrollView>

              <Text style={styles.label}>Source Location (From)</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizScroll}>
                {locations.map(loc => renderStockPill(loc, true))}
              </ScrollView>

              <Text style={styles.label}>Destination Location (To)</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizScroll}>
                {locations.map(loc => renderStockPill(loc, false))}
              </ScrollView>

              <View style={styles.rowInputs}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={styles.label}>Quantity</Text>
                  <TextInput style={styles.input} keyboardType="number-pad" placeholder="0" value={moveForm.qty} onChangeText={(v) => setMoveForm(prev => ({...prev, qty: v}))} />
                </View>
                <View style={{ flex: 1, marginLeft: 8 }}>
                  <Text style={styles.label}>Reference</Text>
                  <TextInput style={styles.input} placeholder="e.g. PO-892" value={moveForm.reference} onChangeText={(v) => setMoveForm(prev => ({...prev, reference: v}))} />
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <Pressable style={styles.modalCancel} onPress={() => setShowMoveModal(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.modalConfirm} onPress={submitMove}>
                <Text style={styles.modalConfirmText}>Confirm Move</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  tabContainer: { flexDirection: 'row', backgroundColor: theme.colors.surface, paddingHorizontal: theme.spacing.md, paddingTop: theme.spacing.sm, borderBottomWidth: 1, borderColor: theme.colors.border },
  tab: { flex: 1, paddingVertical: 16, alignItems: 'center', borderBottomWidth: 2, borderColor: 'transparent' },
  tabActive: { borderColor: theme.colors.primary },
  tabText: { ...theme.typography.body, fontWeight: '600', color: theme.colors.textMuted },
  tabTextActive: { color: theme.colors.primary },
  listContent: { padding: theme.spacing.md, paddingBottom: 100 },
  fab: { position: 'absolute', bottom: 24, right: 24, width: 64, height: 64, borderRadius: 32, backgroundColor: theme.colors.primary, justifyContent: 'center', alignItems: 'center', ...theme.shadows.medium },
  emptyContainer: { paddingTop: 60, alignItems: 'center' },
  emptyIcon: { marginBottom: 16, opacity: 0.5 },
  emptyText: { ...theme.typography.h3, color: theme.colors.textMuted },

  // Ledger Card
  moveCard: { backgroundColor: theme.colors.surface, padding: 16, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: theme.colors.border },
  moveHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  moveDate: { ...theme.typography.label, color: theme.colors.textMuted },
  moveRef: { ...theme.typography.label, color: theme.colors.primary, fontWeight: '700' },
  moveProduct: { ...theme.typography.h3, marginBottom: 16 },
  moveRoute: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.background, padding: 8, borderRadius: 8 },
  routePill: { backgroundColor: theme.colors.surfaceSubdued, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  routeText: { fontSize: 12, fontWeight: '600', color: theme.colors.textSecondary },
  moveQty: { fontSize: 16, fontWeight: '800', color: theme.colors.text },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: theme.colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: Platform.OS === 'ios' ? 40 : 24 },
  modalTitle: { fontSize: 22, fontWeight: '800', marginBottom: 24 },
  label: { ...theme.typography.label, marginTop: 16, marginBottom: 8 },
  horizScroll: { flexDirection: 'row', flexWrap: 'wrap' },
  locPill: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.background, marginRight: 8, marginBottom: 8 },
  locPillActive: { backgroundColor: theme.colors.primaryLight, borderColor: theme.colors.primary },
  locPillText: { fontWeight: '600', color: theme.colors.textMuted },
  locPillTextActive: { color: theme.colors.primary },
  rowInputs: { flexDirection: 'row', marginTop: 8 },
  input: { height: 50, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 8, paddingHorizontal: 16, backgroundColor: theme.colors.background, ...theme.typography.body, color: theme.colors.text },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 32 },
  modalCancel: { flex: 1, height: 56, justifyContent: 'center', alignItems: 'center' },
  modalCancelText: { fontWeight: '600', color: theme.colors.textMuted },
  modalConfirm: { flex: 2, height: 56, backgroundColor: theme.colors.primary, borderRadius: 8, justifyContent: 'center', alignItems: 'center', ...theme.shadows.medium },
  modalConfirmText: { color: 'white', fontWeight: '700', fontSize: 16 },
});

