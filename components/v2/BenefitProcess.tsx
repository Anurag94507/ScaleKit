import { workflow } from '@/lib/content';

export default function BenefitProcess() {
  const marketing = ['Brand positioning', 'Social & content', 'Meta & Google Ads', 'Performance & leads', 'Creative strategy'];
  const product = ['Digital art direction', 'Websites & commerce', 'Custom web apps', 'Android & iOS apps', 'UI/UX systems'];

  return (
    <section className="v2-benefits" id="process" aria-labelledby="v2-benefits-title">
      <div className="v2-shell">
        <div className="v2-benefits-head">
          <div>
            <p className="v2-kicker">
              <span className="v2-kicker-dot" aria-hidden="true" />
              Why and how
            </p>
            <h2 className="v2-benefits-title" id="v2-benefits-title">
              One studio.
              <br />
              <em>Both sides of growth.</em>
            </h2>
          </div>
          <p className="v2-benefits-lead">
            Attention without a destination is waste. A destination without attention is a secret.
            We build both, and make them work as one loop.
          </p>
        </div>

        <div className="v2-benefit-grid">
          <article className="v2-benefit-card v2-benefit-card--cobalt">
            <div className="v2-benefit-card-head">
              <span>A</span>
              <span>Demand</span>
            </div>
            <h3>Marketing</h3>
            <p>Earn attention. Shape perception. Create demand.</p>
            <ul>
              {marketing.map((item) => (
                <li key={item}>
                  <span aria-hidden="true">+</span>
                  {item}
                </li>
              ))}
            </ul>
          </article>

          <div className="v2-benefit-bridge" aria-hidden="true">
            <span>One loop</span>
            <i>↻</i>
          </div>

          <article className="v2-benefit-card v2-benefit-card--paper">
            <div className="v2-benefit-card-head">
              <span>B</span>
              <span>Experience</span>
            </div>
            <h3>Product</h3>
            <p>Turn interest into action. Make the experience worth returning to.</p>
            <ul>
              {product.map((item) => (
                <li key={item}>
                  <span aria-hidden="true">+</span>
                  {item}
                </li>
              ))}
            </ul>
          </article>
        </div>

        <div className="v2-flow" aria-label="Working process">
          {workflow.map((step) => (
            <article className="v2-flow-step" key={step.number}>
              <span className="v2-flow-num">{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.lead}</p>
            </article>
          ))}
        </div>

        <div className="v2-benefits-cta">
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