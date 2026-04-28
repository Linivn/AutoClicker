import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  TextInputProps,
} from 'react-native';
import {
  Colors,
  Spacing,
  FontSize,
  BorderRadius,
  FontWeight,
} from '../constants';

interface BaseTextInputProps extends TextInputProps {
  onClear?: () => void;
  showClearButton?: boolean;
}

export const BaseTextInput: React.FC<BaseTextInputProps> = ({
  value,
  onChangeText,
  onClear,
  showClearButton = true,
  style,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);

  const handleClear = () => {
    onChangeText?.('');
    onClear?.();
  };

  return (
    <View style={[styles.container, isFocused && styles.containerFocused]}>
      <TextInput
        style={[styles.input, style]}
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholderTextColor={Colors.textTertiary}
        {...props}
      />
      {showClearButton && props?.editable && value && value !== '' && (
        <TouchableOpacity
          style={styles.clearButton}
          onPress={handleClear}
          activeOpacity={0.7}
        >
          <TextInput style={styles.clearText} value="✕" editable={false} />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 125,
    maxWidth: '100%',
  },
  containerFocused: {},
  input: {
    flex: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
  },
  clearButton: {
    paddingHorizontal: Spacing.xs,
    paddingVertical: Spacing.sm,
  },
  clearText: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    padding: 0,
    fontWeight: FontWeight.semibold,
  },
});
