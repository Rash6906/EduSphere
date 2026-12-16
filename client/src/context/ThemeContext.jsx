import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const ThemeContext = createContext(null);
const MODE_KEY = 'edusphere-theme';
const PALETTE_KEY = 'edusphere-palette';

// theme   = 'light' | 'dark'      (mode)
// palette = 'purple' | 'blue'     (colour theme)
export function ThemeProvider({ children }) {
  const root = document.documentElement;
  const [theme, setTheme] = useState(() => (root.classList.contains('dark') ? 'dark' : 'light'));
  const [palette, setPalette] = useState(() => (root.getAttribute('data-palette') === 'blue' ? 'blue' : 'purple'));

  useEffect(() => {
    root.classList.toggle('dark', theme === 'dark');
    try { localStorage.setItem(MODE_KEY, theme); } catch (e) { /* storage unavailable */ }
  }, [theme, root]);

  useEffect(() => {
    root.setAttribute('data-palette', palette);
    try { localStorage.setItem(PALETTE_KEY, palette); } catch (e) { /* storage unavailable */ }
  }, [palette, root]);

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), []);
  const value = useMemo(() => ({ theme, setTheme, toggleTheme, palette, setPalette }), [theme, toggleTheme, palette]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
