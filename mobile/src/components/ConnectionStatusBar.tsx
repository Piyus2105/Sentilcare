/**
 * ConnectionStatusBar.tsx
 * Top-of-dashboard BLE connection indicator with pulsing dot, signal bars, battery.
 */
import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet, TouchableOpacity } from 'react-native';
import { Theme } from '../theme';
import { BleStatus } from '../store/bleStore';
import { SignalQuality } from '../services/bleParser';

interface ConnectionStatusBarProps {
  status: BleStatus;
  deviceName?: string;
  battery?: number;
  quality?: SignalQuality;
  lastUpdated?: number | null;
  theme: Theme;
  onPress?: () => void;
}

export function ConnectionStatusBar({
  status,
  deviceName,
  battery,
  quality = 'poor',
  lastUpdated,
  theme,
  onPress,
}: ConnectionStatusBarProps) {
  const C = theme.colors;
  const pulse = useRef(new Animated.Value(1)).current;

  const isLive = status === 'connected';
  const isReconnecting = status === 'reconnecting';
  const dotColor =
    status === 'connected'
      ? theme.success
      : status === 'reconnecting'
      ? theme.warning
      : theme.danger;

  useEffect(() => {
    if (isLive || isReconnecting) {
      const anim = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.5, duration: 800, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1, duration: 800, useNativeDriver: true }),
        ])
      );
      anim.start();
      return () => anim.stop();
    }
  }, [isLive, isReconnecting]);

  const timeSince = lastUpdated
    ? Math.round((Date.now() - lastUpdated) / 1000)
    : null;

  const signalBars = quality === 'excellent' ? 4 : quality === 'good' ? 3 : 1;
  const qualityColor =
    quality === 'excellent' ? theme.success : quality === 'good' ? theme.accent : theme.warning;

  const statusText =
    status === 'connected'
      ? `● LIVE${timeSince !== null ? `  Last sync: ${timeSince}s ago` : ''}`
      : status === 'scanning'
      ? '🔍 Scanning...'
      : status === 'connecting'
      ? '⟳ Connecting...'
      : status === 'reconnecting'
      ? '⟳ Reconnecting...'
      : status === 'off'
      ? '🔵 Bluetooth Off'
      : 'Tap to connect';

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[styles.bar, { backgroundColor: C.card, borderColor: C.cardBorder }, theme.shadow.card]}
    >
      <View style={styles.left}>
        {/* Pulsing dot */}
        <Animated.View
          style={[
            styles.dot,
            { backgroundColor: dotColor, transform: [{ scale: pulse }] },
          ]}
        />
        <View>
          <Text style={[styles.deviceName, { color: C.text }]}>
            {deviceName ?? 'No Device'}
          </Text>
          <Text style={[styles.statusText, { color: isLive ? theme.success : C.textSecondary }]}>
            {statusText}
          </Text>
        </View>
      </View>

      <View style={styles.right}>
        {/* Signal bars */}
        <View style={styles.signalBars}>
          {[1, 2, 3, 4].map((i) => (
            <View
              key={i}
              style={[
                styles.signalBar,
                {
                  height: 4 + i * 3,
                  backgroundColor: i <= signalBars ? qualityColor : C.textMuted,
                },
              ]}
            />
          ))}
        </View>
        <Text style={[styles.qualityText, { color: qualityColor }]}>
          {quality.charAt(0).toUpperCase() + quality.slice(1)}
        </Text>
        {battery !== undefined && battery >= 0 && (
          <Text style={[styles.battery, { color: battery < 20 ? theme.danger : C.textSecondary }]}>
            🔋{battery}%
          </Text>
        )}
        <Text style={[styles.settingsIcon, { color: C.textMuted }]}>⚙️</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    margin: 12,
    marginBottom: 0,
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  right: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  deviceName: { fontSize: 14, fontWeight: '700' },
  statusText: { fontSize: 11, marginTop: 1 },
  signalBars: { flexDirection: 'row', alignItems: 'flex-end', gap: 2 },
  signalBar: { width: 4, borderRadius: 2 },
  qualityText: { fontSize: 11, fontWeight: '600' },
  battery: { fontSize: 12 },
  settingsIcon: { fontSize: 16, marginLeft: 4 },
});
