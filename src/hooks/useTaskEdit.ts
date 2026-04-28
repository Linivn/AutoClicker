import { useState, useCallback, useEffect } from 'react';
import { useTask } from './useTask';
import type { Task, TaskStep } from '../types';

export function useTaskEdit(taskId: string) {
  const { tasks, saveTask, removeTask } = useTask();
  const [task, setTask] = useState<Task | null>(null);
  const [originalTask, setOriginalTask] = useState<Task | null>(null);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    const foundTask = tasks.find(t => t.taskId === taskId);
    if (foundTask) {
      setTask(foundTask);
      setOriginalTask(foundTask);
    }
  }, [taskId, tasks]);

  const updateTask = useCallback((updates: Partial<Task>) => {
    setTask(prev => {
      if (!prev) return prev;
      return { ...prev, ...updates };
    });
  }, []);

  const startEdit = useCallback(() => {
    setEditMode(true);
  }, []);

  const cancelEdit = useCallback(() => {
    if (originalTask) {
      setTask(originalTask);
    }
    setEditMode(false);
  }, [originalTask]);

  const handleSave = useCallback(async () => {
    if (!task) return;
    try {
      await saveTask(task);
      setEditMode(false);
    } catch {
      throw new Error('保存失败');
    }
  }, [task, saveTask]);

  const handleUpdateStep = useCallback(
    async (updatedStep: TaskStep) => {
      if (!task) return;
      const existingStepIndex = task.steps.findIndex(
        s => s.id === updatedStep.id,
      );
      let newSteps;
      if (existingStepIndex >= 0) {
        newSteps = task.steps.map(s =>
          s.id === updatedStep.id ? updatedStep : s,
        );
      } else {
        newSteps = [...task.steps, updatedStep];
      }
      const updatedTask = {
        ...task,
        steps: newSteps,
        updatedAt: Date.now().toString(),
      };
      setTask(updatedTask);
      try {
        await saveTask(updatedTask);
      } catch (error) {
        console.error('Failed to save task:', error);
      }
      return updatedTask;
    },
    [task, saveTask],
  );

  const handleDeleteStep = useCallback(
    (stepId: string) => {
      if (!task) return;
      const newSteps = task.steps.filter(s => s.id !== stepId);
      setTask({
        ...task,
        steps: newSteps,
        updatedAt: Date.now().toString(),
      });
    },
    [task],
  );

  const handleMoveStep = useCallback(
    (index: number, direction: 'up' | 'down') => {
      if (!task) return;
      const newSteps = [...task.steps];
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= newSteps.length) return;
      [newSteps[index], newSteps[targetIndex]] = [
        newSteps[targetIndex],
        newSteps[index],
      ];
      setTask({
        ...task,
        steps: newSteps,
        updatedAt: Date.now().toString(),
      });
    },
    [task],
  );

  return {
    task,
    editMode,
    updateTask,
    startEdit,
    cancelEdit,
    handleSave,
    handleUpdateStep,
    handleDeleteStep,
    handleMoveStep,
    removeTask,
  };
}
