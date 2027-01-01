'use client';

import type { PointerEvent } from 'react';
import { projects } from '@/lib/content';

function handleTilt(event: PointerEvent<HTMLElement>) {
  if (event.pointerType === 'touch') return;
  const node = event.currentTarget;
  const rect = node.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  const y = (event.clientY - rect.top) / rect.height - 0.5;
  node.style.setProperty('--rx', `${(-y * 4).toFixed(2)}deg`);
  node.style.setProperty('--ry', `${(x * 5).toFixed(2)}deg`);
}

function resetTilt(event: PointerEvent<HTMLElement>) {
  const node = event.currentTarget;
  node.style.setProperty('--rx', '0deg');
  node.style.setProperty('--ry', '0deg');
}

/** Concept studies, laid out as a still editorial grid. No scroll hijacking. */
export default function WorkShowcase() {
  return (
    <section className="xp-work" id="work" aria-labelledby="xp-work-title" data-nav-theme="dark">
      <div className="xp-shell v4-work-inner">
        <div className="xp-work-intro">
          <p className="xp-kicker xp-kicker--light">
            <span className="xp-dot" aria-hidden="true" />
            02 — Selected work
          </p>
          <h2 className="xp-work-title" id="xp-work-title">
            Work that makes
            <br />
            you <em>stop.</em>
          </h2>
          <p className="xp-work-lead">
            Original concept studies across hospitality, beauty, finance and food. Each one is a complete
            world — identity, interface, motion and words working as one.
          </p>
          <div className="xp-work-intro-foot">
            <a href="/demos/" className="xp-btn xp-btn--ivory">
              <span>Explore live demos</span>
              <span className="xp-btn-icon" aria-hidden="true">↗</span>
            </a>
            <a href="#contact" className="xp-text-link xp-text-link--light">
              Start a project <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <div className="v4-work-grid">
          {projects.map((project, index) => (
            <article
              className="xp-work-card"
              key={project.slug}
              onPointerMove={handleTilt}
              onPointerLeave={resetTilt}
            >
              <figure className="xp-work-media">
                <img
                  src={project.image}
                  alt={project.alt}
                  width="1200"
                  height="750"
                  loading="lazy" fetchPriority="low"
                  decoding="async"
                  draggable={false}
                />
                <span className="xp-work-index" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="xp-work-tag">Concept study</span>
              </figure>
              <div className="xp-work-meta">
                <div>
                  <h3>{project.name}</h3>
                  <p>{project.category}</p>
                </div>
                <span className="xp-work-year">{project.year}</span>
              </div>
              <p className="xp-work-summary">{project.summary}</p>
              <p className="xp-work-scope">{project.scope}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
