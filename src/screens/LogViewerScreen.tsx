import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
  Alert,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useRoute} from '@react-navigation/native';
import {logService} from '../services/LogService';
import {Colors, Spacing, FontSize, BorderRadius, Shadow, FontWeight} from '../constants';
import {formatTimestamp} from '../utils/timeFormat';
import type {LogEntry} from '../types';

export default function LogViewerScreen() {
  const route = useRoute<any>();
  const taskId = route.params?.taskId;
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [filter, setFilter] = useState<string>('all');

  const loadLogs = useCallback(async () => {
    const data = await logService.getLogs(taskId);
    setLogs(data);
  }, [taskId]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const filteredLogs =
    filter === 'all'
      ? logs
      : logs.filter(l => l.event === filter);

  const handleExport = async () => {
    try {
      const json = await logService.exportLogs(taskId);
      await Share.share({
        message: json,
        title: 'AutoClicker 日志',
      });
    } catch (e) {
      Alert.alert('导出失败', `无法导出日志文件: ${e}`);
    }
  };

  const handleClear = () => {
    Alert.alert('清除日志', '确定要清除所有日志吗？此操作不可撤销。', [
      {text: '取消', style: 'cancel'},
      {
        text: '确定',
        style: 'destructive',
        onPress: async () => {
          await logService.clearLogs(taskId);
          setLogs([]);
        },
      },
    ]);
  };

  const getEventLabel = (event: LogEntry['event']) => {
    const map: Record<string, string> = {
      recording_start: '录制开始',
      recording_stop: '录制停止',
      playback_start: '回放开始',
      playback_stop: '回放停止',
      playback_pause: '回放暂停',
      playback_resume: '回放继续',
      step_execute: '步骤执行',
      error: '错误',
    };
    return map[event] || event;
  };

  const getStatusColor = (status: LogEntry['status']) => {
    switch (status) {
      case 'success':
        return Colors.success;
      case 'failure':
        return Colors.danger;
      case 'info':
        return Colors.primary;
    }
  };

  const filterOptions = [
    {label: '全部', value: 'all'},
    {label: '录制', value: 'recording_start'},
    {label: '回放', value: 'playback_start'},
    {label: '步骤', value: 'step_execute'},
    {label: '错误', value: 'error'},
  ];

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.toolbar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {filterOptions.map(opt => (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.filterChip,
                filter === opt.value && styles.filterChipActive,
              ]}
              onPress={() => setFilter(opt.value)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  filter === opt.value && styles.filterChipTextActive,
                ]}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <View style={styles.toolbarActions}>
          <TouchableOpacity style={styles.toolbarBtn} onPress={handleExport}>
            <Text style={styles.toolbarBtnText}>导出</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.toolbarBtn, styles.toolbarBtnDanger]} onPress={handleClear}>
            <Text style={[styles.toolbarBtnText, styles.toolbarBtnTextDanger]}>清除</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {filteredLogs.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>暂无日志记录</Text>
          </View>
        ) : (
          filteredLogs.map(log => (
            <View key={log.id} style={styles.logCard}>
              <View style={styles.logHeader}>
                <View style={[styles.eventBadge, {backgroundColor: getStatusColor(log.status)}]}>
                  <Text style={styles.eventBadgeText}>
                    {getEventLabel(log.event)}
                  </Text>
                </View>
                <Text style={styles.logTime}>
                  {formatTimestamp(log.timestamp)}
                </Text>
              </View>
              <Text style={styles.logTaskName}>{log.taskName}</Text>
              {log.stepIndex !== undefined && (
                <Text style={styles.logDetail}>
                  步骤 #{log.stepIndex + 1}
                  {log.stepType ? ` (${log.stepType})` : ''}
                  {log.x !== undefined && log.y !== undefined
                    ? ` 坐标:(${log.x.toFixed(3)}, ${log.y.toFixed(3)})`
                    : ''}
                </Text>
              )}
              {log.duration !== undefined && (
                <Text style={styles.logDetail}>耗时: {log.duration}ms</Text>
              )}
              {log.message && (
                <Text style={styles.logMessage}>{log.message}</Text>
              )}
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  toolbarActions: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  toolbarBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
  },
  toolbarBtnDanger: {
    backgroundColor: Colors.dangerLight,
  },
  toolbarBtnText: {
    fontSize: FontSize.sm,
    color: Colors.textInverse,
    fontWeight: FontWeight.medium,
  },
  toolbarBtnTextDanger: {
    color: Colors.danger,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.cardBackground,
    marginRight: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterChipText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  filterChipTextActive: {
    color: Colors.textInverse,
    fontWeight: FontWeight.medium,
  },
  scrollView: {
    flex: 1,
    padding: Spacing.base,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxl,
  },
  emptyText: {
    fontSize: FontSize.md,
    color: Colors.textTertiary,
  },
  logCard: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.md,
    padding: Spacing.base,
    marginBottom: Spacing.sm,
    ...Shadow.base,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  eventBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  eventBadgeText: {
    fontSize: FontSize.xs,
    color: Colors.textInverse,
    fontWeight: FontWeight.medium,
  },
  logTime: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
  },
  logTaskName: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontWeight: FontWeight.medium,
    marginBottom: Spacing.xxs,
  },
  logDetail: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  logMessage: {
    fontSize: FontSize.sm,
    color: Colors.danger,
    marginTop: Spacing.xxs,
  },
});
