import React, { createContext, useContext, useEffect } from 'react';
import { oneOf, usePersistentState } from '../hooks/usePersistentState';

const THEMES = ['system', 'light', 'dark'] as const;
export type ThemePreference = (typeof THEMES)[number];

interface ThemeContextType {
  theme: ThemePreference;
  setTheme: (theme: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

// La barra d'estat del mòbil pren el color de la barra superior (surface), resolt segons el tema actiu.
// Es llegeix del CSS perquè el valor només es defineixi a src/styles/.
function syncThemeColor() {
  const probe = document.createElement('div');
  probe.style.color = 'var(--color-surface)';
  document.body.appendChild(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute('content', color));
}

// «system» treu l'atribut i el CSS segueix prefers-color-scheme; així no cal JavaScript per al tema del sistema
export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = usePersistentState<ThemePreference>('theme', 'system', oneOf(...THEMES));

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'system') delete root.dataset.theme;
    else root.dataset.theme = theme;
    syncThemeColor();
    if (theme !== 'system') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change', syncThemeColor);
    return () => media.removeEventListener('change', syncThemeColor);
  }, [theme]);

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
};

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
