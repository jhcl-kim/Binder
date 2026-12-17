import { useEffect } from 'react';
import { Stack, usePathname, useRouter } from 'expo-router';
import { Text, View, StyleSheet } from 'react-native';
import { useNetInfo } from '@react-native-community/netinfo';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { CourseProvider } from '../context/CourseContext';
import { ThemeProvider, useTheme } from '../context/ThemeContext';

function RouteGuard() {
  const { user, isLoading } = useAuth();
  const { darkMode } = useTheme();
  const netInfo = useNetInfo();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const onAuthScreen = pathname === '/login' || pathname === '/register';

    if (!user && !onAuthScreen) {
      router.replace('/login');
    } else if (user && onAuthScreen) {
      router.replace('/');
    }
  }, [user, isLoading, pathname, router]);

  return (
    <View style={styles.container}>
      {netInfo.isConnected === false && (
        <View style={styles.offlineBanner}>
          <Text style={styles.offlineTitle}>No internet connection</Text>
          <Text style={styles.offlineText}>Reconnect to continue using Binder.</Text>
        </View>
      )}
      <View style={styles.routes}>
        <Stack
          screenOptions={{
            animation: 'none',
            headerStyle: { backgroundColor: darkMode ? '#000' : '#fff' },
            headerTintColor: darkMode ? '#E6EEFF' : '#0F2A5C',
            headerTitleStyle: { fontWeight: '700', color: darkMode ? '#E6EEFF' : '#0F2A5C' },
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen name="register" options={{ headerShown: false }} />
          <Stack.Screen name="add_course" options={{ title: 'Add Course' }} />
          <Stack.Screen name="details" options={{ title: 'Course Details' }} />
          <Stack.Screen name="trash" options={{ title: 'Trash' }} />
          <Stack.Screen name="profile" options={{ headerShown: false }} />
          <Stack.Screen name="settings" options={{ title: 'Settings' }} />
        </Stack>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  routes: {
    flex: 1,
  },
  offlineBanner: {
    backgroundColor: '#C0392B',
    paddingTop: 48,
    paddingBottom: 10,
    paddingHorizontal: 16,
  },
  offlineTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '800',
  },
  offlineText: {
    color: '#fff',
    fontSize: 13,
    marginTop: 2,
  },
});

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CourseProvider>
          <RouteGuard />
        </CourseProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
