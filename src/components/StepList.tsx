import React, { useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import type { TaskStep } from '../types';
import {
  Colors,
  Spacing,
  FontSize,
  BorderRadius,
  Shadow,
  FontWeight,
} from '../constants';
import { formatDuration } from '../utils';

interface StepListProps {
  steps: TaskStep[];
  editMode: boolean;
  isPlaying: boolean;
  currentStep: number;
  onStepPress: (step: TaskStep, index: number) => void;
  onDeleteStep: (stepId: string) => void;
  onMoveStep: (index: number, direction: 'up' | 'down') => void;
}

function getStepTypeColor(type: string) {
  switch (type) {
    case 'click':
      return Colors.primary;
    case 'swipe':
      return Colors.success;
    case 'longPress':
      return Colors.warning;
    default:
      return Colors.gray500;
  }
}

function getStepTypeLabel(type: string) {
  switch (type) {
    case 'click':
      return '点击';
    case 'swipe':
      return '滑动';
    case 'longPress':
      return '长按';
    default:
      return type;
  }
}

export function StepList({
  steps,
  editMode,
  isPlaying,
  currentStep,
  onStepPress,
  onDeleteStep,
  onMoveStep,
}: StepListProps) {
  const renderStepItem = useCallback(
    ({ item, index }: { item: TaskStep; index: number }) => {
      const isActive = isPlaying && index === currentStep - 1;
      const showDeleteButton = steps.length > 1;
      const stepColor = getStepTypeColor(item.type);

      return (
        <TouchableOpacity
          style={[
            styles.stepCard,
            isActive && styles.stepCardActive,
            { borderLeftColor: stepColor },
          ]}
          onPress={() => onStepPress(item, index)}
          activeOpacity={0.7}
        >
          <View style={styles.stepHeader}>
            <View
              style={[
                styles.stepTypeBadge,
                { backgroundColor: stepColor + '20' },
              ]}
            >
              <Text style={[styles.stepTypeText, { color: stepColor }]}>
                {getStepTypeLabel(item.type)}
              </Text>
            </View>
            <View style={styles.stepHeaderRight}>
              <Text style={styles.stepIndex}>#{index + 1}</Text>
              {editMode && index > 0 && (
                <TouchableOpacity
                  style={styles.stepMoveButton}
                  onPress={() => onMoveStep(index, 'up')}
                  activeOpacity={0.7}
                >
                  <Text style={styles.stepMoveButtonText}>↑</Text>
                </TouchableOpacity>
              )}
              {editMode && index < steps.length - 1 && (
                <TouchableOpacity
                  style={styles.stepMoveButton}
                  onPress={() => onMoveStep(index, 'down')}
                  activeOpacity={0.7}
                >
                  <Text style={styles.stepMoveButtonText}>↓</Text>
                </TouchableOpacity>
              )}
              {showDeleteButton && editMode && (
                <TouchableOpacity
                  style={styles.stepDeleteButton}
                  onPress={() => onDeleteStep(item.id)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.stepDeleteButtonText}>删除</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
          <View style={styles.stepDetails}>
            {item.type === 'swipe' ? (
              <Text style={styles.stepCoords}>
                从 ({item.startX?.toFixed(4)}, {item.startY?.toFixed(4)}) 到 (
                {item.endX?.toFixed(4)}, {item.endY?.toFixed(4)})
              </Text>
            ) : (
              <Text style={styles.stepCoords}>
                坐标: ({item.x.toFixed(4)}, {item.y.toFixed(4)})
              </Text>
            )}
            {item.type === 'longPress' && item.duration > 0 && (
              <Text style={styles.stepInfoText}>
                长按时长: {formatDuration(item.duration)}
              </Text>
            )}
            {item.type === 'swipe' && item.duration > 0 && (
              <Text style={styles.stepInfoText}>
                滑动时长: {formatDuration(item.duration)}
              </Text>
            )}
            <View style={styles.stepParams}>
              {item.delay > 0 && (
                <View style={styles.paramBadge}>
                  <Text style={styles.paramText}>延迟 {item.delay}ms</Text>
                </View>
              )}
              {item.repeat > 1 && (
                <View style={styles.paramBadge}>
                  <Text style={styles.paramText}>重复 {item.repeat}次</Text>
                </View>
              )}
              {item.interval > 0 && (
                <View style={styles.paramBadge}>
                  <Text style={styles.paramText}>
                    {item.intervalMode === 'random'
                      ? `间隔 ${item.randomMinInterval ?? 0}~${item.randomMaxInterval ?? 0}ms`
                      : `间隔 ${item.interval}ms`}
                  </Text>
                </View>
              )}
              {(item.offsetX !== undefined && item.offsetX !== 0) ||
               (item.offsetY !== undefined && item.offsetY !== 0) ? (
                <View style={styles.paramBadge}>
                  <Text style={styles.paramText}>
                    偏移 ({item.offsetX ?? 0}, {item.offsetY ?? 0})
                  </Text>
                </View>
              ) : null}
              {item.offsetMode === 'random' && (
                <View style={styles.paramBadge}>
                  <Text style={styles.paramText}>
                    随机偏移 X:{item.randomMinX ?? -5}~{item.randomMaxX ?? 5} Y:{item.randomMinY ?? -5}~{item.randomMaxY ?? 5}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </TouchableOpacity>
      );
    },
    [isPlaying, currentStep, steps, editMode, onStepPress, onMoveStep, onDeleteStep],
  );

  return (
    <FlatList
      data={steps}
      keyExtractor={item => item.id}
      renderItem={renderStepItem}
      contentContainerStyle={styles.stepList}
      ListEmptyComponent={
        <View style={styles.emptySteps}>
          <Text style={styles.emptyIcon}>📝</Text>
          <Text style={styles.emptyText}>暂无步骤</Text>
          <Text style={styles.emptySubtext}>
            {editMode
              ? '点击上方录制按钮添加步骤'
              : '点击编辑按钮开始添加步骤'}
          </Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  stepList: {
    padding: Spacing.base,
  },
  stepCard: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.base,
    borderLeftWidth: 4,
    ...Shadow.base,
  },
  stepCardActive: {
    backgroundColor: Colors.primaryAlpha,
  },
  stepHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  stepHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  stepDeleteButton: {
    backgroundColor: Colors.dangerLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.sm,
  },
  stepDeleteButtonText: {
    color: Colors.danger,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
  },
  stepMoveButton: {
    backgroundColor: Colors.gray100,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.sm,
  },
  stepMoveButtonText: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  stepTypeBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.sm,
  },
  stepTypeText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  stepIndex: {
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
  },
  stepDetails: {},
  stepCoords: {
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    fontFamily: 'monospace',
  },
  stepInfoText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  stepParams: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: Spacing.sm,
    gap: Spacing.xs,
  },
  paramBadge: {
    backgroundColor: Colors.gray100,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.sm,
  },
  paramText: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  emptySteps: {
    alignItems: 'center',
    paddingVertical: Spacing.xxxl,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: Spacing.base,
  },
  emptyText: {
    fontSize: FontSize.lg,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
    fontWeight: FontWeight.medium,
  },
  emptySubtext: {
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
    textAlign: 'center',
  },
});
