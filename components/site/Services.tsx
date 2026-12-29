'use client';

import { useState } from 'react';
import type { CSSProperties } from 'react';
import { serviceCategories, services } from '@/lib/content';
import ServiceVisual from './ServiceVisual';

const serviceById = new Map(services.map((service) => [service.id, service]));

export default function Services() {
  const [activeByCategory, setActiveByCategory] = useState<Record<string, string>>(() =>
    Object.fromEntries(serviceCategories.map((category) => [category.id, category.serviceIds[0]]))
  );

  const setActive = (categoryId: string, serviceId: string) => {
    setActiveByCategory((current) =>
      current[categoryId] === serviceId ? current : { ...current, [categoryId]: serviceId }
    );
  };

  return (
    <section className="cap-section" id="services" aria-labelledby="services-title">
      <div className="container cap-intro">
        <div className="section-top" data-reveal>
          <p className="eyebrow">
            <span>02</span> Capabilities
          </p>
          <p className="section-top-note">
            Three practices. Ten disciplines.
            <br />
            One joined-up studio.
          </p>
        </div>

        <div className="cap-intro-row">
          <h2 className="h-display cap-title" id="services-title" data-reveal>
            From first look
            <br />
            to <span className="accent-cobalt">final click.</span>
          </h2>
          <div className="cap-intro-note" data-reveal>
            <p>
              We group our work into three practical areas: marketing and
              advertising, websites and e-commerce, and applications and product
              design. Open any discipline to see what it includes.
            </p>
                          <a className="text-link" href="/services">
              Explore every service in detail
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>

      <div className="cap-categories">
        {serviceCategories.map((category) => {
          const activeId = activeByCategory[category.id] ?? category.serviceIds[0];
          const active = serviceById.get(activeId) ?? services[0];
          const items = category.serviceIds
            .map((id) => serviceById.get(id))
            .filter((service): service is (typeof services)[number] => Boolean(service));

          return (
            <article
              className={`cap-category cap-category--${category.id}`}
              id={`cap-${category.id}`}
              key={category.id}
              aria-labelledby={`cap-${category.id}-title`}
            >
              <div className="container">
                <header className="cap-head">
                  <div className="cap-head-main" data-reveal>
                    <p className="cap-kicker">{category.kicker}</p>
                    <h3 id={`cap-${category.id}-title`}>{category.name}</h3>
                  </div>
                  <div className="cap-head-side" data-reveal>
                    <p>{category.summary}</p>
                    <a className="text-link" href={category.ctaHref}>
                      {category.cta}
                      <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                </header>

                <div className="cap-body">
                  <div className="cap-list">
                    {items.map((service) => {
                      const isActive = service.id === active.id;
                      return (
                        <details
                          className={`cap-item ${isActive ? 'is-active' : ''}`}
                          key={service.id}
                          open={isActive}
                          onToggle={(event) => {
                            const details = event.currentTarget;
                            if (details.open) {
                              setActive(category.id, service.id);
                            } else if (service.id === active.id) {
                              // Keep one discipline open so the demonstration always
                              // has matching text beside it.
                              details.open = true;
                            }
                          }}
                        >
                          <summary>
                            <span className="cap-item-num">{service.number}</span>
                            <span className="cap-item-text">
                              <span className="cap-item-short">{service.short}</span>
                              <span className="cap-item-full">{service.title}</span>
                            </span>
                            <span className="cap-item-toggle" aria-hidden="true" />
                          </summary>
                          <div className="cap-detail">
                            <p>{service.description}</p>
                            <ul className="cap-deliverables" aria-label={`${service.short} deliverables`}>
                              {service.deliverables.map((item) => (
                                <li key={item}>
                                  <span aria-hidden="true">+</span>
                                  {item}
                                </li>
                              ))}
                            </ul>
                            <a href="#contact" className="cap-link">
                              Talk to us about {service.short.toLowerCase()}
                              <span aria-hidden="true">↗</span>
                            </a>
                          </div>
                        </details>
                      );
                    })}
                  </div>

                  <div
                    className="cap-stage"
                    style={
                      {
                        '--cap-bg': active.background,
                        '--cap-fg': active.foreground,
                        '--cap-accent': active.accent
                      } as CSSProperties
                    }
                  >
                    <div className="cap-stage-top">
                      <span>
                        {active.number} / {String(services.length).padStart(2, '0')}
                      </span>
                      <span>{active.short}</span>
                    </div>
                    <div className="cap-stage-visual">
                      <ServiceVisual key={active.id} service={active} />
                    </div>
                    <p className="cap-stage-caption">
                      {active.title} — interface study, not client work.
                    </p>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
