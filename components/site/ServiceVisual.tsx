import type { Service } from '@/lib/content';

function SocialMockup() {
  return (
    <div className="sv sv-social" aria-hidden="true">
      <div className="sv-phone sv-phone--social">
        <div className="sv-phone-bar">
          <span>aura.skin</span>
          <span className="sv-mini-pill">Follow</span>
        </div>
        <div className="sv-social-head">
          <div className="sv-avatar">a</div>
          <div>
            <strong>Aura Skin</strong>
            <span>Rituals for slower mornings.</span>
          </div>
          <span className="sv-more">•••</span>
        </div>
        <div className="sv-social-image">
          <img src="/assets/work/aura.jpg" alt="" width="1400" height="1050" loading="lazy" />
          <span className="sv-image-word">
            Less,
            <br />
            better.
          </span>
        </div>
        <div className="sv-social-icons">
          <span>♡</span>
          <span>◯</span>
          <span>↗</span>
          <span className="sv-save">▢</span>
        </div>
        <p className="sv-caption">The morning edit — a calmer start to the day.</p>
      </div>
      <div className="sv-calendar">
        <div className="sv-card-top">
          <span>September / edit</span>
          <span>04</span>
        </div>
        <div className="sv-calendar-grid">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => (
            <span key={index}>{day}</span>
          ))}
        </div>
        <div className="sv-calendar-row">
          <span className="sv-calendar-num">12</span>
          <span>Carousel / The ritual</span>
          <i />
        </div>
        <div className="sv-calendar-row">
          <span className="sv-calendar-num">14</span>
          <span>Reel / Behind the formula</span>
          <i />
        </div>
        <span className="sv-caption-label">Editorial system · study</span>
      </div>
    </div>
  );
}

function AdsMockup() {
  return (
    <div className="sv sv-ads" aria-hidden="true">
      <div className="sv-dashboard">
        <div className="sv-dashboard-head">
          <div>
            <span className="sv-micro">Media room</span>
            <strong>Active journey</strong>
          </div>
          <span className="sv-live">
            <i /> Live
          </span>
        </div>
        <div className="sv-tabs">
          <span className="is-on">Overview</span>
          <span>Creative</span>
          <span>Audience</span>
        </div>
        <div className="sv-chart">
          <div className="sv-chart-top">
            <span>Attention → action</span>
            <span>30 days</span>
          </div>
          <svg viewBox="0 0 360 150" preserveAspectRatio="none">
            <defs>
              <linearGradient id="adsArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#303CE9" stopOpacity=".22" />
                <stop offset="100%" stopColor="#303CE9" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0,132 C36,120 45,126 70,106 C95,86 100,102 125,84 C150,66 180,80 200,60 C224,36 244,54 268,38 C300,18 328,30 360,12 L360,150 L0,150 Z"
              fill="url(#adsArea)"
            />
            <path
              d="M0,132 C36,120 45,126 70,106 C95,86 100,102 125,84 C150,66 180,80 200,60 C224,36 244,54 268,38 C300,18 328,30 360,12"
              fill="none"
              stroke="#303CE9"
              strokeWidth="2"
            />
            <circle cx="360" cy="12" r="4" fill="#F13D32" />
          </svg>
          <div className="sv-chart-axis">
            <span>Cold</span>
            <span>Warm</span>
            <span>Ready</span>
          </div>
        </div>
        <div className="sv-dashboard-feet">
          <div>
            <span>Creative 04</span>
            <strong>Winning angle</strong>
          </div>
          <div>
            <span>Next test</span>
            <strong>Proof, not polish</strong>
          </div>
        </div>
      </div>
      <div className="sv-float-tag">
        <span className="sv-tag-dot" />
        Creative testing
      </div>
    </div>
  );
}

function LeadsMockup() {
  return (
    <div className="sv sv-leads" aria-hidden="true">
      <div className="sv-funnel-card">
        <div className="sv-card-top">
          <span>Lead journey</span>
          <span>System 01</span>
        </div>
        <div className="sv-funnel">
          <div className="sv-funnel-step" style={{ width: '100%' }}>
            <span>Reach</span>
            <i>Attracted</i>
          </div>
          <div className="sv-funnel-step" style={{ width: '78%' }}>
            <span>Interest</span>
            <i>Engaged</i>
          </div>
          <div className="sv-funnel-step" style={{ width: '56%' }}>
            <span>Intent</span>
            <i>Qualified</i>
          </div>
          <div className="sv-funnel-step" style={{ width: '36%' }}>
            <span>Action</span>
            <i>Briefed</i>
          </div>
        </div>
        <p className="sv-caption-label">Signal over volume · study</p>
      </div>
      <div className="sv-lead-stack">
        <div className="sv-lead-card">
          <span className="sv-lead-avatar">AM</span>
          <div>
            <strong>New qualified enquiry</strong>
            <span>Budget · scope · timing</span>
          </div>
          <i>✓</i>
        </div>
        <div className="sv-lead-card sv-lead-card--muted">
          <span className="sv-lead-avatar">RK</span>
          <div>
            <strong>Discovery call booked</strong>
            <span>Thursday · 11:30</span>
          </div>
          <i>→</i>
        </div>
      </div>
    </div>
  );
}

function CreativeMockup() {
  return (
    <div className="sv sv-creative" aria-hidden="true">
      <div className="sv-reel sv-reel--back">
        <img src="/assets/work/casa.jpg" alt="" width="1400" height="1050" loading="lazy" />
        <span>Stay somewhere with a point of view.</span>
      </div>
      <div className="sv-reel sv-reel--front">
        <img src="/assets/hero-ribbon.jpg" alt="" width="1200" height="1600" loading="lazy" />
        <span className="sv-reel-brand">SCALEKIT</span>
        <span className="sv-reel-type">
          New
          <br />
          ritual.
        </span>
        <span className="sv-play">
          <i>▶</i>
        </span>
        <span className="sv-reel-progress">
          <i />
        </span>
      </div>
      <span className="sv-creative-note">Short form · 00:15 · concept</span>
    </div>
  );
}

function CommerceMockup() {
  return (
    <div className="sv sv-commerce" aria-hidden="true">
      <div className="sv-browser">
        <div className="sv-browser-bar">
          <span className="sv-browser-dots">
            <i />
            <i />
            <i />
          </span>
          <span>aura.skin / ritual</span>
          <span>↗</span>
        </div>
        <div className="sv-store-head">
          <strong>AURA</strong>
          <div>
            <span>Shop</span>
            <span>Ritual</span>
            <span>Journal</span>
          </div>
          <span>Bag (0)</span>
        </div>
        <div className="sv-store-hero">
          <img src="/assets/work/aura.jpg" alt="" width="1400" height="1050" loading="lazy" />
          <div className="sv-store-copy">
            <span>New / The morning edit</span>
            <h4>Start slower.</h4>
            <p>A simple ritual for skin that has to live in the real world.</p>
            <span className="sv-store-button">Discover the ritual →</span>
          </div>
        </div>
      </div>
      <span className="sv-browser-caption">Commerce experience · study</span>
    </div>
  );
}

function WebappMockup() {
  return (
    <div className="sv sv-webapp" aria-hidden="true">
      <div className="sv-app">
        <aside className="sv-app-side">
          <span className="sv-app-mark">o</span>
          <i className="is-on" />
          <i />
          <i />
          <i />
          <span className="sv-app-side-foot">OR</span>
        </aside>
        <div className="sv-app-main">
          <div className="sv-app-head">
            <div>
              <span className="sv-micro">Workspace</span>
              <strong>Good morning, Alex.</strong>
            </div>
            <span className="sv-app-avatar">AM</span>
          </div>
          <div className="sv-app-cards">
            <div>
              <span>Open projects</span>
              <strong>08</strong>
              <i className="sv-app-bar">
                <b />
              </i>
            </div>
            <div>
              <span>Signal strength</span>
              <strong>Strong</strong>
              <i className="sv-app-bar">
                <b style={{ width: '78%' }} />
              </i>
            </div>
            <div className="sv-app-card--accent">
              <span>Next review</span>
              <strong>Thu</strong>
              <i className="sv-app-bar">
                <b style={{ width: '46%' }} />
              </i>
            </div>
          </div>
          <div className="sv-app-table">
            <div className="sv-app-row sv-app-row--head">
              <span>Activity</span>
              <span>Owner</span>
              <span>Status</span>
            </div>
            {['Brand system', 'Product build', 'Launch plan'].map((row, index) => (
              <div className="sv-app-row" key={row}>
                <span>{row}</span>
                <span>{['AM', 'RK', 'JS'][index]}</span>
                <span className={index === 0 ? 'is-live' : ''}>
                  {index === 0 ? 'In review' : index === 1 ? 'Building' : 'Next'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <span className="sv-browser-caption">Product interface · study</span>
    </div>
  );
}

function MobileMockup() {
  return (
    <div className="sv sv-mobile" aria-hidden="true">
      <div className="sv-mobile-phone sv-mobile-phone--left">
        <span className="sv-mobile-time">09:41</span>
        <span className="sv-mobile-kicker">Good morning</span>
        <strong className="sv-mobile-title">Your day, in motion.</strong>
        <div className="sv-mobile-orbit">
          <span />
          <i />
        </div>
        <div className="sv-mobile-stats">
          <div>
            <span>Focus</span>
            <strong>2h 40m</strong>
          </div>
          <div>
            <span>Energy</span>
            <strong>High</strong>
          </div>
        </div>
      </div>
      <div className="sv-mobile-phone sv-mobile-phone--right">
        <span className="sv-mobile-time">09:41</span>
        <span className="sv-mobile-kicker">Today</span>
        <strong className="sv-mobile-title">A calmer plan.</strong>
        <div className="sv-mobile-list">
          <div><i />Warm-up</div>
          <div><i />Deep work</div>
          <div><i />Review</div>
        </div>
        <span className="sv-mobile-button">Start the day</span>
      </div>
      <span className="sv-mobile-note">Native feel · study</span>
    </div>
  );
}

function UxMockup() {
  return (
    <div className="sv sv-ux" aria-hidden="true">
      <div className="sv-ux-board">
        <div className="sv-ux-head">
          <span>Foundation / 01</span>
          <span>Scalekit</span>
        </div>
        <div className="sv-ux-type">
          <span>Display / 72</span>
          <strong>Aa</strong>
          <p>Make it clear. Make it felt.</p>
        </div>
        <div className="sv-ux-colors">
          <span style={{ background: '#141414' }} />
          <span style={{ background: '#303CE9' }} />
          <span style={{ background: '#F13D32' }} />
          <span style={{ background: '#F5F3EE' }} />
        </div>
        <div className="sv-ux-components">
          <span className="sv-ux-button">Primary ↗</span>
          <span className="sv-ux-chip">Selected</span>
          <span className="sv-ux-toggle"><i /></span>
        </div>
      </div>
      <div className="sv-ux-label">
        <span>01</span>
        <p>One system.<br />Every surface.</p>
      </div>
    </div>
  );
}

export default function ServiceVisual({ service }: { service: Service }) {
  switch (service.visual) {
    case 'social':
      return <SocialMockup />;
    case 'ads':
      return <AdsMockup />;
    case 'leads':
      return <LeadsMockup />;
    case 'creative':
      return <CreativeMockup />;
    case 'commerce':
      return <CommerceMockup />;
    case 'webapp':
      return <WebappMockup />;
    case 'mobile':
      return <MobileMockup />;
    case 'ux':
      return <UxMockup />;
    default:
      return null;
  }
}
