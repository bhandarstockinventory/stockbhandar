import React, { useState, useEffect, useMemo } from 'react';
import { StyleSheet, View, Text, ScrollView, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { returnActions } from '../../api/client';
import * as Print from 'expo-print';
import { shareAsync } from 'expo-sharing';

export default function ReturnDetailScreen({ route }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [data, setData] = useState(null);

  useEffect(() => {
    (async () => {
      const res = await returnActions.getById(route.params.returnId);
      setData(res.data);
    })();
  }, [route.params.returnId]);

  if (!data) return (
    <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
      <Text style={{ color: theme.colors.textMuted }}>Loading...</Text>
    </View>
  );

  const handlePrint = async () => {
    const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<style>
  body { font-family: Arial, sans-serif; padding: 24px; color: #1e293b; }
  h1 { color: #dc2626; font-size: 20px; margin-bottom: 4px; }
  .meta { color: #64748b; font-size: 13px; }
  table { width: 100%; border-collapse: collapse; margin: 16px 0; }
  th { text-align: left; padding: 8px; background: #fee2e2; font-size: 12px; color: #dc2626; }
  td { padding: 8px; border-bottom: 1px solid #e2e8f0; font-size: 13px; }
  .total { font-size: 18px; font-weight: 700; color: #dc2626; text-align: right; }
</style></head><body>
  <h1>CREDIT NOTE</h1>
  <p class="meta">${data.credit_note_number} | ${new Date(data.return_date).toLocaleDateString('en-IN')}</p>
  <p class="meta">Original Sale: #${data.sale_id} | Refund: ${data.refund_method.toUpperCase()}</p>
  ${data.reason ? `<p class="meta">Reason: ${data.reason}</p>` : ''}
  <table>
    <thead><tr><th>Product</th><th>Qty</th><th>Rate</th><th>Total</th></tr></thead>
    <tbody>
      ${data.items.map(i => `<tr><td>${i.product_name}</td><td>${i.quantity}</td><td>₹${parseFloat(i.unit_price).toFixed(2)}</td><td>₹${parseFloat(i.total_price).toFixed(2)}</td></tr>`).join('')}
    </tbody>
  </table>
  <p>Subtotal: ₹${parseFloat(data.subtotal).toFixed(2)}</p>
  <p>GST: ₹${parseFloat(data.gst_amount).toFixed(2)}</p>
  <p class="total">Total Refund: ₹${parseFloat(data.total_refund).toFixed(2)}</p>
</body></html>`;

    const { uri } = await Print.printToFileAsync({ html });
    await shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      {/* Header */}
      <View style={styles.headerCard}>
        <View style={styles.returnIcon}>
          <Feather name="rotate-ccw" size={28} color={theme.colors.critical} />
        </View>
        <Text style={styles.cnNumber}>{data.credit_note_number}</Text>
        <Text style={styles.headerDate}>
          {new Date(data.return_date).toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
        </Text>
        <View style={styles.refundCard}>
          <Text style={styles.refundLabel}>Total Refund</Text>
          <Text style={styles.refundTotal}>₹{parseFloat(data.total_refund).toFixed(2)}</Text>
        </View>
      </View>

      {/* Info Rows */}
      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Original Sale</Text>
          <Text style={styles.infoValue}>#{data.sale_id} (₹{parseFloat(data.original_sale_total).toFixed(0)})</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Refund Method</Text>
          <Text style={styles.infoValue}>{data.refund_method.toUpperCase()}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Status</Text>
          <Text style={[styles.infoValue, { color: theme.colors.success }]}>{data.status}</Text>
        </View>
        {data.created_by_name && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Processed By</Text>
            <Text style={styles.infoValue}>{data.created_by_name}</Text>
          </View>
        )}
        {data.reason && (
          <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
            <Text style={styles.infoLabel}>Reason</Text>
            <Text style={[styles.infoValue, { flex: 1, textAlign: 'right' }]}>{data.reason}</Text>
          </View>
        )}
      </View>

      {/* Items */}
      <View style={styles.itemsCard}>
        <Text style={styles.itemsTitle}>Returned Items</Text>
        {data.items.map((item, i) => (
          <View key={i} style={styles.itemRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemName}>{item.product_name}</Text>
              {item.barcode && <Text style={styles.itemBarcode}>{item.barcode}</Text>}
            </View>
            <Text style={styles.itemQty}>×{item.quantity}</Text>
            <Text style={styles.itemTotal}>₹{parseFloat(item.total_price).toFixed(0)}</Text>
          </View>
        ))}
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Subtotal</Text>
          <Text style={styles.summaryValue}>₹{parseFloat(data.subtotal).toFixed(2)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>GST</Text>
          <Text style={styles.summaryValue}>₹{parseFloat(data.gst_amount).toFixed(2)}</Text>
        </View>
      </View>

      {/* Actions */}
      <Pressable style={styles.printBtn} onPress={handlePrint}>
        <Feather name="printer" size={18} color="white" />
        <Text style={styles.printBtnText}>Print / Share Credit Note</Text>
      </Pressable>
    </ScrollView>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },

  headerCard: { backgroundColor: theme.colors.surface, borderRadius: 16, padding: 24, alignItems: 'center', marginBottom: 16, borderWidth: 1, borderColor: theme.colors.border },
  returnIcon: { width: 56, height: 56, borderRadius: 28, backgroundColor: theme.colors.critical + '15', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  cnNumber: { fontSize: 18, fontWeight: '800', color: theme.colors.critical, letterSpacing: 0.5 },
  headerDate: { fontSize: 13, color: theme.colors.textMuted, marginTop: 4 },
  refundCard: { backgroundColor: theme.colors.critical + '10', borderRadius: 12, paddingVertical: 14, paddingHorizontal: 24, marginTop: 16, alignItems: 'center' },
  refundLabel: { fontSize: 12, fontWeight: '600', color: theme.colors.textMuted },
  refundTotal: { fontSize: 28, fontWeight: '900', color: theme.colors.critical, marginTop: 4 },

  infoCard: { backgroundColor: theme.colors.surface, borderRadius: 14, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: theme.colors.border },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderColor: theme.colors.border + '50' },
  infoLabel: { fontSize: 13, color: theme.colors.textMuted },
  infoValue: { fontSize: 14, fontWeight: '600', color: theme.colors.text },

  itemsCard: { backgroundColor: theme.colors.surface, borderRadius: 14, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: theme.colors.border },
  itemsTitle: { fontSize: 15, fontWeight: '700', color: theme.colors.text, marginBottom: 12 },
  itemRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderColor: theme.colors.border + '40', gap: 12 },
  itemName: { fontSize: 14, fontWeight: '600', color: theme.colors.text },
  itemBarcode: { fontSize: 11, color: theme.colors.textMuted, marginTop: 2 },
  itemQty: { fontSize: 14, fontWeight: '700', color: theme.colors.textMuted, width: 40, textAlign: 'center' },
  itemTotal: { fontSize: 15, fontWeight: '700', color: theme.colors.critical, width: 70, textAlign: 'right' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, marginTop: 4 },
  summaryLabel: { fontSize: 13, color: theme.colors.textMuted },
  summaryValue: { fontSize: 14, fontWeight: '600', color: theme.colors.text },

  printBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: theme.colors.critical, paddingVertical: 16, borderRadius: 14, marginBottom: 40 },
  printBtnText: { color: 'white', fontSize: 16, fontWeight: '700' },
});
