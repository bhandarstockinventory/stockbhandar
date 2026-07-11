import React, { useMemo } from 'react';
import { StyleSheet, View, Text, ScrollView, Pressable, Alert, Linking } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { exportActions, API_BASE } from '../../api/client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import * as WebBrowser from 'expo-web-browser';

const EXPORT_TYPES = [
  { key: 'sales', title: 'Sales Report', subtitle: 'All sales transactions with GST', icon: 'shopping-cart', color: '#10b981', format: 'CSV' },
  { key: 'inventory', title: 'Inventory Report', subtitle: 'Products, stock levels & pricing', icon: 'package', color: '#6366f1', format: 'CSV' },
  { key: 'expenses', title: 'Expense Report', subtitle: 'All expenses with categories', icon: 'credit-card', color: '#ef4444', format: 'CSV' },
  { key: 'gst', title: 'GSTR-1 Export', subtitle: 'Invoice data for GST filing', icon: 'file-text', color: '#f59e0b', format: 'CSV' },
  { key: 'purchaseOrders', title: 'Purchase Orders', subtitle: 'PO data with supplier details', icon: 'clipboard', color: '#0891b2', format: 'CSV' },
];

export default function ExportScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const handleExport = async (type) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    try {
      const token = await AsyncStorage.getItem('userToken');
      let url;

      switch (type) {
        case 'sales': url = exportActions.salesCSV(); break;
        case 'inventory': url = exportActions.inventoryCSV(); break;
        case 'expenses': url = exportActions.expensesCSV(); break;
        case 'gst': url = exportActions.gstCSV(); break;
        case 'purchaseOrders': url = exportActions.purchaseOrdersCSV(); break;
      }

      // Open in browser with auth token in URL (for download)
      const separator = url.includes('?') ? '&' : '?';
      const downloadUrl = `${url}${separator}token=${token}`;
      
      await WebBrowser.openBrowserAsync(downloadUrl);
    } catch (e) {
      Alert.alert('Error', 'Failed to start download: ' + e.message);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      {/* Header */}
      <View style={styles.headerCard}>
        <Feather name="download" size={28} color={theme.colors.primary} />
        <Text style={styles.headerTitle}>Export Your Data</Text>
        <Text style={styles.headerSub}>Download CSV reports for accounting, GST filing, and analysis</Text>
      </View>

      {/* Export Cards */}
      {EXPORT_TYPES.map(exp => (
        <Pressable key={exp.key} style={styles.card} onPress={() => handleExport(exp.key)}>
          <View style={[styles.cardIcon, { backgroundColor: exp.color + '15' }]}>
            <Feather name={exp.icon} size={22} color={exp.color} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>{exp.title}</Text>
            <Text style={styles.cardSub}>{exp.subtitle}</Text>
          </View>
          <View style={styles.formatBadge}>
            <Feather name="download" size={12} color={theme.colors.primary} />
            <Text style={styles.formatText}>{exp.format}</Text>
          </View>
        </Pressable>
      ))}

      {/* Barcode Section */}
      <View style={styles.barcodeSection}>
        <View style={styles.barcodeHeader}>
          <Feather name="grid" size={22} color={theme.colors.decorativePurple} />
          <View>
            <Text style={styles.barcodeTitle}>Barcode Labels</Text>
            <Text style={styles.barcodeSub}>Generate printable price sticker labels</Text>
          </View>
        </View>
        <Text style={styles.barcodeHint}>
          To print barcode labels, select products from the Products screen and use the "Print Labels" option.
        </Text>
      </View>
    </ScrollView>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },

  headerCard: { backgroundColor: theme.colors.surface, borderRadius: 16, padding: 28, alignItems: 'center', marginBottom: 20, borderWidth: 1, borderColor: theme.colors.border },
  headerTitle: { fontSize: 22, fontWeight: '800', color: theme.colors.text, marginTop: 12 },
  headerSub: { fontSize: 14, color: theme.colors.textMuted, textAlign: 'center', marginTop: 6, maxWidth: 280 },

  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.surface, borderRadius: 14, padding: 18, marginBottom: 10, borderWidth: 1, borderColor: theme.colors.border, gap: 14 },
  cardIcon: { width: 48, height: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  cardTitle: { fontSize: 15, fontWeight: '700', color: theme.colors.text },
  cardSub: { fontSize: 13, color: theme.colors.textMuted, marginTop: 2 },
  formatBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: theme.colors.primary + '12', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  formatText: { fontSize: 12, fontWeight: '700', color: theme.colors.primary },

  barcodeSection: { backgroundColor: theme.colors.surface, borderRadius: 16, padding: 20, marginTop: 10, borderWidth: 1, borderColor: theme.colors.border },
  barcodeHeader: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 12 },
  barcodeTitle: { fontSize: 16, fontWeight: '700', color: theme.colors.text },
  barcodeSub: { fontSize: 13, color: theme.colors.textMuted, marginTop: 2 },
  barcodeHint: { fontSize: 13, color: theme.colors.textMuted, backgroundColor: theme.colors.background, padding: 14, borderRadius: 10, lineHeight: 20 },
});
