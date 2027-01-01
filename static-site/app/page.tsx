import XpNav from '@/components/experience/XpNav';
import ProjectPortfolio from '@/components/experience/ProjectPortfolio';
import DemoRail from '@/components/experience/DemoRail';
import PremiumHero from '@/components/experience/PremiumHero';
import XpFooter from '@/components/experience/XpFooter';
import ConsultationForm from '@/components/experience/ConsultationForm';
import { featuredMember } from '@/lib/team';
import { locationPages, solutionPages, uttarPradeshDistricts } from '@/lib/local-landing';
import './v41.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://scalekit.in';

const featured = [
  {
    slug: 'medinova',
    brand: 'MediNova',
    tag: 'Flagship 01 · Healthcare',
    title: 'Pharmacy storefront and Pharmacy OS',
    body: 'A working storefront, cart and checkout, then a desk that takes the order, cuts batch stock and issues a GST invoice.',
    image: '/assets/demos/shots/medinova-desktop.webp',
    alt: 'MediNova pharmacy storefront with a medicine catalogue'
  },
  {
    slug: 'aurevia',
    brand: 'Aurevia',
    tag: 'Flagship 02 · Education',
    title: 'University site and college ERP',
    body: 'A public campus site, a four-step admission form, an admin desk and a student portal that shows every change.',
    image: '/assets/demos/shots/aurevia-desktop.webp',
    alt: 'Aurevia university campus website'
  }
];

const serviceLinks = [
  { href: '/services/meta-ads/', name: 'Meta Ads', body: 'Creative-led campaigns, testing and honest reporting.' },
  { href: '/services/website-development/', name: 'Web development', body: 'Fast, original sites that turn a visit into a customer.' },
  { href: '/services/mobile-app-development/', name: 'Mobile app development', body: 'Mobile experiences, customer portals and connected workflows.' },
  { href: '/services/branding/', name: 'Branding', body: 'Identity, type and colour that make you recognisable.' },
  { href: '/services/seo/', name: 'SEO', body: 'Technical health and pages that answer a real question.' },
  { href: '/services/ai-business-automation/', name: 'Automation', body: 'Fewer repeated steps, faster replies, a human in control.' }
];

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': siteUrl + '/#organization',
      name: 'ScaleKit', alternateName: ['ScaleKit India', 'ScaleKit.in'], url: siteUrl, telephone: '+91 7800509636', email:'hello@scalekit.in', sameAs:['https://github.com/Anurag94507/ScaleKit','https://www.instagram.com/scalekit.in/','https://www.youtube.com/@ScaleKitIndia','https://www.facebook.com/1595314890324381'], logo: { '@type': 'ImageObject', url: siteUrl + '/images/scalekit-logo.png', width: 192, height: 192 },
      description: 'India-based digital growth and technology studio providing web development, mobile app development, Meta Ads, branding, SEO and business automation.',
      slogan: 'Build Better. Grow Faster.',
      areaServed: [{ '@type': 'Country', name: 'India' }, { '@type': 'AdministrativeArea', name: 'Uttar Pradesh', containsPlace: locationPages.map(page => ({ '@type': 'AdministrativeArea', name: page.name })) }, 'Worldwide'],
      employee: { '@id': siteUrl + '/about/#anurag-mishra' },
      knowsAbout: ['Web development', 'Mobile app development', 'Meta Ads', 'Performance marketing', 'SEO', 'Business automation', 'Inventory management software', 'Point of sale systems', 'ERP software', 'Pharmacy management software', 'College ERP'],
      hasOfferCatalog: {
        '@type': 'OfferCatalog', name: 'ScaleKit digital services',
        itemListElement: [
          ...[
            ['Website development', '/services/website-development/'],
            ['Mobile app development', '/services/mobile-app-development/'],
            ['Meta Ads', '/services/meta-ads/'],
            ['Branding', '/services/branding/'],
            ['SEO', '/services/seo/'],
            ['Business automation', '/services/ai-business-automation/']
          ].map(([name, path]) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name, url: siteUrl + path, provider: { '@id': siteUrl + '/#organization' } } }))
        ]
      }
    },
    {
      '@type': 'WebSite', '@id': siteUrl + '/#website',
      name: 'ScaleKit', alternateName: ['ScaleKit India', 'ScaleKit.in'], url: siteUrl, publisher: { '@id': siteUrl + '/#organization' }, inLanguage: 'en-IN'
    },
    {
      '@type': 'Person', '@id': siteUrl + '/about/#anurag-mishra',
      name: 'Anurag Mishra', jobTitle: 'Team Leader and Meta Ads Specialist',
      image: siteUrl + '/images/team/anurag-mishra-studio.webp',
      worksFor: { '@id': siteUrl + '/#organization' }, url: siteUrl + '/about/', sameAs:['https://github.com/Anurag94507','https://www.linkedin.com/in/anurag-mishra-21b87b244/']
    }
  ]
};

export default function HomePage() {
  return (
    <div className="v2-page xp-page v41-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <XpNav />
      <main id="main">
        <PremiumHero />

        <DemoRail />
        <section className="v41-intro" aria-labelledby="v41-intro-title">
          <div className="xp-shell v41-intro-grid">
            <h2 id="v41-intro-title">
              One studio.
              <br />
              <em>Three growth engines.</em>
            </h2>
            <div>
              <p>
                From a local store to a growing institution, we bring design, development and marketing together. Start with a free consultation, see a working industry demo, and choose the right solution for your business.
              </p>
              <a href="/about/" className="v41-link">More about ScaleKit <span aria-hidden="true">↗</span></a>
            </div>
          </div>
        </section>

        <section id="work" className="v41-featured" aria-labelledby="v41-featured-title">
          <div className="xp-shell">
            <div className="v41-section-head">
              <h2 id="v41-featured-title">Experience a <em>business demo.</em></h2>
              <a href="/demos/" className="v41-link">Explore all demos <span aria-hidden="true">↗</span></a>
            </div>
            <div className="v41-featured-grid">
              {featured.map((demo) => (
                <a href={`/demos/${demo.slug}/`} className="v41-feature" key={demo.slug}>
                  <figure>
                    <img src={demo.image} alt={demo.alt} width="1600" height="1067" loading="lazy" decoding="async" />
                  </figure>
                  <span className="v41-tag">{demo.tag}</span>
                  <h3>{demo.brand} — {demo.title}</h3>
                  <p>{demo.body}</p>
                  <strong>Open the live demo <span aria-hidden="true">↗</span></strong>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="v41-services" aria-labelledby="v41-services-title">
          <div className="xp-shell">
            <div className="v41-section-head">
              <h2 id="v41-services-title">What we <em>do.</em></h2>
              <a href="/services/" className="v41-link v41-link--light">All services <span aria-hidden="true">↗</span></a>
            </div>
            <ul className="v41-service-list">
              {serviceLinks.map((service, index) => (
                <li key={service.href}>
                  <a href={service.href}>
                    <span className="v41-service-num">0{index + 1}</span>
                    <strong>{service.name}</strong>
                    <span className="v41-service-body">{service.body}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <ProjectPortfolio compact />

        <section className="sk-local-coverage" aria-labelledby="sk-quality-local-title">
          <div className="xp-shell sk-local-grid">
            <div>
              <p className="sk-local-kicker"><span aria-hidden="true" /> Uttar Pradesh &amp; beyond</p>
              <h2 id="sk-quality-local-title">Local understanding.<br/><em>Digital reach.</em></h2>
              <p>Working with businesses across Uttar Pradesh, from neighbourhood stores to growing institutions. Online consultations available statewide.</p>
              <a href="/contact/" className="v41-link">Talk to our team <span aria-hidden="true">↗</span></a>
            </div>
            <div className="sk-local-panel">
              <p className="sk-local-label">Explore our service areas</p>
              <ul className="sk-local-chips">{locationPages.map((page,i)=><li key={page.slug} style={{animationDelay: `${i*90}ms`}}><a href={`/locations/${page.slug}/`}>{page.name}{page.slug === 'mirzapur' ? ' · Chunar' : ''} <span aria-hidden="true">↗</span></a></li>)}</ul>
              <details className="sk-local-details"><summary>More districts across Uttar Pradesh <span>↘</span></summary><ul>{uttarPradeshDistricts.filter(name=>!locationPages.some(page=>page.name===name)).map(name=><li key={name}>{name}</li>)}</ul></details>
              <p className="sk-local-label sk-local-industries">Explore solutions by industry</p>
              <div className="sk-local-niches">{solutionPages.map(page=><a href={`/solutions/${page.slug}/`} key={page.slug}>{page.name} <span aria-hidden="true">↗</span></a>)}</div>
            </div>
          </div>
        </section>

        <section className="sk-local-trust" aria-label="Client stories and project estimates">
          <div className="xp-shell"><div><h2>See the work. Plan your budget.</h2><p>Explore client project stories, then get a project-specific estimate after a free consultation.</p></div><div><a href="/testimonials/" className="v41-link">Client stories ↗</a><a href="/project-planner/" className="xp-btn xp-btn--blue">Get a project estimate ↗</a></div></div>
        </section>

        <section className="v41-team" aria-labelledby="v41-team-title">
          <div className="xp-shell v41-team-grid">
            <figure className="v41-team-photo">
              <picture>
                <source srcSet="/images/team/anurag-mishra-studio.avif" type="image/avif" />
                <img
                  src={featuredMember.photo ?? '/images/team/anurag-mishra-studio.webp'}
                  alt={featuredMember.photoAlt}
                  width={featuredMember.photoWidth}
                  height={featuredMember.photoHeight}
                  loading="lazy"
                  decoding="async"
                />
              </picture>
            </figure>
            <div>
              <p className="v41-eyebrow v41-eyebrow--dark">The people</p>
              <h2 id="v41-team-title">A small team. <em>Senior hands.</em></h2>
              <p>
                You speak to the people who do the work. Anurag leads the studio and runs performance
                marketing. Kartikey builds the web. The supporting team keeps delivery moving.
              </p>
              <a href="/about/" className="v41-link">Meet the team <span aria-hidden="true">↗</span></a>
            </div>
          </div>
        </section>

        <section className="v41-contact" id="contact" aria-labelledby="v41-contact-title">
          <div className="xp-shell v41-contact-grid">
            <div>
              <p className="v41-eyebrow v41-eyebrow--light">Start a conversation</p>
              <h2 id="v41-contact-title">Tell us what you want <em>to grow.</em></h2>
              <p>
                Two fields is enough. We will call you back, understand the business, and suggest the
                smallest useful next step.
              </p>
              <a href="/project-planner/" className="v41-link v41-link--light">
                Prefer to plan it yourself? Open the project planner <span aria-hidden="true">↗</span>
              </a>
            </div>
            <div className="v41-contact-card">
              <ConsultationForm source="homepage" contextHeading="Tell us what you want to grow." />
            </div>
          </div>
        </section>
      </main>
      <XpFooter />
    </div>
  );
}
