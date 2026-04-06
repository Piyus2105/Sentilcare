/**
 * useBluetoothVitals.ts
 * Master BLE lifecycle hook — manages the full scan → connect → subscribe pipeline.
 * Posts vitals to MongoDB, runs AI risk analysis, and fires emergency alerts.
 */
import { useEffect, useRef, useState, useCallback } from 'react';
import { State } from 'react-native-ble-plx';
import AsyncStorage from '@react-native-async-storage/async-storage';

import Constants from 'expo-constants';
import * as Device from 'expo-device';

import {
  scanForDevices,
  connectToDevice,
  subscribeToHeartRate,
  subscribeToBloodPressure,
  subscribeToSteps,
  readBatteryLevel,
  readDeviceInfo,
  handleDisconnection,
  disconnectDevice,
  bleManager,
  onBLEStateChange,
  VitalDevice,
} from '../services/bleService';
import { requestBLEPermissions } from '../services/blePermissions';
import { estimateCalories } from '../services/bleParser';
import { vitalsApi, riskApi, VitalPayload } from '../services/api';
import { socketService } from '../services/socketService';
import { MockSimulator } from '../services/MockSimulator';
import { triggerAlert, checkVitalThresholds } from '../services/alertService';
import { useBLEStore } from '../store/bleStore';
import { useUserStore } from '../store/userStore';

const LAST_DEVICE_KEY = '@sentinelcare_last_device';
const BATTERY_POLL_INTERVAL = 30_000;  // 30 seconds
const RISK_ANALYSIS_INTERVAL = 10_000; // 10 seconds

export function useBluetoothVitals() {
  const store = useBLEStore();
  const { profile } = useUserStore();
  const [error, setError] = useState<string | null>(null);

  // Refs for cleanup
  const subscriptionsRef = useRef<{ remove: () => void }[]>([]);
  const batteryIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const riskIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const vitalsWindowRef = useRef<VitalPayload[]>([]);
  const stopScanRef = useRef<(() => void) | null>(null);
  const connectedDeviceRef = useRef(store.connectedDevice);
  const simulatorRef = useRef<MockSimulator | null>(null);

  const isExpoGo = Constants.appOwnership === 'expo';
  const backendUrl = process.env.BACKEND_URL || 'http://localhost:3000';

  // Keep ref in sync with store
  useEffect(() => {
    connectedDeviceRef.current = store.connectedDevice;
  }, [store.connectedDevice]);

  // ─── 1. Request permissions + BLE state on mount ──────────────────────────
  useEffect(() => {
    let stateSubscription: { remove: () => void } | null = null;

    const init = async () => {
      // Connect to Socket.IO
      socketService.connect(backendUrl);

      if (isExpoGo) {
        console.log('🏗️ [Hook] Expo Go detected. Bypassing BLE, initializing Simulator.');
        store.setBleStatus('connected');
        store.setFeatureSupport({
          supportsHeartRate: true,
          supportsBloodPressure: true,
          supportsSteps: true,
          supportsBattery: true,
        });
        
        simulatorRef.current = new MockSimulator((payload) => {
           handleNewVitals(payload);
        });
        simulatorRef.current.start();
        return;
      }

      const granted = await requestBLEPermissions();
      if (!granted) {
        setError('Bluetooth permissions denied. Please enable in Settings.');
        store.setBleStatus('error');
        return;
      }

      // Monitor BLE power state
      stateSubscription = onBLEStateChange((state: State) => {
        if (state === State.PoweredOff) {
          store.setBleStatus('off');
          setError('Bluetooth is off. Please enable it.');
        } else if (state === State.PoweredOn && store.bleStatus === 'off') {
          store.setBleStatus('disconnected');
          setError(null);
          tryAutoReconnect();
        }
      });

      // Auto-reconnect to last known device
      await tryAutoReconnect();
    };

    init();

    return () => {
      stateSubscription?.remove();
      simulatorRef.current?.stop();
      socketService.disconnect();
      cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ─── Auto-reconnect to saved device ──────────────────────────────────────
  const tryAutoReconnect = useCallback(async () => {
    try {
      const savedId = await AsyncStorage.getItem(LAST_DEVICE_KEY);
      if (savedId) {
        console.log('[Hook] Auto-reconnecting to saved device:', savedId);
        await connectToWatch(savedId);
      }
    } catch {
      // Silently fail — user can manually reconnect
    }
  }, []);

  // ─── Start BLE Scan ───────────────────────────────────────────────────────
  const startScan = useCallback(() => {
    if (isExpoGo) return; // Disable scan in Expo Go
    if (store.bleStatus === 'scanning') return;

    store.setBleStatus('scanning');
    store.setScannedDevices([]);
    setError(null);

    const stopFn = scanForDevices(
      (devices: VitalDevice[]) => {
        store.setScannedDevices(devices);
      },
      15000
    );
    stopScanRef.current = stopFn;

    // Auto-stop + reset status after scan completes
    setTimeout(() => {
      if (store.bleStatus === 'scanning') {
        store.setBleStatus('disconnected');
      }
    }, 16000);
  }, [store]);

  // ─── Connect to Watch ─────────────────────────────────────────────────────
  const connectToWatch = useCallback(async (deviceId: string) => {
    if (isExpoGo) return; // Disable connect in Expo Go
    try {
      store.setBleStatus('connecting');
      setError(null);

      // Stop any ongoing scan
      stopScanRef.current?.();

      const device = await connectToDevice(deviceId);
      store.setDevice(device);

      // Save for auto-reconnect
      await AsyncStorage.setItem(LAST_DEVICE_KEY, deviceId);

      // Read device info + battery
      const [info, battery] = await Promise.all([
        readDeviceInfo(device),
        readBatteryLevel(device),
      ]);

      store.setDeviceInfo({
        manufacturer: info.manufacturer,
        model: info.model,
        battery,
        name: device.name ?? device.localName ?? 'Unknown Device',
        rssi: device.rssi ?? -80,
      });

      // Detect feature support from services
      const services = await device.services();
      const serviceUUIDs = services.map((s) => s.uuid.toLowerCase());
      store.setFeatureSupport({
        supportsHeartRate: serviceUUIDs.some((u) => u.includes('180d')),
        supportsBloodPressure: serviceUUIDs.some((u) => u.includes('1810')),
        supportsSteps: serviceUUIDs.some((u) => u.includes('1814')),
        supportsBattery: serviceUUIDs.some((u) => u.includes('180f')),
      });

      // ── Start all subscriptions ──
      startSubscriptions(device);

      // ── Poll battery every 30s ──
      batteryIntervalRef.current = setInterval(async () => {
        const bat = await readBatteryLevel(device);
        if (bat >= 0) {
          store.setDeviceInfo({ ...store.deviceInfo!, battery: bat });
        }
      }, BATTERY_POLL_INTERVAL);

      // ── Run AI risk analysis every 10s ──
      riskIntervalRef.current = setInterval(async () => {
        if (vitalsWindowRef.current.length > 0) {
          try {
            await riskApi.analyze(vitalsWindowRef.current.slice(-20));
          } catch {
            // Non-critical — AI service may be offline
          }
        }
      }, RISK_ANALYSIS_INTERVAL);

      // ── Handle disconnection ──
      const discSub = handleDisconnection(
        device,
        (reconnected) => {
          store.setDevice(reconnected);
          store.setBleStatus('connected');
          startSubscriptions(reconnected);
        },
        () => {
          store.setBleStatus('disconnected');
          store.setDevice(null);
          clearIntervals();
          setError('Could not reconnect. Please scan again.');
        }
      );
      subscriptionsRef.current.push(discSub);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Connection failed';
      store.setBleStatus('error');
      store.setDevice(null);
      setError(msg);
    }
  }, [store]);

  // ─── Handle New Vitals (Centralized for BLE + Simulator) ──────────────────
  const handleNewVitals = useCallback((payload: VitalPayload) => {
    // Update store
    if (payload.heartRate) store.setHeartRate(payload.heartRate);
    if (payload.systolic && payload.diastolic) store.setBloodPressure(payload.systolic, payload.diastolic);
    if (payload.steps) store.setSteps(payload.steps);
    if (payload.calories) store.setCalories(payload.calories);
    if (payload.spo2) store.setSpo2(payload.spo2);

    // Stream via Socket.IO instead of vitalsApi.save()
    socketService.streamVitals({
      ...payload,
      userId: profile?.id,
    });

    // Add to window for risk analysis
    vitalsWindowRef.current.push(payload);
  }, [store, profile]);

  // ─── Start all characteristic subscriptions ───────────────────────────────
  const startSubscriptions = useCallback(
    (device: import('react-native-ble-plx').Device) => {
      // Clear old subscriptions
      subscriptionsRef.current.forEach((s) => s.remove());
      subscriptionsRef.current = [];

      // Heart Rate
      if (store.supportsHeartRate) {
        const hrSub = subscribeToHeartRate(device, ({ heartRate }) => {
          // Check thresholds
          const alertType = checkVitalThresholds(heartRate, store.systolic);
          if (alertType) {
            triggerAlert(alertType, `Heart rate: ${heartRate} BPM`, heartRate);
          }

          handleNewVitals({
            heartRate,
            source: 'ble',
            bleDeviceId: device.id,
            bleDeviceName: device.name ?? undefined,
          });
        });
        subscriptionsRef.current.push(hrSub);
      }

      // Blood Pressure
      if (store.supportsBloodPressure) {
        const bpSub = subscribeToBloodPressure(device, ({ systolic, diastolic }) => {
          handleNewVitals({
            systolic,
            diastolic,
            source: 'ble',
            bleDeviceId: device.id,
            bleDeviceName: device.name ?? undefined,
          });
        });
        subscriptionsRef.current.push(bpSub);
      }

      // Steps
      if (store.supportsSteps) {
        const stepsSub = subscribeToSteps(device, ({ steps }) => {
          handleNewVitals({
            steps,
            source: 'ble',
            bleDeviceId: device.id,
            bleDeviceName: device.name ?? undefined,
          });
        });
        subscriptionsRef.current.push(stepsSub);
      }
    },
    [store, profile, handleNewVitals]
  );

  // ─── Disconnect ───────────────────────────────────────────────────────────
  const disconnect = useCallback(async () => {
    if (store.connectedDevice) {
      await disconnectDevice(store.connectedDevice.id);
    }
    cleanup();
    store.setDevice(null);
    store.resetVitals();
    store.setBleStatus('disconnected');
    await AsyncStorage.removeItem(LAST_DEVICE_KEY);
  }, [store]);

  // ─── Manual retry ─────────────────────────────────────────────────────────
  const retryConnection = useCallback(async () => {
    const savedId = await AsyncStorage.getItem(LAST_DEVICE_KEY);
    if (savedId) {
      await connectToWatch(savedId);
    } else {
      startScan();
    }
  }, [connectToWatch, startScan]);

  // ─── Helpers ──────────────────────────────────────────────────────────────
  const cleanup = () => {
    subscriptionsRef.current.forEach((s) => s.remove());
    subscriptionsRef.current = [];
    clearIntervals();
  };

  const clearIntervals = () => {
    if (batteryIntervalRef.current) clearInterval(batteryIntervalRef.current);
    if (riskIntervalRef.current) clearInterval(riskIntervalRef.current);
  };

  // ─── Exposed interface ────────────────────────────────────────────────────
  return {
    // Actions
    startScan,
    connectToWatch,
    disconnect,
    retryConnection,

    // State
    vitals: {
      heartRate: store.heartRate,
      systolic: store.systolic,
      diastolic: store.diastolic,
      steps: store.steps,
      calories: store.sessionCalories,
      spo2: store.spo2,
    },
    connectionState: store.bleStatus,
    deviceInfo: store.deviceInfo,
    availableDevices: store.scannedDevices,
    isConnected: store.isConnected,
    connectionQuality: store.connectionQuality,
    lastUpdated: store.lastUpdated,
    featureSupport: {
      heartRate: store.supportsHeartRate,
      bloodPressure: store.supportsBloodPressure,
      steps: store.supportsSteps,
      battery: store.supportsBattery,
    },
    error,
  };
}
