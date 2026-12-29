'use client';

import ObjectScrollStory from '@/components/motion/ObjectScrollStory';
import React, { useEffect, useMemo, useState } from 'react';

type Item = { id: string; cat: 'Starters' | 'Mains' | 'Desserts' | 'Drinks'; name: string; desc: string; price: number; veg: boolean; img?: string };

const menu: Item[] = [
  { id: 's1', cat: 'Starters', name: 'Smoked tomato shorba', desc: 'Basil oil, charred crouton, black pepper.', price: 280, veg: true, img: '/assets/demos/restaurant/soup.jpg' },
  { id: 's2', cat: 'Starters', name: 'Chicken seekh bites', desc: 'Mint chutney, pickled onion, lime.', price: 360, veg: false, img: '/assets/demos/restaurant/skewers.jpg' },
  { id: 's3', cat: 'Starters', name: 'Beetroot & feta chaat', desc: 'Tamarind, sev, pomegranate, yoghurt.', price: 320, veg: true, img: '/assets/demos/restaurant/dish.jpg' },
  { id: 'm1', cat: 'Mains', name: 'Butter chicken bowl', desc: 'Smoked tomato, fenugreek, roomali roti.', price: 520, veg: false, img: '/assets/demos/restaurant/butter-chicken.jpg' },
  { id: 'm2', cat: 'Mains', name: 'Paneer makhani bowl', desc: 'Slow-cooked tomato, cream, roomali roti.', price: 460, veg: true, img: '/assets/demos/restaurant/paneer-makhani.jpg' },
  { id: 'm3', cat: 'Mains', name: 'Truffle mushroom risotto', desc: 'Parmesan, wild mushroom, chive oil.', price: 560, veg: true, img: '/assets/demos/restaurant/risotto.jpg' },
  { id: 'm4', cat: 'Mains', name: 'Coastal grilled fish', desc: 'Coconut rice, kokum butter, curry leaf.', price: 640, veg: false, img: '/assets/demos/restaurant/fish.jpg' },
  { id: 'd1', cat: 'Desserts', name: 'Berry cheesecake slice', desc: 'Cardamom crumb, rose cream, berry compote.', price: 290, veg: true, img: '/assets/demos/restaurant/cheesecake.jpg' },
  { id: 'd2', cat: 'Desserts', name: 'Dark chocolate fondant', desc: 'Vanilla bean ice cream, salted caramel.', price: 310, veg: true, img: '/assets/demos/restaurant/dessert.jpg' },
  { id: 'd3', cat: 'Desserts', name: 'Mango kulfi falooda', desc: 'Alphonso, basil seed, vermicelli.', price: 270, veg: true },
  { id: 'dr1', cat: 'Drinks', name: 'Masala chai', desc: 'Slow brewed, ginger, cardamom.', price: 130, veg: true, img: '/assets/demos/restaurant/chai.jpg' },
  { id: 'dr2', cat: 'Drinks', name: 'Kokum coolers', desc: 'Sparkling, citrus, rock salt.', price: 190, veg: true, img: '/assets/demos/restaurant/cooler.jpg' },
  { id: 'dr3', cat: 'Drinks', name: 'Cold brew tonic', desc: 'Single-origin coffee, tonic, orange.', price: 220, veg: true, img: '/assets/demos/restaurant/coffee.jpg' },
  { id: 'dr4', cat: 'Drinks', name: 'Smoked old fashioned', desc: 'Non-alcoholic. Oak, bitters, orange.', price: 240, veg: true, img: '/assets/demos/restaurant/mocktail.jpg' }
];

const categories: Item['cat'][] = ['Starters', 'Mains', 'Desserts', 'Drinks'];

export default function RestaurantDemo({ onToast }: { onToast: (t: string) => void }) {
  const [tab, setTab] = useState<Item['cat']>('Mains');
  const [vegOnly, setVegOnly] = useState(false);
  const [order, setOrder] = useState<Record<string, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [booked, setBooked] = useState(false);
  const [booking, setBooking] = useState({ name: '', date: '', time: '19:30', guests: '2', note: '' });

  const items = useMemo(() => menu.filter((i) => i.cat === tab && (!vegOnly || i.veg)), [tab, vegOnly]);
  const orderLines = Object.entries(order)
    .map(([id, qty]) => ({ item: menu.find((m) => m.id === id), qty }))
    .filter((line): line is { item: Item; qty: number } => Boolean(line.item));
  const count = orderLines.reduce((sum, line) => sum + line.qty, 0);
  const total = orderLines.reduce((sum, line) => sum + line.item.price * line.qty, 0);

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setCartOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cartOpen]);

  function add(id: string, name: string) {
    setOrder((current) => ({ ...current, [id]: (current[id] || 0) + 1 }));
    onToast(`${name} added to your order (demo).`);
  }

  function changeQty(id: string, delta: number) {
    setOrder((current) => {
      const next = { ...current, [id]: (current[id] || 0) + delta };
      if (next[id] <= 0) delete next[id];
      return next;
    });
  }

  function sendOrder() {
    setCartOpen(false);
    setOrder({});
    onToast('Order sent (demo only — no real kitchen received it).');
  }

  function submitBooking(event: React.FormEvent) {
    event.preventDefault();
    setBooked(true);
    onToast('Table request captured locally — this is a demo, not a real booking.');
  }

  return (
    <div className="dxr">
      <header className="dxr-nav">
        <a href="#dxr-top" className="dxr-brand">
          Mesa<span>.</span>
        </a>
        <nav aria-label="Mesa demo sections">
          <a href="#dxr-story">Story</a>
          <a href="#dxr-menu">Menu</a>
          <a href="#dxr-visit">Visit</a>
        </nav>
        <div className="dxr-nav-actions">
          <button type="button" className="dxr-order-btn" onClick={() => setCartOpen(true)}>
            Order {count > 0 ? <i>{count}</i> : null}
          </button>
          <a href="#dxr-book" className="dxr-reserve">
            Reserve
          </a>
        </div>
      </header>

      <section className="dxr-hero" id="dxr-top" aria-labelledby="dxr-title">
        <img src="/assets/demos/restaurant/hero.jpg" alt="Warm dining room at Mesa with timber tables, brass lighting and deep green banquettes" width="1600" height="1000" />
        <div className="dxr-hero-shade" />
        <div className="dx-shell dxr-hero-inner">
          <p className="dxr-eyebrow">Modern Indian kitchen · Bandra West, Mumbai</p>
          <h1 id="dxr-title">
            A table worth
            <br />
            <em>crossing town</em> for.
          </h1>
          <p>
            Wood fire, ferments and the recipes we grew up with — cooked with precision, served
            without ceremony.
          </p>
          <div className="dxr-hero-actions">
            <a href="#dxr-book" className="dx-btn dx-btn--accent">
              Reserve a table <span aria-hidden="true">↗</span>
            </a>
            <a href="#dxr-menu" className="dx-btn dx-btn--outline-light">
              See the menu
            </a>
          </div>
        </div>
        <div className="dx-shell dxr-hero-strip">
          <span>
            <strong>Open today</strong> 12:00 — 23:30
          </span>
          <span>
            <strong>Find us</strong> 14 Turner Road, Bandra West
          </span>
          <span>
            <strong>Good to know</strong> Walk-ins welcome · Groups of 6+
          </span>
        </div>
      </section>
      <ObjectScrollStory slug="restaurants" />


      <section className="dxr-story dx-section" id="dxr-story">
        <div className="dx-shell dxr-story-grid">
          <div className="dxr-story-media">
            <figure className="dxr-story-img dxr-story-img--main">
              <img src="/assets/demos/restaurant/table.jpg" alt="A plated dish and drinks on a candle-lit table" width="1200" height="900" loading="lazy" />
            </figure>
            <figure className="dxr-story-img dxr-story-img--sub">
              <img src="/assets/demos/restaurant/chef.jpg" alt="Chef finishing a dish in the Mesa kitchen" width="800" height="800" loading="lazy" />
            </figure>
            <div className="dxr-story-card">
              <span>Since 2019</span>
              <strong>42 seats.</strong>
              <p>One open kitchen. A menu that changes with the market.</p>
            </div>
          </div>
          <div className="dxr-story-copy">
            <p className="dxr-eyebrow dxr-eyebrow--dark">Our story</p>
            <h2>
              Familiar flavours,
              <br />
              <em>sharper focus.</em>
            </h2>
            <p>
              Mesa began as a Sunday supper club in a Bandra apartment. Today it is a forty-two seat
              dining room where the grill is the heart of the house and every plate has a reason to
              be there.
            </p>
            <p>
              We buy small, cook over fire and keep the room warm. The menu shifts every few weeks —
              the welcome never changes.
            </p>
            <div className="dxr-story-stats">
              <div>
                <strong>12</strong>
                <span>weeks per menu cycle</span>
              </div>
              <div>
                <strong>18</strong>
                <span>local growers &amp; makers</span>
              </div>
              <div>
                <strong>7</strong>
                <span>nights open, dinner only</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="dxr-menu dx-section" id="dxr-menu" aria-labelledby="dxr-menu-title">
        <div className="dx-shell">
          <div className="dx-section-head dxr-menu-head">
            <div>
              <p className="dxr-eyebrow dxr-eyebrow--dark">The menu</p>
              <h2 id="dxr-menu-title">
                Cooked over fire.
                <br />
                <em>Served with care.</em>
              </h2>
            </div>
            <p>Tap a category, filter for vegetarian dishes and build a demo order as you browse.</p>
          </div>

          <div className="dxr-tabs" role="tablist" aria-label="Menu categories">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={tab === category}
                className={`dx-chip ${tab === category ? 'is-active' : ''}`}
                onClick={() => setTab(category)}
              >
                {category}
              </button>
            ))}
            <label className="dxr-veg-toggle">
              <input type="checkbox" checked={vegOnly} onChange={(event) => setVegOnly(event.target.checked)} />
              Vegetarian only
            </label>
          </div>

          <div className="dxr-menu-grid">
            {items.map((item) => (
              <article className="dxr-dish" key={item.id}>
                <div className="dxr-dish-media">
                  {item.img ? (
                    <img src={item.img} alt="" width="400" height="300" loading="lazy" />
                  ) : (
                    <span className="dxr-dish-mono">{item.name.slice(0, 1)}</span>
                  )}
                </div>
                <div className="dxr-dish-body">
                  <div className="dxr-dish-top">
                    <h3>{item.name}</h3>
                    <strong>₹{item.price}</strong>
                  </div>
                  <p>{item.desc}</p>
                  <div className="dxr-dish-foot">
                    <span className={`dxr-veg ${item.veg ? 'is-veg' : 'is-nonveg'}`}>
                      <i aria-hidden="true" />
                      {item.veg ? 'Veg' : 'Non-veg'}
                    </span>
                    <button type="button" className="dxr-add" onClick={() => add(item.id, item.name)}>
                      Add <span aria-hidden="true">+</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {items.length === 0 ? <p className="dxr-empty">No vegetarian dishes in this category right now. Try another tab.</p> : null}
        </div>
      </section>

      <section className="dxr-gallery" aria-label="Mesa gallery">
        <figure>
          <img src="/assets/demos/restaurant/dish.jpg" alt="A colourful main course bowl on a dark table" width="1200" height="900" loading="lazy" />
        </figure>
        <figure>
          <img src="/assets/demos/restaurant/steak.jpg" alt="Grilled dish with charred vegetables" width="1200" height="900" loading="lazy" />
        </figure>
        <figure>
          <img src="/assets/demos/restaurant/dessert.jpg" alt="Plated dessert with cream and berries" width="1200" height="900" loading="lazy" />
        </figure>
      </section>

      <section className="dxr-book dx-section" id="dxr-book" aria-labelledby="dxr-book-title">
        <div className="dx-shell dxr-book-grid" id="dxr-visit">
          <div className="dxr-book-copy">
            <p className="dxr-eyebrow">Reservations</p>
            <h2 id="dxr-book-title">
              Save your seat.
              <br />
              <em>We&apos;ll handle the rest.</em>
            </h2>
            <p>
              Tables are held for 15 minutes. For parties of six or more, leave a note and we will
              plan the evening with you.
            </p>
            <dl className="dxr-hours">
              <div>
                <dt>Tuesday — Sunday</dt>
                <dd>12:00 — 23:30</dd>
              </div>
              <div>
                <dt>Monday</dt>
                <dd>Closed</dd>
              </div>
              <div>
                <dt>Address</dt>
                <dd>14 Turner Road, Bandra West, Mumbai</dd>
              </div>
            </dl>
          </div>

          <div className="dxr-book-card">
            {booked ? (
              <div className="dx-success" role="status">
                <span className="dx-success-mark" aria-hidden="true">
                  ✓
                </span>
                <h3>Table requested, {booking.name.split(' ')[0] || 'friend'}.</h3>
                <p>
                  {booking.guests} guests · {booking.date} at {booking.time}
                  {booking.note ? ` · “${booking.note}”` : ''}
                </p>
                <p>This is a demo confirmation. No real reservation was made.</p>
                <button
                  type="button"
                  className="dx-btn dx-btn--accent"
                  onClick={() => {
                    setBooked(false);
                    setBooking({ name: '', date: '', time: '19:30', guests: '2', note: '' });
                  }}
                >
                  Book another table
                </button>
              </div>
            ) : (
              <form className="dx-form" onSubmit={submitBooking}>
                <h3>Reserve a table</h3>
                <div className="dx-field-row">
                  <label className="dx-field">
                    <span>Your name</span>
                    <input required value={booking.name} onChange={(e) => setBooking({ ...booking, name: e.target.value })} placeholder="Full name" />
                  </label>
                  <label className="dx-field">
                    <span>Date</span>
                    <input required type="date" value={booking.date} onChange={(e) => setBooking({ ...booking, date: e.target.value })} />
                  </label>
                </div>
                <div className="dx-field-row">
                  <label className="dx-field">
                    <span>Time</span>
                    <select value={booking.time} onChange={(e) => setBooking({ ...booking, time: e.target.value })}>
                      {['12:30', '13:30', '19:00', '19:30', '20:00', '20:30', '21:00'].map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </label>
                  <label className="dx-field">
                    <span>Guests</span>
                    <select value={booking.guests} onChange={(e) => setBooking({ ...booking, guests: e.target.value })}>
                      {['1', '2', '3', '4', '5', '6', '7+'].map((g) => (
                        <option key={g}>{g}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <label className="dx-field">
                  <span>Occasion or note (optional)</span>
                  <textarea value={booking.note} onChange={(e) => setBooking({ ...booking, note: e.target.value })} placeholder="Window seat, anniversary, allergies…" />
                </label>
                <button type="submit" className="dx-btn dx-btn--accent dx-btn--block">
                  Request this table <span aria-hidden="true">↗</span>
                </button>
                <p className="dx-drawer-note">Demo only. Details stay in your browser and are never sent.</p>
              </form>
            )}
          </div>
        </div>
      </section>

      <footer className="dx-footer dxr-footer">
        <div className="dx-shell dx-footer-inner">
          <span className="dxr-brand">
            Mesa<span>.</span>
          </span>
          <span>Concept website demo by Scalekit. No real business is represented.</span>
          <a href="/demos">All demos ↗</a>
        </div>
      </footer>

      {cartOpen ? (
        <div className="dx-drawer" role="dialog" aria-modal="true" aria-label="Your demo order">
          <button type="button" className="dx-drawer-backdrop" aria-label="Close order" onClick={() => setCartOpen(false)} />
          <div className="dx-drawer-panel">
            <div className="dx-drawer-head">
              <h3>Your order</h3>
              <button type="button" className="dx-drawer-close" aria-label="Close order" onClick={() => setCartOpen(false)}>
                ✕
              </button>
            </div>
            {orderLines.length === 0 ? (
              <div className="dx-drawer-empty">
                <p>Your order is empty.</p>
                <button type="button" className="dx-btn dx-btn--accent" onClick={() => setCartOpen(false)}>
                  Browse the menu
                </button>
              </div>
            ) : (
              <>
                <ul className="dx-drawer-list">
                  {orderLines.map(({ item, qty }) => (
                    <li className="dx-drawer-item" key={item.id}>
                      <span className="dx-drawer-thumb">
                        {item.img ? <img src={item.img} alt="" width="60" height="60" /> : <i>{item.name.slice(0, 1)}</i>}
                      </span>
                      <span>
                        <strong>{item.name}</strong>
                        <span>₹{item.price} each</span>
                      </span>
                      <span className="dx-qty">
                        <button type="button" aria-label={`Remove one ${item.name}`} onClick={() => changeQty(item.id, -1)}>
                          −
                        </button>
                        <b>{qty}</b>
                        <button type="button" aria-label={`Add one ${item.name}`} onClick={() => changeQty(item.id, 1)}>
                          +
                        </button>
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="dx-drawer-foot">
                  <div className="dx-drawer-total">
                    <span>Total</span>
                    <strong>₹{total}</strong>
                  </div>
                  <button type="button" className="dx-btn dx-btn--accent dx-btn--block" onClick={sendOrder}>
                    Send order (demo) <span aria-hidden="true">↗</span>
                  </button>
                  <button type="button" className="dx-link-btn" onClick={() => setOrder({})}>
                    Clear order
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
