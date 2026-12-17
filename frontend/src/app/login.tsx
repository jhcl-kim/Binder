import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useNetInfo } from '@react-native-community/netinfo';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const OFFLINE_ERROR = 'No internet connection. Check your network and try again.';

export default function LoginScreen() {
  const { login } = useAuth();
  const { darkMode } = useTheme();
  const netInfo = useNetInfo();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (netInfo.isConnected === false) {
      setError(OFFLINE_ERROR);
      return;
    }
    if (!email || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await login(email, password);
    } 
    catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Login failed.');
    } 
    finally {
      setLoading(false);
    }
  }

  return (
    <View style={[styles.screen, darkMode && styles.screenDark]}>
      <View style={[styles.card, darkMode && styles.cardDark]}>
        <Text style={[styles.appName, darkMode && styles.textLight]}>Binder</Text>
        <Text style={[styles.subtitle, darkMode && styles.textMuted]}>Course Planner</Text>
        <Text style={[styles.catchPhrase]}>&quot;What if your notes actually taught you back?&quot;</Text>

        <TextInput
          style={[styles.input, darkMode && styles.inputDark]}
          placeholder="Email"
          placeholderTextColor="#7A8AA8"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <View style={[styles.passwordBox, darkMode && styles.inputDark]}>
          <TextInput style={[styles.passwordInput, darkMode && styles.textLight]} placeholder="Password" placeholderTextColor="#7A8AA8" value={password} onChangeText={setPassword} secureTextEntry={!showPassword}/>
          <Pressable onPress={() => setShowPassword(!showPassword)} accessibilityLabel={showPassword ? 'Hide password' : 'Show password'} hitSlop={10}>
            <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={22} color="#5B6B8C" />
          </Pressable>
        </View>

        {(netInfo.isConnected === false || error !== '') && (
          <Text style={styles.error}>{netInfo.isConnected === false ? OFFLINE_ERROR : error}</Text>
        )}

        <Pressable style={styles.btn} onPress={() => void handleLogin()} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Login</Text>}
        </Pressable>
        

        <Link href="/register" asChild>
          <Pressable style={styles.linkBtn}>
          <Text style={[styles.linkText, darkMode && styles.textMuted]}>Don&apos;t have an account? <Text style={styles.linkBold}>Register</Text></Text>
          </Pressable>
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    padding: 24,
  },
  screenDark: { 
    backgroundColor: '#000' 
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: '#DCE7F8',
  },
  cardDark: { 
    backgroundColor: '#000', 
    borderColor: '#2D3D58' 
  },
  appName: {
    fontSize: 32,
    fontWeight: '800',
    color: '#0F2A5C',
    textAlign: 'center',
  },
  textLight: { 
    color: '#E6EEFF' 
  },
  textMuted: { 
    color: '#d7c8ee' 
  },
  subtitle: {
    fontSize: 17,
    color: '#6B7A99',
    textAlign: 'center'
  },
  catchPhrase: {
    fontSize: 14,
    color: '#1f85f9',
    textAlign: 'center',
    marginBottom: 32,
  },
  inputDark: { 
    backgroundColor: '#000', 
    borderColor: '#38527B', 
    color: '#E6EEFF' 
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
