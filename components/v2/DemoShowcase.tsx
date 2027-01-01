'use client';

import { useEffect, useState } from 'react';

type Demo = {
  slug: string;
  name: string;
  kicker: string;
  desc: string;
  businessType: string;
  tone: string;
  image: string;
};

const demos: Demo[] = [
  { slug: 'restaurants', name: 'Restaurant', kicker: 'Food, atmosphere, bookings', desc: 'Menu, dietary filters, order cart and table booking.', businessType: 'Restaurant or cafe', tone: 'warm', image: '/assets/work/restaurant.jpg' },
  { slug: 'gyms', name: 'Gym & fitness', kicker: 'Training, plans, trials', desc: 'Membership plans, class schedule, coaches and free-trial booking.', businessType: 'Healthcare', tone: 'cool', image: '/assets/work/hero-3d.jpg' },
  { slug: 'salons', name: 'Salon & beauty', kicker: 'Services, prices, appointments', desc: 'Service menu, stylists, gallery and appointment booking.', businessType: 'Professional services', tone: 'light', image: '/assets/work/skincare.jpg' },
  { slug: 'real-estate', name: 'Real estate', kicker: 'Listings, filters, enquiries', desc: 'Searchable listings, filters and an enquiry form.', businessType: 'Real estate', tone: 'cool', image: '/assets/work/realestate.jpg' },
  { slug: 'education', name: 'Education', kicker: 'Courses, curriculum, enrolment', desc: 'Course catalogue, curriculum and enrolment enquiry.', businessType: 'Education', tone: 'warm', image: '/assets/work/casa.jpg' },
  { slug: 'ecommerce', name: 'E-commerce', kicker: 'Catalogue, cart, checkout', desc: 'Product catalogue, filters, cart and simulated checkout.', businessType: 'Retail or ecommerce', tone: 'dark', image: '/assets/work/aura.jpg' }
];

export default function DemoShowcase() {
  const [added, setAdded] = useState('');

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(''), 4000);
    return () => clearTimeout(t);
  }, [added]);

  function buildLike(demo: Demo) {
    const detail = {
      serviceId: 'commerce',
      label: 'Commerce',
      businessType: demo.businessType,
      note: `Demo explored: ${demo.name} website. Wants a similar build.`
    };
    try {
      sessionStorage.setItem('scalekit-brief-selection', JSON.stringify(detail));
    } catch {
      /* storage optional */
    }
    window.dispatchEvent(new CustomEvent('scalekit:brief', { detail }));
    setAdded(`Added ${demo.name} to your project brief.`);
    const contact = document.getElementById('contact');
    if (contact) contact.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <section className="v2-demoshows" id="demo-showcase" aria-labelledby="v2-demoshows-title">
      <div className="v2-shell">
        <div className="v2-demoshows-head">
          <div>
            <p className="v2-kicker">
              <span className="v2-kicker-dot" aria-hidden="true" />
              Live industry demos
            </p>
            <h2 className="v2-demoshows-title" id="v2-demoshows-title">
              See how your business
              <br />
              could <em>look online.</em>
            </h2>
          </div>
          <p className="v2-demoshows-lead">
            Six fully interactive concept sites. Menus, filters, carts and booking flows all work locally.
            Nothing is sent to a real business.
          </p>
        </div>

        <div className="v2-demoshows-grid">
          {demos.map((demo) => (
            <article className="v2-demoshows-card" key={demo.slug}>
              <div className={`v2-demoshows-preview v2-demoshows-preview--${demo.tone}`} aria-hidden="true">
                <div className="v2-demoshows-browser">
                  <span className="v2-demoshows-dots"><i /><i /><i /></span>
                  <span className="v2-demoshows-url">scalekit.in / {demo.slug}</span>
                </div>
                <div className="v2-demoshows-screen v2-demoshows-screen--photo">
                  <img src={demo.image} alt="" loading="lazy" />
                  <div className="v2-demoshows-overlay">
                    <span className="v2-demoshows-kicker">{demo.name}</span>
                    <strong>{demo.kicker}</strong>
                    <span className="v2-demoshows-cta">Start a project ↗</span>
                  </div>
                </div>
              </div>
              <div className="v2-demoshows-body">
                <h3>{demo.name}</h3>
                <p>{demo.desc}</p>
                <div className="v2-demoshows-actions">
                  <a href={`/demos/${demo.slug}/`} className="v2-btn v2-btn--ghost">
                    <span>Experience Live Demo</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                  <button type="button" className="v2-btn v2-btn--primary" onClick={() => buildLike(demo)}>
                    <span>Build a Website Like This</span>
                    <span className="v2-btn-arrow" aria-hidden="true">↗</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {added ? <p className="v2-demoshows-added" role="status">{added}</p> : null}
      </div>
    </section>
  );
}