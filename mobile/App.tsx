/**
 * App.tsx — SentinelCare root entry point.
 * Sets up global providers and Buffer polyfill for BLE parsing.
 */
import 'react-native-gesture-handler';
import { Buffer } from 'buffer';
(global as any).Buffer = Buffer;

import React from 'react';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  return <RootNavigator />;
}
