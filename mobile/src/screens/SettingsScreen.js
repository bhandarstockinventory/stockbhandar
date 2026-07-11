import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Pressable, Alert, useWindowDimensions } from 'react-native';
import { settingsActions } from '../api/client';
import { useModules } from '../hooks/useModules';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import LoadingOverlay from '../shared/ui/LoadingOverlay';

// --- Polaris-Inspired Subcomponents ---

const SettingsCard = ({ title, description, children, theme }) => (
  <View style={styles.cardContainer}>
    {title && (
      <View style={styles.cardHeader}>
        <Text style={[styles.cardTitle, { color: theme.colors.text }]}>{title}</Text>
        {description && <Text style={[styles.cardDescription, { color: theme.colors.textSecondary }]}>{description}</Text>}
      </View>
    )}
    <View style={[styles.cardSurface, { 
      backgroundColor: theme.colors.surface, 
      borderColor: theme.colors.border,
      ...theme.shadows.card 
    }]}>
      {children}
    </View>
  </View>
);

const SettingsInput = ({ label, value, onChangeText, placeholder, half, theme }) => (
  <View style={[styles.field, half && styles.halfField]}>
    <Text style={[styles.label, { color: theme.colors.text }]}>{label}</Text>
    <TextInput
      style={[styles.input, { 
        backgroundColor: theme.colors.surface, 
        borderColor: theme.colors.border, 
        color: theme.colors.text 
      }]}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={theme.colors.textMuted}
    />
  </View>
);

// --- Main Screen ---

export default function SettingsScreen({ navigation }) {
  const { theme, isDark, themePreference, setThemePreference } = useTheme();
  const { width } = useWindowDimensions();
  const isDesktop = width > 768;
  const { plan, modules, isExpired } = useModules();
  
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', ownerName: '', phone: '', email: '',
    address: '', city: '', state: '', pincode: '',
    panNumber: '', currency: 'INR', taxLabel: 'GST', upiId: ''
  });

  useEffect(() => { loadSettings(); }, []);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const { data } = await settingsActions.getBusiness();
      setForm({
        name: data.name || '', ownerName: data.owner_name || '',
        phone: data.phone || '', email: data.email || '',
        address: data.address || '', city: data.city || '',
        state: data.state || '', pincode: data.pincode || '',
        panNumber: data.pan_number || '', currency: data.currency || 'INR',
        taxLabel: data.tax_label || 'GST', upiId: data.upi_id || ''
      });
    } catch (e) { Alert.alert('Error', 'Failed to load settings'); }
    finally { setLoading(false); }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await settingsActions.updateBusiness({
        name: form.name, ownerName: form.ownerName, phone: form.phone,
        email: form.email, address: form.address, city: form.city,
        state: form.state, pincode: form.pincode, panNumber: form.panNumber,
        currency: form.currency, taxLabel: form.taxLabel, upiId: form.upiId
      });
      Alert.alert('Success', 'Settings saved successfully');
    } catch (e) { Alert.alert('Error', 'Failed to save settings'); }
    finally { setLoading(false); }
  };

  const handleChange = (k, v) => setForm(prev => ({...prev, [k]: v}));

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <LoadingOverlay visible={loading} />
      
      <View style={[styles.headerBar, { borderBottomColor: theme.colors.border }]}>
        <Text style={[styles.pageTitle, { color: theme.colors.text }]}>Settings</Text>
        <Pressable 
          style={({ pressed }) => [
            styles.saveBtn, 
            { backgroundColor: theme.colors.primary },
            pressed && { backgroundColor: theme.colors.primaryPressed }
          ]} 
          onPress={handleSave}
        >
          <Text style={styles.saveBtnText}>Save</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={[styles.scroll, isDesktop && styles.scrollDesktop]}>
        
        {/* Subscription Plan */}
        <SettingsCard 
          title="Plan" 
          description="Manage your subscription and billing details." 
          theme={theme}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View>
              <Text style={{ fontSize: 16, fontWeight: '600', color: theme.colors.text, marginBottom: 4 }}>
                {plan.charAt(0).toUpperCase() + plan.slice(1)} Plan
              </Text>
              <Text style={{ fontSize: 13, color: theme.colors.textSecondary }}>
                {isExpired ? 'Subscription expired. Please renew.' : `${modules.length} active modules included`}
              </Text>
            </View>
            <View style={[styles.planBadge, { backgroundColor: theme.colors.primaryLight }]}>
              <Text style={{ color: theme.colors.primary, fontWeight: '600', fontSize: 12 }}>Active</Text>
            </View>
          </View>
        </SettingsCard>

        {/* Business Profile */}
        <SettingsCard 
          title="Store Details" 
          description="Your customers will see this information on receipts and invoices."
          theme={theme}
        >
          <SettingsInput theme={theme} label="Store Name" value={form.name} onChangeText={v => handleChange('name', v)} placeholder="e.g. Stock Bhandar" />
          <SettingsInput theme={theme} label="Owner Name" value={form.ownerName} onChangeText={v => handleChange('ownerName', v)} placeholder="Full Name" />
          
          <View style={styles.row}>
            <SettingsInput theme={theme} label="Phone Number" value={form.phone} onChangeText={v => handleChange('phone', v)} placeholder="10-digit number" half />
            <SettingsInput theme={theme} label="Email Address" value={form.email} onChangeText={v => handleChange('email', v)} placeholder="contact@store.com" half />
          </View>
        </SettingsCard>

        {/* Address */}
        <SettingsCard 
          title="Location" 
          description="Your store's physical address."
          theme={theme}
        >
          <SettingsInput theme={theme} label="Address" value={form.address} onChangeText={v => handleChange('address', v)} placeholder="Street address, building, floor" />
          <View style={styles.row}>
            <SettingsInput theme={theme} label="City" value={form.city} onChangeText={v => handleChange('city', v)} placeholder="City" half />
            <SettingsInput theme={theme} label="State" value={form.state} onChangeText={v => handleChange('state', v)} placeholder="State" half />
          </View>
          <SettingsInput theme={theme} label="Pincode" value={form.pincode} onChangeText={v => handleChange('pincode', v)} placeholder="e.g. 400001" half />
        </SettingsCard>

        {/* Tax & Payment */}
        <SettingsCard 
          title="Tax & Payments" 
          description="Configure how you collect taxes and accept payments."
          theme={theme}
        >
          <View style={styles.row}>
            <SettingsInput theme={theme} label="PAN / Registration No." value={form.panNumber} onChangeText={v => handleChange('panNumber', v)} placeholder="ABCDE1234F" half />
            <SettingsInput theme={theme} label="Tax Label" value={form.taxLabel} onChangeText={v => handleChange('taxLabel', v)} placeholder="GST, VAT, etc." half />
          </View>
          <SettingsInput theme={theme} label="Currency" value={form.currency} onChangeText={v => handleChange('currency', v)} placeholder="INR" half />
          
          <View style={{ marginTop: 8, paddingTop: 16, borderTopWidth: 1, borderColor: theme.colors.borderSubdued }}>
            <SettingsInput theme={theme} label="Store UPI ID" value={form.upiId} onChangeText={v => handleChange('upiId', v)} placeholder="merchant@upi" />
            <Text style={{fontSize: 12, color: theme.colors.textMuted, marginTop: -4}}>Customers can scan QR codes on printed receipts to pay this UPI.</Text>
          </View>
        </SettingsCard>

        {/* Appearance */}
        <SettingsCard 
          title="Appearance" 
          description="Customize the look and feel of your app."
          theme={theme}
        >
          {['system', 'light', 'dark'].map((mode, index) => {
            const isActive = themePreference === mode;
            const labels = { system: 'System', light: 'Light', dark: 'Dark' };
            const descs = { system: 'Match device settings', light: 'Always light theme', dark: 'Always dark theme' };
            return (
              <Pressable
                key={mode}
                style={[
                  styles.themeOption,
                  index !== 2 && { borderBottomWidth: 1, borderBottomColor: theme.colors.borderSubdued },
                  isActive && { backgroundColor: theme.colors.surfaceHovered }
                ]}
                onPress={() => setThemePreference(mode)}
              >
                <View style={[styles.themeRadio, isActive && { borderColor: theme.colors.primary }]}>
                  {isActive && <View style={[styles.themeRadioDot, { backgroundColor: theme.colors.primary }]} />}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontWeight: '500', color: theme.colors.text, marginBottom: 2 }}>{labels[mode]}</Text>
                  <Text style={{ fontSize: 13, color: theme.colors.textSecondary }}>{descs[mode]}</Text>
                </View>
              </Pressable>
            );
          })}
        </SettingsCard>

        {/* Advanced Modules Links */}
        <View style={{ marginBottom: 40, marginTop: 16 }}>
          <Text style={{ fontSize: 13, fontWeight: '600', color: theme.colors.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>Advanced Configuration</Text>
          
          <Pressable 
            style={[styles.linkCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, ...theme.shadows.card }]}
            onPress={() => navigation.navigate('POSSettings')}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={[styles.linkIconBox, { backgroundColor: theme.colors.primaryLight }]}>
                <Feather name="shopping-cart" size={20} color={theme.colors.primary} />
              </View>
              <View>
                <Text style={{ fontSize: 15, fontWeight: '600', color: theme.colors.text }}>Point of Sale (POS)</Text>
                <Text style={{ fontSize: 13, color: theme.colors.textSecondary, marginTop: 2 }}>Receipts, loose items, hardware & more</Text>
              </View>
            </View>
            <Feather name="chevron-right" size={20} color={theme.colors.textMuted} />
          </Pressable>

          <Pressable 
            style={[styles.linkCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, marginTop: 12, ...theme.shadows.card }]}
            onPress={() => navigation.navigate('InvoiceSettings')}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={[styles.linkIconBox, { backgroundColor: '#E0E7FF' }]}>
                <Feather name="file-text" size={20} color="#4F46E5" />
              </View>
              <View>
                <Text style={{ fontSize: 15, fontWeight: '600', color: theme.colors.text }}>Invoice Customization</Text>
                <Text style={{ fontSize: 13, color: theme.colors.textSecondary, marginTop: 2 }}>Themes, columns, e-way bills & more</Text>
              </View>
            </View>
            <Feather name="chevron-right" size={20} color={theme.colors.textMuted} />
          </Pressable>

          <Pressable 
            style={[styles.linkCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, marginTop: 12, ...theme.shadows.card }]}
            onPress={() => navigation.navigate('ProductSettings')}
            accessibilityLabel="Product settings"
            accessibilityRole="button"
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={[styles.linkIconBox, { backgroundColor: theme.colors.successLight }]}>
                <Feather name="package" size={20} color={theme.colors.success} />
              </View>
              <View>
                <Text style={{ fontSize: 15, fontWeight: '600', color: theme.colors.text }}>Product Defaults</Text>
                <Text style={{ fontSize: 13, color: theme.colors.textSecondary, marginTop: 2 }}>Units, categories, barcodes & labels</Text>
              </View>
            </View>
            <Feather name="chevron-right" size={20} color={theme.colors.textMuted} />
          </Pressable>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerBar: { 
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', 
    paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: 1,
    backgroundColor: 'transparent' // takes container bg
  },
  pageTitle: { fontSize: 20, fontWeight: '700' },
  saveBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 6 },
  saveBtnText: { color: 'white', fontSize: 13, fontWeight: '600' },
  
  scroll: { padding: 16, paddingBottom: 60, alignSelf: 'center', width: '100%', maxWidth: 700 },
  scrollDesktop: { paddingVertical: 32 },
  
  cardContainer: { marginBottom: 24 },
  cardHeader: { marginBottom: 12, paddingHorizontal: 4 },
  cardTitle: { fontSize: 14, fontWeight: '600', marginBottom: 4 },
  cardDescription: { fontSize: 13, lineHeight: 18 },
  cardSurface: { padding: 16, borderRadius: 8, borderWidth: 1 },
  
  row: { flexDirection: 'row', gap: 16 },
  field: { marginBottom: 16 },
  halfField: { flex: 1 },
  label: { fontSize: 13, fontWeight: '500', marginBottom: 6 },
  input: { height: 40, borderWidth: 1, borderRadius: 6, paddingHorizontal: 12, fontSize: 14 },
  
  planBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  
  themeOption: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, marginHorizontal: -16, paddingHorizontal: 16 },
  themeRadio: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: '#C9CCCE', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  themeRadioDot: { width: 8, height: 8, borderRadius: 4 },
  
  linkCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderRadius: 8, borderWidth: 1 },
  linkIconBox: { width: 36, height: 36, borderRadius: 6, justifyContent: 'center', alignItems: 'center' },
});

