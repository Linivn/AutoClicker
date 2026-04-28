import { useCallback, useEffect, useRef } from 'react';
import { useTaskStore, useRecordingStore, usePlaybackStore } from '../store';
import {
  AutoClickerModule,
  autoClickerEmitter,
  Events,
} from '../services/NativeModules';
import { logService } from '../services/LogService';
import type { Task } from '../types';

/**
 * 防抖函数
 * @param func 需要防抖的函数
 * @param wait 等待时间（毫秒）
 * @returns 防抖处理后的函数
 */
function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
): (...args: Parameters<T>) => void {
  let timeoutId: any = null;
  return (...args: Parameters<T>) => {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), wait);
  };
}

/**
 * 任务管理Hook
 * 
 * 提供任务的加载、保存、删除等功能
 * 支持任务列表的自动同步和防抖处理
 */
export function useTask() {
  const {
    tasks,
    currentTask,
    isLoading,
    setTasks,
    setCurrentTask,
    updateTask,
    deleteTask,
    setLoading,
  } = useTaskStore();
  
  /** 用于存储loadTasks函数的引用，避免防抖函数中的闭包问题 */
  const loadTasksRef = useRef<() => Promise<void>>(null);

  /**
   * 加载任务列表
   * @returns Promise
   */
  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const tasksJson = await AutoClickerModule.getTasks();
      const parsedTasks = JSON.parse(tasksJson) as Task[];
      // 按更新时间排序，最新的在最上面
      const sortedTasks = parsedTasks.sort((a, b) => {
        const timeA = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
        const timeB = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
        return timeB - timeA;
      });
      setTasks(sortedTasks);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    } finally {
      setLoading(false);
    }
  }, [setTasks, setLoading]);

  // 防抖版本的loadTasks
  useEffect(() => {
    loadTasksRef.current = loadTasks;
  }, [loadTasks]);

  /** 防抖处理的loadTasks函数，避免频繁加载 */
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedLoadTasks = useCallback(
    debounce(() => loadTasksRef.current?.(), 300),
    [],
  );

  /**
   * 保存任务
   * @param task 任务对象
   * @returns Promise
   */
  const saveTask = useCallback(
    async (task: Task) => {
      try {
        await AutoClickerModule.saveTask(JSON.stringify(task));
        updateTask(task);
      } catch (error) {
        console.error('Failed to save task:', error);
        throw error;
      }
    },
    [updateTask],
  );

  /**
   * 删除任务
   * @param taskId 任务ID
   * @returns Promise
   */
  const removeTask = useCallback(
    async (taskId: string) => {
      try {
        await AutoClickerModule.deleteTask(taskId);
        deleteTask(taskId);
      } catch (error) {
        console.error('Failed to delete task:', error);
        throw error;
      }
    },
    [deleteTask],
  );

  /**
   * 根据ID获取任务
   * @param taskId 任务ID
   * @returns 任务对象或null
   */
  const getTaskById = useCallback(
    (taskId: string) => {
      return tasks.find(t => t.taskId === taskId) || null;
    },
    [tasks],
  );

  const playbackTaskRef = useRef<Task | null>(null);

  useEffect(() => {
    loadTasks();

    const subs = [
      autoClickerEmitter.addListener(
        Events.ON_TASK_CHANGED,
        () => {
          debouncedLoadTasks();
        },
      ),
      autoClickerEmitter.addListener(
        Events.ON_RECORDING_STATE_CHANGED,
        (recording: boolean) => {
          logService.addLog({
            taskId: '',
            taskName: '',
            event: recording ? 'recording_start' : 'recording_stop',
            status: 'info',
          });
        },
      ),
      autoClickerEmitter.addListener(
        Events.ON_RECORDING_COMPLETED,
        (taskJson: string) => {
          if (!taskJson || taskJson === 'null' || taskJson === 'undefined') return;
          try {
            const task = JSON.parse(taskJson) as Task;
            logService.addLog({
              taskId: task.taskId,
              taskName: task.name,
              event: 'recording_stop',
              status: 'success',
              duration: task.steps?.length ?? 0,
            });
          } catch {}
        },
      ),
      autoClickerEmitter.addListener(
        Events.ON_PLAYBACK_PROGRESS,
        (progress: { current: number; total: number }) => {
          const task = playbackTaskRef.current;
          if (progress.current === 1 && progress.total > 0) {
            logService.addLog({
              taskId: task?.taskId ?? '',
              taskName: task?.name ?? '',
              event: 'playback_start',
              status: 'info',
              stepIndex: 0,
              stepType: task?.steps?.[0]?.type,
              x: task?.steps?.[0]?.x,
              y: task?.steps?.[0]?.y,
            });
          }
          if (progress.current >= progress.total && progress.total > 0) {
            logService.addLog({
              taskId: task?.taskId ?? '',
              taskName: task?.name ?? '',
              event: 'playback_stop',
              status: 'success',
            });
            playbackTaskRef.current = null;
          }
          if (task && progress.current > 0 && progress.current <= task.steps.length) {
            const stepIdx = (progress.current - 1) % task.steps.length;
            const step = task.steps[stepIdx];
            if (step) {
              logService.addLog({
                taskId: task.taskId,
                taskName: task.name,
                event: 'step_execute',
                stepIndex: stepIdx,
                stepType: step.type,
                x: step.x,
                y: step.y,
                status: 'info',
              });
            }
          }
        },
      ),
      autoClickerEmitter.addListener(
        Events.ON_SERVICE_INTERRUPTED,
        () => {
          logService.addLog({
            taskId: '',
            taskName: '',
            event: 'error',
            status: 'failure',
            message: '无障碍服务被中断',
          });
        },
      ),
    ];

    return () => subs.forEach(s => s.remove());
  }, [loadTasks, debouncedLoadTasks]);

  return {
    tasks,
    currentTask,
    isLoading,
    loadTasks,
    saveTask,
    removeTask,
    getTaskById,
    setCurrentTask,
  };
}

/**
 * 录制管理Hook
 * 
 * 提供录制的开始、停止等功能
 * 监听录制进度和步骤计数
 */
export function useRecording() {
  const {
    isRecording,
    startTime,
    stepCount,
    setRecording,
    setStartTime,
    incrementStepCount,
    reset,
  } = useRecordingStore();

  /**
   * 开始录制
   * @returns Promise
   */
  const startRecording = useCallback(async () => {
    try {
      await AutoClickerModule.startRecording();
      setRecording(true);
      setStartTime(Date.now());
      logService.addLog({
        taskId: '',
        taskName: '',
        event: 'recording_start',
        status: 'info',
      });
    } catch (error) {
      console.error('Failed to start recording:', error);
      logService.addLog({
        taskId: '',
        taskName: '',
        event: 'error',
        status: 'failure',
        message: String(error),
      });
      throw error;
    }
  }, [setRecording, setStartTime]);

  /**
   * 停止录制
   * @returns Promise<Task> 录制的任务对象
   */
  const stopRecording = useCallback(async () => {
    try {
      const taskJson = await AutoClickerModule.stopRecording();
      const task = JSON.parse(taskJson) as Task;
      logService.addLog({
        taskId: task.taskId,
        taskName: task.name,
        event: 'recording_stop',
        status: 'success',
        duration: Date.now() - startTime,
      });
      reset();
      return task;
    } catch (error) {
      console.error('Failed to stop recording:', error);
      logService.addLog({
        taskId: '',
        taskName: '',
        event: 'error',
        status: 'failure',
        message: String(error),
      });
      throw error;
    }
  }, [reset, startTime]);

  const addSwipeStep = useCallback(
    async (
      startX: number,
      startY: number,
      endX: number,
      endY: number,
      duration: number = 500,
    ) => {
      try {
        await AutoClickerModule.addSwipeStep(startX, startY, endX, endY, duration);
        incrementStepCount();
      } catch (error) {
        console.error('Failed to add swipe step:', error);
        throw error;
      }
    },
    [incrementStepCount],
  );

  useEffect(() => {
    // 监听步骤录制事件
    const subscription = autoClickerEmitter.addListener(
      Events.ON_STEP_RECORDED,
      () => {
        incrementStepCount();
      },
    );

    return () => {
      subscription.remove();
    };
  }, [incrementStepCount]);

  return {
    isRecording,
    startTime,
    stepCount,
    startRecording,
    stopRecording,
    addSwipeStep,
  };
}

/**
 * 播放管理Hook
 * 
 * 提供任务播放的开始、停止等功能
 * 处理播放进度的更新和防抖
 */
export function usePlayback() {
  const { isPlaying, currentStep, totalSteps, setPlaying, setProgress, reset } =
    usePlaybackStore();
  
  /** 用于存储播放进度，避免重复更新 */
  const progressRef = useRef<{ current: number; total: number }>({
    current: 0,
    total: 0,
  });

  const playbackTaskRef = useRef<Task | null>(null);

  /**
   * 开始播放任务
   * @param task 任务对象
   * @returns Promise
   */
  const startPlayback = useCallback(
    async (task: Task) => {
      try {
        setPlaying(true);
        setProgress(0, task.steps.length);
        progressRef.current = { current: 0, total: task.steps.length };
        playbackTaskRef.current = task;
        await AutoClickerModule.startPlayback(JSON.stringify(task));
        logService.addLog({
          taskId: task.taskId,
          taskName: task.name,
          event: 'playback_start',
          status: 'info',
        });
      } catch (error) {
        console.error('Failed to start playback:', error);
        logService.addLog({
          taskId: task.taskId,
          taskName: task.name,
          event: 'error',
          status: 'failure',
          message: String(error),
        });
        playbackTaskRef.current = null;
        throw error;
      }
    },
    [setPlaying, setProgress],
  );

  /**
   * 停止播放
   * @returns Promise
   */
  const stopPlayback = useCallback(async () => {
    try {
      await AutoClickerModule.stopPlayback();
      logService.addLog({
        taskId: '',
        taskName: '',
        event: 'playback_stop',
        status: 'success',
      });
      reset();
      progressRef.current = { current: 0, total: 0 };
    } catch (error) {
      console.error('Failed to stop playback:', error);
      logService.addLog({
        taskId: '',
        taskName: '',
        event: 'error',
        status: 'failure',
        message: String(error),
      });
      throw error;
    }
  }, [reset]);

  /** 防抖处理进度更新，避免频繁更新状态 */
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedSetProgress = useCallback(
    debounce((current: number, total: number) => {
      setProgress(current, total);
      if (current >= total) {
        reset();
        progressRef.current = { current: 0, total: 0 };
      }
    }, 50),
    [setProgress, reset],
  );

  useEffect(() => {
    // 监听播放进度事件
    const subscription = autoClickerEmitter.addListener(
      Events.ON_PLAYBACK_PROGRESS,
      (progress: { current: number; total: number }) => {
        // 避免重复更新
        if (
          progress.current !== progressRef.current.current ||
          progress.total !== progressRef.current.total
        ) {
          progressRef.current = progress;
          debouncedSetProgress(progress.current, progress.total);
        }
      },
    );

    return () => {
      subscription.remove();
    };
  }, [debouncedSetProgress]);

  return {
    isPlaying,
    currentStep,
    totalSteps,
    startPlayback,
    stopPlayback,
    reset,
  };
}
