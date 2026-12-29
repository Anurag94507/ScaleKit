'use client';

import { useState } from 'react';
import type { DemoConfig } from '@/lib/v2-pages';

type Props = {
  demo: DemoConfig;
  label?: string;
};

export default function ServiceDemo({ demo, label = 'Interactive demonstration' }: Props) {
  const [active, setActive] = useState(0);
  const option = demo.options[active] ?? demo.options[0];

  return (
    <section className="v2-demo-section" aria-labelledby="v2-demo-title">
      <div className="v2-shell">
        <div className="v2-demo-head">
          <div>
            <p className="v2-kicker">
              <span className="v2-kicker-dot" aria-hidden="true" />
              {label}
            </p>
            <h2 id="v2-demo-title">{demo.title}</h2>
          </div>
          <p>{demo.intro}</p>
        </div>

        <div className="v2-demo-tabs" role="tablist" aria-label={`${demo.title} options`}>
          {demo.options.map((item, index) => (
            <button
              key={item.label}
              type="button"
              role="tab"
              aria-selected={index === active}
              className={`v2-demo-tab ${index === active ? 'is-active' : ''}`}
              onClick={() => setActive(index)}
            >
              <span>0{index + 1}</span>
              {item.label}
            </button>
          ))}
        </div>

        <div className="v2-demo-panel" role="tabpanel" aria-live="polite">
          <div className="v2-demo-copy" key={`${demo.title}-${option.label}`}>
            <span className="v2-pill v2-pill--dark">{option.label}</span>
            <h3>{option.title}</h3>
            <p>{option.body}</p>
            <ul>
              {option.points.map((point) => (
                <li key={point}>
                  <span aria-hidden="true">+</span>
                  {point}
                </li>
              ))}
            </ul>
          </div>

          <div className="v2-demo-visual" aria-hidden="true">
            <div className="v2-demo-window">
              <div className="v2-demo-window-bar">
                <span />
                <span />
                <span />
                <em>Concept preview</em>
              </div>
              <div className="v2-demo-window-body">
                <span className="v2-demo-window-kicker">Step 0{active + 1}</span>
                <strong>{option.title}</strong>
                <div className="v2-demo-window-lines">
                  <i />
                  <i />
                  <i />
                </div>
                <div className="v2-demo-window-grid">
                  {option.points.map((point) => (
                    <span key={point}>{point}</span>
                  ))}
                </div>
                <div className="v2-demo-window-action">Next step →</div>
              </div>
            </div>
            <div className="v2-demo-metric">
              <span>{option.metricLabel}</span>
              <strong>{option.metric}</strong>
            </div>
          </div>
        </div>

        <p className="v2-demo-note">{demo.note}</p>
      </div>
    </section>
  );
}
