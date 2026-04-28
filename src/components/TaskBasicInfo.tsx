import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { StepperInput } from './StepperInput';
import { CategoryPicker } from './CategoryPicker';
import type { Task } from '../types';
import {
  Colors,
  Spacing,
  FontSize,
  BorderRadius,
  FontWeight,
} from '../constants';

interface TaskBasicInfoProps {
  task: Task;
  editMode: boolean;
  categories: string[];
  onTaskChange: (task: Task) => void;
  onEditModeToggle: () => void;
  onSave: () => void;
  onCancel: () => void;
}

export function TaskBasicInfo({
  task,
  editMode,
  categories,
  onTaskChange,
  onEditModeToggle,
  onSave,
  onCancel,
}: TaskBasicInfoProps) {
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);

  const handleNameChange = (name: string) => {
    onTaskChange({ ...task, name: name.substring(0, 150) });
  };

  const handleDescriptionChange = (description: string) => {
    onTaskChange({ ...task, description: description.substring(0, 350) });
  };

  const handleCategorySelect = (category: string) => {
    onTaskChange({ ...task, category });
  };

  const handleRepeatChange = (repeat: number) => {
    onTaskChange({ ...task, repeat });
  };

  return (
    <View style={styles.header}>
      <View style={styles.taskHeader}>
        <View style={styles.taskNameContainer}>
          <TextInput
            style={styles.taskNameInput}
            value={task.name}
            onChangeText={handleNameChange}
            placeholder="任务名称"
            editable={editMode}
            maxLength={150}
            numberOfLines={1}
            placeholderTextColor={Colors.textTertiary}
          />
          {editMode && (
            <Text style={styles.charCount}>{task.name.length}/150</Text>
          )}
        </View>
        <View style={styles.headerButtons}>
          {editMode ? (
            <>
              <TouchableOpacity
                style={styles.headerButton}
                onPress={onCancel}
              >
                <Text style={styles.headerButtonText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.headerButton, styles.saveButton]}
                onPress={onSave}
              >
                <Text style={styles.saveButtonText}>保存</Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              style={styles.headerButton}
              onPress={onEditModeToggle}
            >
              <Text style={styles.headerButtonText}>编辑</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
      <TextInput
        style={styles.taskDescInput}
        value={task.description}
        onChangeText={handleDescriptionChange}
        placeholder="任务描述（可选）"
        placeholderTextColor={Colors.textTertiary}
        multiline
        editable={editMode}
        maxLength={350}
      />
      {editMode && (
        <Text style={styles.charCount}>{task.description.length}/350</Text>
      )}
      <View style={styles.categorySelector}>
        <Text style={styles.categoryLabel}>分类</Text>
        {editMode ? (
          <TouchableOpacity
            style={styles.categoryDropdown}
            onPress={() => setShowCategoryPicker(true)}
          >
            <Text style={styles.categoryDropdownText}>
              {task.category || '-'}
            </Text>
            <Text style={styles.categoryDropdownArrow}>▼</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryValue}>{task.category || '-'}</Text>
          </View>
        )}
      </View>

      <StepperInput
        label="任务重复次数"
        value={task.repeat || 1}
        step={1}
        min={1}
        onChange={handleRepeatChange}
        editable={editMode}
      />

      <CategoryPicker
        visible={showCategoryPicker}
        categories={categories}
        selectedCategory={task.category}
        onSelect={handleCategorySelect}
        onClose={() => setShowCategoryPicker(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: Colors.cardBackground,
    padding: Spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  headerButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  headerButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.gray100,
  },
  saveButton: {
    backgroundColor: Colors.primary,
  },
  headerButtonText: {
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    fontWeight: FontWeight.medium,
  },
  saveButtonText: {
    color: Colors.textInverse,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  taskNameContainer: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  taskNameInput: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
    padding: 0,
  },
  taskDescInput: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    minHeight: 40,
    padding: 0,
  },
  charCount: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    textAlign: 'right',
    marginTop: 2,
  },
  categorySelector: {
    marginTop: Spacing.sm,
  },
  categoryLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  categoryBadge: {
    backgroundColor: Colors.gray100,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
    alignSelf: 'flex-start',
  },
  categoryValue: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  categoryDropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.gray100,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  categoryDropdownText: {
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
  },
  categoryDropdownArrow: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
});
