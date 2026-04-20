import React, { createContext, useContext, useState, useEffect } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  isDark: boolean;
  colors: typeof darkColors;
}

const lightColors = {
  bg: '#f8f9fa',
  surface: '#ffffff',
  surfaceAlt: '#f0f0f0',
  border: '#e0e0e0',
  accent: '#4f8ef7',
  accentLight: '#eef3ff',
  text: '#222',
  textSub: '#666',
  textMuted: '#aaa',
  headerBg: '#4f8ef7',
  headerText: '#fff',
  cardBg: '#eef3ff',
  cardText: '#4f8ef7',
  ratioBg: '#f5f5f5',
  ratioText: '#555',
  canvasIdle: '#f0f0f0',
  canvasActive: '#eef3ff',
  buttonDanger: '#e74c3c',
};

const darkColors: typeof lightColors = {
  bg: '#1a1a2e',
  surface: '#16213e',
  surfaceAlt: '#0f3460',
  border: '#2a2a4a',
  accent: '#4f8ef7',
  accentLight: '#1e2a4a',
  text: '#e0e0e0',
  textSub: '#aaa',
  textMuted: '#666',
  headerBg: '#0f3460',
  headerText: '#e0e0e0',
  cardBg: '#1e2a4a',
  cardText: '#7ab3ff',
  ratioBg: '#0f3460',
  ratioText: '#ccc',
  canvasIdle: '#12122a',
  canvasActive: '#1a2540',
  buttonDanger: '#c0392b',
};

export const ThemeContext = createContext<ThemeContextType>({
  theme: 'light',
  toggleTheme: () => {},
  isDark: false,
  colors: lightColors,
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>(() => {
    return (localStorage.getItem('pme-theme') as Theme) || 'light';
  });

  const toggleTheme = () => {
    setTheme(t => {
      const next = t === 'light' ? 'dark' : 'light';
      localStorage.setItem('pme-theme', next);
      return next;
    });
  };

  const isDark = theme === 'dark';
  const colors = isDark ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, isDark, colors }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
