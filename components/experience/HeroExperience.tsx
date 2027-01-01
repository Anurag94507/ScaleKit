'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SceneBoundary from './SceneBoundary';
import { useReducedMotion } from './useReducedMotion';

const HeroStage = dynamic(() => import('./HeroStage'), { ssr: false, loading: () => null });

gsap.registerPlugin(ScrollTrigger);

const tickerItems = [
  'Brand worlds',
  'Campaigns',
  'Websites',
  'E-commerce',
  'Web apps',
  'Mobile products',
  'Content engines',
  'Performance media'
];

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export default function HeroExperience() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [webgl, setWebgl] = useState(false);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    if (hasWebGL()) {
      setWebgl(true);
      return;
    }
    // A cold GPU process can fail the first probe; retry briefly before falling back to the poster.
    const first = window.setTimeout(() => setWebgl(hasWebGL()), 500);
    const second = window.setTimeout(() => setWebgl(hasWebGL()), 1600);
    return () => {
      window.clearTimeout(first);
      window.clearTimeout(second);
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '10% 0px' }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reduced) return;
    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 0.12 });
      timeline
        .from('.xp-line > span', { yPercent: 116, duration: 1.25, stagger: 0.09 })
        // Copy and actions never start at zero opacity: if animation ticks are
        // throttled, the hero must still be readable and the CTAs visible.
        .from('.xp-hero-kicker', { y: 18, duration: 0.8 }, 0.25)
        .from('.xp-hero-lead', { y: 22, duration: 0.9 }, 0.65)
        .from('.xp-hero-actions > *', { y: 18, duration: 0.8, stagger: 0.08 }, 0.78)
        .from('.xp-hero-foot > *', { y: 14, duration: 0.8, stagger: 0.06 }, 0.92)
        .from('.xp-hero-chip', { scale: 0.86, opacity: 0, duration: 1, stagger: 0.12 }, 0.7)
        .from('.xp-hero-badge', { scale: 0.6, opacity: 0, duration: 1.1 }, 0.9)
        .fromTo('.xp-hero-visual', { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 1.6 }, 0.05);

      gsap.to('.xp-hero-copy', {
        yPercent: -14,
        opacity: 0.25,
        ease: 'none',
        scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: true }
      });
      gsap.to('.xp-hero-visual', {
        yPercent: 12,
        scale: 1.08,
        ease: 'none',
        scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: true }
      });
    }, section);
    return () => ctx.revert();
  }, [reduced]);

  const showScene = webgl && !reduced;

  return (
    <section className={`xp-hero ${showScene ? 'has-scene' : ''}`} id="top" ref={sectionRef} aria-labelledby="xp-hero-title">
      <div className="xp-hero-bg" aria-hidden="true" />
      <div className="xp-hero-grid-lines" aria-hidden="true" />

      <div className="xp-hero-visual" aria-hidden="true">
        <div className="xp-hero-poster" />
        {showScene ? (
          <SceneBoundary>
            <HeroStage active={inView} />
          </SceneBoundary>
        ) : null}
        <div className="xp-hero-vignette" />
      </div>

      <div className="xp-shell xp-hero-inner">
        <div className="xp-hero-copy">
                    <p className="xp-kicker xp-kicker--light xp-hero-kicker">
            <span className="xp-dot" aria-hidden="true" />
            Digital experience studio · Websites · Software · AI
          </p>

          <h1
            className="xp-hero-title"
            id="xp-hero-title"
            aria-label="We don't just build websites. We build digital businesses."
          >
            <span className="xp-line" aria-hidden="true">
              <span>We don&apos;t just</span>
            </span>
            <span className="xp-line" aria-hidden="true">
              <span>build websites.</span>
            </span>
            <span className="xp-line xp-line--shift" aria-hidden="true">
              <span>We build digital</span>
            </span>
            <span className="xp-line xp-line--shift" aria-hidden="true">
              <span>
                <em>businesses.</em>
              </span>
            </span>
          </h1>

          <p className="xp-hero-lead">
            From unforgettable digital experiences to intelligent business systems — ScaleKit brings
            design, technology and growth together.
          </p>

          <div className="xp-hero-actions">
            <a href="#demos" className="xp-btn xp-btn--blue">
              <span>Explore Live Experiences</span>
              <span className="xp-btn-icon" aria-hidden="true">
                ↗
              </span>
            </a>
            <a href="#contact" className="xp-btn xp-btn--glass">
              <span>Build My Project</span>
              <span className="xp-btn-icon" aria-hidden="true">
                ↓
              </span>
            </a>
          </div>
        </div>

        <div className="xp-hero-side" aria-hidden="true">
          <div className="xp-hero-badge">
            <svg viewBox="0 0 120 120" className="xp-hero-badge-ring">
              <defs>
                <path id="xpBadgePath" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
              </defs>
              <text>
                <textPath href="#xpBadgePath" startOffset="0%">
                  SCALEKIT · DIGITAL EXPERIENCE STUDIO · EST 2021 ·
                </textPath>
              </text>
            </svg>
            <span className="xp-hero-badge-core">s.</span>
          </div>

          <div className="xp-hero-chip xp-hero-chip--top">
            <span className="xp-hero-chip-label">Live concept index</span>
            <strong>07</strong>
            <span className="xp-hero-chip-sub">industry worlds to explore</span>
          </div>

          <div className="xp-hero-chip xp-hero-chip--bottom">
            <span className="xp-hero-chip-label">One joined-up loop</span>
            <div className="xp-hero-chip-row">
              <i />
              <i />
              <i />
              <i />
            </div>
            <span className="xp-hero-chip-sub">Attract · Engage · Convert · Compound</span>
          </div>
        </div>
      </div>

      <div className="xp-shell xp-hero-foot">
        <a href="#studio" className="xp-scroll-cue">
          <span className="xp-scroll-cue-line" aria-hidden="true">
            <i />
          </span>
          Scroll to explore
        </a>
        <span>Strategy · Design · Engineering · Growth</span>
        <span className="xp-hero-foot-note">Concept previews only. No invented client results.</span>
      </div>

      <div className="xp-ticker" aria-hidden="true">
        <div className="xp-ticker-track">
          {[0, 1].map((copy) => (
            <div className="xp-ticker-group" key={copy}>
              {tickerItems.map((item) => (
                <span key={item} className="xp-ticker-item">
                  {item}
                  <svg viewBox="0 0 16 16" width="13" height="13" fill="none">
                    <path d="M8 0.5 9.9 6.1 15.5 8 9.9 9.9 8 15.5 6.1 9.9 0.5 8 6.1 6.1 8 0.5Z" fill="currentColor" />
                  </svg>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
