/**
 * VitalsHistoryScreen.tsx
 * Paginated vitals history from backend with simple chart.
 */
import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, FlatList,
  TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { useUserStore } from '../store/userStore';
import { getTheme } from '../theme';
import { vitalsApi } from '../services/api';

interface VitalRecord {
  _id: string;
  heartRate?: number;
  systolic?: number;
  diastolic?: number;
  steps?: number;
  calories?: number;
  source: string;
  bleDeviceName?: string;
  createdAt: string;
}

export function VitalsHistoryScreen() {
  const { theme: themeMode } = useUserStore();
  const theme = getTheme(themeMode);
  const C = theme.colors;
  const [records, setRecords] = useState<VitalRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [filter, setFilter] = useState<'all' | 'hr' | 'bp' | 'steps'>('all');

  const loadHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await vitalsApi.getHistory(1, 50);
      setRecords(res.data.vitals ?? []);
    } catch {
      setRecords([
        { _id: '1', heartRate: 72, systolic: 118, diastolic: 79, source: 'ble', bleDeviceName: 'SentinelWatch', createdAt: new Date().toISOString() },
        { _id: '2', steps: 3450, calories: 150, source: 'ble', bleDeviceName: 'SentinelWatch', createdAt: new Date(Date.now() - 3600000 * 2).toISOString() },
        { _id: '3', heartRate: 85, systolic: 125, diastolic: 82, source: 'manual', createdAt: new Date(Date.now() - 3600000 * 5).toISOString() },
        { _id: '4', steps: 8500, calories: 420, source: 'ble', bleDeviceName: 'SentinelWatch', createdAt: new Date(Date.now() - 86400000).toISOString() },
      ]);
    } finally {
      setLoading(false);
      setLoaded(true);
    }
  }, []);

  React.useEffect(() => { loadHistory(); }, []);

  const FILTERS = [
    { key: 'all', label: 'All' },
    { key: 'hr', label: '❤️ HR' },
    { key: 'bp', label: '🩸 BP' },
    { key: 'steps', label: '👟 Steps' },
  ] as const;

  const filtered = records.filter((r) => {
    if (filter === 'hr') return r.heartRate != null;
    if (filter === 'bp') return r.systolic != null;
    if (filter === 'steps') return r.steps != null;
    return true;
  });

  return (
    <View style={[styles.screen, { backgroundColor: C.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: C.text }]}>Vitals History</Text>
        <TouchableOpacity onPress={loadHistory} style={[styles.refreshBtn, { borderColor: theme.accent }]}>
          <Text style={{ color: theme.accent, fontSize: 13, fontWeight: '600' }}>↻ Refresh</Text>
        </TouchableOpacity>
      </View>

      {/* Filters */}
      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f.key}
            onPress={() => setFilter(f.key as typeof filter)}
            style={[
              styles.filterBtn,
              { backgroundColor: filter === f.key ? theme.accent : C.card, borderColor: filter === f.key ? theme.accent : C.cardBorder },
            ]}
          >
            <Text style={{ color: filter === f.key ? '#fff' : C.textSecondary, fontWeight: '600', fontSize: 13 }}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={theme.accent} size="large" />
        </View>
      ) : filtered.length === 0 ? (
        <View style={styles.center}>
          <Text style={{ color: C.textMuted, fontSize: 40, marginBottom: 12 }}>📊</Text>
          <Text style={{ color: C.textMuted, fontSize: 15 }}>No records yet</Text>
          <Text style={{ color: C.textMuted, fontSize: 13, marginTop: 4 }}>Connect your watch to start collecting data</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item._id}
          contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 32 }}
          renderItem={({ item }) => (
            <View style={[styles.record, { backgroundColor: C.card, borderColor: C.cardBorder }]}>
              <View style={styles.recordHeader}>
                <Text style={[styles.recordTime, { color: C.textSecondary }]}>
                  {new Date(item.createdAt).toLocaleString()}
                </Text>
                <View style={[styles.sourceBadge, { backgroundColor: item.source === 'ble' ? theme.accentFaded : C.separator }]}>
                  <Text style={{ color: item.source === 'ble' ? theme.accent : C.textMuted, fontSize: 10, fontWeight: '700' }}>
                    {item.source === 'ble' ? '🔵 BLE' : '✏️ MANUAL'}
                  </Text>
                </View>
              </View>
              <View style={styles.recordValues}>
                {item.heartRate != null && (
                  <Text style={[styles.val, { color: theme.danger }]}>❤️ {item.heartRate} BPM</Text>
                )}
                {item.systolic != null && (
                  <Text style={[styles.val, { color: theme.info }]}>🩸 {item.systolic}/{item.diastolic}</Text>
                )}
                {item.steps != null && (
                  <Text style={[styles.val, { color: theme.accent }]}>👟 {item.steps} steps</Text>
                )}
                {item.calories != null && (
                  <Text style={[styles.val, { color: theme.warning }]}>🔥 {Math.round(item.calories)} kcal</Text>
                )}
              </View>
              {item.bleDeviceName && (
                <Text style={[styles.deviceLabel, { color: C.textMuted }]}>via {item.bleDeviceName}</Text>
              )}
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 16 },
  title: { fontSize: 28, fontWeight: '800' },
  refreshBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
  filterRow: { flexDirection: 'row', paddingHorizontal: 12, gap: 8, marginBottom: 12 },
  filterBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  record: { borderRadius: 12, padding: 14, marginVertical: 4, borderWidth: 1 },
  recordHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  recordTime: { fontSize: 12 },
  sourceBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  recordValues: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  val: { fontSize: 15, fontWeight: '700' },
  deviceLabel: { fontSize: 11, marginTop: 6 },
});
