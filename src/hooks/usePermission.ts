import {useEffect, useCallback} from 'react';
import {AppState} from 'react-native';
import {usePermissionStore} from '../store';
import {PermissionManagerModule} from '../services/NativeModules';

export function usePermission() {
  const {status, checkPermissions} = usePermissionStore();

  const refreshStatus = useCallback(async () => {
    await checkPermissions();
  }, [checkPermissions]);

  useEffect(() => {
    // 应用启动时检查权限状态
    refreshStatus();
    
    // 监听应用回到前台时检查权限状态
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        refreshStatus();
      }
    });
    
    return () => {
      subscription.remove();
    };
  }, [refreshStatus]);

  const requestAccessibility = useCallback(async () => {
    try {
      await PermissionManagerModule.requestAccessibilityService();
      // 立即刷新权限状态
      await refreshStatus();
    } catch (error) {
      console.error('Failed to request accessibility:', error);
    }
  }, [refreshStatus]);

  const requestOverlay = useCallback(async () => {
    try {
      await PermissionManagerModule.requestOverlayPermission();
      // 立即刷新权限状态
      await refreshStatus();
    } catch (error) {
      console.error('Failed to request overlay:', error);
    }
  }, [refreshStatus]);

  const requestBatteryOptimization = useCallback(async () => {
    try {
      await PermissionManagerModule.requestBatteryOptimization();
      // 立即刷新权限状态
      await refreshStatus();
    } catch (error) {
      console.error('Failed to request battery optimization:', error);
    }
  }, [refreshStatus]);

  const requestAllPermissions = useCallback(async () => {
    await requestAccessibility();
    await requestOverlay();
    await requestBatteryOptimization();
  }, [requestAccessibility, requestOverlay, requestBatteryOptimization]);

  const allPermissionsGranted =
    status.accessibility && status.overlay && status.batteryOptimization;

  return {
    status,
    allPermissionsGranted,
    refreshStatus,
    requestAccessibility,
    requestOverlay,
    requestBatteryOptimization,
    requestAllPermissions,
  };
}
