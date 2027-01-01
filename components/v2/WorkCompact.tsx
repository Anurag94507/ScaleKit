import { projects, type Project } from '@/lib/content';

type Props = {
  items?: Project[];
};

export default function WorkCompact({ items }: Props) {
  const list = items && items.length ? items : projects.slice(0, 2);

  return (
    <section className="v2-workcompact" id="work" aria-labelledby="v2-workcompact-title">
      <div className="v2-shell">
        <div className="v2-workcompact-head">
          <div>
            <p className="v2-kicker">
              <span className="v2-kicker-dot" aria-hidden="true" />
              Selected concepts
            </p>
            <h2 className="v2-workcompact-title" id="v2-workcompact-title">
              Work that earns
              <br />
              <em>a second look.</em>
            </h2>
          </div>
          <p className="v2-workcompact-lead">
            Original concept studies. Real client work is shared only with permission and verified numbers.
          </p>
        </div>

        <div className="v2-workcompact-grid">
          {list.slice(0, 2).map((project) => (
            <article className="v2-workcompact-card" key={project.slug}>
              <figure className="v2-workcompact-media">
                <img src={project.image} alt={project.alt} width="1400" height="1050" loading="lazy" />
                <span className="v2-workcompact-pill">Concept</span>
              </figure>
              <div className="v2-workcompact-info">
                <div className="v2-workcompact-title-row">
                  <h3>{project.name}</h3>
                  <span>{project.year}</span>
                </div>
                <p className="v2-workcompact-category">{project.category}</p>
                <p className="v2-workcompact-summary">{project.summary}</p>
                <p className="v2-workcompact-scope">{project.scope}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="v2-workcompact-cta">
          <a href="#contact" className="v2-btn v2-btn--primary">
            <span>Start a project</span>
            <span className="v2-btn-arrow" aria-hidden="true">↗</span>
          </a>
          <a href="/services/" className="v2-text-link">
            Explore services <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}