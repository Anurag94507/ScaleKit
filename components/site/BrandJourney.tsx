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
    label: 'Attention',
    index: '01',
    title: 'Make them stop.',
    copy: 'A social campaign with a sharp point of view. Scroll-freezing creative, a clear promise and a reason to look twice.'
  },
  {
    label: 'Engagement',
    index: '02',
    title: 'Make them lean in.',
    copy: 'The ad becomes a funnel: useful content, a considered landing experience and a conversation that answers real questions.'
  },
  {
    label: 'Conversion',
    index: '03',
    title: 'Make them choose.',
    copy: 'A premium website or storefront where the offer, proof and next step line up. Interest turns into a deliberate action.'
  },
  {
    label: 'Product',
    index: '04',
    title: 'Make it real.',
    copy: 'The same system becomes a mobile product: fast, familiar screens that keep working after the campaign ends.'
  },
  {
    label: 'Growth',
    index: '05',
    title: 'Make it compound.',
    copy: 'Analytics close the loop. Product behaviour feeds the next campaign, and the next campaign makes the product sharper.'
  }
];

const INTRO_START = 0.02;
const INTRO_END = 0.1;
const CHAPTER_START = 0.09;
const CHAPTER_STEP = 0.142;
// Chapters overlap at their edges, so one is always visible while scrolling.
const CHAPTER_LEN = 0.225;
const PORTAL_START = 0.9;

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
  const sceneRefs = useRef<(HTMLElement | null)[]>([]);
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

      let nearest = 0;
      let nearestDistance = Infinity;
      chapterRefs.current.forEach((element, index) => {
        if (!element) return;
        const start = CHAPTER_START + index * CHAPTER_STEP;
        const end = start + CHAPTER_LEN;
        const enter = smoothstep(start, start + 0.035, p);
        const exit = 1 - smoothstep(end - 0.02, end, p);
        const visibility = Math.min(enter, exit);
        element.style.opacity = visibility.toFixed(3);
        element.style.transform = `translate3d(0, ${((1 - visibility) * 22).toFixed(2)}px, 0)`;
        element.style.pointerEvents = visibility > 0.5 ? 'auto' : 'none';
        const distance = Math.abs(p - (start + CHAPTER_STEP * 0.5));
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearest = index;
        }
      });

      railRefs.current.forEach((element, index) => {
        if (!element) return;
        element.classList.toggle('is-active', index === nearest);
      });

      sceneRefs.current.forEach((element, index) => {
        if (!element) return;
        const start = CHAPTER_START + index * CHAPTER_STEP;
        const end = start + CHAPTER_LEN;
        const enter = smoothstep(start, start + 0.04, p);
        const exit = 1 - smoothstep(end - 0.03, end, p);
        const visibility = Math.min(enter, exit);
        element.style.opacity = visibility.toFixed(3);
        element.style.transform = `translate3d(0, ${((1 - visibility) * 24).toFixed(2)}px, 0) scale(${(0.96 + visibility * 0.04).toFixed(3)})`;
        element.style.pointerEvents = visibility > 0.55 ? 'auto' : 'none';
      });

      if (progressBar.current) {
        progressBar.current.style.transform = `scaleY(${Math.max(0.015, p)})`;
      }

      if (portal.current) {
        const portalProgress = smoothstep(PORTAL_START, 0.9, p);
        portal.current.style.opacity = p > PORTAL_START - 0.02 ? '1' : '0';
        portal.current.style.transform = `scale(${(0.03 + portalProgress * 0.99).toFixed(4)})`;
      }
      if (portalCopy.current) {
        const copyProgress = smoothstep(0.84, 0.875, p);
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
    const targetProgress = CHAPTER_START + index * CHAPTER_STEP + 0.11;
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
      {/* Without JavaScript the pinned scene cannot run, so show the static chapter list. */}
      <noscript>
        <style>{`.journey{height:auto!important}.journey-stage{display:none!important}.journey-static{display:block!important}`}</style>
      </noscript>
      <div className="journey-stage" ref={stage}>
        <div className="journey-atmosphere" aria-hidden="true" />
        <div className="journey-scenes" aria-hidden="true">
          <div className="journey-scene journey-scene--ad" ref={(node) => { sceneRefs.current[0] = node; }}>
            <div className="journey-scene-card journey-scene-card--social">
              <div className="journey-scene-top">
                <span className="journey-scene-avatar">m</span>
                <div>
                  <strong>Mesa</strong>
                  <span>Sponsored</span>
                </div>
              </div>
              <img src="/assets/work/restaurant.jpg" alt="" width="1400" height="1050" loading="lazy" />
              <p>A neighbourhood table worth the detour.</p>
              <div className="journey-scene-actions">
                <span>Like</span>
                <span>Comment</span>
                <span>Share</span>
              </div>
            </div>
          </div>

          <div className="journey-scene journey-scene--funnel" ref={(node) => { sceneRefs.current[1] = node; }}>
            <div className="journey-scene-card journey-scene-card--funnel">
              <span className="journey-scene-kicker">Engagement</span>
              <div className="journey-funnel">
                <div style={{ width: '100%' }}><span>Attention</span><i>Attracted</i></div>
                <div style={{ width: '76%' }}><span>Interest</span><i>Engaged</i></div>
                <div style={{ width: '52%' }}><span>Intent</span><i>Qualified</i></div>
                <div style={{ width: '34%' }}><span>Action</span><i>Briefed</i></div>
              </div>
            </div>
          </div>

          <div className="journey-scene journey-scene--store" ref={(node) => { sceneRefs.current[2] = node; }}>
            <div className="journey-scene-card journey-scene-card--store">
              <div className="journey-browser-bar">
                <span />
                <span />
                <span />
                <em>aura.skin</em>
              </div>
              <div className="journey-store-hero">
                <img src="/assets/work/aura.jpg" alt="" width="1400" height="1050" loading="lazy" />
                <div>
                  <span>New edit</span>
                  <strong>Start slower.</strong>
                  <small>A simple ritual for skin that has to live in the real world.</small>
                </div>
              </div>
            </div>
          </div>

          <div className="journey-scene journey-scene--product" ref={(node) => { sceneRefs.current[3] = node; }}>
            <div className="journey-phone" aria-label="Illustrative mobile app preview">
              <div className="journey-phone-notch" />
              <div className="journey-phone-screen">
                <div className="journey-phone-top">
                  <span>Good morning</span>
                  <i />
                </div>
                <div className="journey-phone-card">
                  <span>Primary task</span>
                  <strong>One clear next step</strong>
                </div>
                <div className="journey-phone-row"><i /><span /></div>
                <div className="journey-phone-row"><i /><span /></div>
                <div className="journey-phone-tabs">
                  <i />
                  <i className="is-active" />
                  <i />
                  <i />
                </div>
              </div>
            </div>
          </div>

          <div className="journey-scene journey-scene--growth" ref={(node) => { sceneRefs.current[4] = node; }}>
            <div className="journey-scene-card journey-scene-card--analytics">
              <span className="journey-scene-kicker">Growth</span>
              <div className="journey-chart" aria-hidden="true">
                <svg viewBox="0 0 360 150" preserveAspectRatio="none">
                  <path d="M0,132 C36,120 45,126 70,106 C95,86 100,102 125,84 C150,66 180,80 200,60 C224,36 244,54 268,38 C300,18 328,30 360,12" fill="none" stroke="#F5F3EE" strokeWidth="2" />
                  <circle cx="360" cy="12" r="4" fill="#F13D32" />
                </svg>
              </div>
              <div className="journey-metrics">
                <div><span>Attention</span><strong>12.4k</strong></div>
                <div><span>Qualified</span><strong>318</strong></div>
                <div><span>Revenue</span><strong>₹4.2L</strong></div>
              </div>
            </div>
          </div>
        </div>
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
            <span>03</span> Integrated growth
          </p>
          <p className="journey-sound">
            <span className="journey-sound-dot" aria-hidden="true" />
            Scroll to turn the loop
          </p>
        </div>

        <div className="journey-intro" ref={intro}>
          <p className="journey-kicker">Growth has a shape.</p>
          <h2 className="journey-title display" id="journey-title">
            We give it
            <br />
            a direction.
          </h2>
          <p className="journey-intro-copy">
            One continuous loop: attention becomes engagement, engagement
            becomes product, and product feeds the next campaign. Scroll to turn the object.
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
            <span>One team</span>
            <strong>one loop.</strong>
            <div className="journey-portal-preview">
              {services.map((service) => (
                <span key={service.id}>{service.short}</span>
              ))}
            </div>
            <span className="journey-portal-cue">
              Next — Integrated growth <i>↓</i>
            </span>
          </div>
        </div>
      </div>

      <div className="journey-static">
        <div className="journey-static-head">
          <p className="eyebrow">
            <span>03</span> Integrated growth
          </p>
          <h2>Stop. Lean in. Choose. Build. Compound.</h2>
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
