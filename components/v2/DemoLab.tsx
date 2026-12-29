'use client';

import { useMemo, useState } from 'react';

type TabId = 'social' | 'paid' | 'web' | 'app' | 'ux';

const tabs: { id: TabId; label: string; serviceId: string; serviceLabel: string }[] = [
  { id: 'social', label: 'Social engine', serviceId: 'social', serviceLabel: 'Social' },
  { id: 'paid', label: 'Paid media', serviceId: 'paid', serviceLabel: 'Paid media' },
  { id: 'web', label: 'Website builder', serviceId: 'commerce', serviceLabel: 'Commerce' },
  { id: 'app', label: 'Mobile product', serviceId: 'mobile', serviceLabel: 'Mobile' },
  { id: 'ux', label: 'UI/UX flow', serviceId: 'ux', serviceLabel: 'UI/UX' }
];

function money(value: number) {
  return `₹${Math.round(value).toLocaleString('en-IN')}`;
}

function compact(value: number) {
  if (value >= 10000000) return `${(value / 10000000).toFixed(1)}Cr`;
  if (value >= 100000) return `${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `${Math.round(value / 1000)}k`;
  return String(Math.round(value));
}

export default function DemoLab() {
  const [tab, setTab] = useState<TabId>('social');
  const [added, setAdded] = useState('');

  // Social controls
  const [platform, setPlatform] = useState('Instagram');
  const [posts, setPosts] = useState(12);

  // Paid controls
  const [channel, setChannel] = useState('Both');
  const [budget, setBudget] = useState(120000);

  // Website controls
  const [pages, setPages] = useState(6);
  const [features, setFeatures] = useState<string[]>(['CMS', 'Analytics']);

  // App controls
  const [platforms, setPlatforms] = useState('Both');
  const [screens, setScreens] = useState(5);

  // UX controls
  const [uxMode, setUxMode] = useState<'wire' | 'polished'>('wire');

  const activeTab = tabs.find((item) => item.id === tab) ?? tabs[0];

  const socialMix = useMemo(() => {
    const reels = Math.round(posts * (platform === 'YouTube' ? 0.55 : 0.45));
    const carousel = Math.round(posts * (platform === 'LinkedIn' ? 0.35 : 0.3));
    const staticPosts = Math.max(0, posts - reels - carousel);
    return { reels, carousel, staticPosts };
  }, [posts, platform]);

  const paidRange = useMemo(() => {
    const cpmLow = channel === 'Google' ? 140 : 190;
    const cpmHigh = channel === 'Google' ? 360 : 420;
    const low = (budget / cpmHigh) * 1000;
    const high = (budget / cpmLow) * 1000;
    return { low, high };
  }, [budget, channel]);

  const webFeatures = ['CMS', 'Commerce', 'Analytics', 'Booking'];

  const toggleFeature = (feature: string) => {
    setFeatures((current) =>
      current.includes(feature) ? current.filter((item) => item !== feature) : [...current, feature]
    );
  };

  function addToBrief() {
    const noteMap: Record<TabId, string> = {
      social: `Demo Lab: social engine for ${platform} with about ${posts} posts per month.`,
      paid: `Demo Lab: paid media across ${channel} with an illustrative monthly budget of ${money(budget)}.`,
      web: `Demo Lab: website with about ${pages} pages and features: ${features.join(', ') || 'core pages'}.`,
      app: `Demo Lab: mobile product for ${platforms} with about ${screens} core screens.`,
      ux: `Demo Lab: UI/UX flow exploration (${uxMode === 'wire' ? 'wireframe' : 'polished interface'}).`
    };
    const detail = {
      serviceId: activeTab.serviceId,
      label: activeTab.serviceLabel,
      note: noteMap[tab]
    };
    try {
      sessionStorage.setItem('scalekit-brief-selection', JSON.stringify(detail));
    } catch {
      /* storage can be blocked; the event still updates the form */
    }
    window.dispatchEvent(new CustomEvent('scalekit:brief', { detail }));
    setAdded(`Added ${activeTab.serviceLabel} to your project brief.`);
    window.setTimeout(() => setAdded(''), 4500);
    if (window.__scalekitScrollTo) {
      window.__scalekitScrollTo('#contact', { duration: 1.1 });
    } else {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    }
  }

  return (
    <section className="v2-lab" id="demo-lab" aria-labelledby="v2-lab-title">
      <div className="v2-shell">
        <div className="v2-lab-head">
          <div>
            <p className="v2-kicker v2-kicker--light">
              <span className="v2-kicker-dot" aria-hidden="true" />
              Interactive Demo Lab
            </p>
            <h2 className="v2-lab-title" id="v2-lab-title">
              Try the shape of
              <br />
              <em>the work.</em>
            </h2>
          </div>
          <div className="v2-lab-intro">
            <p>
              A hands-on planning toy, not a calculator. Change a few inputs to see how we frame a
              campaign, a website or a product. Every number here is illustrative.
            </p>
            <span className="v2-lab-badge">Concept lab · illustrative data only</span>
          </div>
        </div>

        <div className="v2-lab-tabs" role="tablist" aria-label="Demo Lab disciplines">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              aria-controls={`v2-panel-${item.id}`}
              id={`v2-tab-${item.id}`}
              className={`v2-lab-tab ${tab === item.id ? 'is-active' : ''}`}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="v2-lab-panel" role="tabpanel" id={`v2-panel-${tab}`} aria-labelledby={`v2-tab-${tab}`}>
          <div className="v2-lab-controls">
            {tab === 'social' ? (
              <>
                <h3>Social engine</h3>
                <p>Pick a primary channel and a publishing rhythm. The mix is a starting point for discussion.</p>
                <label className="v2-lab-field">
                  <span>Primary channel</span>
                  <select value={platform} onChange={(event) => setPlatform(event.target.value)}>
                    <option>Instagram</option>
                    <option>LinkedIn</option>
                    <option>YouTube</option>
                  </select>
                </label>
                <label className="v2-lab-field">
                  <span>
                    Posts per month <strong>{posts}</strong>
                  </span>
                  <input
                    type="range"
                    min={4}
                    max={24}
                    step={2}
                    value={posts}
                    onChange={(event) => setPosts(Number(event.target.value))}
                  />
                </label>
                <div className="v2-lab-legend">
                  <span><i className="is-orange" /> Reels / short form: {socialMix.reels}</span>
                  <span><i className="is-cobalt" /> Carousels: {socialMix.carousel}</span>
                  <span><i className="is-paper" /> Static / stories: {socialMix.staticPosts}</span>
                </div>
              </>
            ) : null}

            {tab === 'paid' ? (
              <>
                <h3>Paid media planner</h3>
                <p>Use a voluntary monthly budget to see an illustrative reach range. Real results depend on creative, offer and market.</p>
                <label className="v2-lab-field">
                  <span>Channel mix</span>
                  <select value={channel} onChange={(event) => setChannel(event.target.value)}>
                    <option>Meta</option>
                    <option>Google</option>
                    <option>Both</option>
                  </select>
                </label>
                <label className="v2-lab-field">
                  <span>
                    Illustrative monthly budget <strong>{money(budget)}</strong>
                  </span>
                  <input
                    type="range"
                    min={25000}
                    max={500000}
                    step={5000}
                    value={budget}
                    onChange={(event) => setBudget(Number(event.target.value))}
                  />
                </label>
                <p className="v2-lab-fineprint">
                  Planning range uses sample CPM bands of ₹{channel === 'Google' ? '140–360' : '190–420'}.
                  It is not a forecast, quote or guarantee.
                </p>
              </>
            ) : null}

            {tab === 'web' ? (
              <>
                <h3>Website builder</h3>
                <p>Set the page count and switch on the features your team needs. The browser preview updates live.</p>
                <label className="v2-lab-field">
                  <span>
                    Core pages <strong>{pages}</strong>
                  </span>
                  <input
                    type="range"
                    min={3}
                    max={12}
                    value={pages}
                    onChange={(event) => setPages(Number(event.target.value))}
                  />
                </label>
                <div className="v2-lab-checks" role="group" aria-label="Website features">
                  {webFeatures.map((feature) => (
                    <label key={feature} className="v2-lab-check">
                      <input
                        type="checkbox"
                        checked={features.includes(feature)}
                        onChange={() => toggleFeature(feature)}
                      />
                      <span>{feature}</span>
                    </label>
                  ))}
                </div>
              </>
            ) : null}

            {tab === 'app' ? (
              <>
                <h3>Mobile product</h3>
                <p>Choose the platforms and the number of core screens. We design the journey before we write the build.</p>
                <label className="v2-lab-field">
                  <span>Target platforms</span>
                  <select value={platforms} onChange={(event) => setPlatforms(event.target.value)}>
                    <option>iOS</option>
                    <option>Android</option>
                    <option>Both</option>
                  </select>
                </label>
                <label className="v2-lab-field">
                  <span>
                    Core screens <strong>{screens}</strong>
                  </span>
                  <input
                    type="range"
                    min={3}
                    max={9}
                    value={screens}
                    onChange={(event) => setScreens(Number(event.target.value))}
                  />
                </label>
                <div className="v2-lab-legend">
                  <span><i className="is-orange" /> Onboarding &amp; launch</span>
                  <span><i className="is-cobalt" /> Core task flow</span>
                  <span><i className="is-paper" /> Account &amp; settings</span>
                </div>
              </>
            ) : null}

            {tab === 'ux' ? (
              <>
                <h3>UI/UX flow</h3>
                <p>Switch between the wireframe and the polished interface to see how structure becomes a product.</p>
                <div className="v2-lab-toggle" role="group" aria-label="Preview mode">
                  <button
                    type="button"
                    className={uxMode === 'wire' ? 'is-active' : ''}
                    aria-pressed={uxMode === 'wire'}
                    onClick={() => setUxMode('wire')}
                  >
                    Wireframe
                  </button>
                  <button
                    type="button"
                    className={uxMode === 'polished' ? 'is-active' : ''}
                    aria-pressed={uxMode === 'polished'}
                    onClick={() => setUxMode('polished')}
                  >
                    Polished UI
                  </button>
                </div>
                <div className="v2-lab-legend">
                  <span><i className="is-orange" /> Primary action</span>
                  <span><i className="is-cobalt" /> Navigation &amp; context</span>
                  <span><i className="is-paper" /> Supporting content</span>
                </div>
              </>
            ) : null}

            <div className="v2-lab-action">
              <button type="button" className="v2-btn v2-btn--primary" onClick={addToBrief}>
                <span>Add {activeTab.serviceLabel} to my brief</span>
                <span className="v2-btn-arrow" aria-hidden="true">↗</span>
              </button>
              {added ? (
                <p className="v2-lab-added" role="status">
                  {added}
                </p>
              ) : null}
            </div>
          </div>

          <div className="v2-lab-stage" aria-live="polite">
            {tab === 'social' ? (
              <div className="v2-demo-card">
                <div className="v2-demo-card-head">
                  <span className="v2-pill v2-pill--dark">{platform} · illustrative plan</span>
                  <span>{posts} posts / month</span>
                </div>
                <div className="v2-social-mix">
                  {[
                    { label: 'Reels / short form', value: socialMix.reels, className: 'is-orange' },
                    { label: 'Carousels', value: socialMix.carousel, className: 'is-cobalt' },
                    { label: 'Static / stories', value: socialMix.staticPosts, className: 'is-paper' }
                  ].map((row) => (
                    <div className="v2-mix-row" key={row.label}>
                      <span>{row.label}</span>
                      <div className="v2-mix-track">
                        <i
                          className={row.className}
                          style={{ width: `${Math.max(4, (row.value / Math.max(1, posts)) * 100)}%` }}
                        />
                      </div>
                      <strong>{row.value}</strong>
                    </div>
                  ))}
                </div>
                <div className="v2-week-grid" aria-label="Illustrative four week calendar">
                  {Array.from({ length: 4 }).map((_, week) => (
                    <div key={week} className="v2-week-col">
                      <span>Week {week + 1}</span>
                      <div className="v2-week-blocks">
                        {Array.from({ length: 3 }).map((__, block) => (
                          <i
                            key={block}
                            className={
                              block === 0 ? 'is-orange' : block === 1 ? 'is-cobalt' : 'is-paper'
                            }
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="v2-demo-note">Content mix is a planning example. No performance is promised.</p>
              </div>
            ) : null}

            {tab === 'paid' ? (
              <div className="v2-demo-card">
                <div className="v2-demo-card-head">
                  <span className="v2-pill v2-pill--dark">{channel} · planning view</span>
                  <span>{money(budget)} / month</span>
                </div>
                <div className="v2-reach">
                  <span>Illustrative reach range</span>
                  <strong>
                    {compact(paidRange.low)} – {compact(paidRange.high)}
                  </strong>
                  <p>Estimated impressions from sample CPM bands. Not a forecast or guarantee.</p>
                </div>
                <div className="v2-funnel">
                  {[
                    { label: 'Attention', width: 100, className: 'is-orange' },
                    { label: 'Interest', width: 68, className: 'is-cobalt' },
                    { label: 'Action', width: 38, className: 'is-paper' }
                  ].map((step) => (
                    <div className="v2-funnel-row" key={step.label}>
                      <span>{step.label}</span>
                      <div className="v2-funnel-track">
                        <i className={step.className} style={{ width: `${step.width}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
                <p className="v2-demo-note">
                  Structure only: attention → interest → action. No client results are shown.
                </p>
              </div>
            ) : null}

            {tab === 'web' ? (
              <div className="v2-demo-card">
                <div className="v2-demo-card-head">
                  <span className="v2-pill v2-pill--dark">Website concept</span>
                  <span>{pages} core pages</span>
                </div>
                <div className="v2-browser">
                  <div className="v2-browser-bar">
                    <span className="v2-browser-dots" aria-hidden="true"><i /><i /><i /></span>
                    <span>scalekit.in / concept</span>
                  </div>
                  <div className="v2-browser-body">
                    <div className="v2-browser-hero">
                      <strong>Clear promise.</strong>
                      <span>Fast path to the next step.</span>
                    </div>
                    <div className="v2-browser-pages">
                      {Array.from({ length: pages }).map((_, index) => (
                        <i key={index} className={index === 0 ? 'is-orange' : index === 1 ? 'is-cobalt' : 'is-paper'}>
                          {index + 1}
                        </i>
                      ))}
                    </div>
                    <div className="v2-browser-features">
                      {features.length ? features.map((feature) => <span key={feature}>{feature}</span>) : <span>Core pages only</span>}
                    </div>
                  </div>
                </div>
                <p className="v2-demo-note">Layout shape only. Scope, effort and timeline are agreed after discovery.</p>
              </div>
            ) : null}

            {tab === 'app' ? (
              <div className="v2-demo-card">
                <div className="v2-demo-card-head">
                  <span className="v2-pill v2-pill--dark">{platforms} · concept</span>
                  <span>{screens} core screens</span>
                </div>
                <div className="v2-phone-wrap">
                  <div className="v2-phone" aria-label="Illustrative mobile app preview">
                    <div className="v2-phone-notch" aria-hidden="true" />
                    <div className="v2-phone-screen">
                      <div className="v2-phone-top">
                        <span>Good morning</span>
                        <i />
                      </div>
                      <div className="v2-phone-card is-orange">
                        <span>Primary task</span>
                        <strong>One clear next step</strong>
                      </div>
                      <div className="v2-phone-row"><i className="is-cobalt" /><span /></div>
                      <div className="v2-phone-row"><i className="is-paper" /><span /></div>
                      <div className="v2-phone-tabs">
                        {Array.from({ length: Math.min(5, screens) }).map((_, index) => (
                          <i key={index} className={index === 0 ? 'is-orange' : ''} />
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="v2-phone-list">
                    <span>Flow map</span>
                    {Array.from({ length: screens }).map((_, index) => (
                      <div key={index} className="v2-phone-step">
                        <i className={index === 0 ? 'is-orange' : index === 1 ? 'is-cobalt' : 'is-paper'} />
                        <span>Screen {String(index + 1).padStart(2, '0')}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <p className="v2-demo-note">Illustrative product frame only. Store release depends on platform review.</p>
              </div>
            ) : null}

            {tab === 'ux' ? (
              <div className="v2-demo-card">
                <div className="v2-demo-card-head">
                  <span className="v2-pill v2-pill--dark">UI/UX flow</span>
                  <span>{uxMode === 'wire' ? 'Wireframe' : 'Polished UI'}</span>
                </div>
                <div className={`v2-ux-preview is-${uxMode}`}>
                  <div className="v2-ux-side">
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>
                  <div className="v2-ux-main">
                    <div className="v2-ux-top">
                      <i />
                      <i />
                    </div>
                    <div className="v2-ux-hero">
                      <strong>{uxMode === 'wire' ? 'Page intent' : 'Make the choice feel easy.'}</strong>
                      <span>{uxMode === 'wire' ? 'Structure & hierarchy' : 'Clear hierarchy, calm surfaces, confident action.'}</span>
                    </div>
                    <div className="v2-ux-grid">
                      <i />
                      <i />
                      <i />
                    </div>
                    <div className="v2-ux-button">{uxMode === 'wire' ? 'Primary action' : 'Start a project'} <span aria-hidden="true">↗</span></div>
                  </div>
                </div>
                <div className="v2-ux-flow" aria-label="UX flow steps">
                  {['Understand', 'Structure', 'Design', 'Test'].map((step, index) => (
                    <span key={step}><i>{index + 1}</i>{step}</span>
                  ))}
                </div>
                <p className="v2-demo-note">A visual example of how structure becomes an interface.</p>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
