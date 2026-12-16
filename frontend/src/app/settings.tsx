import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { useAuth } from '../context/AuthContext';
import { apiChangePassword, apiDeleteAccount } from '../services/api';
import BottomNav from '../components/BottomNav';
import { useTheme } from '../context/ThemeContext';

export default function SettingsScreen() {
  const { logout } = useAuth();
  const { darkMode } = useTheme();

  // Change password state
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');

  // Delete account state
  const [deletePw, setDeletePw] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  async function handleChangePassword() {
    if (!currentPw || !newPw || !confirmPw) {
      setPwError('All password fields are required.');
      return;
    }
    if (newPw !== confirmPw) {
      setPwError('New passwords do not match.');
      return;
    }
    setPwLoading(true);
    setPwError('');
    setPwSuccess('');
    try {
      const response = await apiChangePassword(currentPw, newPw, confirmPw);
      await SecureStore.setItemAsync('token', response.token);
      setPwSuccess('Password changed successfully.');
      setCurrentPw('');
      setNewPw('');
      setConfirmPw('');
    } 
    catch (e: unknown) {
      setPwError(e instanceof Error ? e.message : 'Could not change password.');
    } 
    finally {
      setPwLoading(false);
    }
  }

  async function handleLogout() {
    await logout();
  }

  function confirmDeleteAccount() {
    Alert.alert(
      'Delete account',
      'This will permanently delete your account and all your courses. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => void handleDeleteAccount() },
      ]
    );
  }

  async function handleDeleteAccount() {
    if (!deletePw) {
      setDeleteError('Enter your password to confirm.');
      return;
    }
    setDeleteLoading(true);
    setDeleteError('');
    try {
      await apiDeleteAccount(deletePw);
      await logout();
    } catch (e: unknown) {
      setDeleteError(e instanceof Error ? e.message : 'Could not delete account.');
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <View style={[styles.screen, darkMode && styles.screenDark]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

        {/* Change password */}
        <Text style={[styles.sectionTitle, darkMode && styles.textLight]}>Change Password</Text>
        <TextInput style={[styles.input, darkMode && styles.inputDark]} placeholder="Current password" placeholderTextColor="#7A8AA8" value={currentPw} onChangeText={setCurrentPw} secureTextEntry />
        <TextInput style={[styles.input, darkMode && styles.inputDark]} placeholder="New password" placeholderTextColor="#7A8AA8" value={newPw} onChangeText={setNewPw} secureTextEntry />
        <TextInput style={[styles.input, darkMode && styles.inputDark]} placeholder="Confirm new password" placeholderTextColor="#7A8AA8" value={confirmPw} onChangeText={setConfirmPw} secureTextEntry />
        {pwError !== '' && <Text style={styles.error}>{pwError}</Text>}
        {pwSuccess !== '' && <Text style={styles.success}>{pwSuccess}</Text>}
        <Pressable style={styles.btn} onPress={() => void handleChangePassword()} disabled={pwLoading}>
          {pwLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Update password</Text>}
        </Pressable>

        <View style={styles.divider} />

        {/* Logout */}
        <Text style={styles.sectionTitle}>Account</Text>
        <Pressable style={styles.logoutBtn} onPress={() => void handleLogout()}>
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>

        <View style={styles.divider} />

        {/* Delete account */}
        <Text style={styles.sectionTitle}>Danger Zone</Text>
        <Text style={styles.dangerNote}>Enter your password then tap Delete account. This cannot be undone.</Text>
        <TextInput style={styles.input} placeholder="Your password" placeholderTextColor="#7A8AA8" value={deletePw} onChangeText={setDeletePw} secureTextEntry />
        {deleteError !== '' && <Text style={styles.error}>{deleteError}</Text>}
        <Pressable style={styles.deleteBtn} onPress={confirmDeleteAccount} disabled={deleteLoading}>
          {deleteLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.deleteBtnText}>Delete account</Text>}
        </Pressable>
      </ScrollView>
      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff' },
  screenDark: { backgroundColor: '#000' },
  textLight: { color: '#E6EEFF' },
  content: { padding: 24, paddingBottom: 100 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#0F2A5C', marginBottom: 14 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#BFD6F6', borderRadius: 10, paddingHorizontal: 14, height: 48, fontSize: 16, color: '#0F2A5C', marginBottom: 12 },
  inputDark: { backgroundColor: '#000', borderColor: '#38527B', color: '#E6EEFF' },
  error: { color: '#C0392B', fontSize: 14, marginBottom: 10 },
  success: { color: '#059669', fontSize: 14, marginBottom: 10 },
  btn: { backgroundColor: '#1D4ED8', borderRadius: 10, height: 48, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  divider: { height: 1, backgroundColor: '#DCE7F8', marginVertical: 28 },
  logoutBtn: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#BFD6F6', borderRadius: 10, height: 48, alignItems: 'center', justifyContent: 'center' },
  logoutText: { color: '#0F2A5C', fontWeight: '700', fontSize: 16 },
  dangerNote: { fontSize: 14, color: '#6B7A99', marginBottom: 12 },
  deleteBtn: { backgroundColor: '#C0392B', borderRadius: 10, height: 48, alignItems: 'center', justifyContent: 'center' },
  deleteBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
