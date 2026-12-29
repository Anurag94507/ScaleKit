import React from 'react';

const statement =
  'We turn attention into desire — and desire into growth you can measure. Strategy, design and engineering in one room, built to be felt and made to perform.';

const stats = [
  { value: '10', label: 'Disciplines under one roof' },
  { value: '07', label: 'Live industry worlds to explore' },
  { value: '01', label: 'Team from first idea to launch' }
];

/**
 * Studio statement. Server rendered: the words, collage and figures paint with
 * the page, so nothing waits for an animation library.
 */
export default function Manifesto() {
  let wordIndex = 0;

  return (
    <section className="xp-manifesto" id="studio" aria-labelledby="xp-manifesto-title">
      <div className="xp-shell">
        <div className="xp-section-top">
          <p className="xp-kicker">
            <span className="xp-dot xp-dot--blue" aria-hidden="true" />
            01 — The studio
          </p>
          <p className="xp-section-top-note">Independent by design. Joined-up by default.</p>
        </div>

        <h2 className="sr-only" id="xp-manifesto-title">
          We turn attention into desire, and desire into measurable growth.
        </h2>
        <p className="xp-manifesto-text" aria-hidden="true">
          {statement.split(' ').map((word) => {
            const current = wordIndex;
            wordIndex += 1;
            const isAccent = ['desire', 'growth', 'felt', 'perform.'].some((key) => word.startsWith(key));
            return (
              <React.Fragment key={`${word}-${current}`}>
                <span className={`xp-word ${isAccent ? 'is-accent' : ''}`}>{word}</span>{' '}
              </React.Fragment>
            );
          })}
        </p>

        <div className="xp-manifesto-stats">
          {stats.map((stat) => (
            <div className="xp-manifesto-stat" key={stat.label}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>

        <div className="xp-collage">
          <figure className="xp-collage-item xp-collage-item--a">
            <img
              src="/assets/work/office-900.webp"
              alt="A sunlit studio table with laptops, notebooks and coffee"
              width="1200"
              height="800"
              loading="lazy" fetchPriority="low"
            />
            <figcaption>
              <span>01 / Inside the studio</span>
              Strategy and craft at the same table.
            </figcaption>
          </figure>

          <figure className="xp-collage-item xp-collage-item--b">
            <img
              src="/assets/work/hotel-900.webp"
              alt="A design-led boutique hotel interior at dusk"
              width="1200"
              height="800"
              loading="lazy" fetchPriority="low"
            />
            <figcaption>
              <span>02 / Hospitality world</span>
              Concept experiences with a strong sense of place.
            </figcaption>
          </figure>

          <figure className="xp-collage-item xp-collage-item--c">
            <img
              src="/assets/work/dash-900.webp"
              alt="A laptop screen showing a clean product dashboard"
              width="1200"
              height="800"
              loading="lazy" fetchPriority="low"
            />
          </figure>

          <div className="xp-collage-note xp-collage-item">
            <span className="xp-collage-note-dot" aria-hidden="true" />
            <p>
              <strong>One loop, not a handoff.</strong>
              Campaigns, websites and products feed each other. Every launch makes the next one sharper.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
