import React, { useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Colors, Spacing, FontSize, BorderRadius, FontWeight } from '../constants';

interface StepperInputProps {
  label: string;
  value: number;
  step?: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
  editable?: boolean;
  unit?: string;
}

export const StepperInput: React.FC<StepperInputProps> = ({
  label,
  value,
  step = 1,
  min,
  max,
  onChange,
  editable = true,
  unit,
}) => {
  const handleDecrement = useCallback(() => {
    const newVal = value - step;
    if (min !== undefined && newVal < min) return;
    onChange(newVal);
  }, [value, step, min, onChange]);

  const handleIncrement = useCallback(() => {
    const newVal = value + step;
    if (max !== undefined && newVal > max) return;
    onChange(newVal);
  }, [value, step, max, onChange]);

  const handleTextChange = useCallback(
    (text: string) => {
      if (text === '') {
        if (min !== undefined) onChange(min);
        return;
      }
      const val = parseInt(text, 10);
      if (!isNaN(val)) {
        let clamped = val;
        if (min !== undefined && clamped < min) clamped = min;
        if (max !== undefined && clamped > max) clamped = max;
        onChange(clamped);
      }
    },
    [min, max, onChange],
  );

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        <TouchableOpacity
          style={[styles.button, !editable && styles.buttonDisabled]}
          onPress={handleDecrement}
          disabled={!editable}
          activeOpacity={0.7}
        >
          <Text style={[styles.buttonText, !editable && styles.buttonTextDisabled]}>-</Text>
        </TouchableOpacity>
        <View style={styles.inputWrapper}>
          <TextInput
            style={[styles.input, !editable && styles.inputDisabled]}
            value={String(value)}
            onChangeText={handleTextChange}
            keyboardType="numeric"
            selectTextOnFocus
            editable={editable}
          />
          {unit ? <Text style={styles.unit}>{unit}</Text> : null}
        </View>
        <TouchableOpacity
          style={[styles.button, !editable && styles.buttonDisabled]}
          onPress={handleIncrement}
          disabled={!editable}
          activeOpacity={0.7}
        >
          <Text style={[styles.buttonText, !editable && styles.buttonTextDisabled]}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
    fontWeight: FontWeight.medium,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  button: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.gray100,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontSize: FontSize.lg,
    color: Colors.textPrimary,
    fontWeight: FontWeight.semibold,
  },
  buttonTextDisabled: {
    color: Colors.textTertiary,
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  input: {
    flex: 1,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontWeight: FontWeight.medium,
    textAlign: 'center',
    padding: 0,
  },
  inputDisabled: {
    color: Colors.textSecondary,
  },
  unit: {
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
    marginLeft: Spacing.xs,
  },
});
