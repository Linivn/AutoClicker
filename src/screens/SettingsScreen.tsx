import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePermission } from '../hooks';
import { useSettingsStore } from '../store';
import { AutoClickerModule } from '../services/NativeModules';
import { Colors, Spacing, FontSize, BorderRadius, Shadow, FontWeight } from '../constants';

type TabKey = 'permissions' | 'floatWindow' | 'recording' | 'about';

export default function SettingsScreen() {
  const { status } = usePermission();
  const {
    floatWindowOpacity,
    floatWindowSize,
    floatWindowPosition,
    recordingDefaultDelay,
    recordingDefaultRepeat,
    setFloatWindowOpacity,
    setFloatWindowSize,
    setFloatWindowPosition,
    setRecordingDefaultDelay,
    setRecordingDefaultRepeat,
  } = useSettingsStore();

  const [activeTab, setActiveTab] = useState<TabKey>('permissions');

  const handleOpacityChange = useCallback(
    (value: number) => {
      setFloatWindowOpacity(value);
      AutoClickerModule.setFloatWindowOpacity(value).catch(() => {});
    },
    [setFloatWindowOpacity],
  );

  const handleSizeChange = useCallback(
    (value: 'standard' | 'compact') => {
      setFloatWindowSize(value);
      AutoClickerModule.setFloatWindowSize(value).catch(() => {});
    },
    [setFloatWindowSize],
  );

  const renderPermissionItem = (
    label: string,
    key: 'accessibility' | 'overlay' | 'batteryOptimization',
    description: string,
    isLast: boolean = false,
  ) => (
    <View style={[styles.permissionItem, isLast && styles.permissionItemLast]}>
      <View style={styles.permissionInfo}>
        <Text style={styles.permissionLabel}>{label}</Text>
        <Text style={styles.permissionDesc}>{description}</Text>
      </View>
      <View
        style={[
          styles.statusBadge,
          status[key] ? styles.statusGranted : styles.statusDenied,
        ]}
      >
        <Text
          style={[
            styles.statusText,
            status[key] ? styles.statusTextGranted : styles.statusTextDenied,
          ]}
        >
          {status[key] ? '已授权' : '未授权'}
        </Text>
      </View>
    </View>
  );

  const renderSelectOption = <T extends string>(
    options: { label: string; value: T }[],
    currentValue: T,
    onSelect: (value: T) => void,
  ) => (
    <View style={styles.optionRow}>
      {options.map(opt => (
        <TouchableOpacity
          key={opt.value}
          style={[
            styles.optionChip,
            currentValue === opt.value && styles.optionChipActive,
          ]}
          onPress={() => onSelect(opt.value)}
        >
          <Text
            style={[
              styles.optionChipText,
              currentValue === opt.value && styles.optionChipTextActive,
            ]}
          >
            {opt.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'permissions', label: '权限与说明' },
    { key: 'floatWindow', label: '悬浮窗' },
    { key: 'recording', label: '录制' },
    { key: 'about', label: '关于' },
  ];

  const renderPermissionsTab = () => (
    <>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>权限状态</Text>
        <View style={styles.card}>
          {renderPermissionItem(
            '无障碍服务',
            'accessibility',
            '用于执行自动点击和手势操作',
          )}
          {renderPermissionItem('悬浮窗权限', 'overlay', '显示悬浮控制面板')}
          {renderPermissionItem(
            '电池优化豁免',
            'batteryOptimization',
            '确保后台长时间运行',
            true,
          )}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>使用说明</Text>
        <View style={styles.card}>
          <View style={styles.instructionItem}>
            <View style={styles.instructionNumber}>
              <Text style={styles.instructionNumberText}>1</Text>
            </View>
            <View style={styles.instructionContent}>
              <Text style={styles.instructionTitle}>授权权限</Text>
              <Text style={styles.instructionDesc}>
                首次使用需要授权无障碍服务、悬浮窗和电池优化权限
              </Text>
            </View>
          </View>
          <View style={styles.instructionItem}>
            <View style={styles.instructionNumber}>
              <Text style={styles.instructionNumberText}>2</Text>
            </View>
            <View style={styles.instructionContent}>
              <Text style={styles.instructionTitle}>录制任务</Text>
              <Text style={styles.instructionDesc}>
                点击悬浮窗录制按钮开始录制操作
              </Text>
            </View>
          </View>
          <View style={[styles.instructionItem, styles.instructionItemLast]}>
            <View style={styles.instructionNumber}>
              <Text style={styles.instructionNumberText}>3</Text>
            </View>
            <View style={styles.instructionContent}>
              <Text style={styles.instructionTitle}>回放任务</Text>
              <Text style={styles.instructionDesc}>
                在悬浮窗选择任务并点击播放按钮
              </Text>
            </View>
          </View>
        </View>
      </View>
    </>
  );

  const renderFloatWindowTab = () => {
    const opacityOptions = [
      { label: '20%', value: 0.2 },
      { label: '40%', value: 0.4 },
      { label: '60%', value: 0.6 },
      { label: '80%', value: 0.8 },
      { label: '100%', value: 1.0 },
    ];
    const sizeOptions = [
      { label: '标准', value: 'standard' as const },
      { label: '紧凑', value: 'compact' as const },
    ];
    const positionOptions = [
      { label: '左侧', value: 'left' as const },
      { label: '居中', value: 'center' as const },
      { label: '右侧', value: 'right' as const },
    ];

    return (
      <View style={styles.section}>
        <View style={styles.card}>
          <View style={[styles.settingItem, styles.settingItemFirst]}>
            <Text style={styles.settingLabel}>透明度</Text>
            <View style={styles.optionRow}>
              {opacityOptions.map(opt => (
                <TouchableOpacity
                  key={opt.label}
                  style={[
                    styles.optionChip,
                    floatWindowOpacity === opt.value && styles.optionChipActive,
                  ]}
                  onPress={() => handleOpacityChange(opt.value)}
                >
                  <Text
                    style={[
                      styles.optionChipText,
                      floatWindowOpacity === opt.value && styles.optionChipTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>大小</Text>
            {renderSelectOption(sizeOptions, floatWindowSize, handleSizeChange)}
          </View>
          <View style={[styles.settingItem, styles.settingItemLast]}>
            <Text style={styles.settingLabel}>位置偏好</Text>
            {renderSelectOption(positionOptions, floatWindowPosition, setFloatWindowPosition)}
          </View>
        </View>
      </View>
    );
  };

  const renderRecordingTab = () => {
    const delayOptions = [
      { label: '无延迟', value: 0 },
      { label: '100ms', value: 100 },
      { label: '300ms', value: 300 },
      { label: '500ms', value: 500 },
      { label: '1000ms', value: 1000 },
    ];
    const repeatOptions = [
      { label: '1次', value: 1 },
      { label: '2次', value: 2 },
      { label: '3次', value: 3 },
      { label: '5次', value: 5 },
      { label: '10次', value: 10 },
    ];

    return (
      <View style={styles.section}>
        <View style={styles.card}>
          <View style={[styles.settingItem, styles.settingItemFirst]}>
            <Text style={styles.settingLabel}>默认延迟</Text>
            <View style={styles.optionRow}>
              {delayOptions.map(opt => (
                <TouchableOpacity
                  key={opt.label}
                  style={[
                    styles.optionChip,
                    recordingDefaultDelay === opt.value && styles.optionChipActive,
                  ]}
                  onPress={() => setRecordingDefaultDelay(opt.value)}
                >
                  <Text
                    style={[
                      styles.optionChipText,
                      recordingDefaultDelay === opt.value && styles.optionChipTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View style={[styles.settingItem, styles.settingItemLast]}>
            <Text style={styles.settingLabel}>默认点击次数</Text>
            <View style={styles.optionRow}>
              {repeatOptions.map(opt => (
                <TouchableOpacity
                  key={opt.label}
                  style={[
                    styles.optionChip,
                    recordingDefaultRepeat === opt.value && styles.optionChipActive,
                  ]}
                  onPress={() => setRecordingDefaultRepeat(opt.value)}
                >
                  <Text
                    style={[
                      styles.optionChipText,
                      recordingDefaultRepeat === opt.value && styles.optionChipTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderAboutTab = () => (
    <>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>关于</Text>
        <View style={styles.card}>
          <View style={styles.aboutItem}>
            <Text style={styles.aboutLabel}>应用名称</Text>
            <Text style={styles.aboutValue}>AutoClicker</Text>
          </View>
          <View style={styles.aboutItem}>
            <Text style={styles.aboutLabel}>版本</Text>
            <Text style={styles.aboutValue}>1.0.0</Text>
          </View>
          <View style={[styles.aboutItem, styles.aboutItemLast]}>
            <Text style={styles.aboutLabel}>平台</Text>
            <Text style={styles.aboutValue}>Android (API 24+)</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>合规声明</Text>
        <View style={styles.disclaimerCard}>
          <Text style={styles.disclaimerText}>
            本应用仅限个人调试与无障碍辅助使用，请勿用于任何商业用途或违法活动。
          </Text>
          <Text style={styles.disclaimerSubtext}>
            使用本应用即表示您同意承担相应责任。
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>© 2026 AutoClicker</Text>
      </View>
    </>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.tabBar}>
        {tabs.map(tab => (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.tab,
              activeTab === tab.key && styles.tabActive,
            ]}
            onPress={() => setActiveTab(tab.key)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab.key && styles.tabTextActive,
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {activeTab === 'permissions' && renderPermissionsTab()}
        {activeTab === 'floatWindow' && renderFloatWindowTab()}
        {activeTab === 'recording' && renderRecordingTab()}
        {activeTab === 'about' && renderAboutTab()}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.cardBackground,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: Colors.primary,
  },
  tabText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  tabTextActive: {
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    padding: Spacing.base,
  },
  sectionTitle: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    ...Shadow.base,
  },
  permissionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  permissionItemLast: {
    borderBottomWidth: 0,
  },
  permissionInfo: {
    flex: 1,
  },
  permissionLabel: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.xxs,
  },
  permissionDesc: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  statusGranted: {
    backgroundColor: Colors.successLight,
  },
  statusDenied: {
    backgroundColor: Colors.dangerLight,
  },
  statusText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  statusTextGranted: {
    color: Colors.success,
  },
  statusTextDenied: {
    color: Colors.danger,
  },
  settingItem: {
    padding: Spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  settingItemFirst: {
    paddingTop: Spacing.base,
  },
  settingItemLast: {
    borderBottomWidth: 0,
  },
  settingLabel: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  optionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  optionChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  optionChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  optionChipText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  optionChipTextActive: {
    color: Colors.textInverse,
    fontWeight: FontWeight.medium,
  },
  aboutItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: Spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  aboutItemLast: {
    borderBottomWidth: 0,
  },
  aboutLabel: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  aboutValue: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontWeight: FontWeight.medium,
  },
  disclaimerCard: {
    backgroundColor: Colors.warningLight,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    borderLeftWidth: 4,
    borderLeftColor: Colors.warning,
  },
  disclaimerText: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontWeight: FontWeight.medium,
    marginBottom: Spacing.xs,
    lineHeight: FontSize.md * 1.4,
  },
  disclaimerSubtext: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: FontSize.sm * 1.4,
  },
  instructionItem: {
    flexDirection: 'row',
    padding: Spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  instructionItemLast: {
    borderBottomWidth: 0,
  },
  instructionNumber: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  instructionNumberText: {
    color: Colors.textInverse,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  instructionContent: {
    flex: 1,
  },
  instructionTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xxs,
  },
  instructionDesc: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: FontSize.sm * 1.4,
  },
  footer: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  footerText: {
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
  },
});
