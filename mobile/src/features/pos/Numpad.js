import React, { useMemo } from 'react';
import { StyleSheet, View, Text, Pressable, ScrollView } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import NumpadKey from './components/NumpadKey';
import { getQuickSelectOptions, getUnitShortLabel } from '../../utils/unitConversions';

/**
 * A highly responsive, visual Numpad for the POS system.
 *
 * v2: Added loose item quick-select row that appears above the numpad
 * when the selected cart item supports fractional quantities.
 *
 * Props:
 *  - mode: 'register' | 'payment'
 *  - activeMode: 'qty' | 'disc' | 'price'
 *  - onKeyPress: (value) => void
 *  - selectedItem: current cart item (for unit awareness)
 *  - onQuickAmount: (productId, qty, unit) => void
 *  - customUnits: custom unit definitions
 */
export default function Numpad({
  mode = 'register',
  activeMode = 'qty',
  onKeyPress,
  selectedItem = null,
  onQuickAmount = null,
  customUnits = [],
}) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  // Determine if we should show the quick-select row
  const isLooseItem = selectedItem?.allowFractions &&
    (selectedItem?.priceUnit || selectedItem?.unit) !== 'pcs';
  const priceUnit = selectedItem?.priceUnit || selectedItem?.unit || 'pcs';
  const quickOptions = useMemo(
    () => isLooseItem ? getQuickSelectOptions(priceUnit, customUnits) : [],
    [isLooseItem, priceUnit, customUnits]
  );

  const getLayout = () => {
    if (mode === 'payment') {
      return [
        [
          { label: '1', value: '1' }, { label: '2', value: '2' }, { label: '3', value: '3' },
          { label: '+10', value: '+10', style: { backgroundColor: theme.colors.successLight }, textStyle: { color: theme.colors.success } }
        ],
        [
          { label: '4', value: '4' }, { label: '5', value: '5' }, { label: '6', value: '6' },
          { label: '+20', value: '+20', style: { backgroundColor: theme.colors.successLight }, textStyle: { color: theme.colors.success } }
        ],
        [
          { label: '7', value: '7' }, { label: '8', value: '8' }, { label: '9', value: '9' },
          { label: '+50', value: '+50', style: { backgroundColor: theme.colors.successLight }, textStyle: { color: theme.colors.success } }
        ],
        [
          { label: '+/-', value: '+/-', style: { backgroundColor: theme.colors.warningLight }, textStyle: { color: theme.colors.warning } },
          { label: '0', value: '0' },
          { label: '.', value: '.' },
          { label: 'DEL', value: 'DEL', icon: 'delete', style: { backgroundColor: theme.colors.criticalLight }, textStyle: { color: theme.colors.critical } }
        ]
      ];
    }

    // mode === 'register'
    const qtyColors = activeMode === 'qty'
      ? { backgroundColor: theme.colors.interactive, color: theme.colors.textInverse }
      : { backgroundColor: theme.colors.interactiveLight, color: theme.colors.interactive };

    const discColors = activeMode === 'disc'
      ? { backgroundColor: theme.colors.success, color: theme.colors.textInverse }
      : { backgroundColor: theme.colors.successLight, color: theme.colors.success };

    const priceColors = activeMode === 'price'
      ? { backgroundColor: theme.colors.decorativePurple, color: theme.colors.textInverse }
      : { backgroundColor: theme.colors.highlightLight, color: theme.colors.decorativePurple };

    return [
      [
        { label: '1', value: '1' }, { label: '2', value: '2' }, { label: '3', value: '3' },
        { label: 'Qty', value: 'qty', style: { backgroundColor: qtyColors.backgroundColor }, textStyle: { color: qtyColors.color } }
      ],
      [
        { label: '4', value: '4' }, { label: '5', value: '5' }, { label: '6', value: '6' },
        { label: 'Disc', value: 'disc', style: { backgroundColor: discColors.backgroundColor }, textStyle: { color: discColors.color } }
      ],
      [
        { label: '7', value: '7' }, { label: '8', value: '8' }, { label: '9', value: '9' },
        { label: 'Price', value: 'price', style: { backgroundColor: priceColors.backgroundColor }, textStyle: { color: priceColors.color } }
      ],
      [
        { label: '+/-', value: '+/-', style: { backgroundColor: theme.colors.warningLight }, textStyle: { color: theme.colors.warning } },
        { label: '0', value: '0' },
        { label: '.', value: '.' },
        { label: '⌫', value: 'DEL', icon: 'delete', style: { backgroundColor: theme.colors.criticalLight }, textStyle: { color: theme.colors.critical } }
      ]
    ];
  };

  return (
    <View style={styles.wrapper}>
      {/* Quick-select row for loose items */}
      {isLooseItem && activeMode === 'qty' && quickOptions.length > 0 && (
        <View style={styles.quickSelectRow}>
          <Text style={styles.quickSelectLabel}>Quick:</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickSelectScroll}
          >
            {quickOptions.map((opt, idx) => (
              <Pressable
                key={idx}
                style={styles.quickSelectChip}
                onPress={() => {
                  if (onQuickAmount && selectedItem) {
                    onQuickAmount(selectedItem.id, opt.qty, opt.unit);
                  }
                }}
              >
                <Text style={styles.quickSelectChipText}>{opt.label}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}

      <View style={styles.container}>
        {getLayout().map((row, i) => (
          <View key={i} style={styles.row}>
            {row.map(btn => (
              <NumpadKey
                key={btn.value}
                label={btn.label}
                value={btn.value}
                keyStyle={btn.style}
                textStyle={btn.textStyle}
                icon={btn.icon}
                onPress={onKeyPress}
              />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  container: {
    width: '100%',
    padding: 1,
    backgroundColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
  },

  // Quick-select for loose items
  quickSelectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
    paddingVertical: 6,
    marginBottom: 4,
    gap: 6,
  },
  quickSelectLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: theme.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  quickSelectScroll: {
    gap: 6,
  },
  quickSelectChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: theme.borderRadius.pill,
    backgroundColor: theme.colors.primaryLight,
    borderWidth: 1,
    borderColor: theme.colors.primary + '40',
  },
  quickSelectChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.primary,
  },
});
