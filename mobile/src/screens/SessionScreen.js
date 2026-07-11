import React, { useState, useMemo } from 'react';
import { StyleSheet, Text, View, TextInput, Pressable, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { sessionActions } from '../api/client';
import { useTheme } from '../context/ThemeContext';
import LoadingOverlay from '../shared/ui/LoadingOverlay';

export default function SessionScreen({ navigation }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [openingCash, setOpeningCash] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [focused, setFocused] = useState(false);

  const handleOpenRegister = async () => {
    const amount = parseFloat(openingCash) || 0;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsLoading(true);
    try {
      await sessionActions.open(amount);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.replace('Billing');
    } catch (error) {
      if (error.response?.status === 400 && error.response?.data?.session) {
        navigation.replace('Billing');
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Alert.alert('Error', error.response?.data?.error || 'Could not open register.');
      }
    } finally { setIsLoading(false); }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <LoadingOverlay visible={isLoading} message="Opening Register..." />
      
      <View style={styles.card}>
        <View style={styles.iconCircle}>
          <Feather name="lock" size={28} color={theme.colors.primary} />
        </View>
        <Text style={styles.title}>Register closed</Text>
        <Text style={styles.subtitle}>Enter the starting float (cash in drawer) to begin.</Text>
        
        <View style={[styles.inputContainer, focused && styles.inputFocused]}>
          <Text style={styles.currencySymbol}>₹</Text>
          <TextInput
            style={styles.input}
            placeholder="0.00"
            keyboardType="decimal-pad"
            value={openingCash}
            onChangeText={setOpeningCash}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            autoFocus
            placeholderTextColor={theme.colors.textMuted}
          />
        </View>

        <Pressable 
          style={({ pressed }) => [styles.openBtn, pressed && { backgroundColor: theme.colors.primaryPressed }]}
          onPress={handleOpenRegister}
        >
          <Feather name="unlock" size={18} color="white" style={{ marginRight: 8 }} />
          <Text style={styles.openBtnText}>Open Register</Text>
        </Pressable>
        
        <Pressable style={styles.cancelBtn} onPress={() => {
          // Navigate to Dashboard tab (Session is root of POS tab, can't go back)
          const parent = navigation.getParent();
          if (parent) {
            parent.navigate('DashboardTab');
          }
        }}>
          <Text style={styles.cancelBtnText}>Back to Dashboard</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background, justifyContent: 'center', alignItems: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 420, backgroundColor: theme.colors.surface, padding: 28, borderRadius: theme.borderRadius.lg, alignItems: 'center', borderWidth: 1, borderColor: theme.colors.border, ...theme.shadows.large },
  iconCircle: { width: 60, height: 60, borderRadius: 30, backgroundColor: theme.colors.primaryLight, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  title: { ...theme.typography.displayMd, marginBottom: 8 },
  subtitle: { ...theme.typography.body, color: theme.colors.textSecondary, textAlign: 'center', marginBottom: 28, maxWidth: 300 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.borderRadius.md, paddingHorizontal: 12, width: '100%', marginBottom: 24, backgroundColor: theme.colors.surface },
  inputFocused: { borderColor: theme.colors.borderFocused, borderWidth: 2 },
  currencySymbol: { fontSize: 22, fontWeight: '600', color: theme.colors.textSecondary, marginRight: 8 },
  input: { flex: 1, height: 56, fontSize: 28, fontWeight: '700', color: theme.colors.text },
  openBtn: { flexDirection: 'row', width: '100%', height: 48, backgroundColor: theme.colors.primary, borderRadius: theme.borderRadius.md, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  openBtnText: { color: 'white', fontSize: 15, fontWeight: '600' },
  cancelBtn: { paddingVertical: 10 },
  cancelBtnText: { color: theme.colors.textSecondary, fontSize: 14, fontWeight: '500' },
});

