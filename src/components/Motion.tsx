'use client';
import {useEffect} from 'react';

/** Same selector as the CSS in globals.css (html.js … :not(.in)). */
export const REVEAL = '.section :is(.sec-head, .body-lg, .objective, .edu), [data-stagger] > *';

/**
 * Page motion, all transform/opacity only:
 *  - one-time staggered reveals, scroll progress bar, portrait parallax, active-section nav
 *  - native scrolling throughout (the browser's own trackpad momentum)
 * With prefers-reduced-motion everything is shown immediately and parallax is off.
 */
export default function Motion() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targets = [...document.querySelectorAll<HTMLElement>(REVEAL)];
    const cleanups: (() => void)[] = [];

    // ---- staggered one-time reveal ----
    document.querySelectorAll<HTMLElement>('[data-stagger]').forEach((list) =>
      [...list.children].forEach((el, i) => ((el as HTMLElement).style.transitionDelay = `${Math.min(i, 8) * 70}ms`)),
    );
    if (reduce || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('in'));
    } else {
      const io = new IntersectionObserver(
        (entries) => entries.forEach((e) => {
          if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
        }),
        {rootMargin: '0px 0px -10% 0px'},
      );
      targets.forEach((el) => io.observe(el));
      cleanups.push(() => io.disconnect());
    }

    // ---- active section in nav ----
    const links = new Map<string, HTMLAnchorElement>();
    document.querySelectorAll<HTMLAnchorElement>('.nav-links a[href^="#"]').forEach((a) => links.set(a.hash.slice(1), a));
    // ---- phones: quick-contact bar visible only between the hero and the Contact section ----
    const hero = document.querySelector('.hero');
    const contactSec = document.getElementById('contact');
    if (hero && contactSec) {
      const seen = new Map<Element, boolean>([[hero, true], [contactSec, false]]);
      const qb = new IntersectionObserver((entries) => {
        entries.forEach((e) => seen.set(e.target, e.isIntersecting));
        const show = !seen.get(hero) && !seen.get(contactSec);
        document.documentElement.classList.toggle('show-quickbar', show);
        document.querySelector('.quickbar')?.toggleAttribute('inert', !show);
      });
      qb.observe(hero); qb.observe(contactSec);
      document.querySelector('.quickbar')?.setAttribute('inert', '');
      cleanups.push(() => qb.disconnect());
    }

    const spy = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a, id) => {
          const on = id === e.target.id;
          a.classList.toggle('active', on);
          if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      }),
      {rootMargin: '-45% 0px -50% 0px'},
    );
    links.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
    cleanups.push(() => spy.disconnect());

    // ---- scroll-linked visuals (progress + parallax) ----
    const bar = document.querySelector<HTMLElement>('.progress');
    const portrait = document.querySelector<HTMLElement>('.hero-portrait img');
    const onScroll = (y: number) => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      if (portrait && !reduce && y < 1200) portrait.style.transform = `translate3d(0, ${(y * 0.07).toFixed(1)}px, 0)`;
    };

    // Native scrolling (no smoothing library: it lagged behind the trackpad). One update per frame, passive listener.
    let ticking = false;
    const handler = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { ticking = false; onScroll(window.scrollY); });
    };
    window.addEventListener('scroll', handler, {passive: true});
    cleanups.push(() => window.removeEventListener('scroll', handler));
    onScroll(window.scrollY);

    // In-page links use native smooth scrolling (CSS scroll-behavior + scroll-padding-top).
    // Only add: move keyboard focus to the target so the skip link and menu stay accessible.
    const onHash = () => {
      const t = location.hash && document.getElementById(location.hash.slice(1));
      if (t && t.id !== 'top') {
        if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
        t.focus({preventScroll: true});
      }
    };
    window.addEventListener('hashchange', onHash);
    cleanups.push(() => window.removeEventListener('hashchange', onHash));

    return () => cleanups.forEach((c) => c());
  }, []);
  return null;
}
