import { withSiteSocial } from '@/lib/site-social-metadata';
import type { Metadata } from 'next';
import XpNav from '@/components/experience/XpNav';
import XpFooter from '@/components/experience/XpFooter';
import TeamSection from '@/components/experience/TeamSection';
import ConsultTrigger from '@/components/experience/ConsultTrigger';
import { featuredMember } from '@/lib/team';

export const metadata: Metadata = withSiteSocial({
  title: 'About ScaleKit — the people behind the work',
  description:
    'Meet the ScaleKit team: Anurag Mishra, Kartikey Vishwakarma, Akshay Singh, Awnish Kumar Jaiswal and Shivanshu Mishra. Design, technology and digital marketing under one roof.',
  alternates: { canonical: '/about/' },
  openGraph: {
    title: 'About ScaleKit — the people behind the work',
    description:
      'A small, senior team bringing design, engineering and performance marketing together for ambitious businesses.',
    images: [{ url: '/images/team/anurag-mishra-studio.webp', width: 960, height: 1200, alt: featuredMember.photoAlt }]
  }
}, '/about/');

const principles = [
  {
    number: '01',
    title: 'Design is a business tool',
    body: 'A beautiful screen that does not help a customer decide is decoration. We design for clarity, trust and the next action.'
  },
  {
    number: '02',
    title: 'Marketing and product belong together',
    body: 'Ads bring the visit. The website and the system behind it turn that visit into a customer. We work on both sides of that handoff.'
  },
  {
    number: '03',
    title: 'One team, fewer handoffs',
    body: 'The people in the first call stay close to the work. You speak to the person who can make the decision.'
  }
];

export default function AboutPage() {
  return (
    <div className="v2-page xp-page v4-about">
      <XpNav />
      <main id="main">
        <section className="v4-about-hero" aria-labelledby="v4-about-title">
          <span className="v4-hero-glow" aria-hidden="true" />
          <div className="xp-shell v4-about-hero-grid">
            <div>
              <p className="v4-eyebrow">
                <span className="v4-eyebrow-dot" aria-hidden="true" />
                About ScaleKit
              </p>
              <h1 id="v4-about-title">
                A small team.
                <br />
                A <em>serious standard.</em>
              </h1>
              <p className="v4-about-lead">
                ScaleKit is a digital growth and technology studio for businesses that want a stronger first
                impression and a system that supports it. We plan the marketing, design the experience and
                build the software behind it.
              </p>
              <div className="v4-hero-actions">
                <ConsultTrigger label="Talk to our team" className="xp-btn xp-btn--blue" />
                <a href="/demos/" className="xp-btn xp-btn--glass">
                  <span>Explore live demos</span>
                  <span className="xp-btn-icon" aria-hidden="true">↗</span>
                </a>
              </div>
            </div>

            <figure className="v4-about-portrait">
              <picture>
                <source srcSet="/images/team/anurag-mishra-studio.avif" type="image/avif" />
                <img
                  src={featuredMember.photo ?? '/images/team/anurag-mishra-studio.webp'}
                  alt={featuredMember.photoAlt}
                  width={featuredMember.photoWidth}
                  height={featuredMember.photoHeight}
                  fetchPriority="high"
                />
              </picture>
              <figcaption>
                <strong>{featuredMember.name}</strong>
                <span>{featuredMember.role}</span>
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="v4-about-story" aria-labelledby="v4-about-story-title">
          <div className="xp-shell v4-about-story-grid">
            <h2 className="v4-section-title" id="v4-about-story-title">
              The work we choose <em>to do.</em>
            </h2>
            <div>
              <p>
                Most businesses do not need another vendor with a template. They need a clear digital presence,
                a sensible enquiry path and a way to run the work behind it. We build those three things
                together, so the marketing, the website and the business system tell the same story.
              </p>
              <p>
                The industry demos on this site are concept projects made by ScaleKit. They show how a pharmacy,
                a university, a restaurant, a gym, a salon, a property business or an online store could work.
                They are labelled as demonstrations, not client contracts.
              </p>
              <ul className="v4-about-facts">
                <li><strong>Disciplines</strong><span>Design, engineering, media, automation</span></li>
                <li><strong>Working style</strong><span>Direct, written scope, weekly reviews</span></li>
                <li><strong>Based</strong><span>India · working worldwide</span></li>
              </ul>
            </div>
          </div>
        </section>

        <section className="v4-principles" aria-labelledby="v4-principles-title">
          <div className="xp-shell">
            <p className="xp-kicker"><span className="xp-dot xp-dot--blue" aria-hidden="true" />How we think</p>
            <h2 className="sr-only" id="v4-principles-title">Our principles</h2>
            <div className="v4-principles-grid">
              {principles.map((item) => (
                <article key={item.number}>
                  <span>{item.number}</span>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <TeamSection compact />

        <section className="v4-about-cta">
          <div className="xp-shell v4-about-cta-inner">
            <div>
              <p className="xp-kicker xp-kicker--light"><span className="xp-dot" aria-hidden="true" />Start a conversation</p>
              <h2>Tell us what you want <em>to grow.</em></h2>
            </div>
            <div className="v4-about-cta-actions">
              <ConsultTrigger label="Request a free consultation" className="xp-btn xp-btn--blue" />
              <a href="/services/" className="xp-text-link xp-text-link--light">
                See all services <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </section>
        <section className="sk47-business-strip"><div className="xp-shell"><div><p className="sk45-kicker">Client stories &amp; testimonials</p><h2>See the businesses behind our <em>work.</em></h2><p>Explore our selected business projects and how we help customers simplify their digital operations.</p></div><a className="xp-btn xp-btn--blue" href="/testimonials/">Client stories &amp; testimonials</a></div></section>
      </main>
      <XpFooter />

    </div>
  );
}
