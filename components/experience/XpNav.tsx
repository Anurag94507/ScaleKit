'use client';

import { useEffect, useRef, useState } from 'react';
import { studioEmail } from '@/lib/content';
import BrandMark from './BrandMark';
import ConsultTrigger from './ConsultTrigger';

const links = [
  { label: 'Home', href: '/' },
  { label: 'Services', href: '/services/' },
  { label: 'Industries', href: '/industries/' },
  { label: 'Live Demos', href: '/demos/' },
  { label: 'About', href: '/about/' },
  { label: 'Project Planner', href: '/project-planner/' },
  { label: 'Contact', href: '/contact/' }
];

export default function XpNav({ base = '/' }: { base?: string }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dark, setDark] = useState(false);
  const progressRef = useRef<HTMLSpanElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const resolve = (href: string) => (base === '/' ? href : `${base.replace(/\/$/, '')}${href}`);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      setScrolled(window.scrollY > 40);
      const probe = 44;
      let overDark = false;
      document.querySelectorAll<HTMLElement>('[data-nav-theme="dark"]').forEach((zone) => {
        const rect = zone.getBoundingClientRect();
        if (rect.top <= probe && rect.bottom >= probe) overDark = true;
      });
      setDark(overDark);
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const value = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${value.toFixed(4)})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!open) {
      document.body.classList.remove('xp-menu-open');
      return;
    }
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.classList.add('xp-menu-open');
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = previous;
      document.body.classList.remove('xp-menu-open');
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <header className={`xp-nav ${scrolled ? 'is-scrolled' : ''} ${dark ? 'is-dark' : ''} ${open ? 'is-open' : ''}`}>
        <a href={resolve('/#top')} className="xp-brand" aria-label="ScaleKit home" onClick={() => setOpen(false)}>
          <BrandMark />
          <span className="xp-brand-word">ScaleK<span className="sk-it">it</span></span>
        </a>

        <nav className="xp-nav-links" aria-label="Primary">
          {links.map((link) => (
            <a key={link.href} href={resolve(link.href)} className="xp-nav-link">
              <span className="xp-nav-link-inner">
                <span>{link.label}</span>
                <span aria-hidden="true">{link.label}</span>
              </span>
            </a>
          ))}
        </nav>

        <div className="xp-nav-actions">
          <a className="sk45-nav-phone" href="tel:+917800509636" aria-label="Call ScaleKit at +91 78005 09636">☎ <span>+91 78005 09636</span></a>
          <ConsultTrigger className="xp-nav-cta v4-nav-consult" withIcon={false}>
            <span className="xp-nav-cta-dot" aria-hidden="true" />
            Book a consultation
          </ConsultTrigger>
          <button
            type="button"
            className={`xp-burger ${open ? 'is-active' : ''}`}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="xp-mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>

        <span className="xp-nav-progress" aria-hidden="true">
          <span ref={progressRef} />
        </span>
      </header>

      {open ? (
        <div id="xp-mobile-menu" className="xp-menu" role="dialog" aria-modal="true" aria-label="Site menu">
          <div className="xp-menu-inner">
            <div className="xp-menu-top">
              <span>ScaleKit — Independent digital studio</span>
              <button ref={closeRef} type="button" className="xp-menu-close" onClick={() => setOpen(false)}>
                Close <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m6 6 12 12M18 6 6 18" /></svg>
              </button>
            </div>
            <nav className="xp-menu-links" aria-label="Mobile navigation">
              {links.map((link, index) => (
                <a
                  key={link.href}
                  href={resolve(link.href)}
                  className="xp-menu-link"
                  onClick={() => setOpen(false)}
                  style={{ '--i': index } as React.CSSProperties}
                >
                  
                  <span>{link.label}</span>
                  <span className="xp-menu-arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              ))}
            </nav>
            <div className="xp-menu-foot">
              <ConsultTrigger className="xp-menu-consult" withIcon={false} onClick={() => setOpen(false)}>
                Book a consultation ↗
              </ConsultTrigger>
              <a href={`mailto:${studioEmail}`}>{studioEmail}</a>
              <a href="tel:+917800509636">+91 78005 09636</a>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
