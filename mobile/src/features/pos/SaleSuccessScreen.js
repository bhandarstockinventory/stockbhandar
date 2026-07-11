import React, { useMemo } from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { generateReceiptHTML, printReceipt, shareReceipt, shareViaWhatsApp } from '../../services/receiptService';

/**
 * Success screen shown after a completed sale.
 * Displays payment confirmation, receipt actions (print/share/whatsapp), and "New Sale" button.
 */
export default function SaleSuccessScreen({
  lastSaleData,
  businessInfo,
  grandTotal,
  paymentMethod,
  onNewSale,
  autoPrint,
}) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  React.useEffect(() => {
    if (autoPrint) {
      const timer = setTimeout(() => handlePrint(), 500);
      return () => clearTimeout(timer);
    }
  }, []);

  const getReceiptHTML = () => {
    if (!lastSaleData) return '';
    return generateReceiptHTML({
      business: {
        name: businessInfo.name || 'My Store',
        address: [businessInfo.address, businessInfo.city, businessInfo.state].filter(Boolean).join(', '),
        phone: businessInfo.phone || '',
        gstNumber: businessInfo.gst_number || businessInfo.pan_number || '',
      },
      items: lastSaleData.items,
      total: lastSaleData.total,
      paymentMethod: lastSaleData.paymentMethod,
      customer: lastSaleData.customer,
      saleId: lastSaleData.saleId,
      date: lastSaleData.date,
      upiId: businessInfo.upi_id || null,
    });
  };

  const handlePrint = async () => {
    const html = getReceiptHTML();
    if (!html) return;
    const result = await printReceipt(html);
    if (!result.success) console.warn('Print failed:', result.error);
  };

  const handleShare = async () => {
    const html = getReceiptHTML();
    if (!html) return;
    await shareReceipt(html);
  };

  const handleWhatsApp = () => {
    if (!lastSaleData) return;
    const html = getReceiptHTML();
    shareViaWhatsApp(html, lastSaleData.customer?.phone, {
      total: lastSaleData.total,
      saleId: lastSaleData.saleId,
      businessName: businessInfo?.name,
      items: lastSaleData.items,
      paymentMethod: lastSaleData.paymentMethod,
      customerName: lastSaleData.customer?.name,
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.checkCircle}>
        <Feather name="check" size={48} color="#008060" />
      </View>
      <Text style={styles.title}>Payment Successful</Text>
      <Text style={styles.amount}>₹{parseFloat(lastSaleData?.total || grandTotal).toFixed(2)}</Text>
      <Text style={styles.paymentBadge}>{lastSaleData?.paymentMethod || paymentMethod}</Text>
      
      <View style={styles.actionRow}>
        <Pressable style={styles.outlineBtn} onPress={handlePrint}>
          <Feather name="printer" size={16} color={theme.colors.text} />
          <Text style={styles.outlineBtnText}>Print</Text>
        </Pressable>
        <Pressable style={styles.outlineBtn} onPress={handleShare}>
          <Feather name="send" size={16} color={theme.colors.text} />
          <Text style={styles.outlineBtnText}>Share</Text>
        </Pressable>
        <Pressable style={[styles.outlineBtn, { borderColor: '#25D366' }]} onPress={handleWhatsApp}>
          <Feather name="message-circle" size={16} color="#25D366" />
          <Text style={[styles.outlineBtnText, { color: '#25D366' }]}>WhatsApp</Text>
        </Pressable>
      </View>

      <Pressable style={styles.continueBtn} onPress={onNewSale}>
        <Feather name="plus" size={18} color="#fff" style={{ marginRight: 8 }} />
        <Text style={styles.continueBtnText}>New Sale</Text>
      </Pressable>
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  checkCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#e6f7f0', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 24, fontWeight: '700', color: theme.colors.text, marginBottom: 8 },
  amount: { fontSize: 36, fontWeight: '800', color: theme.colors.text, marginBottom: 4 },
  paymentBadge: { fontSize: 13, fontWeight: '600', color: theme.colors.primary, backgroundColor: theme.colors.primaryLight, paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20, marginBottom: 32, overflow: 'hidden', textTransform: 'uppercase' },
  actionRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  outlineBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: theme.colors.border },
  outlineBtnText: { fontSize: 14, fontWeight: '600', color: theme.colors.text },
  continueBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.primary, paddingHorizontal: 32, paddingVertical: 14, borderRadius: 14 },
  continueBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
