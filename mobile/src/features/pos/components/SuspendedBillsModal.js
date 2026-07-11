import React, { useMemo } from 'react';
import { StyleSheet, View, Text, Pressable, Modal, FlatList } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';
import { formatCurrency } from '../utils/cartHelpers';

export default function SuspendedBillsModal({ visible, onClose, suspendedCarts, onRetrieve, onDelete }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const renderItem = ({ item }) => {
    const itemsCount = item.cart.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = item.cart.reduce((sum, i) => sum + (i._localTotal || 0), 0);
    
    // Apply discount to get the grand total of the suspended cart
    let total = subtotal;
    if (item.cartDiscount?.value > 0) {
      if (item.cartDiscount.type === 'percentage') {
        total = subtotal * (1 - item.cartDiscount.value / 100);
      } else {
        total = Math.max(0, subtotal - item.cartDiscount.value);
      }
    }

    const timeStr = new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.timeContainer}>
            <Feather name="clock" size={12} color={theme.colors.textMuted} style={{ marginRight: 4 }} />
            <Text style={styles.cardTime}>{timeStr}</Text>
          </View>
          <Text style={styles.cardTotal}>{formatCurrency(total)}</Text>
        </View>

        <View style={styles.cardBody}>
          <Text style={styles.cardDetailText}>
            Items: <Text style={styles.cardValue}>{itemsCount} pcs</Text>
          </Text>
          <Text style={styles.cardDetailText}>
            Customer: <Text style={[styles.cardValue, item.customer && styles.customerText]}>
              {item.customer ? item.customer.name : 'Walk-in Customer'}
            </Text>
          </Text>
          {item.notes ? (
            <Text style={styles.cardNotes} numberOfLines={1}>
              Note: {item.notes}
            </Text>
          ) : null}
        </View>

        <View style={styles.cardActions}>
          <Pressable
            style={styles.deleteBtn}
            onPress={() => onDelete(item.id)}
            hitSlop={6}
          >
            <Feather name="trash-2" size={14} color={theme.colors.critical} />
            <Text style={styles.deleteBtnText}>Delete</Text>
          </Pressable>

          <Pressable
            style={styles.retrieveBtn}
            onPress={() => onRetrieve(item.id)}
          >
            <Feather name="folder-open" size={14} color="white" style={{ marginRight: 6 }} />
            <Text style={styles.retrieveBtnText}>Retrieve</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Feather name="folder" size={20} color={theme.colors.primary} style={{ marginRight: 8 }} />
              <Text style={styles.title}>Suspended Bills ({suspendedCarts.length})</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={8}>
              <Feather name="x" size={20} color={theme.colors.textMuted} />
            </Pressable>
          </View>

          {suspendedCarts.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Feather name="folder" size={48} color={theme.colors.textMuted} style={{ marginBottom: 12 }} />
              <Text style={styles.emptyText}>No suspended bills</Text>
              <Text style={styles.emptySubtext}>Put active carts on hold to process them later.</Text>
            </View>
          ) : (
            <FlatList
              data={suspendedCarts}
              keyExtractor={item => item.id}
              renderItem={renderItem}
              contentContainerStyle={styles.list}
              showsVerticalScrollIndicator={false}
            />
          )}

          <Pressable style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeBtnText}>Close</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (theme) => StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '90%',
    maxWidth: 500,
    maxHeight: '80%',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: 20,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.medium,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  title: {
    ...theme.typography.headingMd,
    color: theme.colors.text,
    fontWeight: '700',
  },
  list: {
    paddingBottom: 12,
  },
  card: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardTime: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  cardTotal: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
  },
  cardBody: {
    marginBottom: 12,
    gap: 4,
  },
  cardDetailText: {
    fontSize: 13,
    color: theme.colors.textSecondary,
  },
  cardValue: {
    color: theme.colors.text,
    fontWeight: '600',
  },
  customerText: {
    color: theme.colors.primary,
  },
  cardNotes: {
    fontSize: 12,
    color: theme.colors.textMuted,
    fontStyle: 'italic',
    marginTop: 2,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border + '50',
    paddingTop: 10,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: theme.borderRadius.sm,
    borderWidth: 1,
    borderColor: theme.colors.critical + '30',
    backgroundColor: theme.colors.criticalLight,
  },
  deleteBtnText: {
    color: theme.colors.critical,
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  retrieveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: theme.borderRadius.sm,
    ...theme.shadows.card,
  },
  retrieveBtnText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    ...theme.typography.headingSm,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 12,
    color: theme.colors.textMuted,
    textAlign: 'center',
  },
  closeBtn: {
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: 12,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    marginTop: 10,
  },
  closeBtnText: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
});
