'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { projects } from '@/lib/content';

gsap.registerPlugin(ScrollTrigger);

export default function Work() {
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [staticMode, setStaticMode] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const still = new URLSearchParams(window.location.search).has('still');
    const apply = () => setStaticMode(mq.matches || still);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    if (staticMode) return;
    const pinEl = pin.current;
    const trackEl = track.current;
    if (!pinEl || !trackEl) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 981px)', () => {
      const cards = Array.from(
        trackEl.querySelectorAll<HTMLElement>('.project-card, .project-end-card')
      );

      const updateDepth = () => {
        const center = window.innerWidth / 2;
        const span = window.innerWidth * 0.62;
        cards.forEach((card) => {
          const rect = card.getBoundingClientRect();
          const offset = (rect.left + rect.width / 2 - center) / span;
          const d = Math.max(-1, Math.min(1, offset));
          const ad = Math.abs(d);
          card.style.setProperty('--card-y', `${(ad * 22).toFixed(2)}px`);
          card.style.setProperty('--card-ry', `${(d * -5).toFixed(2)}deg`);
          card.style.setProperty('--card-scale', (1 - ad * 0.055).toFixed(4));
          card.style.setProperty('--card-dim', (1 - ad * 0.3).toFixed(3));
          const image = card.querySelector<HTMLElement>('.project-media img');
          if (image) image.style.setProperty('--img-shift', `${(d * -3).toFixed(2)}%`);
        });
      };

      const distance = () => Math.max(0, trackEl.scrollWidth - window.innerWidth);
      const tween = gsap.to(trackEl, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: pinEl,
          start: 'top top',
          end: () => `+=${distance() + window.innerHeight * 0.25}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: updateDepth,
          onRefresh: updateDepth
        }
      });

      updateDepth();

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
        gsap.set(trackEl, { clearProps: 'transform' });
        cards.forEach((card) => {
          card.style.removeProperty('--card-y');
          card.style.removeProperty('--card-ry');
          card.style.removeProperty('--card-scale');
          card.style.removeProperty('--card-dim');
          card.querySelector<HTMLElement>('.project-media img')?.style.removeProperty('--img-shift');
        });
      };
    });

    return () => mm.revert();
  }, [staticMode]);

  return (
    <section
      className={`work-section ${staticMode ? 'is-static' : ''}`}
      id="work"
      aria-labelledby="work-title"
    >
      <div className="container work-head">
        <div className="section-top section-top--dark" data-reveal>
          <p className="eyebrow eyebrow--light">
            <span>04</span> Selected concepts
          </p>
          <p className="section-top-note">
            Original worlds.
            <br />
            Built to show how we think.
          </p>
        </div>

        <div className="work-head-row">
          <h2 className="h-display work-title" id="work-title" data-reveal>
            Work that earns
            <br />
            a <span className="accent-orange">second look.</span>
          </h2>
          <div className="work-disclaimer" data-reveal>
            <span className="concept-pill">Concept projects</span>
            <p>
              These are self-initiated concept demonstrations, not client
              engagements. We publish real client work and results only with
              permission and verified numbers.
            </p>
          </div>
        </div>
      </div>

      <div className="work-pin" ref={pin}>
        <div className="work-track" ref={track}>
          {projects.map((project, index) => (
            <article className="project-card" key={project.slug}>
              <div className="project-media">
                <img
                  src={project.image}
                  alt={project.alt}
                  width="1400"
                  height="1050"
                  loading="lazy"
                />
                <div className="project-media-top">
                  <span className="concept-pill concept-pill--paper">Concept</span>
                  <span className="project-index">
                    {String(index + 1).padStart(2, '0')} /{' '}
                    {String(projects.length).padStart(2, '0')}
                  </span>
                </div>
                <span className="project-dot" style={{ backgroundColor: project.accent }} />
              </div>

              <div className="project-info">
                <div className="project-title-row">
                  <h3 className="display">{project.name}</h3>
                  <span>{project.year}</span>
                </div>
                <p className="project-category">{project.category}</p>
                <p className="project-summary">{project.summary}</p>
                <p className="project-scope">{project.scope}</p>
              </div>
            </article>
          ))}

          <article className="project-end-card">
            <span className="project-end-star" aria-hidden="true">
              ✳
            </span>
            <p className="eyebrow">
              <span>Next</span> Your brand
            </p>
            <h3 className="display">
              This could be
              <br />
              the good one.
            </h3>
            <a href="#contact" className="btn btn-dark btn-light">
              <span>Start a project</span>
              <span className="btn-arrow" aria-hidden="true">
                ↗
              </span>
            </a>
            <p className="project-end-note">Real work. Shared only with permission.</p>
          </article>
        </div>
      </div>

      <div className="work-mobile-cue" aria-hidden="true">
        <span>Swipe to explore</span>
        <i />
      </div>
    </section>
  );
}
