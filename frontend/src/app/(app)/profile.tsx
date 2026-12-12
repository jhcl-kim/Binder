import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { apiUpdateProfile } from '../../services/api';
import BottomNav from '../../components/BottomNav';

export default function ProfileScreen() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setName(user?.name ?? '');
    setEmail(user?.email ?? '');
  }, [user]);

  async function handleSave() {
    if (!name.trim() || !email.trim()) {
      setError('Name and email are required.');
      return;
    }
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await apiUpdateProfile({ name: name.trim(), email: email.trim() });
      setUser(res.data);
      setSuccess('Profile updated successfully.');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Could not update profile.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

        {/* Avatar circle */}
        <View style={styles.avatarWrapper}>
          <View style={styles.avatar}>
            <Text style={styles.avatarInitial}>{user?.name?.trim().charAt(0).toUpperCase() || '?'}</Text>
          </View>
          <Text style={styles.avatarName}>{user?.name}</Text>
          <Text style={styles.avatarEmail}>{user?.email}</Text>
        </View>

        {/* Edit fields */}
        <Text style={styles.label}>Full name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Your name"
          placeholderTextColor="#7A8AA8"
        />

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="you@email.com"
          placeholderTextColor="#7A8AA8"
          autoCapitalize="none"
          keyboardType="email-address"
        />

        {error !== '' && <Text style={styles.error}>{error}</Text>}
        {success !== '' && <Text style={styles.success}>{success}</Text>}

        <Pressable style={styles.btn} onPress={() => void handleSave()} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Save changes</Text>}
        </Pressable>
      </ScrollView>
      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F6F9FF' },
  content: { padding: 24, paddingBottom: 100 },
  avatarWrapper: { alignItems: 'center', marginBottom: 32 },
  avatar: { width: 96, height: 96, borderRadius: 48, backgroundColor: '#EAF2FF', alignItems: 'center', justifyContent: 'center', marginBottom: 12, borderWidth: 2, borderColor: '#BFD6F6' },
  avatarInitial: { fontSize: 40, fontWeight: '700', color: '#1D4ED8' },
  avatarName: { fontSize: 20, fontWeight: '700', color: '#0F2A5C' },
  avatarEmail: { fontSize: 14, color: '#6B7A99', marginTop: 4 },
  label: { fontSize: 14, color: '#6B7A99', marginBottom: 6 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#BFD6F6', borderRadius: 10, paddingHorizontal: 14, height: 48, fontSize: 16, color: '#0F2A5C', marginBottom: 16 },
  error: { color: '#C0392B', fontSize: 14, marginBottom: 10 },
  success: { color: '#059669', fontSize: 14, marginBottom: 10 },
  btn: { backgroundColor: '#1D4ED8', borderRadius: 10, height: 48, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
