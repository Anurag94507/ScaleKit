'use client';

const capabilities = [
  {
    num: '01',
    title: 'AI assistants with boundaries',
    body: 'A scoped assistant that answers from approved knowledge, says when it does not know, and passes a qualified conversation to a person with the context attached.'
  },
  {
    num: '02',
    title: 'Business workflow automation',
    body: 'Enquiry routing, document generation, reminders and status updates across the tools your team already uses — with retries, logs and a human approval step.'
  },
  {
    num: '03',
    title: 'Operational intelligence',
    body: 'Explainable demand, stock and performance analytics on your own data. Rules first, models where they earn their place, and every number traceable.'
  }
];

const guardrails = [
  'Approved knowledge only',
  'Consent before a record is saved',
  'Human handoff on sensitive topics',
  'Audit trail for every automated action',
  'No invented prices, results or policy',
  'Failure alerts with a named owner'
];

export default function AiAutomation() {
  return (
    <section className="xp-ai" id="ai" aria-labelledby="xp-ai-title">
      <div className="xp-shell">
        <div className="xp-section-top">
          <p className="xp-kicker xp-kicker--light">
            <span className="xp-dot" aria-hidden="true" />
            05 — AI &amp; automation
          </p>
          <p className="xp-section-top-note">Useful automation, not theatre.</p>
        </div>

        <div className="xp-ai-head">
          <h2 className="xp-ai-title" id="xp-ai-title">
            Let the repetitive work
            <br />
            <em>run itself.</em>
          </h2>
          <div className="xp-ai-intro">
            <p>
              We automate the work that repeats and add AI only where it improves the result. The goal is a
              calmer operation: faster replies, fewer errors, and a person still in control of the
              decisions that matter.
            </p>
            <a href="/services/ai-business-automation/" className="xp-text-link xp-text-link--light">
              AI &amp; automation services <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <div className="xp-ai-grid">
          <div className="xp-ai-list">
            {capabilities.map((item) => (
              <article className="xp-ai-item" key={item.num}>
                <span className="xp-ai-num">{item.num}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              </article>
            ))}
          </div>

          <aside className="xp-ai-panel" aria-label="Automation guardrails">
            <div className="xp-ai-panel-top">
              <span className="xp-ai-live">
                <i aria-hidden="true" /> Live in the MediNova demo
              </span>
              <strong>Rules-based insights</strong>
              <p>
                The pharmacy demo ships with an explainable analytics panel: reorder plans, expiry risk and
                natural-language answers calculated from the demo data. It says clearly that no AI model is
                connected.
              </p>
            </div>
            <ul className="xp-ai-guards">
              {guardrails.map((item) => (
                <li key={item}>
                  <span aria-hidden="true">✓</span>
                  {item}
                </li>
              ))}
            </ul>
            <a href="/demos/medinova/" className="xp-ai-panel-link">
              Open the pharmacy platform <span aria-hidden="true">↗</span>
            </a>
          </aside>
        </div>
      </div>
    </section>
  );
}
