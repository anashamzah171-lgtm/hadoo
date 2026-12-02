import {T, asset} from '../lib/i18n';

/** Exported as out/404.html — GitHub Pages serves it for any unknown path. */
export default function NotFound() {
  return (
    <main className="nf">
      <p className="nf-code" aria-hidden="true">404</p>
      <h1 className="h2"><T v={{ar: 'الصفحة غير موجودة', en: 'Page not found'}} /></h1>
      <p><T v={{ar: 'ربما تغيّر الرابط أو كُتب بشكل غير صحيح.', en: 'The link may have changed or been mistyped.'}} /></p>
      <div className="ctas">
        <a className="btn btn-primary" href={asset('/')}><T v={{ar: 'العودة إلى الصفحة الرئيسية', en: 'Back to the portfolio'}} /></a>
      </div>
    </main>
  );
}
