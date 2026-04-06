/**
 * ProfileScreen.tsx — User profile, settings, theme toggle, device info.
 */
import React from 'react';
import { View, Text, ScrollView, StyleSheet, Switch, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useUserStore } from '../store/userStore';
import { useBLEStore } from '../store/bleStore';
import { getTheme } from '../theme';

export function ProfileScreen() {
  const nav = useNavigation<any>();
  const { theme: themeMode, toggleTheme, profile, logout } = useUserStore();
  const theme = getTheme(themeMode);
  const C = theme.colors;
  const { connectedDevice, deviceInfo, isConnected } = useBLEStore();

  const Row = ({ label, value }: { label: string; value: string }) => (
    <View style={[styles.row, { borderBottomColor: C.separator }]}>
      <Text style={[styles.rowLabel, { color: C.textSecondary }]}>{label}</Text>
      <Text style={[styles.rowValue, { color: C.text }]}>{value}</Text>
    </View>
  );

  return (
    <ScrollView style={[styles.screen, { backgroundColor: C.background }]} contentContainerStyle={styles.content}>
      {/* Avatar */}
      <View style={styles.avatarSection}>
        <View style={[styles.avatar, { backgroundColor: theme.accentFaded }]}>
          <Text style={[styles.avatarText, { color: theme.accent }]}>
            {profile?.name?.charAt(0)?.toUpperCase() ?? 'U'}
          </Text>
        </View>
        <Text style={[styles.name, { color: C.text }]}>{profile?.name ?? 'User'}</Text>
        <Text style={[styles.email, { color: C.textSecondary }]}>{profile?.email ?? 'Not signed in'}</Text>
      </View>

      {/* Profile info */}
      <View style={[styles.card, { backgroundColor: C.card, borderColor: C.cardBorder }]}>
        <Text style={[styles.cardTitle, { color: C.text }]}>Health Profile</Text>
        <Row label="Age" value={profile ? `${profile.age} years` : '–'} />
        <Row label="Weight" value={profile ? `${profile.weightKg} kg` : '–'} />
        <Row label="Height" value={profile ? `${profile.heightCm} cm` : '–'} />
      </View>

      {/* Connected device */}
      <View style={[styles.card, { backgroundColor: C.card, borderColor: C.cardBorder }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: C.text }]}>Connected Watch</Text>
          <TouchableOpacity onPress={() => nav.navigate('ConnectWatch')}>
            <Text style={{ color: theme.accent, fontSize: 13, fontWeight: '600' }}>Manage →</Text>
          </TouchableOpacity>
        </View>
        {isConnected && deviceInfo ? (
          <>
            <Row label="Device" value={deviceInfo.name} />
            <Row label="Manufacturer" value={deviceInfo.manufacturer} />
            <Row label="Battery" value={`${deviceInfo.battery}%`} />
          </>
        ) : (
          <TouchableOpacity
            style={[styles.connectPrompt, { backgroundColor: theme.accentFaded, borderColor: theme.accent }]}
            onPress={() => nav.navigate('ConnectWatch')}
          >
            <Text style={{ color: theme.accent, fontWeight: '700' }}>⌚ Connect a Smartwatch</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Settings */}
      <View style={[styles.card, { backgroundColor: C.card, borderColor: C.cardBorder }]}>
        <Text style={[styles.cardTitle, { color: C.text }]}>Settings</Text>
        <View style={styles.settingRow}>
          <Text style={[styles.settingLabel, { color: C.text }]}>
            {themeMode === 'dark' ? '🌙 Dark Mode' : '☀️ Light Mode'}
          </Text>
          <Switch
            value={themeMode === 'dark'}
            onValueChange={toggleTheme}
            thumbColor={themeMode === 'dark' ? theme.accent : '#f4f3f4'}
            trackColor={{ false: C.textMuted, true: theme.accentFaded }}
          />
        </View>
      </View>

      {/* Sign out */}
      {profile && (
        <TouchableOpacity
          style={[styles.logoutBtn, { borderColor: theme.danger }]}
          onPress={logout}
        >
          <Text style={[styles.logoutText, { color: theme.danger }]}>Sign Out</Text>
        </TouchableOpacity>
      )}

      <Text style={[styles.version, { color: C.textMuted }]}>SentinelCare v1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingBottom: 40 },
  avatarSection: { alignItems: 'center', paddingTop: 70, paddingBottom: 24 },
  avatar: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  avatarText: { fontSize: 36, fontWeight: '800' },
  name: { fontSize: 22, fontWeight: '800' },
  email: { fontSize: 13, marginTop: 4 },
  card: { margin: 12, marginVertical: 6, borderRadius: 16, padding: 16, borderWidth: 1 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  cardTitle: { fontSize: 15, fontWeight: '700', marginBottom: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1 },
  rowLabel: { fontSize: 13 },
  rowValue: { fontSize: 13, fontWeight: '600' },
  connectPrompt: { padding: 14, borderRadius: 12, borderWidth: 1, alignItems: 'center', marginTop: 4 },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 },
  settingLabel: { fontSize: 15 },
  logoutBtn: { margin: 12, marginTop: 8, paddingVertical: 14, borderRadius: 14, alignItems: 'center', borderWidth: 1 },
  logoutText: { fontWeight: '700', fontSize: 15 },
  version: { textAlign: 'center', fontSize: 12, marginTop: 20 },
});
