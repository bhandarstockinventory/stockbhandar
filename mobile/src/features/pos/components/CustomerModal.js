import React, { useMemo } from 'react';
import { StyleSheet, View, Text, Pressable, TextInput, Modal, KeyboardAvoidingView, Platform } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';

/**
 * CustomerModal — Select or create a customer for the current sale.
 * Extracted from BillingScreen lines 860-921.
 */
export default function CustomerModal({
  visible,
  onClose,
  customers,
  selectedCustomer,
  onSelectCustomer,
  customerSearch,
  onSearchChange,
  isCreatingCustomer,
  setIsCreatingCustomer,
  newCustomerName,
  setNewCustomerName,
  newCustomerPhone,
  setNewCustomerPhone,
  onCreateCustomer,
  // Optional: auto-checkout after customer selection for Customer Account payment
  autoCheckout,
}) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
    (c.phone && c.phone.includes(customerSearch))
  );

  return (
    <Modal visible={visible} transparent animationType="slide">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.overlay}>
        <View style={styles.content}>
          <View style={styles.headerRow}>
            <Text style={styles.title}>{isCreatingCustomer ? 'New Customer' : 'Select Customer'}</Text>
            <Pressable
              onPress={onClose}
              accessibilityLabel="Close customer modal"
              accessibilityRole="button"
              hitSlop={8}
            >
              <Feather name="x" size={24} color={theme.colors.textMuted} />
            </Pressable>
          </View>

          {isCreatingCustomer ? (
            <View style={styles.createForm}>
              <TextInput
                style={styles.createInput}
                placeholder="Customer Name *"
                placeholderTextColor={theme.colors.textMuted}
                value={newCustomerName}
                onChangeText={setNewCustomerName}
                autoFocus
                accessibilityLabel="Customer name, required"
              />
              <TextInput
                style={styles.createInput}
                placeholder="Phone Number (Optional)"
                placeholderTextColor={theme.colors.textMuted}
                value={newCustomerPhone}
                onChangeText={setNewCustomerPhone}
                keyboardType="phone-pad"
                accessibilityLabel="Customer phone number, optional"
              />
              <View style={styles.createActions}>
                <Pressable style={[styles.cancelBtn, { flex: 1 }]} onPress={() => setIsCreatingCustomer(false)}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </Pressable>
                <Pressable style={[styles.saveBtn, { flex: 1 }]} onPress={onCreateCustomer}>
                  <Text style={styles.saveBtnText}>Save</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <>
              <View style={styles.searchRow}>
                <View style={[styles.searchContainer, { flex: 1, marginHorizontal: 0, marginBottom: 0 }]}>
                  <Feather name="search" size={18} color={theme.colors.textMuted} style={{ marginRight: 8 }} />
                  <TextInput
                    style={styles.searchInput}
                    placeholder="Search customers..."
                    placeholderTextColor={theme.colors.textMuted}
                    value={customerSearch}
                    onChangeText={onSearchChange}
                    accessibilityLabel="Search customers by name or phone"
                  />
                </View>
                <Pressable style={styles.newBtn} onPress={() => setIsCreatingCustomer(true)} accessibilityLabel="Create new customer">
                  <Feather name="plus" size={16} color="white" />
                  <Text style={{ color: 'white', fontWeight: 'bold', marginLeft: 4 }}>New</Text>
                </Pressable>
              </View>

              <FlashList
                estimatedItemSize={80}
                data={filteredCustomers}
                keyExtractor={i => i.id.toString()}
                style={{ maxHeight: 400 }}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => {
                  const isSelected = selectedCustomer?.id === item.id;
                  return (
                    <Pressable
                      style={[styles.customerRow, isSelected && styles.customerRowSelected]}
                      onPress={() => {
                        onSelectCustomer(item);
                        if (autoCheckout) {
                          setTimeout(autoCheckout, 300);
                        }
                      }}
                      accessibilityLabel={`Select customer ${item.name}${item.phone ? `, phone ${item.phone}` : ''}`}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                    >
                      <View>
                        <Text style={[styles.customerName, isSelected && styles.customerNameSelected]}>{item.name}</Text>
                        <Text style={styles.customerPhone}>{item.phone || 'No phone provided'}</Text>
                      </View>
                      <Feather name="chevron-right" size={20} color={theme.colors.border} />
                    </Pressable>
                  );
                }}
                ListEmptyComponent={
                  <Text style={styles.emptyText}>No customers found.</Text>
                }
              />
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const createStyles = (theme) => StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  content: { width: '90%', maxWidth: 500, minHeight: 400, backgroundColor: theme.colors.surface, borderRadius: theme.borderRadius.lg, padding: 20, ...theme.shadows.overlay, alignSelf: 'center' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  title: { ...theme.typography.displayMd, color: theme.colors.text, marginBottom: 4 },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.background, borderRadius: theme.borderRadius.md, paddingHorizontal: 12, height: 44, borderWidth: 1, borderColor: theme.colors.border },
  searchInput: { flex: 1, height: '100%', fontSize: 14, color: theme.colors.text },
  newBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.primary, paddingHorizontal: 14, paddingVertical: 10, borderRadius: theme.borderRadius.md },
  customerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderColor: theme.colors.border },
  customerRowSelected: { backgroundColor: theme.colors.primaryLight, borderRadius: theme.borderRadius.md, paddingHorizontal: 12, borderBottomWidth: 0, borderWidth: 1, borderColor: theme.colors.primary },
  customerName: { fontSize: 15, fontWeight: '600', color: theme.colors.text, marginBottom: 2 },
  customerNameSelected: { color: theme.colors.primary },
  customerPhone: { fontSize: 13, color: theme.colors.textSecondary },
  emptyText: { textAlign: 'center', padding: 20, color: theme.colors.textMuted },
  createForm: { marginTop: 8 },
  createInput: { backgroundColor: theme.colors.surfaceSubdued, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.borderRadius.md, paddingHorizontal: 12, height: 44, fontSize: 14, marginBottom: 10, color: theme.colors.text },
  createActions: { flexDirection: 'row', gap: 12, marginTop: 16 },
  cancelBtn: { paddingVertical: 14, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.borderRadius.md, alignItems: 'center' },
  cancelBtnText: { color: theme.colors.text, fontWeight: '600', fontSize: 14 },
  saveBtn: { paddingVertical: 14, backgroundColor: theme.colors.primary, borderRadius: theme.borderRadius.md, alignItems: 'center' },
  saveBtnText: { color: 'white', fontWeight: '600', fontSize: 16 },
});
