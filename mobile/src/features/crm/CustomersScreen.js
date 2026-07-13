import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { StyleSheet, View, Text, FlatList, TextInput, Pressable, RefreshControl, Modal, KeyboardAvoidingView, Platform, Alert, ScrollView, useWindowDimensions, Share, Linking } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { customerActions } from '../../api/client';
import { useTheme } from '../../context/ThemeContext';
import LoadingOverlay from '../../shared/ui/LoadingOverlay';
import * as Haptics from 'expo-haptics';

export default function CustomersScreen({ navigation }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;

  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Detail view state
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState({ name: '', phone: '', email: '' });
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchCustomers = useCallback(async () => {
    try { const { data } = await customerActions.getAll(); setCustomers(data); }
    catch (e) { console.error('Failed to fetch customers:', e); }
  }, []);

  useEffect(() => { fetchCustomers().finally(() => setIsLoading(false)); }, [fetchCustomers]);
  const handleRefresh = async () => { setIsRefreshing(true); await fetchCustomers(); setIsRefreshing(false); };

  const filteredCustomers = customers.filter(c => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return c.name.toLowerCase().includes(q) || (c.phone && c.phone.includes(q)) || (c.email && c.email.toLowerCase().includes(q));
  });

  const handleSelectCustomer = async (customer) => {
    setSelectedCustomer(customer);
    setLoadingOrders(true);
    try {
      const { data } = await customerActions.getOrders(customer.id);
      setCustomerOrders(data);
    } catch (e) {
      console.error('Failed to fetch orders:', e);
      setCustomerOrders([]);
    } finally { setLoadingOrders(false); }
  };

  const handleCreateCustomer = async () => {
    if (!createForm.name.trim()) return Alert.alert('Validation Error', 'Customer name is required.');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsLoading(true);
    try {
      await customerActions.create(createForm);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShowCreateModal(false);
      setCreateForm({ name: '', phone: '', email: '' });
      await fetchCustomers();
    } catch (e) { Alert.alert('Error', e.response?.data?.error || 'Failed to create customer.'); }
    finally { setIsLoading(false); }
  };

  const handleRecordPayment = async () => {
    const amount = parseFloat(paymentAmount);
    if (!amount || amount <= 0) return Alert.alert('Validation Error', 'Enter a valid amount.');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsLoading(true);
    try {
      const { data } = await customerActions.recordPayment(selectedCustomer.id, amount);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShowPaymentModal(false);
      setPaymentAmount('');
      setSelectedCustomer(data);
      await fetchCustomers();
    } catch (e) { Alert.alert('Error', e.response?.data?.error || 'Failed to record payment.'); }
    finally { setIsLoading(false); }
  };

  const formatDate = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };
  const formatTime = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };

  const handleShareInvoice = async () => {
    if (!selectedOrder) return;
    const items = selectedOrder.items?.map(i => `${i.product_name} ×${i.quantity}  ₹${(i.quantity * i.price).toFixed(2)}`).join('\n') || '';
    const msg = `Invoice #${selectedOrder.id}\nCustomer: ${selectedCustomer?.name || 'Walk-in'}\nDate: ${formatDate(selectedOrder.created_at)}\n\n${items}\n\nTotal: ₹${parseFloat(selectedOrder.total || 0).toFixed(2)}\nPayment: ${selectedOrder.payment_type || 'Cash'}\n\nThank you for your purchase!`;
    try { await Share.share({ message: msg }); } catch (e) {}
  };

  const handleEmailInvoice = () => {
    if (!selectedOrder) return;
    if (selectedCustomer?.email) {
      const items = selectedOrder.items?.map(i => `${i.product_name} x${i.quantity} - Rs.${(i.quantity * i.price).toFixed(2)}`).join('%0A') || '';
      const subject = encodeURIComponent(`Invoice #${selectedOrder.id}`);
      const body = `Invoice%20%23${selectedOrder.id}%0ATotal:%20Rs.${parseFloat(selectedOrder.total || 0).toFixed(2)}%0A%0A${items}`;
      Linking.openURL(`mailto:${selectedCustomer.email}?subject=${subject}&body=${body}`);
    } else {
      Alert.alert('No Email', 'This customer has no email address on file.');
    }
  };

  // ─── Customer List Item ───
  const renderCustomerItem = ({ item }) => {
    const hasDebt = parseFloat(item.total_due) > 0;
    const isActive = selectedCustomer?.id === item.id;
    return (
      <Pressable
        style={({ pressed }) => [styles.customerRow, isActive && styles.customerRowActive, pressed && styles.customerRowPressed]}
        onPress={() => handleSelectCustomer(item)}
      >
        <View style={[styles.avatar, isActive && { backgroundColor: theme.colors.primary }]}>
          <Text style={[styles.avatarText, isActive && { color: 'white' }]}>{item.name.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.custInfo}>
          <Text style={styles.custName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.custSub}>{item.phone || item.email || 'No contact'}</Text>
        </View>
        {hasDebt ? (
          <View style={styles.debtBadge}>
            <Text style={styles.debtBadgeText}>₹{parseFloat(item.total_due).toFixed(0)}</Text>
          </View>
        ) : (
          <View style={styles.clearBadge}>
            <Feather name="check" size={14} color={theme.colors.success} />
          </View>
        )}
      </Pressable>
    );
  };

  // ─── Customer Detail View ───
  const renderDetailView = () => {
    if (!selectedCustomer) {
      return (
        <View style={styles.detailEmpty}>
          <Feather name="user" size={48} color={theme.colors.textMuted} style={{ opacity: 0.3, marginBottom: 16 }} />
          <Text style={styles.detailEmptyText}>Select a customer to view details</Text>
        </View>
      );
    }

    const hasDebt = parseFloat(selectedCustomer.total_due) > 0;
    const totalOrders = customerOrders.length;
    const totalSpent = customerOrders.reduce((sum, o) => sum + parseFloat(o.total || 0), 0);

    return (
      <ScrollView style={styles.detailScroll} contentContainerStyle={styles.detailContent} showsVerticalScrollIndicator={false}>
        {/* Back Button (mobile only) */}
        {!isDesktop && (
          <Pressable onPress={() => setSelectedCustomer(null)} style={styles.detailBack}>
            <Feather name="arrow-left" size={20} color={theme.colors.text} />
          </Pressable>
        )}

        {/* Customer Header */}
        <View style={styles.detailHeaderInfo}>
          <View style={[styles.avatarLg, { backgroundColor: theme.colors.primary }]}>
            <Text style={styles.avatarLgText}>{selectedCustomer.name.charAt(0).toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 16 }}>
            <Text style={styles.detailName}>{selectedCustomer.name}</Text>
            {selectedCustomer.phone ? <Text style={styles.detailContact}>{selectedCustomer.phone}</Text> : null}
            {selectedCustomer.email ? <Text style={styles.detailContact}>{selectedCustomer.email}</Text> : null}
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{totalOrders}</Text>
            <Text style={styles.statLabel}>Orders</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>₹{totalSpent.toFixed(0)}</Text>
            <Text style={styles.statLabel}>Spent</Text>
          </View>
          <View style={[styles.statCard, hasDebt && { borderColor: theme.colors.critical }]}>
            <Text style={[styles.statValue, hasDebt && { color: theme.colors.critical }]}>
              ₹{parseFloat(selectedCustomer.total_due || 0).toFixed(0)}
            </Text>
            <Text style={styles.statLabel}>Due</Text>
          </View>
        </View>

        {/* Action Buttons */}
        {hasDebt && (
          <View style={styles.actionRow}>
            <Pressable style={styles.actionBtn} onPress={() => setShowPaymentModal(true)}>
              <Feather name="dollar-sign" size={16} color={theme.colors.primary} />
              <Text style={styles.actionBtnText}>Record Payment</Text>
            </Pressable>
          </View>
        )}

        {/* Orders Section */}
        <View style={styles.ordersSection}>
          <Text style={styles.sectionTitle}>Order History</Text>
          {loadingOrders ? (
            <View style={{ paddingVertical: 40, alignItems: 'center' }}>
              <Text style={styles.detailContact}>Loading orders...</Text>
            </View>
          ) : customerOrders.length === 0 ? (
            <View style={styles.ordersEmpty}>
              <Feather name="shopping-bag" size={32} color={theme.colors.textMuted} style={{ opacity: 0.3, marginBottom: 10 }} />
              <Text style={styles.ordersEmptyText}>No orders yet</Text>
            </View>
          ) : (
            customerOrders.map(order => (
              <Pressable key={order.id} style={({ pressed }) => [styles.orderCard, pressed && { opacity: 0.8 }]} onPress={() => setSelectedOrder(order)}>
                <View style={styles.orderHeader}>
                  <View>
                    <Text style={styles.orderDate}>{formatDate(order.created_at)}</Text>
                    <Text style={styles.orderTime}>{formatTime(order.created_at)}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.orderTotal}>₹{parseFloat(order.total).toFixed(2)}</Text>
                    <View style={[styles.paymentBadge, order.payment_type === 'Customer Account' && { backgroundColor: theme.colors.warningLight }]}>
                      <Text style={[styles.paymentBadgeText, order.payment_type === 'Customer Account' && { color: theme.colors.warning }]}>
                        {order.payment_type || 'Cash'}
                      </Text>
                    </View>
                  </View>
                </View>
                {order.items && order.items[0] && order.items[0].product_name && (
                  <View style={styles.orderItems}>
                    {order.items.slice(0, 2).map((item, idx) => (
                      <View key={idx} style={styles.orderItemRow}>
                        <Text style={styles.orderItemName} numberOfLines={1}>{item.product_name}</Text>
                        <Text style={styles.orderItemQty}>×{item.quantity}</Text>
                        <Text style={styles.orderItemPrice}>₹{parseFloat(item.price).toFixed(2)}</Text>
                      </View>
                    ))}
                    {order.items.length > 2 && (
                      <Text style={{ fontSize: 12, color: theme.colors.interactive, marginTop: 4, paddingHorizontal: 14, paddingBottom: 6 }}>+{order.items.length - 2} more items — tap to view</Text>
                    )}
                  </View>
                )}
                <View style={styles.orderTapHint}>
                  <Feather name="chevron-right" size={16} color={theme.colors.textMuted} />
                </View>
              </Pressable>
            ))
          )}
        </View>
      </ScrollView>
    );
  };

  // ─── Main Render ───
  return (
    <View style={styles.container}>
      <LoadingOverlay visible={isLoading && !isRefreshing} message="Loading..." />

      {/* Page Header */}
      <View style={styles.pageHeader}>
        <View style={styles.pageHeaderLeft}>
          <Feather name="users" size={20} color={theme.colors.text} style={{ marginRight: 8 }} />
          <Text style={styles.pageTitle}>Customers</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countBadgeText}>{customers.length}</Text>
          </View>
        </View>
        <Pressable style={styles.addBtn} onPress={() => setShowCreateModal(true)}>
          <Feather name="plus" size={16} color="white" style={{ marginRight: 4 }} />
          <Text style={styles.addBtnText}>Add customer</Text>
        </Pressable>
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Feather name="search" size={16} color={theme.colors.textMuted} style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name, phone, or email..."
            placeholderTextColor={theme.colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery('')}>
              <Feather name="x-circle" size={16} color={theme.colors.textMuted} />
            </Pressable>
          )}
        </View>
      </View>

      {/* Content: List + Detail */}
      <View style={styles.contentRow}>
        {/* Customer List */}
        <View style={[styles.listPane, selectedCustomer && !isDesktop && { display: 'none' }]}>
          <FlatList
            data={filteredCustomers}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} colors={[theme.colors.primary]} />}
            renderItem={renderCustomerItem}
            ListEmptyComponent={!isLoading && (
              <View style={styles.emptyContainer}>
                <View style={{ backgroundColor: theme.colors.surfaceSubdued, padding: 24, borderRadius: 100, marginBottom: 20 }}>
                  <Feather name="users" size={48} color={theme.colors.primary} />
                </View>
                <Text style={styles.emptyText}>{searchQuery ? 'No customers match your search' : 'Start building your customer base'}</Text>
                <Text style={[styles.emptySubtext, { textAlign: 'center', marginTop: 8, maxWidth: '80%' }]}>
                  {searchQuery 
                    ? 'Check the spelling or try a different search term.'
                    : 'Add customers to track their purchases, manage credit (Udhaar), and send personalized invoices.'}
                </Text>
                {!searchQuery && (
                  <Pressable 
                    style={{ marginTop: 24, backgroundColor: theme.colors.primary, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 8, flexDirection: 'row', alignItems: 'center' }}
                    onPress={() => setShowCreateModal(true)}
                  >
                    <Feather name="plus" size={18} color="white" style={{ marginRight: 8 }} />
                    <Text style={{ color: 'white', fontWeight: '600', fontSize: 16 }}>Add your first customer</Text>
                  </Pressable>
                )}
              </View>
            )}
          />
        </View>

        {/* Detail Panel */}
        {(isDesktop || selectedCustomer) && (
          <View style={styles.detailPane}>
            {renderDetailView()}
          </View>
        )}
      </View>

      {/* Create Customer Modal */}
      <Modal visible={showCreateModal} transparent animationType="slide">
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>New customer</Text>
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Full Name *</Text>
              <TextInput style={styles.modalInput} placeholder="e.g. Rahul Sharma" value={createForm.name} onChangeText={(v) => setCreateForm(prev => ({...prev, name: v}))} autoFocus placeholderTextColor={theme.colors.textMuted} />
            </View>
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Phone</Text>
              <TextInput style={styles.modalInput} keyboardType="phone-pad" placeholder="10-digit number" value={createForm.phone} onChangeText={(v) => setCreateForm(prev => ({...prev, phone: v}))} placeholderTextColor={theme.colors.textMuted} />
            </View>
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Email</Text>
              <TextInput style={styles.modalInput} keyboardType="email-address" placeholder="Optional" value={createForm.email} onChangeText={(v) => setCreateForm(prev => ({...prev, email: v}))} placeholderTextColor={theme.colors.textMuted} />
            </View>
            <View style={styles.modalActions}>
              <Pressable style={styles.modalCancel} onPress={() => setShowCreateModal(false)}><Text style={styles.modalCancelText}>Cancel</Text></Pressable>
              <Pressable style={styles.modalConfirm} onPress={handleCreateCustomer}><Text style={styles.modalConfirmText}>Save</Text></Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Record Payment Modal */}
      <Modal visible={showPaymentModal} transparent animationType="fade">
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={[styles.modalCard, { alignItems: 'center' }]}>
            <View style={[styles.avatarLg, { backgroundColor: theme.colors.primary, marginBottom: 12 }]}>
              <Text style={styles.avatarLgText}>{selectedCustomer?.name?.charAt(0)}</Text>
            </View>
            <Text style={styles.modalTitle}>Record payment</Text>
            <Text style={styles.modalSubtitle}>
              Outstanding: <Text style={{ color: theme.colors.critical, fontWeight: '700' }}>₹{parseFloat(selectedCustomer?.total_due || 0).toFixed(2)}</Text>
            </Text>
            <View style={styles.amountInputRow}>
              <Text style={styles.currencySymbol}>₹</Text>
              <TextInput style={styles.amountInput} placeholder="0.00" keyboardType="decimal-pad" value={paymentAmount} onChangeText={setPaymentAmount} autoFocus placeholderTextColor={theme.colors.textMuted} />
            </View>
            <View style={styles.modalActions}>
              <Pressable style={styles.modalCancel} onPress={() => { setShowPaymentModal(false); setPaymentAmount(''); }}><Text style={styles.modalCancelText}>Cancel</Text></Pressable>
              <Pressable style={styles.modalConfirm} onPress={handleRecordPayment}><Text style={styles.modalConfirmText}>Record Payment</Text></Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ─── Order Detail / Invoice Modal ─── */}
      <Modal visible={selectedOrder !== null} transparent animationType="slide">
        <View style={styles.invoiceOverlay}>
          <View style={styles.invoiceCard}>
            {/* Invoice Header */}
            <View style={styles.invoiceHeader}>
              <View>
                <Text style={styles.invoiceTitle}>Invoice</Text>
                <Text style={styles.invoiceOrderId}>Order #{selectedOrder?.id}</Text>
              </View>
              <Pressable onPress={() => setSelectedOrder(null)} style={styles.invoiceClose}>
                <Feather name="x" size={22} color={theme.colors.text} />
              </Pressable>
            </View>

            <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
              {/* Customer & Date */}
              <View style={styles.invoiceMetaRow}>
                <View style={styles.invoiceMetaBlock}>
                  <Text style={styles.invoiceMetaLabel}>Customer</Text>
                  <Text style={styles.invoiceMetaValue}>{selectedCustomer?.name || 'Walk-in'}</Text>
                </View>
                <View style={[styles.invoiceMetaBlock, { alignItems: 'flex-end' }]}>
                  <Text style={styles.invoiceMetaLabel}>Date</Text>
                  <Text style={styles.invoiceMetaValue}>{formatDate(selectedOrder?.created_at)}</Text>
                  <Text style={{ fontSize: 12, color: theme.colors.textSecondary }}>{formatTime(selectedOrder?.created_at)}</Text>
                </View>
              </View>

              {/* Line Items Table */}
              <View style={styles.invoiceTable}>
                <View style={styles.invoiceTableHeader}>
                  <Text style={[styles.invoiceThText, { flex: 3 }]}>Item</Text>
                  <Text style={[styles.invoiceThText, { flex: 1, textAlign: 'center' }]}>Qty</Text>
                  <Text style={[styles.invoiceThText, { flex: 1.5, textAlign: 'right' }]}>Price</Text>
                  <Text style={[styles.invoiceThText, { flex: 1.5, textAlign: 'right' }]}>Total</Text>
                </View>
                {selectedOrder?.items?.map((item, idx) => (
                  <View key={idx} style={styles.invoiceTableRow}>
                    <Text style={[styles.invoiceTdText, { flex: 3 }]} numberOfLines={2}>{item.product_name}</Text>
                    <Text style={[styles.invoiceTdText, { flex: 1, textAlign: 'center' }]}>{item.quantity}</Text>
                    <Text style={[styles.invoiceTdText, { flex: 1.5, textAlign: 'right' }]}>₹{parseFloat(item.price).toFixed(2)}</Text>
                    <Text style={[styles.invoiceTdText, { flex: 1.5, textAlign: 'right', fontWeight: '600' }]}>₹{(item.quantity * item.price).toFixed(2)}</Text>
                  </View>
                ))}
              </View>

              {/* Totals */}
              <View style={styles.invoiceTotals}>
                <View style={styles.invoiceTotalRow}>
                  <Text style={styles.invoiceTotalLabel}>Payment Method</Text>
                  <View style={styles.paymentBadge}>
                    <Text style={styles.paymentBadgeText}>{selectedOrder?.payment_type || 'Cash'}</Text>
                  </View>
                </View>
                <View style={[styles.invoiceTotalRow, styles.invoiceGrandTotal]}>
                  <Text style={styles.invoiceGrandLabel}>Total</Text>
                  <Text style={styles.invoiceGrandValue}>₹{parseFloat(selectedOrder?.total || 0).toFixed(2)}</Text>
                </View>
              </View>
            </ScrollView>

            {/* Invoice Actions */}
            <View style={styles.invoiceActions}>
              <Pressable style={styles.invoiceActionBtn} onPress={() => {
                Alert.alert('Print', 'Connect a thermal printer in Settings to print invoices.');
              }}>
                <Feather name="printer" size={18} color={theme.colors.text} />
                <Text style={styles.invoiceActionText}>Print</Text>
              </Pressable>
              <Pressable style={styles.invoiceActionBtn} onPress={handleShareInvoice}>
                <Feather name="share-2" size={18} color={theme.colors.text} />
                <Text style={styles.invoiceActionText}>Share</Text>
              </Pressable>
              <Pressable style={styles.invoiceActionBtn} onPress={handleEmailInvoice}>
                <Feather name="mail" size={18} color={theme.colors.text} />
                <Text style={styles.invoiceActionText}>Email</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },

  // Page Header
  pageHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14 },
  pageHeaderLeft: { flexDirection: 'row', alignItems: 'center' },
  pageTitle: { ...theme.typography.headingXl },
  countBadge: { marginLeft: 8, backgroundColor: theme.colors.surfaceSubdued, paddingHorizontal: 8, paddingVertical: 2, borderRadius: theme.borderRadius.pill },
  countBadgeText: { fontSize: 12, fontWeight: '600', color: theme.colors.textSecondary },
  addBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 7, borderRadius: theme.borderRadius.md, backgroundColor: theme.colors.primary },
  addBtnText: { color: 'white', fontSize: 13, fontWeight: '600' },

  // Search
  searchRow: { paddingHorizontal: 16, paddingBottom: 12 },
  searchBox: { flexDirection: 'row', alignItems: 'center', height: 40, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.borderRadius.md, paddingHorizontal: 12, backgroundColor: theme.colors.surface },
  searchInput: { flex: 1, height: '100%', fontSize: 14, color: theme.colors.text },

  // Content Layout
  contentRow: { flex: 1, flexDirection: 'row' },
  listPane: { flex: 1, maxWidth: 420, borderRightWidth: 1, borderRightColor: theme.colors.border, backgroundColor: theme.colors.surface },
  detailPane: { flex: 2, backgroundColor: theme.colors.background },
  listContent: { paddingBottom: 20 },

  // Customer Row
  customerRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: theme.colors.borderSubdued },
  customerRowActive: { backgroundColor: theme.colors.primaryLight },
  customerRowPressed: { backgroundColor: theme.colors.surfaceHovered },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: theme.colors.surfaceSubdued, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  avatarText: { fontSize: 16, fontWeight: '700', color: theme.colors.textSecondary },
  custInfo: { flex: 1, marginRight: 10 },
  custName: { fontSize: 14, fontWeight: '600', color: theme.colors.text },
  custSub: { fontSize: 12, color: theme.colors.textSecondary, marginTop: 2 },
  debtBadge: { backgroundColor: theme.colors.criticalLight, paddingHorizontal: 8, paddingVertical: 3, borderRadius: theme.borderRadius.pill },
  debtBadgeText: { color: theme.colors.critical, fontSize: 12, fontWeight: '700' },
  clearBadge: { width: 28, height: 28, borderRadius: 14, backgroundColor: theme.colors.successLight, justifyContent: 'center', alignItems: 'center' },

  // Detail View
  detailScroll: { flex: 1 },
  detailContent: { padding: 24, paddingBottom: 60 },
  detailEmpty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  detailEmptyText: { fontSize: 14, color: theme.colors.textMuted },
  detailBack: { padding: 4, marginBottom: 16 },
  detailHeaderInfo: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  avatarLg: { width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center' },
  avatarLgText: { fontSize: 24, fontWeight: '700', color: 'white' },
  detailName: { ...theme.typography.headingXl, marginBottom: 4 },
  detailContact: { fontSize: 13, color: theme.colors.textSecondary },

  // Stats
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  statCard: { flex: 1, backgroundColor: theme.colors.surface, padding: 16, borderRadius: theme.borderRadius.lg, borderWidth: 1, borderColor: theme.colors.border, alignItems: 'center', ...theme.shadows.card },
  statValue: { ...theme.typography.headingXl, marginBottom: 4 },
  statLabel: { ...theme.typography.caption },

  // Action Row
  actionRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 10, borderRadius: theme.borderRadius.md, borderWidth: 1, borderColor: theme.colors.primary, backgroundColor: theme.colors.primaryLight },
  actionBtnText: { fontSize: 13, fontWeight: '600', color: theme.colors.primary },

  // Orders
  ordersSection: {},
  sectionTitle: { ...theme.typography.label, marginBottom: 16 },
  ordersEmpty: { paddingVertical: 40, alignItems: 'center' },
  ordersEmptyText: { fontSize: 14, color: theme.colors.textMuted },
  orderCard: { backgroundColor: theme.colors.surface, borderRadius: theme.borderRadius.lg, borderWidth: 1, borderColor: theme.colors.border, marginBottom: 10, overflow: 'hidden', ...theme.shadows.card },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: 14 },
  orderDate: { fontSize: 14, fontWeight: '600', color: theme.colors.text },
  orderTime: { fontSize: 12, color: theme.colors.textSecondary, marginTop: 2 },
  orderTotal: { fontSize: 16, fontWeight: '700', color: theme.colors.text },
  paymentBadge: { marginTop: 4, backgroundColor: theme.colors.surfaceSubdued, paddingHorizontal: 8, paddingVertical: 2, borderRadius: theme.borderRadius.pill },
  paymentBadgeText: { fontSize: 11, fontWeight: '600', color: theme.colors.textSecondary },
  orderItems: { borderTopWidth: 1, borderTopColor: theme.colors.borderSubdued, paddingHorizontal: 14, paddingVertical: 8 },
  orderItemRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
  orderItemName: { flex: 1, fontSize: 13, color: theme.colors.text },
  orderItemQty: { fontSize: 13, color: theme.colors.textSecondary, marginHorizontal: 12 },
  orderItemPrice: { fontSize: 13, fontWeight: '600', color: theme.colors.text, minWidth: 60, textAlign: 'right' },
  orderTapHint: { position: 'absolute', right: 14, top: '50%', marginTop: -8 },

  // Empty
  emptyContainer: { paddingTop: 60, alignItems: 'center' },
  emptyText: { ...theme.typography.headingLg, color: theme.colors.textMuted, marginBottom: 6 },
  emptySubtext: { fontSize: 13, color: theme.colors.textSecondary },

  // Modals
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: theme.colors.surface, borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 24, paddingBottom: Platform.OS === 'ios' ? 40 : 24 },
  modalTitle: { ...theme.typography.displayMd, marginBottom: 4 },
  modalSubtitle: { ...theme.typography.body, color: theme.colors.textSecondary, marginBottom: 20 },
  fieldGroup: { marginBottom: 14 },
  fieldLabel: { fontSize: 13, fontWeight: '500', color: theme.colors.text, marginBottom: 6 },
  modalInput: { height: 44, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.borderRadius.md, paddingHorizontal: 12, backgroundColor: theme.colors.surface, fontSize: 14, color: theme.colors.text },
  amountInputRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.borderRadius.md, paddingHorizontal: 12, width: '100%', marginBottom: 24, backgroundColor: theme.colors.surface },
  currencySymbol: { fontSize: 22, fontWeight: '600', color: theme.colors.textSecondary, marginRight: 8 },
  amountInput: { flex: 1, height: 56, fontSize: 28, fontWeight: '700', color: theme.colors.text },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: 20 },
  modalCancel: { flex: 1, height: 44, justifyContent: 'center', alignItems: 'center' },
  modalCancelText: { fontWeight: '500', color: theme.colors.textSecondary, fontSize: 14 },
  modalConfirm: { flex: 2, height: 44, backgroundColor: theme.colors.primary, borderRadius: theme.borderRadius.md, justifyContent: 'center', alignItems: 'center' },
  modalConfirmText: { color: 'white', fontWeight: '600', fontSize: 14 },

  // Invoice Modal
  invoiceOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 16 },
  invoiceCard: { backgroundColor: theme.colors.surface, borderRadius: 16, width: '100%', maxWidth: 500, maxHeight: '90%', overflow: 'hidden', ...theme.shadows.overlay },
  invoiceHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: 20, borderBottomWidth: 1, borderBottomColor: theme.colors.border },
  invoiceTitle: { ...theme.typography.displayMd },
  invoiceOrderId: { fontSize: 13, color: theme.colors.textSecondary, marginTop: 2 },
  invoiceClose: { padding: 4 },
  invoiceMetaRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: theme.colors.borderSubdued },
  invoiceMetaBlock: {},
  invoiceMetaLabel: { ...theme.typography.caption, marginBottom: 4 },
  invoiceMetaValue: { fontSize: 14, fontWeight: '600', color: theme.colors.text },
  invoiceTable: { paddingHorizontal: 20, paddingTop: 16 },
  invoiceTableHeader: { flexDirection: 'row', paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: theme.colors.border },
  invoiceThText: { fontSize: 11, fontWeight: '600', color: theme.colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5 },
  invoiceTableRow: { flexDirection: 'row', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: theme.colors.borderSubdued, alignItems: 'center' },
  invoiceTdText: { fontSize: 13, color: theme.colors.text },
  invoiceTotals: { padding: 20, borderTopWidth: 1, borderTopColor: theme.colors.border, marginTop: 8 },
  invoiceTotalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 },
  invoiceTotalLabel: { fontSize: 13, color: theme.colors.textSecondary },
  invoiceTotalValue: { fontSize: 14, fontWeight: '500', color: theme.colors.text },
  invoiceGrandTotal: { borderTopWidth: 1, borderTopColor: theme.colors.border, paddingTop: 12, marginTop: 8 },
  invoiceGrandLabel: { fontSize: 16, fontWeight: '700', color: theme.colors.text },
  invoiceGrandValue: { fontSize: 20, fontWeight: '700', color: theme.colors.primary },
  invoiceActions: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: theme.colors.border, paddingVertical: 12, paddingHorizontal: 20, gap: 12 },
  invoiceActionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12, borderRadius: theme.borderRadius.md, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surfaceSubdued },
  invoiceActionText: { fontSize: 13, fontWeight: '600', color: theme.colors.text },
});

