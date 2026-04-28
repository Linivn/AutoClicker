import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Colors,
  Spacing,
  FontSize,
  BorderRadius,
  Shadow,
  FontWeight,
} from '../constants';
import { useTask } from '../hooks/useTask';
import { useCategoryStore } from '../store';
import { showToast } from '../utils/toast';

export default function CategoryManagerScreen() {
  const { tasks, saveTask, loadTasks } = useTask();
  const {
    categories,
    setCategories,
    addCategory,
    removeCategory,
    updateCategory,
  } = useCategoryStore();
  const [newCategory, setNewCategory] = useState('');
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editCategoryName, setEditCategoryName] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    const categorySet = new Set<string>();
    tasks.forEach(task => {
      if (task.category) {
        categorySet.add(task.category);
      }
    });
    const combinedCategories = [
      ...new Set([...categories, ...Array.from(categorySet)]),
    ];
    if (JSON.stringify(combinedCategories) !== JSON.stringify(categories)) {
      setCategories(combinedCategories);
    }
  }, [tasks, categories, setCategories]);

  const filteredCategories = categories.filter(category =>
    category.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleAddCategory = () => {
    const _newCategory = newCategory.trim();
    if (_newCategory) {
      if (categories.includes(_newCategory) || _newCategory === '-') {
        showToast('分类已存在');
        return;
      }
      try {
        addCategory(newCategory.trim());
        setNewCategory('');
        showToast('分类添加成功');
      } catch {
        showToast('添加分类失败');
      }
    }
  };

  const handleDeleteCategory = (category: string) => {
    const tasksUsingCategory = tasks.filter(task => task.category === category);
    if (tasksUsingCategory.length > 0) {
      Alert.alert(
        '删除分类',
        `该分类下有 ${tasksUsingCategory.length} 个任务，删除后这些任务的分类将被重置为空，确定要删除吗？`,
        [
          { text: '取消', style: 'cancel' },
          {
            text: '删除',
            style: 'destructive',
            onPress: () => {
              tasksUsingCategory.forEach(task => {
                const updatedTask = { ...task, category: '' };
                saveTask(updatedTask);
              });
              removeCategory(category);
              showToast('分类删除成功');
            },
          },
        ],
      );
    } else {
      removeCategory(category);
      showToast('分类删除成功');
    }
  };

  const handleEditCategory = (category: string) => {
    setEditingCategory(category);
    setEditCategoryName(category);
  };

  const handleSaveEdit = () => {
    if (editCategoryName.trim()) {
      if (
        editCategoryName.trim() !== editingCategory &&
        categories.includes(editCategoryName.trim())
      ) {
        showToast('分类已存在');
        return;
      }
      tasks.forEach(task => {
        if (task.category === editingCategory) {
          const updatedTask = { ...task, category: editCategoryName.trim() };
          saveTask(updatedTask);
        }
      });
      updateCategory(editingCategory!, editCategoryName.trim());
      setEditingCategory(null);
      setEditCategoryName('');
      showToast('分类编辑成功');
    }
  };

  const handleCancelEdit = () => {
    setEditingCategory(null);
    setEditCategoryName('');
  };

  const toggleEditMode = () => {
    setIsEditMode(!isEditMode);
    setSelectedCategories([]);
    setSelectAll(false);
  };

  const toggleCategorySelection = (category: string) => {
    setSelectedCategories(prev => {
      if (prev.includes(category)) {
        return prev.filter(c => c !== category);
      } else {
        return [...prev, category];
      }
    });
  };

  const toggleSelectAll = () => {
    if (selectAll) {
      setSelectedCategories([]);
    } else {
      setSelectedCategories([...categories]);
    }
    setSelectAll(!selectAll);
  };

  const handleBulkDelete = () => {
    if (selectedCategories.length === 0) return;

    const tasksUsingCategories = tasks.filter(task =>
      selectedCategories.includes(task.category || ''),
    );

    const message =
      tasksUsingCategories.length > 0
        ? `将删除 ${selectedCategories.length} 个分类，其中 ${tasksUsingCategories.length} 个任务的分类将被重置为空，确定要删除吗？`
        : `确定要删除选中的 ${selectedCategories.length} 个分类吗？`;

    Alert.alert('批量删除分类', message, [
      { text: '取消', style: 'cancel' },
      {
        text: '删除',
        style: 'destructive',
        onPress: () => {
          tasksUsingCategories.forEach(task => {
            if (selectedCategories.includes(task.category || '')) {
              const updatedTask = { ...task, category: '' };
              saveTask(updatedTask);
            }
          });
          selectedCategories.forEach(category => {
            removeCategory(category);
          });
          setIsEditMode(false);
          setSelectedCategories([]);
          setSelectAll(false);
          showToast('分类删除成功');
        },
      },
    ]);
  };

  const renderCategoryItem = useCallback(
    ({ item }: { item: string }) => {
      const isSelected = selectedCategories.includes(item);
      return (
        <View
          style={[
            styles.categoryItem,
            isSelected && styles.categoryItemSelected,
          ]}
        >
          {isEditMode && editingCategory !== item && (
            <TouchableOpacity
              style={styles.checkboxContainer}
              onPress={() => toggleCategorySelection(item)}
              activeOpacity={0.7}
            >
              <View
                style={[styles.checkbox, isSelected && styles.checkboxSelected]}
              >
                {isSelected && <Text style={styles.checkmark}>✓</Text>}
              </View>
            </TouchableOpacity>
          )}
          {editingCategory === item ? (
            <View style={styles.editCategoryContainer}>
              <TextInput
                style={styles.editCategoryInput}
                value={editCategoryName}
                onChangeText={text =>
                  setEditCategoryName(text.substring(0, 80))
                }
                placeholder="输入新分类名称"
                placeholderTextColor={Colors.textTertiary}
                maxLength={80}
              />
              <Text style={styles.charCount}>{editCategoryName.length}/80</Text>
              <View style={styles.editCategoryButtons}>
                <TouchableOpacity
                  style={[styles.toolButton, styles.saveEditButton]}
                  onPress={handleSaveEdit}
                  activeOpacity={0.7}
                >
                  <Text style={styles.saveEditButtonText}>保存</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.toolButton, styles.cancelEditButton]}
                  onPress={handleCancelEdit}
                  activeOpacity={0.7}
                >
                  <Text style={styles.cancelEditButtonText}>取消</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={styles.categoryInfo}>
              <View style={styles.categoryNameContainer}>
                <Text
                  style={styles.categoryName}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {item}
                </Text>
                <Text style={styles.taskCount}>
                  {tasks.filter(t => t.category === item).length} 个任务
                </Text>
              </View>
              {!isEditMode && (
                <View style={styles.categoryActions}>
                  <TouchableOpacity
                    style={[styles.toolButton, styles.editCategoryButton]}
                    onPress={() => handleEditCategory(item)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.editCategoryButtonText}>编辑</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.toolButton, styles.deleteCategoryButton]}
                    onPress={() => handleDeleteCategory(item)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.deleteCategoryButtonText}>删除</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}
        </View>
      );
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedCategories, isEditMode, editingCategory, editCategoryName, tasks],
  );

  const renderStatistics = () => {
    const totalCategories = categories.length;
    const totalTasks = tasks.length;
    const tasksWithCategory = tasks.filter(t => t.category).length;

    return (
      <View style={styles.statisticsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{totalCategories}</Text>
          <Text style={styles.statLabel}>分类总数</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{totalTasks}</Text>
          <Text style={styles.statLabel}>任务总数</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{tasksWithCategory}</Text>
          <Text style={styles.statLabel}>已分类任务</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.addCategorySection}>
          <Text style={styles.sectionTitle}>添加分类</Text>
          <View style={styles.categoryInputContainer}>
            <TextInput
              style={styles.categoryInput}
              placeholder="输入新分类名称"
              value={newCategory}
              onChangeText={text => setNewCategory(text.substring(0, 80))}
              placeholderTextColor={Colors.textTertiary}
              maxLength={80}
            />
            <Text style={styles.charCount}>{newCategory.length}/80</Text>
            <TouchableOpacity
              style={[styles.toolButton, styles.addCategoryButton]}
              onPress={handleAddCategory}
              activeOpacity={0.7}
            >
              <Text style={styles.addCategoryButtonText}>添加</Text>
            </TouchableOpacity>
          </View>
        </View>

        {renderStatistics()}

        <View style={styles.categoryListSection}>
          <View style={styles.categoryListHeader}>
            <Text style={styles.sectionTitle}>
              分类列表 ({filteredCategories.length})
            </Text>
            <TouchableOpacity
              style={[
                styles.toolButton,
                isEditMode ? styles.doneButton : styles.editButton,
              ]}
              onPress={toggleEditMode}
              activeOpacity={0.7}
            >
              <Text style={styles.editButtonText}>
                {isEditMode ? '完成' : '编辑'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.searchInputContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="请输入关键字查询"
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor={Colors.textTertiary}
            />
            <TouchableOpacity
              style={styles.searchButton}
              onPress={() => setSearchTerm(searchQuery)}
              activeOpacity={0.7}
            >
              <Text style={styles.searchButtonText}>搜索</Text>
            </TouchableOpacity>
          </View>

          {isEditMode && filteredCategories.length > 0 && (
            <View style={styles.editModeControls}>
              <TouchableOpacity
                style={[styles.toolButton, styles.selectAllButton]}
                onPress={toggleSelectAll}
                activeOpacity={0.7}
              >
                <Text style={styles.selectAllButtonText}>
                  {selectAll ? '取消全选' : '全选'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.toolButton,
                  styles.bulkDeleteButton,
                  selectedCategories.length === 0 &&
                    styles.bulkDeleteButtonDisabled,
                ]}
                onPress={handleBulkDelete}
                activeOpacity={0.7}
                disabled={selectedCategories.length === 0}
              >
                <Text
                  style={[
                    styles.bulkDeleteButtonText,
                    selectedCategories.length === 0 &&
                      styles.bulkDeleteButtonTextDisabled,
                  ]}
                >
                  删除({selectedCategories.length})
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {filteredCategories.length > 0 ? (
            <FlatList
              data={filteredCategories}
              renderItem={renderCategoryItem}
              keyExtractor={item => item}
              style={styles.categoryList}
              showsVerticalScrollIndicator={true}
              contentContainerStyle={styles.categoryListContent}
            />
          ) : (
            <View style={styles.emptyCategory}>
              <Text style={styles.emptyCategoryText}>
                {searchQuery
                  ? '没有找到匹配的分类'
                  : '暂无分类，添加一个新分类吧'}
              </Text>
            </View>
          )}
        </View>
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
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.cardBackground,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    padding: Spacing.xs,
  },
  backButtonText: {
    fontSize: FontSize.md,
    color: Colors.primary,
    fontWeight: FontWeight.medium,
  },
  toolbarTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
  },
  toolButton: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
  },
  editButton: {
    backgroundColor: Colors.gray100,
  },
  doneButton: {
    backgroundColor: Colors.primary,
  },
  editButtonText: {
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    fontWeight: FontWeight.medium,
  },
  addCategorySection: {
    backgroundColor: Colors.cardBackground,
    margin: Spacing.base,
    padding: Spacing.base,
    borderRadius: BorderRadius.lg,
    ...Shadow.base,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  categoryInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  categoryInput: {
    flex: 1,
    backgroundColor: Colors.gray100,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  charCount: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
  },
  addCategoryButton: {
    backgroundColor: Colors.primary,
  },
  addCategoryButtonText: {
    fontSize: FontSize.sm,
    color: Colors.textInverse,
    fontWeight: FontWeight.semibold,
  },
  statisticsContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.cardBackground,
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.base,
    padding: Spacing.base,
    borderRadius: BorderRadius.lg,
    ...Shadow.base,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
    marginBottom: Spacing.xxs,
  },
  statLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  statDivider: {
    width: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.md,
  },
  categoryListSection: {
    flex: 1,
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.base,
  },
  categoryList: {
    flex: 1,
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    ...Shadow.base,
  },
  categoryListContent: {
    paddingBottom: Spacing.base,
  },
  categoryListHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  categoryListHeaderActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  searchContainer: {
    marginBottom: Spacing.sm,
  },
  searchInputContainer: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
  },
  searchButtonText: {
    color: Colors.textInverse,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  categoryItemSelected: {
    backgroundColor: Colors.primaryAlpha,
  },
  checkboxContainer: {
    marginRight: Spacing.sm,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: BorderRadius.xs,
    borderWidth: 2,
    borderColor: Colors.gray300,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.cardBackground,
  },
  checkboxSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  checkmark: {
    color: Colors.textInverse,
    fontSize: 14,
    fontWeight: FontWeight.bold,
  },
  categoryInfo: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryNameContainer: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  categoryName: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontWeight: FontWeight.medium,
    marginBottom: 2,
  },
  taskCount: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
  },
  categoryActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  editCategoryButton: {
    backgroundColor: Colors.primary,
  },
  editCategoryButtonText: {
    fontSize: FontSize.sm,
    color: Colors.textInverse,
    fontWeight: FontWeight.semibold,
  },
  deleteCategoryButton: {
    backgroundColor: Colors.dangerLight,
  },
  deleteCategoryButtonText: {
    fontSize: FontSize.sm,
    color: Colors.danger,
    fontWeight: FontWeight.semibold,
  },
  editCategoryContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  editCategoryInput: {
    flex: 1,
    backgroundColor: Colors.gray100,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  editCategoryButtons: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  saveEditButton: {
    backgroundColor: Colors.primary,
  },
  saveEditButtonText: {
    fontSize: FontSize.sm,
    color: Colors.textInverse,
    fontWeight: FontWeight.semibold,
  },
  cancelEditButton: {
    backgroundColor: Colors.gray400,
  },
  cancelEditButtonText: {
    fontSize: FontSize.sm,
    color: Colors.textInverse,
    fontWeight: FontWeight.semibold,
  },
  emptyCategory: {
    flex: 1,
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.base,
  },
  emptyCategoryText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  editModeControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: Colors.cardBackground,
    marginBottom: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: BorderRadius.lg,
    ...Shadow.base,
  },
  selectAllButton: {
    backgroundColor: Colors.gray100,
  },
  selectAllButtonText: {
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    fontWeight: FontWeight.medium,
  },
  bulkDeleteButton: {
    backgroundColor: Colors.danger,
  },
  bulkDeleteButtonDisabled: {
    backgroundColor: Colors.gray300,
  },
  bulkDeleteButtonText: {
    fontSize: FontSize.sm,
    color: Colors.textInverse,
    fontWeight: FontWeight.semibold,
  },
  bulkDeleteButtonTextDisabled: {
    color: Colors.gray500,
  },
});
