'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { services } from '@/lib/content';
import ServiceVisual from './ServiceVisual';

gsap.registerPlugin(ScrollTrigger);

function ServiceCopy({ service }: { service: (typeof services)[number] }) {
  return (
    <div className="service-copy">
      <div className="service-meta">
        <span className="service-number">{service.number}</span>
        <span className="service-tag">{service.short}</span>
      </div>
      <h3>{service.title}</h3>
      <p className="service-description">{service.description}</p>
      <ul className="service-deliverables" aria-label={`${service.short} deliverables`}>
        {service.deliverables.map((item) => (
          <li key={item}>
            <span aria-hidden="true">+</span>
            {item}
          </li>
        ))}
      </ul>
      <a href="#contact" className="service-link">
        Talk to us about {service.short.toLowerCase()}
        <span aria-hidden="true">↗</span>
      </a>
    </div>
  );
}

export default function Services() {
  const pin = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [mobileActive, setMobileActive] = useState(0);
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
    const section = pin.current;
    if (!section) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 981px)', () => {
      const trigger = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          const index = Math.min(
            services.length - 1,
            Math.floor(self.progress * services.length)
          );
          setActive((previous) => (previous === index ? previous : index));
        },
        invalidateOnRefresh: true
      });
      return () => trigger.kill();
    });

    return () => mm.revert();
  }, [staticMode]);

  // Keep scroll positions accurate after the mobile panel changes height.
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [mobileActive, staticMode]);

  const goToService = useCallback(
    (index: number) => {
      const item = services[index];
      if (!item) return;

      if (staticMode) {
        const card = document.getElementById(`service-${item.id}`);
        if (!card) return;
        const navHeight = document.querySelector<HTMLElement>('.site-nav')?.offsetHeight ?? 74;
        window.__scalekitScrollTo?.(card, { offset: -(navHeight + 78) });
        return;
      }

      if (window.matchMedia('(min-width: 981px)').matches) {
        const section = pin.current;
        if (!section) return;
        const progress = (index + 0.5) / services.length;
        const sectionTop = section.getBoundingClientRect().top + window.scrollY;
        const top = sectionTop + progress * (section.offsetHeight - window.innerHeight);
        window.__scalekitScrollTo?.(top, { offset: 0, duration: 1.1 });
      } else {
        setMobileActive(index);
      }
    },
    [staticMode]
  );

  return (
    <section
      className={`services-section ${staticMode ? 'is-reduced' : ''}`}
      id="services"
      aria-labelledby="services-title"
    >
      <div className="container services-intro">
        <div className="section-top" data-reveal>
          <p className="eyebrow">
            <span>03</span> Capabilities
          </p>
          <p className="section-top-note">
            Eight disciplines.
            <br />
            One joined-up studio.
          </p>
        </div>

        <div className="services-intro-row">
          <h2 className="h-display services-title" id="services-title" data-reveal>
            Eight ways to move
            <br />
            a brand <span className="accent-cobalt">forward.</span>
          </h2>
          <div className="services-intro-note" data-reveal>
            <p>
              We do not treat marketing and product as separate planets.
              Attention needs a destination. A destination needs attention.
            </p>
            <span className="services-scroll-note">
              <i aria-hidden="true" />
              Scroll through the practice
            </span>
          </div>
        </div>
      </div>

      <div className="services-pin" ref={pin}>
        <div
          className="services-sticky"
          style={
            {
              '--stage-fg': services[active].foreground,
              '--stage-bg': services[active].background,
              '--stage-muted':
                services[active].foreground === '#F7F6F2'
                  ? 'rgba(247, 246, 242, 0.58)'
                  : 'rgba(21, 21, 19, 0.55)'
            } as CSSProperties
          }
        >
          <div className="services-stage-head">
            <span>Capabilities / live index</span>
            <span className="services-stage-count">
              {String(active + 1).padStart(2, '0')} <i>/</i>{' '}
              {String(services.length).padStart(2, '0')}
            </span>
            <a href="#work" className="services-skip">
              Skip to work <span aria-hidden="true">↗</span>
            </a>
          </div>

          {services.map((service, index) => (
            <article
              key={service.id}
              className={`service-slide ${index === active ? 'is-active' : ''}`}
              style={{
                backgroundColor: service.background,
                color: service.foreground,
                '--service-accent': service.accent
              } as CSSProperties}
              aria-hidden={index !== active}
              inert={index !== active}
            >
              <ServiceCopy service={service} />
              <div className="service-visual-wrap">
                <ServiceVisual service={service} />
                <span className="service-visual-label">Interface study · not client work</span>
              </div>
              <span className="service-watermark" aria-hidden="true">
                {service.number}
              </span>
            </article>
          ))}

          <div className="services-stage-foot">
            <div className="services-nav" role="tablist" aria-label="Choose a service">
              {services.map((service, index) => (
                <button
                  key={service.id}
                  type="button"
                  role="tab"
                  aria-selected={index === active}
                  aria-label={`${service.number} ${service.short}`}
                  title={service.short}
                  className={`services-nav-item ${index === active ? 'is-active' : ''}`}
                  onClick={() => goToService(index)}
                >
                  {service.number}
                </button>
              ))}
            </div>
            <span className="services-stage-hint">Scroll to change practice</span>
          </div>
        </div>
      </div>

      <div className="services-mobile">
        {!staticMode && (
          <div className="services-mobile-tabs" role="tablist" aria-label="Choose a service">
            {services.map((service, index) => (
              <button
                key={service.id}
                type="button"
                role="tab"
                id={`service-tab-${service.id}`}
                aria-selected={index === mobileActive}
                aria-controls={`service-${service.id}`}
                className={`services-mobile-tab ${index === mobileActive ? 'is-active' : ''}`}
                onClick={() => goToService(index)}
              >
                <span>{service.number}</span>
                {service.short}
              </button>
            ))}
          </div>
        )}

        <div className="container">
          {services.map((service, index) => (
            <article
              key={service.id}
              id={`service-${service.id}`}
              className={`service-mobile-card ${index === mobileActive ? 'is-active' : ''}`}
              role={staticMode ? undefined : 'tabpanel'}
              aria-labelledby={staticMode ? undefined : `service-tab-${service.id}`}
              hidden={!staticMode && index !== mobileActive}
              style={{
                backgroundColor: service.background,
                color: service.foreground,
                '--service-accent': service.accent
              } as CSSProperties}
            >
              <div className="service-mobile-meta">
                <span>
                  {service.number} / {services.length} · {service.short}
                </span>
                <a href="#work" className="services-skip">
                  Skip to work <span aria-hidden="true">↗</span>
                </a>
              </div>
              <ServiceCopy service={service} />
              <div className="service-visual-wrap">
                <ServiceVisual service={service} />
                <span className="service-visual-label">Interface study · not client work</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
