'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { services } from '@/lib/content';

gsap.registerPlugin(ScrollTrigger);

const JourneyCanvas = dynamic(() => import('@/components/scene/JourneyCanvas'), {
  ssr: false
});

const chapters = [
  {
    label: 'Attract',
    index: '01',
    title: 'Make them stop.',
    copy: 'A sharp point of view, a visual world and a reason to look twice. We turn the scroll into a pause.'
  },
  {
    label: 'Engage',
    index: '02',
    title: 'Make them stay.',
    copy: 'Content, product and story working together. Every touchpoint gives people another reason to lean in.'
  },
  {
    label: 'Convert',
    index: '03',
    title: 'Make them move.',
    copy: 'The path from interest to action, made clear. Media, message and product aligned around one decision.'
  }
];

const INTRO_START = 0.02;
const INTRO_END = 0.1;
const CHAPTER_START = 0.115;
const CHAPTER_STEP = 0.205;
const CHAPTER_LEN = 0.185;
const PORTAL_START = 0.8;

function smoothstep(min: number, max: number, value: number) {
  const x = Math.min(1, Math.max(0, (value - min) / (max - min)));
  return x * x * (3 - 2 * x);
}

function supportsWebGL() {
  if (typeof window === 'undefined') return false;
  if (new URLSearchParams(window.location.search).has('no3d')) return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export default function BrandJourney() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const portal = useRef<HTMLDivElement>(null);
  const portalCopy = useRef<HTMLDivElement>(null);
  const progressBar = useRef<HTMLSpanElement>(null);
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  const railRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const progress = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const [ready, setReady] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [webgl, setWebgl] = useState<boolean | null>(null);

  const handleUnavailable = useCallback(() => setWebgl(false), []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const still = new URLSearchParams(window.location.search).has('still');
    const apply = () => setReduced(media.matches || still);
    apply();
    setWebgl(supportsWebGL());
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    const sectionEl = section.current;
    if (!sectionEl || reduced) return;

    const mountObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setReady(true);
          mountObserver.disconnect();
        }
      },
      { rootMargin: '80% 0px' }
    );
    mountObserver.observe(sectionEl);

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      pointer.current.x = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.current.y = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    const onLeave = () => {
      pointer.current.x = 0;
      pointer.current.y = 0;
    };

    const stageEl = stage.current;
    stageEl?.addEventListener('pointermove', onPointer, { passive: true });
    stageEl?.addEventListener('pointerleave', onLeave);

    function update(p: number) {
      progress.current = p;
      if (stageEl) stageEl.style.setProperty('--jp', p.toFixed(4));

      if (intro.current) {
        const opacity = 1 - smoothstep(INTRO_START, INTRO_END, p);
        intro.current.style.opacity = String(opacity);
        intro.current.style.transform = `translate3d(0, ${((1 - opacity) * -26).toFixed(2)}px, 0) scale(${(0.97 + opacity * 0.03).toFixed(3)})`;
        intro.current.style.pointerEvents = opacity > 0.4 ? 'auto' : 'none';
      }

      chapterRefs.current.forEach((element, index) => {
        if (!element) return;
        const start = CHAPTER_START + index * CHAPTER_STEP;
        const end = start + CHAPTER_LEN;
        const enter = smoothstep(start, start + 0.035, p);
        const exit = 1 - smoothstep(end - 0.03, end + 0.005, p);
        const visibility = Math.min(enter, exit);
        element.style.opacity = String(visibility);
        element.style.transform = `translate3d(0, ${((1 - visibility) * 28).toFixed(2)}px, 0)`;
        element.style.pointerEvents = visibility > 0.5 ? 'auto' : 'none';
      });

      railRefs.current.forEach((element, index) => {
        if (!element) return;
        const start = CHAPTER_START + index * CHAPTER_STEP;
        const active = p >= start - 0.015 && p < start + CHAPTER_LEN + 0.02;
        element.classList.toggle('is-active', active);
      });

      if (progressBar.current) {
        progressBar.current.style.transform = `scaleY(${Math.max(0.015, p)})`;
      }

      if (portal.current) {
        const portalProgress = smoothstep(PORTAL_START, 0.975, p);
        portal.current.style.opacity = p > PORTAL_START - 0.02 ? '1' : '0';
        portal.current.style.transform = `scale(${(0.03 + portalProgress * 0.99).toFixed(4)})`;
      }
      if (portalCopy.current) {
        const copyProgress = smoothstep(0.875, 0.95, p);
        portalCopy.current.style.opacity = String(copyProgress);
        portalCopy.current.style.transform = `translate3d(0, ${((1 - copyProgress) * 26).toFixed(2)}px, 0)`;
      }
    }

    update(0);
    const trigger = ScrollTrigger.create({
      trigger: sectionEl,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => update(self.progress),
      invalidateOnRefresh: true
    });

    requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      mountObserver.disconnect();
      trigger.kill();
      stageEl?.removeEventListener('pointermove', onPointer);
      stageEl?.removeEventListener('pointerleave', onLeave);
    };
  }, [reduced]);

  const goToChapter = (index: number) => {
    const el = section.current;
    if (!el) return;
    const targetProgress = CHAPTER_START + index * CHAPTER_STEP + 0.095;
    const sectionTop = el.getBoundingClientRect().top + window.scrollY;
    const top = sectionTop + targetProgress * (el.offsetHeight - window.innerHeight);
    if (window.__scalekitScrollTo) {
      window.__scalekitScrollTo(top, { offset: 0, duration: 1.3 });
    } else {
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  return (
    <section
      className={`journey ${reduced ? 'is-reduced' : ''} ${webgl === false ? 'is-fallback' : ''}`}
      id="journey"
      ref={section}
      aria-labelledby="journey-title"
    >
      <div className="journey-stage" ref={stage}>
        <div className="journey-atmosphere" aria-hidden="true" />
        <div className="journey-fallback" aria-hidden="true">
          <img src="/assets/hero-ribbon.jpg" alt="" width="1200" height="1600" loading="lazy" />
          <span />
        </div>

        {ready && webgl && !reduced ? (
          <JourneyCanvas
            progress={progress}
            pointer={pointer}
            onUnavailable={handleUnavailable}
          />
        ) : null}

        <div className="journey-chrome">
          <p className="eyebrow eyebrow--light">
            <span>02</span> Brand journey
          </p>
          <p className="journey-sound">
            <span className="journey-sound-dot" aria-hidden="true" />
            Scroll to turn the object
          </p>
        </div>

        <div className="journey-intro" ref={intro}>
          <p className="journey-kicker">Attention has a shape.</p>
          <h2 className="journey-title display" id="journey-title">
            We give it
            <br />
            a direction.
          </h2>
          <p className="journey-intro-copy">
            Three moves, one continuous story. Scroll to turn the object and
            travel from first look to final click.
          </p>
        </div>

        <div className="journey-chapters" aria-live="polite">
          {chapters.map((chapter, index) => (
            <article
              className="journey-chapter"
              key={chapter.label}
              ref={(node) => {
                chapterRefs.current[index] = node;
              }}
              aria-label={`${chapter.label} chapter`}
            >
              <p className="journey-chapter-label">
                <span>{chapter.index}</span> / {chapter.label}
              </p>
              <h3>{chapter.title}</h3>
              <p>{chapter.copy}</p>
              <div className="journey-chapter-rule" aria-hidden="true">
                <span />
              </div>
            </article>
          ))}
        </div>

        <div className="journey-rail" aria-label="Journey chapters">
          {chapters.map((chapter, index) => (
            <button
              type="button"
              key={chapter.label}
              ref={(node) => {
                railRefs.current[index] = node;
              }}
              className={`journey-rail-item ${index === 0 ? 'is-active' : ''}`}
              onClick={() => goToChapter(index)}
              aria-label={`Go to chapter ${chapter.label}`}
            >
              <span>{chapter.index}</span>
              <i />
            </button>
          ))}
        </div>

        <div className="journey-progress" aria-hidden="true">
          <span ref={progressBar} />
        </div>

        <div className="journey-hint" aria-hidden="true">
          <span>Scroll</span>
          <i />
        </div>

        <div className="journey-portal" ref={portal} aria-hidden="true">
          <div className="journey-portal-copy" ref={portalCopy}>
            <span>And now</span>
            <strong>the work.</strong>
            <div className="journey-portal-preview">
              {services.map((service) => (
                <span key={service.id}>{service.short}</span>
              ))}
            </div>
            <span className="journey-portal-cue">
              Next — Capabilities <i>↓</i>
            </span>
          </div>
        </div>
      </div>

      <div className="journey-static">
        <div className="journey-static-head">
          <p className="eyebrow">
            <span>02</span> Brand journey
          </p>
          <h2>Make them stop. Stay. Move.</h2>
        </div>
        <div className="journey-static-grid">
          {chapters.map((chapter) => (
            <article key={chapter.label}>
              <span>
                {chapter.index} / {chapter.label}
              </span>
              <h3>{chapter.title}</h3>
              <p>{chapter.copy}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
