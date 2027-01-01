'use client';

import { useEffect, useRef, useState } from 'react';

type Demo = {
  slug: string;
  name: string;
  brand: string;
  kicker: string;
  tagline: string;
  desc: string;
  accent: string;
  previewText: string;
  main: string;
  secondary: string;
  thumb: string;
  alt: string;
};

const demos: Demo[] = [
  {
    slug: 'medinova',
    name: 'Pharmacy platform',
    brand: 'MediNova',
    kicker: 'Healthcare',
    tagline: 'Storefront, POS, inventory, analytics',
    desc: 'A complete pharmacy ecosystem: a customer storefront, a working POS with GST and batch-level stock, invoices, prescription review and rules-based analytics.',
    accent: '#10B981',
    previewText: 'Care that fits your everyday.',
    main: '/assets/demos/pharmacy/hero.jpg',
    secondary: '/assets/demos/pharmacy/pharmacist.jpg',
    thumb: '/assets/demos/pharmacy/shelves.jpg',
    alt: 'Medicine packaging and tablets photographed for a pharmacy storefront'
  },
  {
    slug: 'aurevia',
    name: 'University platform',
    brand: 'Aurevia',
    kicker: 'Education',
    tagline: 'Admissions, student, faculty, ERP',
    desc: 'A university site with multi-step admissions, an admin ERP, a faculty marks and attendance desk, and a student portal that reflects every change.',
    accent: '#C5A15D',
    previewText: 'A place to think, then to build.',
    main: '/assets/demos/university/hero.jpg',
    secondary: '/assets/demos/university/library.jpg',
    thumb: '/assets/demos/university/students.jpg',
    alt: 'Historic university building with students on the campus lawn'
  },
  {
    slug: 'restaurants',
    name: 'Restaurant',
    brand: 'Mesa',
    kicker: 'Hospitality',
    tagline: 'Food, atmosphere, bookings',
    desc: 'A neighbourhood kitchen with a full menu, dietary filters, an order drawer and a table booking flow — all working in the browser.',
    accent: '#FF7A45',
    previewText: 'A table worth crossing town for.',
    main: '/assets/demos/restaurant/hero.jpg',
    secondary: '/assets/demos/restaurant/dish.jpg',
    thumb: '/assets/demos/restaurant/table.jpg',
    alt: 'Warm modern restaurant dining room with timber and brass details'
  },
  {
    slug: 'gyms',
    name: 'Gym & fitness',
    brand: 'Ironforge',
    kicker: 'Fitness',
    tagline: 'Training, plans, trials',
    desc: 'A memberships page with monthly and annual pricing, a live class timetable, coach profiles and a free-trial booking form.',
    accent: '#C8FF3D',
    previewText: 'Train with intent. Build what lasts.',
    main: '/assets/demos/gym/hero.jpg',
    secondary: '/assets/demos/gym/train.jpg',
    thumb: '/assets/demos/gym/weights.jpg',
    alt: 'Rows of dumbbells on a rack in a bright modern gym'
  },
  {
    slug: 'salons',
    name: 'Salon & beauty',
    brand: 'Élan',
    kicker: 'Beauty',
    tagline: 'Services, prices, appointments',
    desc: 'An editorial salon site with a service menu, stylist selection and a step-by-step appointment flow with live summary.',
    accent: '#D9A38C',
    previewText: 'Considered beauty, unhurried.',
    main: '/assets/demos/salon/hero.jpg',
    secondary: '/assets/demos/salon/hair.jpg',
    thumb: '/assets/demos/salon/chair.jpg',
    alt: 'Minimal salon interior with mirrors, styling chairs and soft daylight'
  },
  {
    slug: 'real-estate',
    name: 'Real estate',
    brand: 'Estate',
    kicker: 'Property',
    tagline: 'Listings, filters, enquiries',
    desc: 'A property search that filters by place, type and budget, with saved homes, full listing details and a viewing request form.',
    accent: '#C9A86A',
    previewText: 'Homes with a sense of place.',
    main: '/assets/demos/real-estate/hero.jpg',
    secondary: '/assets/demos/real-estate/interior-1.jpg',
    thumb: '/assets/demos/real-estate/house-1.jpg',
    alt: 'Modern timber and white house lit warmly at dusk in a garden'
  },
  {
    slug: 'education',
    name: 'Education',
    brand: 'Aster Academy',
    kicker: 'Learning',
    tagline: 'Courses, curriculum, enrolment',
    desc: 'A course catalogue with level filters and search, expandable curriculum modules, campus stories and an enrolment enquiry.',
    accent: '#F2B33D',
    previewText: 'Curiosity, turned into capability.',
    main: '/assets/demos/education/hero.jpg',
    secondary: '/assets/demos/education/class.jpg',
    thumb: '/assets/demos/education/students.jpg',
    alt: 'University campus building with students walking through the grounds'
  },
  {
    slug: 'ecommerce',
    name: 'E-commerce',
    brand: 'Aura',
    kicker: 'Retail',
    tagline: 'Catalogue, cart, checkout',
    desc: 'A storefront with category filters, product quick-add, a slide-out bag with quantity controls and a simulated checkout.',
    accent: '#6F8CFF',
    previewText: 'Good design, in the everyday.',
    main: '/assets/demos/ecommerce/hero.jpg',
    secondary: '/assets/demos/ecommerce/model.jpg',
    thumb: '/assets/demos/ecommerce/store.jpg',
    alt: 'Bright fashion store interior with racks of clothing'
  }
];

function handleTilt(event: React.PointerEvent<HTMLElement>) {
  if (event.pointerType === 'touch') return;
  const node = event.currentTarget;
  const rect = node.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  const y = (event.clientY - rect.top) / rect.height - 0.5;
  node.style.setProperty('--rx', `${(-y * 4).toFixed(2)}deg`);
  node.style.setProperty('--ry', `${(x * 5).toFixed(2)}deg`);
}

function resetTilt(event: React.PointerEvent<HTMLElement>) {
  const node = event.currentTarget;
  node.style.setProperty('--rx', '0deg');
  node.style.setProperty('--ry', '0deg');
}

export default function DemoExplorer() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [added, setAdded] = useState('');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const active = demos[activeIndex];

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function buildLike(demo: Demo) {
    const detail = {
      serviceId: 'commerce',
      label: 'Commerce',
      businessType:
        demo.slug === 'restaurants'
          ? 'Restaurant or cafe'
          : demo.slug === 'education'
            ? 'Education'
            : demo.slug === 'real-estate'
              ? 'Real estate'
              : demo.slug === 'ecommerce'
                ? 'Retail or ecommerce'
                : 'Other',
      note: `Demo explored: ${demo.brand} (${demo.name} website). Wants a similar build.`
    };
    try {
      sessionStorage.setItem('scalekit-brief-selection', JSON.stringify(detail));
    } catch {
      /* storage is optional */
    }
    window.dispatchEvent(new CustomEvent('scalekit:brief', { detail }));
    setAdded(`${demo.brand} added to your project brief. Jumping to the planner…`);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      const contact = document.getElementById('contact');
      if (contact) {
        if (window.__scalekitScrollTo) window.__scalekitScrollTo('#contact');
        else contact.scrollIntoView({ behavior: 'smooth' });
      }
    }, 650);
  }

  const accentVars = { '--xp-accent': active.accent } as React.CSSProperties;

  return (
    <section className="xp-demos" id="demos" aria-labelledby="xp-demos-title">
      <div className="xp-shell">
        <div className="xp-section-top">
          <p className="xp-kicker">
            <span className="xp-dot xp-dot--blue" aria-hidden="true" />
            03 — Live experience centre
          </p>
          <p className="xp-section-top-note">Seven complete concept platforms. Every control works.</p>
        </div>

        <div className="xp-demos-head">
          <h2 className="xp-demos-title" id="xp-demos-title">
            Seven businesses.
            <br />
            Seven <em>different worlds.</em>
          </h2>
          <p className="xp-demos-lead">
            Start with the two flagship platforms — a pharmacy operating system and a university ERP —
            then explore five more industry worlds. Storefronts, dashboards, carts and portals all run in
            your browser.
          </p>
        </div>

        <div className="xp-demos-layout" style={accentVars}>
          <div className="xp-demo-stage-wrap">
            <div
              className="xp-demo-stage"
              onPointerMove={handleTilt}
              onPointerLeave={resetTilt}
              aria-hidden="true"
            >
              <div className="xp-demo-browser" key={active.slug}>
                <div className="xp-demo-browser-bar">
                  <span className="xp-demo-dots">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className="xp-demo-url">scalekit.in / demos / {active.slug}</span>
                  <span className="xp-demo-live">
                    <i />
                    Live concept
                  </span>
                </div>
                <div className="xp-demo-screen">
                  <img
                    className="xp-demo-screen-img"
                    src={`/assets/demos/shots/${active.slug}-desktop.webp`}
                    alt={`${active.brand} ${active.name} demo screenshot`}
                    width="1600"
                    height="1000"
                    loading="lazy"
                    fetchPriority="low"
                  />
                </div>
              </div>

              <div className="xp-demo-phone" key={`${active.slug}-phone`}>
                <div className="xp-demo-phone-notch" />
                <img
                  src={`/assets/demos/shots/${active.slug}-mobile.webp`}
                  alt={`${active.brand} demo on a mobile phone`}
                  width="390"
                  height="844"
                  loading="lazy"
                  fetchPriority="low"
                />
                <div className="xp-demo-phone-card">
                  <span>{active.brand}</span>
                  <strong>Desktop and mobile</strong>
                </div>
              </div>

              <div className="xp-demo-float">
                <span className="xp-demo-float-kicker">Inside this demo</span>
                <strong>{active.tagline}</strong>
                <p>Real interactions. Local-only data.</p>
              </div>
            </div>

            <div className="xp-demo-stage-meta">
              <div>
                <span>{String(activeIndex + 1).padStart(2, '0')} / 07</span>
                <strong>{active.name}</strong>
              </div>
              <div className="xp-demo-stage-actions">
                <a href={`/demos/${active.slug}/`} className="xp-btn xp-btn--blue">
                  <span>Open live demo</span>
                  <span className="xp-btn-icon" aria-hidden="true">
                    ↗
                  </span>
                </a>
                <button type="button" className="xp-btn xp-btn--outline" onClick={() => buildLike(active)}>
                  <span>Build one like this</span>
                </button>
              </div>
            </div>
          </div>

          <div className="xp-demo-list">
            <div className="xp-demo-list-head">
              <span>Choose an industry</span>
              <span>07 worlds</span>
            </div>
            {demos.map((demo, index) => {
              const isActive = index === activeIndex;
              return (
                <div className={`xp-demo-row ${isActive ? 'is-active' : ''}`} key={demo.slug}>
                  <button
                    type="button"
                    className="xp-demo-trigger"
                    aria-expanded={isActive}
                    aria-controls={`xp-demo-panel-${demo.slug}`}
                    onClick={() => setActiveIndex(index)}
                  >
                    <span className="xp-demo-num">{String(index + 1).padStart(2, '0')}</span>
                    <span className="xp-demo-thumb">
                      <img src={demo.thumb} alt="" width="120" height="84" loading="lazy" />
                    </span>
                    <span className="xp-demo-row-text">
                      <strong>{demo.name}</strong>
                      <span>{demo.tagline}</span>
                    </span>
                    <span className="xp-demo-row-arrow" aria-hidden="true">
                      {isActive ? '●' : '↗'}
                    </span>
                  </button>
                  {isActive ? (
                    <div className="xp-demo-panel" id={`xp-demo-panel-${demo.slug}`}>
                      <p>{demo.desc}</p>
                      <div className="xp-demo-panel-actions">
                        <a href={`/demos/${demo.slug}/`} className="xp-text-link">
                          Open the live demo <span aria-hidden="true">↗</span>
                        </a>
                        <button type="button" className="xp-demo-brief-btn" onClick={() => buildLike(demo)}>
                          Add to project brief
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
            <p className="xp-demo-status" role="status" aria-live="polite">
              {added}
            </p>
            <a href="/demos/" className="xp-demo-all">
              Enter the full experience centre <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
