import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import * as SecureStore from 'expo-secure-store';
import { apiLogin, apiLogout, apiMe, apiRegister } from '../services/api';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type User = {
  id: number;
  name: string;
  email: string;
  avatar_url: string | null;
};

type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, confirmPassword: string) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User | null) => void;
};

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // On app launch: check if a token is stored and validate it.
  useEffect(() => {
    async function loadUser() {
      try {
        const token = await SecureStore.getItemAsync('token');
        if (token) {
          const data = await apiMe();
          setUser(data.user);
        }
      } catch {
        // Token invalid or expired — clear it.
        await SecureStore.deleteItemAsync('token');
      } finally {
        setIsLoading(false);
      }
    }
    void loadUser();
  }, []);

  async function login(email: string, password: string) {
    const data = await apiLogin(email, password);
    await SecureStore.setItemAsync('token', data.token);
    setUser(data.user);
  }

  async function register(name: string, email: string, password: string, confirmPassword: string) {
    const data = await apiRegister(name, email, password, confirmPassword);
    await SecureStore.setItemAsync('token', data.token);
    setUser(data.user);
  }

  async function logout() {
    try {
      await apiLogout();
    } catch {
      // Even if the API call fails, clear the local token.
    }
    await SecureStore.deleteItemAsync('token');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
