import XpNav from '@/components/experience/XpNav';
import { industryVisuals } from '@/lib/visual-catalog';
import ServiceDemo from '@/components/v2/ServiceDemo';
import ContactV2 from '@/components/v2/ContactV2';
import XpFooter from '@/components/experience/XpFooter';
import { projects } from '@/lib/content';
import type { IndustryPage } from '@/lib/v2-pages';
import { serviceBySlug } from '@/lib/v2-pages';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://scalekit.in';

export default function IndustryPageView({ page }: { page: IndustryPage }) {
  const concept = projects.find((project) => project.slug === page.conceptSlug);
  const contactHref = '/contact/';

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: `${page.name} — Scalekit`,
      url: `${siteUrl}/industries/${page.slug}/`,
      description: page.intro,
      isPartOf: { '@id': `${siteUrl}/#website`, '@type': 'WebSite', name: 'ScaleKit', url: siteUrl }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: page.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer }
      }))
    }
  ];

  return (
    <div className="v2-page v2-subpage xp-page sk45-detail" id="top">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <XpNav />
      <main id="main">
        <section className="v2-page-hero v2-page-hero--industry">
          <div className="v2-shell">
            <nav className="v2-breadcrumb" aria-label="Breadcrumb">
              <a href="/">Home</a>
              <span aria-hidden="true">/</span>
              <a href="/industries/">Industries</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{page.name}</span>
            </nav>

            <div className="v2-page-hero-grid">
              <div className="v2-page-hero-copy">
                <p className="v2-kicker">
                  <span className="v2-kicker-dot" aria-hidden="true" />
                  {page.kicker}
                </p>
                <h1 className="v2-page-title">{page.headline}</h1>
                <p className="v2-page-intro">{page.intro}</p>
                <div className="v2-hero-actions">
                  <a href={contactHref} className="v2-btn v2-btn--primary">
                    Plan my project
                    <span className="v2-btn-arrow" aria-hidden="true">↗</span>
                  </a>
                  <a href="#industry-work" className="v2-btn v2-btn--ghost">
                    See the concept
                    <span className="v2-btn-arrow" aria-hidden="true">↓</span>
                  </a>
                </div>
                <p className="v2-page-proof">Built for real operations, not a generic template.</p>
              </div>

              <aside className="v2-page-aside" aria-label={`What we build for ${page.name.toLowerCase()}`}>
                <figure className="sk45-detail-picture"><img src={industryVisuals[page.slug]?.src || '/assets/work/office-900.webp'} alt={industryVisuals[page.slug]?.alt || 'ScaleKit concept workspace'} width="800" height="440" loading="eager"/></figure>
                <div className="v2-page-aside-head">
                  <span className="v2-pill v2-pill--dark">{page.name}</span>
                  <span>Focus</span>
                </div>
                <ul>
                  {page.offers.map((offer) => (
                    <li key={offer.title}>
                      <span aria-hidden="true">+</span>
                      {offer.title}
                    </li>
                  ))}
                </ul>
                <div className="v2-page-aside-foot">
                  <span>One team across brand, media and build.</span>
                  <a href="#industry-offers">See the approach ↗</a>
                </div>
              </aside>
            </div>
          </div>
        </section>

        <section className="v2-band" aria-labelledby="industry-problems-title">
          <div className="v2-shell">
            <div className="v2-band-head">
              <div>
                <p className="v2-kicker">
                  <span className="v2-kicker-dot" aria-hidden="true" />
                  Where growth leaks
                </p>
                <h2 id="industry-problems-title">The friction we usually find.</h2>
              </div>
              <p>None of these need a bigger budget first. They need a clearer path.</p>
            </div>
            <div className="v2-problem-grid">
              {page.problems.map((problem, index) => (
                <article key={problem}>
                  <span>0{index + 1}</span>
                  <p className="v2-industry-problem">{problem}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="v2-band v2-band--paper" id="industry-offers" aria-labelledby="industry-offers-title">
          <div className="v2-shell">
            <div className="v2-band-head">
              <div>
                <p className="v2-kicker">
                  <span className="v2-kicker-dot" aria-hidden="true" />
                  What we build
                </p>
                <h2 id="industry-offers-title">A joined-up system.</h2>
              </div>
              <p>Start with one piece. Add the rest only where it earns its place.</p>
            </div>
            <div className="v2-offer-grid">
              {page.offers.map((offer) => {
                const service = serviceBySlug.get(offer.serviceSlug);
                return (
                  <article key={offer.title}>
                    <h3>{offer.title}</h3>
                    <p>{offer.body}</p>
                    {service ? (
                      <a href={`/services/${service.slug}/`}>
                        {service.short} <span aria-hidden="true">↗</span>
                      </a>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {['restaurants', 'education', 'real-estate', 'ecommerce'].includes(page.slug) && (
          <section className="v2-band v2-band--paper" aria-label="Interactive demo">
            <div className="v2-shell">
              <a href={`/demos/${page.slug}/`} className="v2-btn v2-btn--primary">
                Try the interactive {page.name.toLowerCase()} demo <span aria-hidden="true">↗</span>
              </a>
            </div>
          </section>
        )}

        <ServiceDemo demo={page.demo} label={`${page.name} demonstration`} />

        {concept ? (
          <section className="v2-band v2-band--dark" id="industry-work" aria-labelledby="industry-work-title">
            <div className="v2-shell v2-concept-layout">
              <figure>
                <img src={concept.image} alt={concept.alt} width="1400" height="1050" loading="lazy" />
                <figcaption>
                  <span className="v2-pill v2-pill--dark">Concept · {concept.year}</span>
                  <span>{concept.scope}</span>
                </figcaption>
              </figure>
              <div>
                <p className="v2-kicker v2-kicker--light">
                  <span className="v2-kicker-dot" aria-hidden="true" />
                  Concept direction
                </p>
                <h2 id="industry-work-title">{concept.name}</h2>
                <p>{concept.summary}</p>
                <p className="v2-concept-disclaimer">
                  A self-initiated concept, not a client engagement. We publish real client work
                  and verified outcomes only with permission.
                </p>
                <a href="/#work" className="v2-text-link">
                  See all concepts ↗
                </a>
              </div>
            </div>
          </section>
        ) : null}

        <section className="v2-band v2-band--paper" aria-labelledby="industry-faq-title">
          <div className="v2-shell v2-faq-layout">
            <div>
              <p className="v2-kicker">
                <span className="v2-kicker-dot" aria-hidden="true" />
                Practical answers
              </p>
              <h2 id="industry-faq-title">Before we talk.</h2>
              <p className="v2-faq-note">
                We will not promise a number we cannot control. We will tell you what we can test,
                measure and improve.
              </p>
              <a href={contactHref} className="v2-text-link">
                Plan a project ↗
              </a>
            </div>
            <div className="v2-faq-list">
              {page.faqs.map((faq) => (
                <details key={faq.question}>
                  <summary>
                    {faq.question}
                    <span aria-hidden="true">+</span>
                  </summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <ContactV2 />
      </main>
      <XpFooter />

    </div>
  );
}
