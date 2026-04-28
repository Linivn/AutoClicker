import AsyncStorage from '@react-native-async-storage/async-storage';
import type {LogEntry} from '../types';

const LOGS_STORAGE_KEY = 'autoclicker_logs';
const MAX_LOGS = 1000;

class LogService {
  private cache: LogEntry[] | null = null;

  private async ensureCache(): Promise<LogEntry[]> {
    if (this.cache === null) {
      const raw = await AsyncStorage.getItem(LOGS_STORAGE_KEY);
      this.cache = raw ? JSON.parse(raw) : [];
    }
    return this.cache!;
  }

  private async persist(): Promise<void> {
    if (this.cache !== null) {
      await AsyncStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(this.cache));
    }
  }

  async addLog(entry: Omit<LogEntry, 'id' | 'timestamp'>): Promise<void> {
    const logs = await this.ensureCache();
    const newEntry: LogEntry = {
      ...entry,
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      timestamp: Date.now(),
    };
    logs.unshift(newEntry);
    if (logs.length > MAX_LOGS) {
      logs.length = MAX_LOGS;
    }
    await this.persist();
  }

  async getLogs(taskId?: string): Promise<LogEntry[]> {
    const logs = await this.ensureCache();
    if (taskId) {
      return logs.filter(l => l.taskId === taskId);
    }
    return [...logs];
  }

  async clearLogs(taskId?: string): Promise<void> {
    if (taskId) {
      const logs = await this.ensureCache();
      this.cache = logs.filter(l => l.taskId !== taskId);
    } else {
      this.cache = [];
    }
    await this.persist();
  }

  async exportLogs(taskId?: string): Promise<string> {
    const logs = await this.getLogs(taskId);
    return JSON.stringify(logs, null, 2);
  }
}

export const logService = new LogService();
