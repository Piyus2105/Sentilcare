/**
 * bleStore.ts
 * Zustand global store for all BLE state and live vitals.
 */
import { create } from 'zustand';
import { Device } from 'react-native-ble-plx';
import { SignalQuality, rssiToQuality } from '../services/bleParser';

export type BleStatus =
  | 'off'
  | 'scanning'
  | 'connecting'
  | 'connected'
  | 'disconnected'
  | 'reconnecting'
  | 'error';

export interface DeviceInfo {
  manufacturer: string;
  model: string;
  battery: number;
  name: string;
  rssi: number;
}

export interface BLEStore {
  // Connection state
  bleStatus: BleStatus;
  connectedDevice: Device | null;
  deviceInfo: DeviceInfo | null;
  scannedDevices: Device[];

  // Live vitals (updated by BLE subscriptions)
  heartRate: number | null;
  systolic: number | null;
  diastolic: number | null;
  steps: number;
  sessionCalories: number;
  spo2: number | null;
  lastUpdated: number | null;

  // Feature support (populated after connecting)
  supportsHeartRate: boolean;
  supportsBloodPressure: boolean;
  supportsSteps: boolean;
  supportsBattery: boolean;

  // Computed
  isConnected: boolean;
  connectionQuality: SignalQuality;

  // Actions
  setHeartRate: (hr: number) => void;
  setBloodPressure: (sys: number, dia: number) => void;
  setSteps: (steps: number) => void;
  setCalories: (cal: number) => void;
  setSpo2: (spo2: number) => void;
  setDevice: (device: Device | null) => void;
  setDeviceInfo: (info: DeviceInfo) => void;
  setBleStatus: (status: BleStatus) => void;
  setScannedDevices: (devices: Device[]) => void;
  setFeatureSupport: (support: {
    supportsHeartRate?: boolean;
    supportsBloodPressure?: boolean;
    supportsSteps?: boolean;
    supportsBattery?: boolean;
  }) => void;
  resetVitals: () => void;
}

export const useBLEStore = create<BLEStore>((set, get) => ({
  // Initial state
  bleStatus: 'disconnected',
  connectedDevice: null,
  deviceInfo: null,
  scannedDevices: [],
  heartRate: null,
  systolic: null,
  diastolic: null,
  steps: 0,
  sessionCalories: 0,
  spo2: null,
  lastUpdated: null,
  supportsHeartRate: false,
  supportsBloodPressure: false,
  supportsSteps: false,
  supportsBattery: false,
  isConnected: false,
  connectionQuality: 'poor',

  // Actions
  setHeartRate: (hr) =>
    set({ heartRate: hr, lastUpdated: Date.now() }),

  setBloodPressure: (sys, dia) =>
    set({ systolic: sys, diastolic: dia, lastUpdated: Date.now() }),

  setSteps: (steps) =>
    set({ steps, lastUpdated: Date.now() }),

  setCalories: (cal) =>
    set({ sessionCalories: cal }),

  setSpo2: (spo2) =>
    set({ spo2, lastUpdated: Date.now() }),

  setDevice: (device) => {
    const rssi = device?.rssi ?? -100;
    set({
      connectedDevice: device,
      isConnected: device !== null,
      connectionQuality: rssiToQuality(rssi),
      bleStatus: device ? 'connected' : 'disconnected',
    });
  },

  setDeviceInfo: (info) =>
    set({
      deviceInfo: info,
      connectionQuality: rssiToQuality(info.rssi),
    }),

  setBleStatus: (status) => set({ bleStatus: status }),

  setScannedDevices: (devices) => set({ scannedDevices: devices }),

  setFeatureSupport: (support) =>
    set((state) => ({
      ...state,
      ...support,
    })),

  resetVitals: () =>
    set({
      heartRate: null,
      systolic: null,
      diastolic: null,
      steps: 0,
      sessionCalories: 0,
      lastUpdated: null,
    }),
}));
