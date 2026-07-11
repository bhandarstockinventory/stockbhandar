import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Modal, Pressable, TextInput, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';

export default function OrderNoteModal({ visible, onClose, orderNote, setOrderNote }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView 
        style={styles.overlay} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Feather name="edit-3" size={20} color={theme.colors.text} />
              <Text style={styles.title}>Order Note</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={12}>
              <Feather name="x" size={24} color={theme.colors.textMuted} />
            </Pressable>
          </View>

          <View style={styles.body}>
            <TextInput
              style={styles.input}
              placeholder="e.g. Table 4, To-go, Extra spicy..."
              placeholderTextColor={theme.colors.textMuted}
              value={orderNote}
              onChangeText={setOrderNote}
              multiline
              autoFocus
              textAlignVertical="top"
            />
          </View>

          <View style={styles.footer}>
            <Pressable style={styles.clearBtn} onPress={() => setOrderNote('')}>
              <Text style={styles.clearBtnText}>Clear</Text>
            </Pressable>
            <Pressable style={styles.saveBtn} onPress={onClose}>
              <Text style={styles.saveBtnText}>Done</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const createStyles = (theme) => StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    ...theme.shadows.card,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text,
  },
  body: {
    padding: 20,
  },
  input: {
    height: 120,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: 16,
    fontSize: 16,
    color: theme.colors.text,
    backgroundColor: theme.colors.background,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.surfaceHovered,
  },
  clearBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  clearBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.danger,
  },
  saveBtn: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: theme.borderRadius.md,
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: 'white',
  },
});
