/**
 * TabNavigator.tsx — Bottom tab navigation with 5 main tabs.
 */
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { DashboardScreen } from '../screens/DashboardScreen';
import { VitalsHistoryScreen } from '../screens/VitalsHistoryScreen';
import { AIRiskScreen } from '../screens/AIRiskScreen';
import { EmergencyContactsScreen } from '../screens/EmergencyContactsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { useUserStore } from '../store/userStore';
import { getTheme } from '../theme';

const Tab = createBottomTabNavigator();

const TAB_ICONS: Record<string, string> = {
  Dashboard: '🏠',
  History: '📊',
  'AI Risk': '🤖',
  Contacts: '👥',
  Profile: '👤',
};

export function TabNavigator() {
  const { theme: themeMode } = useUserStore();
  const theme = getTheme(themeMode);
  const C = theme.colors;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: C.surface,
          borderTopColor: C.separator,
          borderTopWidth: 1,
          paddingBottom: 8,
          paddingTop: 8,
          height: 68,
        },
        tabBarActiveTintColor: theme.accent,
        tabBarInactiveTintColor: C.textMuted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600', marginTop: 2 },
        tabBarIcon: ({ focused }) => (
          <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.5 }}>
            {TAB_ICONS[route.name] ?? '○'}
          </Text>
        ),
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="History" component={VitalsHistoryScreen} />
      <Tab.Screen name="AI Risk" component={AIRiskScreen} />
      <Tab.Screen name="Contacts" component={EmergencyContactsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
