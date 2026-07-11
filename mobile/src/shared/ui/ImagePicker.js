import React, { useMemo } from 'react';
import { StyleSheet, View, Text, Pressable, Image, Alert, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as ImagePickerLib from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../context/ThemeContext';

/**
 * ImagePicker — Camera/Gallery product image picker.
 *
 * Returns base64 string for offline storage (SQLite).
 * Shows preview with remove button.
 * Handles permissions gracefully with user-friendly alerts.
 *
 * @param {string} value - Base64 image string (data URI or plain base64)
 * @param {function} onChange - (base64String | null) => void
 * @param {string} label - Label text
 * @param {string} placeholder - Placeholder text when no image
 */
export default function ProductImagePicker({
  value,
  onChange,
  label = 'Product Image',
  placeholder = 'Add a product photo',
}) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const requestPermission = async (type) => {
    if (type === 'camera') {
      const { status } = await ImagePickerLib.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Camera access is needed to take product photos.');
        return false;
      }
    } else {
      const { status } = await ImagePickerLib.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Gallery access is needed to select product photos.');
        return false;
      }
    }
    return true;
  };

  const pickImage = async (source) => {
    const hasPermission = await requestPermission(source);
    if (!hasPermission) return;

    const options = {
      mediaTypes: ImagePickerLib.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
      base64: true,
    };

    let result;
    if (source === 'camera') {
      result = await ImagePickerLib.launchCameraAsync(options);
    } else {
      result = await ImagePickerLib.launchImageLibraryAsync(options);
    }

    if (!result.canceled && result.assets?.[0]) {
      const asset = result.assets[0];
      const base64 = `data:image/jpeg;base64,${asset.base64}`;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onChange(base64);
    }
  };

  const showOptions = () => {
    if (Platform.OS === 'web') {
      pickImage('gallery');
      return;
    }

    Alert.alert(
      'Product Photo',
      'Choose a source',
      [
        { text: 'Camera', onPress: () => pickImage('camera') },
        { text: 'Gallery', onPress: () => pickImage('gallery') },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const handleRemove = () => {
    Alert.alert(
      'Remove Photo',
      'Are you sure you want to remove this photo?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            onChange(null);
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}

      {value ? (
        <View style={styles.previewContainer}>
          <Image source={{ uri: value }} style={styles.preview} />
          <View style={styles.previewActions}>
            <Pressable
              style={styles.changeBtn}
              onPress={showOptions}
              accessibilityLabel="Change product photo"
              accessibilityRole="button"
            >
              <Feather name="edit-2" size={14} color={theme.colors.primary} />
              <Text style={styles.changeBtnText}>Change</Text>
            </Pressable>
            <Pressable
              style={styles.removeBtn}
              onPress={handleRemove}
              accessibilityLabel="Remove product photo"
              accessibilityRole="button"
            >
              <Feather name="trash-2" size={14} color={theme.colors.critical} />
              <Text style={styles.removeBtnText}>Remove</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable
          style={styles.emptyContainer}
          onPress={showOptions}
          accessibilityLabel="Add product photo"
          accessibilityRole="button"
          accessibilityHint="Opens camera or gallery to select a product photo"
        >
          <View style={styles.iconCircle}>
            <Feather name="camera" size={24} color={theme.colors.textMuted} />
          </View>
          <Text style={styles.placeholderText}>{placeholder}</Text>
          <Text style={styles.placeholderHint}>Tap to add from camera or gallery</Text>
        </Pressable>
      )}
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 8,
  },
  emptyContainer: {
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderStyle: 'dashed',
    borderRadius: theme.borderRadius.lg,
    paddingVertical: 28,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surfaceSubdued,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  placeholderText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  placeholderHint: {
    fontSize: 12,
    color: theme.colors.textMuted,
  },
  previewContainer: {
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surfaceSubdued,
  },
  preview: {
    width: '100%',
    aspectRatio: 1,
    resizeMode: 'cover',
  },
  previewActions: {
    flexDirection: 'row',
    padding: 10,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  changeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.primaryLight,
  },
  changeBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  removeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.criticalLight,
  },
  removeBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.critical,
  },
});
