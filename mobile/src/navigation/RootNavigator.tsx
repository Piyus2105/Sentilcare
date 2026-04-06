/**
 * RootNavigator.tsx — Root stack: TabNavigator + ConnectWatch modal screen.
 */
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TabNavigator } from './TabNavigator';
import { ConnectWatchScreen } from '../screens/ConnectWatchScreen';
import { useUserStore } from '../store/userStore';
import { getTheme } from '../theme';

export type RootStackParamList = {
  Main: undefined;
  ConnectWatch: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { theme: themeMode } = useUserStore();
  const theme = getTheme(themeMode);
  const C = theme.colors;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Main" component={TabNavigator} />
        <Stack.Screen
          name="ConnectWatch"
          component={ConnectWatchScreen}
          options={{
            presentation: 'modal',
            headerShown: true,
            headerTitle: 'Connect Watch',
            headerStyle: { backgroundColor: C.surface },
            headerTintColor: C.text,
            headerTitleStyle: { fontWeight: '700' },
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
