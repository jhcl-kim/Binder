import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { Link } from 'expo-router';
import { useAuth } from '../../context/AuthContext';

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await login(email, password);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Login failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.screen}>
      <View style={styles.card}>
        <Text style={styles.appName}>Graham</Text>
        <Text style={styles.subtitle}>Course Planner</Text>

        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#7A8AA8"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#7A8AA8"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        {error !== '' && <Text style={styles.error}>{error}</Text>}

        <Pressable style={styles.btn} onPress={() => void handleLogin()} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Login</Text>}
        </Pressable>

        <Link href="/(auth)/register" asChild>
          <Pressable style={styles.linkBtn}>
            <Text style={styles.linkText}>Don't have an account? <Text style={styles.linkBold}>Register</Text></Text>
          </Pressable>
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F6F9FF',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: '#DCE7F8',
  },
  appName: {
    fontSize: 32,
    fontWeight: '800',
    color: '#0F2A5C',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: '#6B7A99',
    textAlign: 'center',
    marginBottom: 32,
  },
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
