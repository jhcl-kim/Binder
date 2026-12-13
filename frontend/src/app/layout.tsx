import { useEffect } from 'react';
import { Slot, useRouter, usePathname } from 'expo-router';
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

  return <Slot />;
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
