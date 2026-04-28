import React from 'react';
import { TextInputProps } from 'react-native';
import { BaseTextInput } from './BaseTextInput';

interface ClearableTextInputProps extends TextInputProps {
  onClear?: () => void;
}

export const ClearableTextInput: React.FC<ClearableTextInputProps> = props => {
  return <BaseTextInput {...props} />;
};
