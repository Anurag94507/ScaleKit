import { projects, type Project } from '@/lib/content';

type Props = {
  items?: Project[];
  compact?: boolean;
};

export default function Work({ items, compact = false }: Props) {
  // Published database entries when available, otherwise the built-in concepts.
  const list = items && items.length ? items : projects;

  return (
    <section className="portfolio-section" id="work" aria-labelledby="work-title">
      <div className="container">
        <div className="section-top section-top--dark" data-reveal>
          <p className="eyebrow eyebrow--light">
            <span>05</span> Selected concepts
          </p>
          <p className="section-top-note">
            Original worlds.
            <br />
            Built to show how we think.
          </p>
        </div>

        <div className="portfolio-head">
          <h2 className="h-display portfolio-title" id="work-title" data-reveal>
            Work that earns
            <br />a <span className="accent-coral">second look.</span>
          </h2>
          <div className="portfolio-disclaimer" data-reveal>
            <span className="concept-pill">Concept projects</span>
            <p>
              These are self-initiated concept demonstrations, not client
              engagements. We publish real client work and results only with
              permission and verified numbers.
            </p>
          </div>
        </div>

        <div className="portfolio-grid">
          {list.map((project, index) => (
            <article
              className={`portfolio-item portfolio-item--${index + 1}`}
              key={project.slug}
              data-reveal
            >
              <figure className="portfolio-media">
                <img
                  src={project.image}
                  alt={project.alt}
                  width="1400"
                  height="1050"
                  loading="lazy"
                />
                <figcaption className="portfolio-media-top">
                  <span className="concept-pill concept-pill--paper">Concept</span>
                  <span className="portfolio-dot" style={{ backgroundColor: project.accent }} />
                </figcaption>
              </figure>

              <div className="portfolio-info">
                <div className="portfolio-title-row">
                  <h3 className="display">{project.name}</h3>
                  <span>{project.year}</span>
                </div>
                <p className="portfolio-category">{project.category}</p>
                <p className="portfolio-summary">{project.summary}</p>
                <p className="portfolio-scope">{project.scope}</p>
              </div>
            </article>
          ))}
        </div>

        {!compact ? (
          <div className="portfolio-end" data-reveal>
            <div>
              <p className="eyebrow eyebrow--light">
                <span>Next</span> Your brand
              </p>
              <h3 className="display">
                This could be
                <br />
                the good one.
              </h3>
            </div>
            <div className="portfolio-end-side">
              <p>
                Bring us a real problem. We will reply with a point of view, a
                clear scope and a sensible next step.
              </p>
              <a href="#contact" className="btn btn-light">
                <span>Start a project</span>
                <span className="btn-arrow" aria-hidden="true">
                  ↗
                </span>
              </a>
              <p className="portfolio-end-note">Real client work. Shared only with permission.</p>
            </div>
          </div>
        ) : (
          <div className="v2-worklab-cta" data-reveal>
            <a href="#contact" className="v2-btn v2-btn--primary">
              <span>Start a project</span>
              <span className="v2-btn-arrow" aria-hidden="true">↗</span>
            </a>
            <a href="/services" className="v2-text-link">
              Explore services <span aria-hidden="true">↗</span>
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
