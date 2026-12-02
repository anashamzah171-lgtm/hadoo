import './globals.css';
import type {ReactNode} from 'react';
import type {Metadata, Viewport} from 'next';

const siteUrl = process.env.SITE_URL || ''; // only set once the real GitHub Pages URL is verified
const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true'; // stays off until the owner approves publication
const base = process.env.NEXT_PUBLIC_BASE_PATH || '';

const description =
  'عبدالهادي خليل بخش — محاسب في المدينة المنورة. Abdulhadi Khalil Bakhsh — Accountant in Madinah, Saudi Arabia: bank reconciliation, journal entries, revenue collection.';

export const metadata: Metadata = {
  ...(siteUrl ? {metadataBase: new URL(siteUrl)} : {}),
  title: 'عبدالهادي خليل بخش | محاسب',
  description,
  robots: allowIndexing ? {index: true, follow: true} : {index: false, follow: false},
  alternates: siteUrl ? {canonical: siteUrl, languages: {ar: siteUrl, en: siteUrl}} : undefined,
  openGraph: {
    type: 'profile',
    title: 'Abdulhadi Khalil Bakhsh | عبدالهادي خليل بخش',
    description,
    locale: 'ar_SA',
    alternateLocale: ['en_US'],
    ...(siteUrl ? {url: siteUrl, images: [{url: `${siteUrl.replace(/\/$/, '')}/og.png`, width: 1200, height: 630}]} : {}),
  },
  twitter: {card: 'summary_large_image'},
  icons: {icon: `${base}/favicon.svg`, apple: `${base}/apple-touch-icon.png`},
};

export const viewport: Viewport = {themeColor: '#050505', colorScheme: 'dark light', viewportFit: 'cover'};

// Runs before first paint so a saved English preference never flashes Arabic.
const langScript = `document.documentElement.classList.add('js');try{if(localStorage.getItem('theme')==='light')document.documentElement.dataset.theme='light';}catch(e){}try{var l=localStorage.getItem('language');if(l==='en'||l==='ar'){var h=document.documentElement;h.lang=l;h.dir=l==='ar'?'rtl':'ltr';}}catch(e){}`;

export default function Layout({children}: {children: ReactNode}) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{__html: langScript}} />
      </head>
      <body>{children}</body>
    </html>
  );
}
