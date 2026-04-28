import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Modal,
  StyleSheet,
} from 'react-native';
import { Colors, Spacing, FontSize, BorderRadius, FontWeight } from '../constants';

interface CategoryPickerProps {
  visible: boolean;
  categories: string[];
  selectedCategory?: string;
  onSelect: (category: string) => void;
  onClose: () => void;
}

export function CategoryPicker({
  visible,
  categories,
  selectedCategory,
  onSelect,
  onClose,
}: CategoryPickerProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={styles.categoryPickerModal}>
          <View style={styles.categoryPickerHeader}>
            <Text style={styles.categoryPickerTitle}>选择分类</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.categoryPickerClose}>✕</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={[...categories]}
            keyExtractor={item => item}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.categoryPickerItem,
                  selectedCategory === item && styles.categoryPickerItemActive,
                ]}
                onPress={() => {
                  onSelect(item);
                  onClose();
                }}
              >
                <Text
                  style={[
                    styles.categoryPickerItemText,
                    selectedCategory === item && styles.categoryPickerItemTextActive,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  categoryPickerModal: {
    backgroundColor: Colors.cardBackground,
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
    maxHeight: '50%',
  },
  categoryPickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  categoryPickerTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
  },
  categoryPickerClose: {
    fontSize: FontSize.lg,
    color: Colors.textSecondary,
  },
  categoryPickerItem: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  categoryPickerItemActive: {
    backgroundColor: Colors.primaryAlpha,
  },
  categoryPickerItemText: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
  },
  categoryPickerItemTextActive: {
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
  },
});
