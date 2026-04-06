/**
 * EmergencyContactsScreen.tsx — CRUD for emergency contacts.
 */
import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  TextInput, Alert, ActivityIndicator,
} from 'react-native';
import { useUserStore, EmergencyContact } from '../store/userStore';
import { getTheme } from '../theme';
import { contactsApi } from '../services/api';

export function EmergencyContactsScreen() {
  const { theme: themeMode, contacts, setContacts, addContact, removeContact } = useUserStore();
  const theme = getTheme(themeMode);
  const C = theme.colors;
  const [adding, setAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', relationship: '' });

  useEffect(() => {
    contactsApi.getAll()
      .then((r) => setContacts(r.data || []))
      .catch(() => {});
  }, []);

  const handleAdd = async () => {
    if (!form.name || !form.phone) {
      Alert.alert('Required', 'Name and phone number are required.');
      return;
    }
    setLoading(true);
    try {
      const res = await contactsApi.create(form);
      addContact(res.data);
      setAdding(false);
      setForm({ name: '', phone: '', email: '', relationship: '' });
    } catch {
      Alert.alert('Error', 'Could not save contact. Check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert('Remove Contact', `Remove ${name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove', style: 'destructive',
        onPress: async () => {
          await contactsApi.delete(id).catch(() => {});
          removeContact(id);
        },
      },
    ]);
  };

  const InputFieldComponent = ({ label, value, onChange, placeholder, keyboardType, colors }: any) => (
    <View style={styles.inputGroup}>
      <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>{label}</Text>
      <TextInput
        style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.cardBorder }]}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        keyboardType={keyboardType}
      />
    </View>
  );

  return (
    <ScrollView style={[styles.screen, { backgroundColor: C.background }]} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: C.text }]}>Emergency Contacts</Text>
        <TouchableOpacity
          onPress={() => setAdding(!adding)}
          style={[styles.addBtn, { backgroundColor: theme.accent }]}
        >
          <Text style={styles.addBtnText}>{adding ? '✕' : '+ Add'}</Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.subtitle, { color: C.textSecondary }]}>
        These contacts will be notified via SMS and email during a health emergency.
      </Text>

      {/* Add form */}
      {adding && (
        <View style={[styles.form, { backgroundColor: C.card, borderColor: C.cardBorder }]}>
          <Text style={[styles.formTitle, { color: C.text }]}>New Contact</Text>
          <InputFieldComponent label="Full Name *" value={form.name} onChange={(v: string) => setForm({ ...form, name: v })} placeholder="John Doe" colors={C} />
          <InputFieldComponent label="Phone *" value={form.phone} onChange={(v: string) => setForm({ ...form, phone: v })} placeholder="+91 9876543210" keyboardType="phone-pad" colors={C} />
          <InputFieldComponent label="Email" value={form.email} onChange={(v: string) => setForm({ ...form, email: v })} placeholder="john@example.com" keyboardType="email-address" colors={C} />
          <InputFieldComponent label="Relationship" value={form.relationship} onChange={(v: string) => setForm({ ...form, relationship: v })} placeholder="Parent, Spouse, Doctor..." colors={C} />
          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: loading ? C.textMuted : theme.accent }]}
            onPress={handleAdd}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>Save Contact</Text>}
          </TouchableOpacity>
        </View>
      )}

      {/* Contacts list */}
      {contacts.length === 0 ? (
        <View style={styles.empty}>
          <Text style={{ fontSize: 48 }}>👥</Text>
          <Text style={[styles.emptyTitle, { color: C.text }]}>No Contacts Added</Text>
          <Text style={[styles.emptyText, { color: C.textMuted }]}>
            Add emergency contacts so they can be alerted if you need help.
          </Text>
        </View>
      ) : (
        contacts.map((c) => (
          <View key={c.id} style={[styles.contactCard, { backgroundColor: C.card, borderColor: C.cardBorder }]}>
            <View style={[styles.avatar, { backgroundColor: theme.accentFaded }]}>
              <Text style={[styles.avatarText, { color: theme.accent }]}>
                {c.name.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.contactInfo}>
              <Text style={[styles.contactName, { color: C.text }]}>{c.name}</Text>
              <Text style={[styles.contactDetail, { color: C.textSecondary }]}>{c.relationship}</Text>
              <Text style={[styles.contactDetail, { color: C.textMuted }]}>{c.phone}</Text>
            </View>
            <TouchableOpacity onPress={() => handleDelete(c.id, c.name)}>
              <Text style={{ color: theme.danger, fontSize: 20 }}>🗑</Text>
            </TouchableOpacity>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 8 },
  title: { fontSize: 28, fontWeight: '800' },
  addBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  addBtnText: { color: '#fff', fontWeight: '700' },
  subtitle: { fontSize: 13, paddingHorizontal: 20, marginBottom: 16, lineHeight: 20 },
  form: { margin: 12, padding: 16, borderRadius: 16, borderWidth: 1 },
  formTitle: { fontSize: 16, fontWeight: '700', marginBottom: 16 },
  inputGroup: { marginBottom: 12 },
  inputLabel: { fontSize: 12, fontWeight: '600', marginBottom: 4, textTransform: 'uppercase' },
  input: { borderRadius: 10, padding: 12, fontSize: 14, borderWidth: 1 },
  saveBtn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  empty: { alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 18, fontWeight: '700', marginTop: 12, marginBottom: 8 },
  emptyText: { fontSize: 13, textAlign: 'center', lineHeight: 20 },
  contactCard: { flexDirection: 'row', alignItems: 'center', margin: 12, marginVertical: 4, padding: 14, borderRadius: 14, borderWidth: 1, gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 20, fontWeight: '700' },
  contactInfo: { flex: 1 },
  contactName: { fontSize: 15, fontWeight: '700' },
  contactDetail: { fontSize: 12, marginTop: 1 },
});
