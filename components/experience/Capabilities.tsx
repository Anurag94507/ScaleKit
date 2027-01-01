'use client';

import { useState } from 'react';
import { services } from '@/lib/content';

const media: Record<string, { src: string; alt: string }> = {
  social: {
    src: '/assets/demos/ecommerce/model.jpg',
    alt: 'Fashion model in a studio campaign shot'
  },
  paid: {
    src: '/assets/work/dash.jpg',
    alt: 'Analytics dashboard on a laptop screen'
  },
  leads: {
    src: '/assets/work/office.jpg',
    alt: 'Studio workspace with laptops and notebooks'
  },
  creative: {
    src: '/assets/demos/restaurant/chef.jpg',
    alt: 'Chef plating a dish in a professional kitchen'
  },
  commerce: {
    src: '/assets/demos/ecommerce/store.jpg',
    alt: 'Minimal retail store interior with clothing rails'
  },
  webapps: {
    src: '/assets/work/orbit.jpg',
    alt: 'Laptop showing a finance product dashboard on a desk'
  },
  mobile: {
    src: '/assets/demos/gym/train.jpg',
    alt: 'Athlete training with weights in a gym'
  },
  ux: {
    src: '/assets/demos/salon/makeup.jpg',
    alt: 'Makeup brushes and cosmetics arranged on a table'
  },
  seo: {
    src: '/assets/demos/education/lecture.jpg',
    alt: 'Students in a bright university lecture hall'
  },
  ai: {
    src: '/assets/demos/real-estate/interior-1.jpg',
    alt: 'Calm modern living room interior with natural light'
  }
};

const fallbackMedia = { src: '/assets/work/office.jpg', alt: 'Studio workspace' };

export default function Capabilities() {
  const [activeId, setActiveId] = useState('commerce');
  const active = services.find((service) => service.id === activeId) ?? services[0];

  return (
    <section className="xp-caps" id="services" aria-labelledby="xp-caps-title" data-nav-theme="dark">
      <div className="xp-shell xp-caps-grid">
        <div className="xp-caps-intro">
          <p className="xp-kicker xp-kicker--light">
            <span className="xp-dot" aria-hidden="true" />
            04 — What we do
          </p>
          <h2 className="xp-caps-title" id="xp-caps-title">
            One studio.
            <br />
            Every <em>touchpoint.</em>
          </h2>
          <p className="xp-caps-lead">
            Most studios stop at the campaign or the website. We build both sides of growth — the
            attention and the experience it lands on — so the whole journey feels like one brand.
          </p>

          <div className="xp-caps-notes">
            <div>
              <span>Marketing</span>
              <p>Social, paid media, creative, performance and SEO.</p>
            </div>
            <div>
              <span>Product</span>
              <p>Websites, commerce, web apps, mobile apps, UX and automation.</p>
            </div>
          </div>

          <div className="xp-caps-actions">
            <a href="/services/" className="xp-btn xp-btn--ivory">
              <span>Explore all services</span>
              <span className="xp-btn-icon" aria-hidden="true">
                ↗
              </span>
            </a>
            <a href="#contact" className="xp-text-link xp-text-link--light">
              Start a project <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <div className="xp-caps-list-wrap">
          <div className="xp-caps-list-head">
            <span>Discipline</span>
            <span>
              {active.number} / {String(services.length).padStart(2, '0')} — {active.short}
            </span>
          </div>
          <ul className="xp-caps-list">
            {services.map((service) => {
              const isOpen = service.id === activeId;
              const img = media[service.id] ?? fallbackMedia;
              return (
                <li className={`xp-cap-item ${isOpen ? 'is-open' : ''}`} key={service.id}>
                  <button
                    type="button"
                    className="xp-cap-trigger"
                    aria-expanded={isOpen}
                    aria-controls={`xp-cap-panel-${service.id}`}
                    onClick={() => setActiveId(service.id)}
                    onPointerEnter={(event) => {
                      if (event.pointerType === 'mouse') setActiveId(service.id);
                    }}
                  >
                    <span className="xp-cap-num">{service.number}</span>
                    <span className="xp-cap-name">{service.short}</span>
                    <span className="xp-cap-icon" aria-hidden="true">
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                  <div className="xp-cap-panel" id={`xp-cap-panel-${service.id}`} role="region">
                    <div className="xp-cap-panel-clip">
                      <div className="xp-cap-panel-inner">
                        <div className="xp-cap-copy">
                          <h3>{service.title}</h3>
                          <p>{service.description}</p>
                          <ul className="xp-cap-deliverables">
                            {service.deliverables.map((item) => (
                              <li key={item}>
                                <span aria-hidden="true">+</span>
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <figure className="xp-cap-media">
                          <img src={img.src} alt={img.alt} width="900" height="640" loading="lazy" fetchPriority="low" />
                          <figcaption>
                            <span>{service.number}</span>
                            {service.short} — capability study
                          </figcaption>
                        </figure>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
