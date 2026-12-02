'use client';
import {useEffect} from 'react';

type Lang = 'ar' | 'en';
const TITLES: Record<Lang, string> = {
  ar: 'عبدالهادي خليل بخش | محاسب',
  en: 'Abdulhadi Khalil Bakhsh | Accountant',
};

/** Sync language-dependent attributes that CSS cannot switch (lang/dir, title, alt, aria-label). */
export function applyLang(l: Lang) {
  const html = document.documentElement;
  html.lang = l;
  html.dir = l === 'ar' ? 'rtl' : 'ltr';
  document.title = TITLES[l];
  document.querySelectorAll<HTMLElement>('[data-alt-ar]').forEach((el) => {
    el.setAttribute('alt', el.dataset[l === 'ar' ? 'altAr' : 'altEn'] || '');
  });
  document.querySelectorAll<HTMLElement>('[data-label-ar]').forEach((el) => {
    el.setAttribute('aria-label', el.dataset[l === 'ar' ? 'labelAr' : 'labelEn'] || '');
  });
}

export default function LangToggle() {
  useEffect(() => {
    applyLang(document.documentElement.lang === 'en' ? 'en' : 'ar');
  }, []);

  const toggle = () => {
    const next: Lang = document.documentElement.lang === 'en' ? 'ar' : 'en';
    try {
      localStorage.setItem('language', next);
    } catch {}
    const doc = document as Document & {startViewTransition?: (cb: () => void) => unknown};
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (doc.startViewTransition && !reduce) doc.startViewTransition(() => applyLang(next));
    else applyLang(next);
  };

  return (
    <button type="button" className="lang-toggle" onClick={toggle}>
      {/* While Arabic is shown, offer English (and vice versa). */}
      <span lang="en" className="i-ar">English</span>
      <span lang="ar" className="i-en">العربية</span>
    </button>
  );
}
