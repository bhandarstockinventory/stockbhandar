import React, { useMemo } from 'react';
import { StyleSheet, View, Text, TextInput, Switch, Pressable, ScrollView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';

/**
 * FormField — A reusable, themed form field component.
 *
 * Supports: text, numeric, textarea, switch, chips (single select), and custom children.
 * Built-in validation state with error/success/warning styling.
 * Accessibility labels and hints included.
 *
 * @param {string} label - Field label
 * @param {string} type - 'text' | 'numeric' | 'textarea' | 'switch' | 'chips' | 'custom'
 * @param {*} value - Current value
 * @param {function} onChange - Value change handler
 * @param {string} placeholder - Input placeholder
 * @param {string} error - Error message (shows red border)
 * @param {string} hint - Help text shown below the field
 * @param {boolean} required - Show required indicator
 * @param {boolean} disabled - Disable the field
 * @param {Array} options - For 'chips' type: [{ key, label }]
 * @param {React.ReactNode} children - For 'custom' type
 * @param {React.ReactNode} rightElement - Element shown to the right of the input
 * @param {string} accessibilityHint - Screen reader hint
 * @param {object} inputProps - Additional TextInput props
 */
export default function FormField({
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  hint,
  required = false,
  disabled = false,
  options = [],
  children,
  rightElement,
  accessibilityHint,
  inputProps = {},
  containerStyle,
}) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const hasError = !!error;

  const renderInput = () => {
    switch (type) {
      case 'switch':
        return (
          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              {hint && <Text style={styles.hint}>{hint}</Text>}
            </View>
            <Switch
              value={!!value}
              onValueChange={onChange}
              disabled={disabled}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
              thumbColor={value ? '#fff' : theme.colors.surfaceSubdued}
              accessibilityLabel={label}
              accessibilityHint={accessibilityHint}
              accessibilityRole="switch"
              accessibilityState={{ checked: !!value, disabled }}
            />
          </View>
        );

      case 'chips':
        return (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsContainer}
          >
            {options.map(opt => {
              const isActive = String(value) === String(opt.key);
              return (
                <Pressable
                  key={opt.key}
                  style={[
                    styles.chip,
                    isActive && styles.chipActive,
                    disabled && styles.chipDisabled,
                  ]}
                  onPress={() => !disabled && onChange(opt.key)}
                  accessibilityLabel={`${opt.label}${isActive ? ', selected' : ''}`}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isActive, disabled }}
                >
                  <Text style={[
                    styles.chipText,
                    isActive && styles.chipTextActive,
                  ]}>
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        );

      case 'textarea':
        return (
          <TextInput
            style={[
              styles.input,
              styles.textarea,
              hasError && styles.inputError,
              disabled && styles.inputDisabled,
            ]}
            value={value || ''}
            onChangeText={onChange}
            placeholder={placeholder}
            placeholderTextColor={theme.colors.textMuted}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            editable={!disabled}
            accessibilityLabel={label}
            accessibilityHint={accessibilityHint || placeholder}
            {...inputProps}
          />
        );

      case 'numeric':
        return (
          <View style={styles.inputRow}>
            <TextInput
              style={[
                styles.input,
                hasError && styles.inputError,
                disabled && styles.inputDisabled,
                rightElement && { flex: 1 },
              ]}
              value={value !== undefined && value !== null ? String(value) : ''}
              onChangeText={(text) => {
                const num = text.replace(/[^0-9.]/g, '');
                onChange(num);
              }}
              placeholder={placeholder}
              placeholderTextColor={theme.colors.textMuted}
              keyboardType="numeric"
              editable={!disabled}
              accessibilityLabel={label}
              accessibilityHint={accessibilityHint || placeholder}
              {...inputProps}
            />
            {rightElement}
          </View>
        );

      case 'custom':
        return children || null;

      default: // text
        return (
          <View style={styles.inputRow}>
            <TextInput
              style={[
                styles.input,
                hasError && styles.inputError,
                disabled && styles.inputDisabled,
                rightElement && { flex: 1 },
              ]}
              value={value || ''}
              onChangeText={onChange}
              placeholder={placeholder}
              placeholderTextColor={theme.colors.textMuted}
              editable={!disabled}
              accessibilityLabel={label}
              accessibilityHint={accessibilityHint || placeholder}
              {...inputProps}
            />
            {rightElement}
          </View>
        );
    }
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {label && type !== 'switch' && (
        <View style={styles.labelRow}>
          <Text style={styles.label}>
            {label}
            {required && <Text style={styles.required}> *</Text>}
          </Text>
        </View>
      )}
      {label && type === 'switch' && (
        <Text style={styles.switchLabel}>
          {label}
          {required && <Text style={styles.required}> *</Text>}
        </Text>
      )}

      {renderInput()}

      {type !== 'switch' && hint && !error && (
        <Text style={styles.hint}>{hint}</Text>
      )}
      {error && (
        <View style={styles.errorRow}>
          <Feather name="alert-circle" size={12} color={theme.colors.critical} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.text,
  },
  switchLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 4,
  },
  required: {
    color: theme.colors.critical,
    fontSize: 13,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: theme.colors.text,
    backgroundColor: theme.colors.background,
  },
  textarea: {
    minHeight: 80,
    paddingTop: 10,
  },
  inputError: {
    borderColor: theme.colors.critical,
    backgroundColor: theme.colors.criticalLight,
  },
  inputDisabled: {
    opacity: 0.5,
    backgroundColor: theme.colors.surfaceSubdued,
  },
  hint: {
    fontSize: 12,
    color: theme.colors.textMuted,
    marginTop: 4,
    lineHeight: 16,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  errorText: {
    fontSize: 12,
    color: theme.colors.critical,
    fontWeight: '500',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chipsContainer: {
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: theme.borderRadius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  chipActive: {
    backgroundColor: theme.colors.primaryLight,
    borderColor: theme.colors.primary,
  },
  chipDisabled: {
    opacity: 0.5,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
    color: theme.colors.textSecondary,
  },
  chipTextActive: {
    color: theme.colors.primary,
    fontWeight: '700',
  },
});
