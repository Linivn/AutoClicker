import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import { useTask } from '../hooks';
import type { NavigationParamList, Task, TaskStep } from '../types';
import { Colors, Spacing, FontSize, BorderRadius } from '../constants';
import { validateTask, formatJson, type ValidationError } from '../utils';

type RouteParams = RouteProp<NavigationParamList, 'CodeEditor'>;

export default function CodeEditorScreen() {
  const route = useRoute<RouteParams>();
  const { taskId } = route.params;
  const { tasks, saveTask } = useTask();

  const [, setTask] = useState<Task | null>(null);
  const [code, setCode] = useState('');
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    const foundTask = tasks.find(t => t.taskId === taskId);
    if (foundTask) {
      setTask(foundTask);
      setCode(formatJson(JSON.stringify(foundTask)));
    }
  }, [taskId, tasks]);

  const handleCodeChange = useCallback((newCode: string) => {
    setCode(newCode);
    setIsDirty(true);
    const validationErrors = validateTask(newCode);
    setErrors(validationErrors);
  }, []);

  const handleFormat = useCallback(() => {
    const formatted = formatJson(code);
    setCode(formatted);
    setErrors([]);
  }, [code]);

  const handleValidate = useCallback(() => {
    const validationErrors = validateTask(code);
    setErrors(validationErrors);
    if (validationErrors.length === 0) {
      Alert.alert('验证通过', 'JSON格式正确，任务结构有效');
    }
  }, [code]);

  const handleSave = useCallback(async () => {
    const validationErrors = validateTask(code);
    if (validationErrors.length > 0) {
      Alert.alert('保存失败', '请先修复JSON错误');
      return;
    }

    try {
      const updatedTask = JSON.parse(code) as Task;
      updatedTask.updatedAt = new Date().toISOString();
      await saveTask(updatedTask);
      setTask(updatedTask);
      setIsDirty(false);
      Alert.alert('保存成功', '任务已保存');
    } catch {
      Alert.alert('保存失败', 'JSON解析错误');
    }
  }, [code, saveTask]);

  const renderErrors = () => {
    if (errors.length === 0) return null;

    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>发现 {errors.length} 个错误:</Text>
        <ScrollView style={styles.errorList}>
          {errors.map((error, index) => (
            <Text key={index} style={styles.errorItem}>
              • {error.path && `[${error.path}] `}
              {error.message}
            </Text>
          ))}
        </ScrollView>
      </View>
    );
  };

  const renderPreview = () => {
    try {
      const parsed = JSON.parse(code);
      if (!parsed.steps || !Array.isArray(parsed.steps)) return null;

      return (
        <View style={styles.previewContainer}>
          <Text style={styles.previewTitle}>
            预览 ({parsed.steps.length} 步骤)
          </Text>
          <ScrollView style={styles.previewList}>
            {parsed.steps.map((step: TaskStep, index: number) => (
              <View key={step.id || index} style={styles.previewStep}>
                <Text style={styles.previewStepIndex}>#{index + 1}</Text>
                <View style={styles.previewStepInfo}>
                  <Text style={styles.previewStepType}>
                    {step.type === 'click'
                      ? '点击'
                      : step.type === 'swipe'
                      ? '滑动'
                      : '长按'}
                  </Text>
                  <Text style={styles.previewStepCoords}>
                    {step.type === 'swipe'
                      ? `(${step.startX?.toFixed(2)}, ${step.startY?.toFixed(
                          2,
                        )}) → (${step.endX?.toFixed(2)}, ${step.endY?.toFixed(
                          2,
                        )})`
                      : `(${step.x?.toFixed(2)}, ${step.y?.toFixed(2)})`}
                  </Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      );
    } catch {
      return null;
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.toolbar}>
        <TouchableOpacity style={styles.toolButton} onPress={handleFormat}>
          <Text style={styles.toolButtonText}>格式化</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.toolButton} onPress={handleValidate}>
          <Text style={styles.toolButtonText}>验证</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toolButton, styles.saveButton]}
          onPress={handleSave}
        >
          <Text style={styles.saveButtonText}>
            💾 保存
            {isDirty ? (
              <Text style={styles.dirtyIndicator}>（● 有未保存的更改）</Text>
            ) : null}
          </Text>
        </TouchableOpacity>
      </View>

      {renderErrors()}

      <View style={styles.editorContainer}>
        <TextInput
          style={styles.editor}
          value={code}
          onChangeText={handleCodeChange}
          multiline
          textAlignVertical="top"
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="在这里编辑任务JSON..."
          placeholderTextColor={Colors.textTertiary}
        />
      </View>

      {errors.length === 0 && renderPreview()}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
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
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
  },
  toolButtonText: {
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    fontWeight: '500',
  },
  saveButton: {
    flex: 1,
    backgroundColor: Colors.primary,
  },
  saveButtonText: {
    fontSize: FontSize.sm,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  errorContainer: {
    backgroundColor: Colors.danger + '15',
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.danger + '30',
  },
  errorTitle: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.danger,
    marginBottom: Spacing.sm,
  },
  errorList: {
    maxHeight: 80,
  },
  errorItem: {
    fontSize: FontSize.sm,
    color: Colors.danger,
    fontFamily: 'monospace',
  },
  editorContainer: {
    flex: 1,
    minHeight: 200,
  },
  editor: {
    flex: 1,
    backgroundColor: Colors.cardBackground,
    margin: Spacing.md,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    fontSize: FontSize.sm,
    fontFamily: 'monospace',
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  previewContainer: {
    backgroundColor: Colors.cardBackground,
    margin: Spacing.md,
    marginTop: 0,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    maxHeight: 200,
  },
  previewTitle: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  previewList: {},
  previewStep: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  previewStepIndex: {
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
    width: 30,
  },
  previewStepInfo: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  previewStepType: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: '500',
  },
  previewStepCoords: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontFamily: 'monospace',
  },
  dirtyIndicator: {
    fontSize: FontSize.sm,
    color: Colors.warning,
  },
});
