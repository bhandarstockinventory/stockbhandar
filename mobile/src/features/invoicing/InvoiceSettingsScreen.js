import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { StyleSheet, View, Text, ScrollView, Pressable, TextInput, Alert, Switch, useWindowDimensions } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { invoiceSettingsActions } from '../../api/client';
import * as Haptics from 'expo-haptics';

const THEMES = [
  { key: 'modern', label: 'Modern', icon: 'layout' },
  { key: 'luxury', label: 'Luxury', icon: 'star' },
  { key: 'stylish', label: 'Stylish', icon: 'feather' },
  { key: 'classic', label: 'Classic', icon: 'file-text' },
];

const THEME_COLORS = [
  '#1a56db', '#111827', '#0891b2', '#059669', '#7c3aed',
  '#dc2626', '#ea580c', '#ca8a04', '#ec4899', '#f59e0b',
];

const INDUSTRIES = [
  'General', 'Retail', 'Wholesale', 'Manufacturing', 'Automobile',
  'Electronics', 'Textile', 'Pharmaceutical', 'FMCG', 'Restaurant',
];

export default function InvoiceSettingsScreen({ navigation }) {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;
  const styles = useMemo(() => createStyles(theme, isDesktop), [theme, isDesktop]);

  const [settings, setSettings] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDirty, setIsDirty] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    themeSettings: true, invoiceDetails: false, partyDetails: false,
    itemColumns: false, miscellaneous: false,
  });

  const fetchSettings = useCallback(async () => {
    try {
      const { data } = await invoiceSettingsActions.get();
      setSettings(data);
    } catch (e) { console.error('Fetch invoice settings error:', e.message); }
  }, []);

  useEffect(() => { fetchSettings().finally(() => setIsLoading(false)); }, [fetchSettings]);

  const update = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setIsDirty(true);
  };

  const handleSave = async () => {
    try {
      await invoiceSettingsActions.update(settings);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setIsDirty(false);
      Alert.alert('Success', 'Invoice settings saved');
    } catch (e) { Alert.alert('Error', 'Failed to save settings'); }
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  // ─── Render Helpers ──────────────────────────────────────────────────

  const ToggleRow = ({ label, field, hint }) => (
    <View style={styles.toggleRow}>
      <View style={{ flex: 1 }}>
        <Text style={styles.toggleLabel}>{label}</Text>
        {hint && <Text style={styles.toggleHint}>{hint}</Text>}
      </View>
      <Switch
        value={!!settings?.[field]}
        onValueChange={v => update(field, v)}
        trackColor={{ false: theme.colors.border, true: theme.colors.primary + '60' }}
        thumbColor={settings?.[field] ? theme.colors.primary : '#ccc'}
      />
    </View>
  );

  const SectionHeader = ({ title, section, badge }) => (
    <Pressable style={styles.sectionHeader} onPress={() => toggleSection(section)}>
      <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, gap: 8 }}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {badge && <View style={styles.newBadge}><Text style={styles.newBadgeText}>{badge}</Text></View>}
      </View>
      <Feather name={expandedSections[section] ? 'chevron-up' : 'chevron-down'} size={20} color={theme.colors.textMuted} />
    </Pressable>
  );

  if (!settings) return (
    <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
      <Text style={{ color: theme.colors.textMuted }}>Loading...</Text>
    </View>
  );

  const renderSettingsPanel = () => (
    <ScrollView style={styles.settingsPanel} contentContainerStyle={{ paddingBottom: 100 }}>
      {/* ─── Themes ──────────────────────────────────── */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Feather name="image" size={18} color={theme.colors.primary} />
          <Text style={styles.cardTitle}>Themes</Text>
        </View>
        <View style={styles.themeGrid}>
          {THEMES.map(t => (
            <Pressable
              key={t.key}
              style={[styles.themeCard, settings.theme_template === t.key && styles.themeCardActive]}
              onPress={() => update('theme_template', t.key)}
            >
              <View style={[styles.themePreview, settings.theme_template === t.key && { borderColor: theme.colors.primary }]}>
                <Feather name={t.icon} size={24} color={settings.theme_template === t.key ? theme.colors.primary : theme.colors.textMuted} />
              </View>
              <Text style={[styles.themeLabel, settings.theme_template === t.key && { color: theme.colors.primary, fontWeight: '700' }]}>{t.label}</Text>
            </Pressable>
          ))}
        </View>

        {/* Color Picker */}
        <Text style={styles.subLabel}>Select Color</Text>
        <View style={styles.colorRow}>
          {THEME_COLORS.map(c => (
            <Pressable
              key={c}
              style={[styles.colorCircle, { backgroundColor: c }, settings.theme_color === c && styles.colorCircleActive]}
              onPress={() => update('theme_color', c)}
            >
              {settings.theme_color === c && <Feather name="check" size={14} color="white" />}
            </Pressable>
          ))}
        </View>
      </View>

      {/* ─── Theme Settings ──────────────────────────── */}
      <View style={styles.card}>
        <SectionHeader title="Theme Settings" section="themeSettings" badge="New" />
        {expandedSections.themeSettings && (
          <View style={styles.sectionBody}>
            <ToggleRow label="Show party balance in invoice" field="show_party_balance" />
            <ToggleRow label="Enable free item quantity" field="enable_free_item_qty" />
            <ToggleRow label="Show item description in invoice" field="show_item_description" />
            <ToggleRow label="Show Alternate Unit in Invoice" field="show_alternate_unit" />
            <ToggleRow label="Show phone number on Invoice" field="show_phone_number" />
            <ToggleRow label="Show time on Invoices" field="show_time_on_invoice" hint="Display invoice generation time" />
            <ToggleRow label="Price History" field="show_price_history" hint="Show last price sold to party" />
            <ToggleRow label="Auto-apply luxury theme for sharing" field="auto_luxury_theme" />
          </View>
        )}
      </View>

      {/* ─── Invoice Details ─────────────────────────── */}
      <View style={styles.card}>
        <SectionHeader title="Invoice Details" section="invoiceDetails" />
        {expandedSections.invoiceDetails && (
          <View style={styles.sectionBody}>
            <Text style={styles.fieldLabel}>Industry Type</Text>
            <View style={styles.pickerRow}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {INDUSTRIES.map(ind => (
                  <Pressable
                    key={ind}
                    style={[styles.pickerChip, settings.industry_type === ind && styles.pickerChipActive]}
                    onPress={() => update('industry_type', ind)}
                  >
                    <Text style={[styles.pickerChipText, settings.industry_type === ind && styles.pickerChipTextActive]}>{ind}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            <Text style={styles.fieldLabel}>Invoice Prefix</Text>
            <TextInput
              style={styles.textInput}
              value={settings.invoice_prefix || 'INV'}
              onChangeText={v => update('invoice_prefix', v)}
              placeholder="INV"
              placeholderTextColor={theme.colors.textMuted}
            />

            <ToggleRow label="PO Number" field="show_po_number" />
            <ToggleRow label="E-way Bill Number" field="show_eway_bill" />
            <ToggleRow label="Vehicle Number" field="show_vehicle_number" />
          </View>
        )}
      </View>

      {/* ─── Party Details ───────────────────────────── */}
      <View style={styles.card}>
        <SectionHeader title="Party Details" section="partyDetails" />
        {expandedSections.partyDetails && (
          <View style={styles.sectionBody}>
            <ToggleRow label="Show Billing Address" field="show_billing_address" />
            <ToggleRow label="Show Shipping Address" field="show_shipping_address" />
            <ToggleRow label="Show Party GSTIN" field="show_party_gstin" />
          </View>
        )}
      </View>

      {/* ─── Item Table Columns ──────────────────────── */}
      <View style={styles.card}>
        <SectionHeader title="Item Table Columns" section="itemColumns" />
        {expandedSections.itemColumns && (
          <View style={styles.sectionBody}>
            <ToggleRow label="Price/Item (₹)" field="show_price_column" />
            <ToggleRow label="Quantity" field="show_quantity_column" />
            <ToggleRow label="Batch No." field="show_batch_no" />
            <ToggleRow label="Exp. Date" field="show_exp_date" />
            <ToggleRow label="Mfg Date" field="show_mfg_date" />
          </View>
        )}
      </View>

      {/* ─── Miscellaneous Details ────────────────────── */}
      <View style={styles.card}>
        <SectionHeader title="Miscellaneous Details" section="miscellaneous" badge="New" />
        {expandedSections.miscellaneous && (
          <View style={styles.sectionBody}>
            <Text style={styles.fieldLabel}>Bank Account Details</Text>
            <TextInput style={styles.textInput} value={settings.bank_account_name || ''} onChangeText={v => update('bank_account_name', v)} placeholder="Account Holder Name" placeholderTextColor={theme.colors.textMuted} />
            <TextInput style={styles.textInput} value={settings.bank_account_number || ''} onChangeText={v => update('bank_account_number', v)} placeholder="Account Number" placeholderTextColor={theme.colors.textMuted} keyboardType="numeric" />
            <View style={styles.halfRow}>
              <TextInput style={[styles.textInput, { flex: 1 }]} value={settings.bank_ifsc || ''} onChangeText={v => update('bank_ifsc', v)} placeholder="IFSC Code" placeholderTextColor={theme.colors.textMuted} />
              <TextInput style={[styles.textInput, { flex: 1 }]} value={settings.bank_name || ''} onChangeText={v => update('bank_name', v)} placeholder="Bank Name" placeholderTextColor={theme.colors.textMuted} />
            </View>

            <Text style={[styles.fieldLabel, { marginTop: 16 }]}>Terms and Conditions</Text>
            <TextInput
              style={[styles.textInput, { height: 100, textAlignVertical: 'top' }]}
              value={settings.terms_and_conditions || ''}
              onChangeText={v => update('terms_and_conditions', v)}
              placeholder="Enter your terms and conditions..."
              placeholderTextColor={theme.colors.textMuted}
              multiline
            />

            <Text style={[styles.fieldLabel, { marginTop: 16 }]}>Default Notes</Text>
            <TextInput
              style={[styles.textInput, { height: 70, textAlignVertical: 'top' }]}
              value={settings.notes_default || ''}
              onChangeText={v => update('notes_default', v)}
              placeholder="Default notes to appear on invoices"
              placeholderTextColor={theme.colors.textMuted}
              multiline
            />
          </View>
        )}
      </View>
    </ScrollView>
  );

  const renderPreview = () => (
    <View style={styles.previewPanel}>
      <View style={styles.invoicePreview}>
        {/* Header */}
        <View style={styles.previewHeader}>
          <View>
            <Text style={styles.previewBusiness}>Your Business Name</Text>
            {settings.show_phone_number && <Text style={styles.previewMeta}>Mobile: 9876543210</Text>}
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={[styles.previewType, { color: settings.theme_color }]}>TAX INVOICE</Text>
            <View style={[styles.previewBadge, { borderColor: settings.theme_color }]}>
              <Text style={[styles.previewBadgeText, { color: settings.theme_color }]}>ORIGINAL FOR RECIPIENT</Text>
            </View>
          </View>
        </View>

        {/* Invoice Info */}
        <View style={styles.previewInfoRow}>
          <Text style={styles.previewInfoLabel}>Invoice No.</Text>
          <Text style={styles.previewInfoValue}>{settings.invoice_prefix || 'INV'}-2026-001</Text>
        </View>
        {settings.show_time_on_invoice && (
          <View style={styles.previewInfoRow}>
            <Text style={styles.previewInfoLabel}>Time</Text>
            <Text style={styles.previewInfoValue}>12:30 PM</Text>
          </View>
        )}

        {/* Bill To */}
        <View style={[styles.previewBillTo, { backgroundColor: settings.theme_color + '12' }]}>
          <Text style={[styles.previewBillToLabel, { color: settings.theme_color }]}>BILL TO</Text>
          <Text style={styles.previewParty}>Sample Customer</Text>
          {settings.show_billing_address && <Text style={styles.previewMeta}>123 Main Street, Mumbai</Text>}
          {settings.show_party_gstin && <Text style={styles.previewMeta}>GSTIN: 27ABCDE1234F1Z5</Text>}
          {settings.show_phone_number && <Text style={styles.previewMeta}>Mobile: 9876543210</Text>}
        </View>

        {/* Items Table */}
        <View style={styles.previewTable}>
          <View style={[styles.previewTableHeader, { backgroundColor: settings.theme_color }]}>
            <Text style={[styles.previewTh, { flex: 0.3 }]}>S.No</Text>
            <Text style={[styles.previewTh, { flex: 1 }]}>ITEMS</Text>
            {settings.show_quantity_column && <Text style={[styles.previewTh, { flex: 0.5 }]}>QTY</Text>}
            {settings.show_price_column && <Text style={[styles.previewTh, { flex: 0.5 }]}>RATE</Text>}
            <Text style={[styles.previewTh, { flex: 0.5 }]}>AMOUNT</Text>
          </View>
          {[
            { no: 1, name: 'Product One', desc: 'Sample description', qty: '2 PCS', rate: '500', amount: '1,000' },
            { no: 2, name: 'Product Two', desc: 'Another item', qty: '1 BOX', rate: '1,200', amount: '1,200' },
          ].map((item, i) => (
            <View key={i} style={styles.previewTableRow}>
              <Text style={[styles.previewTd, { flex: 0.3 }]}>{item.no}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.previewTd}>{item.name}</Text>
                {settings.show_item_description && <Text style={styles.previewDescTd}>{item.desc}</Text>}
              </View>
              {settings.show_quantity_column && <Text style={[styles.previewTd, { flex: 0.5 }]}>{item.qty}</Text>}
              {settings.show_price_column && <Text style={[styles.previewTd, { flex: 0.5 }]}>₹{item.rate}</Text>}
              <Text style={[styles.previewTd, { flex: 0.5, fontWeight: '600' }]}>₹{item.amount}</Text>
            </View>
          ))}
        </View>

        {/* Totals */}
        <View style={styles.previewTotals}>
          <View style={styles.previewTotalRow}><Text style={styles.previewTotalLabel}>Subtotal</Text><Text style={styles.previewTotalValue}>₹2,200</Text></View>
          <View style={styles.previewTotalRow}><Text style={styles.previewTotalLabel}>CGST @9%</Text><Text style={styles.previewTotalValue}>₹198</Text></View>
          <View style={styles.previewTotalRow}><Text style={styles.previewTotalLabel}>SGST @9%</Text><Text style={styles.previewTotalValue}>₹198</Text></View>
          <View style={[styles.previewTotalRow, { borderTopWidth: 2, borderColor: settings.theme_color, paddingTop: 8, marginTop: 4 }]}>
            <Text style={[styles.previewTotalLabel, { fontWeight: '800', fontSize: 15 }]}>Total Amount</Text>
            <Text style={[styles.previewTotalValue, { fontWeight: '800', fontSize: 15, color: settings.theme_color }]}>₹2,596</Text>
          </View>
        </View>

        {/* Notes */}
        {settings.notes_default ? (
          <View style={styles.previewNotes}>
            <Text style={styles.previewNotesLabel}>NOTES</Text>
            <Text style={styles.previewNotesText}>{settings.notes_default}</Text>
          </View>
        ) : null}

        {/* Bank */}
        {settings.bank_account_name ? (
          <View style={styles.previewBank}>
            <Text style={styles.previewNotesLabel}>BANK DETAILS</Text>
            <Text style={styles.previewMeta}>{settings.bank_account_name} | A/C: {settings.bank_account_number || '—'}</Text>
            <Text style={styles.previewMeta}>{settings.bank_name || ''} | IFSC: {settings.bank_ifsc || '—'}</Text>
          </View>
        ) : null}

        {/* Terms */}
        {settings.terms_and_conditions ? (
          <View style={styles.previewTerms}>
            <Text style={styles.previewNotesLabel}>TERMS & CONDITIONS</Text>
            <Text style={styles.previewMeta}>{settings.terms_and_conditions}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {isDesktop ? (
        <View style={styles.desktopLayout}>
          {renderPreview()}
          {renderSettingsPanel()}
        </View>
      ) : (
        renderSettingsPanel()
      )}

      {/* Save Button */}
      {isDirty && (
        <Pressable style={styles.saveBtn} onPress={handleSave}>
          <Feather name="check" size={18} color="white" />
          <Text style={styles.saveBtnText}>Save Changes</Text>
        </Pressable>
      )}
    </View>
  );
}

const createStyles = (theme, isDesktop) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  desktopLayout: { flex: 1, flexDirection: 'row' },

  settingsPanel: { flex: isDesktop ? 1 : undefined, padding: 16 },
  previewPanel: { flex: 1.2, padding: 24, backgroundColor: '#f1f5f9', borderRightWidth: 1, borderColor: theme.colors.border },

  card: { backgroundColor: theme.colors.surface, borderRadius: 14, marginBottom: 12, borderWidth: 1, borderColor: theme.colors.border, overflow: 'hidden' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 18, borderBottomWidth: 1, borderColor: theme.colors.border },
  cardTitle: { fontSize: 16, fontWeight: '700', color: theme.colors.text },

  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 18, borderBottomWidth: 1, borderColor: theme.colors.border + '50' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: theme.colors.text },
  sectionBody: { padding: 18, paddingTop: 12 },

  newBadge: { backgroundColor: '#6366f1', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  newBadgeText: { fontSize: 10, fontWeight: '700', color: 'white' },

  themeGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: 18, gap: 12 },
  themeCard: { alignItems: 'center', width: 75 },
  themeCardActive: {},
  themePreview: { width: 68, height: 50, borderRadius: 10, borderWidth: 2, borderColor: theme.colors.border, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background, marginBottom: 6 },
  themeLabel: { fontSize: 12, color: theme.colors.textMuted, fontWeight: '500' },

  subLabel: { fontSize: 13, fontWeight: '600', color: theme.colors.textMuted, paddingHorizontal: 18, marginBottom: 10 },
  colorRow: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 18, paddingBottom: 18, gap: 10 },
  colorCircle: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  colorCircleActive: { borderWidth: 3, borderColor: 'white', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4, elevation: 4 },

  toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderColor: theme.colors.border + '40' },
  toggleLabel: { fontSize: 14, fontWeight: '500', color: theme.colors.text },
  toggleHint: { fontSize: 12, color: theme.colors.textMuted, marginTop: 2 },

  fieldLabel: { fontSize: 13, fontWeight: '600', color: theme.colors.textMuted, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  textInput: { borderWidth: 1, borderColor: theme.colors.border, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: theme.colors.text, backgroundColor: theme.colors.background, marginBottom: 10 },
  halfRow: { flexDirection: 'row', gap: 10 },

  pickerRow: { marginBottom: 16 },
  pickerChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: theme.colors.background, marginRight: 8, borderWidth: 1, borderColor: theme.colors.border },
  pickerChipActive: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  pickerChipText: { fontSize: 13, fontWeight: '600', color: theme.colors.textMuted },
  pickerChipTextActive: { color: 'white' },

  saveBtn: { position: 'absolute', bottom: 24, left: 24, right: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: theme.colors.primary, paddingVertical: 16, borderRadius: 14, elevation: 6, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 8 },
  saveBtnText: { color: 'white', fontSize: 16, fontWeight: '700' },

  // ─── Invoice Preview ─────────────────────────────
  invoicePreview: { backgroundColor: 'white', borderRadius: 8, padding: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 10, elevation: 3 },
  previewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  previewBusiness: { fontSize: 16, fontWeight: '700', color: '#1e293b' },
  previewMeta: { fontSize: 11, color: '#64748b', marginTop: 2 },
  previewType: { fontSize: 14, fontWeight: '800', letterSpacing: 1 },
  previewBadge: { borderWidth: 1, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4, marginTop: 4 },
  previewBadgeText: { fontSize: 8, fontWeight: '700', letterSpacing: 0.5 },
  previewInfoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 },
  previewInfoLabel: { fontSize: 11, color: '#64748b' },
  previewInfoValue: { fontSize: 11, fontWeight: '600', color: '#1e293b' },
  previewBillTo: { padding: 12, borderRadius: 6, marginVertical: 12 },
  previewBillToLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 1, marginBottom: 4 },
  previewParty: { fontSize: 13, fontWeight: '700', color: '#1e293b' },
  previewTable: { marginVertical: 12, borderRadius: 6, overflow: 'hidden' },
  previewTableHeader: { flexDirection: 'row', paddingVertical: 6, paddingHorizontal: 8 },
  previewTh: { fontSize: 9, fontWeight: '700', color: 'white', textTransform: 'uppercase' },
  previewTableRow: { flexDirection: 'row', paddingVertical: 8, paddingHorizontal: 8, borderBottomWidth: 1, borderColor: '#e2e8f0' },
  previewTd: { fontSize: 11, color: '#334155' },
  previewDescTd: { fontSize: 9, color: '#94a3b8', marginTop: 1 },
  previewTotals: { paddingVertical: 8, paddingHorizontal: 4, alignItems: 'flex-end' },
  previewTotalRow: { flexDirection: 'row', justifyContent: 'space-between', width: '60%', paddingVertical: 3 },
  previewTotalLabel: { fontSize: 11, color: '#64748b' },
  previewTotalValue: { fontSize: 11, fontWeight: '600', color: '#1e293b' },
  previewNotes: { marginTop: 12, paddingTop: 8, borderTopWidth: 1, borderColor: '#e2e8f0' },
  previewNotesLabel: { fontSize: 9, fontWeight: '700', color: '#94a3b8', letterSpacing: 0.5, marginBottom: 4 },
  previewNotesText: { fontSize: 10, color: '#64748b' },
  previewBank: { marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderColor: '#e2e8f0' },
  previewTerms: { marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderColor: '#e2e8f0' },
});
