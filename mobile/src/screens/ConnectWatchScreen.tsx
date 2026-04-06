/**
 * ConnectWatchScreen.tsx
 * BLE device pairing screen — scan, pair, capabilities, auto-reconnect.
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useBluetoothVitals } from '../hooks/useBluetoothVitals';
import { DeviceCard } from '../components/DeviceCard';
import { AlertBanner } from '../components/AlertBanner';
import { useUserStore } from '../store/userStore';
import { getTheme } from '../theme';
import { useBLEStore } from '../store/bleStore';

export function ConnectWatchScreen() {
  const { theme: themeMode } = useUserStore();
  const theme = getTheme(themeMode);
  const C = theme.colors;

  const {
    startScan,
    connectToWatch,
    disconnect,
    connectionState,
    deviceInfo,
    availableDevices,
    isConnected,
    featureSupport,
    error,
  } = useBluetoothVitals();

  const bleStore = useBLEStore();
  const [connectingId, setConnectingId] = useState<string | null>(null);

  const handleConnect = async (id: string) => {
    setConnectingId(id);
    await connectToWatch(id);
    setConnectingId(null);
  };

  const isScanning = connectionState === 'scanning';

  return (
    <ScrollView style={[styles.screen, { backgroundColor: C.background }]} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.accent }]}>🔵</Text>
        <View style={styles.headerText}>
          <Text style={[styles.headerTitle, { color: C.text }]}>Connect Your Smartwatch</Text>
          <Text style={[styles.headerSubtitle, { color: C.textSecondary }]}>
            Works with any Bluetooth BLE health device
          </Text>
        </View>
      </View>

      {/* Error */}
      {error && (
        <AlertBanner message={error} type="danger" theme={theme} />
      )}

      {/* Scan button */}
      <TouchableOpacity
        style={[
          styles.scanBtn,
          { backgroundColor: isScanning ? C.textMuted : theme.accent },
        ]}
        onPress={startScan}
        disabled={isScanning || isConnected}
      >
        {isScanning ? (
          <View style={styles.scanningRow}>
            <ActivityIndicator color="#fff" size="small" />
            <Text style={styles.scanBtnText}>Scanning... (15s)</Text>
          </View>
        ) : (
          <Text style={styles.scanBtnText}>📡 Scan for Devices</Text>
        )}
      </TouchableOpacity>

      {/* Scanning indicator */}
      {isScanning && (
        <View style={[styles.scanningBox, { backgroundColor: theme.accentFaded, borderColor: theme.accent }]}>
          <Text style={[styles.scanningText, { color: theme.accent }]}>
            Searching for nearby BLE health devices...
          </Text>
          <Text style={[styles.scanningHint, { color: C.textMuted }]}>
            Make sure your watch is nearby and discoverable.
          </Text>
        </View>
      )}

      {/* Currently Connected */}
      {isConnected && bleStore.connectedDevice && (
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: C.textSecondary }]}>CONNECTED</Text>
          <DeviceCard
            id={bleStore.connectedDevice.id}
            name={deviceInfo?.name ?? 'Unknown Device'}
            rssi={bleStore.connectedDevice.rssi ?? -80}
            supportsHeartRate={featureSupport.heartRate}
            supportsBloodPressure={featureSupport.bloodPressure}
            supportsBattery={featureSupport.battery}
            supportsSteps={featureSupport.steps}
            isConnected
            battery={deviceInfo?.battery}
            theme={theme}
            onConnect={() => {}}
            onDisconnect={disconnect}
            onForget={async () => {
              await disconnect();
            }}
          />
          {/* Capability checklist */}
          <View style={[styles.capabilityBox, { backgroundColor: C.card, borderColor: C.cardBorder }]}>
            <Text style={[styles.capabilityTitle, { color: C.text }]}>Supported Features</Text>
            {[
              { label: 'Heart Rate (GATT 0x180D)', ok: featureSupport.heartRate },
              { label: 'Blood Pressure (GATT 0x1810)', ok: featureSupport.bloodPressure },
              { label: 'Step Tracking (GATT 0x1814)', ok: featureSupport.steps },
              { label: 'Battery Level (GATT 0x180F)', ok: featureSupport.battery },
            ].map((f) => (
              <View key={f.label} style={styles.capabilityRow}>
                <Text style={{ color: f.ok ? theme.success : C.textMuted }}>{f.ok ? '✓' : '✗'}</Text>
                <Text style={[styles.capabilityLabel, { color: f.ok ? C.text : C.textMuted }]}>
                  {f.label}
                </Text>
              </View>
            ))}
            {!featureSupport.bloodPressure && (
              <Text style={[styles.compatNote, { color: theme.warning }]}>
                ⚠ BP not supported — blood pressure data unavailable
              </Text>
            )}
          </View>
        </View>
      )}

      {/* Available devices */}
      {availableDevices.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: C.textSecondary }]}>
            FOUND DEVICES ({availableDevices.length})
          </Text>
          {availableDevices.map((device) => {
            const d = device as any;
            return (
              <DeviceCard
                key={device.id}
                id={device.id}
                name={device.name ?? device.localName ?? 'Unknown Device'}
                rssi={device.rssi ?? -80}
                supportsHeartRate={d.supportsHeartRate}
                supportsBloodPressure={d.supportsBloodPressure}
                supportsBattery={d.supportsBattery}
                supportsSteps={d.supportsSteps}
                isConnecting={connectingId === device.id}
                theme={theme}
                onConnect={() => handleConnect(device.id)}
              />
            );
          })}
        </View>
      )}

      {/* Tips */}
      <View style={[styles.tipsBox, { backgroundColor: C.card, borderColor: C.cardBorder }]}>
        <Text style={[styles.tipsTitle, { color: C.text }]}>💡 Tips</Text>
        <Text style={[styles.tipText, { color: C.textSecondary }]}>
          • Wear your watch and keep it within 1 meter{'\n'}
          • Make sure Bluetooth is enabled on your phone{'\n'}
          • Some watches need to be in "discoverable" mode{'\n'}
          • First-time pairing may require approval on the watch screen
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingBottom: 40 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
    gap: 12,
  },
  title: { fontSize: 36 },
  headerText: { flex: 1 },
  headerTitle: { fontSize: 22, fontWeight: '800' },
  headerSubtitle: { fontSize: 13, marginTop: 2 },
  scanBtn: {
    marginHorizontal: 12,
    marginBottom: 12,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  scanBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  scanningRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  scanningBox: {
    margin: 12,
    marginTop: 0,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  scanningText: { fontSize: 14, fontWeight: '600' },
  scanningHint: { fontSize: 12, marginTop: 4 },
  section: { marginTop: 8 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    paddingHorizontal: 16,
    marginBottom: 6,
    marginTop: 10,
  },
  capabilityBox: {
    margin: 12,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  capabilityTitle: { fontSize: 14, fontWeight: '700', marginBottom: 10 },
  capabilityRow: { flexDirection: 'row', gap: 8, alignItems: 'center', paddingVertical: 4 },
  capabilityLabel: { fontSize: 13 },
  compatNote: { fontSize: 12, marginTop: 8, fontStyle: 'italic' },
  tipsBox: {
    margin: 12,
    marginTop: 16,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  tipsTitle: { fontSize: 14, fontWeight: '700', marginBottom: 8 },
  tipText: { fontSize: 13, lineHeight: 22 },
});
