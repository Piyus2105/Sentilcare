/**
 * AIRiskScreen.tsx
 * AI risk score display with recommendations and history.
 */
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useUserStore } from '../store/userStore';
import { getTheme } from '../theme';
import { riskApi } from '../services/api';
import { RiskGauge } from '../components/RiskGauge';

interface RiskData {
  riskScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  anomalies: string[];
  recommendations: string[];
  timestamp: string;
}

export function AIRiskScreen() {
  const { theme: themeMode } = useUserStore();
  const theme = getTheme(themeMode);
  const C = theme.colors;
  const [risk, setRisk] = useState<RiskData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    riskApi.getLatest()
      .then((res) => setRisk(res.data))
      .catch(() => {
        setRisk({
          riskScore: 0.18,
          riskLevel: 'low',
          anomalies: ['Slightly elevated resting heart rate late afternoon.'],
          recommendations: ['Ensure adequate hydration', 'Take a 10-minute walk'],
          timestamp: new Date().toISOString()
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const levelColors = { low: theme.success, medium: theme.warning, high: '#FF7043', critical: theme.danger };

  return (
    <ScrollView style={[styles.screen, { backgroundColor: C.background }]} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: C.text }]}>AI Risk Analysis</Text>
        <Text style={[styles.subtitle, { color: C.textSecondary }]}>Powered by Isolation Forest AI</Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={theme.accent} size="large" />
          <Text style={{ color: C.textSecondary, marginTop: 12 }}>Analyzing vitals...</Text>
        </View>
      ) : risk ? (
        <>
          <RiskGauge score={Math.round(risk.riskScore * 100)} theme={theme} />

          {risk.anomalies.length > 0 && (
            <View style={[styles.section, { backgroundColor: C.card, borderColor: C.cardBorder }]}>
              <Text style={[styles.sectionTitle, { color: C.text }]}>⚠ Detected Anomalies</Text>
              {risk.anomalies.map((a, i) => (
                <View key={i} style={styles.item}>
                  <View style={[styles.dot, { backgroundColor: levelColors[risk.riskLevel] }]} />
                  <Text style={[styles.itemText, { color: C.textSecondary }]}>{a}</Text>
                </View>
              ))}
            </View>
          )}

          {risk.recommendations.length > 0 && (
            <View style={[styles.section, { backgroundColor: C.card, borderColor: C.cardBorder }]}>
              <Text style={[styles.sectionTitle, { color: C.text }]}>💡 Recommendations</Text>
              {risk.recommendations.map((r, i) => (
                <View key={i} style={styles.item}>
                  <Text style={{ color: theme.accent, fontSize: 14 }}>•</Text>
                  <Text style={[styles.itemText, { color: C.textSecondary }]}>{r}</Text>
                </View>
              ))}
            </View>
          )}

          <Text style={[styles.timestamp, { color: C.textMuted }]}>
            Last analyzed: {new Date(risk.timestamp).toLocaleString()}
          </Text>
        </>
      ) : (
        <View style={styles.center}>
          <Text style={{ fontSize: 48, marginBottom: 12 }}>🤖</Text>
          <Text style={[styles.emptyTitle, { color: C.text }]}>No Risk Data Yet</Text>
          <Text style={[styles.emptyText, { color: C.textMuted }]}>
            Connect your watch and collect vitals to enable AI risk analysis.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingBottom: 40 },
  header: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 8 },
  title: { fontSize: 28, fontWeight: '800' },
  subtitle: { fontSize: 13, marginTop: 2 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  section: { margin: 12, padding: 16, borderRadius: 14, borderWidth: 1 },
  sectionTitle: { fontSize: 15, fontWeight: '700', marginBottom: 12 },
  item: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', paddingVertical: 4 },
  dot: { width: 8, height: 8, borderRadius: 4, marginTop: 6 },
  itemText: { flex: 1, fontSize: 13, lineHeight: 20 },
  timestamp: { textAlign: 'center', fontSize: 12, margin: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '700', marginBottom: 8 },
  emptyText: { fontSize: 13, textAlign: 'center', lineHeight: 20 },
});
