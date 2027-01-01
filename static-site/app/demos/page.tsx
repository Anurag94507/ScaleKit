import { withSiteSocial } from '@/lib/site-social-metadata';
/* eslint-disable @next/next/no-html-link-for-pages -- hash links to homepage sections */
import type { Metadata } from 'next';
import XpNav from '@/components/experience/XpNav';
import XpFooter from '@/components/experience/XpFooter';
import ConsultTrigger from '@/components/experience/ConsultTrigger';
import ServiceLabsLazy from '@/components/experience/ServiceLabsLazy';
import '../v41.css';
import { demoSlugs } from '@/lib/demo-catalog';

const flagships = [
  {
    slug: 'medinova',
    brand: 'MediNova',
    name: 'Pharmacy storefront + Pharmacy OS',
    tag: 'Flagship 01 · Healthcare',
    desc:
      'A complete pharmacy platform. Search the medicine catalogue, filter it, add items to a bag and check out. Then open Pharmacy OS to process the order, generate a GST invoice and watch batch-level stock fall.',
    features: ['Storefront & cart', 'Smart POS with GST', 'Batch and FEFO stock', 'Invoices & PDF', 'Prescription review', 'Rules-based analytics'],
    tryIt: 'Add two medicines, place the order, open Pharmacy OS, complete it and download the invoice.',
    alt: 'MediNova pharmacy storefront demo with a medicine catalogue'
  },
  {
    slug: 'aurevia',
    brand: 'Aurevia',
    name: 'University site + college ERP',
    tag: 'Flagship 02 · Education',
    desc:
      'A university website with an editorial public site and a four-step admission form. The admin ERP admits the applicant, the faculty desk records attendance and marks, and the student portal reflects every change.',
    features: ['Multi-step admissions', 'Admin ERP & exports', 'Faculty attendance', 'Marks entry', 'Student portal', 'Campus assistant'],
    tryIt: 'Apply, copy the application ID, admit it in Admin ERP, then check the student portal.',
    alt: 'Aurevia University campus website demo'
  }
];

const demos = [
  {
    slug: 'gyms',
    brand: 'Ironforge',
    name: 'Gym & fitness',
    desc: 'Membership plans, class timetable, trainer profiles and trial booking with a member dashboard.',
    image: '/assets/demos/shots/gyms-desktop.webp'
  },
  {
    slug: 'restaurants',
    brand: 'Mesa',
    name: 'Restaurant',
    desc: 'A cinematic menu, food filters, an order drawer and table reservations.',
    image: '/assets/demos/shots/restaurants-desktop.webp'
  },
  {
    slug: 'salons',
    brand: 'Élan',
    name: 'Salon & beauty',
    desc: 'An editorial service menu, stylist selection and a step-by-step appointment calendar.',
    image: '/assets/demos/shots/salons-desktop.webp'
  },
  {
    slug: 'real-estate',
    brand: 'Estate',
    name: 'Real estate',
    desc: 'Property search with filters, comparison, saved homes and a viewing enquiry flow.',
    image: '/assets/demos/shots/real-estate-desktop.webp'
  },
  {
    slug: 'ecommerce',
    brand: 'Aura',
    name: 'E-commerce',
    desc: 'Product collections, search, wishlist, cart and checkout with a working storefront.',
    image: '/assets/demos/shots/ecommerce-desktop.webp'
  },
  {
    slug: 'education',
    brand: 'Aster Academy',
    name: 'Course platform',
    desc: 'An extra concept: a course catalogue with level filters, curriculum and enrolment enquiry.',
    image: '/assets/demos/shots/education-desktop.webp'
  }
];

export const metadata: Metadata = withSiteSocial({
  title: 'Live Experience Centre — eight working industry platforms',
  description:
    'Eight interactive concept platforms by ScaleKit: pharmacy, university ERP, gym, restaurant, salon, real estate, e-commerce and academy.',
  alternates: { canonical: '/demos/' },
  openGraph: {
    title: 'Live Experience Centre — eight working industry platforms',
    description:
      'Explore pharmacy, university, gym, restaurant, salon, real estate, e-commerce and academy demos. Built by ScaleKit.',
    images: [{ url: '/assets/demos/shots/medinova-desktop.webp', width: 1600, height: 1067, alt: 'MediNova pharmacy demo' }]
  }
}, '/demos/');

export default function DemosIndexPage() {
  return (
    <div className="v2-page xp-page">
      <XpNav />
      <main id="main">
        <section className="v4-dc-hero" aria-labelledby="v4-dc-title">
          <span className="v4-hero-glow" aria-hidden="true" />
          <div className="xp-shell v4-dc-hero-grid">
            <div>
              <p className="v4-eyebrow">
                <span className="v4-eyebrow-dot" aria-hidden="true" />
                Live experience centre · {String(demoSlugs.length).padStart(2, '0')} platforms
              </p>
              <h1 id="v4-dc-title">
                {demoSlugs.length} worlds.
                <br />
                <em>All working.</em>
              </h1>
              <p className="v4-dc-hero-lead">
                Open a real storefront, dashboard or portal. Menus, carts, invoices, admissions, attendance
                and inventory all run in an isolated server session. Nothing is sent to a real business.
              </p>
              <div className="v4-hero-actions">
                <a href="#flagships" className="xp-btn xp-btn--blue v4-btn-lg">
                  <span>Open the flagships</span>
                  <span className="xp-btn-icon" aria-hidden="true">↓</span>
                </a>
                <ConsultTrigger label="Build one for my business" className="xp-btn xp-btn--glass v4-btn-lg" />
              </div>
            </div>
            <div className="v4-dc-mosaic" aria-hidden="true">
              <figure>
                <img src="/assets/demos/shots/medinova-mobile.webp" alt="MediNova pharmacy mobile storefront" width="780" height="1688" fetchPriority="high" />
                <figcaption>MediNova · storefront</figcaption>
              </figure>
              <figure>
                <img src="/assets/demos/shots/aurevia-desktop.webp" alt="Aurevia university desktop website" width="800" height="500" loading="lazy" fetchPriority="low" />
                <figcaption>Aurevia · university</figcaption>
              </figure>
              <figure>
                <img src="/assets/demos/shots/gyms-desktop.webp" alt="Ironforge fitness studio demo" width="800" height="500" loading="lazy" fetchPriority="low" />
                <figcaption>Ironforge · fitness</figcaption>
              </figure>
            </div>
          </div>
        </section>

        <section className="v4-dc-section" id="flagships" aria-labelledby="v4-dc-flagships-title">
          <div className="xp-shell">
            <div className="v4-dc-head">
              <h2 className="v4-section-title" id="v4-dc-flagships-title">
                Not mockups. <em>Working systems.</em>
              </h2>
              <p>Flagship platforms · maximum detail</p>
            </div>

            {flagships.map((demo) => (
              <article className="v4-dc-flagship" key={demo.slug}>
                <div className="v4-dc-media">
                  <div className="v4-dc-media-frame">
                    <img
                      src={`/assets/demos/shots/${demo.slug}-desktop.webp`}
                      alt={demo.alt}
                      width="1600"
                      height="1067"
                      loading="lazy" fetchPriority="low"
                      decoding="async"
                    />
                  </div>
                  <div className="v4-dc-media-phone" aria-hidden="true">
                    <img
                      src={`/assets/demos/shots/${demo.slug}-mobile.webp`}
                      alt=""
                      width="390"
                      height="844"
                      loading="lazy" fetchPriority="low"
                    />
                  </div>
                </div>
                <div className="v4-dc-body">
                  <span className="v4-dc-tag"><i aria-hidden="true" />{demo.tag}</span>
                  <span className="v4-dc-brand">{demo.brand}</span>
                  <h2>{demo.name}</h2>
                  <p>{demo.desc}</p>
                  <ul className="v4-dc-features">
                    {demo.features.map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>
                  <p className="v4-dc-try"><strong>Try this:</strong> {demo.tryIt}</p>
                  <div className="v4-dc-actions">
                    <a href={`/demos/${demo.slug}/`} className="xp-btn xp-btn--blue">
                      <span>Launch live demo</span>
                      <span className="xp-btn-icon" aria-hidden="true">↗</span>
                    </a>
                    <a href={`/demos/${demo.slug}/`} className="xp-text-link">
                      Desktop and mobile views <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="v4-dc-section" aria-labelledby="v4-dc-industries-title">
          <div className="xp-shell">
            <div className="v4-dc-head">
              <h2 className="v4-section-title" id="v4-dc-industries-title">
                Five more <em>worlds.</em>
              </h2>
              <p>Different brand, layout and animation for every industry</p>
            </div>
            <div className="v4-dc-grid">
              {demos.map((demo, index) => (
                <a key={demo.slug} href={`/demos/${demo.slug}/`} className="v4-dc-card">
                  <div className="v4-dc-card-media">
                    <img
                      src={demo.image}
                      alt={`${demo.brand} ${demo.name} demo preview`}
                      width="1600"
                      height="1067"
                      loading="lazy" fetchPriority="low"
                      decoding="async"
                    />
                  </div>
                  <div className="v4-dc-card-body">
                    <span>{String(index + 3).padStart(2, '0')} — {demo.brand}</span>
                    <h3>{demo.name}</h3>
                    <p>{demo.desc}</p>
                    <strong>Launch live demo ↗</strong>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="v4-dc-section v41-labs-section" aria-labelledby="v41-labs-title">
          <div className="xp-shell">
            <div className="v4-dc-head">
              <h2 className="v4-section-title" id="v41-labs-title">
                Explore our digital <em>growth services.</em>
              </h2>
              <p>Small, working demonstrations. Every figure and report is labelled as a sample.</p>
            </div>
            <ServiceLabsLazy />
          </div>
        </section>

        <section className="v4-dc-section v4-dc-section--dark">
          <div className="xp-shell v4-dc-note">
            <div>
              <h2 className="v4-section-title">Every demo is a <em>safe sandbox.</em></h2>
              <p style={{ marginTop: 12 }}>
                All data is fictional and is stored in an isolated server session. No real payments,
                prescriptions, admissions or bookings are involved. Use Reset demo at the top of either
                flagship to start again. Screenshots above come from the running demos.
              </p>
            </div>
            <ConsultTrigger label="Build your own platform" className="xp-btn xp-btn--blue" />
          </div>
        </section>
      </main>
      <XpFooter />

    </div>
  );
}
