import React, { useState, useRef, useEffect, useMemo } from 'react';
import { StyleSheet, View, Text, TextInput, Pressable, FlatList, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';

/**
 * AutocompleteInput — Smart typeahead with inline "+ Create" option
 *
 * Props:
 *   value          — current text value
 *   onChangeText   — callback(text)
 *   onSelect       — callback(selectedValue) — called when user picks from dropdown
 *   suggestions    — string[] of all possible suggestions
 *   placeholder    — input placeholder
 *   label          — optional label text
 *   required       — show * next to label
 */
export default function AutocompleteInput({ value, onChangeText, onSelect, suggestions = [], placeholder, label, required, style }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [focused, setFocused] = useState(false);
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const inputRef = useRef(null);

  const query = (value || '').toLowerCase().trim();
  const filtered = query
    ? suggestions.filter(s => s.toLowerCase().includes(query))
    : suggestions;
  const exactMatch = suggestions.some(s => s.toLowerCase() === query);
  const showCreate = query.length > 0 && !exactMatch;

  useEffect(() => {
    if (focused && (filtered.length > 0 || showCreate)) {
      setDropdownVisible(true);
    } else if (!focused) {
      // Small delay so tap on dropdown registers
      const t = setTimeout(() => setDropdownVisible(false), 200);
      return () => clearTimeout(t);
    }
  }, [focused, query]);

  const handleSelect = (val) => {
    onChangeText(val);
    onSelect?.(val);
    setDropdownVisible(false);
    inputRef.current?.blur();
  };

  return (
    <View style={[styles.wrapper, style]}>
      {label && (
        <Text style={styles.label}>
          {label} {required && <Text style={styles.required}>*</Text>}
        </Text>
      )}
      <View style={styles.inputRow}>
        <TextInput
          ref={inputRef}
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.textMuted}
          value={value}
          onChangeText={(text) => {
            onChangeText(text);
            if (!dropdownVisible) setDropdownVisible(true);
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        <Pressable style={styles.chevron} onPress={() => { setDropdownVisible(!dropdownVisible); inputRef.current?.focus(); }}>
          <Feather name={dropdownVisible ? 'chevron-up' : 'chevron-down'} size={16} color={theme.colors.textMuted} />
        </Pressable>
      </View>

      {dropdownVisible && (filtered.length > 0 || showCreate) && (
        <View style={styles.dropdown}>
          <FlatList
            data={filtered.slice(0, 6)}
            keyExtractor={(item, i) => `${item}-${i}`}
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled
            style={{ maxHeight: 200 }}
            renderItem={({ item }) => (
              <Pressable style={styles.dropdownItem} onPress={() => handleSelect(item)}>
                <Text style={styles.dropdownItemText}>{item}</Text>
              </Pressable>
            )}
            ListFooterComponent={
              showCreate ? (
                <Pressable style={styles.createItem} onPress={() => handleSelect(value.trim())}>
                  <Feather name="plus" size={14} color={theme.colors.primary} style={{ marginRight: 6 }} />
                  <Text style={styles.createItemText}>Create "{value.trim()}"</Text>
                </Pressable>
              ) : null
            }
          />
        </View>
      )}
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  wrapper: { position: 'relative', zIndex: 10 },
  label: { ...theme.typography.label, marginBottom: 8 },
  required: { color: theme.colors.danger },
  inputRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.borderRadius.md, backgroundColor: theme.colors.background, overflow: 'hidden' },
  input: { flex: 1, height: 52, paddingHorizontal: 16, ...theme.typography.body, color: theme.colors.text },
  chevron: { paddingHorizontal: 14, height: 52, justifyContent: 'center' },
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    marginTop: 4,
    ...theme.shadows.medium,
    ...Platform.select({ web: { boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }, default: {} }),
    zIndex: 999,
  },
  dropdownItem: { paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderColor: theme.colors.border },
  dropdownItemText: { ...theme.typography.body, fontWeight: '500', color: theme.colors.text },
  createItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14 },
  createItemText: { ...theme.typography.body, fontWeight: '600', color: theme.colors.primary },
});

