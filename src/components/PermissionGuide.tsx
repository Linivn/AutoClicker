import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { usePermission } from '../hooks';
import { Colors, Spacing, FontSize, BorderRadius, Shadow, FontWeight } from '../constants';

export default function PermissionGuide() {
  const {
    status,
    allPermissionsGranted,
    refreshStatus,
    requestAccessibility,
    requestOverlay,
    requestBatteryOptimization,
  } = usePermission();

  useEffect(() => {
    refreshStatus();
  }, [refreshStatus]);

  const PermissionItem = ({
    title,
    description,
    isGranted,
    onRequest,
  }: {
    title: string;
    description: string;
    isGranted: boolean;
    onRequest: () => void;
  }) =>
    (
      <View style={styles.permissionItem}>
        <View style={styles.permissionInfo}>
          <Text style={styles.permissionTitle}>{title}</Text>
          <Text style={styles.permissionDesc}>{description}</Text>
        </View>
        {isGranted ? (
          <View style={styles.grantedBadge}>
            <Text style={styles.grantedText}>已授权</Text>
          </View>
        ) : (
          <TouchableOpacity style={styles.requestButton} onPress={onRequest}>
            <Text style={styles.requestButtonText}>去授权</Text>
          </TouchableOpacity>
        )}
      </View>
    );

  if (allPermissionsGranted) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.icon}>🔑</Text>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>需要授权才能使用</Text>
        </View>
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={refreshStatus}
          activeOpacity={0.7}
        >
          <Text style={styles.refreshButtonText}>刷新状态</Text>
        </TouchableOpacity>
        <Text style={styles.subtitle}>
          AutoClicker需要以下权限来实现自动点击功能
        </Text>
      </View>

      <View style={styles.permissionList}>
        <PermissionItem
          title="无障碍服务"
          description="用于执行自动点击和手势操作"
          isGranted={status.accessibility}
          onRequest={requestAccessibility}
        />
        <PermissionItem
          title="悬浮窗权限"
          description="显示悬浮控制面板"
          isGranted={status.overlay}
          onRequest={requestOverlay}
        />
        <PermissionItem
          title="电池优化豁免"
          description="确保后台长时间运行"
          isGranted={status.batteryOptimization}
          onRequest={requestBatteryOptimization}
        />
      </View>

      <TouchableOpacity
        style={[
          styles.confirmButton,
          !allPermissionsGranted && styles.confirmButtonDisabled,
        ]}
        onPress={() => {
          if (!allPermissionsGranted) {
            Alert.alert('权限未完成', '请确保所有权限都已授权后再继续');
          }
        }}
      >
        <Text
          style={[
            styles.confirmButtonText,
            !allPermissionsGranted && styles.confirmButtonTextDisabled,
          ]}
        >
          {allPermissionsGranted ? '开始使用' : '继续'}
        </Text>
      </TouchableOpacity>

      <Text style={styles.hint}>授权完成后，应用将自动检测并刷新状态</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: Spacing.base,
  },
  header: {
    paddingVertical: Spacing.xxl,
    alignItems: 'center',
  },
  icon: {
    fontSize: 64,
    marginBottom: Spacing.base,
  },
  titleContainer: {
    marginBottom: Spacing.sm,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  refreshButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.base,
  },
  refreshButtonText: {
    color: Colors.textInverse,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  subtitle: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: Spacing.lg,
  },
  permissionList: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.xl,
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
  permissionInfo: {
    flex: 1,
  },
  permissionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xxs,
  },
  permissionDesc: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  grantedBadge: {
    backgroundColor: Colors.success,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  grantedText: {
    color: Colors.textInverse,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  requestButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  requestButtonText: {
    color: Colors.textInverse,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  confirmButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    alignItems: 'center',
    marginTop: Spacing.xl,
    ...Shadow.base,
  },
  confirmButtonDisabled: {
    backgroundColor: Colors.gray400,
  },
  confirmButtonText: {
    color: Colors.textInverse,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
  },
  confirmButtonTextDisabled: {
    color: Colors.gray200,
  },
  hint: {
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginTop: Spacing.base,
  },
});
