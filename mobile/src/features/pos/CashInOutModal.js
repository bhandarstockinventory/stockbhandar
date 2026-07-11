import React, { useState, useEffect, useMemo } from 'react';
import { StyleSheet, View, Text, Pressable, Modal, TextInput, FlatList, Alert, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { sessionActions } from '../../api/client';
import { useTheme } from '../../context/ThemeContext';
import * as Haptics from 'expo-haptics';

export default function CashInOutModal({ visible, onClose, onSuccess }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [type, setType] = useState('IN');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      sessionActions.getCashIOHistory()
        .then(res => setHistory(res.data))
        .catch(() => {});
    }
  }, [visible]);

  const handleConfirm = async () => {
    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      Alert.alert('Validation', 'Enter a valid amount.');
      return;
    }

    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await sessionActions.cashInOut({ type, amount: parsedAmount, reason: reason || `Cash ${type}` });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setAmount('');
      setReason('');
      onSuccess?.();
      onClose();
    } catch (e) {
      Alert.alert('Error', e.response?.data?.error || 'Failed to record cash movement.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.container}>
          {!showHistory ? (
            <>
              <View style={styles.header}>
                <Text style={styles.title}>Cash In / Out</Text>
                <Pressable onPress={onClose}><Feather name="x" size={24} color={theme.colors.textMuted} /></Pressable>
              </View>

              <View style={styles.toggleRow}>
                <Pressable style={[styles.toggleBtn, type === 'IN' && styles.toggleBtnActive]} onPress={() => setType('IN')}>
                  <Text style={[styles.toggleText, type === 'IN' && styles.toggleTextActive]}>Cash In</Text>
                </Pressable>
                <Pressable style={[styles.toggleBtn, type === 'OUT' && styles.toggleBtnDanger]} onPress={() => setType('OUT')}>
                  <Text style={[styles.toggleText, type === 'OUT' && styles.toggleTextDanger]}>Cash Out</Text>
                </Pressable>
                <View style={{ flex: 1 }} />
                <View style={styles.amountInputWrap}>
                  <Text style={styles.currencySymbol}>₹</Text>
                  <TextInput
                    style={styles.amountInput}
                    keyboardType="decimal-pad"
                    placeholder="0.00"
                    value={amount}
                    onChangeText={setAmount}
                    autoFocus
                  />
                </View>
              </View>

              <Text style={styles.label}>Reason</Text>
              <TextInput
                style={styles.reasonInput}
                placeholder="e.g. Petty cash withdrawal"
                value={reason}
                onChangeText={setReason}
                multiline
              />

              <View style={styles.footer}>
                <Pressable style={styles.confirmBtn} onPress={handleConfirm} disabled={isLoading}>
                  <Text style={styles.confirmBtnText}>{isLoading ? 'Saving...' : 'Confirm'}</Text>
                </Pressable>
                <Pressable style={styles.discardBtn} onPress={onClose}>
                  <Text style={styles.discardBtnText}>Discard</Text>
                </Pressable>
                <View style={{ flex: 1 }} />
                <Pressable style={styles.detailsBtn} onPress={() => setShowHistory(true)}>
                  <Text style={styles.detailsBtnText}>Details</Text>
                </Pressable>
              </View>
            </>
          ) : (
            <>
              <View style={styles.header}>
                <Pressable onPress={() => setShowHistory(false)}><Feather name="arrow-left" size={20} color={theme.colors.text} /></Pressable>
                <Text style={[styles.title, { marginLeft: 12 }]}>Cash Movements</Text>
                <View style={{ flex: 1 }} />
                <Pressable onPress={onClose}><Feather name="x" size={24} color={theme.colors.textMuted} /></Pressable>
              </View>
              <FlatList
                data={history}
                keyExtractor={item => item.id.toString()}
                renderItem={({ item }) => (
                  <View style={styles.historyRow}>
                    <View style={[styles.typeBadge, { backgroundColor: item.type === 'IN' ? '#D1FAE5' : '#FEE2E2' }]}>
                      <Text style={{ fontSize: 12, fontWeight: '700', color: item.type === 'IN' ? '#059669' : '#DC2626' }}>{item.type}</Text>
                    </View>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={styles.historyReason}>{item.reason}</Text>
                      <Text style={styles.historyTime}>{new Date(item.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</Text>
                    </View>
                    <Text style={[styles.historyAmount, { color: item.type === 'IN' ? '#059669' : '#DC2626' }]}>
                      {item.type === 'IN' ? '+' : '-'}₹{parseFloat(item.amount).toFixed(2)}
                    </Text>
                  </View>
                )}
                ListEmptyComponent={<Text style={styles.emptyText}>No cash movements recorded yet.</Text>}
              />
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (theme) => StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  container: { backgroundColor: theme.colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: Platform.OS === 'ios' ? 40 : 24, maxHeight: '70%' },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 20, fontWeight: '800', color: theme.colors.text },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  toggleBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 6, backgroundColor: theme.colors.background, borderWidth: 1, borderColor: theme.colors.border },
  toggleBtnActive: { backgroundColor: '#D1FAE5', borderColor: '#10B981' },
  toggleBtnDanger: { backgroundColor: '#FEE2E2', borderColor: '#EF4444' },
  toggleText: { fontWeight: '700', color: theme.colors.textMuted },
  toggleTextActive: { color: '#059669' },
  toggleTextDanger: { color: '#DC2626' },
  amountInputWrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: theme.colors.border, borderRadius: 8, paddingHorizontal: 12, height: 44, backgroundColor: theme.colors.background },
  currencySymbol: { fontSize: 18, fontWeight: '600', color: theme.colors.textMuted, marginRight: 4 },
  amountInput: { fontSize: 18, fontWeight: '700', color: theme.colors.text, width: 100 },
  label: { ...theme.typography.label, marginBottom: 8 },
  reasonInput: { borderWidth: 1, borderColor: theme.colors.border, borderRadius: 8, padding: 16, minHeight: 80, backgroundColor: theme.colors.background, ...theme.typography.body, color: theme.colors.text, textAlignVertical: 'top', marginBottom: 20 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  confirmBtn: { backgroundColor: theme.colors.primary, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 8 },
  confirmBtnText: { color: 'white', fontWeight: '700', fontSize: 16 },
  discardBtn: { paddingHorizontal: 16, paddingVertical: 14, borderRadius: 8, backgroundColor: theme.colors.background, borderWidth: 1, borderColor: theme.colors.border },
  discardBtnText: { fontWeight: '600', color: theme.colors.text },
  detailsBtn: { paddingHorizontal: 16, paddingVertical: 14, borderRadius: 8, backgroundColor: theme.colors.background, borderWidth: 1, borderColor: theme.colors.border },
  detailsBtnText: { fontWeight: '600', color: theme.colors.text },
  historyRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderColor: theme.colors.border },
  typeBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 4 },
  historyReason: { ...theme.typography.body, fontWeight: '600' },
  historyTime: { ...theme.typography.bodySm, color: theme.colors.textMuted, marginTop: 2 },
  historyAmount: { fontSize: 16, fontWeight: '800' },
  emptyText: { textAlign: 'center', marginTop: 40, color: theme.colors.textMuted },
});

