import { useCallback, useEffect, useState } from 'react';

type Scheme = 'light' | 'dark';

function getSystemScheme(): Scheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getStoredScheme(): Scheme | null {
  try {
    const val = localStorage.getItem('color-scheme');
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

function applyMetaColorScheme(stored: Scheme | null) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute('content', stored ?? 'light dark');
  }
}

export function useTheme() {
  const [storedScheme, setStoredScheme] = useState<Scheme | null>(() => getStoredScheme());
  const [systemScheme, setSystemScheme] = useState<Scheme>(() => getSystemScheme());

  const resolvedScheme: Scheme = storedScheme ?? systemScheme;

  useEffect(() => {
    applyMetaColorScheme(storedScheme);
  }, [storedScheme]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => {
      setSystemScheme(e.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'color-scheme') {
        const next = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : null;
        setStoredScheme(next);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const toggleTheme = useCallback(() => {
    const currentRendered: Scheme = storedScheme ?? getSystemScheme();
    const target: Scheme = currentRendered === 'dark' ? 'light' : 'dark';
    const currentSystem = getSystemScheme();

    if (target === currentSystem) {
      try {
        localStorage.removeItem('color-scheme');
      } catch {
        // Ignore storage errors; still apply in-memory
      }
      setStoredScheme(null);
    } else {
      try {
        localStorage.setItem('color-scheme', target);
      } catch {
        // Ignore storage errors; still apply in-memory
      }
      setStoredScheme(target);
    }
  }, [storedScheme]);

  return { resolvedScheme, toggleTheme };
}
