import React, { useState, useEffect, useMemo } from 'react';
import { StyleSheet, View, Text, ScrollView, Pressable, Alert, Share } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { invoiceActions } from '../../api/client';
import * as Haptics from 'expo-haptics';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import SkeletonLoader from '../../shared/ui/SkeletonLoader';

export default function InvoiceDetailScreen({ route, navigation }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { invoiceId } = route.params;
  const [invoice, setInvoice] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    invoiceActions.getById(invoiceId)
      .then(res => setInvoice(res.data))
      .catch(e => Alert.alert('Error', 'Failed to load invoice'))
      .finally(() => setIsLoading(false));
  }, [invoiceId]);

  const handlePrint = async () => {
    if (!invoice) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    const html = generateInvoiceHTML(invoice, theme);
    try {
      await Print.printAsync({ html });
    } catch (e) {
      Alert.alert('Error', 'Printing failed');
    }
  };

  const handleSharePDF = async () => {
    if (!invoice) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      const html = generateInvoiceHTML(invoice, theme);
      const { uri } = await Print.printToFileAsync({ html });
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: `Invoice ${invoice.invoice_number}`,
          UTI: 'com.adobe.pdf',
        });
      } else {
        // Fallback to text share
        await Share.share({
          message: `Invoice ${invoice.invoice_number}\nTotal: ₹${parseFloat(invoice.grand_total).toFixed(2)}\nDate: ${new Date(invoice.invoice_date).toLocaleDateString('en-IN')}`,
        });
      }
    } catch (e) {
      console.error('Share failed:', e);
    }
  };

  if (isLoading || !invoice) {
    return (
      <View style={styles.container}>
        <SkeletonLoader count={4} />
      </View>
    );
  }

  const isInterState = parseFloat(invoice.igst_amount) > 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>
      {/* Header Card */}
      <View style={styles.headerCard}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.invLabel}>TAX INVOICE</Text>
            <Text style={styles.invNumber}>{invoice.invoice_number}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: invoice.status === 'PAID' ? '#16a34a15' : theme.colors.primary + '15' }]}>
            <Text style={[styles.statusText, { color: invoice.status === 'PAID' ? '#16a34a' : theme.colors.primary }]}>{invoice.status}</Text>
          </View>
        </View>
        
        <View style={styles.headerMeta}>
          <View style={styles.metaItem}>
            <Feather name="calendar" size={14} color={theme.colors.textMuted} />
            <Text style={styles.metaText}>{new Date(invoice.invoice_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</Text>
          </View>
          <View style={styles.metaItem}>
            <Feather name="tag" size={14} color={theme.colors.textMuted} />
            <Text style={styles.metaText}>{invoice.supply_type} • {isInterState ? 'Inter-State' : 'Intra-State'}</Text>
          </View>
        </View>
      </View>

      {/* Parties */}
      <View style={styles.partiesRow}>
        <View style={[styles.partyCard, { marginRight: 8 }]}>
          <Text style={styles.partyLabel}>FROM</Text>
          <Text style={styles.partyName}>{invoice.business_name || 'Your Business'}</Text>
          {invoice.business_gstin && <Text style={styles.partyGstin}>GSTIN: {invoice.business_gstin}</Text>}
          {invoice.business_address && <Text style={styles.partyAddress}>{invoice.business_address}</Text>}
        </View>
        <View style={[styles.partyCard, { marginLeft: 8 }]}>
          <Text style={styles.partyLabel}>TO</Text>
          <Text style={styles.partyName}>{invoice.customer_name || 'Walk-in'}</Text>
          {invoice.customer_gstin && <Text style={styles.partyGstin}>GSTIN: {invoice.customer_gstin}</Text>}
          {invoice.customer_address && <Text style={styles.partyAddress}>{invoice.customer_address}</Text>}
        </View>
      </View>

      {/* Line Items Table */}
      <View style={styles.tableCard}>
        <Text style={styles.sectionTitle}>Items</Text>
        <View style={styles.tableHeader}>
          <Text style={[styles.th, { flex: 2 }]}>Item</Text>
          <Text style={[styles.th, { width: 50, textAlign: 'center' }]}>HSN</Text>
          <Text style={[styles.th, { width: 40, textAlign: 'center' }]}>Qty</Text>
          <Text style={[styles.th, { width: 65, textAlign: 'right' }]}>Rate</Text>
          <Text style={[styles.th, { width: 50, textAlign: 'center' }]}>GST%</Text>
          <Text style={[styles.th, { width: 75, textAlign: 'right' }]}>Total</Text>
        </View>
        {invoice.items?.map((item, idx) => (
          <View key={idx} style={[styles.tableRow, idx % 2 === 0 && styles.tableRowAlt]}>
            <Text style={[styles.td, { flex: 2 }]} numberOfLines={1}>{item.product_name || item.description || '-'}</Text>
            <Text style={[styles.td, { width: 50, textAlign: 'center', fontSize: 10 }]}>{item.hsn_code || '-'}</Text>
            <Text style={[styles.td, { width: 40, textAlign: 'center' }]}>{item.quantity}</Text>
            <Text style={[styles.td, { width: 65, textAlign: 'right' }]}>₹{parseFloat(item.unit_price).toFixed(0)}</Text>
            <Text style={[styles.td, { width: 50, textAlign: 'center' }]}>{item.gst_percent}%</Text>
            <Text style={[styles.td, { width: 75, textAlign: 'right', fontWeight: '700' }]}>₹{parseFloat(item.total).toFixed(2)}</Text>
          </View>
        ))}
      </View>

      {/* GST Summary */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Subtotal</Text>
          <Text style={styles.summaryValue}>₹{parseFloat(invoice.subtotal).toFixed(2)}</Text>
        </View>
        {parseFloat(invoice.discount_amount) > 0 && (
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Discount</Text>
            <Text style={[styles.summaryValue, { color: '#dc2626' }]}>- ₹{parseFloat(invoice.discount_amount).toFixed(2)}</Text>
          </View>
        )}
        {!isInterState ? (
          <>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryGstLabel}>CGST</Text>
              <Text style={styles.summaryGstValue}>₹{parseFloat(invoice.cgst_amount).toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryGstLabel}>SGST</Text>
              <Text style={styles.summaryGstValue}>₹{parseFloat(invoice.sgst_amount).toFixed(2)}</Text>
            </View>
          </>
        ) : (
          <View style={styles.summaryRow}>
            <Text style={styles.summaryGstLabel}>IGST</Text>
            <Text style={styles.summaryGstValue}>₹{parseFloat(invoice.igst_amount).toFixed(2)}</Text>
          </View>
        )}
        <View style={[styles.summaryRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>Grand Total</Text>
          <Text style={styles.totalValue}>₹{parseFloat(invoice.grand_total).toFixed(2)}</Text>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.actionsRow}>
        <Pressable style={styles.actionBtn} onPress={handlePrint}>
          <Feather name="printer" size={18} color="white" />
          <Text style={styles.actionBtnText}>Print</Text>
        </Pressable>
        <Pressable style={[styles.actionBtn, styles.actionBtnOutline]} onPress={handleSharePDF}>
          <Feather name="share-2" size={18} color={theme.colors.primary} />
          <Text style={[styles.actionBtnText, { color: theme.colors.primary }]}>Share PDF</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

// ─── HTML Generator for Thermal/PDF Printing ────────────────────────────────────

function generateInvoiceHTML(inv, theme) {
  const isInterState = parseFloat(inv.igst_amount) > 0;
  const itemRows = (inv.items || []).map((item, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${item.product_name || item.description || '-'}</td>
      <td style="text-align:center">${item.hsn_code || '-'}</td>
      <td style="text-align:center">${item.quantity}</td>
      <td style="text-align:right">₹${parseFloat(item.unit_price).toFixed(2)}</td>
      <td style="text-align:center">${item.gst_percent}%</td>
      <td style="text-align:right"><b>₹${parseFloat(item.total).toFixed(2)}</b></td>
    </tr>
  `).join('');

  return `
  <html><head><style>
    body { font-family: 'Helvetica', Arial, sans-serif; padding: 20px; color: #1a1a1a; }
    h1 { font-size: 22px; margin-bottom: 4px; }
    .subtitle { color: #6b7280; font-size: 13px; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
    th, td { padding: 8px 6px; font-size: 12px; border-bottom: 1px solid #e5e7eb; }
    th { background: #f9fafb; text-align: left; font-weight: 700; }
    .summary { margin-top: 20px; text-align: right; }
    .summary td { border: none; padding: 4px 8px; }
    .total-row td { font-size: 16px; font-weight: 800; border-top: 2px solid #1a1a1a; padding-top: 12px; }
    .parties { display: flex; gap: 20px; margin-top: 16px; }
    .party { flex: 1; background: #f9fafb; padding: 12px; border-radius: 8px; }
    .party-label { font-size: 10px; font-weight: 700; color: #6b7280; text-transform: uppercase; }
    .party-name { font-size: 14px; font-weight: 700; margin-top: 4px; }
    .party-detail { font-size: 11px; color: #6b7280; margin-top: 2px; }
  </style></head><body>
    <h1>TAX INVOICE</h1>
    <p class="subtitle">${inv.invoice_number} • ${new Date(inv.invoice_date).toLocaleDateString('en-IN')} • ${inv.supply_type}</p>
    
    <div class="parties">
      <div class="party">
        <div class="party-label">From</div>
        <div class="party-name">${inv.business_name || 'Your Business'}</div>
        ${inv.business_gstin ? `<div class="party-detail">GSTIN: ${inv.business_gstin}</div>` : ''}
      </div>
      <div class="party">
        <div class="party-label">To</div>
        <div class="party-name">${inv.customer_name || 'Walk-in'}</div>
        ${inv.customer_gstin ? `<div class="party-detail">GSTIN: ${inv.customer_gstin}</div>` : ''}
      </div>
    </div>

    <table>
      <tr><th>#</th><th>Item</th><th>HSN</th><th>Qty</th><th style="text-align:right">Rate</th><th>GST%</th><th style="text-align:right">Total</th></tr>
      ${itemRows}
    </table>

    <table class="summary">
      <tr><td>Subtotal</td><td>₹${parseFloat(inv.subtotal).toFixed(2)}</td></tr>
      ${parseFloat(inv.discount_amount) > 0 ? `<tr><td>Discount</td><td>- ₹${parseFloat(inv.discount_amount).toFixed(2)}</td></tr>` : ''}
      ${!isInterState ? `
        <tr><td>CGST</td><td>₹${parseFloat(inv.cgst_amount).toFixed(2)}</td></tr>
        <tr><td>SGST</td><td>₹${parseFloat(inv.sgst_amount).toFixed(2)}</td></tr>
      ` : `<tr><td>IGST</td><td>₹${parseFloat(inv.igst_amount).toFixed(2)}</td></tr>`}
      <tr class="total-row"><td>Grand Total</td><td>₹${parseFloat(inv.grand_total).toFixed(2)}</td></tr>
    </table>
  </body></html>`;
}

// ─── Styles ─────────────────────────────────────────────────────────────────────

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  loadingText: { color: theme.colors.textMuted, fontSize: 16 },

  headerCard: { backgroundColor: theme.colors.surface, borderRadius: 16, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: theme.colors.border },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  invLabel: { fontSize: 11, fontWeight: '700', color: theme.colors.textMuted, letterSpacing: 1.5, marginBottom: 4 },
  invNumber: { fontSize: 20, fontWeight: '800', color: theme.colors.text },
  statusBadge: { paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20 },
  statusText: { fontSize: 12, fontWeight: '700', letterSpacing: 0.5 },
  headerMeta: { flexDirection: 'row', gap: 20 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { fontSize: 13, color: theme.colors.textMuted },

  partiesRow: { flexDirection: 'row', marginBottom: 16 },
  partyCard: { flex: 1, backgroundColor: theme.colors.surface, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: theme.colors.border },
  partyLabel: { fontSize: 10, fontWeight: '700', color: theme.colors.textMuted, letterSpacing: 1.2, marginBottom: 6 },
  partyName: { fontSize: 15, fontWeight: '700', color: theme.colors.text },
  partyGstin: { fontSize: 12, color: theme.colors.primary, fontWeight: '600', marginTop: 4 },
  partyAddress: { fontSize: 12, color: theme.colors.textMuted, marginTop: 4 },

  tableCard: { backgroundColor: theme.colors.surface, borderRadius: 14, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: theme.colors.border },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: theme.colors.text, marginBottom: 12 },
  tableHeader: { flexDirection: 'row', paddingVertical: 10, borderBottomWidth: 2, borderColor: theme.colors.border },
  th: { fontSize: 11, fontWeight: '700', color: theme.colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  tableRow: { flexDirection: 'row', paddingVertical: 12, borderBottomWidth: 1, borderColor: theme.colors.border + '60' },
  tableRowAlt: { backgroundColor: theme.colors.background + '40' },
  td: { fontSize: 13, color: theme.colors.text },

  summaryCard: { backgroundColor: theme.colors.surface, borderRadius: 14, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: theme.colors.border },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  summaryLabel: { fontSize: 14, color: theme.colors.text },
  summaryValue: { fontSize: 14, fontWeight: '600', color: theme.colors.text },
  summaryGstLabel: { fontSize: 13, color: theme.colors.primary, fontWeight: '600' },
  summaryGstValue: { fontSize: 13, color: theme.colors.primary, fontWeight: '700' },
  totalRow: { borderTopWidth: 2, borderColor: theme.colors.text, marginTop: 8, paddingTop: 16 },
  totalLabel: { fontSize: 18, fontWeight: '800', color: theme.colors.text },
  totalValue: { fontSize: 22, fontWeight: '900', color: theme.colors.text },

  actionsRow: { flexDirection: 'row', gap: 12 },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: theme.colors.primary, paddingVertical: 16, borderRadius: 12 },
  actionBtnText: { color: 'white', fontSize: 15, fontWeight: '700' },
  actionBtnOutline: { backgroundColor: 'transparent', borderWidth: 2, borderColor: theme.colors.primary },
});
