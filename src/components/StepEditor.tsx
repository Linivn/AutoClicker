import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { ClearableTextInput } from './ClearableTextInput';
import { StepperInput } from './StepperInput';
import type { TaskStep } from '../types';
import {
  Colors,
  Spacing,
  FontSize,
  BorderRadius,
  FontWeight,
} from '../constants';

interface StepEditorProps {
  step: TaskStep;
  stepIndex: number;
  editable: boolean;
  onSave: (step: TaskStep) => void;
  onCancel: () => void;
}

export function StepEditor({
  step,
  stepIndex,
  editable,
  onSave,
  onCancel,
}: StepEditorProps) {
  const [editedStep, setEditedStep] = useState(step);
  const [offsetX, setOffsetX] = useState(String(step.offsetX || 0));
  const [offsetY, setOffsetY] = useState(String(step.offsetY || 0));
  const [randomMinX, _setRandomMinX] = useState(String(step.randomMinX || -5));
  const [randomMaxX, _setRandomMaxX] = useState(String(step.randomMaxX || 5));
  const [randomMinY, _setRandomMinY] = useState(String(step.randomMinY || -5));
  const [randomMaxY, _setRandomMaxY] = useState(String(step.randomMaxY || 5));
  const [intervalMode, _setIntervalMode] = useState<'fixed' | 'random'>(
    step.intervalMode || 'fixed',
  );
  const [randomMinInterval, _setRandomMinInterval] = useState(
    String(step.randomMinInterval || 0),
  );
  const [randomMaxInterval, _setRandomMaxInterval] = useState(
    String(step.randomMaxInterval || 0),
  );

  const [x, setX] = useState(String(step.x || 0));
  const [y, setY] = useState(String(step.y || 0));
  const [startX, setStartX] = useState(String(step.startX || 0));
  const [startY, setStartY] = useState(String(step.startY || 0));
  const [endX, setEndX] = useState(String(step.endX || 0));
  const [endY, setEndY] = useState(String(step.endY || 0));

  const parseCoordString = (text: string): { x: string; y: string } | null => {
    const decimalMatch = text.match(/^(\d+\.\d+),\s*(\d+\.\d+)$/);
    if (decimalMatch) {
      return { x: decimalMatch[1], y: decimalMatch[2] };
    }
    return null;
  };

  const handleXChange = (text: string) => {
    setX(text);
    if (text.includes('.') && text.includes(',') && text.includes(' ')) {
      const parsed = parseCoordString(text);
      if (parsed) {
        setX(parsed.x);
        setY(parsed.y);
        return;
      }
    }
  };

  const handleYChange = (text: string) => {
    setY(text);
    if (text.includes('.') && text.includes(',') && text.includes(' ')) {
      const parsed = parseCoordString(text);
      if (parsed) {
        setX(parsed.x);
        setY(parsed.y);
        return;
      }
    }
  };

  const handleSave = () => {
    const updatedStep = {
      ...editedStep,
      offsetX: parseInt(offsetX, 10) || 0,
      offsetY: parseInt(offsetY, 10) || 0,
      randomMinX: parseInt(randomMinX, 10) || -5,
      randomMaxX: parseInt(randomMaxX, 10) || 5,
      randomMinY: parseInt(randomMinY, 10) || -5,
      randomMaxY: parseInt(randomMaxY, 10) || 5,
      intervalMode,
      randomMinInterval: parseInt(randomMinInterval, 10) || 0,
      randomMaxInterval: parseInt(randomMaxInterval, 10) || 0,
      x: parseFloat(x) || 0,
      y: parseFloat(y) || 0,
      startX: parseFloat(startX) || 0,
      startY: parseFloat(startY) || 0,
      endX: parseFloat(endX) || 0,
      endY: parseFloat(endY) || 0,
    };
    onSave(updatedStep);
  };

  return (
    <View style={styles.container}>
      <View style={styles.handleBar} />
      <View style={styles.header}>
        <Text style={styles.title}>{editable ? '编辑' : '查看'}步骤 #{stepIndex + 1}</Text>
      </View>

      {step.type === 'swipe' ? (
        <>
          <View style={styles.field}>
            <Text style={styles.label}>起始坐标</Text>
            <View style={styles.coordinateInput}>
              <View style={styles.coordinateField}>
                <Text style={styles.coordinateLabel}>X:</Text>
                <ClearableTextInput
                  value={startX}
                  onChangeText={setStartX}
                  keyboardType="numeric"
                  editable={editable}
                />
              </View>
              <View style={styles.coordinateField}>
                <Text style={styles.coordinateLabel}>Y:</Text>
                <ClearableTextInput
                  value={startY}
                  onChangeText={setStartY}
                  keyboardType="numeric"
                  editable={editable}
                />
              </View>
            </View>
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>结束坐标</Text>
            <View style={styles.coordinateInput}>
              <View style={styles.coordinateField}>
                <Text style={styles.coordinateLabel}>X:</Text>
                <ClearableTextInput
                  value={endX}
                  onChangeText={setEndX}
                  keyboardType="numeric"
                  editable={editable}
                />
              </View>
              <View style={styles.coordinateField}>
                <Text style={styles.coordinateLabel}>Y:</Text>
                <ClearableTextInput
                  value={endY}
                  onChangeText={setEndY}
                  keyboardType="numeric"
                  editable={editable}
                />
              </View>
            </View>
          </View>
        </>
      ) : (
        <View style={styles.field}>
          <Text style={styles.label}>坐标</Text>
          <View style={styles.coordinateInput}>
            <View style={styles.coordinateField}>
              <Text style={styles.coordinateLabel}>X:</Text>
              <ClearableTextInput
                value={x}
                onChangeText={handleXChange}
                keyboardType="numeric"
                editable={editable}
              />
            </View>
            <View style={styles.coordinateField}>
              <Text style={styles.coordinateLabel}>Y:</Text>
              <ClearableTextInput
                value={y}
                onChangeText={handleYChange}
                keyboardType="numeric"
                editable={editable}
              />
            </View>
          </View>
        </View>
      )}

      <StepperInput
        label="延迟"
        value={editedStep.delay}
        step={100}
        min={0}
        onChange={delay => setEditedStep({ ...editedStep, delay })}
        editable={editable}
        unit="ms"
      />

      <StepperInput
        label="重复次数"
        value={editedStep.repeat}
        step={1}
        min={1}
        onChange={repeat => setEditedStep({ ...editedStep, repeat })}
        editable={editable}
      />

      <StepperInput
        label="重复间隔"
        value={editedStep.interval}
        step={100}
        min={0}
        onChange={interval => setEditedStep({ ...editedStep, interval })}
        editable={editable}
        unit="ms"
      />

      {step.type === 'longPress' && (
        <StepperInput
          label="持续时间"
          value={editedStep.duration}
          step={100}
          min={0}
          onChange={duration => setEditedStep({ ...editedStep, duration })}
          editable={editable}
          unit="ms"
        />
      )}

      <StepperInput
        label="X 偏移量"
        value={editedStep.offsetX ?? 0}
        step={5}
        onChange={val => {
          setOffsetX(String(val));
          setEditedStep({ ...editedStep, offsetX: val });
        }}
        editable={editable}
        unit="px"
      />

      <StepperInput
        label="Y 偏移量"
        value={editedStep.offsetY ?? 0}
        step={5}
        onChange={val => {
          setOffsetY(String(val));
          setEditedStep({ ...editedStep, offsetY: val });
        }}
        editable={editable}
        unit="px"
      />

      {editable ? (
        <View style={styles.buttons}>
          <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
            <Text style={styles.cancelBtnText}>取消</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveBtnText}>保存</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.buttons}>
          <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
            <Text style={styles.cancelBtnText}>关闭</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.cardBackground,
    padding: Spacing.base,
    paddingBottom: Spacing.xxxl,
  },
  handleBar: {
    width: 40,
    height: 4,
    backgroundColor: Colors.gray300,
    borderRadius: BorderRadius.full,
    alignSelf: 'center',
    marginBottom: Spacing.base,
  },
  header: {
    marginBottom: Spacing.base,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: FontSize.lg,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  field: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
    fontWeight: FontWeight.medium,
  },
  coordinateInput: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  coordinateField: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  coordinateLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    minWidth: 24,
    fontWeight: FontWeight.medium,
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.md,
    marginTop: Spacing.xl,
    paddingTop: Spacing.md,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.gray300,
    alignItems: 'center',
  },
  cancelBtnText: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  saveBtn: {
    flex: 1,
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
  },
  saveBtnText: {
    color: Colors.textInverse,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
});
