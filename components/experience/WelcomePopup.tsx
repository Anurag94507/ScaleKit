'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { featuredMember } from '@/lib/team';
import ConsultationForm from './ConsultationForm';
import { consultContextFor, type ConsultContext } from '@/lib/consult-context';

const DISMISS_KEY = 'scalekit-welcome-2026';
let seenInMemory = false;

function welcomeSeen() {
  try { return seenInMemory || sessionStorage.getItem(DISMISS_KEY) === '1'; }
  catch { return seenInMemory; }
}

function markWelcomeSeen() {
  seenInMemory = true;
  try { sessionStorage.setItem(DISMISS_KEY, '1'); } catch { /* optional storage */ }
}

function isHomepage() {
  return window.location.pathname === '/' || window.location.pathname === '/index.html';
}

export default function WelcomePopup({
  autoOpen = false,
  openSignal = 0,
  defaultContext,
  onOpenChange
}: {
  autoOpen?: boolean;
  openSignal?: number;
  defaultContext?: ConsultContext;
  onOpenChange?: (open: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const [context, setContext] = useState<ConsultContext>(defaultContext ?? consultContextFor('/'));
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  const lastSignal = useRef(0);

  const close = useCallback(() => {
    setOpen(false);
    markWelcomeSeen();
  }, []);

  // Only the homepage may open automatically. Mark as seen at the moment it
  // appears (not on dismissal), so reloads and navigation cannot repeat it.
  useEffect(() => {
    if (!autoOpen || !isHomepage() || welcomeSeen()) return;
    const timer = window.setTimeout(() => {
      if (!isHomepage() || welcomeSeen()) return;
      markWelcomeSeen();
      setOpen(true);
    }, 20000);
    // Warm the real modal portrait shortly before the eligible automatic opening.
    const imageTimer = window.setTimeout(() => {
      const portrait = new Image();
      portrait.src = '/images/team/anurag-mishra-studio-popup.webp';
    }, 15000);

    // An intentional assistant interaction takes priority over the welcome.
    const onAsk = () => {
      window.clearTimeout(timer);
      window.clearTimeout(imageTimer);
      markWelcomeSeen();
    };
    window.addEventListener('scalekit:ask', onAsk);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(imageTimer);
      window.removeEventListener('scalekit:ask', onAsk);
    };
  }, [autoOpen]);

  useEffect(() => {
    if (!openSignal || openSignal === lastSignal.current) return;
    lastSignal.current = openSignal;
    setContext(defaultContext ?? consultContextFor(window.location.pathname));
    markWelcomeSeen();
    setOpen(true);
  }, [openSignal, defaultContext]);

  useEffect(() => {
    onOpenChange?.(open);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) return;
    previousFocus.current = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      const visible = Array.from(focusable).filter((node) => node.offsetParent !== null);
      if (!visible.length) return;
      const first = visible[0];
      const last = visible[visible.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKey);
    return () => {
      root.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
      previousFocus.current?.focus?.();
    };
  }, [open, close]);

  if (!open) return null;

  return (
    <div className="v4-pop" role="presentation">
      <button type="button" className="v4-pop-backdrop" aria-label="Close welcome message" onClick={close} />
      <div className="v4-pop-dialog" role="dialog" aria-modal="true" aria-labelledby="v4-pop-title" ref={dialogRef}>
        <button type="button" className="v4-pop-close" aria-label="Close welcome message" onClick={close} ref={closeRef}>
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m6 6 12 12M18 6 6 18" /></svg>
        </button>

        <div className="v4-pop-grid">
          <figure className="v4-pop-portrait">
            <picture>
              <img
                src="/images/team/anurag-mishra-studio-popup.webp"
                alt={featuredMember.photoAlt}
                width="720"
                height="900"
                loading="eager"
                decoding="async"
              />
            </picture>
            <figcaption>
              <strong>{featuredMember.name}</strong>
              <span>{featuredMember.role}</span>
            </figcaption>
          </figure>

          <div className="v4-pop-body">
            <p className="v4-pop-kicker">A personal hello</p>
            <h2 id="v4-pop-title">Hi, I&apos;m <em>Anurag Mishra.</em></h2>
            <p className="v4-pop-role">Team Leader &amp; Meta Ads Specialist</p>
            <p className="v4-pop-copy">Let&apos;s discuss how we can help your business grow.</p>
            <ConsultationForm compact source="welcome-popup" context={context} contextHeading={context.heading} />
          </div>
        </div>
      </div>
    </div>
  );
}
