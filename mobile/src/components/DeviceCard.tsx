/**
 * DeviceCard.tsx
 * BLE scan result card showing device name, RSSI, feature capabilities, and Connect button.
 */
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Theme } from '../theme';

interface DeviceCardProps {
  id: string;
  name: string;
  rssi: number;
  supportsHeartRate?: boolean;
  supportsBloodPressure?: boolean;
  supportsBattery?: boolean;
  supportsSteps?: boolean;
  isConnected?: boolean;
  isConnecting?: boolean;
  battery?: number;
  theme: Theme;
  onConnect: () => void;
  onDisconnect?: () => void;
  onForget?: () => void;
}

export function DeviceCard({
  name,
  rssi,
  supportsHeartRate,
  supportsBloodPressure,
  supportsBattery,
  supportsSteps,
  isConnected,
  isConnecting,
  battery,
  theme,
  onConnect,
  onDisconnect,
  onForget,
}: DeviceCardProps) {
  const C = theme.colors;

  const signalQuality = rssi > -60 ? 'excellent' : rssi > -75 ? 'good' : 'poor';
  const signalColor =
    signalQuality === 'excellent'
      ? theme.success
      : signalQuality === 'good'
      ? theme.accent
      : theme.warning;

  const Feature = ({ label, supported }: { label: string; supported?: boolean }) => (
    <View style={styles.feature}>
      <Text style={{ color: supported ? theme.success : C.textMuted, fontSize: 12 }}>
        {supported ? '✓' : '✗'}
      </Text>
      <Text style={[styles.featureLabel, { color: supported ? C.text : C.textMuted }]}>
        {label}
      </Text>
    </View>
  );

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: C.card,
          borderColor: isConnected ? theme.accent : C.cardBorder,
        },
        theme.shadow.card,
      ]}
    >
      <View style={styles.header}>
        <Text style={styles.watchIcon}>{isConnected ? '✅' : '⌚'}</Text>
        <View style={styles.deviceInfo}>
          <Text style={[styles.deviceName, { color: C.text }]}>{name || 'Unknown Device'}</Text>
          <Text style={[styles.rssi, { color: signalColor }]}>
            {rssi} dBm · {signalQuality}
          </Text>
        </View>
        {isConnected && battery !== undefined && battery >= 0 && (
          <Text style={[styles.battery, { color: C.textSecondary }]}>🔋{battery}%</Text>
        )}
      </View>

      {/* Feature checklist */}
      <View style={styles.features}>
        <Feature label="Heart Rate" supported={supportsHeartRate} />
        <Feature label="Blood Pressure" supported={supportsBloodPressure} />
        <Feature label="Steps" supported={supportsSteps} />
        <Feature label="Battery" supported={supportsBattery} />
      </View>

      {!supportsHeartRate && !supportsBloodPressure && (
        <View style={[styles.warningBadge, { backgroundColor: theme.warning + '22', borderColor: theme.warning }]}>
          <Text style={[styles.warningText, { color: theme.warning }]}>
            Limited compatibility — proprietary protocol
          </Text>
        </View>
      )}

      {/* Action buttons */}
      <View style={styles.actions}>
        {isConnected ? (
          <>
            <TouchableOpacity
              style={[styles.disconnectBtn, { borderColor: theme.danger }]}
              onPress={onDisconnect}
            >
              <Text style={[styles.disconnectText, { color: theme.danger }]}>Disconnect</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.forgetBtn, { borderColor: C.cardBorder }]}
              onPress={onForget}
            >
              <Text style={[styles.forgetText, { color: C.textMuted }]}>Forget</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity
            style={[styles.connectBtn, { backgroundColor: isConnecting ? C.textMuted : theme.accent }]}
            onPress={onConnect}
            disabled={isConnecting}
          >
            <Text style={styles.connectText}>
              {isConnecting ? 'Connecting...' : 'Connect'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 12,
    marginVertical: 6,
    borderWidth: 1.5,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  watchIcon: { fontSize: 24 },
  deviceInfo: { flex: 1 },
  deviceName: { fontSize: 15, fontWeight: '700' },
  rssi: { fontSize: 12, marginTop: 1 },
  battery: { fontSize: 13 },
  features: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  feature: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  featureLabel: { fontSize: 12 },
  warningBadge: { borderRadius: 8, padding: 8, borderWidth: 1, marginBottom: 12 },
  warningText: { fontSize: 11, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 8 },
  connectBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  connectText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  disconnectBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center', borderWidth: 1 },
  disconnectText: { fontWeight: '700', fontSize: 14 },
  forgetBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10, alignItems: 'center', borderWidth: 1 },
  forgetText: { fontSize: 13 },
});
