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
      onRehydrateStorage: () => undefined => {
        return (state?: { currentThemeId: string; isPremiumUser: boolean }, error?: unknown) => {
          // Rehydration will be handled by the store's default values
          // No need to manually set state here
        };
      },
    }
  )
);

export { allThemes, defaultTheme };
