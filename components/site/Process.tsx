'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { faq, workflow } from '@/lib/content';

gsap.registerPlugin(ScrollTrigger);

export default function Process() {
  const flow = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const stepRefs = useRef<(HTMLElement | null)[]>([]);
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
    const flowEl = flow.current;
    const lineEl = line.current;
    if (!flowEl || !lineEl) return;
    const steps = stepRefs.current.filter((element): element is HTMLElement => Boolean(element));

    const render = (wp: number) => {
      const vertical = window.matchMedia('(max-width: 1023px)').matches;
      lineEl.style.transform = vertical
        ? `scaleY(${Math.max(0.002, wp)})`
        : `scaleX(${Math.max(0.002, wp)})`;

      const activeIndex = Math.min(steps.length - 1, Math.floor(wp * steps.length));
      steps.forEach((step, index) => {
        const t =
          index === 0
            ? 1
            : Math.min(1, Math.max(0, (wp - (index * 0.25 - 0.14)) / 0.14));
        step.style.opacity = String(0.58 + 0.42 * t);
        step.style.transform = `translate3d(0, ${((1 - t) * 20).toFixed(2)}px, 0)`;
        step.classList.toggle('is-current', index === activeIndex && wp > 0.004);
        step.classList.toggle('is-passed', index < activeIndex);
      });
    };

    const trigger = ScrollTrigger.create({
      trigger: flowEl,
      start: 'top 82%',
      end: 'bottom 64%',
      onUpdate: (self) => render(self.progress),
      onRefresh: (self) => render(self.progress),
      invalidateOnRefresh: true
    });
    flowEl.dataset.live = 'true';
    render(0);

    return () => {
      trigger.kill();
      delete flowEl.dataset.live;
      lineEl.style.removeProperty('transform');
      steps.forEach((step) => {
        step.style.removeProperty('opacity');
        step.style.removeProperty('transform');
        step.classList.remove('is-current', 'is-passed');
      });
    };
  }, [staticMode]);

  return (
    <section className="process-section section-pad" id="process" aria-labelledby="process-title">
      <div className="container">
        <div className="section-top" data-reveal>
          <p className="eyebrow">
            <span>06</span> The approach
          </p>
          <p className="section-top-note">
            Clear thinking.
            <br />
            Careful hands.
          </p>
        </div>

        <div className="process-head">
          <h2 className="h-display process-title" id="process-title" data-reveal>
            Four moves.
            <br />
            No <span className="accent-orange">theatre.</span>
          </h2>
          <div className="process-intro" data-reveal>
            <p>
              Good work is not a mystery. It is a sequence. We keep the
              process open, the thinking visible and the decisions tied to the
              problem we are actually solving.
            </p>
            <p className="process-intro-note">
              Strategy, design, media and engineering sit at the same table.
              Nothing gets lost between the idea and the build.
            </p>
          </div>
        </div>

        <div className="workflow" ref={flow}>
          <div className="workflow-rail" aria-hidden="true">
            <span ref={line} />
          </div>
          <div className="workflow-grid">
            {workflow.map((step, index) => (
              <article
                className="workflow-step"
                key={step.number}
                ref={(node) => {
                  stepRefs.current[index] = node;
                }}
              >
                <div className="workflow-step-top">
                  <span className="workflow-num">{step.number}</span>
                  <span className="workflow-mark" aria-hidden="true">
                    ✳
                  </span>
                </div>
                <h3 className="display">{step.title}</h3>
                <p className="workflow-lead">{step.lead}</p>
                <p className="workflow-copy">{step.copy}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="process-quote" data-reveal>
          <span className="process-quote-mark" aria-hidden="true">
            “
          </span>
          <p>
            Make the strategy simple enough to repeat, then make every
            touchpoint feel like it came from the same mind.
          </p>
          <span className="process-quote-label">The Scalekit principle</span>
        </div>

        <div className="faq" data-reveal>
          <div className="faq-head">
            <p className="eyebrow">
              <span>Q</span> Questions we get
            </p>
            <h3 className="display faq-title">
              The short
              <br />
              answers.
            </h3>
          </div>
          <div className="faq-list">
            {faq.map((item) => (
              <details className="faq-item" key={item.question}>
                <summary>
                  <span>{item.question}</span>
                  <span className="faq-mark" aria-hidden="true" />
                </summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
