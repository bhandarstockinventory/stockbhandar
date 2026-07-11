import React, { useState, useEffect, useContext, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, TextInput, Alert, Modal, ScrollView, Animated } from 'react-native';
import { adminActions } from '../api/client';
import { useAuthStore } from '../shared/store/useAuthStore';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import LoadingOverlay from '../shared/ui/LoadingOverlay';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SuperAdminScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const logout = useAuthStore(state => state.logout);
  const user = useAuthStore(state => state.user);
  const [stats, setStats] = useState({ stores: 0, users: 0, revenue: 0 });
  const [businesses, setBusinesses] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, bizRes] = await Promise.all([
        adminActions.getStats(),
        adminActions.getBusinesses()
      ]);
      setStats(statsRes.data);
      setBusinesses(bizRes.data);
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to fetch admin data');
    } finally {
      setLoading(false);
    }
  };

  const filtered = businesses.filter(b => 
    b.name.toLowerCase().includes(search.toLowerCase()) || 
    (b.phone && b.phone.includes(search))
  );

  return (
    <SafeAreaView style={styles.container}>
      <LoadingOverlay visible={loading} />
      
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Global Admin</Text>
          <Text style={styles.headerSub}>Managing all registered stores</Text>
        </View>
        <Pressable onPress={logout} style={styles.logoutBtn}>
          <Text style={styles.logoutBtnText}>Logout</Text>
        </Pressable>
      </View>

      {/* Header Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>STORES</Text>
          <Text style={styles.statValue}>{stats.stores}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>USERS</Text>
          <Text style={styles.statValue}>{stats.users}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>REVENUE</Text>
          <Text style={styles.statValue}>₹{stats.revenue}</Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Feather name="search" size={20} color={theme.colors.textMuted} />
        <TextInput 
          style={styles.searchInput}
          placeholder="Search stores..."
          placeholderTextColor="#94A3B8"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <BusinessCard business={item} onUpdate={fetchData} styles={styles} theme={theme} />
        )}
      />
    </SafeAreaView>
  );
}

function BusinessCard({ business, onUpdate, styles, theme }) {
  const [manageVisible, setManageVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Local UI "Draft" State
  const [draftPlan, setDraftPlan] = useState('');
  const [draftModules, setDraftModules] = useState([]);
  const [payAmount, setPayAmount] = useState('');
  const [payDays, setPayDays] = useState('30');

  const loadDetails = async () => {
    setLoading(true);
    try {
      const res = await adminActions.getBusinessDetails(business.id);
      setDraftModules(res.data.modules);
      setDraftPlan(business.plan_name?.toLowerCase() || 'free');
    } catch (e) {
      Alert.alert('Error', 'Failed to load store details');
    } finally {
      setLoading(false);
    }
  };

  const openManage = () => {
    setManageVisible(true);
    setPayAmount('');
    setPayDays('30');
    setDraftPlan(business.plan_name?.toLowerCase() || 'free');
    loadDetails();
  };

  const handleToggleDraftModule = (mod) => {
    if (draftModules.includes(mod)) {
      setDraftModules(draftModules.filter(m => m !== mod));
    } else {
      setDraftModules([...draftModules, mod]);
    }
  };

  const handleResetPassword = async () => {
    Alert.alert('Confirm Reset', `Reset password to 123456 for ${business.owner_name_real}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: async () => {
        setLoading(true);
        try {
          const res = await adminActions.resetPassword(business.id);
          Alert.alert('Success', res.data.message);
        } catch (e) {
          Alert.alert('Error', 'Failed to reset password');
        } finally {
          setLoading(false);
        }
      }}
    ]);
  };

  const handleSaveChanges = async () => {
    setLoading(true);
    try {
      const payload = {
        planKey: draftPlan,
        modules: draftModules
      };
      
      const amount = parseFloat(payAmount);
      const days = parseInt(payDays, 10);
      
      if (!isNaN(amount) && amount > 0) {
        if (isNaN(days) || days <= 0) {
          Alert.alert('Validation Error', 'If providing a payment amount, please provide a valid duration in days.');
          setLoading(false);
          return;
        }
        payload.payment = {
          amount,
          method: 'cash',
          extendDays: days,
          notes: `Manual payment extending by ${days} days`
        };
      }
      
      await adminActions.updateStore(business.id, payload);
      Alert.alert('Success', 'Store configuration saved successfully.');
      setManageVisible(false);
      onUpdate();
    } catch (e) {
      Alert.alert('Error', 'Failed to save store changes');
    } finally {
      setLoading(false);
    }
  };

  const allPossibleModules = ['pos', 'inventory', 'dashboard', 'customers', 'barcode', 'reports', 'multi_user'];
  const plans = ['free', 'starter', 'pro'];

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardLeft}>
          <Text style={styles.bizName}>{business.name}</Text>
          <Text style={styles.bizSub}>{business.owner_name_real || business.owner_name || 'No Owner'} • {business.phone}</Text>
          {business.city ? <Text style={styles.bizAddress}>{business.city}, {business.state}</Text> : null}
        </View>
        <View style={styles.cardMiddle}>
          <Text style={styles.planBadge}>{business.plan_name?.toUpperCase() || 'FREE'}</Text>
          <Text style={styles.bizStatus}>Expires: {business.expires_at ? new Date(business.expires_at).toLocaleDateString() : 'Never'}</Text>
          <Text style={styles.bizModules}>{business.modules?.length || 0} Modules Active</Text>
        </View>
        <View style={styles.cardRight}>
          <Pressable style={styles.manageBtn} onPress={openManage}>
            <Text style={styles.manageBtnText}>Manage Store</Text>
          </Pressable>
        </View>
      </View>

      {/* Full Screen Management Modal */}
      <Modal visible={manageVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Manage {business.name}</Text>
              <Pressable onPress={() => setManageVisible(false)} style={styles.modalClose}>
                <Feather name="x" size={24} color="#64748B" />
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.modalScroll}>
              <LoadingOverlay visible={loading} />

              {/* Status Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>CURRENT STATUS</Text>
                <Text style={styles.detailText}>Expires: <Text style={{fontWeight: '700'}}>{business.expires_at ? new Date(business.expires_at).toLocaleDateString() : 'Never'}</Text></Text>
                <Text style={styles.detailText}>Store Status: <Text style={{fontWeight: '700'}}>{business.sub_status?.toUpperCase() || 'UNKNOWN'}</Text></Text>
              </View>

              {/* Plan Changer */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>RETAIL PLAN</Text>
                <View style={styles.planGrid}>
                  {plans.map(p => (
                    <Pressable 
                      key={p} 
                      style={[styles.planChip, draftPlan === p && styles.planChipActive]}
                      onPress={() => setDraftPlan(p)}
                    >
                      <Text style={[styles.planChipText, draftPlan === p && styles.planChipTextActive]}>{p.toUpperCase()}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Module Toggles */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>MODULE SYSTEM RESTRICTIONS</Text>
                <View style={styles.moduleGrid}>
                  {allPossibleModules.map(mod => {
                    const hasIt = draftModules.includes(mod);
                    return (
                      <Pressable 
                        key={mod} 
                        style={[styles.modChip, hasIt && styles.modChipActive]}
                        onPress={() => handleToggleDraftModule(mod)}
                      >
                        <Feather name={hasIt ? 'check-circle' : 'circle'} size={14} color={hasIt ? '#059669' : '#94A3B8'} style={{marginRight: 6}} />
                        <Text style={[styles.modText, hasIt && styles.modTextActive]}>{mod.toUpperCase()}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Record Payment */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>RECORD CASH PAYMENT</Text>
                <View style={styles.paymentRow}>
                  <TextInput 
                    style={styles.paymentInput} 
                    placeholder="Amount (₹)" 
                    keyboardType="numeric" 
                    value={payAmount}
                    onChangeText={setPayAmount}
                  />
                  <TextInput 
                    style={[styles.paymentInput, { flex: 0.5 }]} 
                    placeholder="Days (e.g. 30)" 
                    keyboardType="numeric" 
                    value={payDays}
                    onChangeText={setPayDays}
                  />
                </View>
                <Text style={styles.helpText}>Enter received amount and how many days to extend the expiration by.</Text>
              </View>

              {/* Security Actions */}
              <View style={[styles.section, { borderBottomWidth: 0, marginBottom: 40 }]}>
                <Text style={styles.sectionTitle}>SECURITY ACTIONS</Text>
                <Pressable style={styles.resetBtn} onPress={handleResetPassword}>
                  <Feather name="key" size={16} color="#DB2777" style={{marginRight: 8}} />
                  <Text style={styles.resetBtnText}>Send Reset Password Link</Text>
                </Pressable>
                <Text style={styles.helpText}>This will force their password back to '123456'.</Text>
              </View>

            </ScrollView>
            
            {/* Sticky Save Footer */}
            <View style={styles.modalFooter}>
              <Pressable style={styles.saveBtn} onPress={handleSaveChanges}>
                <Text style={styles.saveBtnText}>Save All Changes</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: { padding: 16, backgroundColor: theme.colors.surface, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderColor: theme.colors.border },
  headerTitle: { fontSize: 22, fontWeight: '800', color: theme.colors.text },
  headerSub: { fontSize: 13, color: theme.colors.textMuted, marginTop: 2 },
  logoutBtn: { backgroundColor: theme.colors.surfaceHovered, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  logoutBtnText: { fontSize: 13, fontWeight: '700', color: theme.colors.textSecondary },

  statsRow: { flexDirection: 'row', padding: 16, gap: 12 },
  statCard: { flex: 1, backgroundColor: theme.colors.surface, padding: 16, borderRadius: 12, borderWidth: 1, borderColor: theme.colors.border, ...theme.shadows.small },
  statLabel: { fontSize: 11, fontWeight: '700', color: theme.colors.textMuted },
  statValue: { fontSize: 24, fontWeight: '800', color: theme.colors.text, marginTop: 4 },
  
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.surface, marginHorizontal: 16, marginBottom: 16, paddingHorizontal: 16, height: 50, borderRadius: 12, borderWidth: 1, borderColor: theme.colors.border },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 16, color: theme.colors.text },
  list: { padding: 16, paddingTop: 0, gap: 12, paddingBottom: 40, width: '100%', maxWidth: 1200, alignSelf: 'center' },
  
  card: { backgroundColor: theme.colors.surface, borderRadius: 16, padding: 16, ...theme.shadows.small, borderWidth: 1, borderColor: theme.colors.border },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 },
  cardLeft: { flex: 2, minWidth: 200 },
  cardMiddle: { flex: 1.5, minWidth: 150, alignItems: 'flex-start', gap: 6 },
  cardRight: { flex: 1, minWidth: 120, alignItems: 'flex-end' },
  bizName: { fontSize: 18, fontWeight: '700', color: theme.colors.text },
  bizSub: { fontSize: 13, fontWeight: '500', color: theme.colors.textSecondary, marginTop: 4 },
  bizAddress: { fontSize: 12, color: theme.colors.textMuted, marginTop: 2 },
  bizModules: { fontSize: 12, color: theme.colors.primary, fontWeight: '600' },
  badgeContainer: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  planBadge: { backgroundColor: theme.colors.primaryLight, color: theme.colors.primary, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, fontSize: 12, fontWeight: '700', overflow: 'hidden' },
  
  bizStatus: { fontSize: 13, color: theme.colors.textSecondary, fontWeight: '500' },
  manageBtn: { backgroundColor: theme.colors.primary, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  manageBtnText: { color: 'white', fontSize: 13, fontWeight: '700' },

  /* Modal Styles */
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.6)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: theme.colors.background, borderTopLeftRadius: 24, borderTopRightRadius: 24, height: '90%', ...theme.shadows.large },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, backgroundColor: theme.colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, borderBottomWidth: 1, borderColor: theme.colors.border },
  modalTitle: { fontSize: 18, fontWeight: '800', color: theme.colors.text },
  modalClose: { padding: 4 },
  modalScroll: { padding: 20 },
  
  section: { backgroundColor: theme.colors.surface, borderRadius: 12, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: theme.colors.border, ...theme.shadows.small },
  sectionTitle: { fontSize: 11, fontWeight: '800', color: theme.colors.textMuted, letterSpacing: 1, marginBottom: 12 },
  detailText: { fontSize: 14, color: theme.colors.textSecondary, marginBottom: 6 },
  
  planGrid: { flexDirection: 'row', gap: 8 },
  planChip: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surfaceSubdued },
  planChipActive: { backgroundColor: theme.colors.primaryLight, borderColor: theme.colors.primary },
  planChipText: { fontSize: 13, fontWeight: '700', color: theme.colors.textSecondary },
  planChipTextActive: { color: theme.colors.primary },

  moduleGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  modChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: theme.colors.surfaceSubdued, borderWidth: 1, borderColor: theme.colors.border },
  modChipActive: { backgroundColor: theme.colors.successLight, borderColor: theme.colors.success },
  modText: { fontSize: 12, fontWeight: '600', color: theme.colors.textSecondary },
  modTextActive: { color: theme.colors.success },

  paymentRow: { flexDirection: 'row', gap: 12 },
  paymentInput: { flex: 1, height: 48, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 8, paddingHorizontal: 12, fontSize: 15, backgroundColor: theme.colors.surfaceSubdued, color: theme.colors.text },
  helpText: { fontSize: 12, color: theme.colors.textMuted, marginTop: 8 },

  resetBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.criticalLight, padding: 16, borderRadius: 8, borderWidth: 1, borderColor: theme.colors.critical + '40' },
  resetBtnText: { color: theme.colors.critical, fontWeight: '700', fontSize: 14 },

  modalFooter: { padding: 20, backgroundColor: theme.colors.surface, borderTopWidth: 1, borderColor: theme.colors.border },
  saveBtn: { backgroundColor: theme.colors.primary, padding: 16, borderRadius: 12, alignItems: 'center' },
  saveBtnText: { color: 'white', fontSize: 16, fontWeight: '700' }
});

