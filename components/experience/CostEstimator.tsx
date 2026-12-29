'use client';

import { useEffect, useState } from 'react';

const types = [
 { id:'website', label:'Business website', note:'Professional site, CMS and enquiries' },
 { id:'ecommerce', label:'E-commerce store', note:'Catalogue, cart, checkout and payments' },
 { id:'webapp', label:'Web application', note:'Database, accounts and workflows' },
 { id:'erp', label:'Customer & business management', note:'Customer follow-ups, stock, sales and reporting' },
 { id:'ai', label:'AI & automation', note:'Assistants and connected workflows' },
 { id:'mobile', label:'Mobile app', note:'Android and iOS product experiences' },
 { id:'ads', label:'Meta Ads & marketing', note:'Campaign strategy, creative and leads' },
 { id:'other', label:'Help me decide', note:'Find the right solution together' }
];
const sizes = [ {label:'Essential',detail:'Core experience'}, {label:'Growth',detail:'More features and journeys'}, {label:'Advanced',detail:'Connected business platform'} ];
const features = [ {id:'auth',label:'Accounts and roles'}, {id:'payments',label:'Payments'}, {id:'dashboard',label:'Dashboard and reports'}, {id:'ai',label:'AI assistant or analytics'}, {id:'integrations',label:'Third-party integrations'}, {id:'cms',label:'Content management'}, {id:'leads',label:'Lead capture & follow-up'}, {id:'seo',label:'SEO & search visibility'} ];
const timelines = [ {id:'standard',label:'Flexible',detail:'Quality-first delivery'}, {id:'accelerated',label:'Launch soon',detail:'Discuss a target date'} ];

export default function CostEstimator() {
  const [typeId, setTypeId] = useState('website');
  const [sizeIndex, setSizeIndex] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [timeline, setTimeline] = useState('standard');
  const [sent, setSent] = useState(false);

  const type = types.find((item) => item.id === typeId) ?? types[0];
  const size = sizes[sizeIndex];
  const pace = timelines.find((item) => item.id === timeline) ?? timelines[0];

  function toggle(id: string) {
    setSent(false);
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  const detail = {
      serviceId: typeId === 'erp' ? 'webapps' : typeId === 'ai' ? 'ai' : typeId === 'mobile' ? 'mobile' : typeId === 'ads' ? 'paid' : typeId === 'website' ? 'web' : 'commerce',
      label: type.label,
      businessType: type.label,
      note: `Project brief: ${type.label}, ${size.detail}, features: ${features
        .filter((feature) => selected.includes(feature.id))
        .map((feature) => feature.label)
        .join(', ') || 'none'}. Launch preference: ${pace.label}.`
    };
  useEffect(() => {
    try {
      sessionStorage.setItem('scalekit-brief-selection', JSON.stringify(detail));
    } catch {
      /* storage is optional */
    }
  }, [detail.note, detail.serviceId]);

  function sendToPlanner() {
    window.dispatchEvent(new CustomEvent('scalekit:brief', { detail }));
    setSent(true);
    window.setTimeout(() => {
      const contact = document.getElementById('contact');
      if (contact) {
        if (window.__scalekitScrollTo) window.__scalekitScrollTo('#contact');
        else contact.scrollIntoView({ behavior: 'smooth' });
      }
    }, 600);
  }

  return (
    <section className="xp-est" id="estimate" aria-labelledby="xp-est-title">
      <div className="xp-shell">
        <div className="xp-section-top">
          <p className="xp-kicker">
            <span className="xp-dot xp-dot--blue" aria-hidden="true" />
            Project scope builder
          </p>
          <p className="xp-section-top-note">No fixed pricing. No commitment.</p>
        </div>

        <div className="xp-est-head">
          <h2 id="xp-est-title">
            Build your
            <br />
            <em>project brief.</em>
          </h2>
          <p>
            Choose your goals, essential features and launch preference. We will discuss a tailored proposal after understanding your business.
          </p>
        </div>

        <div className="xp-est-layout">
          <div className="xp-est-form">
            <fieldset>
              <legend>01 · Project type</legend>
              <div className="xp-est-options">
                {types.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={typeId === item.id ? 'is-active' : ''}
                    aria-pressed={typeId === item.id}
                    onClick={() => {setTypeId(item.id);setSent(false)}}
                  >
                    <strong>{item.label}</strong>
                    <span>{item.note}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend>02 · Scope</legend>
              <div className="xp-est-segment">
                {sizes.map((item, index) => (
                  <button
                    key={item.label}
                    type="button"
                    className={sizeIndex === index ? 'is-active' : ''}
                    aria-pressed={sizeIndex === index}
                    onClick={() => {setSizeIndex(index);setSent(false)}}
                  >
                    <strong>{item.label}</strong>
                    <span>{item.detail}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend>03 · Required features</legend>
              <div className="xp-est-checks">
                {features.map((feature) => (
                  <label key={feature.id} className={selected.includes(feature.id) ? 'is-checked' : ''}>
                    <input
                      type="checkbox"
                      checked={selected.includes(feature.id)}
                      onChange={() => toggle(feature.id)}
                    />
                    {feature.label}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend>04 · Launch preference</legend>
              <div className="xp-est-segment xp-est-segment--two">
                {timelines.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={timeline === item.id ? 'is-active' : ''}
                    aria-pressed={timeline === item.id}
                    onClick={() => {setTimeline(item.id);setSent(false)}}
                  >
                    <strong>{item.label}</strong>
                    <span>{item.detail}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          </div>

          <aside className="xp-est-result" aria-live="polite">
            <span className="xp-est-label">{type.label} · {size.label}</span>
            <h3 className="sk49-brief-title">Your project brief</h3>
            <dl className="sk49-brief-summary"><div><dt>Project</dt><dd>{type.label}</dd></div><div><dt>Scope</dt><dd>{size.label} · {size.detail}</dd></div><div><dt>Launch preference</dt><dd>{pace.label}</dd></div></dl>
            <div className="sk49-brief-features"><strong>Selected features</strong><ul>{features.filter(f=>selected.includes(f.id)).map(f=><li key={f.id}>{f.label}</li>)}</ul>{!selected.length&&<p>We can help you decide during the consultation.</p>}</div>
            <button type="button" className="xp-btn xp-btn--blue xp-est-cta" onClick={sendToPlanner}>
              <span>{sent ? 'Scope added to planner' : 'Discuss this project'}</span>
              <span className="xp-btn-icon" aria-hidden="true">↗</span>
            </button>
            <p className="xp-est-sent" role="status">
              {sent ? 'Your brief is attached to the callback form below. No enquiry has been sent yet.' : ''}
            </p>

            <div className="xp-est-assume">
              <strong>What happens next</strong>
              <ul>
                <li>Discuss your business goals with our team.</li>
                <li>Review the features and priorities together.</li>
                <li>Agree on deliverables and a realistic timeline.</li>
                <li>Receive a tailored proposal before committing.</li>
                <li>No automatic quote or payment is generated.</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
