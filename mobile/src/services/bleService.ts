/**
 * bleService.ts - MOCKED for Expo Go Testing
 * Native BLE is disabled to prevent crashes.
 */

import { State } from 'react-native-ble-plx';
import { parseHeartRate, parseBloodPressure, parseSteps, parseBatteryLevel } from './bleParser';

export const GATT = {
  SERVICES: {
    HEART_RATE: '0000180d-0000-1000-8000-00805f9b34fb',
    BLOOD_PRESSURE: '00001810-0000-1000-8000-00805f9b34fb',
    BATTERY: '0000180f-0000-1000-8000-00805f9b34fb',
    RSC: '00001814-0000-1000-8000-00805f9b34fb',
  },
  CHARACTERISTICS: {
    HEART_RATE_MEASUREMENT: '00002a37-0000-1000-8000-00805f9b34fb',
    BLOOD_PRESSURE_MEASUREMENT: '00002a35-0000-1000-8000-00805f9b34fb',
    RSC_MEASUREMENT: '00002a53-0000-1000-8000-00805f9b34fb',
    BATTERY_LEVEL: '00002a19-0000-1000-8000-00805f9b34fb',
  },
};

// export const bleManager = new BleManager(); // DISABLED
export const bleManager = null;

export { requestBLEPermissions as requestPermissions } from './blePermissions';

export function scanForDevices(onDeviceFound: any, timeoutMs = 15000): any {
  console.log('[BLE] Scan disabled (Mock Mode)');
  return () => {};
}

export async function connectToDevice(deviceId: string): Promise<any> {
  console.log('[BLE] Connect disabled (Mock Mode)');
  return {};
}

export function subscribeToHeartRate(device: any, onData: any): any {
  return { remove: () => {} };
}

export function subscribeToBloodPressure(device: any, onData: any): any {
  return { remove: () => {} };
}

export async function readBatteryLevel(device: any): Promise<number> {
  return 100;
}

export async function readDeviceInfo(device: any): Promise<any> {
  return { manufacturer: 'Mock', model: 'Simulator' };
}

export function subscribeToSteps(device: any, onData: any): any {
  return { remove: () => {} };
}

export function handleDisconnection(device: any, onReconnect: any, onFailed: any): any {
  return { remove: () => {} };
}

export async function disconnectDevice(deviceId: string): Promise<void> {}

export function onBLEStateChange(callback: (state: State) => void): any {
  return { remove: () => {} };
}
