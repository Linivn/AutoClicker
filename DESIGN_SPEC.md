# AutoClicker UI Design Specification

## 1. 设计理念

参考 Material Design 3 和现代简洁美学，打造一个 **简洁、美观、一致** 的用户界面。

### 核心原则
- **简洁性**: 去除冗余元素，突出核心功能
- **一致性**: 统一的设计语言贯穿整个应用
- **层次感**: 通过阴影、间距、颜色区分信息层次
- **可访问性**: 确保足够的对比度和触摸目标尺寸

---

## 2. 颜色系统

### 主色调 (Primary Colors)
```typescript
primary: '#6366F1'        // Indigo - 主按钮、重要操作
primaryLight: '#818CF8'   // 浅色主色、hover状态
primaryDark: '#4F46E5'    // 深色主色、按下状态
primaryAlpha: '#6366F120' // 10% 透明度 - 背景高亮
```

### 功能色 (Semantic Colors)
```typescript
success: '#10B981'        // Emerald - 成功状态、完成
successLight: '#D1FAE5'   // 成功背景
warning: '#F59E0B'        // Amber - 警告、注意
warningLight: '#FEF3C7'   // 警告背景
danger: '#EF4444'         // Red - 危险、删除
dangerLight: '#FEE2E2'    // 危险背景
info: '#3B82F6'           // Blue - 信息
```

### 中性色 (Neutral Colors)
```typescript
gray50: '#F9FAFB'        // 最浅灰 - 页面背景
gray100: '#F3F4F6'        // 浅灰 - 卡片背景
gray200: '#E5E7EB'        // 边框线
gray300: '#D1D5DB'        // 禁用状态
gray400: '#9CA3AF'        // 次要文字
gray500: '#6B7280'        // 次要文字
gray600: '#4B5563'        // 正文文字
gray700: '#374151'        // 标题文字
gray800: '#1F2937'        // 深色标题
gray900: '#111827'        // 最深文字
```

### 文字颜色
```typescript
textPrimary: '#111827'    // 主要文字
textSecondary: '#6B7280'  // 次要文字
textTertiary: '#9CA3AF'   // 占位符、提示文字
textInverse: '#FFFFFF'     // 反色文字
```

### 背景色
```typescript
background: '#F9FAFB'     // 页面背景
cardBackground: '#FFFFFF' // 卡片背景
surfaceElevated: '#FFFFFF' // 浮层背景
```

### 边框与阴影
```typescript
border: '#E5E7EB'          // 默认边框
borderLight: '#F3F4F6'     // 浅色边框
shadow: 'rgba(0, 0, 0, 0.1)' // 阴影颜色
overlay: 'rgba(0, 0, 0, 0.5)' // 遮罩层
```

---

## 3. 间距系统 (Spacing)

基于 4px 网格系统，保持一致的节奏感。

```typescript
spacing: {
  none: 0,
  xxs: 2,    // 2px - 紧凑元素
  xs: 4,     // 4px - 小间距
  sm: 8,     // 8px - 组件内间距
  md: 12,    // 12px - 中等间距
  base: 16,  // 16px - 标准间距
  lg: 20,    // 20px - 大间距
  xl: 24,    // 24px - 区块间距
  xxl: 32,   // 32px - 大区块
  xxxl: 48,  // 48px - 最大间距
}
```

---

## 4. 圆角系统 (Border Radius)

```typescript
borderRadius: {
  none: 0,
  xs: 4,      // 4px - 小标签
  sm: 6,      // 6px - 按钮、输入框
  md: 8,      // 8px - 卡片
  lg: 12,     // 12px - 大卡片
  xl: 16,     // 16px - 模态框
  xxl: 24,    // 24px - 大模态框
  full: 9999, // 圆形
}
```

---

## 5. 字体系统 (Typography)

### 字体大小
```typescript
fontSize: {
  xs: 10,    // 10px - 最小文字
  sm: 12,    // 12px - 辅助文字
  base: 14,  // 14px - 正文
  md: 16,    // 16px - 大正文
  lg: 18,    // 18px - 小标题
  xl: 20,    // 20px - 中标题
  xxl: 24,   // 24px - 大标题
  xxxl: 30,  // 30px - 页面标题
}
```

### 字体权重
```typescript
fontWeight: {
  regular: '400',   // 常规
  medium: '500',    // 中等
  semibold: '600',   // 半粗
  bold: '700',      // 粗体
}
```

### 行高
```typescript
lineHeight: {
  tight: 1.2,   // 紧凑 - 标题
  normal: 1.5,   // 正常 - 正文
  relaxed: 1.75, // 宽松 - 长文本
}
```

---

## 6. 阴影系统 (Shadows)

```typescript
shadow: {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  base: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
}
```

---

## 7. 组件状态

### 按钮状态
```typescript
// Default - 默认状态
buttonDefault: {
  backgroundColor: primary,
  opacity: 1,
}

// Pressed - 按下状态
buttonPressed: {
  backgroundColor: primaryDark,
  transform: [{ scale: 0.98 }],
}

// Disabled - 禁用状态
buttonDisabled: {
  backgroundColor: gray300,
  opacity: 0.6,
}

// Loading - 加载状态
buttonLoading: {
  opacity: 0.8,
}
```

### 输入框状态
```typescript
// Default - 默认状态
inputDefault: {
  borderColor: border,
  backgroundColor: white,
}

// Focused - 聚焦状态
inputFocused: {
  borderColor: primary,
  borderWidth: 2,
}

// Error - 错误状态
inputError: {
  borderColor: danger,
  backgroundColor: dangerLight,
}

// Disabled - 禁用状态
inputDisabled: {
  backgroundColor: gray100,
  opacity: 0.6,
}
```

### 卡片状态
```typescript
// Default - 默认状态
cardDefault: {
  backgroundColor: white,
  shadow: shadow.base,
  borderRadius: borderRadius.md,
}

// Pressed - 按下状态
cardPressed: {
  transform: [{ scale: 0.98 }],
  shadow: shadow.sm,
}

// Selected - 选中状态
cardSelected: {
  borderColor: primary,
  borderWidth: 2,
}
```

---

## 8. 动效规范

### 过渡时长
```typescript
duration: {
  instant: 100,   // 立即
  fast: 150,      // 快速
  normal: 200,    // 正常
  slow: 300,      // 慢速
}
```

### 触摸反馈
```typescript
// 按钮触摸反馈
buttonFeedback: {
  activeOpacity: 0.7,
  underlayColor: primaryDark,
}

// 卡片触摸反馈
cardFeedback: {
  activeOpacity: 0.9,
  scale: 0.98,
}
```

---

## 9. 图标规范

### 图标风格
- 使用 SF Symbols / Material Icons 风格
- 图标尺寸与文字高度匹配
- 图标颜色跟随文字颜色

### 图标尺寸
```typescript
iconSize: {
  xs: 12,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
}
```

---

## 10. 布局规范

### 页面结构
```
┌────────────────────────────────────┐
│ Header (固定)                       │
├────────────────────────────────────┤
│ Content (可滚动)                    │
│   - Section                         │
│   - Card                            │
│   - List                            │
│                                    │
├────────────────────────────────────┤
│ Footer / TabBar (固定)              │
└────────────────────────────────────┘
```

### 安全区域
- iOS: 自动处理刘海屏和 Home Indicator
- Android: 确保内容不被状态栏和导航栏遮挡

### 触摸目标
- 最小触摸目标: 44x44 px
- 推荐触摸目标: 48x48 px

---

## 11. 模态框与浮层

### 底部弹窗 (Bottom Sheet)
```typescript
bottomSheet: {
  borderTopLeftRadius: borderRadius.xxl,
  borderTopRightRadius: borderRadius.xxl,
  backgroundColor: white,
  paddingHorizontal: spacing.base,
  paddingTop: spacing.base,
  overlayColor: overlay,
}
```

### 对话框 (Dialog)
```typescript
dialog: {
  borderRadius: borderRadius.xl,
  backgroundColor: white,
  padding: spacing.xl,
  overlayColor: overlay,
}
```

### Toast 提示
```typescript
toast: {
  borderRadius: borderRadius.md,
  backgroundColor: gray800,
  textColor: white,
  paddingHorizontal: spacing.base,
  paddingVertical: spacing.sm,
  duration: 3000,
}
```

---

## 12. 状态指示器

### 加载状态
- 使用圆形加载指示器
- 颜色跟随上下文

### 空状态
- 居中显示图标
- 标题 + 描述文字
- 可选操作按钮

### 错误状态
- 红色警告图标
- 错误描述
- 重试按钮
