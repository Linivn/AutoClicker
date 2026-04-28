import {create} from 'zustand';
import {persist, createJSONStorage} from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type {Task, PermissionStatus, RecordingState, PlaybackState} from '../types';

interface TaskStore {
  tasks: Task[];
  currentTask: Task | null;
  isLoading: boolean;
  setTasks: (tasks: Task[]) => void;
  setCurrentTask: (task: Task | null) => void;
  addTask: (task: Task) => void;
  updateTask: (task: Task) => void;
  deleteTask: (taskId: string) => void;
  setLoading: (loading: boolean) => void;
}

export const useTaskStore = create<TaskStore>(set => ({
  tasks: [],
  currentTask: null,
  isLoading: false,
  setTasks: tasks => set({tasks}),
  setCurrentTask: currentTask => set({currentTask}),
  addTask: task =>
    set(state => ({
      tasks: [...state.tasks, task],
    })),
  updateTask: task =>
    set(state => ({
      tasks: state.tasks.map(t => (t.taskId === task.taskId ? task : t)),
      currentTask:
        state.currentTask?.taskId === task.taskId ? task : state.currentTask,
    })),
  deleteTask: taskId =>
    set(state => ({
      tasks: state.tasks.filter(t => t.taskId !== taskId),
      currentTask:
        state.currentTask?.taskId === taskId ? null : state.currentTask,
    })),
  setLoading: isLoading => set({isLoading}),
}));

interface PermissionStore {
  status: PermissionStatus;
  setStatus: (status: PermissionStatus) => void;
  checkPermissions: () => Promise<void>;
}

export const usePermissionStore = create<PermissionStore>((set) => ({
  status: {
    accessibility: false,
    overlay: false,
    batteryOptimization: false,
  },
  setStatus: status => set({status}),
  checkPermissions: async () => {
    const {PermissionManagerModule} = await import('../services/NativeModules');
    try {
      const status = await PermissionManagerModule.getPermissionStatus();
      if (typeof status === 'object' && status !== null) {
        const map = status as any;
        set({
          status: {
            accessibility: !!map.accessibility,
            overlay: !!map.overlay,
            batteryOptimization: !!map.batteryOptimization,
          },
        });
      }
    } catch (error) {
      console.error('Failed to check permissions:', error);
    }
  },
}));

interface RecordingStore extends RecordingState {
  setRecording: (recording: boolean) => void;
  setStartTime: (time: number) => void;
  incrementStepCount: () => void;
  reset: () => void;
}

export const useRecordingStore = create<RecordingStore>(set => ({
  isRecording: false,
  startTime: 0,
  stepCount: 0,
  setRecording: isRecording => set({isRecording}),
  setStartTime: startTime => set({startTime}),
  incrementStepCount: () =>
    set(state => ({stepCount: state.stepCount + 1})),
  reset: () =>
    set({
      isRecording: false,
      startTime: 0,
      stepCount: 0,
    }),
}));

interface PlaybackStore extends PlaybackState {
  setPlaying: (playing: boolean) => void;
  setProgress: (current: number, total: number) => void;
  reset: () => void;
}

export const usePlaybackStore = create<PlaybackStore>(set => ({
  isPlaying: false,
  currentStep: 0,
  totalSteps: 0,
  setPlaying: isPlaying => set({isPlaying}),
  setProgress: (currentStep, totalSteps) => set({currentStep, totalSteps}),
  reset: () =>
    set({
      isPlaying: false,
      currentStep: 0,
      totalSteps: 0,
    }),
}));

interface CategoryStore {
  categories: string[];
  setCategories: (categories: string[]) => void;
  addCategory: (category: string) => void;
  removeCategory: (category: string) => void;
  updateCategory: (oldCategory: string, newCategory: string) => void;
}

export const useCategoryStore = create<CategoryStore>()(
  persist(
    (set) => ({
      categories: [],
      setCategories: categories => set({categories}),
      addCategory: category =>
        set(state => ({
          categories: [...state.categories, category],
        })),
      removeCategory: category =>
        set(state => ({
          categories: state.categories.filter(c => c !== category),
        })),
      updateCategory: (oldCategory, newCategory) =>
        set(state => ({
          categories: state.categories.map(c => (c === oldCategory ? newCategory : c)),
        })),
    }),
    {
      name: 'category-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

interface SettingsStore {
  floatWindowOpacity: number;
  floatWindowSize: 'standard' | 'compact';
  floatWindowPosition: 'left' | 'right' | 'center';
  recordingDefaultDelay: number;
  recordingDefaultRepeat: number;
  setFloatWindowOpacity: (opacity: number) => void;
  setFloatWindowSize: (size: 'standard' | 'compact') => void;
  setFloatWindowPosition: (position: 'left' | 'right' | 'center') => void;
  setRecordingDefaultDelay: (delay: number) => void;
  setRecordingDefaultRepeat: (repeat: number) => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      floatWindowOpacity: 0.8,
      floatWindowSize: 'standard' as const,
      floatWindowPosition: 'right' as const,
      recordingDefaultDelay: 0,
      recordingDefaultRepeat: 1,
      setFloatWindowOpacity: floatWindowOpacity => set({floatWindowOpacity}),
      setFloatWindowSize: floatWindowSize => set({floatWindowSize}),
      setFloatWindowPosition: floatWindowPosition => set({floatWindowPosition}),
      setRecordingDefaultDelay: recordingDefaultDelay => set({recordingDefaultDelay}),
      setRecordingDefaultRepeat: recordingDefaultRepeat => set({recordingDefaultRepeat}),
    }),
    {
      name: 'settings-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
