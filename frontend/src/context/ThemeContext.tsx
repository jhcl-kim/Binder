import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import * as SecureStore from 'expo-secure-store';

type ThemeContextValue = {
  darkMode: boolean;
  isLoadingTheme: boolean;
  setDarkMode: (value: boolean) => Promise<void>;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);
const THEME_KEY = 'binder_dark_mode';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [darkMode, setDarkModeState] = useState(false);
  const [isLoadingTheme, setIsLoadingTheme] = useState(true);

  useEffect(() => {
    async function loadTheme() {
      try {
        const savedTheme = await SecureStore.getItemAsync(THEME_KEY);
        setDarkModeState(savedTheme === 'true');
      } 
      finally {
        setIsLoadingTheme(false);
      }
    }
    void loadTheme();
  }, []);

  async function setDarkMode(value: boolean) {
    setDarkModeState(value);
    await SecureStore.setItemAsync(THEME_KEY, String(value));
  }

  return <ThemeContext.Provider value={{ darkMode, isLoadingTheme, setDarkMode }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) 
    throw new Error('useTheme must be used within ThemeProvider');
  return context;
}
