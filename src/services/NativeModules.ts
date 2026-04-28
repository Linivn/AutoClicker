import {NativeModules, NativeEventEmitter} from 'react-native';
import type {PermissionStatus} from '../types';

interface AutoClickerNativeModule {
  startRecording(): Promise<boolean>;
  stopRecording(): Promise<string>;
  cancelRecording(): Promise<boolean>;
  isRecording(): Promise<boolean>;
  addSwipeStep(
    startX: number,
    startY: number,
    endX: number,
    endY: number,
    duration: number,
  ): Promise<boolean>;
  startPlayback(taskJson: string): Promise<boolean>;
  stopPlayback(): Promise<boolean>;
  pausePlayback(): Promise<boolean>;
  resumePlayback(): Promise<boolean>;
  getPlaybackState(): Promise<string>;
  saveTask(taskJson: string): Promise<string>;
  getTasks(): Promise<string>;
  deleteTask(taskId: string): Promise<boolean>;
  updateFloatWindowVisibility(visible: boolean): Promise<boolean>;
  isFloatWindowVisible(): Promise<boolean>;
  startForegroundService(): Promise<boolean>;
  stopForegroundService(): Promise<boolean>;
  showPointerIndicator(): Promise<boolean>;
  hidePointerIndicator(): Promise<boolean>;
  setFloatWindowOpacity(opacity: number): Promise<boolean>;
  setFloatWindowSize(size: string): Promise<boolean>;
  movePointerTo(x: number, y: number): Promise<boolean>;
  getPointerPosition(): Promise<string>;
  addListener(eventName: string): void;
  removeListeners(count: number): void;
}

interface PermissionManagerNativeModule {
  checkAccessibilityService(): Promise<boolean>;
  checkOverlayPermission(): Promise<boolean>;
  checkBatteryOptimization(): Promise<boolean>;
  getPermissionStatus(): Promise<PermissionStatus>;
  requestAccessibilityService(): Promise<boolean>;
  requestOverlayPermission(): Promise<boolean>;
  requestBatteryOptimization(): Promise<boolean>;
  openAppSettings(): Promise<boolean>;
}

export const AutoClickerModule =
  NativeModules.AutoClickerModule as AutoClickerNativeModule;
export const PermissionManagerModule =
  NativeModules.PermissionManagerModule as PermissionManagerNativeModule;

export const autoClickerEmitter = new NativeEventEmitter(
  NativeModules.AutoClickerModule,
);

export const Events = {
  ON_STEP_RECORDED: 'onStepRecorded',
  ON_RECORDING_STATE_CHANGED: 'onRecordingStateChanged',
  ON_RECORDING_PROGRESS: 'onRecordingProgress',
  ON_RECORDING_COMPLETED: 'onRecordingCompleted',
  ON_PLAYBACK_PROGRESS: 'onPlaybackProgress',
  ON_TASK_SAVED: 'onTaskSaved',
  ON_TASK_CHANGED: 'onTaskChanged',
  ON_SERVICE_INTERRUPTED: 'onServiceInterrupted',
} as const;
