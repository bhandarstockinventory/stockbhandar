import React, { useMemo } from 'react';
import { StyleSheet, View, Text, TextInput, Pressable, Animated } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';

/**
 * SearchBar — Product search input with hardware scanner toggle and close register button.
 * Extracted from BillingScreen renderSearchBar().
 */
export default function SearchBar({
  inputRef,
  barcodeInput,
  onChangeText,
  onSubmitEditing,
  useHardwareScanner,
  onToggleScanner,
  onCloseRegister,
  compact = false,
  headerFade,
  suspendedCount = 0,
  onHold,
  onOpenSuspended,
}) {

  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <Animated.View style={[styles.header, headerFade && { opacity: headerFade }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={styles.searchContainer}>
          <Feather name="search" size={18} color={theme.colors.textMuted} style={styles.searchIcon} />
          <TextInput
            ref={inputRef}
            style={styles.searchInput}
            placeholder={useHardwareScanner ? "Scanner Mode: Scan barcode..." : "Scan barcode or search..."}
            placeholderTextColor={theme.colors.textMuted}
            value={barcodeInput}
            onChangeText={onChangeText}
            onSubmitEditing={onSubmitEditing}
            returnKeyType="search"
            autoCapitalize="none"
            blurOnSubmit={false}
            showSoftInputOnFocus={!useHardwareScanner}
            accessibilityLabel="Search products by name or barcode"
          />
          <Pressable
            style={({ pressed }) => [
              styles.scannerToggleBtn,
              useHardwareScanner && styles.scannerToggleBtnActive,
              pressed && { opacity: 0.7 }
            ]}
            onPress={onToggleScanner}
            accessibilityLabel={useHardwareScanner ? "Disable hardware scanner mode" : "Enable hardware scanner mode"}
            accessibilityRole="switch"
            accessibilityState={{ checked: useHardwareScanner }}
          >
            <Feather
              name="maximize"
              size={16}
              color={useHardwareScanner ? '#fff' : theme.colors.textMuted}
            />
          </Pressable>
        </View>

        {!compact && (
          <View style={{ flexDirection: 'row', gap: 8, marginLeft: 12 }}>
            <Pressable
              style={styles.holdBtn}
              onPress={onHold}
              accessibilityLabel="Hold current bill"
              accessibilityRole="button"
            >
              <Feather name="pause" size={16} color={theme.colors.warning} />
              <Text style={styles.holdBtnText}>Hold</Text>
            </Pressable>

            <Pressable
              style={styles.suspendedBtn}
              onPress={onOpenSuspended}
              accessibilityLabel="View suspended bills"
              accessibilityRole="button"
            >
              <Feather name="folder" size={16} color={theme.colors.primary} />
              <Text style={styles.suspendedBtnText}>Suspended</Text>
              {suspendedCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{suspendedCount}</Text>
                </View>
              )}
            </Pressable>

            {onCloseRegister && (
              <Pressable
                style={styles.closeRegisterBtn}
                onPress={onCloseRegister}
                accessibilityLabel="Close cash register"
                accessibilityRole="button"
              >
                <Feather name="log-out" size={16} color={theme.colors.critical} />
                <Text style={styles.closeRegisterBtnText}>Close</Text>
              </Pressable>
            )}
          </View>
        )}
      </View>

    </Animated.View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  header: {
    padding: 12,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderColor: theme.colors.border,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: 12,
    height: 44,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  searchIcon: { marginRight: 8 },
  searchInput: {
    flex: 1,
    height: '100%',
    fontSize: 14,
    color: theme.colors.text,
  },
  closeRegisterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: theme.colors.criticalLight,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: '#FEB2B2',
  },
  closeRegisterBtnText: {
    color: theme.colors.critical,
    fontWeight: '600',
    fontSize: 13,
    marginLeft: 6,
  },
  holdBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: theme.colors.warningLight,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.warning + '40',
  },
  holdBtnText: {
    color: theme.colors.warning,
    fontWeight: '600',
    fontSize: 13,
    marginLeft: 6,
  },
  suspendedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: theme.colors.primaryLight,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.primary + '40',
    position: 'relative',
  },
  suspendedBtnText: {
    color: theme.colors.primary,
    fontWeight: '600',
    fontSize: 13,
    marginLeft: 6,
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: theme.colors.critical,
    borderRadius: 9,
    width: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },

  scannerToggleBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.surfaceSubdued,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginLeft: 8,
  },
  scannerToggleBtnActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
});
