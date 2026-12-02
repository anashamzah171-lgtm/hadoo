import type {ReactNode} from 'react';
import {T, monthYear, type Bi} from '../lib/i18n';

/* ---------- skill icons (24px line icons, keyed by the English skill name in profile.json) ---------- */
const ICONS: Record<string, ReactNode> = {
  'Invoice issuing': (<><path d="M6 3h12v18l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21z" /><path d="M9 8h6M9 11.5h6M9 15h4" /></>),
  'Bank reconciliation': (<><path d="M3 9.5 12 4l9 5.5" /><path d="M5 10v6M9.5 10v6M14.5 10v6M19 10v6" /><path d="M3 19h18" /><path d="m15.5 13.5 1.6 1.6 3-3.1" /></>),
  'Account reconciliation': (<><path d="M4 9a8 8 0 0 1 14.3-3.2L20 8" /><path d="M20 4v4h-4" /><path d="M20 15a8 8 0 0 1-14.3 3.2L4 16" /><path d="M4 20v-4h4" /></>),
  'Journal entry preparation': (<><path d="M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z" /><path d="M5 18a2 2 0 0 1 2-2h11" /><path d="M9 8h5M9 11h3" /></>),
  'Periodic and annual inventory counts': (<><path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5z" /><path d="M4 8.5 12 13l8-4.5M12 13v7" /></>),
  'Revenue collection': (<><ellipse cx="12" cy="6.5" rx="6.5" ry="2.5" /><path d="M5.5 6.5v5c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5v-5" /><path d="M5.5 11.5v5c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5v-5" /></>),
  'Collection and deposit reporting': (<><path d="M6 3h9l3 3v15H6z" /><path d="M9 17v-3M12 17v-6M15 17v-4" /></>),
  'Revenue and expense monitoring': (<><path d="M3 20h18" /><path d="m4 15 4.5-4.5 3.5 3 7-7" /><path d="M15 6.5h4v4" /></>),
  'Chart of accounts preparation': (<><rect x="9" y="3" width="6" height="4" rx="1" /><rect x="3" y="16" width="6" height="4" rx="1" /><rect x="15" y="16" width="6" height="4" rx="1" /><path d="M12 7v4.5M6 16v-2.5h12V16" /></>),
  'Bank transfers': (<><path d="M4 8h14l-3.5-3.5" /><path d="M20 16H6l3.5 3.5" /></>),
};

export function SkillIcon({skillEn}: {skillEn: string}) {
  return (
    <span className="skill-icon" aria-hidden="true">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        {ICONS[skillEn] ?? <circle cx="12" cy="12" r="4" />}
      </svg>
    </span>
  );
}

/* ---------- career chart: to-scale vertical timeline built only from profile dates ---------- */
type Exp = {id: string; company: Bi; start: string; end: string | null};
const toMonths = (iso: string) => { const [y, m] = iso.split('-').map(Number); return y * 12 + (m - 1); };

export function CareerChart({experience, gradYear, school, short, buildDate}: {
  experience: Exp[]; gradYear: number; school: Bi; short: Record<string, Bi>; buildDate: string;
}) {
  const now = toMonths(buildDate);
  const from = gradYear * 12; // Jan of graduation year
  const to = now + 2; // a little headroom above the current month
  const pct = (m: number) => ((to - m) / (to - from)) * 100; // newest at the top
  const years: number[] = [];
  for (let y = gradYear; y * 12 <= now; y++) years.push(y); // no future years on the axis

  return (
    <figure className="career" aria-label="Career timeline" data-label-ar="المسار المهني" data-label-en="Career timeline">
      <ol className="career-axis" role="list" aria-hidden="true">
        {years.map((y) => <li key={y} style={{top: `${pct(y * 12)}%`}}>{y}</li>)}
      </ol>
      <ol className="career-bars" role="list" data-stagger>
        {experience.map((e) => {
          const s = toMonths(e.start);
          const end = e.end ? toMonths(e.end) : now;
          const top = pct(end + 1);
          const height = Math.max(pct(s) - top, 2.2);
          const label = short[e.id] ?? e.company;
          return (
            <li key={e.id} className={e.end ? '' : 'current'} style={{top: `${top}%`, height: `${height}%`}}>
              <span className="career-bar" />
              <span className="career-label">
                <strong><T v={label} /></strong>
                <span><T v={{ar: `${monthYear(e.start, 'ar')} – ${e.end ? monthYear(e.end, 'ar') : 'حتى الآن'}`, en: `${monthYear(e.start, 'en')} – ${e.end ? monthYear(e.end, 'en') : 'Present'}`}} /></span>
              </span>
            </li>
          );
        })}
        <li className="milestone" style={{top: `${pct(gradYear * 12 + 6)}%`}}>
          <span className="career-dot" />
          <span className="career-label">
            <strong><T v={{ar: 'دبلوم المحاسبة', en: 'Accounting diploma'}} /></strong>
            <span><T v={{ar: `${school.ar} · ${gradYear}`, en: `${school.en} · ${gradYear}`}} /></span>
          </span>
        </li>
      </ol>
    </figure>
  );
}
