import React, { useMemo, useState } from 'react';
import { StyleSheet, View, Text, Pressable, ScrollView, TextInput, Modal } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../context/ThemeContext';
import { getAllUnitGroups, unitSupportsFractions } from '../../utils/unitConversions';

/**
 * UnitSelector — Grouped chip-based unit selector.
 *
 * Shows built-in + custom units organized by group (Weight, Volume, Length, Count).
 * When a unit from weight/volume/length is selected, shows a hint about fractions.
 * Includes a "+" button to add custom units.
 *
 * @param {string} value - Currently selected unit key
 * @param {function} onChange - (unitKey) => void
 * @param {Array} customUnits - Custom unit definitions from business
 * @param {function} onAddCustomUnit - Optional callback to add a new custom unit
 * @param {boolean} showFractionHint - Show hint about fractional billing
 */
export default function UnitSelector({
  value = 'pcs',
  onChange,
  customUnits = [],
  onAddCustomUnit,
  showFractionHint = true,
}) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUnit, setNewUnit] = useState({ label: '', key: '', groupName: 'count', factor: '' });
  const [selectedGroupKey, setSelectedGroupKey] = useState(null);

  const unitGroups = useMemo(() => getAllUnitGroups(customUnits), [customUnits]);

  const currentGroupKey = useMemo(() => {
    if (selectedGroupKey) return selectedGroupKey;
    const found = unitGroups.find(g => g.units.some(u => u.key === value));
    return found ? found.groupKey : 'count';
  }, [value, unitGroups, selectedGroupKey]);

  const activeGroup = useMemo(() => {
    return unitGroups.find(g => g.groupKey === currentGroupKey);
  }, [unitGroups, currentGroupKey]);

  const supportsFractions = useMemo(() => unitSupportsFractions(value, customUnits), [value, customUnits]);

  const handleAdd = () => {
    if (!newUnit.label || !newUnit.key || !newUnit.factor) return;
    if (onAddCustomUnit) {
      onAddCustomUnit({
        groupName: newUnit.groupName,
        key: newUnit.key.toLowerCase().replace(/\s+/g, '_'),
        label: newUnit.label,
        factor: parseFloat(newUnit.factor),
      });
    }
    setNewUnit({ label: '', key: '', groupName: 'count', factor: '' });
    setShowAddModal(false);
  };

  return (
    <View style={styles.container}>
      {/* Group Tabs (Weight, Volume, Length, Count) */}
      <View style={styles.groupTabs}>
        {unitGroups.map(group => {
          const isActiveGroup = currentGroupKey === group.groupKey;
          return (
            <Pressable
              key={group.groupKey}
              style={[styles.groupTab, isActiveGroup && styles.groupTabActive]}
              onPress={() => setSelectedGroupKey(group.groupKey)}
            >
              <Text style={[styles.groupTabText, isActiveGroup && styles.groupTabTextActive]}>
                {group.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Active Group Unit Chips Row */}
      {activeGroup && (
        <View style={styles.groupContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            {activeGroup.units.map(unit => {
              const isActive = value === unit.key;
              return (
                <Pressable
                  key={unit.key}
                  style={[
                    styles.chip,
                    isActive && styles.chipActive,
                    unit.isCustom && styles.chipCustom,
                  ]}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    onChange(unit.key);
                  }}
                  accessibilityLabel={`${unit.label}${isActive ? ', selected' : ''}${unit.isCustom ? ', custom unit' : ''}`}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isActive }}
                >
                  <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
                    {unit.short}
                  </Text>
                  {unit.isCustom && (
                    <View style={styles.customBadge}>
                      <Text style={styles.customBadgeText}>Custom</Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* Add custom unit button */}
      {onAddCustomUnit && (
        <Pressable
          style={styles.addBtn}
          onPress={() => setShowAddModal(true)}
          accessibilityLabel="Add custom unit"
          accessibilityRole="button"
        >
          <Feather name="plus-circle" size={14} color={theme.colors.primary} />
          <Text style={styles.addBtnText}>Add Custom Unit</Text>
        </Pressable>
      )}

      {/* Fraction hint */}
      {showFractionHint && supportsFractions && (
        <View style={styles.fractionHint}>
          <Feather name="info" size={12} color={theme.colors.interactive} />
          <Text style={styles.fractionHintText}>
            This unit supports fractional billing. Customers can buy 250g of a 1kg product.
          </Text>
        </View>
      )}

      {/* Add Custom Unit Modal */}
      <Modal visible={showAddModal} transparent animationType="fade">
        <Pressable style={styles.modalOverlay} onPress={() => setShowAddModal(false)}>
          <Pressable style={styles.modalContent} onPress={e => e.stopPropagation()}>
            <Text style={styles.modalTitle}>Add Custom Unit</Text>

            <Text style={styles.modalLabel}>Name</Text>
            <TextInput
              style={styles.modalInput}
              value={newUnit.label}
              onChangeText={t => setNewUnit(prev => ({ ...prev, label: t }))}
              placeholder="e.g. Theli, Crate, Packet"
              placeholderTextColor={theme.colors.textMuted}
            />

            <Text style={styles.modalLabel}>Abbreviation</Text>
            <TextInput
              style={styles.modalInput}
              value={newUnit.key}
              onChangeText={t => setNewUnit(prev => ({ ...prev, key: t }))}
              placeholder="e.g. theli, crate"
              placeholderTextColor={theme.colors.textMuted}
              autoCapitalize="none"
            />

            <Text style={styles.modalLabel}>Group</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, marginBottom: 12 }}>
              {['weight', 'volume', 'length', 'count'].map(g => (
                <Pressable
                  key={g}
                  style={[styles.chip, newUnit.groupName === g && styles.chipActive]}
                  onPress={() => setNewUnit(prev => ({ ...prev, groupName: g }))}
                >
                  <Text style={[styles.chipText, newUnit.groupName === g && styles.chipTextActive]}>
                    {g.charAt(0).toUpperCase() + g.slice(1)}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <Text style={styles.modalLabel}>
              Equals how many {newUnit.groupName === 'weight' ? 'kg' : newUnit.groupName === 'volume' ? 'L' : newUnit.groupName === 'length' ? 'm' : 'pcs'}?
            </Text>
            <TextInput
              style={styles.modalInput}
              value={newUnit.factor}
              onChangeText={t => setNewUnit(prev => ({ ...prev, factor: t.replace(/[^0-9.]/g, '') }))}
              placeholder="e.g. 0.25 (for 250g)"
              placeholderTextColor={theme.colors.textMuted}
              keyboardType="numeric"
            />

            {newUnit.label && newUnit.factor && (
              <View style={styles.previewRow}>
                <Text style={styles.previewText}>
                  1 {newUnit.label} = {newUnit.factor} {newUnit.groupName === 'weight' ? 'kg' : newUnit.groupName === 'volume' ? 'L' : newUnit.groupName === 'length' ? 'm' : 'pcs'}
                </Text>
              </View>
            )}

            <View style={styles.modalActions}>
              <Pressable style={styles.modalCancelBtn} onPress={() => setShowAddModal(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.modalSaveBtn, (!newUnit.label || !newUnit.key || !newUnit.factor) && { opacity: 0.5 }]}
                onPress={handleAdd}
                disabled={!newUnit.label || !newUnit.key || !newUnit.factor}
              >
                <Text style={styles.modalSaveText}>Add Unit</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: {
    gap: 6,
  },
  groupTabs: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    padding: 3,
    gap: 2,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  groupTab: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: theme.borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupTabActive: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  groupTabText: {
    fontSize: 11,
    fontWeight: '600',
    color: theme.colors.textMuted,
  },
  groupTabTextActive: {
    color: theme.colors.primary,
  },
  groupContainer: {
    marginBottom: 2,
  },
  chipsRow: {
    gap: 6,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: theme.borderRadius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  chipActive: {
    backgroundColor: theme.colors.primaryLight,
    borderColor: theme.colors.primary,
  },
  chipCustom: {
    borderStyle: 'dashed',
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
  customBadge: {
    backgroundColor: theme.colors.decorativePurple + '20',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
  },
  customBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: theme.colors.decorativePurple,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
  },
  addBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  fractionHint: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    padding: 10,
    backgroundColor: theme.colors.interactiveLight,
    borderRadius: theme.borderRadius.sm,
    borderWidth: 1,
    borderColor: theme.colors.interactive + '30',
  },
  fractionHintText: {
    flex: 1,
    fontSize: 12,
    color: theme.colors.interactive,
    lineHeight: 16,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: 20,
    width: '100%',
    maxWidth: 400,
    ...theme.shadows.overlay,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 16,
  },
  modalLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 6,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: theme.colors.text,
    backgroundColor: theme.colors.background,
    marginBottom: 12,
  },
  previewRow: {
    padding: 10,
    backgroundColor: theme.colors.successLight,
    borderRadius: theme.borderRadius.sm,
    marginBottom: 16,
  },
  previewText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.success,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'flex-end',
  },
  modalCancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  modalCancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  modalSaveBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.primary,
  },
  modalSaveText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
});
