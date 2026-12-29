import { workflow } from '@/lib/content';

const loopLabels = ['Attract', 'Engage', 'Convert', 'Compound'];

/** The working loop, shown without scroll pinning or WebGL. */
export default function ProcessSection() {
  return (
    <section className="xp-process v4-process" id="process" aria-labelledby="xp-process-title" data-nav-theme="dark">
      <div className="xp-shell v4-process-grid">
        <div className="xp-process-copy">
          <p className="xp-kicker xp-kicker--light">
            <span className="xp-dot" aria-hidden="true" />
            05 — How we work
          </p>
          <h2 className="xp-process-title" id="xp-process-title">
            A loop,
            <br />
            not a <em>handoff.</em>
          </h2>
          <p className="xp-process-lead">
            Strategy, design, build and growth sit in one room. Every stage sharpens the next, so the work
            gets stronger each time it goes around.
          </p>

          <ol className="xp-process-steps">
            {workflow.map((step) => (
              <li key={step.number} className="xp-process-step">
                <span className="xp-process-num">{step.number}</span>
                <div>
                  <h3>
                    {step.title} <span>— {step.lead}</span>
                  </h3>
                  <p>{step.copy}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="v4-loop" aria-hidden="true">
          <div className="v4-loop-ring v4-loop-ring--outer">
            <span>Attract</span>
            <span>Engage</span>
            <span>Convert</span>
            <span>Compound</span>
          </div>
          <div className="v4-loop-ring v4-loop-ring--inner">
            <div className="v4-loop-core">
              <small>ScaleKit</small>
              <strong>Growth loop</strong>
            </div>
          </div>
          <div className="v4-loop-legend">
            {loopLabels.map((label, index) => (
              <span key={label}>
                <i className={index === 0 ? 'is-on' : ''} />
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
