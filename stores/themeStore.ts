import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Theme, allThemes, defaultTheme } from '../constants/themes';

interface ThemeStore {
  currentTheme: Theme;
  isPremiumUser: boolean;
  setTheme: (theme: Theme) => void;
  setPremiumUser: (isPremium: boolean) => void;
  getAvailableThemes: () => Theme[];
  isThemePremium: (themeId: string) => boolean;
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set, get) => ({
      currentTheme: defaultTheme,
      isPremiumUser: false,
      
      setTheme: (theme) => {
        set({ currentTheme: theme });
      },
      
      setPremiumUser: (isPremium) => {
        set({ isPremiumUser: isPremium });
      },
      
      getAvailableThemes: () => {
        const { isPremiumUser } = get();
        if (isPremiumUser) {
          return allThemes;
        }
        return allThemes.filter((theme: Theme) => theme.category === 'free');
      },
      
      isThemePremium: (themeId) => {
        const theme = allThemes.find((t: Theme) => t.id === themeId);
        return theme?.category === 'premium';
      },
    }),
    {
      name: 'theme-storage',
      partialize: (state) => ({
        currentThemeId: state.currentTheme.id,
        isPremiumUser: state.isPremiumUser,
      }),
      onRehydrateStorage: (state) => {
        const storedState = state as any;
        if (storedState?.currentThemeId) {
          const theme = allThemes.find((t: Theme) => t.id === storedState.currentThemeId);
          if (theme) {
            return { currentTheme: theme, isPremiumUser: storedState.isPremiumUser || false };
          }
        }
        return { currentTheme: defaultTheme, isPremiumUser: false };
      },
    }
  )
);

export { allThemes, defaultTheme };
