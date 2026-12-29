'use client';

import ObjectScrollStory from '@/components/motion/ObjectScrollStory';
import React, { useEffect, useMemo, useState } from 'react';

type Listing = {
  id: string;
  name: string;
  location: 'Oakwood' | 'Riverside' | 'Hillcrest';
  type: 'Villa' | 'Townhouse' | 'Apartment';
  priceCr: number;
  beds: number;
  baths: number;
  sqft: number;
  image: string;
  alt: string;
  tag: string;
  desc: string;
  features: string[];
};

const listings: Listing[] = [
  {
    id: 'np1',
    name: 'The Timber House',
    location: 'Oakwood',
    type: 'Villa',
    priceCr: 3.4,
    beds: 4,
    baths: 4,
    sqft: 3850,
    image: '/assets/demos/real-estate/hero.jpg',
    alt: 'Modern timber-clad house glowing warmly at dusk around a large garden tree',
    tag: 'Just listed',
    desc: 'A quiet, light-filled villa wrapped around a mature tree. Timber cladding, floor-to-ceiling glass and a garden that feels like a private park.',
    features: ['Corner plot of 0.4 acres', 'South-facing garden deck', 'Double-height living room', 'Two-car covered parking']
  },
  {
    id: 'np2',
    name: 'Cedar Lane Residence',
    location: 'Oakwood',
    type: 'Townhouse',
    priceCr: 1.85,
    beds: 3,
    baths: 3,
    sqft: 2420,
    image: '/assets/demos/real-estate/house-1.jpg',
    alt: 'Contemporary townhouse with landscaped front garden',
    tag: 'Open house Sunday',
    desc: 'A calm three-bedroom townhouse on a tree-lined lane. Efficient plan, good storage and a private courtyard for slow mornings.',
    features: ['Private courtyard', 'Walk to Oakwood market', 'Solar-ready roof', 'Covered porch']
  },
  {
    id: 'np3',
    name: 'Riverside Loft',
    location: 'Riverside',
    type: 'Apartment',
    priceCr: 1.2,
    beds: 2,
    baths: 2,
    sqft: 1480,
    image: '/assets/demos/real-estate/interior-1.jpg',
    alt: 'Bright open-plan living room with large windows and neutral furniture',
    tag: 'River view',
    desc: 'An airy two-bedroom loft with wide windows over the river walk. Concrete ceilings, warm timber flooring and a balcony made for long evenings.',
    features: ['Uninterrupted river view', '6th-floor corner unit', 'Gym and pool access', '24-hour security']
  },
  {
    id: 'np4',
    name: 'Hillcrest Villa',
    location: 'Hillcrest',
    type: 'Villa',
    priceCr: 4.2,
    beds: 5,
    baths: 5,
    sqft: 4600,
    image: '/assets/demos/real-estate/villa.jpg',
    alt: 'White villa with a pool and loungers framed by trees',
    tag: 'Signature home',
    desc: 'A sculptural five-bedroom villa on the hill road. Deep verandas, a long pool and views that change with the weather.',
    features: ['Infinity pool', 'Guest suite with side entrance', 'Home office wing', 'Landscaped terraces']
  },
  {
    id: 'np5',
    name: 'Pine Court Mews',
    location: 'Hillcrest',
    type: 'Townhouse',
    priceCr: 2.1,
    beds: 3,
    baths: 2,
    sqft: 2180,
    image: '/assets/demos/real-estate/house-2.jpg',
    alt: 'Warm modern house exterior with tall windows at night',
    tag: 'Quiet street',
    desc: 'A low-key mews house with a generous kitchen, a reading room and a walled garden. Easy to run, hard to leave.',
    features: ['Walled garden', 'Ground-floor guest room', 'Heat pump system', 'Short walk to the trail']
  },
  {
    id: 'np6',
    name: 'The Glasshouse',
    location: 'Riverside',
    type: 'Apartment',
    priceCr: 2.6,
    beds: 3,
    baths: 3,
    sqft: 2050,
    image: '/assets/demos/real-estate/interior-2.jpg',
    alt: 'Warm minimalist living space with natural light and soft textures',
    tag: 'Penthouse',
    desc: 'A top-floor three-bedroom home with glass on two sides, a chef\'s kitchen and a wraparound terrace above the river.',
    features: ['Wraparound terrace', 'Chef\'s kitchen', 'Private lift lobby', 'Two parking bays']
  }
];

const locations = ['Any', 'Oakwood', 'Riverside', 'Hillcrest'] as const;
const types = ['Any', 'Villa', 'Townhouse', 'Apartment'] as const;
const budgets = ['Any', 'Under ₹1.5 Cr', '₹1.5 — 3 Cr', '₹3 Cr+'] as const;

function formatCr(value: number) {
  return `₹${value.toFixed(2)} Cr`;
}

export default function RealEstateDemo({ onToast }: { onToast: (t: string) => void }) {
  const [location, setLocation] = useState<(typeof locations)[number]>('Any');
  const [type, setType] = useState<(typeof types)[number]>('Any');
  const [budget, setBudget] = useState<(typeof budgets)[number]>('Any');
  const [saved, setSaved] = useState<string[]>([]);
  const [active, setActive] = useState<Listing | null>(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', listing: listings[0].name, message: '' });
  const [sent, setSent] = useState(false);

  const filtered = useMemo(() => {
    return listings.filter((home) => {
      if (location !== 'Any' && home.location !== location) return false;
      if (type !== 'Any' && home.type !== type) return false;
      if (budget === 'Under ₹1.5 Cr' && home.priceCr >= 1.5) return false;
      if (budget === '₹1.5 — 3 Cr' && (home.priceCr < 1.5 || home.priceCr >= 3)) return false;
      if (budget === '₹3 Cr+' && home.priceCr < 3) return false;
      return true;
    });
  }, [location, type, budget]);

  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActive(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);

  function toggleSaved(home: Listing) {
    setSaved((current) => {
      if (current.includes(home.id)) {
        onToast(`${home.name} removed from saved homes.`);
        return current.filter((id) => id !== home.id);
      }
      onToast(`${home.name} saved to your shortlist (demo).`);
      return [...current, home.id];
    });
  }

  function requestViewing(home: Listing) {
    setForm((current) => ({ ...current, listing: home.name, message: `I would like to arrange a viewing for ${home.name}.` }));
    setActive(null);
    onToast(`${home.name} added to your viewing request.`);
    window.setTimeout(() => {
      document.getElementById('dxre-enquire')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  }

  function submitEnquiry(event: React.FormEvent) {
    event.preventDefault();
    setSent(true);
    onToast('Viewing request captured locally — this is a demo.');
  }

  function resetFilters() {
    setLocation('Any');
    setType('Any');
    setBudget('Any');
  }

  return (
    <div className="dxre">
      <header className="dxre-nav">
        <a href="#dxre-top" className="dxre-brand">
          North <em>&amp;</em> Pine
        </a>
        <nav aria-label="North and Pine demo sections">
          <a href="#dxre-listings">Homes</a>
          <a href="#dxre-about">Studio</a>
          <a href="#dxre-enquire">Enquire</a>
        </nav>
        <span className="dxre-saved-count" aria-live="polite">
          Saved <i>{saved.length}</i>
        </span>
      </header>

      <section className="dxre-hero" id="dxre-top" aria-labelledby="dxre-title">
        <img src="/assets/demos/real-estate/hero.jpg" alt="Modern timber and white house lit warmly at dusk in a leafy garden" width="1600" height="1000" />
        <div className="dxre-hero-shade" />
        <div className="dx-shell dxre-hero-inner">
          <p className="dxre-eyebrow">Property studio · Homes across Oakwood, Riverside &amp; Hillcrest</p>
          <h1 id="dxre-title">
            Homes with a
            <br />
            <em>sense of place.</em>
          </h1>
          <p>Considered homes, honest advice and a calmer way to move.</p>
        </div>

        <div className="dx-shell">
          <div className="dxre-search" role="group" aria-label="Find a home">
            <label className="dxre-search-field">
              <span>Location</span>
              <select value={location} onChange={(event) => setLocation(event.target.value as (typeof locations)[number])}>
                {locations.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="dxre-search-field">
              <span>Property type</span>
              <select value={type} onChange={(event) => setType(event.target.value as (typeof types)[number])}>
                {types.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="dxre-search-field">
              <span>Budget</span>
              <select value={budget} onChange={(event) => setBudget(event.target.value as (typeof budgets)[number])}>
                {budgets.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <a href="#dxre-listings" className="dx-btn dx-btn--accent dxre-search-btn">
              Search homes <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>
      <ObjectScrollStory slug="real-estate" />


      <section className="dxre-listings dx-section" id="dxre-listings" aria-labelledby="dxre-listings-title">
        <div className="dx-shell">
          <div className="dx-section-head">
            <div>
              <p className="dxre-eyebrow">Available homes</p>
              <h2 id="dxre-listings-title">
                A short list.
                <br />
                <em>Not a long scroll.</em>
              </h2>
            </div>
            <div className="dxre-list-meta">
              <span aria-live="polite">
                Showing {filtered.length} of {listings.length} homes
              </span>
              {(location !== 'Any' || type !== 'Any' || budget !== 'Any') && (
                <button type="button" className="dx-link-btn" onClick={resetFilters}>
                  Clear filters
                </button>
              )}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="dxre-empty">
              <h3>No homes match those filters right now.</h3>
              <p>Try widening the budget or choosing another location.</p>
              <button type="button" className="dx-btn dx-btn--accent" onClick={resetFilters}>
                Show all homes
              </button>
            </div>
          ) : (
            <div className="dxre-grid">
              {filtered.map((home) => {
                const isSaved = saved.includes(home.id);
                return (
                  <article className="dxre-card" key={home.id}>
                    <figure className="dxre-card-media">
                      <img src={home.image} alt={home.alt} width="1200" height="800" loading="lazy" />
                      <span className="dxre-card-tag">{home.tag}</span>
                      <button
                        type="button"
                        className={`dxre-save ${isSaved ? 'is-saved' : ''}`}
                        aria-label={isSaved ? `Remove ${home.name} from saved homes` : `Save ${home.name}`}
                        aria-pressed={isSaved}
                        onClick={() => toggleSaved(home)}
                      >
                        {isSaved ? '♥' : '♡'}
                      </button>
                    </figure>
                    <div className="dxre-card-body">
                      <span className="dxre-card-loc">
                        {home.location} · {home.type}
                      </span>
                      <div className="dxre-card-top">
                        <h3>{home.name}</h3>
                        <strong>{formatCr(home.priceCr)}</strong>
                      </div>
                      <p>{home.desc}</p>
                      <div className="dxre-card-foot">
                        <span>{home.beds} beds</span>
                        <span>{home.baths} baths</span>
                        <span>{home.sqft.toLocaleString('en-IN')} sq ft</span>
                        <button type="button" className="dxre-view" onClick={() => setActive(home)}>
                          View home <span aria-hidden="true">↗</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="dxre-about dx-section" id="dxre-about" aria-labelledby="dxre-about-title">
        <div className="dx-shell dxre-about-grid">
          <figure className="dxre-about-media">
            <img src="/assets/demos/real-estate/interior-1.jpg" alt="Calm open-plan living room with warm timber and soft daylight" width="1200" height="900" loading="lazy" />
            <div className="dxre-about-card">
              <span>Local knowledge</span>
              <strong>Three neighbourhoods. One trusted team.</strong>
            </div>
          </figure>
          <div className="dxre-about-copy">
            <p className="dxre-eyebrow">The studio</p>
            <h2 id="dxre-about-title">
              We sell homes,
              <br />
              <em>not pressure.</em>
            </h2>
            <p>
              Estate is a small property studio working only in the neighbourhoods we know
              best. We walk every home, photograph it honestly and tell you what the street is like
              before you visit.
            </p>
            <p>
              Whether you are buying your first apartment or moving to a house with room to grow, you
              get one point of contact from first viewing to keys.
            </p>
            <div className="dxre-stats">
              <div>
                <strong>160+</strong>
                <span>Homes placed with the right people</span>
              </div>
              <div>
                <strong>9 yrs</strong>
                <span>Working in these three neighbourhoods</span>
              </div>
              <div>
                <strong>4.9 / 5</strong>
                <span>Average client rating (demo data)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="dxre-enquire dx-section" id="dxre-enquire" aria-labelledby="dxre-enquire-title">
        <div className="dx-shell dxre-enquire-grid">
          <div className="dxre-enquire-copy">
            <p className="dxre-eyebrow">Viewings &amp; questions</p>
            <h2 id="dxre-enquire-title">
              Tell us which home
              <br />
              <em>caught your eye.</em>
            </h2>
            <p>
              Send a viewing request and we will come back with available times, the full information
              pack and anything else you want to know about the street.
            </p>
            <div className="dxre-enquire-contact">
              <span>Prefer to talk?</span>
              <strong>+91 98765 43210</strong>
              <em>Mon — Sat · 9:30 to 18:30</em>
            </div>
          </div>
          <div className="dxre-enquire-card">
            {sent ? (
              <div className="dx-success" role="status">
                <span className="dx-success-mark" aria-hidden="true">
                  ✓
                </span>
                <h3>Request received, {form.name.split(' ')[0] || 'friend'}.</h3>
                <p>
                  Home: {form.listing} · We will reply to {form.email}
                </p>
                <p>This is a demo confirmation. No real viewing was arranged.</p>
                <button
                  type="button"
                  className="dx-btn dx-btn--accent"
                  onClick={() => {
                    setSent(false);
                    setForm({ name: '', email: '', phone: '', listing: listings[0].name, message: '' });
                  }}
                >
                  Send another request
                </button>
              </div>
            ) : (
              <form className="dx-form" onSubmit={submitEnquiry}>
                <h3>Request a viewing</h3>
                <div className="dx-field-row">
                  <label className="dx-field">
                    <span>Your name</span>
                    <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" />
                  </label>
                  <label className="dx-field">
                    <span>Email</span>
                    <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@email.com" />
                  </label>
                </div>
                <div className="dx-field-row">
                  <label className="dx-field">
                    <span>Phone (optional)</span>
                    <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91" />
                  </label>
                  <label className="dx-field">
                    <span>Home</span>
                    <select value={form.listing} onChange={(e) => setForm({ ...form, listing: e.target.value })}>
                      {listings.map((home) => (
                        <option key={home.id}>{home.name}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <label className="dx-field">
                  <span>Message (optional)</span>
                  <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Preferred days, questions about the home…" />
                </label>
                <button type="submit" className="dx-btn dx-btn--accent dx-btn--block">
                  Send viewing request <span aria-hidden="true">↗</span>
                </button>
                <p className="dx-drawer-note">Demo only. Details stay in your browser and are never sent.</p>
              </form>
            )}
          </div>
        </div>
      </section>

      <footer className="dx-footer dxre-footer">
        <div className="dx-shell dx-footer-inner">
          <span className="dxre-brand">
            North <em>&amp;</em> Pine
          </span>
          <span>Concept website demo by Scalekit. No real business is represented.</span>
          <a href="/demos">All demos ↗</a>
        </div>
      </footer>

      {active ? (
        <div className="dx-modal" role="dialog" aria-modal="true" aria-labelledby="dxre-modal-title">
          <button type="button" className="dx-modal-backdrop" aria-label="Close home details" onClick={() => setActive(null)} />
          <div className="dx-modal-panel dxre-modal">
            <button type="button" className="dx-modal-close" aria-label="Close home details" onClick={() => setActive(null)}>
              ✕
            </button>
            <figure className="dxre-modal-media">
              <img src={active.image} alt={active.alt} width="1200" height="800" />
            </figure>
            <div className="dxre-modal-body">
              <span className="dxre-card-loc">
                {active.location} · {active.type}
              </span>
              <h3 id="dxre-modal-title">{active.name}</h3>
              <p className="dxre-modal-price">{formatCr(active.priceCr)}</p>
              <p>{active.desc}</p>
              <div className="dxre-modal-facts">
                <div>
                  <strong>{active.beds}</strong>
                  <span>Bedrooms</span>
                </div>
                <div>
                  <strong>{active.baths}</strong>
                  <span>Bathrooms</span>
                </div>
                <div>
                  <strong>{active.sqft.toLocaleString('en-IN')}</strong>
                  <span>Square feet</span>
                </div>
              </div>
              <ul className="dxre-modal-features">
                {active.features.map((feature) => (
                  <li key={feature}>
                    <span aria-hidden="true">+</span>
                    {feature}
                  </li>
                ))}
              </ul>
              <button type="button" className="dx-btn dx-btn--accent" onClick={() => requestViewing(active)}>
                Request a viewing <span aria-hidden="true">↗</span>
              </button>
              <p className="dx-drawer-note">Demo listing. Not a real property.</p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
