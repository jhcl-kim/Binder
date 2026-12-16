import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, ActivityIndicator, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { apiUpdateProfile } from '../services/api';
import BottomNav from '../components/BottomNav';
import { useTheme } from '../context/ThemeContext';

export default function ProfileScreen() {
  const { user, setUser, logout } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const { darkMode, setDarkMode } = useTheme();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const dark = darkMode;

  async function handleSave() {
    if (!name.trim() || !email.trim()) {
      setError('Name and email are required.');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');
    try {
      const response = await apiUpdateProfile({ name: name.trim(), email: email.trim() });
      setUser(response.data);
      setMessage('Profile saved.');
    } 
    catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Could not save profile.');
    } 
    finally {
      setLoading(false);
    }
  }

  async function handleSwitchAccount() {
    await logout();
  }

  return (
    <View style={[styles.screen, dark && styles.screenDark]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()} hitSlop={10} accessibilityLabel="Go back">
            <Ionicons name="arrow-back" size={27} color={dark ? '#E6EEFF' : '#0F2A5C'} />
          </Pressable>

          <Text style={[styles.title, dark && styles.textLight]}>Profile</Text>
          <View style={styles.themeControl}>
            <Ionicons name={dark ? 'moon' : 'moon-outline'} size={22} color={dark ? '#FACC15' : '#0F2A5C'} />
            <Switch value={darkMode} onValueChange={(value) => void setDarkMode(value)} trackColor={{ false: '#C9D4E8', true: '#2563EB' }} thumbColor="#fff" accessibilityLabel="Dark mode" />
          </View>
        </View>

        <View style={styles.avatarSection}>
          <View style={[styles.avatar, dark && styles.avatarDark]}>
            <Text style={styles.avatarInitial}>{user?.name?.trim().charAt(0).toUpperCase() || '?'}</Text>
          </View>
          
          <Text style={[styles.name, dark && styles.textLight]}>{user?.name}</Text>
          <Text style={[styles.email, dark && styles.textMuted]}>{user?.email}</Text>
        </View>

        <Text style={[styles.label, dark && styles.textMuted]}>Full name</Text>
        <TextInput style={[styles.input, dark && styles.inputDark]} value={name} onChangeText={setName} placeholder="Your name" placeholderTextColor="#7A8AA8" />

        <Text style={[styles.label, dark && styles.textMuted]}>Email</Text>
        <TextInput style={[styles.input, dark && styles.inputDark]} value={email} onChangeText={setEmail} placeholder="you@email.com" placeholderTextColor="#7A8AA8" autoCapitalize="none" keyboardType="email-address" />

        <Pressable style={styles.passwordLink} onPress={() => router.push('/settings')}>
          <Text style={styles.passwordLinkText}>Change password</Text>
          <Ionicons name="chevron-forward" size={18} color="#2563EB" />
        </Pressable>

        {error !== '' && <Text style={styles.error}>{error}</Text>}
        {message !== '' && <Text style={styles.success}>{message}</Text>}

        <Pressable style={styles.saveButton} onPress={() => void handleSave()} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveButtonText}>Save changes</Text>}
        </Pressable>

        <Pressable style={styles.switchAccountButton} onPress={() => void handleSwitchAccount()}>
          <Text style={styles.switchAccountText}>Switch Account</Text>
        </Pressable>

        <View style={[styles.divider, dark && styles.dividerDark]} />
        <Pressable style={styles.logoutButton} onPress={() => void logout()}>
          <Ionicons name="log-out-outline" size={19} color={dark ? '#E6EEFF' : '#0F2A5C'} />
          <Text style={[styles.logoutText, dark && styles.textLight]}>Log out</Text>
        </Pressable>
      </ScrollView>
      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff' },
  screenDark: { backgroundColor: '#000' },
  content: { padding: 24, paddingBottom: 40 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 38 },
  title: { fontSize: 26, fontWeight: '800', color: '#0F2A5C', marginLeft: -44 },
  themeControl: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  avatarSection: { alignItems: 'center', marginBottom: 28 },
  avatar: { width: 82, height: 82, borderRadius: 41, alignItems: 'center', justifyContent: 'center', backgroundColor: '#EAF2FF', borderWidth: 2, borderColor: '#BFD6F6', marginBottom: 10 },
  avatarDark: { backgroundColor: '#1F3357', borderColor: '#41649C' },
  avatarInitial: { color: '#2563EB', fontWeight: '800', fontSize: 34 },
  name: { color: '#0F2A5C', fontSize: 18, fontWeight: '800' },
  email: { color: '#6B7A99', fontSize: 14, marginTop: 3 },
  label: { color: '#6B7A99', fontSize: 14, marginBottom: 6 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#BFD6F6', borderRadius: 10, paddingHorizontal: 14, height: 48, fontSize: 16, color: '#0F2A5C', marginBottom: 15 },
  inputDark: { backgroundColor: '#000', borderColor: '#38527B', color: '#E6EEFF' },
  passwordLink: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 7, marginBottom: 12 },
  passwordLinkText: { color: '#2563EB', fontSize: 14, fontWeight: '700' },
  error: { color: '#DC2626', marginBottom: 10, textAlign: 'center' },
  success: { color: '#059669', marginBottom: 10, textAlign: 'center' },
  saveButton: { height: 48, borderRadius: 10, backgroundColor: '#2856D7', justifyContent: 'center', alignItems: 'center' },
  saveButtonText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  switchAccountButton: { alignItems: 'center', paddingVertical: 22 },
  switchAccountText: { color: '#1450E7', fontWeight: '700', fontSize: 14 },
  divider: { height: 1, backgroundColor: '#6B7280', marginHorizontal: 16 },
  dividerDark: { backgroundColor: '#5B6B84' },
  logoutButton: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 7, paddingVertical: 20 },
  logoutText: { color: '#0F2A5C', fontSize: 14, fontWeight: '600' },
  textLight: { color: '#E6EEFF' },
  textMuted: { color: '#A8B5CE' },
});
