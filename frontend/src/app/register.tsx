import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function RegisterScreen() {
  const { register } = useAuth();
  const { darkMode } = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    if (!name || !email || !password || !confirmPassword) {
      setError('All fields are required.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await register(name, email, password, confirmPassword);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={[styles.screen, darkMode && styles.screenDark]} keyboardShouldPersistTaps="handled">
      <View style={[styles.card, darkMode && styles.cardDark]}>
        <Text style={[styles.heading, darkMode && styles.textLight]}>Create account</Text>

        <TextInput
          style={[styles.input, darkMode && styles.inputDark]}
          placeholder="Full name"
          placeholderTextColor="#7A8AA8"
          value={name}
          onChangeText={setName}
        />
        <TextInput
          style={[styles.input, darkMode && styles.inputDark]}
          placeholder="Email"
          placeholderTextColor="#7A8AA8"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <PasswordInput
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          visible={showPassword}
          onToggle={() => setShowPassword(!showPassword)}
        />
        <PasswordInput
          placeholder="Confirm password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          visible={showConfirmPassword}
          onToggle={() => setShowConfirmPassword(!showConfirmPassword)}
        />

        {error !== '' && <Text style={styles.error}>{error}</Text>}

        <Pressable style={styles.btn} onPress={() => void handleRegister()} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Register</Text>}
        </Pressable>

        <Link href="/login" asChild>
          <Pressable style={styles.linkBtn}>
          <Text style={[styles.linkText, darkMode && styles.textMuted]}>Already have an account? <Text style={styles.linkBold}>Login</Text></Text>
          </Pressable>
        </Link>
      </View>
    </ScrollView>
  );
}

function PasswordInput({ placeholder, value, onChangeText, visible, onToggle }: {
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  visible: boolean;
  onToggle: () => void;
}) {
  return (
    <View style={styles.passwordBox}>
      <TextInput
        style={styles.passwordInput}
        placeholder={placeholder}
        placeholderTextColor="#7A8AA8"
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={!visible}
      />
      <Pressable onPress={onToggle} accessibilityLabel={visible ? `Hide ${placeholder}` : `Show ${placeholder}`} hitSlop={10}>
        <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={22} color="#5B6B8C" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flexGrow: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    padding: 24,
  },
  screenDark: { backgroundColor: '#000' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: '#DCE7F8',
  },
  cardDark: { backgroundColor: '#000', borderColor: '#2D3D58' },
  textLight: { color: '#E6EEFF' },
  textMuted: { color: '#A8B5CE' },
  heading: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0F2A5C',
    textAlign: 'center',
    marginBottom: 24,
  },
  inputDark: { backgroundColor: '#000', borderColor: '#38527B', color: '#E6EEFF' },
  input: {
    backgroundColor: '#F6F9FF',
    borderWidth: 1,
    borderColor: '#BFD6F6',
    borderRadius: 10,
    paddingHorizontal: 14,
    height: 48,
    fontSize: 16,
    color: '#0F2A5C',
    marginBottom: 12,
  },
  passwordBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F6F9FF',
    borderWidth: 1,
    borderColor: '#BFD6F6',
    borderRadius: 10,
    paddingHorizontal: 14,
    height: 48,
    marginBottom: 12,
  },
  passwordInput: {
    flex: 1,
    fontSize: 16,
    color: '#0F2A5C',
  },
  error: {
    color: '#C0392B',
    fontSize: 14,
    marginBottom: 10,
  },
  btn: {
    backgroundColor: '#1D4ED8',
    borderRadius: 10,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  btnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  linkBtn: {
    marginTop: 20,
    alignItems: 'center',
  },
  linkText: {
    color: '#6B7A99',
    fontSize: 14,
  },
  linkBold: {
    color: '#1D4ED8',
    fontWeight: '700',
  },
});
