'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { navLinks, studioEmail } from '@/lib/content';

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 980) setOpen(false);
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const body = document.body;
    if (!open) {
      body.classList.remove('menu-open');
      return;
    }

    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    body.classList.add('menu-open');

    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', close);

    return () => {
      document.documentElement.style.overflow = previous;
      body.classList.remove('menu-open');
      window.removeEventListener('keydown', close);
    };
  }, [open]);

  return (
    <>
      <header className={`site-nav ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-menu-open' : ''}`}>
        <a href="#top" className="brand" aria-label="Scalekit home" onClick={() => setOpen(false)}>
          <span className="brand-mark" aria-hidden="true">
            <span>s</span>
          </span>
          <span className="brand-word">scalekit</span>
          <span className="brand-dot" aria-hidden="true">
            .
          </span>
        </a>

        <nav className="nav-desktop" aria-label="Primary navigation">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className="nav-link">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <a href="#contact" className="nav-cta">
            <span className="nav-cta-dot" aria-hidden="true" />
            Start a project
          </a>
          <button
            className={`menu-toggle ${open ? 'is-open' : ''}`}
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="mobile-menu-inner">
              <p className="mobile-menu-label">Independent digital growth studio</p>
              <nav aria-label="Mobile navigation">
                {navLinks.map((link, index) => (
                  <motion.a
                    key={link.href}
                    href={link.href}
                    className="mobile-link"
                    onClick={() => setOpen(false)}
                    initial={{ y: 34, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 18, opacity: 0 }}
                    transition={{ delay: 0.12 + index * 0.05, duration: 0.5, ease: [0.22, 0.8, 0.2, 1] }}
                  >
                    <span>{link.label}</span>
                    <span className="mobile-link-num">0{index + 1}</span>
                  </motion.a>
                ))}
              </nav>

              <motion.a
                href="#contact"
                className="btn btn-dark mobile-menu-cta"
                onClick={() => setOpen(false)}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 12, opacity: 0 }}
                transition={{ delay: 0.34, duration: 0.45 }}
              >
                <span>Start a project</span>
                <span className="btn-arrow" aria-hidden="true">
                  ↗
                </span>
              </motion.a>

              <div className="mobile-menu-foot">
                <a href={`mailto:${studioEmail}`}>{studioEmail}</a>
                <span>India · Working worldwide</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
