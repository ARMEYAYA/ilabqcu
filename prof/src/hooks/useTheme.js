import { useCallback, useEffect, useState } from 'react';
import { readThemePreference, resolveTheme, saveThemePreference } from '../store/theme';

function applyTheme(preference) {
  const effective = resolveTheme(preference);
  document.documentElement.classList.toggle('dark', effective === 'dark');
  document.documentElement.style.colorScheme = effective;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', effective === 'dark' ? '#0c1321' : '#eaeff6');
  return effective;
}

export default function useTheme() {
  const [preference, setPreference] = useState(readThemePreference);
  const [effectiveTheme, setEffectiveTheme] = useState(() => applyTheme(readThemePreference()));

  const updatePreference = useCallback((value) => {
    setPreference(value);
    saveThemePreference(value);
    setEffectiveTheme(applyTheme(value));
    window.dispatchEvent(new CustomEvent('vistanet-theme-change'));
  }, []);

  useEffect(() => {
    const sync = () => setEffectiveTheme(applyTheme(preference));
    const handleStorage = (event) => {
      if (event.key === 'vistanet-theme') {
        const next = readThemePreference();
        setPreference(next);
        setEffectiveTheme(applyTheme(next));
      }
    };
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener?.('change', sync);
    window.addEventListener('storage', handleStorage);
    window.addEventListener('vistanet-theme-change', sync);
    sync();
    return () => {
      media.removeEventListener?.('change', sync);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('vistanet-theme-change', sync);
    };
  }, [preference]);

  return {
    preference,
    effectiveTheme,
    setTheme: updatePreference,
    toggleTheme: () => updatePreference(effectiveTheme === 'dark' ? 'light' : 'dark'),
  };
}
