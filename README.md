# AutoClicker

Android 自动点击应用 — 录制操作，自动回放。基于 React Native + Kotlin 构建。

## 功能特性

- **操作录制** — 通过无障碍服务捕获点击、长按、滑动，自动去重
- **自动回放** — 解析任务文件，按步骤顺序执行手势注入，支持暂停/恢复/停止
- **坐标适配** — 归一化坐标存储，回放时按屏幕尺寸还原，多分辨率通用
- **悬浮控制台** — 全局悬浮窗，实时时钟、录制/播放控制、进度显示
- **任务管理** — 可视化编辑 + JSON 代码编辑双模式，分类管理、批量操作
- **指针指示器** — 可拖拽指针覆盖层，实时显示操作位置，点击复制坐标
- **日志系统** — 录制/播放事件记录，按任务过滤，支持导出

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端框架 | React Native 0.85.1 |
| 语言 | TypeScript 5.8+ / Kotlin |
| 状态管理 | Zustand 5.0 + persist + AsyncStorage |
| 导航 | React Navigation 7 |
| 手势处理 | react-native-gesture-handler |
| 持久化 | AsyncStorage / SharedPreferences |
| 构建 | Metro / Gradle |
| 测试 | Jest 29 |

## 环境要求

- Node.js >= 22.11.0
- Android SDK（API 24+，即 Android 7.0）
- Yarn

## 快速开始

```bash
# 安装依赖
yarn install

# 启动 Metro 开发服务器
yarn start

# 构建 & 运行 Android（需连接设备或启动模拟器）
yarn android

# 运行测试
yarn test

# 代码检查
yarn lint
```

## 权限说明

应用运行需要以下权限：

| 权限 | 用途 |
|------|------|
| 无障碍服务 | 捕获触摸事件 & 注入手势（核心依赖） |
| 悬浮窗权限 | 显示全局悬浮控制台 |
| 电池优化豁免 | 后台持续运行 |
| 前台服务 | 保持应用后台存活 |

首次启动时应用会分步引导授权，未授予无障碍服务权限时功能不可用。

## 项目结构

```
AutoClicker/
├── App.tsx                    # RN 应用入口
├── src/
│   ├── components/            # 可复用组件
│   ├── screens/               # 页面组件
│   ├── hooks/                 # 自定义 Hooks（任务管理、权限等）
│   ├── services/              # 服务层（原生模块桥接、日志）
│   ├── store/                 # Zustand 状态管理
│   ├── navigation/            # 导航配置
│   ├── constants/             # 常量（颜色、间距、字体）
│   ├── types/                 # TypeScript 类型定义
│   └── utils/                 # 工具函数（坐标转换、校验等）
├── android/
│   └── app/src/main/java/com/autoclicker/
│       ├── AccessibilityService/   # 无障碍服务（事件捕获）
│       ├── FloatWindow/            # 悬浮窗管理
│       ├── ForegroundService/      # 前台服务
│       ├── GestureInjector/        # 手势注入
│       ├── NativeModules/          # RN 原生模块桥接
│       ├── PermissionManager/      # 权限管理
└──     └── Utils/                  # 工具类（坐标、任务处理等）
```

## 架构概览

**数据流：**

1. **录制** — 用户操作 → 无障碍服务捕获 → 归一化坐标存储 → 生成 JSON 任务 → 持久化
2. **播放** — 选择任务 → 解析 JSON → 坐标适配屏幕 → TaskStepProcessor 处理 → GestureInjector 注入手势 → 更新进度
3. **通信** — Kotlin 通过 DeviceEventManagerModule 向 JS 层发送事件（录制状态、步骤、播放进度等）

**状态管理（Zustand Stores）：**

- `useTaskStore` — 任务列表、当前任务
- `usePermissionStore` — 权限状态
- `useRecordingStore` — 录制状态
- `usePlaybackStore` — 播放状态
- `useCategoryStore` — 分类列表（持久化）
- `useSettingsStore` — 设置项（持久化）

## 相关文档

| 文档 | 说明 |
|------|------|
| [DESIGN_SPEC.md](./DESIGN_SPEC.md) | UI 设计规范 |
| [USER_GUIDE.md](./USER_GUIDE.md) | 用户指南 |

## 许可证

本项目仅供学习和研究使用。
