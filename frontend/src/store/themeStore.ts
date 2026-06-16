import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ThemeState {
  isDark: boolean;
  toggle: () => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      isDark: false,
      toggle: () => {
        const newDark = !get().isDark;
        set({ isDark: newDark });
        document.documentElement.classList.toggle('dark', newDark);
      },
    }),
    { name: 'qm-theme' }
  )
);

// Initialize theme on load
export const initTheme = () => {
  const stored = localStorage.getItem('qm-theme');
  if (stored) {
    const { state } = JSON.parse(stored);
    if (state?.isDark) {
      document.documentElement.classList.add('dark');
    }
  }
};
