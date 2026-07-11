import React, { useMemo } from 'react';
import { StyleSheet, View, Text, Pressable, TextInput, ScrollView, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';

/**
 * ClosingRegisterView — Complete register closing flow.
 * Displays session summary (Cash, Card, Customer Account sections),
 * cash/card count inputs, notes, and action buttons.
 * Extracted from BillingScreen lines 762-847.
 */
export default function ClosingRegisterView({
  sessionSummary,
  closingCash,
  setClosingCash,
  closingCardCount,
  setClosingCardCount,
  closingNote,
  setClosingNote,
  onCloseSession,
  onDiscard,
  onCashIO,
  onCoinNotes,
  onDailySaleDownload,
}) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  if (!sessionSummary) return null;

  const cashDifference = parseFloat(closingCash || 0) - sessionSummary.expectedCash;
  const cardDifference = parseFloat(closingCardCount || 0) - sessionSummary.cardTotal;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Closing Register</Text>
        <Text style={styles.meta}>{sessionSummary.totalOrders} orders: ₹ {sessionSummary.grandTotal.toFixed(2)}</Text>
      </View>

      {/* Cash Section */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Cash</Text>
          <Text style={styles.sectionTotal}>₹ {sessionSummary.expectedCash.toFixed(2)}</Text>
        </View>
        <View style={styles.row}><Text style={styles.rowLabel}>Opening</Text><Text style={styles.rowValue}>₹ {sessionSummary.openingCash.toFixed(2)}</Text></View>
        <View style={styles.row}><Text style={styles.rowLabel}>Payments in Cash</Text><Text style={styles.rowValue}>₹ {sessionSummary.cashTotal.toFixed(2)}</Text></View>
        <View style={styles.row}><Text style={styles.rowLabel}>Cash In / Out</Text><Text style={styles.rowValue}>+ ₹ {(sessionSummary.cashIn - sessionSummary.cashOut).toFixed(2)}</Text></View>
        <View style={styles.row}><Text style={styles.rowLabel}>Counted</Text><Text style={styles.rowValue}>₹ {closingCash}</Text></View>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Difference</Text>
          <Text style={[styles.rowValue, { color: Math.abs(cashDifference) > 0.01 ? theme.colors.danger : theme.colors.primary }]}>
            ₹ {cashDifference.toFixed(2)}
          </Text>
        </View>
      </View>

      {/* Card Section */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Card</Text>
          <Text style={styles.sectionTotal}>₹ {sessionSummary.cardTotal.toFixed(2)}</Text>
        </View>
        <View style={styles.row}><Text style={styles.rowLabel}>Counted</Text><Text style={styles.rowValue}>₹ {closingCardCount}</Text></View>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Difference</Text>
          <Text style={styles.rowValue}>₹ {cardDifference.toFixed(2)}</Text>
        </View>
      </View>

      {/* Customer Account Section */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Customer Account</Text>
          <Text style={styles.sectionTotal}>₹ {sessionSummary.creditTotal.toFixed(2)}</Text>
        </View>
      </View>

      {/* Inputs Row */}
      <View style={styles.inputsRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.inputLabel}>Cash Count</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              keyboardType="decimal-pad"
              value={closingCash}
              onChangeText={setClosingCash}
              accessibilityLabel="Counted cash amount"
            />
            <Pressable style={styles.calcBtn} onPress={onCoinNotes} accessibilityLabel="Open coin and notes calculator">
              <Feather name="grid" size={18} color={theme.colors.text} />
            </Pressable>
          </View>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.inputLabel}>Card Count</Text>
          <TextInput
            style={styles.input}
            keyboardType="decimal-pad"
            value={closingCardCount}
            onChangeText={setClosingCardCount}
            accessibilityLabel="Counted card amount"
          />
        </View>
      </View>

      {/* Notes Row */}
      <View style={styles.notesRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.inputLabel}>Opening Note</Text>
          <View style={[styles.noteBox, { backgroundColor: theme.colors.background }]}>
            <Text style={styles.noteText}>Opening cash: ₹{sessionSummary.openingCash.toFixed(2)}</Text>
          </View>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.inputLabel}>Closing Note</Text>
          <TextInput
            style={[styles.input, { height: 100, textAlignVertical: 'top', paddingTop: 12 }]}
            multiline
            placeholder="Add a closing note..."
            value={closingNote}
            onChangeText={setClosingNote}
            accessibilityLabel="Closing note"
          />
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionsRow}>
        <Pressable style={styles.closeBtn} onPress={onCloseSession} accessibilityLabel="Close register" accessibilityRole="button">
          <Text style={styles.closeBtnText}>Close Register</Text>
        </Pressable>
        <Pressable style={styles.discardBtn} onPress={onDiscard} accessibilityLabel="Discard and go back" accessibilityRole="button">
          <Text style={styles.discardBtnText}>Discard</Text>
        </Pressable>
        <View style={{ flex: 1 }} />
        <Pressable style={styles.actionBtn} onPress={onCashIO} accessibilityLabel="Record cash in or out" accessibilityRole="button">
          <Text style={styles.actionBtnText}>Cash In/Out</Text>
        </Pressable>
        <Pressable style={styles.actionBtn} onPress={onDailySaleDownload} accessibilityLabel="Download daily sale report" accessibilityRole="button">
          <Feather name="download" size={14} color={theme.colors.text} style={{ marginRight: 6 }} />
          <Text style={styles.actionBtnText}>Daily Sale</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: 24, paddingBottom: 60 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  title: { ...theme.typography.displayMd, color: theme.colors.text },
  meta: { fontSize: 13, fontWeight: '600', color: theme.colors.primary },
  sectionCard: { backgroundColor: theme.colors.surface, borderRadius: theme.borderRadius.lg, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: theme.colors.border, ...theme.shadows.card },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { ...theme.typography.headingLg, color: theme.colors.text },
  sectionTotal: { ...theme.typography.headingLg, color: theme.colors.text },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4, paddingLeft: 12 },
  rowLabel: { fontSize: 13, color: theme.colors.textSecondary },
  rowValue: { fontSize: 13, fontWeight: '600', color: theme.colors.text },
  inputsRow: { flexDirection: 'row', gap: 16, marginTop: 24 },
  inputLabel: { ...theme.typography.caption, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.borderRadius.md, paddingHorizontal: 12, height: 44, fontSize: 16, fontWeight: '700', color: theme.colors.text, backgroundColor: theme.colors.surface },
  calcBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.borderRadius.md, marginLeft: 8 },
  notesRow: { flexDirection: 'row', gap: 16, marginTop: 20 },
  noteBox: { padding: 12, borderRadius: theme.borderRadius.md, borderWidth: 1, borderColor: theme.colors.border, minHeight: 80 },
  noteText: { fontSize: 13, color: theme.colors.textSecondary },
  actionsRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 24, paddingTop: 20, borderTopWidth: 1, borderColor: theme.colors.border, flexWrap: 'wrap' },
  closeBtn: { backgroundColor: theme.colors.critical, paddingHorizontal: 20, paddingVertical: 12, borderRadius: theme.borderRadius.md },
  closeBtnText: { color: 'white', fontWeight: '600', fontSize: 14 },
  discardBtn: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: theme.borderRadius.md, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border },
  discardBtnText: { fontWeight: '500', color: theme.colors.text, fontSize: 13 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderRadius: theme.borderRadius.md, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border },
  actionBtnText: { fontWeight: '500', color: theme.colors.text, fontSize: 13 },
});
