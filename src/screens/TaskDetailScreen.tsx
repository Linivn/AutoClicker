import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  ScrollView,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { usePlayback } from '../hooks';
import { useTaskEdit } from '../hooks/useTaskEdit';
import { useCategoryStore } from '../store';
import { TaskBasicInfo } from '../components/TaskBasicInfo';
import { StepList } from '../components/StepList';
import { StepEditor } from '../components/StepEditor';
import type { NavigationParamList, TaskStep } from '../types';
import {
  Colors,
  Spacing,
  FontSize,
  BorderRadius,
  FontWeight,
} from '../constants';
import { showToast } from '../utils';

type RouteParams = RouteProp<NavigationParamList, 'TaskDetail'>;
type NavigationProp = NativeStackNavigationProp<NavigationParamList>;

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function TaskDetailScreen() {
  const route = useRoute<RouteParams>();
  const navigation = useNavigation<NavigationProp>();
  const { taskId } = route.params;
  const { isPlaying, currentStep } = usePlayback();
  const { categories } = useCategoryStore();

  const {
    task,
    editMode,
    updateTask,
    startEdit,
    cancelEdit,
    handleSave,
    handleUpdateStep,
    handleDeleteStep,
    handleMoveStep,
    removeTask,
  } = useTaskEdit(taskId);

  const [editingStep, setEditingStep] = useState<TaskStep | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [showStepEditor, setShowStepEditor] = useState(false);

  const handleSaveWithToast = useCallback(async () => {
    try {
      await handleSave();
      showToast('保存成功');
    } catch {
      showToast('保存失败，请重试');
    }
  }, [handleSave]);

  const handleDelete = useCallback(() => {
    Alert.alert('删除任务', '确定要删除这个任务吗？', [
      { text: '取消', style: 'cancel' },
      {
        text: '删除',
        style: 'destructive',
        onPress: async () => {
          await removeTask(taskId);
          navigation.goBack();
        },
      },
    ]);
  }, [taskId, removeTask, navigation]);

  const handleStepPress = useCallback((step: TaskStep, index: number) => {
    setEditingStep(step);
    setStepIndex(index);
    setShowStepEditor(true);
  }, []);

  const handleDeleteStepWithConfirm = useCallback(
    (stepId: string) => {
      Alert.alert('删除步骤', '确定要删除这个步骤吗？', [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: () => handleDeleteStep(stepId),
        },
      ]);
    },
    [handleDeleteStep],
  );

  const handleMoveStepWithAnimation = useCallback(
    (index: number, direction: 'up' | 'down') => {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
      handleMoveStep(index, direction);
    },
    [handleMoveStep],
  );

  const handleCodeEdit = useCallback(() => {
    if (editMode) return;
    navigation.navigate('CodeEditor', { taskId });
  }, [navigation, taskId, editMode]);

  const handleAddStep = useCallback(() => {
    if (!task) return;
    const newStep = {
      id: `step_${Date.now()}`,
      type: 'click' as const,
      x: 0,
      y: 0,
      delay: 0,
      repeat: 1,
      interval: 0,
      duration: 0,
      offsetMode: 'fixed' as const,
      offsetX: 0,
      offsetY: 0,
      randomMinX: -5,
      randomMaxX: 5,
      randomMinY: -5,
      randomMaxY: 5,
      intervalMode: 'fixed' as const,
      randomMinInterval: 0,
      randomMaxInterval: 0,
    };
    setEditingStep(newStep);
    setStepIndex(task.steps.length);
    setShowStepEditor(true);
  }, [task]);

  const handleUpdateStepAndClose = useCallback(
    async (updatedStep: TaskStep) => {
      await handleUpdateStep(updatedStep);
      setShowStepEditor(false);
      setEditingStep(null);
    },
    [handleUpdateStep],
  );

  const handleCloseStepEditor = useCallback(() => {
    setShowStepEditor(false);
    setEditingStep(null);
  }, []);

  if (!task) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>加载中...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TaskBasicInfo
        task={task}
        editMode={editMode}
        categories={categories}
        onTaskChange={updateTask}
        onEditModeToggle={startEdit}
        onSave={handleSaveWithToast}
        onCancel={cancelEdit}
      />

      <View style={styles.toolbar}>
        {editMode ? (
          <TouchableOpacity style={styles.toolButton} onPress={handleAddStep}>
            <Text style={styles.toolButtonIcon}>➕</Text>
            <Text style={styles.toolButtonText}>添加步骤</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.toolButton} onPress={handleCodeEdit}>
            <Text style={styles.toolButtonIcon}>📄</Text>
            <Text style={styles.toolButtonText}>代码</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
          <Text style={styles.deleteButtonIcon}>🗑</Text>
          <Text style={styles.deleteButtonText}>删除</Text>
        </TouchableOpacity>
      </View>

      <StepList
        steps={task.steps}
        editMode={editMode}
        isPlaying={isPlaying}
        currentStep={currentStep}
        onStepPress={handleStepPress}
        onDeleteStep={handleDeleteStepWithConfirm}
        onMoveStep={handleMoveStepWithAnimation}
      />

      <Modal
        visible={showStepEditor}
        animationType="slide"
        transparent
        onRequestClose={handleCloseStepEditor}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              {editingStep && (
                <StepEditor
                  step={editingStep}
                  stepIndex={stepIndex}
                  editable={editMode}
                  onSave={handleUpdateStepAndClose}
                  onCancel={handleCloseStepEditor}
                />
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  loadingText: {
    textAlign: 'center',
    color: Colors.textSecondary,
    fontSize: FontSize.md,
  },
  toolbar: {
    flexDirection: 'row',
    backgroundColor: Colors.cardBackground,
    padding: Spacing.sm,
    gap: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  toolButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.gray100,
    borderRadius: BorderRadius.md,
    gap: Spacing.xs,
  },
  toolButtonIcon: {
    fontSize: FontSize.md,
  },
  toolButtonText: {
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    fontWeight: FontWeight.medium,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.dangerLight,
    borderRadius: BorderRadius.md,
    gap: Spacing.xs,
  },
  deleteButtonIcon: {
    fontSize: FontSize.md,
  },
  deleteButtonText: {
    color: Colors.danger,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.cardBackground,
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
  },
});
