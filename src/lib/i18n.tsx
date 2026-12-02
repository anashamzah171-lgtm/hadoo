import type {ReactNode} from 'react';

export type Lang = 'ar' | 'en';
export type Bi = {ar: string; en: string};

export const base = process.env.NEXT_PUBLIC_BASE_PATH || '';
export const asset = (path: string) => `${base}${path}`;

/** Inline bilingual text. Both languages are in the static HTML; CSS shows the active one. */
export function T({v}: {v: Bi}) {
  return (
    <>
      <span lang="ar" className="i-ar">{v.ar}</span>
      <span lang="en" className="i-en">{v.en}</span>
    </>
  );
}

/** Block-level bilingual content rendered once per language. */
export function Both({render}: {render: (l: Lang) => ReactNode}) {
  return (
    <>
      <div lang="ar" className="i-ar">{render('ar')}</div>
      <div lang="en" className="i-en">{render('en')}</div>
    </>
  );
}

const MONTHS: Record<Lang, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
};

/** ISO date → "Feb 2022" / "فبراير 2022" (Gregorian, Latin digits). */
export function monthYear(iso: string, l: Lang) {
  const [y, m] = iso.split('-').map(Number);
  return `${MONTHS[l][m - 1]} ${y}`;
}

/** end = null means a current role ("Present" / "حتى الآن"). */
export const range = (start: string, end: string | null): Bi => ({
  ar: `${monthYear(start, 'ar')} – ${end ? monthYear(end, 'ar') : 'حتى الآن'}`,
  en: `${monthYear(start, 'en')} – ${end ? monthYear(end, 'en') : 'Present'}`,
});
