import React, { useState, useMemo } from 'react';
import { StyleSheet, View, Text, Pressable, Modal, ScrollView, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';

const DENOMINATIONS = [
  { label: '₹500', value: 500 },
  { label: '₹200', value: 200 },
  { label: '₹100', value: 100 },
  { label: '₹50', value: 50 },
  { label: '₹20', value: 20 },
  { label: '₹10', value: 10 },
  { label: '₹5', value: 5 },
  { label: '₹2', value: 2 },
  { label: '₹1', value: 1 },
];

export default function CoinNotesModal({ visible, onClose, onConfirm }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [counts, setCounts] = useState(DENOMINATIONS.map(() => 0));

  const total = counts.reduce((sum, c, i) => sum + c * DENOMINATIONS[i].value, 0);

  const updateCount = (index, delta) => {
    setCounts(prev => {
      const next = [...prev];
      next[index] = Math.max(0, next[index] + delta);
      return next;
    });
  };

  const handleConfirm = () => {
    onConfirm(total);
    setCounts(DENOMINATIONS.map(() => 0));
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Coins / Notes</Text>
            <Pressable onPress={onClose}><Feather name="x" size={24} color={theme.colors.textMuted} /></Pressable>
          </View>

          <ScrollView style={styles.grid} showsVerticalScrollIndicator={false}>
            <View style={styles.denomGrid}>
              {DENOMINATIONS.map((d, i) => (
                <View key={d.value} style={styles.denomRow}>
                  <Pressable style={styles.counterBtn} onPress={() => updateCount(i, -1)}>
                    <Feather name="minus" size={16} color={theme.colors.text} />
                  </Pressable>
                  <Text style={styles.counterValue}>{counts[i]}</Text>
                  <Pressable style={styles.counterBtn} onPress={() => updateCount(i, 1)}>
                    <Feather name="plus" size={16} color={theme.colors.text} />
                  </Pressable>
                  <Text style={styles.denomLabel}>{d.label}</Text>
                </View>
              ))}
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <Pressable style={styles.confirmBtn} onPress={handleConfirm}>
              <Text style={styles.confirmBtnText}>Confirm</Text>
            </Pressable>
            <Text style={styles.totalText}>Total ₹{total.toFixed(2)}</Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (theme) => StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  container: { width: '90%', maxWidth: 500, backgroundColor: theme.colors.surface, borderRadius: 16, padding: 24, maxHeight: '80%' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 20, fontWeight: '800', color: theme.colors.text },
  grid: { maxHeight: 400 },
  denomGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  denomRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.background, borderRadius: 8, padding: 8, width: '48%', borderWidth: 1, borderColor: theme.colors.border },
  counterBtn: { width: 32, height: 32, borderRadius: 6, backgroundColor: theme.colors.surface, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: theme.colors.border },
  counterValue: { width: 40, textAlign: 'center', fontSize: 16, fontWeight: '700', color: theme.colors.text },
  denomLabel: { flex: 1, textAlign: 'right', fontSize: 14, fontWeight: '600', color: theme.colors.textMuted },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, paddingTop: 16, borderTopWidth: 1, borderColor: theme.colors.border },
  confirmBtn: { backgroundColor: theme.colors.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 },
  confirmBtnText: { color: 'white', fontWeight: '700', fontSize: 16 },
  totalText: { fontSize: 20, fontWeight: '800', color: theme.colors.text },
});

