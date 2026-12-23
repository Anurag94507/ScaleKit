'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Magnetic from '@/components/ui/Magnetic';

gsap.registerPlugin(ScrollTrigger);

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const visual = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = root.current;
    const visualEl = visual.current;
    if (!section || !visualEl) return;

    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarse = window.matchMedia('(pointer: coarse)').matches;

    // The heading, copy and actions are visible by default. Motion is
    // additive only: a light scroll-linked drift on the ribbon image.
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const tween = gsap.to('.hero-art', {
        yPercent: 7,
        scale: 1.06,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
          invalidateOnRefresh: true
        }
      });
      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
        gsap.set('.hero-art', { clearProps: 'transform' });
      };
    });

    let rafId: number | null = null;
    let mouseX = 0;
    let mouseY = 0;

    const onPointerMove = (event: MouseEvent) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const rect = visualEl.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = (mouseX - (rect.left + rect.width / 2)) / rect.width;
        const y = (mouseY - (rect.top + rect.height / 2)) / rect.height;
        visualEl.style.setProperty('--hx', Math.max(-1, Math.min(1, x)).toFixed(3));
        visualEl.style.setProperty('--hy', Math.max(-1, Math.min(1, y)).toFixed(3));
      });
    };
    const onPointerLeave = () => {
      visualEl.style.setProperty('--hx', '0');
      visualEl.style.setProperty('--hy', '0');
    };

    if (!coarse && !reduceQuery.matches) {
      visualEl.addEventListener('pointermove', onPointerMove, { passive: true });
      visualEl.addEventListener('pointerleave', onPointerLeave);
    }

    return () => {
      mm.revert();
      visualEl.removeEventListener('pointermove', onPointerMove);
      visualEl.removeEventListener('pointerleave', onPointerLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section className="hero" ref={root} id="top" aria-labelledby="hero-title">
      <div className="hero-grid">
        <div className="hero-copy">
          <div className="hero-copy-inner">
            <p className="hero-kicker">
              <span className="hero-kicker-line" aria-hidden="true" />
              Independent digital growth studio
            </p>

            <h1 className="hero-title display" id="hero-title">
              <span className="hero-line">
                <span>Get seen.</span>
              </span>
              <span className="hero-line">
                <span>
                  Get <span className="hero-chosen">chosen.</span>
                </span>
              </span>
            </h1>

            <p className="hero-sub">
              Scalekit is a digital growth studio. We run social media marketing
              and paid advertising, and we design and build websites, online
              stores and mobile apps.
            </p>

            <div className="hero-actions">
              <Magnetic>
                <a className="btn btn-dark" href="#contact">
                  <span>Start a project</span>
                  <span className="btn-arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </Magnetic>
              <a className="text-link" href="#services">
                See what we do
                <span aria-hidden="true">↓</span>
              </a>
            </div>

            <div className="hero-foot">
              <div className="hero-foot-item">
                <span className="hero-foot-label">One studio</span>
                <span>Marketing and product together</span>
              </div>
              <div className="hero-foot-item">
                <span className="hero-foot-label">Built around</span>
                <span>The business, not the deck</span>
              </div>
              <div className="hero-foot-item hero-foot-item--status">
                <span className="status-dot" aria-hidden="true" />
                <span>Open for selected projects</span>
              </div>
            </div>
          </div>
        </div>

        <div className="hero-visual" ref={visual}>
          <div className="hero-visual-frame">
            {/* Generated art direction, not a business claim. */}
            <img
              src="/assets/hero-ribbon.jpg"
              alt="Glossy coral ribbon sculpture in a deep cobalt studio"
              width="1200"
              height="1600"
              className="hero-art"
              fetchPriority="high"
            />
            <div className="hero-visual-shade" aria-hidden="true" />
          </div>

          <div className="hero-showcase" aria-hidden="true">
            <div className="hero-card hero-card--web">
              <div className="hero-card-bar">
                <span className="hero-card-dots">
                  <i />
                  <i />
                  <i />
                </span>
                <span>aura.skin</span>
              </div>
              <div className="hero-card-web-body">
                <img src="/assets/work/aura.jpg" alt="" width="1400" height="1050" fetchPriority="high" />
                <div className="hero-card-web-copy">
                  <span>New edit</span>
                  <strong>Start slower.</strong>
                </div>
              </div>
            </div>

            <div className="hero-card hero-card--social">
              <div className="hero-card-social-head">
                <span className="hero-card-avatar">m</span>
                <div>
                  <strong>Mesa</strong>
                  <span>Sponsored</span>
                </div>
              </div>
              <img src="/assets/work/restaurant.jpg" alt="" width="1400" height="1050" loading="lazy" />
              <p>A neighbourhood table worth the detour.</p>
              <div className="hero-card-actions">
                <span className="hero-card-like">Like</span>
                <span>Comment</span>
                <span>Share</span>
              </div>
            </div>

            <div className="hero-card hero-card--app">
              <div className="hero-card-app-row">
                <span className="hero-card-app-mark">s</span>
                <div>
                  <strong>Mobile app</strong>
                  <span>Booking · 2 taps</span>
                </div>
              </div>
              <div className="hero-card-app-lines">
                <i />
                <i />
                <i />
              </div>
            </div>
          </div>

          <div className="hero-stamp" aria-hidden="true">
            <svg viewBox="0 0 120 120">
              <defs>
                <path
                  id="stampPath"
                  d="M60,60 m-42,0 a42,42 0 1,1 84,0 a42,42 0 1,1 -84,0"
                />
              </defs>
              <text>
                <textPath href="#stampPath" startOffset="0%">
                  SCALEKIT · GET SEEN · GET CHOSEN ·
                </textPath>
              </text>
            </svg>
            <span className="hero-stamp-mark">✳</span>
          </div>

          <div className="hero-image-caption">
            <span className="caption-rule" aria-hidden="true" />
            <span>Campaigns, sites and apps that move together.</span>
            <br />
            <span className="caption-muted">The Pull — studio study 001</span>
          </div>
        </div>
      </div>

      <div className="hero-bottom">
        <a href="#studio" className="scroll-cue">
          <span className="scroll-cue-icon" aria-hidden="true">
            <span />
          </span>
          Scroll to enter
        </a>
        <p className="hero-bottom-note">Marketing · Design · Technology</p>
        <p className="hero-bottom-loc">IN / WORLDWIDE</p>
      </div>
    </section>
  );
}
