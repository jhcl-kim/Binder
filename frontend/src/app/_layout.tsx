import { useEffect } from 'react';
import { Stack, usePathname, useRouter } from 'expo-router';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { CourseProvider } from '../context/CourseContext';

function RouteGuard() {
  const { user, isLoading } = useAuth();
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
        headerStyle: { backgroundColor: '#F6F9FF' },
        headerTintColor: '#0F2A5C',
        headerTitleStyle: { fontWeight: '700', color: '#0F2A5C' },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="register" options={{ headerShown: false }} />
      <Stack.Screen name="add_course" options={{ title: 'Add Course' }} />
      <Stack.Screen name="details" options={{ title: 'Course Details' }} />
      <Stack.Screen name="trash" options={{ title: 'Trash' }} />
      <Stack.Screen name="profile" options={{ title: 'Profile' }} />
      <Stack.Screen name="settings" options={{ title: 'Settings' }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <CourseProvider>
        <RouteGuard />
      </CourseProvider>
    </AuthProvider>
  );
}
