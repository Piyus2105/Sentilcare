/**
 * api.ts
 * Axios client for all communication with the Node.js backend.
 */
import axios, { AxiosInstance } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = __DEV__
  ? 'http://10.0.2.2:3000/api'   // Android emulator → localhost
  : 'https://your-production-url.com/api';

const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token automatically
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data: { name: string; email: string; password: string; age: number; weightKg: number; heightCm: number }) =>
    api.post('/auth/register', data),
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
};

// ─── Vitals ───────────────────────────────────────────────────────────────────
export interface VitalPayload {
  heartRate?: number | null;
  systolic?: number | null;
  diastolic?: number | null;
  steps?: number;
  calories?: number;
  spo2?: number | null;
  source: 'ble' | 'manual';
  bleDeviceId?: string;
  bleDeviceName?: string;
}

export const vitalsApi = {
  save: (payload: VitalPayload) => api.post('/vitals', payload),
  getHistory: (page = 1, limit = 50) =>
    api.get('/vitals', { params: { page, limit } }),
};

// ─── Risk ─────────────────────────────────────────────────────────────────────
export const riskApi = {
  analyze: (vitalsWindow: VitalPayload[]) =>
    api.post('/risk/analyze', { vitals: vitalsWindow }),
  getLatest: () => api.get('/risk/latest'),
  getHistory: () => api.get('/risk/history'),
};

// ─── Alerts ───────────────────────────────────────────────────────────────────
export const alertsApi = {
  trigger: (data: { type: string; message: string; heartRate?: number }) =>
    api.post('/alerts/trigger', data),
  getAll: () => api.get('/alerts'),
  acknowledge: (id: string) => api.patch(`/alerts/${id}/acknowledge`),
};

// ─── Contacts ─────────────────────────────────────────────────────────────────
export const contactsApi = {
  getAll: () => api.get('/contacts'),
  create: (data: { name: string; phone: string; email: string; relationship: string }) =>
    api.post('/contacts', data),
  update: (id: string, data: object) => api.put(`/contacts/${id}`, data),
  delete: (id: string) => api.delete(`/contacts/${id}`),
};

export default api;
