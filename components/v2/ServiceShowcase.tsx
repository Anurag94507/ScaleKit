'use client';

import { useState } from 'react';
import { serviceCategories, services, type Service } from '@/lib/content';
import ServiceVisual from '@/components/site/ServiceVisual';

const serviceById = new Map(services.map((service) => [service.id, service]));

export default function ServiceShowcase() {
  const [categoryId, setCategoryId] = useState(serviceCategories[0].id);
  const category = serviceCategories.find((item) => item.id === categoryId) ?? serviceCategories[0];
  const [serviceId, setServiceId] = useState(category.serviceIds[0]);
  const active = serviceById.get(serviceId) ?? services[0];

  const selectCategory = (nextId: string) => {
    const nextCategory = serviceCategories.find((item) => item.id === nextId) ?? serviceCategories[0];
    setCategoryId(nextId);
    setServiceId(nextCategory.serviceIds[0]);
  };

  return (
    <section className="v2-showcase" id="services" aria-labelledby="v2-showcase-title">
      <div className="v2-shell">
        <div className="v2-showcase-head">
          <div>
            <p className="v2-kicker">
              <span className="v2-kicker-dot" aria-hidden="true" />
              Interactive service showcase
            </p>
            <h2 className="v2-showcase-title" id="v2-showcase-title">
              Pick a discipline.
              <br />
              <em>See the work take shape.</em>
            </h2>
          </div>
          <p className="v2-showcase-lead">
            Ten disciplines, grouped into three practices. Select one to see the kind of interface,
            campaign or product we would shape with you. These are studies, not client results.
          </p>
        </div>

        <div className="v2-showcase-tabs" role="tablist" aria-label="Service practices">
          {serviceCategories.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={categoryId === item.id}
              className={`v2-showcase-tab ${categoryId === item.id ? 'is-active' : ''}`}
              onClick={() => selectCategory(item.id)}
            >
              <span>{item.kicker}</span>
              <strong>{item.name}</strong>
            </button>
          ))}
        </div>

        <div className="v2-showcase-body">
          <div className="v2-showcase-list" role="list">
            {category.serviceIds
              .map((id) => serviceById.get(id))
              .filter((service): service is Service => Boolean(service))
              .map((service) => (
                <button
                  key={service.id}
                  type="button"
                  className={`v2-showcase-service ${service.id === active.id ? 'is-active' : ''}`}
                  onClick={() => setServiceId(service.id)}
                >
                  <span>{service.number}</span>
                  <span>{service.short}</span>
                </button>
              ))}
          </div>

          <div className="v2-showcase-stage" style={{ '--cap-bg': active.background, '--cap-fg': active.foreground, '--cap-accent': active.accent } as React.CSSProperties}>
            <div className="v2-showcase-stage-top">
              <span>
                {active.number} / {String(services.length).padStart(2, '0')}
              </span>
              <span>{active.short}</span>
            </div>
            <div className="v2-showcase-visual">
              <ServiceVisual service={active} />
            </div>
            <div className="v2-showcase-copy">
              <h3>{active.title}</h3>
              <p>{active.description}</p>
              <ul>
                {active.deliverables.map((item) => (
                  <li key={item}>
                    <span aria-hidden="true">+</span>
                    {item}
                  </li>
                ))}
              </ul>
              <a href="#contact" className="v2-btn v2-btn--ghost">
                <span>Talk to us about {active.short.toLowerCase()}</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>

        <div className="v2-showcase-foot">
          <a href="/services/" className="v2-text-link">
            Explore every service in detail <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}