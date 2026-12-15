import { useEffect } from 'react';
import { Stack, usePathname, useRouter } from 'expo-router';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { CourseProvider } from '../context/CourseContext';
import { ThemeProvider, useTheme } from '../context/ThemeContext';

function RouteGuard() {
  const { user, isLoading } = useAuth();
  const { darkMode } = useTheme();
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
  );
}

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
