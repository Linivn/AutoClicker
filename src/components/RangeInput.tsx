import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { ClearableTextInput } from './ClearableTextInput';
import { Colors, Spacing, FontSize, BorderRadius, FontWeight } from '../constants';

interface RangeInputProps {
  label: string;
  mode: 'fixed' | 'random';
  value: number | string;
  minValue?: number | string;
  maxValue?: number | string;
  onModeChange: (mode: 'fixed' | 'random') => void;
  onValueChange: (value: string) => void;
  onMinValueChange: (value: string) => void;
  onMaxValueChange: (value: string) => void;
  placeholder?: string;
  minPlaceholder?: string;
  maxPlaceholder?: string;
  keyboardType?: 'numeric' | 'decimal-pad' | 'phone-pad';
}

export const RangeInput: React.FC<RangeInputProps> = ({
  label,
  mode,
  value,
  minValue = '0',
  maxValue = '0',
  onModeChange,
  onValueChange,
  onMinValueChange,
  onMaxValueChange,
  placeholder = '输入值',
  minPlaceholder = '最小值',
  maxPlaceholder = '最大值',
  keyboardType = 'numeric',
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.modeSelector}>
        <TouchableOpacity
          style={[
            styles.modeButton,
            mode === 'fixed' && styles.modeButtonActive,
          ]}
          onPress={() => onModeChange('fixed')}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.modeButtonText,
              mode === 'fixed' && styles.modeButtonTextActive,
            ]}
          >
            固定值
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.modeButton,
            mode === 'random' && styles.modeButtonActive,
          ]}
          onPress={() => onModeChange('random')}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.modeButtonText,
              mode === 'random' && styles.modeButtonTextActive,
            ]}
          >
            随机范围
          </Text>
        </TouchableOpacity>
      </View>
      {mode === 'fixed' ? (
        <ClearableTextInput
          // style={styles.input}
          value={String(value)}
          onChangeText={onValueChange}
          placeholder={placeholder}
          keyboardType={keyboardType}
        />
      ) : (
        <View style={styles.rangeContainer}>
          <View style={styles.rangeInput}>
            <ClearableTextInput
              // style={styles.rangeInputField}
              value={String(minValue)}
              onChangeText={onMinValueChange}
              placeholder={minPlaceholder}
              keyboardType={keyboardType}
            />
            <Text style={styles.rangeSeparator}>至</Text>
            <ClearableTextInput
              // style={styles.rangeInputField}
              value={String(maxValue)}
              onChangeText={onMaxValueChange}
              placeholder={maxPlaceholder}
              keyboardType={keyboardType}
            />
          </View>
        </View>
      )}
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
  modeSelector: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  modeButton: {
    flex: 1,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.background,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modeButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  modeButtonText: {
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
  },
  modeButtonTextActive: {
    color: Colors.textInverse,
    fontWeight: FontWeight.semibold,
  },
  rangeContainer: {
    marginTop: Spacing.xs,
  },
  rangeInput: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  rangeSeparator: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    paddingHorizontal: Spacing.xs,
    minWidth: 20,
    textAlign: 'center',
  },
});
