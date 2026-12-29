'use client';

import ObjectScrollStory from '@/components/motion/ObjectScrollStory';
import React, { useMemo, useState } from 'react';

type Service = { id: string; cat: 'Hair' | 'Colour' | 'Skin' | 'Nails'; name: string; desc: string; price: number; mins: number };

const services: Service[] = [
  { id: 'h1', cat: 'Hair', name: 'Signature cut & finish', desc: 'Consultation, precision cut, wash and blow-dry.', price: 1800, mins: 60 },
  { id: 'h2', cat: 'Hair', name: 'Gloss & tone', desc: 'Shine treatment with a custom tone refresh.', price: 2800, mins: 45 },
  { id: 'h3', cat: 'Hair', name: 'Keratin smoothing', desc: 'Long-lasting frizz control with aftercare advice.', price: 7000, mins: 120 },
  { id: 'h4', cat: 'Hair', name: 'Bridal styling', desc: 'Trial call, event-day styling and touch-up kit.', price: 9500, mins: 150 },
  { id: 'c1', cat: 'Colour', name: 'Global colour', desc: 'Full-head colour using ammonia-free pigments.', price: 4500, mins: 90 },
  { id: 'c2', cat: 'Colour', name: 'Root touch-up', desc: 'Seamless regrowth cover at the roots.', price: 2200, mins: 45 },
  { id: 'c3', cat: 'Colour', name: 'Hand-painted balayage', desc: 'Freehand lightening with a bespoke gloss.', price: 6500, mins: 150 },
  { id: 'c4', cat: 'Colour', name: 'Colour correction', desc: 'From 180 mins. Quoted after a strand test.', price: 8000, mins: 180 },
  { id: 's1', cat: 'Skin', name: 'Radiance facial', desc: 'Double cleanse, enzyme peel, mask and massage.', price: 3200, mins: 60 },
  { id: 's2', cat: 'Skin', name: 'Hydra deep cleanse', desc: 'Congestion-focused facial with lymphatic massage.', price: 4200, mins: 75 },
  { id: 's3', cat: 'Skin', name: 'LED therapy', desc: 'Calming light therapy with a serum infusion.', price: 2500, mins: 45 },
  { id: 'n1', cat: 'Nails', name: 'Gel manicure', desc: 'Shape, cuticle care, gel colour and hand massage.', price: 1800, mins: 45 },
  { id: 'n2', cat: 'Nails', name: 'Gel pedicure', desc: 'Warm soak, exfoliation, gel colour and massage.', price: 2400, mins: 60 },
  { id: 'n3', cat: 'Nails', name: 'Nail art', desc: 'Per hand. Minimal line work or chrome accents.', price: 900, mins: 30 }
];

const tabs: Service['cat'][] = ['Hair', 'Colour', 'Skin', 'Nails'];

const stylists = [
  { id: 'aanya', name: 'Aanya', role: 'Creative director · Cut & colour', img: '/assets/demos/salon/hair.jpg' },
  { id: 'rehan', name: 'Rehan', role: 'Colour specialist · Balayage', img: '/assets/demos/salon/stylist.jpg' },
  { id: 'mira', name: 'Mira', role: 'Skin & nails · Facials', img: '/assets/demos/salon/makeup.jpg' }
];

export default function SalonDemo({ onToast }: { onToast: (t: string) => void }) {
  const [tab, setTab] = useState<Service['cat']>('Hair');
  const [selected, setSelected] = useState<string[]>(['h1']);
  const [stylist, setStylist] = useState('Aanya');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('11:00');
  const [booked, setBooked] = useState(false);

  const visible = services.filter((service) => service.cat === tab);
  const chosen = useMemo(() => services.filter((service) => selected.includes(service.id)), [selected]);
  const totalPrice = chosen.reduce((sum, service) => sum + service.price, 0);
  const totalMins = chosen.reduce((sum, service) => sum + service.mins, 0);

  function toggle(id: string, name: string) {
    setSelected((current) => {
      if (current.includes(id)) {
        onToast(`${name} removed from your booking (demo).`);
        return current.filter((item) => item !== id);
      }
      onToast(`${name} added to your booking (demo).`);
      return [...current, id];
    });
  }

  function submitBooking(event: React.FormEvent) {
    event.preventDefault();
    if (chosen.length === 0) return;
    setBooked(true);
    onToast('Appointment request captured locally — this is a demo.');
  }

  return (
    <div className="dxs">
      <header className="dxs-nav">
        <a href="#dxs-top" className="dxs-brand">
          Maison <em>Noor</em>
        </a>
        <nav aria-label="Élan demo sections">
          <a href="#dxs-services">Services</a>
          <a href="#dxs-gallery">Gallery</a>
          <a href="#dxs-book">Book</a>
        </nav>
        <a href="#dxs-book" className="dx-btn dx-btn--accent">
          Book a visit <span aria-hidden="true">↗</span>
        </a>
      </header>

      <section className="dxs-hero" id="dxs-top" aria-labelledby="dxs-title">
        <div className="dx-shell dxs-hero-grid">
          <div className="dxs-hero-copy">
            <p className="dxs-eyebrow">Salon &amp; skin studio · Koregaon Park, Pune</p>
            <h1 id="dxs-title">
              Considered beauty,
              <br />
              <em>unhurried.</em>
            </h1>
            <p>
              A small studio with senior hands, gentle formulas and appointments that leave room to
              breathe. Cuts, colour, skin and nails — all under one calm roof.
            </p>
            <div className="dxs-hero-actions">
              <a href="#dxs-book" className="dx-btn dx-btn--accent">
                Book an appointment <span aria-hidden="true">↗</span>
              </a>
              <a href="#dxs-services" className="dx-btn dx-btn--outline">
                View services &amp; prices
              </a>
            </div>
            <div className="dxs-hero-meta">
              <div>
                <strong>Tue — Sun</strong>
                <span>10:00 — 20:00</span>
              </div>
              <div>
                <strong>By appointment</strong>
                <span>So the room stays calm</span>
              </div>
              <div>
                <strong>Senior team</strong>
                <span>16 years behind the chair</span>
              </div>
            </div>
          </div>
          <div className="dxs-hero-media">
            <figure className="dxs-hero-img">
              <img src="/assets/demos/salon/hero.jpg" alt="Minimal salon studio with styling chairs, mirrors and long counters" width="1400" height="1050" />
            </figure>
            <figure className="dxs-hero-img dxs-hero-img--float">
              <img src="/assets/demos/salon/tools.jpg" alt="Beauty tools and products arranged on a salon counter" width="700" height="700" loading="lazy" />
            </figure>
            <div className="dxs-hero-badge">
              <span>Since 2014</span>
              <strong>Quietly good hair.</strong>
            </div>
          </div>
        </div>
      </section>
      <ObjectScrollStory slug="salons" />


      <section className="dxs-services dx-section" id="dxs-services" aria-labelledby="dxs-services-title">
        <div className="dx-shell">
          <div className="dx-section-head">
            <div>
              <p className="dxs-eyebrow">The service menu</p>
              <h2 id="dxs-services-title">
                Pick what you need.
                <br />
                <em>We&apos;ll plan the rest.</em>
              </h2>
            </div>
            <p>Prices include consultation and aftercare advice. Add services to build your visit.</p>
          </div>

          <div className="dxs-tabs" role="tablist" aria-label="Service categories">
            {tabs.map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={tab === item}
                className={`dx-chip ${tab === item ? 'is-active' : ''}`}
                onClick={() => setTab(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="dxs-service-grid">
            {visible.map((service) => {
              const isSelected = selected.includes(service.id);
              return (
                <article className={`dxs-service ${isSelected ? 'is-selected' : ''}`} key={service.id}>
                  <div className="dxs-service-main">
                    <h3>{service.name}</h3>
                    <p>{service.desc}</p>
                    <span>{service.mins} min</span>
                  </div>
                  <div className="dxs-service-side">
                    <strong>₹{service.price.toLocaleString('en-IN')}</strong>
                    <button type="button" className="dxs-service-btn" aria-pressed={isSelected} onClick={() => toggle(service.id, service.name)}>
                      {isSelected ? 'Added ✓' : 'Add to visit'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="dxs-gallery" id="dxs-gallery" aria-label="Élan gallery">
        <div className="dx-shell">
          <div className="dxs-gallery-grid">
            <figure className="dxs-gallery-a">
              <img src="/assets/demos/salon/hair.jpg" alt="Hair styling detail at Élan" width="1200" height="900" loading="lazy" />
            </figure>
            <figure className="dxs-gallery-b">
              <img src="/assets/demos/salon/chair.jpg" alt="A styling chair and mirror in the Élan studio" width="800" height="1000" loading="lazy" />
            </figure>
            <figure className="dxs-gallery-c">
              <img src="/assets/demos/salon/makeup.jpg" alt="Makeup and skincare products used at Élan" width="1200" height="900" loading="lazy" />
            </figure>
            <div className="dxs-gallery-quote">
              <p>“The best salon visits feel like a deep breath. That is the standard here.”</p>
              <span>— House philosophy, Élan</span>
            </div>
          </div>
        </div>
      </section>

      <section className="dxs-book dx-section" id="dxs-book" aria-labelledby="dxs-book-title">
        <div className="dx-shell dxs-book-grid">
          <div className="dxs-book-copy">
            <p className="dxs-eyebrow">Appointments</p>
            <h2 id="dxs-book-title">
              Your visit,
              <br />
              <em>your pace.</em>
            </h2>
            <p>
              Choose your services, pick a stylist and tell us when suits you. We confirm every
              appointment by message before you arrive.
            </p>
            <div className="dxs-book-expect">
              <span>What to expect</span>
              <ul>
                <li>A 10-minute consultation before every service</li>
                <li>Patch tests for colour, 48 hours ahead</li>
                <li>No upselling. We recommend only what your hair or skin needs</li>
              </ul>
            </div>
          </div>

          <div className="dxs-book-card">
            {booked ? (
              <div className="dx-success" role="status">
                <span className="dx-success-mark" aria-hidden="true">
                  ✓
                </span>
                <h3>Your visit is requested.</h3>
                <p>
                  {chosen.map((service) => service.name).join(', ')} with {stylist} · {date || 'date to confirm'} at {time} · approx. {totalMins} min
                </p>
                <p>This is a demo confirmation. No real appointment was booked.</p>
                <button
                  type="button"
                  className="dx-btn dx-btn--accent"
                  onClick={() => {
                    setBooked(false);
                    setDate('');
                    setSelected(['h1']);
                  }}
                >
                  Make another booking
                </button>
              </div>
            ) : (
              <form className="dx-form" onSubmit={submitBooking}>
                <div className="dxs-summary">
                  <div className="dxs-summary-head">
                    <span>Your visit</span>
                    <span>{chosen.length} service{chosen.length === 1 ? '' : 's'}</span>
                  </div>
                  {chosen.length === 0 ? (
                    <p className="dxs-summary-empty">Add at least one service from the menu above.</p>
                  ) : (
                    <ul>
                      {chosen.map((service) => (
                        <li key={service.id}>
                          <span>{service.name}</span>
                          <strong>₹{service.price.toLocaleString('en-IN')}</strong>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="dxs-summary-total">
                    <span>Estimated total · {totalMins} min</span>
                    <strong>₹{totalPrice.toLocaleString('en-IN')}</strong>
                  </div>
                </div>

                <div className="dx-field">
                  <span>Choose your stylist</span>
                  <div className="dxs-stylists">
                    {stylists.map((person) => (
                      <button
                        key={person.id}
                        type="button"
                        className={`dxs-stylist ${stylist === person.name ? 'is-active' : ''}`}
                        aria-pressed={stylist === person.name}
                        onClick={() => setStylist(person.name)}
                      >
                        <img src={person.img} alt="" width="120" height="120" loading="lazy" />
                        <span>
                          <strong>{person.name}</strong>
                          <em>{person.role}</em>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="dx-field-row">
                  <label className="dx-field">
                    <span>Preferred date</span>
                    <input required type="date" value={date} onChange={(event) => setDate(event.target.value)} />
                  </label>
                  <label className="dx-field">
                    <span>Preferred time</span>
                    <select value={time} onChange={(event) => setTime(event.target.value)}>
                      {['10:00', '11:00', '12:30', '15:00', '16:30', '18:00', '19:00'].map((slot) => (
                        <option key={slot}>{slot}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <button type="submit" className="dx-btn dx-btn--accent dx-btn--block" disabled={chosen.length === 0}>
                  Request appointment <span aria-hidden="true">↗</span>
                </button>
                <p className="dx-drawer-note">Demo only. Details stay in your browser and are never sent.</p>
              </form>
            )}
          </div>
        </div>
      </section>

      <footer className="dx-footer dxs-footer">
        <div className="dx-shell dx-footer-inner">
          <span className="dxs-brand">
            Maison <em>Noor</em>
          </span>
          <span>Concept website demo by Scalekit. No real business is represented.</span>
          <a href="/demos">All demos ↗</a>
        </div>
      </footer>
    </div>
  );
}
