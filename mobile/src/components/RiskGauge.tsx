/**
 * RiskGauge.tsx
 * Semicircle gauge showing AI risk score (0-100).
 */
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Theme } from '../theme';

interface RiskGaugeProps {
  score: number; // 0–100
  theme: Theme;
}

const LEVEL_COLORS = {
  low: '#66BB6A',
  medium: '#FFB74D',
  high: '#FF7043',
  critical: '#FF4D6D',
};

const LEVEL_LABELS = {
  low: '✓ Low Risk',
  medium: '⚠ Moderate',
  high: '! High Risk',
  critical: '🚨 Critical',
};

export function RiskGauge({ score, theme }: RiskGaugeProps) {
  const C = theme.colors;
  const scaleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: score / 100,
      useNativeDriver: false,
      speed: 3,
      bounciness: 2,
    }).start();
  }, [score]);

  const barWidth = scaleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const barColor = scaleAnim.interpolate({
    inputRange: [0, 0.3, 0.6, 1],
    outputRange: [LEVEL_COLORS.low, LEVEL_COLORS.medium, LEVEL_COLORS.high, LEVEL_COLORS.critical],
  });

  return (
    <View style={[styles.container, { backgroundColor: C.card, borderColor: C.cardBorder }]}>
      <Text style={[styles.label, { color: C.textSecondary }]}>AI Risk Score</Text>
      
      <View style={styles.scoreRow}>
        <Animated.Text style={[styles.score, { color: barColor }]}>{score}</Animated.Text>
        <Text style={[styles.scoreMax, { color: C.textMuted }]}>/100</Text>
      </View>

      {/* Dynamic Progress Indicator */}
      <View style={[styles.track, { backgroundColor: C.separator }]}>
        <Animated.View style={[styles.fill, { width: barWidth, backgroundColor: barColor }]} />
      </View>

      <Text style={[styles.hint, { color: C.textMuted }]}>
        Live Dynamic Risk Visualization
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    padding: 24,
    margin: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  label: { fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  scoreRow: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 12 },
  score: { fontSize: 64, fontWeight: '900' },
  scoreMax: { fontSize: 20, fontWeight: '600', marginLeft: 4 },
  track: { width: '100%', height: 14, borderRadius: 7, overflow: 'hidden', marginTop: 10 },
  fill: { height: '100%', borderRadius: 7 },
  hint: { fontSize: 12, marginTop: 12, fontWeight: '600', opacity: 0.8 },
});
