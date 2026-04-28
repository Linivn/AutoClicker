import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTask } from '../hooks';
import { useCategoryStore } from '../store';
import type { NavigationParamList, Task } from '../types';
import {
  Colors,
  Spacing,
  FontSize,
  BorderRadius,
  Shadow,
  FontWeight,
} from '../constants';
import { showToast } from '../utils';

type NavigationProp = NativeStackNavigationProp<NavigationParamList>;

export default function NewTaskScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { saveTask } = useTask();
  const { categories } = useCategoryStore();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);

  const handleCreateTask = async () => {
    if (!name.trim()) {
      showToast('请输入任务名称');
      return;
    }

    try {
      const { width, height } = Dimensions.get('window');
      const newTask: Task = {
        taskId: `task_${Date.now()}`,
        name: name.trim().substring(0, 150),
        description: description.trim().substring(0, 350),
        category: category || undefined,
        createdAt: Date.now().toString(),
        updatedAt: Date.now().toString(),
        screenWidth: width,
        screenHeight: height,
        steps: [],
        repeat: 1,
      };

      await saveTask(newTask);
      showToast('任务创建成功');
      // 使用replace方法，确保返回时回到首页
      navigation.replace('TaskDetail', { taskId: newTask.taskId });
    } catch (error) {
      console.error('Failed to create task:', error);
      showToast('任务创建失败，请重试');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.form}>
            <View style={styles.field}>
              <Text style={styles.label}>任务名称</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="请输入任务名称"
                placeholderTextColor={Colors.textTertiary}
                maxLength={150}
              />
              <Text style={styles.charCount}>{name.length}/150</Text>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>任务描述（可选）</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                placeholder="请输入任务描述"
                placeholderTextColor={Colors.textTertiary}
                multiline
                maxLength={350}
              />
              <Text style={styles.charCount}>{description.length}/350</Text>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>分类（可选）</Text>
              <TouchableOpacity
                style={styles.categoryDropdown}
                onPress={() => setShowCategoryPicker(true)}
                activeOpacity={0.7}
              >
                <Text style={styles.categoryDropdownText}>
                  {category || '选择分类'}
                </Text>
                <Text style={styles.categoryDropdownArrow}>▼</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.createButton}
              onPress={handleCreateTask}
              activeOpacity={0.8}
            >
              <Text style={styles.createButtonText}>创建任务</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        {showCategoryPicker && (
          <View style={styles.modalOverlay}>
            <TouchableOpacity
              style={styles.modalBackdrop}
              activeOpacity={1}
              onPress={() => setShowCategoryPicker(false)}
            />
            <View style={styles.categoryPicker}>
              <View style={styles.categoryPickerHeader}>
                <Text style={styles.categoryPickerTitle}>选择分类</Text>
                <TouchableOpacity
                  onPress={() => setShowCategoryPicker(false)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.categoryPickerClose}>✕</Text>
                </TouchableOpacity>
              </View>
              <ScrollView showsVerticalScrollIndicator={false}>
                {categories.map(cat => (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.categoryPickerItem,
                      category === cat && styles.categoryPickerItemActive,
                    ]}
                    onPress={() => {
                      setCategory(cat);
                      setShowCategoryPicker(false);
                    }}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.categoryPickerItemText,
                        category === cat && styles.categoryPickerItemTextActive,
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.base,
    backgroundColor: Colors.cardBackground,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.gray100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: FontSize.xl,
    color: Colors.textPrimary,
  },
  title: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
  },
  placeholder: {
    width: 36,
  },
  form: {
    padding: Spacing.base,
  },
  field: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  input: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    textAlign: 'right',
    marginTop: 4,
  },
  categoryDropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  categoryDropdownText: {
    fontSize: FontSize.base,
    color: Colors.textPrimary,
  },
  categoryDropdownArrow: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  createButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.lg,
    ...Shadow.base,
  },
  createButtonText: {
    color: Colors.textInverse,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  categoryPicker: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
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
