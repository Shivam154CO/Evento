'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { ThemeProvider as NextThemesProvider } from 'next-themes';

type Theme = 'light' | 'dark' | 'blue' | 'purple' | 'green' | 'orange';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  themes: { value: Theme; label: string; colors: { primary: string; secondary: string; accent: string } }[];
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const themes = [
  {
    value: 'light' as Theme,
    label: 'Light',
    colors: { primary: 'from-indigo-600 via-purple-600 to-pink-600', secondary: 'from-slate-50 via-blue-50 to-indigo-50', accent: 'slate' }
  },
  {
    value: 'dark' as Theme,
    label: 'Dark',
    colors: { primary: 'from-slate-800 via-slate-700 to-slate-600', secondary: 'from-slate-900 via-slate-800 to-slate-700', accent: 'slate' }
  },
  {
    value: 'blue' as Theme,
    label: 'Blue',
    colors: { primary: 'from-blue-600 via-cyan-600 to-teal-600', secondary: 'from-blue-50 via-cyan-50 to-teal-50', accent: 'blue' }
  },
  {
    value: 'purple' as Theme,
    label: 'Purple',
    colors: { primary: 'from-purple-600 via-violet-600 to-indigo-600', secondary: 'from-purple-50 via-violet-50 to-indigo-50', accent: 'purple' }
  },
  {
    value: 'green' as Theme,
    label: 'Green',
    colors: { primary: 'from-emerald-600 via-green-600 to-teal-600', secondary: 'from-emerald-50 via-green-50 to-teal-50', accent: 'emerald' }
  },
  {
    value: 'orange' as Theme,
    label: 'Orange',
    colors: { primary: 'from-orange-600 via-red-600 to-pink-600', secondary: 'from-orange-50 via-red-50 to-pink-50', accent: 'orange' }
  }
];

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [currentTheme, setCurrentTheme] = useState<Theme>('light');

  useEffect(() => {
    const saved = localStorage.getItem('analytics-theme') as Theme;
    if (saved && themes.find(t => t.value === saved)) {
      setCurrentTheme(saved);
    }
  }, []);

  const setTheme = (theme: Theme) => {
    setCurrentTheme(theme);
    localStorage.setItem('analytics-theme', theme);
  };

  const themeData = themes.find(t => t.value === currentTheme) || themes[0];

  return (
    <NextThemesProvider attribute="class" defaultTheme="light" enableSystem>
      <ThemeContext.Provider value={{ theme: currentTheme, setTheme, themes }}>
        <div className={`min-h-screen transition-colors duration-500 ${
          currentTheme === 'dark' ? 'bg-slate-900 text-white' : 'bg-white text-slate-900'
        }`}>
          {children}
        </div>
      </ThemeContext.Provider>
    </NextThemesProvider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

export function getThemeColors(theme: Theme) {
  return themes.find(t => t.value === theme)?.colors || themes[0].colors;
}
