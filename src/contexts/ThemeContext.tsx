import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  type ReactNode,
} from 'react';
import { ThemeProvider as StyledThemeProvider } from 'styled-components';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { buildTheme } from '@/theme/themes';
import type { Density } from '@/theme/tokens';

type ThemeMode = 'light' | 'dark';

export interface ThemeContextValue {
  mode: ThemeMode;
  setMode: (m: ThemeMode) => void;
  toggleMode: () => void;
  density: Density;
  setDensity: (d: Density) => void;
  accent: string;
  setAccent: (hex: string) => void;
  hideBalances: boolean;
  setHideBalances: (v: boolean) => void;
  notificationsEnabled: boolean;
  setNotificationsEnabled: (v: boolean) => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

interface Props {
  children: ReactNode;
}

export function ThemeProvider({ children }: Props) {
  const [mode, setMode] = useLocalStorage<ThemeMode>('oc.theme', 'dark');
  const [density, setDensity] = useLocalStorage<Density>('oc.density', 'comfortable');
  const [accent, setAccent] = useLocalStorage<string>('oc.accent', '#7C9CFF');
  const [hideBalances, setHideBalances] = useLocalStorage<boolean>('oc.hideBalances', false);
  const [notificationsEnabled, setNotificationsEnabled] = useLocalStorage<boolean>('oc.notifications', true);

  const toggleMode = useCallback(
    () => setMode(mode === 'dark' ? 'light' : 'dark'),
    [mode, setMode],
  );

  // Reflect mode + tokens on <html> for any non-styled-components consumers
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', mode);
    const t = buildTheme(mode, density, accent);
    root.style.setProperty('--accent', t.accent);
    root.style.setProperty('--accent-strong', t.accentStrong);
    root.style.setProperty('--accent-soft', t.accentSoft);
    root.style.setProperty('--accent-line', t.accentLine);
    root.style.setProperty('--border', t.colors.border);
    root.style.setProperty('--text3', t.colors.text3);
  }, [mode, density, accent]);

  const theme = useMemo(() => buildTheme(mode, density, accent), [mode, density, accent]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      setMode,
      toggleMode,
      density,
      setDensity,
      accent,
      setAccent,
      hideBalances,
      setHideBalances,
      notificationsEnabled,
      setNotificationsEnabled,
    }),
    [mode, setMode, toggleMode, density, setDensity, accent, setAccent, hideBalances, setHideBalances, notificationsEnabled, setNotificationsEnabled],
  );

  return (
    <ThemeContext.Provider value={value}>
      <StyledThemeProvider theme={theme}>{children}</StyledThemeProvider>
    </ThemeContext.Provider>
  );
}
