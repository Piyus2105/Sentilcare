/**
 * EmergencyModal.tsx
 * Full-screen emergency overlay with contact list and alert actions.
 */
import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Animated,
} from 'react-native';
import { Theme } from '../theme';
import { EmergencyContact } from '../store/userStore';

interface EmergencyModalProps {
  visible: boolean;
  heartRate?: number;
  contacts: EmergencyContact[];
  onDismiss: () => void;
  onCallEmergency: () => void;
  theme: Theme;
}

export function EmergencyModal({
  visible,
  heartRate,
  contacts,
  onDismiss,
  onCallEmergency,
  theme,
}: EmergencyModalProps) {
  const C = theme.colors;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={[styles.container, { backgroundColor: C.surface }]}>
          {/* Header */}
          <View style={[styles.header, { backgroundColor: theme.danger + '22', borderColor: theme.danger }]}>
            <Text style={styles.headerIcon}>🚨</Text>
            <View style={styles.headerText}>
              <Text style={[styles.title, { color: theme.danger }]}>Emergency Alert</Text>
              {heartRate && (
                <Text style={[styles.subtitle, { color: C.textSecondary }]}>
                  Abnormal heart rate detected: {heartRate} BPM
                </Text>
              )}
            </View>
          </View>

          {/* Contacts */}
          <Text style={[styles.sectionLabel, { color: C.textSecondary }]}>
            NOTIFYING EMERGENCY CONTACTS
          </Text>
          <ScrollView style={styles.contactList} showsVerticalScrollIndicator={false}>
            {contacts.length === 0 ? (
              <Text style={{ color: C.textMuted, textAlign: 'center', padding: 16 }}>
                No emergency contacts added. Please add contacts in Profile.
              </Text>
            ) : (
              contacts.map((c) => (
                <View key={c.id} style={[styles.contact, { borderColor: C.cardBorder }]}>
                  <View style={[styles.avatar, { backgroundColor: theme.accentFaded }]}>
                    <Text style={[styles.avatarText, { color: theme.accent }]}>
                      {c.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.contactInfo}>
                    <Text style={[styles.contactName, { color: C.text }]}>{c.name}</Text>
                    <Text style={[styles.contactDetail, { color: C.textSecondary }]}>
                      {c.relationship} · {c.phone}
                    </Text>
                  </View>
                  <Text style={{ color: theme.success, fontSize: 12, fontWeight: '600' }}>
                    Notified ✓
                  </Text>
                </View>
              ))
            )}
          </ScrollView>

          {/* Actions */}
          <TouchableOpacity
            style={[styles.callBtn, { backgroundColor: theme.danger }]}
            onPress={onCallEmergency}
          >
            <Text style={styles.callBtnText}>📞 Call Emergency Services (112)</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.dismissBtn, { borderColor: C.cardBorder }]}
            onPress={onDismiss}
          >
            <Text style={[styles.dismissText, { color: C.textSecondary }]}>
              I'm Safe — Dismiss Alert
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  container: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    maxHeight: '85%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 14,
    marginBottom: 20,
  },
  headerIcon: { fontSize: 32 },
  headerText: { flex: 1 },
  title: { fontSize: 20, fontWeight: '800' },
  subtitle: { fontSize: 13, marginTop: 2 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  contactList: { maxHeight: 200, marginBottom: 16 },
  contact: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 12,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 16, fontWeight: '700' },
  contactInfo: { flex: 1 },
  contactName: { fontSize: 14, fontWeight: '600' },
  contactDetail: { fontSize: 12, marginTop: 1 },
  callBtn: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  callBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  dismissBtn: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
  },
  dismissText: { fontSize: 14, fontWeight: '600' },
});
