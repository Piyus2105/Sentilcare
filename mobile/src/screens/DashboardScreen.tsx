/**
 * DashboardScreen.tsx
 * Live vitals from BLE, ConnectionStatusBar, risk badge, emergency modal.
 */
import React, { useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useBluetoothVitals } from '../hooks/useBluetoothVitals';
import { useUserStore } from '../store/userStore';
import { VitalCard } from '../components/VitalCard';
import { ConnectionStatusBar } from '../components/ConnectionStatusBar';
import { AlertBanner } from '../components/AlertBanner';
import { EmergencyModal } from '../components/EmergencyModal';
import { RiskGauge } from '../components/RiskGauge';
import { getTheme } from '../theme';

export function DashboardScreen() {
  const nav = useNavigation<any>();
  const { theme: themeMode, contacts } = useUserStore();
  const theme = getTheme(themeMode);
  const C = theme.colors;

  const {
    vitals,
    connectionState,
    deviceInfo,
    connectionQuality,
    lastUpdated,
    isConnected,
    error,
    retryConnection,
  } = useBluetoothVitals();

  const [emergencyVisible, setEmergencyVisible] = useState(false);
  const [dismissedError, setDismissedError] = useState(false);

  // Dynamic Status Evaluation
  const getHRStatus = (hr: number | null) => {
    if (hr === null) return { level: undefined, text: undefined };
    if (hr >= 60 && hr <= 100) return { level: 'safe', text: 'Safe' };
    return { level: 'unsafe', text: 'Unsafe' };
  };

  const getBPStatus = (sys: number | null, dia: number | null) => {
    if (sys === null || dia === null) return { level: undefined, text: undefined };
    if (sys < 120 && dia < 80) return { level: 'safe', text: 'Safe' };
    if (sys >= 140 || dia >= 90) return { level: 'unsafe', text: 'Unsafe' };
    return { level: 'warning', text: 'Warning' };
  };

  const getSpO2Status = (spo2: number | null) => {
    if (spo2 === null) return { level: undefined, text: undefined };
    if (spo2 >= 95) return { level: 'safe', text: 'Safe' };
    if (spo2 >= 91) return { level: 'warning', text: 'Warning' };
    return { level: 'unsafe', text: 'Critical' };
  };

  const getStepsStatus = (steps: number) => {
    if (steps >= 7500) return { level: 'safe', text: 'Goal Reached' };
    if (steps >= 4000) return { level: 'warning', text: 'On Track' };
    return { level: 'unsafe', text: 'Low' };
  };

  const hrStatus = getHRStatus(vitals.heartRate);
  const bpStatus = getBPStatus(vitals.systolic, vitals.diastolic);
  const spo2Status = getSpO2Status(vitals.spo2);
  const stepsStatus = getStepsStatus(vitals.steps);

  const LIMITS = { calories: 1500 };

  const atRiskMetrics = [
    hrStatus.level === 'unsafe',
    bpStatus.level === 'unsafe' || bpStatus.level === 'warning',
    spo2Status.level === 'unsafe' || spo2Status.level === 'warning',
    stepsStatus.level === 'unsafe',
    vitals.calories !== null && vitals.calories < LIMITS.calories,
  ].filter(Boolean).length;

  const totalMetrics = 5;
  const riskScore = Math.round((atRiskMetrics / totalMetrics) * 100);

  const staleData =
    lastUpdated !== null && Date.now() - lastUpdated > 10_000;

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: C.background }]}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={false} onRefresh={retryConnection} tintColor={theme.accent} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: C.textSecondary }]}>Health Overview,</Text>
          <Text style={[styles.title, { color: C.text }]}>Dashboard</Text>
        </View>
        <TouchableOpacity
          style={[styles.watchBtn, { backgroundColor: theme.accentFaded, borderColor: theme.accent }]}
          onPress={() => nav.navigate('ConnectWatch')}
        >
          <Text style={{ color: theme.accent, fontSize: 20 }}>⌚</Text>
        </TouchableOpacity>
      </View>

      {/* Error banner */}
      {error && !dismissedError && (
        <AlertBanner
          message={error}
          type={connectionState === 'reconnecting' ? 'warning' : 'danger'}
          onDismiss={() => setDismissedError(true)}
          theme={theme}
        />
      )}

      {/* Connection status bar */}
      <ConnectionStatusBar
        status={connectionState}
        deviceName={deviceInfo?.name}
        battery={deviceInfo?.battery}
        quality={connectionQuality}
        lastUpdated={lastUpdated}
        theme={theme}
        onPress={() => nav.navigate('ConnectWatch')}
      />

      {/* Vitals List (Horizontal Cards) */}
      <View style={styles.vitalsList}>
        <VitalCard
          label="Heart Rate"
          value={vitals.heartRate}
          unit="BPM"
          icon="❤️"
          accentColor={theme.danger}
          theme={theme}
          statusLevel={hrStatus.level as any}
          statusText={hrStatus.text}
        />
        <VitalCard
          label="Blood Pressure"
          value={vitals.systolic && vitals.diastolic ? `${vitals.systolic}/${vitals.diastolic}` : null}
          unit="mmHg"
          icon="🩸"
          accentColor={theme.info}
          theme={theme}
          statusLevel={bpStatus.level as any}
          statusText={bpStatus.text}
        />
        <VitalCard
          label="SpO2"
          value={vitals.spo2}
          unit="%"
          icon="🌬️"
          accentColor={theme.success}
          theme={theme}
          statusLevel={spo2Status.level as any}
          statusText={spo2Status.text}
        />
        <VitalCard
          label="Steps"
          value={`${vitals.steps} steps`}
          unit=""
          icon="👟"
          accentColor={theme.accent}
          theme={theme}
          statusLevel={stepsStatus.level as any}
          statusText={stepsStatus.text}
        />
        <VitalCard
          label="Calories"
          value={`${vitals.calories !== undefined && vitals.calories !== null ? Math.round(vitals.calories) : 0} kcal`}
          currentNumber={vitals.calories ?? 0}
          whoLimit={LIMITS.calories}
          unit=""
          icon="🔥"
          accentColor={theme.warning}
          theme={theme}
        />
      </View>

      {/* Stale data warning */}
      {isConnected && staleData && (
        <View style={styles.staleContainer}>
          <Text style={[styles.staleText, { color: theme.warning }]}>⚠️ Data over 10s old</Text>
        </View>
      )}

      {/* AI Risk Score Visualization */}
      <RiskGauge score={riskScore} theme={theme} />

      {/* Emergency button */}
      <TouchableOpacity
        style={[styles.emergencyBtn, { backgroundColor: theme.danger }]}
        onPress={() => setEmergencyVisible(true)}
      >
        <Text style={styles.emergencyText}>🚨 Emergency Alert</Text>
      </TouchableOpacity>

      {/* Emergency modal */}
      <EmergencyModal
        visible={emergencyVisible}
        heartRate={vitals.heartRate ?? undefined}
        contacts={contacts}
        onDismiss={() => setEmergencyVisible(false)}
        onCallEmergency={() => {}}
        theme={theme}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingBottom: 32 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 8,
  },
  greeting: { fontSize: 13, fontWeight: '500' },
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  watchBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  vitalsList: { marginTop: 12 },
  staleContainer: { alignItems: 'center', marginVertical: 4 },
  staleText: { fontSize: 12, fontWeight: '600' },
  emergencyBtn: {
    marginHorizontal: 16,
    marginTop: 12,
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
  },
  emergencyText: { color: '#fff', fontSize: 17, fontWeight: '800', letterSpacing: 0.3 },
});
