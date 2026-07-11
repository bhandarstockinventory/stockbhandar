import React, { useState, useRef, useEffect, useMemo } from 'react';
import { StyleSheet, Text, View, TextInput, Pressable, KeyboardAvoidingView, Platform, Alert, Animated, useWindowDimensions, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Feather } from '@expo/vector-icons';
import { useAuthStore } from '../shared/store/useAuthStore';
import { useTheme } from '../context/ThemeContext';
import LoadingOverlay from '../shared/ui/LoadingOverlay';

export default function RegisterScreen({ navigation }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const register = useAuthStore(state => state.register);
  const isLoading = useAuthStore(state => state.isLoading);
  const error = useAuthStore(state => state.error);
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;

  const [step, setStep] = useState(1); // 1 = business info, 2 = account info
  const [businessName, setBusinessName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [focusedField, setFocusedField] = useState(null);

  const fadeIn = useRef(new Animated.Value(0)).current;
  const slideUp = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeIn, { toValue: 1, duration: 500, delay: 100, useNativeDriver: true }),
      Animated.timing(slideUp, { toValue: 0, duration: 500, delay: 100, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleNext = () => {
    if (!businessName.trim()) {
      Alert.alert('Required', 'Please enter your business name');
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setStep(2);
  };

  const handleRegister = async () => {
    if (!name.trim()) return Alert.alert('Required', 'Please enter your name');
    if (!phone.trim() || phone.length < 10) return Alert.alert('Required', 'Please enter a valid 10-digit phone number');
    if (!password || password.length < 6) return Alert.alert('Required', 'Password must be at least 6 characters');
    if (password !== confirmPassword) return Alert.alert('Mismatch', 'Passwords do not match');

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const success = await register(businessName.trim(), name.trim(), phone.trim(), password, gstNumber.trim() || undefined);
    if (success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const renderField = (label, value, setter, placeholder, options = {}) => (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={[styles.inputContainer, focusedField === label && styles.inputFocused]}>
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.textMuted}
          value={value}
          onChangeText={setter}
          onFocus={() => setFocusedField(label)}
          onBlur={() => setFocusedField(null)}
          autoCapitalize={options.autoCapitalize || 'none'}
          keyboardType={options.keyboardType || 'default'}
          secureTextEntry={options.secureTextEntry || false}
        />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LoadingOverlay visible={isLoading} message="Creating your store..." />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View style={[styles.formWrapper, { opacity: fadeIn, transform: [{ translateY: slideUp }] }]}>
            {/* Logo & Brand */}
            <View style={styles.brandSection}>
              <View style={styles.logoBadge}>
                <Feather name="shopping-bag" size={24} color="#FFFFFF" />
              </View>
              <Text style={styles.brandName}>StockBhandar</Text>
            </View>

            <View style={[styles.card, isDesktop && styles.cardDesktop]}>
              {/* Step indicator */}
              <View style={styles.stepRow}>
                <View style={[styles.stepDot, step >= 1 && styles.stepDotActive]} />
                <View style={[styles.stepLine, step >= 2 && styles.stepLineActive]} />
                <View style={[styles.stepDot, step >= 2 && styles.stepDotActive]} />
              </View>

              {step === 1 ? (
                <>
                  <Text style={styles.title}>Create your store</Text>
                  <Text style={styles.subtitle}>Set up your business in under a minute</Text>

                  {renderField('Business Name *', businessName, setBusinessName, 'e.g. Sharma General Store', { autoCapitalize: 'words' })}
                  {renderField('GST Number (Optional)', gstNumber, setGstNumber, 'e.g. 29ABCDE1234F1ZH')}

                  <Pressable
                    onPress={handleNext}
                    style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryButtonPressed]}
                  >
                    <Text style={styles.primaryButtonText}>Continue</Text>
                    <Feather name="arrow-right" size={16} color="#fff" style={{ marginLeft: 8 }} />
                  </Pressable>
                </>
              ) : (
                <>
                  <View style={styles.stepHeaderRow}>
                    <Pressable onPress={() => setStep(1)} style={styles.backArrow}>
                      <Feather name="arrow-left" size={20} color={theme.colors.text} />
                    </Pressable>
                    <View>
                      <Text style={styles.title}>Your account</Text>
                      <Text style={styles.subtitle}>for {businessName}</Text>
                    </View>
                  </View>

                  {renderField('Your Name *', name, setName, 'e.g. Rajesh Sharma', { autoCapitalize: 'words' })}
                  {renderField('Phone Number *', phone, setPhone, '10-digit mobile number', { keyboardType: 'phone-pad' })}
                  {renderField('Password *', password, setPassword, 'Minimum 6 characters', { secureTextEntry: true })}
                  {renderField('Confirm Password *', confirmPassword, setConfirmPassword, 'Re-enter password', { secureTextEntry: true })}

                  {error && (
                    <View style={styles.errorBanner}>
                      <Feather name="alert-circle" size={16} color={theme.colors.critical} style={{ marginRight: 8 }} />
                      <Text style={styles.errorText}>{error}</Text>
                    </View>
                  )}

                  <Pressable
                    onPress={handleRegister}
                    style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryButtonPressed]}
                  >
                    <Feather name="check" size={16} color="#fff" style={{ marginRight: 8 }} />
                    <Text style={styles.primaryButtonText}>Create Store</Text>
                  </Pressable>
                </>
              )}
            </View>

            <Text style={styles.footerText}>
              Already have an account?{' '}
              <Text style={styles.footerLink} onPress={() => navigation.navigate('Login')}>Log in</Text>
            </Text>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: theme.spacing.lg,
  },
  formWrapper: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  brandSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
    gap: 12,
  },
  logoBadge: {
    width: 44,
    height: 44,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandName: {
    fontSize: 22,
    fontWeight: '700',
    color: theme.colors.text,
    letterSpacing: -0.3,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: 24,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.card,
  },
  cardDesktop: {
    padding: 32,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    gap: 0,
  },
  stepDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.colors.border,
  },
  stepDotActive: {
    backgroundColor: theme.colors.primary,
  },
  stepLine: {
    width: 40,
    height: 2,
    backgroundColor: theme.colors.border,
    marginHorizontal: 4,
  },
  stepLineActive: {
    backgroundColor: theme.colors.primary,
  },
  stepHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  backArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  title: {
    ...theme.typography.displayMd,
    marginBottom: 4,
  },
  subtitle: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
    marginBottom: 20,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: theme.colors.text,
    marginBottom: 6,
  },
  inputContainer: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.surface,
  },
  inputFocused: {
    borderColor: theme.colors.borderFocused,
    borderWidth: 2,
  },
  input: {
    height: 44,
    paddingHorizontal: 12,
    fontSize: 14,
    color: theme.colors.text,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.criticalLight,
    padding: 12,
    borderRadius: theme.borderRadius.md,
    marginBottom: 16,
  },
  errorText: {
    color: theme.colors.critical,
    fontSize: 13,
    fontWeight: '500',
    flex: 1,
  },
  primaryButton: {
    flexDirection: 'row',
    backgroundColor: theme.colors.primary,
    height: 48,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  primaryButtonPressed: {
    backgroundColor: theme.colors.primaryPressed,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  footerText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 13,
    color: theme.colors.textSecondary,
  },
  footerLink: {
    color: theme.colors.interactive,
    fontWeight: '600',
  },
});
