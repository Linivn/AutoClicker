import React, { useState } from 'react';
import { TextInputProps } from 'react-native';
import { BaseTextInput } from './BaseTextInput';

interface CoordTextInputProps extends TextInputProps {
  onCoordPaste?: (x: string, y: string) => void;
  coordType?: 'x' | 'y';
}

export const CoordTextInput: React.FC<CoordTextInputProps> = ({
  value,
  onChangeText,
  onCoordPaste,
  style,
  ...props
}) => {
  const [lastText, setLastText] = useState('');

  const handleChangeText = (text: string) => {
    // 检查是否有新输入且文本长度大于1
    if (text.length > lastText.length && text.length > 1) {
      // 获取新输入的字符
      const newChar = text[lastText.length];
      
      // 检查是否满足坐标粘贴条件
      if (newChar === 'v' && lastText.endsWith(', ')) {
        // 匹配坐标格式
        const match = lastText.match(/坐标:\s*(\d+),\s*(\d+)\s*\(/);
        if (match) {
          const [, x, y] = match;
          onCoordPaste?.(x, y);
          setLastText(text);
          return;
        }
      }
    }
    
    setLastText(text);
    onChangeText?.(text);
  };

  const handleClear = () => {
    onChangeText?.('');
    setLastText('');
  };

  return (
    <BaseTextInput
      value={value}
      onChangeText={handleChangeText}
      onClear={handleClear}
      style={style}
      {...props}
    />
  );
};