import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { StyleSheet, View, Text, Pressable, TextInput, Modal, Alert, ScrollView, RefreshControl } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { teamActions } from '../../api/client';
import * as Haptics from 'expo-haptics';

const ROLES = ['admin', 'manager', 'cashier'];
const ROLE_COLORS = { admin: '#ef4444', manager: '#6366f1', cashier: '#10b981', super_admin: '#f59e0b' };
const ROLE_ICONS = { admin: 'shield', manager: 'briefcase', cashier: 'user', super_admin: 'star' };

export default function TeamScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [tab, setTab] = useState('team');
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showInvite, setShowInvite] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', role: 'cashier', password: '1234' });

  const fetchUsers = useCallback(async () => {
    try { const res = await teamActions.getUsers(); setUsers(res.data); }
    catch (e) { console.error('Fetch users error:', e.message); }
  }, []);

  const fetchLogs = useCallback(async () => {
    try { const res = await teamActions.getAuditLogs({ limit: 50 }); setLogs(res.data); }
    catch (e) { console.error('Fetch logs error:', e.message); }
  }, []);

  useEffect(() => {
    setIsLoading(true);
    if (tab === 'team') fetchUsers().finally(() => setIsLoading(false));
    else fetchLogs().finally(() => setIsLoading(false));
  }, [tab, fetchUsers, fetchLogs]);

  const handleInvite = async () => {
    if (!form.name.trim() || !form.phone.trim()) return Alert.alert('Error', 'Name and phone are required');
    try {
      await teamActions.inviteUser(form);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShowInvite(false);
      setForm({ name: '', phone: '', role: 'cashier', password: '1234' });
      fetchUsers();
    } catch (e) { Alert.alert('Error', e.response?.data?.error || 'Failed to invite'); }
  };

  const handleRoleChange = (user) => {
    const otherRoles = ROLES.filter(r => r !== user.role);
    Alert.alert('Change Role', `Change ${user.name}'s role to:`, [
      { text: 'Cancel', style: 'cancel' },
      ...otherRoles.map(r => ({
        text: r.charAt(0).toUpperCase() + r.slice(1),
        onPress: async () => {
          await teamActions.changeRole(user.id, r);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          fetchUsers();
        },
      })),
    ]);
  };

  const handleToggle = (user) => {
    Alert.alert(user.is_active ? 'Deactivate' : 'Activate',
      `${user.is_active ? 'Deactivate' : 'Activate'} ${user.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Confirm', onPress: async () => {
        await teamActions.toggleUser(user.id);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        fetchUsers();
      }},
    ]);
  };

  const getActionLabel = (action) => {
    const map = { USER_INVITED: 'Invited user', ROLE_CHANGED: 'Changed role', USER_ACTIVATED: 'Activated', USER_DEACTIVATED: 'Deactivated', SALE_CREATED: 'Created sale', INVOICE_CREATED: 'Created invoice' };
    return map[action] || action;
  };

  return (
    <View style={styles.container}>
      {/* Tab Bar */}
      <View style={styles.tabBar}>
        <Pressable style={[styles.tab, tab === 'team' && styles.tabActive]} onPress={() => setTab('team')}>
          <Feather name="users" size={16} color={tab === 'team' ? 'white' : theme.colors.textMuted} />
          <Text style={[styles.tabText, tab === 'team' && styles.tabTextActive]}>Team</Text>
        </Pressable>
        <Pressable style={[styles.tab, tab === 'audit' && styles.tabActive]} onPress={() => setTab('audit')}>
          <Feather name="activity" size={16} color={tab === 'audit' ? 'white' : theme.colors.textMuted} />
          <Text style={[styles.tabText, tab === 'audit' && styles.tabTextActive]}>Activity Log</Text>
        </Pressable>
      </View>

      {tab === 'team' ? (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }} refreshControl={<RefreshControl refreshing={isLoading} onRefresh={fetchUsers} colors={[theme.colors.primary]} />}>
          {users.map(user => (
            <View key={user.id} style={[styles.userCard, !user.is_active && styles.userInactive]}>
              <View style={[styles.roleIcon, { backgroundColor: (ROLE_COLORS[user.role] || '#6366f1') + '18' }]}>
                <Feather name={ROLE_ICONS[user.role] || 'user'} size={18} color={ROLE_COLORS[user.role] || '#6366f1'} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.userName}>{user.name} {!user.is_active && '(Inactive)'}</Text>
                <Text style={styles.userMeta}>{user.phone} • {user.role}</Text>
                {user.last_login && <Text style={styles.userLogin}>Last login: {new Date(user.last_login).toLocaleDateString('en-IN')}</Text>}
              </View>
              <View style={styles.userActions}>
                <Pressable style={styles.actionIcon} onPress={() => handleRoleChange(user)}>
                  <Feather name="edit-2" size={16} color={theme.colors.primary} />
                </Pressable>
                <Pressable style={styles.actionIcon} onPress={() => handleToggle(user)}>
                  <Feather name={user.is_active ? 'user-x' : 'user-check'} size={16} color={user.is_active ? '#ef4444' : '#10b981'} />
                </Pressable>
              </View>
            </View>
          ))}
          {users.length === 0 && !isLoading && (
            <View style={styles.empty}><Text style={styles.emptyText}>No team members</Text></View>
          )}
        </ScrollView>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }} refreshControl={<RefreshControl refreshing={isLoading} onRefresh={fetchLogs} colors={[theme.colors.primary]} />}>
          {logs.map(log => (
            <View key={log.id} style={styles.logCard}>
              <View style={styles.logDot} />
              <View style={{ flex: 1 }}>
                <Text style={styles.logAction}>{getActionLabel(log.action)}</Text>
                <Text style={styles.logMeta}>{log.user_name || 'System'} • {new Date(log.created_at).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</Text>
              </View>
            </View>
          ))}
          {logs.length === 0 && !isLoading && (
            <View style={styles.empty}><Text style={styles.emptyText}>No activity yet</Text></View>
          )}
        </ScrollView>
      )}

      {tab === 'team' && (
        <Pressable style={styles.fab} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setShowInvite(true); }}>
          <Feather name="user-plus" size={22} color="white" />
        </Pressable>
      )}

      {/* Invite Modal */}
      <Modal visible={showInvite} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Invite Team Member</Text>
              <Pressable onPress={() => setShowInvite(false)}><Feather name="x" size={24} color={theme.colors.text} /></Pressable>
            </View>

            {[{ key: 'name', label: 'Full Name', icon: 'user' }, { key: 'phone', label: 'Phone Number', icon: 'phone', kb: 'phone-pad' }].map(f => (
              <View key={f.key} style={styles.inputGroup}>
                <Text style={styles.inputLabel}>{f.label}</Text>
                <View style={styles.inputRow}>
                  <Feather name={f.icon} size={16} color={theme.colors.textMuted} />
                  <TextInput style={styles.input} value={form[f.key]} onChangeText={v => setForm(p => ({ ...p, [f.key]: v }))} placeholder={f.label} placeholderTextColor={theme.colors.textMuted} keyboardType={f.kb || 'default'} />
                </View>
              </View>
            ))}

            <Text style={styles.inputLabel}>Role</Text>
            <View style={styles.roleRow}>
              {ROLES.map(r => (
                <Pressable key={r} style={[styles.roleChip, form.role === r && { backgroundColor: ROLE_COLORS[r] + '20', borderColor: ROLE_COLORS[r] }]} onPress={() => setForm(p => ({ ...p, role: r }))}>
                  <Feather name={ROLE_ICONS[r]} size={14} color={form.role === r ? ROLE_COLORS[r] : theme.colors.textMuted} />
                  <Text style={[styles.roleChipText, form.role === r && { color: ROLE_COLORS[r] }]}>{r.charAt(0).toUpperCase() + r.slice(1)}</Text>
                </Pressable>
              ))}
            </View>

            <Pressable style={styles.saveBtn} onPress={handleInvite}>
              <Feather name="send" size={18} color="white" />
              <Text style={styles.saveBtnText}>Send Invite</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  tabBar: { flexDirection: 'row', padding: 16, gap: 8 },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12, borderRadius: 12, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border },
  tabActive: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  tabText: { fontSize: 14, fontWeight: '600', color: theme.colors.textMuted },
  tabTextActive: { color: 'white' },

  userCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.surface, borderRadius: 14, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: theme.colors.border, gap: 14 },
  userInactive: { opacity: 0.5 },
  roleIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  userName: { fontSize: 15, fontWeight: '700', color: theme.colors.text },
  userMeta: { fontSize: 13, color: theme.colors.textMuted, marginTop: 2 },
  userLogin: { fontSize: 11, color: theme.colors.textMuted, marginTop: 2 },
  userActions: { flexDirection: 'row', gap: 8 },
  actionIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: theme.colors.background, justifyContent: 'center', alignItems: 'center' },

  logCard: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderColor: theme.colors.border + '50', gap: 12 },
  logDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: theme.colors.primary },
  logAction: { fontSize: 14, fontWeight: '600', color: theme.colors.text },
  logMeta: { fontSize: 12, color: theme.colors.textMuted, marginTop: 2 },

  empty: { padding: 40, alignItems: 'center' },
  emptyText: { fontSize: 14, color: theme.colors.textMuted },

  fab: { position: 'absolute', bottom: 24, right: 24, width: 60, height: 60, borderRadius: 30, backgroundColor: theme.colors.primary, justifyContent: 'center', alignItems: 'center', elevation: 6, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: theme.colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: theme.colors.text },
  inputGroup: { marginBottom: 16 },
  inputLabel: { fontSize: 13, fontWeight: '600', color: theme.colors.textMuted, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: theme.colors.background, borderRadius: 12, paddingHorizontal: 14, borderWidth: 1, borderColor: theme.colors.border },
  input: { flex: 1, fontSize: 15, color: theme.colors.text, paddingVertical: 12 },
  roleRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  roleChip: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12, borderRadius: 12, backgroundColor: theme.colors.background, borderWidth: 1, borderColor: theme.colors.border },
  roleChipText: { fontSize: 13, fontWeight: '600', color: theme.colors.textMuted },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: theme.colors.primary, paddingVertical: 16, borderRadius: 14 },
  saveBtnText: { color: 'white', fontSize: 16, fontWeight: '700' },
});
