export interface TaskStep {
  id: string;
  type: 'click' | 'swipe' | 'longPress';
  x: number;
  y: number;
  delay: number;
  repeat: number;
  interval: number;
  intervalMode?: 'fixed' | 'random';
  randomMinInterval?: number;
  randomMaxInterval?: number;
  duration: number;
  startX?: number;
  startY?: number;
  endX?: number;
  endY?: number;
  timestamp?: number;
  text?: string;
  offsetMode?: 'fixed' | 'random';
  offsetX?: number;
  offsetY?: number;
  randomMinX?: number;
  randomMaxX?: number;
  randomMinY?: number;
  randomMaxY?: number;
}

export interface Task {
  taskId: string;
  name: string;
  description: string;
  category?: string;
  createdAt: string;
  updatedAt: string;
  screenWidth: number;
  screenHeight: number;
  steps: TaskStep[];
  repeat?: number;
}

export interface PermissionStatus {
  accessibility: boolean;
  overlay: boolean;
  batteryOptimization: boolean;
}

export interface RecordingState {
  isRecording: boolean;
  startTime: number;
  stepCount: number;
}

export interface PlaybackState {
  isPlaying: boolean;
  currentStep: number;
  totalSteps: number;
}

export interface FloatWindowConfig {
  visible: boolean;
  opacity: number;
  size: 'normal' | 'compact';
}

export interface LogEntry {
  id: string;
  taskId: string;
  taskName: string;
  timestamp: number;
  event: 'recording_start' | 'recording_stop' | 'playback_start' | 'playback_stop' | 'playback_pause' | 'playback_resume' | 'step_execute' | 'error';
  stepIndex?: number;
  stepType?: string;
  x?: number;
  y?: number;
  status: 'success' | 'failure' | 'info';
  duration?: number;
  message?: string;
}

export type NavigationParamList = {
  Home: undefined;
  TaskDetail: { taskId: string };
  CodeEditor: { taskId: string };
  Settings: undefined;
  CategoryManager: undefined;
  NewTask: undefined;
  LogViewer: { taskId?: string };
};
