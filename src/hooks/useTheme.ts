import { useEffect } from 'react';
import type { ThemePref } from '../state/store';
import type { AccentId } from '../data/palettes';
import { setSystemBarsForTheme } from '../lib/native';

/**
 * Aplica el tema (claro/oscuro) y el color de acento en <html data-theme data-accent>
 * y pinta la barra del navegador con el fondo resultante.
 */
export function useApplyTheme(pref: ThemePref, accent: AccentId) {
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = pref === 'dark' || (pref === 'system' && mq.matches);
      const root = document.documentElement;
      root.setAttribute('data-theme', dark ? 'dark' : 'light');
      root.setAttribute('data-accent', accent);
      setSystemBarsForTheme(dark);
      const bg = getComputedStyle(root).getPropertyValue('--bg').trim();
      if (bg) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg);
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [pref, accent]);
}
