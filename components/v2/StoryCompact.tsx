'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const scenes = [
  {
    label: 'Attention',
    title: 'Ads that earn a second look.',
    copy: 'A sharp promise, a strong visual and a reason to stop scrolling. The campaign starts with one clear idea.'
  },
  {
    label: 'Engagement',
    title: 'The ad becomes a conversation.',
    copy: 'Useful content, a considered landing page and answers to real questions turn interest into intent.'
  },
  {
    label: 'Conversion',
    title: 'Interest becomes a choice.',
    copy: 'A premium website or store aligns offer, proof and next step, so buying feels deliberate, not forced.'
  },
  {
    label: 'Product',
    title: 'The same system becomes an app.',
    copy: 'Fast, familiar screens keep working after the campaign ends. The brand now lives in the customer’s pocket.'
  },
  {
    label: 'Growth',
    title: 'Every result feeds the next move.',
    copy: 'Analytics close the loop. Product behaviour sharpens the next campaign, and the loop compounds.'
  }
];

function smoothstep(min: number, max: number, value: number) {
  const x = Math.min(1, Math.max(0, (value - min) / (max - min)));
  return x * x * (3 - 2 * x);
}

export default function StoryCompact() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRefs = useRef<(HTMLDivElement | null)[]>([]);
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setReduced(media.matches);
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage || reduced) return;

    const update = (p: number) => {
      stage.style.setProperty('--story-p', p.toFixed(4));
      sceneRefs.current.forEach((scene, index) => {
        if (!scene) return;
        const start = index * 0.18 + 0.04;
        const end = start + 0.2;
        const enter = smoothstep(start, start + 0.05, p);
        const exit = 1 - smoothstep(end - 0.04, end, p);
        const visibility = Math.min(enter, exit);
        scene.style.opacity = visibility.toFixed(3);
        scene.style.transform = `translate3d(0, ${(1 - visibility) * 24}px, 0) scale(${0.96 + visibility * 0.04})`;
        scene.style.pointerEvents = visibility > 0.45 ? 'auto' : 'none';
      });

      chapterRefs.current.forEach((chapter, index) => {
        if (!chapter) return;
        const start = index * 0.18 + 0.04;
        const end = start + 0.2;
        const enter = smoothstep(start, start + 0.05, p);
        const exit = 1 - smoothstep(end - 0.04, end, p);
        const visibility = Math.min(enter, exit);
        chapter.style.opacity = visibility.toFixed(3);
        chapter.style.transform = `translate3d(0, ${(1 - visibility) * 18}px, 0)`;
      });
    };

    update(0);
    const trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => update(self.progress),
      invalidateOnRefresh: true
    });

    requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => trigger.kill();
  }, [reduced]);

  return (
    <section className={`v2-story ${reduced ? 'is-reduced' : ''}`} id="story" aria-labelledby="v2-story-title">
      <div className="v2-shell v2-story-intro">
        <p className="v2-kicker">
          <span className="v2-kicker-dot" aria-hidden="true" />
          One compact growth loop
        </p>
        <h2 className="v2-story-title" id="v2-story-title">
          Five moves.
          <br />
          <em>One direction.</em>
        </h2>
      </div>

      <div className="v2-story-stage" ref={stageRef}>
        <div className="v2-story-scenes" aria-hidden="true">
          <div className="v2-story-scene v2-story-scene--social" ref={(node) => { sceneRefs.current[0] = node; }}>
            <div className="story-ad story-ad--back">
              <img src="/assets/work/aura.jpg" alt="" width="1400" height="1050" loading="lazy" />
              <span>Less, better.</span>
            </div>
            <div className="story-ad story-ad--front">
              <div className="story-ad-head">
                <span className="story-avatar">m</span>
                <div>
                  <strong>Mesa</strong>
                  <span>Sponsored</span>
                </div>
              </div>
              <img src="/assets/work/restaurant.jpg" alt="" width="1400" height="1050" loading="lazy" />
              <p>A neighbourhood table worth the detour.</p>
              <div className="story-ad-actions">
                <span>Like</span>
                <span>Comment</span>
                <span>Share</span>
              </div>
            </div>
          </div>

          <div className="v2-story-scene v2-story-scene--funnel" ref={(node) => { sceneRefs.current[1] = node; }}>
            <div className="story-funnel">
              <div style={{ width: '100%' }}>
                <span>Attention</span>
                <i />
              </div>
              <div style={{ width: '74%' }}>
                <span>Interest</span>
                <i />
              </div>
              <div style={{ width: '50%' }}>
                <span>Intent</span>
                <i />
              </div>
              <div style={{ width: '32%' }}>
                <span>Action</span>
                <i />
              </div>
            </div>
            <div className="story-browser story-browser--small">
              <div className="story-browser-bar">
                <span />
                <span />
                <span />
                <em>landing page</em>
              </div>
              <div className="story-browser-body">
                <strong>Clear promise.</strong>
                <span>Fast path to the next step.</span>
              </div>
            </div>
          </div>

          <div className="v2-story-scene v2-story-scene--web" ref={(node) => { sceneRefs.current[2] = node; }}>
            <div className="story-web story-web--wire">
              <div className="story-web-top">
                <i />
                <i />
              </div>
              <div className="story-web-block" />
              <div className="story-web-lines">
                <span />
                <span />
                <span />
              </div>
              <div className="story-web-button">Primary action</div>
            </div>
            <div className="story-web story-web--polished">
              <div className="story-web-top">
                <i />
                <i />
              </div>
              <div className="story-web-hero">
                <strong>Make the choice feel easy.</strong>
                <span>Clear promise. Fast path to the next step.</span>
              </div>
              <div className="story-web-grid">
                <span />
                <span />
                <span />
              </div>
              <div className="story-web-button is-final">Plan my project ↗</div>
            </div>
          </div>

          <div className="v2-story-scene v2-story-scene--app" ref={(node) => { sceneRefs.current[3] = node; }}>
            <div className="story-phone">
              <div className="story-phone-notch" />
              <div className="story-phone-screen">
                <div className="story-phone-top">
                  <span>Good morning</span>
                  <i />
                </div>
                <div className="story-phone-card">
                  <span>Primary task</span>
                  <strong>One clear next step</strong>
                </div>
                <div className="story-phone-row">
                  <i className="is-cobalt" />
                  <span />
                </div>
                <div className="story-phone-row">
                  <i className="is-paper" />
                  <span />
                </div>
                <div className="story-phone-tabs">
                  <i />
                  <i className="is-active" />
                  <i />
                  <i />
                </div>
              </div>
            </div>
          </div>

          <div className="v2-story-scene v2-story-scene--analytics" ref={(node) => { sceneRefs.current[4] = node; }}>
            <div className="story-analytics">
              <div className="story-analytics-head">
                <span>Growth</span>
                <strong>One loop</strong>
              </div>
              <svg viewBox="0 0 360 150" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="storyArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#303CE9" stopOpacity=".24" />
                    <stop offset="100%" stopColor="#303CE9" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,132 C36,120 45,126 70,106 C95,86 100,102 125,84 C150,66 180,80 200,60 C224,36 244,54 268,38 C300,18 328,30 360,12 L360,150 L0,150 Z"
                  fill="url(#storyArea)"
                />
                <path
                  d="M0,132 C36,120 45,126 70,106 C95,86 100,102 125,84 C150,66 180,80 200,60 C224,36 244,54 268,38 C300,18 328,30 360,12"
                  fill="none"
                  stroke="#F5F3EE"
                  strokeWidth="2"
                />
                <circle cx="360" cy="12" r="4" fill="#F13D32" />
              </svg>
              <div className="story-metrics">
                <div>
                  <span>Attention</span>
                  <strong>12.4k</strong>
                </div>
                <div>
                  <span>Qualified</span>
                  <strong>318</strong>
                </div>
                <div>
                  <span>Revenue</span>
                  <strong>₹4.2L</strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="v2-story-chapters" aria-live="polite">
          {scenes.map((scene, index) => (
            <article
              className="v2-story-chapter"
              key={scene.label}
              ref={(node) => {
                chapterRefs.current[index] = node;
              }}
            >
              <p className="v2-story-label">
                <span>{String(index + 1).padStart(2, '0')}</span> {scene.label}
              </p>
              <h3>{scene.title}</h3>
              <p>{scene.copy}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}