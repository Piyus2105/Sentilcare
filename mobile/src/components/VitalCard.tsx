/**
 * VitalCard.tsx
 * Animated metric card with BLE indicator, gradient background, and "–" fallback.
 */
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Animated,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Theme } from '../theme';

interface VitalCardProps {
  label: string;
  value: number | string | null;
  unit: string;
  icon: string;
  available?: boolean;
  theme: Theme;
  onPress?: () => void;
  accentColor?: string;
  whoLimit?: number;
  currentNumber?: number | null;
  statusLevel?: 'safe' | 'warning' | 'unsafe';
  statusText?: string;
}

export function VitalCard({
  label,
  value,
  unit,
  icon,
  available = true,
  theme,
  onPress,
  accentColor,
  whoLimit,
  currentNumber,
  statusLevel,
  statusText,
}: VitalCardProps) {
  const C = theme.colors;
  const accent = accentColor ?? theme.accent;

  const slideAnim = useRef(new Animated.Value(0)).current;
  const prevValue = useRef(value);

  useEffect(() => {
    if (value !== prevValue.current && value !== null) {
      slideAnim.setValue(10);
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        speed: 20,
        bounciness: 4,
      }).start();
      prevValue.current = value;
    }
  }, [value]);

  const isAtRisk =
    whoLimit !== undefined && currentNumber !== null && currentNumber !== undefined
      ? currentNumber > whoLimit
      : false;

  const cardBorderColor = statusLevel === 'unsafe' ? theme.danger : statusLevel === 'warning' ? theme.warning : isAtRisk ? theme.danger : C.cardBorder;
  const statusColor = statusLevel === 'unsafe' ? theme.danger : statusLevel === 'warning' ? theme.warning : statusLevel === 'safe' ? theme.success : isAtRisk ? theme.danger : theme.success;
  const textColor = statusLevel === 'unsafe' ? theme.danger : statusLevel === 'warning' ? theme.warning : statusLevel === 'safe' ? theme.success : isAtRisk ? theme.danger : C.textMuted;

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[
        styles.card,
        { backgroundColor: C.card, borderColor: cardBorderColor },
        theme.shadow.card,
      ]}
    >
      <View style={styles.horizontalRow}>
        {/* Left: Icon & Label */}
        <View style={styles.leftSection}>
          <Text style={styles.icon}>{icon}</Text>
          <Text style={[styles.label, { color: C.textSecondary }]}>{label}</Text>
        </View>

        {/* Center/Right: Value & Unit */}
        <View style={styles.rightSection}>
          {available ? (
            <Animated.View style={[styles.valueContainer, { transform: [{ translateY: slideAnim }] }]}>
              <Text style={[styles.value, { color: C.text }]}>
                {value !== null ? String(value) : '–'}
              </Text>
              <Text style={[styles.unit, { color: accent }]}>{unit}</Text>
            </Animated.View>
          ) : (
            <Text style={[styles.unavailable, { color: C.textMuted }]}>Not supported</Text>
          )}

          {/* WHO Risk Indicator */}
          {(statusLevel || whoLimit !== undefined) && (
            <View style={styles.riskMarkerContainer}>
              <View
                style={[
                  styles.riskMarker,
                  { backgroundColor: statusColor },
                ]}
              />
              <Text style={[styles.riskText, { color: textColor }]}>
                {statusText || (isAtRisk ? 'Above WHO Limit' : 'Safe')}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Bottom accent bar */}
      <View style={[styles.accentBar, { backgroundColor: available ? accent : C.textMuted }]} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 16,
    marginVertical: 6,
    marginHorizontal: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  horizontalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  icon: {
    fontSize: 22,
    marginRight: 10,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  rightSection: {
    alignItems: 'flex-end',
    flex: 1.5,
  },
  valueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  value: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  unit: {
    fontSize: 13,
    fontWeight: '600',
  },
  riskMarkerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  riskMarker: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 5,
  },
  riskText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  unavailable: {
    fontSize: 13,
    fontStyle: 'italic',
  },
  accentBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
  },
});
