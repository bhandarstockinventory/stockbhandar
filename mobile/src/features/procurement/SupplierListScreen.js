import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { StyleSheet, View, Text, Pressable, TextInput, Modal, Alert, RefreshControl, ScrollView } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { supplierActions } from '../../api/client';
import * as Haptics from 'expo-haptics';

export default function SupplierListScreen({ navigation }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [suppliers, setSuppliers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', gstin: '', address: '', paymentTerms: 'Net 30' });

  const fetch = useCallback(async () => {
    try {
      const res = await supplierActions.getAll();
      setSuppliers(res.data);
    } catch (e) { console.error('Fetch suppliers error:', e.message); }
  }, []);

  useEffect(() => { fetch().finally(() => setIsLoading(false)); }, [fetch]);

  const handleSave = async () => {
    if (!form.name.trim()) return Alert.alert('Error', 'Name is required');
    try {
      await supplierActions.create(form);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShowModal(false);
      setForm({ name: '', phone: '', email: '', gstin: '', address: '', paymentTerms: 'Net 30' });
      fetch();
    } catch (e) {
      Alert.alert('Error', e.response?.data?.error || 'Failed to create supplier');
    }
  };

  const renderSupplier = useCallback(({ item }) => (
    <Pressable style={styles.card} onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}>
      <View style={styles.cardLeft}>
        <View style={styles.avatar}>
          <Feather name="truck" size={20} color={theme.colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{item.name}</Text>
          {item.phone && <Text style={styles.sub}>{item.phone}</Text>}
          {item.gstin && <Text style={styles.gstin}>GSTIN: {item.gstin}</Text>}
        </View>
      </View>
      <View style={styles.cardRight}>
        <Text style={styles.terms}>{item.payment_terms}</Text>
      </View>
    </Pressable>
  ), [styles, theme]);

  return (
    <View style={styles.container}>
      <FlashList
        estimatedItemSize={80}
        data={suppliers}
        keyExtractor={i => i.id.toString()}
        renderItem={renderSupplier}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={false} onRefresh={fetch} colors={[theme.colors.primary]} />}
        ListEmptyComponent={!isLoading && (
          <View style={styles.empty}>
            <Feather name="truck" size={56} color={theme.colors.textMuted} style={{ opacity: 0.5, marginBottom: 16 }} />
            <Text style={styles.emptyTitle}>No Suppliers Yet</Text>
            <Text style={styles.emptySub}>Add your first supplier to start creating purchase orders</Text>
          </View>
        )}
      />

      <Pressable style={styles.fab} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setShowModal(true); }}>
        <Feather name="plus" size={24} color="white" />
      </Pressable>

      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Supplier</Text>
              <Pressable onPress={() => setShowModal(false)}><Feather name="x" size={24} color={theme.colors.text} /></Pressable>
            </View>
            <ScrollView style={{ maxHeight: 400 }}>
              {[
                { key: 'name', label: 'Company Name *', icon: 'briefcase' },
                { key: 'phone', label: 'Phone', icon: 'phone', keyboard: 'phone-pad' },
                { key: 'email', label: 'Email', icon: 'mail', keyboard: 'email-address' },
                { key: 'gstin', label: 'GSTIN', icon: 'hash' },
                { key: 'address', label: 'Address', icon: 'map-pin', multiline: true },
                { key: 'paymentTerms', label: 'Payment Terms', icon: 'clock' },
              ].map(f => (
                <View key={f.key} style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>{f.label}</Text>
                  <View style={styles.inputRow}>
                    <Feather name={f.icon} size={16} color={theme.colors.textMuted} />
                    <TextInput
                      style={[styles.input, f.multiline && { height: 70, textAlignVertical: 'top' }]}
                      value={form[f.key]}
                      onChangeText={v => setForm(p => ({ ...p, [f.key]: v }))}
                      placeholder={f.label.replace(' *', '')}
                      placeholderTextColor={theme.colors.textMuted}
                      keyboardType={f.keyboard || 'default'}
                      multiline={f.multiline}
                    />
                  </View>
                </View>
              ))}
            </ScrollView>
            <Pressable style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>Save Supplier</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  list: { padding: 16, paddingBottom: 100 },
  card: { backgroundColor: theme.colors.surface, borderRadius: 14, padding: 16, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: theme.colors.border },
  cardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 14 },
  avatar: { width: 44, height: 44, borderRadius: 12, backgroundColor: theme.colors.primary + '15', justifyContent: 'center', alignItems: 'center' },
  name: { fontSize: 15, fontWeight: '700', color: theme.colors.text },
  sub: { fontSize: 13, color: theme.colors.textMuted, marginTop: 2 },
  gstin: { fontSize: 11, color: theme.colors.primary, fontWeight: '600', marginTop: 3 },
  cardRight: { alignItems: 'flex-end' },
  terms: { fontSize: 12, color: theme.colors.textMuted, fontWeight: '600', backgroundColor: theme.colors.background, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  empty: { paddingTop: 80, alignItems: 'center' },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: theme.colors.text, marginBottom: 8 },
  emptySub: { fontSize: 14, color: theme.colors.textMuted, textAlign: 'center', maxWidth: 260 },
  fab: { position: 'absolute', bottom: 24, right: 24, width: 60, height: 60, borderRadius: 30, backgroundColor: theme.colors.primary, justifyContent: 'center', alignItems: 'center', elevation: 6, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: theme.colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '80%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: theme.colors.text },
  inputGroup: { marginBottom: 16 },
  inputLabel: { fontSize: 13, fontWeight: '600', color: theme.colors.textMuted, marginBottom: 6 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: theme.colors.background, borderRadius: 12, paddingHorizontal: 14, borderWidth: 1, borderColor: theme.colors.border },
  input: { flex: 1, fontSize: 15, color: theme.colors.text, paddingVertical: 12 },
  saveBtn: { backgroundColor: theme.colors.primary, paddingVertical: 16, borderRadius: 14, alignItems: 'center', marginTop: 12 },
  saveBtnText: { color: 'white', fontSize: 16, fontWeight: '700' },
});
