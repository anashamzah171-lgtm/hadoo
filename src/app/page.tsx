import fs from 'node:fs';
import {preload} from 'react-dom';
import path from 'node:path';
import p from '../data/profile.json';
import contact from '../data/contact.public.json';
import LangToggle from '../components/LangToggle';
import ThemeToggle from '../components/ThemeToggle';
import Motion from '../components/Motion';
import {SkillIcon, CareerChart} from '../components/Graphics';
import {T, Both, asset, range, type Bi, type Lang} from '../lib/i18n';

/* ---------- build-time data ---------- */

type CvManifest = {generatedAt: string; final: boolean; url: string | null; files: Record<Lang, string>};
function readCvManifest(): CvManifest | null {
  try {
    const m = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public/cv/manifest.json'), 'utf8')) as CvManifest;
    const ok = (['ar', 'en'] as Lang[]).every((l) => fs.existsSync(path.join(process.cwd(), 'public/cv', m.files[l])));
    return ok ? m : null;
  } catch {
    return null;
  }
}
const cv = readCvManifest();

const companyOf = (id: string): Bi => p.experience.find((e) => e.id === id)!.company;

/** Logos supplied by the owner (see ASSETS.md for provenance). Taqaddam has none → neutral text. */
const LOGOS: Record<string, {file: string; name: Bi}> = {
  atai: {file: 'atai.webp', name: companyOf('atai')},
  namaa: {file: 'namaa.webp', name: companyOf('namaa')},
  'al-otair': {file: 'al-otair.webp', name: companyOf('al-otair')},
  tvtc: {file: 'tvtc.webp', name: {ar: 'المؤسسة العامة للتدريب التقني والمهني', en: 'Technical and Vocational Training Corporation'}},
  excel: {file: 'excel.webp', name: {ar: 'مايكروسوفت إكسل', en: 'Microsoft Excel'}},
  odoo: {file: 'odoo.webp', name: {ar: 'أودو', en: 'Odoo'}},
  smacc: {file: 'smacc.webp', name: {ar: 'سماك', en: 'SMACC'}},
};

const firstName: Bi = {ar: p.name.ar.split(' ')[0], en: p.name.en.split(' ')[0]};
const intro: Bi = {ar: p.summary.ar.split('،')[0] + '.', en: p.summary.en.split('. ')[0] + '.'};
const restName: Bi = {ar: p.name.ar.split(' ').slice(1).join(' '), en: p.name.en.split(' ').slice(1).join(' ')};

const NAV: {id: string; label: Bi}[] = [
  {id: 'about', label: {ar: 'نبذة', en: 'About'}},
  {id: 'experience', label: {ar: 'الخبرات', en: 'Experience'}},
  {id: 'education', label: {ar: 'التعليم', en: 'Education'}},
  {id: 'skills', label: {ar: 'المهارات', en: 'Skills'}},
  {id: 'cv', label: {ar: 'السيرة الذاتية', en: 'CV'}},
  {id: 'contact', label: {ar: 'التواصل', en: 'Contact'}},
];

/* Search-engine profile (schema.org Person). Contact fields only when publication is approved. */
const siteUrl = process.env.SITE_URL || undefined;
const currentJob = p.experience.find((e) => !e.end);
const personLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: p.name.en,
  alternateName: p.name.ar,
  jobTitle: p.title.en,
  nationality: 'Saudi Arabia',
  address: {'@type': 'PostalAddress', addressLocality: 'Madinah', addressCountry: 'SA'},
  ...(currentJob ? {worksFor: {'@type': 'Organization', name: currentJob.company.en}} : {}),
  alumniOf: {'@type': 'EducationalOrganization', name: p.education.institution.en},
  knowsLanguage: ['ar', 'en', 'ur'],
  ...(siteUrl ? {url: siteUrl, image: `${siteUrl.replace(/\/$/, '')}/og.png`} : {}),
  ...(contact.approved && contact.email ? {email: `mailto:${contact.email}`} : {}),
  ...(contact.approved && contact.phone ? {telephone: String(contact.phone).replace(/\s/g, '')} : {}),
};

/* ---------- small pieces ---------- */

const Quill = () => (
  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 4c-6 0-11 4-13 10l-3 6" />
    <path d="M20 4c0 6-4 11-10 12" />
    <path d="M9 15l3-3" />
  </svg>
);

function Icon({name}: {name: 'cap' | 'pin' | 'mail' | 'phone' | 'download' | 'flag' | 'arrow'}) {
  const d: Record<string, React.ReactNode> = {
    cap: (<><path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11v5c3 2 9 2 12 0v-5" /></>),
    pin: (<><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>),
    mail: (<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>),
    phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />,
    download: (<><path d="M12 4v11" /><path d="M7 10l5 5 5-5" /><path d="M5 20h14" /></>),
    flag: (<><path d="M5 21V4" /><path d="M5 4h12l-2 4 2 4H5" /></>),
    arrow: <path d="M7 17L17 7M9 7h8v8" />,
  };
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {d[name]}
    </svg>
  );
}

function SectionHead({eyebrow, title, id}: {eyebrow: Bi; title: Bi; id: string}) {
  return (
    <header className="sec-head">
      <p className="eyebrow"><Quill /> <T v={eyebrow} /></p>
      <h2 id={id} className="h2"><T v={title} /></h2>
      <span className="bar" aria-hidden="true" />
    </header>
  );
}

/** `decorative` when the name is already written next to the logo (empty alt, no duplicate announcement). */
function Logo({id, className = '', decorative = false}: {id: string; className?: string; decorative?: boolean}) {
  const l = LOGOS[id];
  const label = decorative ? {} : {'data-alt-ar': l.name.ar, 'data-alt-en': l.name.en};
  return (
    <img
      className={className}
      src={asset(`/images/logos/${l.file}`)}
      alt={decorative ? '' : l.name.ar}
      {...label}
      loading="lazy"
      decoding="async"
    />
  );
}

const Chips = ({items}: {items: string[]}) => (
  <ul className="chips" role="list">
    {items.map((x) => <li key={x}>{x}</li>)}
  </ul>
);

/* ---------- page ---------- */

export default function Page() {
  // LCP element: let the browser start fetching the right-sized portrait from <head>, before CSS/JS
  preload(asset('/images/portrait.webp'), {
    as: 'image', fetchPriority: 'high', type: 'image/webp',
    imageSrcSet: `${asset('/images/portrait-340.webp')} 340w, ${asset('/images/portrait-480.webp')} 480w, ${asset('/images/portrait-560.webp')} 560w, ${asset('/images/portrait.webp')} 751w`,
    imageSizes: '(max-width: 767px) min(calc(0.8 * (100vw - 74px)), 340px), min(40vw, 520px)',
  });
  const exp = p.experience; // most recent first
  const current = exp.find((e) => !e.end);
  const total = exp.length;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(personLd).replace(/</g, '\\u003c')}} />
      <a className="skip" href="#main"><T v={{ar: 'تخطَّ إلى المحتوى', en: 'Skip to content'}} /></a>

      <header className="nav">
        <div className="wrap nav-inner">
          <a className="brand" href="#top">
            <span className="brand-mark" aria-hidden="true">AB</span>
            <span className="brand-name"><T v={p.name} /></span>
          </a>
          <nav aria-label="Primary" data-label-ar="القائمة الرئيسية" data-label-en="Primary">
            <ul className="nav-links" role="list">
              {NAV.map((n) => (
                <li key={n.id}><a href={`#${n.id}`}><T v={n.label} /></a></li>
              ))}
            </ul>
          </nav>
          <ThemeToggle />
          <LangToggle />
        </div>
        <span className="progress" aria-hidden="true" />
      </header>

      <main id="main" tabIndex={-1}>
        {/* ---------- HERO ---------- */}
        <section className="hero wrap" id="top" aria-labelledby="hero-name">
          <div className="hero-panel">
            <div className="hero-copy">
              <p className="hello"><T v={{ar: 'هلا والله، أنا', en: "Hello, I'm"}} /> <span aria-hidden="true">👋</span></p>
              <h1 id="hero-name" className="hero-name">
                <span className="giant"><T v={firstName} /></span>{' '}
                <span className="rest"><T v={restName} /></span>
              </h1>
              <p className="role-line">
                <span className="pill"><T v={p.title} /></span>
                <span className="loc"><Icon name="pin" /> <T v={p.location} /></span>
              </p>
              {current && (
                <p className="now">
                  <span className="now-dot" aria-hidden="true" />
                  <T v={{ar: `حاليًا: ${current.role.ar} في ${current.company.ar}`, en: `Currently ${current.role.en} at ${current.company.en}`}} />
                </p>
              )}
              <p className="lead"><T v={intro} /></p>
              <div className="ctas">
                <a className="btn btn-primary" href="#experience"><T v={{ar: 'الخبرات المهنية', en: 'View experience'}} /></a>
                {cv ? (
                  <>
                    <a className="btn btn-ghost i-ar" lang="ar" href={asset(`/cv/${cv.files.ar}`)} download><Icon name="download" /> تحميل السيرة الذاتية</a>
                    <a className="btn btn-ghost i-en" lang="en" href={asset(`/cv/${cv.files.en}`)} download><Icon name="download" /> Download CV</a>
                  </>
                ) : (
                  <a className="btn btn-ghost" href="#cv"><Icon name="download" /> <T v={{ar: 'السيرة الذاتية', en: 'Download CV'}} /></a>
                )}
              </div>
            </div>
            <figure className="hero-portrait">
              <picture>
                <source
                  srcSet={`${asset('/images/portrait-340.webp')} 340w, ${asset('/images/portrait-480.webp')} 480w, ${asset('/images/portrait-560.webp')} 560w, ${asset('/images/portrait.webp')} 751w`}
                  sizes="(max-width: 767px) min(calc(0.8 * (100vw - 74px)), 340px), min(40vw, 520px)"
                  type="image/webp"
                />
                <img
                  src={asset('/images/portrait.png')}
                  width={751}
                  height={1260}
                  alt={`صورة ${p.name.ar}`}
                  data-alt-ar={`صورة ${p.name.ar}`}
                  data-alt-en={`Portrait of ${p.name.en}`}
                  fetchPriority="high"
                />
              </picture>
            </figure>
            <ul className="logo-strip" role="list" aria-label="الجهات والأنظمة" data-label-ar="الجهات والأنظمة" data-label-en="Organisations and software">
              {['atai', 'namaa', 'al-otair', 'tvtc', 'excel', 'odoo', 'smacc'].map((id) => (
                <li key={id}><Logo id={id} /></li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- ABOUT ---------- */}
        <section className="section wrap" id="about" aria-labelledby="about-h">
          <div className="split">
            <SectionHead id="about-h" eyebrow={{ar: 'نبذة', en: 'About'}} title={{ar: 'النبذة المهنية', en: 'Professional summary'}} />
            <div>
              <p className="body-lg"><T v={p.summary} /></p>
              <dl className="facts" data-stagger>
                <div><dt><T v={{ar: 'سنوات الخبرة', en: 'Years of experience'}} /></dt><dd><bdi dir="ltr">4+</bdi></dd></div>
                <div><dt><T v={{ar: 'المعدل التراكمي', en: 'GPA'}} /></dt><dd dir="ltr">{p.education.gpa}</dd></div>
                <div><dt><T v={{ar: 'سنة التخرج', en: 'Graduation'}} /></dt><dd>{p.education.year}</dd></div>
              </dl>
            </div>
          </div>
          <article className="card objective" aria-labelledby="obj-h">
            <span className="num" aria-hidden="true"><Icon name="flag" /></span>
            <div>
              <h3 id="obj-h" className="h3"><T v={{ar: 'الهدف الوظيفي', en: 'Career objective'}} /></h3>
              <p><T v={p.objective} /></p>
            </div>
          </article>
        </section>

        {/* ---------- EXPERIENCE ---------- */}
        <section className="section wrap" id="experience" aria-labelledby="exp-h">
          <div className="split">
            <div className="sticky">
              <SectionHead id="exp-h" eyebrow={{ar: 'الخبرات', en: 'Experience'}} title={{ar: 'الخبرات المهنية', en: 'Professional experience'}} />
              <CareerChart
                experience={exp}
                gradYear={p.education.year}
                school={{ar: 'الكلية التقنية', en: 'Technical College'}}
                short={{atai: {ar: 'ثير مال اير', en: 'ATAI'}, namaa: {ar: 'نماء المنورة', en: 'Namaa'}, 'al-otair': {ar: 'العطير', en: 'Al-Otair'}}}
                buildDate={new Date().toISOString().slice(0, 10)}
              />
            </div>
            <ol className="timeline" role="list" data-stagger>
              {exp.map((e, i) => (
                <li key={e.id} className="card exp">
                  <span className="num" aria-hidden="true">{String(total - i).padStart(2, '0')}</span>
                  <div className="exp-body">
                    <div className="exp-top">
                      <div>
                        <h3 className="h3"><T v={e.role} /></h3>
                        <p className="company"><T v={e.company} /></p>
                        <p className="meta"><time dateTime={e.start}><T v={range(e.start, e.end)} /></time></p>
                      </div>
                      {LOGOS[e.id] ? (
                        <span className="logo-tile"><Logo id={e.id} decorative /></span>
                      ) : (
                        <span className="logo-tile text" aria-hidden="true"><T v={{ar: e.company.ar.replace(/^شركة\s+/, '').slice(0, 1), en: e.company.en.slice(0, 1)}} /></span>
                      )}
                    </div>
                    <Both render={(l) => (
                      <ul className="duties">{e.duties[l].map((d) => <li key={d}>{d}</li>)}</ul>
                    )} />
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- EDUCATION ---------- */}
        <section className="section wrap" id="education" aria-labelledby="edu-h">
          <div className="split">
            <SectionHead id="edu-h" eyebrow={{ar: 'التعليم', en: 'Education'}} title={{ar: 'المؤهل العلمي', en: 'Academic qualification'}} />
            <article className="card edu">
              <span className="circle" aria-hidden="true"><Icon name="cap" /></span>
              <div className="edu-body">
                <h3 className="h3"><T v={p.education.institution} /></h3>
                <p className="company"><T v={p.education.degree} /></p>
                <p className="meta">
                  <T v={{ar: `تخرج ${p.education.year}`, en: `Graduated ${p.education.year}`}} />
                  {' · '}
                  <T v={{ar: 'المعدل', en: 'GPA'}} /> <bdi dir="ltr">{p.education.gpa}</bdi>
                  {' · '}
                  <T v={{ar: `تقدير ${p.education.grade.ar}`, en: `Grade: ${p.education.grade.en}`}} />
                </p>
              </div>
              <span className="logo-tile"><Logo id="tvtc" decorative /></span>
            </article>
          </div>
        </section>

        {/* ---------- SKILLS ---------- */}
        <section className="section wrap" id="skills" aria-labelledby="skills-h">
          <SectionHead id="skills-h" eyebrow={{ar: 'المهارات', en: 'Skills'}} title={{ar: 'المهارات المحاسبية', en: 'Accounting expertise'}} />
          <Both render={(l) => (
            <ol className="expertise" role="list" data-stagger>
              {p.skills[l].map((s, i) => (
                <li key={s}>
                  <SkillIcon skillEn={p.skills.en[i]} />
                  <span className="skill-text">{s}</span>
                  <span className="idx" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                </li>
              ))}
            </ol>
          )} />

          <div className="grid-3" data-stagger>
            <article className="card" aria-labelledby="sw-h">
              <h3 id="sw-h" className="h3"><T v={{ar: 'البرامج والأنظمة', en: 'Software'}} /></h3>
              <ul className="software" role="list">
                {p.software.map((s) => (
                  <li key={s.id}>
                    {LOGOS[s.id] ? (
                      <span className="logo-tile sm"><Logo id={s.id} decorative /></span>
                    ) : (
                      <span className="logo-tile sm text" aria-hidden="true"><T v={{ar: s.ar.slice(0, 1), en: s.en.slice(0, 1)}} /></span>
                    )}
                    <span><T v={{ar: s.ar, en: s.en}} /></span>
                  </li>
                ))}
              </ul>
            </article>
            <article className="card" aria-labelledby="soft-h">
              <h3 id="soft-h" className="h3"><T v={{ar: 'المهارات الشخصية', en: 'Personal skills'}} /></h3>
              <Both render={(l) => <Chips items={p.soft[l]} />} />
            </article>
            <article className="card" aria-labelledby="lang-h">
              <h3 id="lang-h" className="h3"><T v={{ar: 'اللغات', en: 'Languages'}} /></h3>
              <Both render={(l) => (
                <ul className="langs" role="list">
                  {p.languages[l].map((x) => <li key={x}>{x}</li>)}
                </ul>
              )} />
            </article>
          </div>
        </section>

        {/* ---------- CV ---------- */}
        <section className="section wrap" id="cv" aria-labelledby="cv-h">
          <div className="split">
            <SectionHead id="cv-h" eyebrow={{ar: 'السيرة الذاتية', en: 'Résumé'}} title={{ar: 'تحميل السيرة الذاتية', en: 'Download CV'}} />
            <div className="cv-grid" data-stagger>
              {(['ar', 'en'] as Lang[]).map((l) => {
                const label: Bi = l === 'ar' ? {ar: 'النسخة العربية', en: 'Arabic version'} : {ar: 'النسخة الإنجليزية', en: 'English version'};
                return cv ? (
                  <a key={l} className="card cv-card" href={asset(`/cv/${cv.files[l]}`)} download>
                    <span className="circle" aria-hidden="true"><Icon name="download" /></span>
                    <span>
                      <strong className="h3"><T v={label} /></strong>
                      <span className="meta">PDF · A4{!cv.final && <> · <T v={{ar: 'نسخة أولية', en: 'Draft'}} /></>}</span>
                    </span>
                  </a>
                ) : (
                  <div key={l} className="card cv-card disabled" aria-disabled="true">
                    <span className="circle" aria-hidden="true"><Icon name="download" /></span>
                    <span>
                      <strong className="h3"><T v={label} /></strong>
                      <span className="meta"><T v={{ar: 'غير متاحة بعد', en: 'Not available yet'}} /></span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ---------- CONTACT ---------- */}
        <section className="section wrap" id="contact" aria-labelledby="contact-h">
          <div className="split">
            <SectionHead id="contact-h" eyebrow={{ar: 'التواصل', en: 'Contact'}} title={{ar: 'لنتواصل', en: 'Get in touch'}} />
            <ul className="contact" role="list" data-stagger>
              <li className="card">
                <span className="circle" aria-hidden="true"><Icon name="pin" /></span>
                <span><span className="meta"><T v={{ar: 'الموقع', en: 'Location'}} /></span><T v={p.location} /></span>
              </li>
              {contact.approved && contact.email && (
                <li className="card">
                  <span className="circle" aria-hidden="true"><Icon name="mail" /></span>
                  <a href={`mailto:${contact.email}`}><span className="meta"><T v={{ar: 'البريد الإلكتروني', en: 'Email'}} /></span><bdi dir="ltr">{contact.email}</bdi></a>
                </li>
              )}
              {contact.approved && contact.phone && (
                <li className="card">
                  <span className="circle" aria-hidden="true"><Icon name="phone" /></span>
                  <a href={`tel:${String(contact.phone).replace(/\s/g, '').replace(/^0(5\d{8})$/, '+966$1')}`}><span className="meta"><T v={{ar: 'الجوال', en: 'Phone'}} /></span><bdi dir="ltr">{contact.phone}</bdi></a>
                </li>
              )}
              {!contact.approved && (
                <li className="card note">
                  <T v={{ar: 'ستُضاف بيانات التواصل قريبًا.', en: 'Contact details will be added soon.'}} />
                </li>
              )}
            </ul>
          </div>
        </section>
      </main>

      {/* Phones: quick actions bar, shown after the hero and hidden again at the Contact section (Motion.tsx) */}
      <nav className="quickbar" aria-label="Quick contact" data-label-ar="تواصل سريع" data-label-en="Quick contact">
        {contact.approved && contact.phone && (
          <a href={`tel:${String(contact.phone).replace(/\s/g, '')}`}><Icon name="phone" /> <T v={{ar: 'اتصال', en: 'Call'}} /></a>
        )}
        {contact.approved && contact.email && (
          <a href={`mailto:${contact.email}`}><Icon name="mail" /> <T v={{ar: 'البريد', en: 'Email'}} /></a>
        )}
        {cv && (
          <>
            <a className="primary i-ar" lang="ar" href={asset(`/cv/${cv.files.ar}`)} download><Icon name="download" /> السيرة الذاتية</a>
            <a className="primary i-en" lang="en" href={asset(`/cv/${cv.files.en}`)} download><Icon name="download" /> CV</a>
          </>
        )}
      </nav>
      <Motion />
      <footer className="footer">
        <div className="wrap footer-inner">
          <p>© {new Date().getFullYear()} <T v={p.name} /> · <T v={p.title} /> · <T v={p.location} /></p>
          <a href="#top" className="to-top"><T v={{ar: 'العودة للأعلى', en: 'Back to top'}} /> <Icon name="arrow" /></a>
        </div>
      </footer>
    </>
  );
}
