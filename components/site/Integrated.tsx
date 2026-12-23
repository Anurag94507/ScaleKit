const marketing = [
  'Brand positioning',
  'Social & content',
  'Meta & Google Ads',
  'Performance & leads',
  'Creative strategy'
];

const product = [
  'Digital art direction',
  'Websites & commerce',
  'Custom web apps',
  'Android & iOS apps',
  'UI/UX systems'
];

export default function Integrated() {
  return (
    <section className="integrated-section" id="integrated" aria-labelledby="integrated-title">
      <div className="integrated-glow" aria-hidden="true" />
      <div className="container">
        <div className="section-top section-top--light" data-reveal>
          <p className="eyebrow eyebrow--light">
            <span>04</span> Integrated by default
          </p>
          <p className="section-top-note">
            One loop.
            <br />
            One accountable team.
          </p>
        </div>

        <div className="integrated-head">
          <h2 className="h-display integrated-title" id="integrated-title" data-reveal>
            One studio.
            <br />
            Both sides of <span className="accent-orange">growth.</span>
          </h2>
          <div className="integrated-copy" data-reveal>
            <p>
              Attention without a destination is waste. A destination without
              attention is a secret. We build both, and make them work as one.
            </p>
            <p>
              Campaigns feed the product. Product behaviour feeds the next
              campaign. Nothing sits in a silo, and nobody waits for another
              agency to finish their half.
            </p>
          </div>
        </div>

        <div className="integrated-board" data-reveal>
          <article className="integrated-panel integrated-panel--blue">
            <div className="integrated-panel-head">
              <span className="integrated-panel-num">A</span>
              <span>Demand</span>
            </div>
            <h3 className="display">Marketing</h3>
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

          <div className="integrated-bridge" aria-hidden="true">
            <div className="integrated-orbit">
              <span>ONE LOOP</span>
              <i>↻</i>
            </div>
            <span className="integrated-bridge-line" />
          </div>

          <article className="integrated-panel integrated-panel--paper">
            <div className="integrated-panel-head">
              <span className="integrated-panel-num">B</span>
              <span>Experience</span>
            </div>
            <h3 className="display">Product</h3>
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

        <div className="integrated-flow" data-reveal>
          {['Attract', 'Engage', 'Convert', 'Learn'].map((step, index) => (
            <div className="integrated-flow-step" key={step}>
              <span>0{index + 1}</span>
              <strong className="display">{step}</strong>
              {index < 3 && <i aria-hidden="true">→</i>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
