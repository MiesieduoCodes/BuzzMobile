import React, { createContext, useContext, ReactNode } from 'react';
import { useThemeStore } from '../stores/themeStore';
import { Theme } from '../constants/themes';

interface ThemeContextType {
  theme: Theme;
  colors: Theme['colors'];
  isPremiumUser: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const { currentTheme, isPremiumUser } = useThemeStore();

  const themeContext: ThemeContextType = {
    theme: currentTheme,
    colors: currentTheme.colors,
    isPremiumUser,
  };

  return (
    <ThemeContext.Provider value={themeContext}>
      {children}
    </ThemeContext.Provider>
  );
};
