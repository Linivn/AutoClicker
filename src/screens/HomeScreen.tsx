import React, { useEffect, useCallback, useState, useMemo, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
  Animated,
  ScrollView,
  TextInput,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTask } from '../hooks';
import { usePermission } from '../hooks';
import { useCategoryStore } from '../store';
import type { NavigationParamList, Task } from '../types';
import {
  Colors,
  Spacing,
  FontSize,
  BorderRadius,
  Shadow,
  FontWeight,
  IconSize,
} from '../constants';
import { formatDateTime, showToast } from '../utils';
import PermissionGuide from '../components/PermissionGuide';
import {
  AutoClickerModule,
  autoClickerEmitter,
  Events,
} from '../services/NativeModules';

type NavigationProp = NativeStackNavigationProp<NavigationParamList>;

function TaskItem({
  item,
  isEditMode,
  isSelected,
  onToggle,
  onPress,
  onDelete,
}: {
  item: Task;
  isEditMode: boolean;
  isSelected: boolean;
  onToggle: () => void;
  onPress: () => void;
  onDelete: () => void;
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[styles.taskCard, isSelected && styles.taskCardSelected]}
        onPress={isEditMode ? onToggle : onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
      >
        <View style={styles.taskCardContent}>
          {isEditMode ? (
            <View style={styles.checkboxContainer}>
              <View
                style={[
                  styles.checkbox,
                  isSelected && styles.checkboxSelected,
                ]}
              >
                {isSelected && <Text style={styles.checkmark}>✓</Text>}
              </View>
            </View>
          ) : null}
          <View
            style={[
              styles.taskContent,
              isEditMode && styles.taskContentWithCheckbox,
            ]}
          >
            <View style={styles.taskHeader}>
              <Text
                style={styles.taskName}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {item.name}
              </Text>
              <View style={styles.stepBadge}>
                <Text style={styles.stepBadgeText}>
                  {item.steps.length}
                </Text>
              </View>
            </View>
            <View style={styles.taskMeta}>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryText}>
                  {item.category || '-'}
                </Text>
              </View>
              {item.description ? (
                <Text style={styles.taskDescription} numberOfLines={1}>
                  {item.description}
                </Text>
              ) : null}
            </View>
            <View style={styles.taskFooter}>
              <Text style={styles.taskDate}>
                {formatDateTime(item.createdAt)}
              </Text>
              {!isEditMode && (
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={onDelete}
                  activeOpacity={0.7}
                >
                  <Text style={styles.deleteButtonText}>删除</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function HomeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { tasks, isLoading, loadTasks, removeTask } = useTask();
  const { allPermissionsGranted, refreshStatus } = usePermission();
  const { categories } = useCategoryStore();
  const [isFloatWindowVisible, setIsFloatWindowVisible] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('全部');
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const allCategories = useMemo(() => {
    const categorySet = new Set<string>();
    categorySet.add('全部');
    categories.forEach(category => categorySet.add(category));
    tasks.forEach(task => {
      if (task.category) {
        categorySet.add(task.category);
      }
    });
    return Array.from(categorySet);
  }, [tasks, categories]);

  const filteredTasks = useMemo(() => {
    let result = tasks;
    if (selectedCategory !== '全部') {
      result = result.filter(task => task.category === selectedCategory);
    }
    if (searchTerm) {
      const query = searchTerm.toLowerCase();
      result = result.filter(
        task =>
          task.name.toLowerCase().includes(query) ||
          (task.description && task.description.toLowerCase().includes(query)),
      );
    }
    return result.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [tasks, selectedCategory, searchTerm]);

  const toggleFloatWindow = useCallback(async () => {
    if (!allPermissionsGranted) {
      showToast('请先授予所需权限');
      return;
    }

    try {
      await AutoClickerModule.updateFloatWindowVisibility(
        !isFloatWindowVisible,
      );
      setIsFloatWindowVisible(!isFloatWindowVisible);
      showToast(isFloatWindowVisible ? '悬浮窗已隐藏' : '悬浮窗已显示');
    } catch (error) {
      console.error('Failed to toggle float window:', error);
      showToast('操作失败，请检查权限设置');
      refreshStatus();
    }
  }, [isFloatWindowVisible, allPermissionsGranted, refreshStatus]);

  useEffect(() => {
    const checkFloatWindowStatus = async () => {
      try {
        const visible = await AutoClickerModule.isFloatWindowVisible();
        setIsFloatWindowVisible(visible);
      } catch (error) {
        console.error('Failed to check float window status:', error);
      }
    };
    checkFloatWindowStatus();

    const unsubscribe = navigation.addListener('focus', () => {
      refreshStatus();
      loadTasks();
      checkFloatWindowStatus();
    });
    return unsubscribe;
  }, [navigation, refreshStatus, loadTasks]);

  useEffect(() => {
    const subscription1 = autoClickerEmitter.addListener(
      Events.ON_RECORDING_COMPLETED,
      (taskJson: string) => {
        if (!taskJson || taskJson === 'null' || taskJson === 'undefined') {
          return;
        }
        try {
          const task = JSON.parse(taskJson) as Task;
          if (task && task.taskId) {
            navigation.navigate('TaskDetail', { taskId: task.taskId });
          }
        } catch (error) {
          console.error('Failed to parse task JSON:', error);
        }
      },
    );

    const subscription2 = autoClickerEmitter.addListener(
      'onFloatWindowVisibilityChanged',
      (visible: boolean) => {
        setIsFloatWindowVisible(visible);
      },
    );

    const subscription3 = autoClickerEmitter.addListener(
      'onTaskButtonClicked',
      () => {
        navigation.navigate('Settings');
      },
    );

    return () => {
      subscription1.remove();
      subscription2.remove();
      subscription3.remove();
    };
  }, [navigation]);

  const handleTaskPress = useCallback(
    (task: Task) => {
      navigation.navigate('TaskDetail', { taskId: task.taskId });
    },
    [navigation],
  );

  const handleDeleteTask = useCallback(
    (task: Task) => {
      Alert.alert('删除任务', `确定要删除任务"${task.name}"吗？`, [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: () => removeTask(task.taskId),
        },
      ]);
    },
    [removeTask],
  );

  const toggleEditMode = useCallback(() => {
    setIsEditMode(!isEditMode);
    setSelectedTasks([]);
    setSelectAll(false);
  }, [isEditMode]);

  const toggleTaskSelection = useCallback((taskId: string) => {
    setSelectedTasks(prev => {
      if (prev.includes(taskId)) {
        return prev.filter(id => id !== taskId);
      } else {
        return [...prev, taskId];
      }
    });
  }, []);

  const toggleSelectAll = useCallback(() => {
    if (selectAll) {
      setSelectedTasks([]);
    } else {
      setSelectedTasks(filteredTasks.map(task => task.taskId));
    }
    setSelectAll(!selectAll);
  }, [selectAll, filteredTasks]);

  const handleBulkDelete = useCallback(() => {
    if (selectedTasks.length === 0) return;

    Alert.alert(
      '批量删除',
      `确定要删除选中的${selectedTasks.length}个任务吗？`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: () => {
            selectedTasks.forEach(taskId => removeTask(taskId));
            setIsEditMode(false);
            setSelectedTasks([]);
            setSelectAll(false);
          },
        },
      ],
    );
  }, [selectedTasks, removeTask]);

  const renderTaskItem = useCallback(
    ({ item }: { item: Task }) => (
      <TaskItem
        item={item}
        isEditMode={isEditMode}
        isSelected={selectedTasks.includes(item.taskId)}
        onToggle={() => toggleTaskSelection(item.taskId)}
        onPress={() => handleTaskPress(item)}
        onDelete={() => handleDeleteTask(item)}
      />
    ),
    [isEditMode, selectedTasks, handleTaskPress, handleDeleteTask, toggleTaskSelection],
  );

  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>📋</Text>
      <Text style={styles.emptyTitle}>暂无任务</Text>
      <Text style={styles.emptySubtitle}>点击悬浮窗录制按钮开始录制</Text>
    </View>
  );

  if (!allPermissionsGranted) {
    return <PermissionGuide />;
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>AutoClicker</Text>
        </View>
        <View style={styles.headerButtons}>
          <TouchableOpacity
            style={[
              styles.floatWindowButton,
              isFloatWindowVisible && styles.floatWindowButtonActive,
            ]}
            onPress={toggleFloatWindow}
            activeOpacity={0.8}
          >
            <Text style={styles.floatWindowButtonText}>
              {isFloatWindowVisible ? '隐藏悬浮窗' : '显示悬浮窗'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.categoryContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryContent}
        >
          {allCategories.map(category => (
            <TouchableOpacity
              key={category}
              style={[
                styles.categoryButton,
                selectedCategory === category && styles.categoryButtonActive,
              ]}
              onPress={() => setSelectedCategory(category)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.categoryButtonText,
                  selectedCategory === category &&
                    styles.categoryButtonTextActive,
                ]}
              >
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <View style={styles.categoryActions}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => navigation.navigate('LogViewer', {})}
            activeOpacity={0.7}
          >
            <Text style={styles.iconButtonText}>🗒️</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => navigation.navigate('CategoryManager', undefined)}
            activeOpacity={0.7}
          >
            <Text style={styles.iconButtonText}>⚙️</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.iconButton, isEditMode && styles.iconButtonActive]}
            onPress={toggleEditMode}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.iconButtonText,
                isEditMode && styles.iconButtonTextActive,
              ]}
            >
              {isEditMode ? '✅' : '☑️'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => navigation.navigate('NewTask', undefined)}
            activeOpacity={0.8}
          >
            <Text style={styles.iconButtonText}>➕</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="搜索任务名称或描述"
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
      </View>

      {isEditMode && filteredTasks.length > 0 && (
        <View style={styles.editModeControls}>
          <TouchableOpacity
            style={styles.selectAllButton}
            onPress={toggleSelectAll}
            activeOpacity={0.7}
          >
            <Text style={styles.selectAllButtonText}>
              {selectAll ? '取消全选' : '全选'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.bulkDeleteButton,
              selectedTasks.length === 0 && styles.bulkDeleteButtonDisabled,
            ]}
            onPress={handleBulkDelete}
            activeOpacity={0.7}
            disabled={selectedTasks.length === 0}
          >
            <Text
              style={[
                styles.bulkDeleteButtonText,
                selectedTasks.length === 0 &&
                  styles.bulkDeleteButtonTextDisabled,
              ]}
            >
              删除({selectedTasks.length})
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={filteredTasks}
        keyExtractor={item => item.taskId}
        renderItem={renderTaskItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmptyList}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={loadTasks}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.sm,
    backgroundColor: Colors.cardBackground,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  newTaskButton: {
    backgroundColor: Colors.secondary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
    ...Shadow.base,
  },
  newTaskButtonText: {
    color: Colors.textInverse,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  floatWindowButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
    gap: Spacing.xs,
    ...Shadow.base,
  },
  floatWindowButtonActive: {
    backgroundColor: Colors.primaryDark,
  },
  floatWindowButtonText: {
    color: Colors.textInverse,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.cardBackground,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  categoryContent: {
    paddingLeft: Spacing.base,
    gap: Spacing.sm,
  },
  categoryButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.gray100,
  },
  categoryButtonActive: {
    backgroundColor: Colors.primary,
  },
  categoryButtonText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  categoryButtonTextActive: {
    color: Colors.textInverse,
  },
  categoryActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingRight: Spacing.base,
    marginLeft: Spacing.sm,
  },
  iconButton: {
    width: IconSize.xl,
    height: IconSize.xl,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.gray100,
    justifyContent: 'center',
    alignItems: 'center',
    fontWeight: FontWeight.semibold,
  },
  iconButtonActive: {
    backgroundColor: Colors.primary,
  },
  iconButtonText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  iconButtonTextActive: {
    color: Colors.textInverse,
  },
  listContent: {
    padding: Spacing.base,
    flexGrow: 1,
  },
  taskCard: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.base,
    ...Shadow.base,
  },
  taskCardSelected: {
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  taskCardContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  taskName: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    flex: 1,
    marginRight: Spacing.sm,
  },
  stepBadge: {
    backgroundColor: Colors.primaryAlpha,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
    minWidth: 28,
    alignItems: 'center',
  },
  stepBadgeText: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
  },
  taskMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  categoryBadge: {
    backgroundColor: Colors.gray100,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.sm,
  },
  categoryText: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  taskDescription: {
    flex: 1,
    fontSize: FontSize.base,
    color: Colors.textSecondary,
  },
  taskFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskDate: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
  },
  deleteButton: {
    backgroundColor: Colors.dangerLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  deleteButtonText: {
    color: Colors.danger,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Spacing.xxxl,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: Spacing.base,
  },
  emptyTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  emptySubtitle: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  editModeControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.cardBackground,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  selectAllButton: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.gray100,
  },
  selectAllButtonText: {
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    fontWeight: FontWeight.medium,
  },
  bulkDeleteButton: {
    backgroundColor: Colors.danger,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  bulkDeleteButtonDisabled: {
    backgroundColor: Colors.gray300,
  },
  bulkDeleteButtonText: {
    color: Colors.textInverse,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  bulkDeleteButtonTextDisabled: {
    color: Colors.gray500,
  },
  checkboxContainer: {
    marginRight: Spacing.sm,
    justifyContent: 'flex-start',
    paddingTop: 2,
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
  taskContent: {
    flex: 1,
  },
  taskContentWithCheckbox: {
    marginLeft: 0,
  },
  searchContainer: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.cardBackground,
  },
  searchInputContainer: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    backgroundColor: Colors.gray100,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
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
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
  },
});
