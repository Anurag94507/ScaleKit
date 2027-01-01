'use client';

import { useEffect, useRef } from 'react';

export default function HeroV2() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const paint = () => {
      raf = 0;
      currentX += (targetX - currentX) * 0.07;
      currentY += (targetY - currentY) * 0.07;
      stage.style.setProperty('--tilt-x', `${(currentX * 3.5).toFixed(2)}deg`);
      stage.style.setProperty('--tilt-y', `${(-currentY * 5).toFixed(2)}deg`);
      stage.style.setProperty('--shift-x', `${(currentX * 12).toFixed(2)}px`);
      stage.style.setProperty('--shift-y', `${(currentY * 10).toFixed(2)}px`);
      if (Math.abs(targetX - currentX) > 0.002 || Math.abs(targetY - currentY) > 0.002) {
        raf = requestAnimationFrame(paint);
      }
    };

    const queue = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };

    const onPointer = (event: PointerEvent) => {
      if (reduce.matches || event.pointerType === 'touch') return;
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2));
      targetY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2));
      queue();
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      queue();
    };

    stage.addEventListener('pointermove', onPointer, { passive: true });
    stage.addEventListener('pointerleave', onLeave);

    return () => {
      stage.removeEventListener('pointermove', onPointer);
      stage.removeEventListener('pointerleave', onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="v2-hero" id="top" ref={sectionRef} aria-labelledby="v2-hero-title">
      <div className="v2-hero-ambient" aria-hidden="true" />

      <div className="v2-shell v2-hero-grid">
        <div className="v2-hero-copy">
          <p className="v2-kicker">
            <span className="v2-kicker-dot" aria-hidden="true" />
            Independent digital growth studio · India / Worldwide
          </p>

          <h1 className="v2-hero-title" id="v2-hero-title">
            <span>Digital experiences.</span>
            <span>Real business <em>growth.</em></span>
          </h1>

          <p className="v2-hero-lead">
            Premium websites, mobile apps and digital marketing designed to help your business grow.
          </p>

          <div className="v2-hero-actions">
            <a href="#contact" className="v2-btn v2-btn--primary">
              <span>Start My Project</span>
              <span className="v2-btn-arrow" aria-hidden="true">
                ↗
              </span>
            </a>
            <a href="/demos/" className="v2-btn v2-btn--ghost">
              <span>Explore Live Demos</span>
              <span aria-hidden="true">↓</span>
            </a>
          </div>

          <ul className="v2-hero-points" aria-label="What we do">
            <li>
              <span>01</span> Exceptional websites and stores that make the choice feel easy
            </li>
            <li>
              <span>02</span> Mobile apps people return to after the campaign ends
            </li>
            <li>
              <span>03</span> Digital campaigns that earn attention and convert
            </li>
          </ul>
        </div>

        <div className="v2-hero-stage" ref={stageRef}>
          <div className="v2-cinema-scene" aria-hidden="true">
            <div className="v2-cinema-glow" />

            <div className="v2-device v2-device--laptop">
              <div className="v2-device-bar">
                <span />
                <span />
                <span />
                <em>scalekit.in / concept</em>
              </div>
              <div className="v2-laptop-screen">
                <div className="v2-site-preview">
                  <span className="v2-site-kicker">Restaurant website</span>
                  <strong>Reserve a table in 30 seconds.</strong>
                  <span>Menu, photos and WhatsApp ordering in one clean page.</span>
                  <div className="v2-site-row">
                    <i />
                    <i />
                    <i />
                  </div>
                  <span className="v2-site-cta">Book a table ↗</span>
                </div>
              </div>
              <div className="v2-laptop-base" />
            </div>

            <div className="v2-device v2-device--phone">
              <div className="v2-phone-screen">
                <div className="v2-phone-top">
                  <span>Good morning</span>
                  <i />
                </div>
                <div className="v2-phone-card">
                  <span>Today</span>
                  <strong>3 new bookings</strong>
                </div>
                <div className="v2-phone-row">
                  <i className="is-cobalt" />
                  <span />
                </div>
                <div className="v2-phone-row">
                  <i className="is-paper" />
                  <span />
                </div>
                <div className="v2-phone-tabs">
                  <i />
                  <i className="is-active" />
                  <i />
                  <i />
                </div>
              </div>
            </div>

            <article className="v2-ad-card">
              <div className="v2-ad-head">
                <span className="v2-ad-avatar">m</span>
                <div>
                  <strong>Mesa</strong>
                  <span>Sponsored</span>
                </div>
              </div>
              <img src="/assets/work/restaurant.jpg" alt="" width="1400" height="1050" loading="eager" />
              <p>A neighbourhood table worth the detour.</p>
              <div className="v2-ad-actions">
                <span>Like</span>
                <span>Comment</span>
                <span>Share</span>
              </div>
            </article>

            <article className="v2-metric-card">
              <span className="v2-metric-label">Campaign pulse</span>
              <strong>One loop</strong>
              <div className="v2-metric-bars" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
              </div>
              <p>Creative, media and landing path moving together.</p>
            </article>
          </div>
        </div>
      </div>

      <div className="v2-shell v2-hero-bottom">
        <a href="#story" className="v2-scroll-cue">
          <span className="v2-scroll-line" aria-hidden="true">
            <i />
          </span>
          Scroll to explore
        </a>
        <p>Marketing · Design · Technology</p>
        <p>Concept previews only. No fake client results.</p>
      </div>
    </section>
  );
}