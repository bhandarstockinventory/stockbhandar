import React, { useState, useMemo, useCallback } from 'react';
import {
  StyleSheet, View, Text, ScrollView, Pressable, TextInput,
  Switch, Alert, useWindowDimensions, Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../context/ThemeContext';
import usePOSSettings from './hooks/usePOSSettings';
import useLocalPOSSettings from './hooks/useLocalPOSSettings';

// ─── Languages ───
const LANGUAGES = [
  { key: 'en', label: 'English' },
  { key: 'hi', label: 'हिन्दी (Hindi)' },
  { key: 'mr', label: 'मराठी (Marathi)' },
  { key: 'ta', label: 'தமிழ் (Tamil)' },
  { key: 'gu', label: 'ગુજરાતી (Gujarati)' },
  { key: 'te', label: 'తెలుగు (Telugu)' },
  { key: 'kn', label: 'ಕನ್ನಡ (Kannada)' },
  { key: 'bn', label: 'বাংলা (Bengali)' },
];

const GST_SLABS = [
  { key: '0', label: '0% (Exempt)' },
  { key: '5', label: '5%' },
  { key: '12', label: '12%' },
  { key: '18', label: '18%' },
  { key: '28', label: '28%' },
];

const UNITS = [
  { key: 'pcs', label: 'Pieces (pcs)' },
  { key: 'kg', label: 'Kilogram (kg)' },
  { key: 'g', label: 'Gram (g)' },
  { key: 'L', label: 'Litre (L)' },
  { key: 'mL', label: 'Millilitre (mL)' },
  { key: 'dozen', label: 'Dozen' },
  { key: 'box', label: 'Box' },
  { key: 'metre', label: 'Metre' },
  { key: 'ft', label: 'Feet' },
];

export default function POSSettingsScreen() {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;
  const styles = useMemo(() => createStyles(theme, isDesktop), [theme, isDesktop]);

  const { settings, isLoading, updateSetting } = usePOSSettings();
  const { localSettings, isLocalLoading, updateLocalSetting } = useLocalPOSSettings();

  const [expandedSections, setExpandedSections] = useState({
    device: true,
    receipt: false,
    tax: false,
    pricing: false,
    quantity: false,
    payment: false,
    compliance: false,
    behavior: false,
    whatsapp: false,
  });

  const toggleSection = (key) => {
    setExpandedSections(prev => ({ ...prev, [key]: !prev[key] }));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleToggle = useCallback((key) => {
    updateSetting(key, !settings[key]);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [settings, updateSetting]);

  const handleText = useCallback((key, value) => {
    updateSetting(key, value);
  }, [updateSetting]);

  // ─── Section Renderer ───
  const renderSection = (key, icon, title, description, children) => (
    <View style={styles.section} key={key}>
      <Pressable style={styles.sectionHeader} onPress={() => toggleSection(key)}>
        <View style={[styles.sectionIconWrap, { backgroundColor: theme.colors.primaryLight }]}>
          <Feather name={icon} size={18} color={theme.colors.primary} />
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.sectionTitle}>{title}</Text>
          <Text style={styles.sectionDesc}>{description}</Text>
        </View>
        <Feather
          name={expandedSections[key] ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={theme.colors.textMuted}
        />
      </Pressable>
      {expandedSections[key] && (
        <View style={styles.sectionBody}>{children}</View>
      )}
    </View>
  );

  // ─── Toggle Row ───
  const renderToggle = (label, key, description, isLocal = false) => {
    const val = isLocal ? !!localSettings[key] : !!settings[key];
    const onChange = () => isLocal ? updateLocalSetting(key, !val) : handleToggle(key);
    
    return (
      <View style={styles.settingRow} key={key}>
        <View style={{ flex: 1 }}>
          <Text style={styles.settingLabel}>{label}</Text>
          {description && <Text style={styles.settingDesc}>{description}</Text>}
        </View>
        <Switch
          value={val}
          onValueChange={onChange}
          trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
          thumbColor={val ? '#fff' : theme.colors.surfaceSubdued}
        />
      </View>
    );
  };

  // ─── Text Input Row ───
  const renderTextInput = (label, key, placeholder, keyboardType) => (
    <View style={styles.settingRow} key={key}>
      <View style={{ flex: 1 }}>
        <Text style={styles.settingLabel}>{label}</Text>
      </View>
      <TextInput
        style={styles.textInput}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textMuted}
        value={settings[key] || ''}
        onChangeText={(val) => handleText(key, val)}
        onEndEditing={() => updateSetting(key, settings[key])}
        keyboardType={keyboardType || 'default'}
      />
    </View>
  );

  // ─── Dropdown Selector ───
  const renderDropdown = (label, key, options, description, isLocal = false) => {
    const val = isLocal ? localSettings[key] : settings[key];
    
    return (
      <View style={styles.settingRow} key={key}>
        <View style={{ flex: 1 }}>
          <Text style={styles.settingLabel}>{label}</Text>
          {description && <Text style={styles.settingDesc}>{description}</Text>}
        </View>
        <View style={styles.dropdownWrap}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
            {options.map(opt => {
              const isActive = String(val) === String(opt.key);
              return (
                <Pressable
                  key={opt.key}
                  style={[styles.dropdownChip, isActive && styles.dropdownChipActive]}
                  onPress={() => {
                    isLocal ? updateLocalSetting(key, opt.key) : updateSetting(key, opt.key);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                >
                  <Text style={[styles.dropdownChipText, isActive && styles.dropdownChipTextActive]}>
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>
    );
  };

  if (isLoading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={styles.loadingText}>Loading settings...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Info Banner */}
        <View style={styles.infoBanner}>
          <Feather name="info" size={16} color={theme.colors.interactive} />
          <Text style={styles.infoBannerText}>
            Configure POS behavior, receipt options, tax settings, and more. Changes are saved automatically.
          </Text>
        </View>

        {/* 0. Device Preferences (Local) */}
        {renderSection('device', 'smartphone', 'Device Preferences', 'Local checkout features for this specific device', <>
          {renderToggle('Quick Custom Amount', 'pos_enable_quick_custom', 'Add open items directly from checkout', true)}
          {renderToggle('Order Notes', 'pos_enable_order_notes', 'Add meta/notes to the entire order', true)}
          {renderToggle('Split Payments', 'pos_enable_split_payment', 'Allow paying part cash, part UPI', true)}
          {renderToggle('Fast Cash Mode', 'pos_enable_fast_cash', 'Skip numpad and checkout exact cash instantly', true)}
          {renderDropdown('Rounding', 'pos_rounding_mode', [
            { key: 'none', label: 'Exact' },
            { key: 'nearest_1', label: 'To ₹1' },
            { key: 'nearest_5', label: 'To ₹5' }
          ], 'Round the final bill total', true)}
          {renderDropdown('Default Payment', 'pos_default_payment', [
            { key: 'Cash', label: 'Cash' },
            { key: 'UPI', label: 'UPI' },
            { key: 'Card', label: 'Card' },
            { key: 'Customer Account', label: 'Udhaar' }
          ], 'Pre-select this payment method', true)}
        </>)}

        {/* 1. Receipt & Billing */}
        {renderSection('receipt', 'file-text', 'Receipt & Billing', 'Language, GST display, header/footer text', <>
          {renderDropdown('Receipt Language', 'receipt_language', LANGUAGES)}
          {renderDropdown('Bilingual Receipt', 'receipt_second_language', [{ key: '', label: 'None' }, ...LANGUAGES.filter(l => l.key !== settings.receipt_language)], 'Add a second language on receipts')}
          {renderToggle('Show GST Breakdown', 'show_gst_on_receipt', 'Display CGST/SGST/IGST on receipt')}
          {renderToggle('Show HSN Code', 'show_hsn_on_receipt', 'Print HSN/SAC code per line item')}
          {renderToggle('Show MRP on Receipt', 'show_mrp_on_receipt', 'Print MRP alongside selling price')}
          {renderToggle('Show Savings', 'show_savings_on_receipt', '"You saved ₹XX" on receipt')}
          {renderTextInput('Receipt Header', 'receipt_header_text', 'e.g. शुभ दीपावली!')}
          {renderTextInput('Receipt Footer', 'receipt_footer_text', 'Thank you for your visit!')}
        </>)}

        {/* 2. Tax & GST */}
        {renderSection('tax', 'percent', 'Tax & GST', 'Pricing type, supply detection, default slab', <>
          {renderToggle('GST Inclusive Pricing', 'gst_inclusive_pricing', 'Product prices include GST (standard in Indian retail)')}
          {renderToggle('Auto-Detect Supply Type', 'auto_detect_supply_type', 'Compare business vs customer state for CGST/SGST or IGST')}
          {renderDropdown('Default GST Slab', 'default_gst_slab', GST_SLABS, 'Default for products without explicit GST')}
        </>)}

        {/* 3. Pricing & MRP */}
        {renderSection('pricing', 'tag', 'Pricing & MRP', 'MRP mode, discount display, cost warnings', <>
          {renderToggle('MRP Mode', 'enable_mrp_mode', 'Show dual MRP / Selling Price')}
          {renderToggle('Show Discount on Receipt', 'show_discount_on_receipt', 'Print line-item discounts')}
          {renderToggle('Below-Cost Warning', 'allow_below_cost_sale', 'Allow selling below cost price (no warning)')}
          {renderTextInput('Max Discount %', 'max_discount_percent', '100', 'numeric')}
        </>)}

        {/* 4. Quantity & Units */}
        {renderSection('quantity', 'package', 'Quantity & Units', 'Loose billing, units, tare weight', <>
          {renderToggle('Loose / Weight Billing', 'enable_loose_billing', 'Allow decimal quantities (1.5 kg, 250 g)')}
          {renderDropdown('Default Unit', 'default_unit', UNITS, 'Default unit for new products')}
          {renderToggle('Tare Weight', 'enable_tare_weight', 'Subtract container weight from weighed items')}
        </>)}

        {/* 5. Payment Methods */}
        {renderSection('payment', 'credit-card', 'Payment Methods', 'UPI, credit, cheque, denominations', <>
          {renderToggle('UPI Payment', 'enable_upi_payment', 'Enable UPI as payment method with QR')}
          {renderToggle('Credit / Udhaar', 'enable_credit_payment', 'Enable "Customer Account" payment')}
          {renderToggle('Cheque Payment', 'enable_cheque_payment', 'Enable cheque as payment method')}
          {renderToggle('Track Cash Denominations', 'track_cash_denominations', 'Break down by ₹500/₹200/₹100 etc. during closing')}
        </>)}

        {/* 6. Compliance & Licenses */}
        {renderSection('compliance', 'shield', 'Compliance & Licenses', 'FSSAI, Drug License, regulatory', <>
          {renderTextInput('FSSAI License', 'fssai_license', 'e.g. 12345678901234')}
          {renderToggle('Show FSSAI on Receipt', 'show_fssai_on_receipt', 'Print "FSSAI Lic: XXX" on receipt header')}
          {renderTextInput('Drug License', 'drug_license', 'e.g. DL-20-123456')}
          {renderToggle('Show Drug License on Receipt', 'show_drug_license_on_receipt', 'Print drug license on receipt')}
        </>)}

        {/* 7. Behavior & Automation */}
        {renderSection('behavior', 'settings', 'Behavior & Automation', 'Auto-print, scanner, hold sale', <>
          {renderToggle('Auto Print Receipt', 'auto_print_receipt', 'Automatically print on sale completion')}
          {renderToggle('Sound on Scan', 'sound_on_scan', 'Play beep on barcode scan')}
          {renderToggle('Require Customer for Credit', 'require_customer_for_credit', 'Force customer selection for Udhaar')}
          {renderToggle('Enable Hold/Park Sale', 'enable_hold_sale', 'Allow holding sales as drafts')}
        </>)}

        {/* 8. WhatsApp Integration */}
        {renderSection('whatsapp', 'message-circle', 'WhatsApp Integration', 'Auto receipts, daily summary', <>
          {renderToggle('Auto-prompt WhatsApp', 'whatsapp_receipt_auto', 'After sale, prompt "Send receipt via WhatsApp?"')}
          {renderToggle('Daily Summary to Owner', 'whatsapp_daily_summary', 'Send EOD sales summary to owner')}
          {renderTextInput('Owner WhatsApp Number', 'owner_whatsapp_number', 'e.g. 9876543210', 'phone-pad')}
        </>)}

      </ScrollView>
    </View>
  );
}

const createStyles = (theme, isDesktop) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scroll: {
    padding: 16,
    paddingBottom: 60,
    gap: 10,
    maxWidth: 800,
    alignSelf: 'center',
    width: '100%',
  },
  loadingText: {
    ...theme.typography.body,
    color: theme.colors.textMuted,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 14,
    backgroundColor: theme.colors.interactiveLight,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.interactive + '30',
  },
  infoBannerText: {
    flex: 1,
    fontSize: 13,
    color: theme.colors.interactive,
    lineHeight: 18,
  },
  section: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: 'hidden',
    ...theme.shadows.card,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  sectionIconWrap: {
    width: 36,
    height: 36,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.text,
  },
  sectionDesc: {
    fontSize: 12,
    color: theme.colors.textMuted,
    marginTop: 2,
  },
  sectionBody: {
    borderTopWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: theme.colors.borderSubdued,
    gap: 12,
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text,
  },
  settingDesc: {
    fontSize: 12,
    color: theme.colors.textMuted,
    marginTop: 2,
    lineHeight: 16,
  },
  textInput: {
    minWidth: 160,
    maxWidth: 220,
    height: 40,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: 12,
    fontSize: 14,
    color: theme.colors.text,
    backgroundColor: theme.colors.background,
    textAlign: 'right',
  },
  dropdownWrap: {
    maxWidth: 300,
    flexShrink: 1,
  },
  dropdownChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: theme.borderRadius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
  dropdownChipActive: {
    backgroundColor: theme.colors.primaryLight,
    borderColor: theme.colors.primary,
  },
  dropdownChipText: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.textSecondary,
  },
  dropdownChipTextActive: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
});
