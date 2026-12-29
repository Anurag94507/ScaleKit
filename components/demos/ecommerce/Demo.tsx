'use client';

import ObjectScrollStory from '@/components/motion/ObjectScrollStory';
import React, { useEffect, useMemo, useRef, useState } from 'react';

type Product = {
  id: string;
  name: string;
  cat: 'Apparel' | 'Objects' | 'Skin';
  price: number;
  was?: number;
  tag: string;
  image: string;
  alt: string;
};

const products: Product[] = [
  { id: 'tee', name: 'Everyday organic tee', cat: 'Apparel', price: 1290, tag: 'Organic cotton', image: '/assets/demos/ecommerce/tee.jpg', alt: 'Model wearing a plain white organic cotton t-shirt' },
  { id: 'pack', name: 'Everyday city backpack', cat: 'Objects', price: 4490, tag: 'New season', image: '/assets/demos/ecommerce/backpack.jpg', alt: 'Minimal black backpack against a bright wall' },
  { id: 'watch', name: 'Field watch 38', cat: 'Objects', price: 6990, was: 7990, tag: 'Restocked', image: '/assets/demos/ecommerce/watch.jpg', alt: 'Minimal wristwatch on a clean studio background' },
  { id: 'serum', name: 'Daily barrier serum', cat: 'Skin', price: 1890, tag: 'Bestseller', image: '/assets/demos/ecommerce/skincare.jpg', alt: 'Skincare serum bottle on a warm neutral background' },
  { id: 'set', name: 'Linen co-ord set', cat: 'Apparel', price: 3490, tag: 'Summer edit', image: '/assets/demos/ecommerce/model.jpg', alt: 'Model wearing a relaxed summer outfit in natural light' },
  { id: 'overshirt', name: 'Studio overshirt', cat: 'Apparel', price: 3990, was: 4490, tag: 'Limited run', image: '/assets/demos/ecommerce/fashion.jpg', alt: 'Editorial fashion look styled in neutral tones' }
];

const categories = ['All', 'Apparel', 'Objects', 'Skin'] as const;

export default function EcommerceDemo({ onToast }: { onToast: (t: string) => void }) {
  const [category, setCategory] = useState<(typeof categories)[number]>('All');
  const [bag, setBag] = useState<Record<string, number>>({});
  const [bagOpen, setBagOpen] = useState(false);
  const [placed, setPlaced] = useState(false);
  const [orderNo, setOrderNo] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const visible = useMemo(
    () => products.filter((product) => category === 'All' || product.cat === category),
    [category]
  );
  const lines = Object.entries(bag)
    .map(([id, qty]) => ({ product: products.find((item) => item.id === id), qty }))
    .filter((line): line is { product: Product; qty: number } => Boolean(line.product));
  const count = lines.reduce((sum, line) => sum + line.qty, 0);
  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.qty, 0);
  const freeAt = 2999;
  const remaining = Math.max(0, freeAt - subtotal);
  const shippingProgress = Math.min(100, Math.round((subtotal / freeAt) * 100));

  useEffect(() => {
    if (!bagOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setBagOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [bagOpen]);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function add(product: Product) {
    setBag((current) => ({ ...current, [product.id]: (current[product.id] || 0) + 1 }));
    onToast(`${product.name} added to your bag (demo).`);
  }

  function changeQty(id: string, delta: number) {
    setBag((current) => {
      const next = { ...current, [id]: (current[id] || 0) + delta };
      if (next[id] <= 0) delete next[id];
      return next;
    });
  }

  function openBag() {
    setBagOpen(true);
    setPlaced(false);
  }

  function checkout() {
    if (lines.length === 0) return;
    const number = `NV-${Math.floor(10000 + Math.random() * 89999)}`;
    setOrderNo(number);
    setPlaced(true);
    setBag({});
    onToast(`Order ${number} placed in demo mode — no payment was taken.`);
  }

  function closeBag() {
    setBagOpen(false);
    setPlaced(false);
  }

  function tellAvailability(name: string) {
    onToast(`Thanks — we will let you know when ${name} is back (demo).`);
  }

  return (
    <div className="dxc">
      <div className="dxc-announce">
        <span>Free shipping over ₹2,999</span>
        <span>14-day easy returns</span>
        <span>Made in small batches</span>
      </div>

      <header className="dxc-nav">
        <a href="#dxc-top" className="dxc-brand">
          NOVA<span>·</span>SUPPLY
        </a>
        <nav aria-label="Aura demo sections">
          <a href="#dxc-shop">Shop</a>
          <a href="#dxc-story">Our story</a>
          <a href="#dxc-shop">New in</a>
        </nav>
        <button type="button" className="dxc-bag-btn" onClick={openBag} aria-label={`Open bag, ${count} items`}>
          Bag <span>{count}</span>
        </button>
      </header>

      <section className="dxc-hero" id="dxc-top" aria-labelledby="dxc-title">
        <div className="dx-shell dxc-hero-grid">
          <div className="dxc-hero-copy">
            <p className="dxc-eyebrow">The everyday edit — 2026</p>
            <h1 id="dxc-title">
              Good design,
              <br />
              in the <em>everyday.</em>
            </h1>
            <p>
              Six considered pieces. Honest materials, small runs and nothing you need to think twice
              about keeping.
            </p>
            <div className="dxc-hero-actions">
              <a href="#dxc-shop" className="dx-btn dxc-btn-dark">
                Shop the collection <span aria-hidden="true">↘</span>
              </a>
              <a href="#dxc-story" className="dx-btn dx-btn--outline">
                How we make it
              </a>
            </div>
            <div className="dxc-hero-meta">
              <div>
                <strong>Free delivery</strong>
                <span>On orders above ₹2,999</span>
              </div>
              <div>
                <strong>Try at home</strong>
                <span>14-day returns, no questions</span>
              </div>
            </div>
          </div>

          <div className="dxc-hero-media">
            <figure className="dxc-hero-img">
              <img src="/assets/demos/ecommerce/hero.jpg" alt="Bright clothing store interior with rails of curated pieces" width="1400" height="1050" />
            </figure>
            <figure className="dxc-hero-product">
              <img src="/assets/demos/ecommerce/watch.jpg" alt="Field watch 38 in the studio" width="500" height="500" loading="lazy" />
              <figcaption>
                <span>Field watch 38</span>
                <strong>₹6,990</strong>
              </figcaption>
            </figure>
            <span className="dxc-hero-round" aria-hidden="true">
              New
              <br />
              edit
            </span>
          </div>
        </div>
      </section>
      <ObjectScrollStory slug="ecommerce" />


      <section className="dxc-shop dx-section" id="dxc-shop" aria-labelledby="dxc-shop-title">
        <div className="dx-shell">
          <div className="dx-section-head">
            <div>
              <p className="dxc-eyebrow">The collection</p>
              <h2 id="dxc-shop-title">
                Six pieces.
                <br />
                <em>Zero filler.</em>
              </h2>
            </div>
            <p>Add items to your bag, change quantities and try the demo checkout — everything stays on this page.</p>
          </div>

          <div className="dxc-tabs" role="tablist" aria-label="Product category">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={category === item}
                className={`dx-chip ${category === item ? 'is-active' : ''}`}
                onClick={() => setCategory(item)}
              >
                {item}
                <span>{item === 'All' ? products.length : products.filter((p) => p.cat === item).length}</span>
              </button>
            ))}
          </div>

          <div className="dxc-grid">
            {visible.map((product) => (
              <article className="dxc-card" key={product.id}>
                <figure className="dxc-card-media">
                  <img src={product.image} alt={product.alt} width="800" height="1000" loading="lazy" />
                  <span className="dxc-card-tag">{product.tag}</span>
                  <button type="button" className="dxc-quick-add" onClick={() => add(product)}>
                    Add to bag <span aria-hidden="true">+</span>
                  </button>
                </figure>
                <div className="dxc-card-body">
                  <span>{product.cat}</span>
                  <div className="dxc-card-row">
                    <h3>{product.name}</h3>
                    <p>
                      <strong>₹{product.price.toLocaleString('en-IN')}</strong>
                      {product.was ? <em>₹{product.was.toLocaleString('en-IN')}</em> : null}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="dxc-story dx-section" aria-labelledby="dxc-story-title" id="dxc-story">
        <div className="dx-shell dxc-story-grid">
          <figure className="dxc-story-media">
            <img src="/assets/demos/ecommerce/store.jpg" alt="The Aura store with minimal shelving and warm lighting" width="1200" height="900" loading="lazy" />
            <figcaption>
              <span>Our store</span>
              <strong>Open on Saturdays, 11 — 7</strong>
            </figcaption>
          </figure>
          <div className="dxc-story-copy">
            <p className="dxc-eyebrow">Our story</p>
            <h2 id="dxc-story-title">
              Fewer things.
              <br />
              <em>Made properly.</em>
            </h2>
            <p>
              Aura started with one question: what if everyday pieces were made as carefully
              as the special ones? We work with small workshops, choose materials that age well and
              keep the collection deliberately short.
            </p>
            <p>
              No seasonal churn. If something sells out, we make it again only when it is right.
            </p>
            <ul className="dxc-story-points">
              <li>
                <span>01</span>
                <div>
                  <strong>Small-batch makers</strong>
                  <p>Six partner workshops, paid on fair terms.</p>
                </div>
              </li>
              <li>
                <span>02</span>
                <div>
                  <strong>Materials that age well</strong>
                  <p>Organic cotton, full-grain leather, refillable glass.</p>
                </div>
              </li>
              <li>
                <span>03</span>
                <div>
                  <strong>Repairs, not replacements</strong>
                  <p>Free repair on stitching and hardware for two years.</p>
                </div>
              </li>
            </ul>
            <button type="button" className="dxc-restock" onClick={() => tellAvailability('the next drop')}>
              Notify me about the next drop <span aria-hidden="true">↗</span>
            </button>
          </div>
        </div>
      </section>

      <footer className="dx-footer dxc-footer">
        <div className="dx-shell dx-footer-inner">
          <span className="dxc-brand">
            NOVA<span>·</span>SUPPLY
          </span>
          <span>Concept website demo by Scalekit. No real business is represented.</span>
          <a href="/demos">All demos ↗</a>
        </div>
      </footer>

      {bagOpen ? (
        <div className="dx-drawer" role="dialog" aria-modal="true" aria-label="Your shopping bag">
          <button type="button" className="dx-drawer-backdrop" aria-label="Close bag" onClick={closeBag} />
          <div className="dx-drawer-panel">
            <div className="dx-drawer-head">
              <h3>{placed ? 'Order placed' : 'Your bag'}</h3>
              <button type="button" className="dx-drawer-close" aria-label="Close bag" onClick={closeBag}>
                ✕
              </button>
            </div>

            {placed ? (
              <div className="dxc-placed">
                <span className="dx-success-mark" aria-hidden="true">
                  ✓
                </span>
                <h4>Thanks — order {orderNo} is in.</h4>
                <p>
                  This is a demo checkout. No payment was taken and nothing will be shipped. In a real
                  store this is where the confirmation email and tracking would begin.
                </p>
                <button type="button" className="dx-btn dxc-btn-dark" onClick={closeBag}>
                  Continue browsing
                </button>
              </div>
            ) : lines.length === 0 ? (
              <div className="dx-drawer-empty">
                <p>Your bag is empty. The new edit is waiting.</p>
                <button type="button" className="dx-btn dxc-btn-dark" onClick={closeBag}>
                  Browse the collection
                </button>
              </div>
            ) : (
              <>
                <div className="dxc-ship">
                  <p>{remaining === 0 ? 'Free shipping unlocked ✓' : `Add ₹${remaining.toLocaleString('en-IN')} for free shipping`}</p>
                  <span>
                    <i style={{ width: `${shippingProgress}%` }} />
                  </span>
                </div>
                <ul className="dx-drawer-list">
                  {lines.map(({ product, qty }) => (
                    <li className="dx-drawer-item" key={product.id}>
                      <span className="dx-drawer-thumb">
                        <img src={product.image} alt="" width="60" height="60" />
                      </span>
                      <span>
                        <strong>{product.name}</strong>
                        <span>₹{product.price.toLocaleString('en-IN')}</span>
                      </span>
                      <span className="dx-qty">
                        <button type="button" aria-label={`Remove one ${product.name}`} onClick={() => changeQty(product.id, -1)}>
                          −
                        </button>
                        <b>{qty}</b>
                        <button type="button" aria-label={`Add one ${product.name}`} onClick={() => changeQty(product.id, 1)}>
                          +
                        </button>
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="dx-drawer-foot">
                  <div className="dx-drawer-total">
                    <span>Subtotal</span>
                    <strong>₹{subtotal.toLocaleString('en-IN')}</strong>
                  </div>
                  <div className="dx-drawer-total dx-drawer-total--small">
                    <span>Shipping</span>
                    <span>{remaining === 0 ? 'Free' : '₹149'}</span>
                  </div>
                  <button type="button" className="dx-btn dxc-btn-dark dx-btn--block" onClick={checkout}>
                    Checkout (demo) <span aria-hidden="true">↗</span>
                  </button>
                  <p className="dx-drawer-note">Demo only. No payment details are requested and nothing is sent.</p>
                </div>
              </>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
