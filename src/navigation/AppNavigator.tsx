import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { NavigationParamList } from '../types';
import HomeScreen from '../screens/HomeScreen';
import TaskDetailScreen from '../screens/TaskDetailScreen';
import CodeEditorScreen from '../screens/CodeEditorScreen';
import SettingsScreen from '../screens/SettingsScreen';
import CategoryManagerScreen from '../screens/CategoryManagerScreen';
import NewTaskScreen from '../screens/NewTaskScreen';
import LogViewerScreen from '../screens/LogViewerScreen';
import { Text, View, StyleSheet } from 'react-native';
import { Colors } from '../constants';

const Stack = createNativeStackNavigator<NavigationParamList>();
const Tab = createBottomTabNavigator();

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  const icons: Record<string, string> = {
    任务: '📋',
    设置: '⚙️',
  };

  return (
    <View style={styles.tabIconContainer}>
      <Text style={[styles.tabIcon, focused && styles.tabIconFocused]}>
        {icons[name] || '●'}
      </Text>
    </View>
  );
}

function HomeTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.gray,
        tabBarStyle: {
          backgroundColor: Colors.cardBackground,
          borderTopColor: Colors.border,
        },
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="Tasks"
        component={HomeScreen}
        options={{
          title: '任务',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="任务" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: '设置',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="设置" focused={focused} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: Colors.cardBackground,
          },
          headerTintColor: Colors.primary,
          headerTitleStyle: {
            fontWeight: '600',
          },
        }}
      >
        <Stack.Screen
          name="Home"
          component={HomeTabs}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="TaskDetail"
          component={TaskDetailScreen}
          options={{ title: '编辑任务' }}
        />
        <Stack.Screen
          name="CodeEditor"
          component={CodeEditorScreen}
          options={{ title: '代码编辑' }}
        />
        <Stack.Screen
          name="CategoryManager"
          component={CategoryManagerScreen}
          options={{
            title: '分类管理',
          }}
        />
        <Stack.Screen
          name="NewTask"
          component={NewTaskScreen}
          options={{ title: '新建任务' }}
        />
        <Stack.Screen
          name="LogViewer"
          component={LogViewerScreen}
          options={{ title: '执行日志' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIcon: {
    fontSize: 20,
    opacity: 0.5,
  },
  tabIconFocused: {
    opacity: 1,
  },
});
