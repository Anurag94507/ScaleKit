'use client';

import { useEffect, useRef, useState } from 'react';
import { studioEmail } from '@/lib/content';

const links = [
  { label: 'Studio', href: '/#studio' },
  { label: 'Services', href: '/services/' },
  { label: 'Industries', href: '/industries/' },
  { label: 'Demos', href: '/#demos' },
  { label: 'Work', href: '/#work' },
  { label: 'Approach', href: '/#process' },
  { label: 'Contact', href: '/#contact' }
];

export default function NavV2() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const progressRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      setScrolled(window.scrollY > 18);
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
      document.body.classList.remove('v2-menu-open');
      return;
    }
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.classList.add('v2-menu-open');
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = previous;
      document.body.classList.remove('v2-menu-open');
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <header className={`site-nav v2-nav ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}>
        <a href="/#top" className="brand v2-brand" aria-label="Scalekit home" onClick={() => setOpen(false)}>
          <span className="brand-mark" aria-hidden="true">
            <span>s</span>
          </span>
          <span className="brand-word">scalekit</span>
          <span className="brand-dot" aria-hidden="true">
            .
          </span>
        </a>

        <nav className="v2-nav-links" aria-label="Primary navigation">
          {links.map((link) => (
            <a key={link.href} href={link.href} className="v2-nav-link">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="v2-nav-actions">
          <a href="/#contact" className="v2-nav-cta">
            <span className="v2-nav-cta-dot" aria-hidden="true" />
            Start a project
          </a>
          <button
            type="button"
            className={`v2-menu-toggle ${open ? 'is-active' : ''}`}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="v2-mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            <span />
            <span />
          </button>
        </div>

        <span className="v2-nav-progress" aria-hidden="true">
          <span ref={progressRef} />
        </span>
      </header>

      {open ? (
        <div id="v2-mobile-menu" className="v2-mobile-menu" role="dialog" aria-modal="true" aria-label="Site menu">
          <div className="v2-mobile-inner">
            <p className="v2-mobile-kicker">Independent digital growth studio</p>
            <nav aria-label="Mobile navigation">
              {links.map((link, index) => (
                <a key={link.href} href={link.href} className="v2-mobile-link" onClick={() => setOpen(false)}>
                  <span>{link.label}</span>
                  <span>0{index + 1}</span>
                </a>
              ))}
            </nav>
            <a href="/#contact" className="v2-mobile-cta" onClick={() => setOpen(false)}>
              Start a project <span aria-hidden="true">↗</span>
            </a>
            <div className="v2-mobile-foot">
              <a href={`mailto:${studioEmail}`}>{studioEmail}</a>
              <span>India · Working worldwide</span>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
