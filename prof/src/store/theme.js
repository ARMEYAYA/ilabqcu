export const THEME_KEY = 'vistanet-theme';

export function readThemePreference() {
  try {
    const value = window.localStorage.getItem(THEME_KEY);
    return value === 'light' || value === 'system' || value === 'dark' ? value : 'dark';
  } catch {
    return 'dark';
  }
}

export function saveThemePreference(value) {
  try {
    window.localStorage.setItem(THEME_KEY, value);
  } catch {
    // Keep the preference in memory when storage is unavailable.
  }
}

export function resolveTheme(preference) {
  if (preference !== 'system') return preference;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
