'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Magnetic from '@/components/ui/Magnetic';

gsap.registerPlugin(ScrollTrigger);

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = root.current;
    if (!section) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const still = new URLSearchParams(window.location.search).has('still');
    if (reduce || still) {
      gsap.set(section.querySelectorAll('.hero-line > span'), { clearProps: 'all' });
      return;
    }

    const ctx = gsap.context(() => {
      // Hide the headline immediately so there is no flash before the entrance.
      gsap.set('.hero-line > span', { yPercent: 120 });

      const tl = gsap.timeline({ delay: 0.12, defaults: { ease: 'expo.out' } });
      tl.fromTo(
        '.hero-line > span',
        { yPercent: 120 },
        { yPercent: 0, duration: 1.25, stagger: 0.11, ease: 'expo.out' },
        0
      )
        .from('.hero-kicker', { y: 14, autoAlpha: 0, duration: 0.7 }, 0.25)
        .from('.hero-sub', { y: 22, autoAlpha: 0, duration: 0.8 }, 0.55)
        .from('.hero-actions', { y: 18, autoAlpha: 0, duration: 0.7 }, 0.68)
        .from('.hero-foot-item', { y: 12, autoAlpha: 0, stagger: 0.07, duration: 0.6 }, 0.8)
        .from('.hero-bottom', { autoAlpha: 0, duration: 0.7 }, 0.9)
        .fromTo(
          '.hero-visual-frame',
          { clipPath: 'inset(100% 0% 0% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.35, ease: 'expo.inOut' },
          0.15
        )
        .fromTo('.hero-art', { scale: 1.16 }, { scale: 1, duration: 1.9 }, 0.15)
        .from('.hero-stamp', { scale: 0.65, rotate: -30, autoAlpha: 0, duration: 0.9 }, 0.95)
        .from('.hero-side-label', { autoAlpha: 0, x: 18, duration: 0.8 }, 1)
        .from('.hero-image-caption', { y: 18, autoAlpha: 0, duration: 0.8 }, 1.05);

      // Scroll-linked exit: the orange sculpture carries the visitor forward.
      gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 1,
            invalidateOnRefresh: true
          }
        })
        .to('.hero-art', { yPercent: 9, scale: 1.1, ease: 'none' }, 0)
        .to('.hero-copy-inner', { yPercent: -5, autoAlpha: 0.32, ease: 'none' }, 0)
        .to('.hero-stamp', { y: -26, rotate: 20, ease: 'none' }, 0)
        .to('.hero-image-caption', { y: -16, autoAlpha: 0.4, ease: 'none' }, 0)
        .to('.hero-visual', { yPercent: 5, ease: 'none' }, 0)
        .to('.hero-bottom', { autoAlpha: 0.2, ease: 'none' }, 0);
    }, section);

    return () => ctx.revert();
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
              We build the attention, then the thing people arrive at. Brand,
              social, websites and products for businesses with somewhere to go.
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
                Explore our services
                <span aria-hidden="true">↓</span>
              </a>
            </div>

            <div className="hero-foot">
              <div className="hero-foot-item">
                <span className="hero-foot-label">One studio</span>
                <span>Strategy to shipping</span>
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

        <div className="hero-visual">
          <div className="hero-visual-frame">
            {/* Generated art direction, not a business claim. */}
            <img
              src="/assets/hero-ribbon.jpg"
              alt="Glossy orange ribbon sculpture in a deep cobalt studio"
              width="1200"
              height="1600"
              className="hero-art"
              fetchPriority="high"
            />
            <div className="hero-visual-shade" aria-hidden="true" />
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

          <div className="hero-side-label">
            <span>001</span>
            <span>Brand / Growth</span>
          </div>

          <div className="hero-image-caption">
            <span className="caption-rule" aria-hidden="true" />
            <span>Brand worlds with a pulse.</span>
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
