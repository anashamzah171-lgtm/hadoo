'use client';
import {useEffect} from 'react';

type Theme = 'dark' | 'light';
const THEME_COLOR: Record<Theme, string> = {dark: '#050505', light: '#f6f5f2'};

function applyTheme(t: Theme) {
  const html = document.documentElement;
  if (t === 'light') html.dataset.theme = 'light'; else delete html.dataset.theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[t]);
  document.querySelector('.theme-toggle')?.setAttribute('aria-pressed', String(t === 'light'));
}

/** Light/dark switch. Dark is the default (reference design); the choice is remembered. */
export default function ThemeToggle() {
  useEffect(() => { applyTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'); }, []);

  const toggle = () => {
    const next: Theme = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('theme', next); } catch {}
    const doc = document as Document & {startViewTransition?: (cb: () => void) => unknown};
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (doc.startViewTransition && !reduce) doc.startViewTransition(() => applyTheme(next));
    else applyTheme(next);
  };

  return (
    <button type="button" className="theme-toggle" onClick={toggle} aria-pressed="false"
      aria-label="الوضع الفاتح" data-label-ar="الوضع الفاتح" data-label-en="Light mode">
      {/* sun shown in dark mode (switch to light), moon shown in light mode */}
      <svg className="icon-sun" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
      </svg>
      <svg className="icon-moon" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
      </svg>
    </button>
  );
}
