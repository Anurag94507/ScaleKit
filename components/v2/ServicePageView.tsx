import XpNav from '@/components/experience/XpNav';
import { serviceVisuals } from '@/lib/visual-catalog';
import ServiceDemo from '@/components/v2/ServiceDemo';
import ContactV2 from '@/components/v2/ContactV2';
import XpFooter from '@/components/experience/XpFooter';
import { projects, whatsappHref } from '@/lib/content';
import type { ServicePage } from '@/lib/v2-pages';
import { serviceBySlug } from '@/lib/v2-pages';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://scalekit.in';

export default function ServicePageView({ page }: { page: ServicePage }) {
  const work = page.workSlugs
    .map((slug) => projects.find((project) => project.slug === slug))
    .filter((project): project is (typeof projects)[number] => Boolean(project));
  const related = page.related
    .map((slug) => serviceBySlug.get(slug))
    .filter((item): item is ServicePage => Boolean(item));
  const contactHref = '/contact/';

  const canonicalSlug = page.slug === 'web-development' ? 'website-development' : page.slug === 'automation' ? 'ai-business-automation' : page.slug;
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: page.name,
      serviceType: page.name,
      provider: { '@id': `${siteUrl}/#organization`, '@type': 'Organization', name: 'ScaleKit', url: siteUrl },
      areaServed: 'Worldwide',
      url: `${siteUrl}/services/${canonicalSlug}/`,
      description: page.intro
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
        <section className="v2-page-hero">
          <div className="v2-shell">
            <nav className="v2-breadcrumb" aria-label="Breadcrumb">
              <a href="/">Home</a>
              <span aria-hidden="true">/</span>
              <a href="/services/">Services</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{page.name}</span>
            </nav>

            <div className="v2-page-hero-grid">
              <div className="v2-page-hero-copy">
                <p className="v2-kicker">
                  <span className="v2-kicker-dot" aria-hidden="true" />
                  {page.name} — {page.kicker}
                </p>
                <h1 className="v2-page-title">{page.headline}</h1>
                <p className="v2-page-intro">{page.intro}</p>
                <div className="v2-hero-actions">
                  <a href={contactHref} className="v2-btn v2-btn--primary">
                    Plan my project
                    <span className="v2-btn-arrow" aria-hidden="true">↗</span>
                  </a>
                  <a href="#service-work" className="v2-btn v2-btn--ghost">
                    See concept work
                    <span className="v2-btn-arrow" aria-hidden="true">↓</span>
                  </a>
                </div>
                <p className="v2-page-proof">{page.proof}</p>
              </div>

              <aside className="v2-page-aside" aria-label="What this engagement includes">
                <figure className="sk45-detail-picture"><img src={serviceVisuals[page.slug]?.src || '/assets/work/office-900.webp'} alt={serviceVisuals[page.slug]?.alt || 'ScaleKit concept workspace'} width="800" height="440" loading="eager"/></figure>
                <div className="v2-page-aside-head">
                  <span className="v2-pill v2-pill--dark">{page.short}</span>
                  <span>At a glance</span>
                </div>
                <ul>
                  {page.deliverables.slice(0, 4).map((item) => (
                    <li key={item.title}>
                      <span aria-hidden="true">+</span>
                      {item.title}
                    </li>
                  ))}
                </ul>
                <div className="v2-page-aside-foot">
                  <span>Indicative scope, confirmed after a short call.</span>
                  {whatsappHref.startsWith('https://') ? (
                    <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                      Ask on WhatsApp ↗
                    </a>
                  ) : (
                    <a href={contactHref}>Ask a question ↗</a>
                  )}
                </div>
              </aside>
            </div>
          </div>
        </section>

        <section className="v2-band" aria-labelledby="v2-problems-title">
          <div className="v2-shell">
            <div className="v2-band-head">
              <div>
                <p className="v2-kicker">
                  <span className="v2-kicker-dot" aria-hidden="true" />
                  The real problem
                </p>
                <h2 id="v2-problems-title">What usually gets in the way.</h2>
              </div>
              <p>
                We start with the business constraint, not a list of deliverables. These are the
                patterns we design around.
              </p>
            </div>
            <div className="v2-problem-grid">
              {page.problems.map((problem, index) => (
                <article key={problem.title}>
                  <span>0{index + 1}</span>
                  <h3>{problem.title}</h3>
                  <p>{problem.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="v2-band v2-band--paper" aria-labelledby="v2-deliverables-title">
          <div className="v2-shell">
            <div className="v2-band-head">
              <div>
                <p className="v2-kicker">
                  <span className="v2-kicker-dot" aria-hidden="true" />
                  What you get
                </p>
                <h2 id="v2-deliverables-title">The work, in plain terms.</h2>
              </div>
              <p>Every engagement is scoped in writing. These are the parts we can own end to end.</p>
            </div>
            <div className="v2-deliverable-grid">
              {page.deliverables.map((item, index) => (
                <article key={item.title}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <ServiceDemo demo={page.demo} />

        <section className="v2-band" aria-labelledby="v2-process-title">
          <div className="v2-shell">
            <div className="v2-band-head">
              <div>
                <p className="v2-kicker">
                  <span className="v2-kicker-dot" aria-hidden="true" />
                  How we work
                </p>
                <h2 id="v2-process-title">Calm, visible progress.</h2>
              </div>
              <p>No black box. Clear decisions, senior hands and a written next step at every stage.</p>
            </div>
            <ol className="v2-page-process">
              {page.process.map((step, index) => (
                <li key={step.title}>
                  <span>0{index + 1}</span>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="v2-band v2-band--dark" id="service-work" aria-labelledby="v2-work-title">
          <div className="v2-shell">
            <div className="v2-band-head">
              <div>
                <p className="v2-kicker v2-kicker--light">
                  <span className="v2-kicker-dot" aria-hidden="true" />
                  Relevant concepts
                </p>
                <h2 id="v2-work-title">How this thinking looks.</h2>
              </div>
              <p>
                Self-initiated concept projects that show the craft and the decisions. They are
                labelled concepts, not client engagements.
              </p>
            </div>
            <div className="v2-page-work">
              {work.map((project) => (
                <article key={project.slug}>
                  <img src={project.image} alt={project.alt} width="1400" height="1050" loading="lazy" />
                  <div>
                    <span className="v2-pill v2-pill--dark">Concept · {project.year}</span>
                    <h3>{project.name}</h3>
                    <p>{project.summary}</p>
                    <small>{project.scope}</small>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="v2-band v2-band--paper" aria-labelledby="v2-faq-title">
          <div className="v2-shell v2-faq-layout">
            <div>
              <p className="v2-kicker">
                <span className="v2-kicker-dot" aria-hidden="true" />
                Honest answers
              </p>
              <h2 id="v2-faq-title">Questions worth asking.</h2>
              <p className="v2-faq-note">
                If your question is not here, ask it directly. We will give you a straight answer,
                even when it is not the one you hoped for.
              </p>
              <a href={contactHref} className="v2-text-link">
                Start a conversation ↗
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

        {related.length ? (
          <section className="v2-band" aria-labelledby="v2-related-title">
            <div className="v2-shell">
              <div className="v2-band-head">
                <div>
                  <p className="v2-kicker">
                    <span className="v2-kicker-dot" aria-hidden="true" />
                    Often connected
                  </p>
                  <h2 id="v2-related-title">A joined-up next step.</h2>
                </div>
                <a href="/services/" className="v2-text-link">
                  All services ↗
                </a>
              </div>
              <div className="v2-related-grid">
                {related.map((item) => (
                  <a key={item.slug} href={`/services/${item.slug}/`}>
                    <span>{item.number}</span>
                    <strong>{item.name}</strong>
                    <p>{item.proof}</p>
                    <em aria-hidden="true">↗</em>
                  </a>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <ContactV2 />
      </main>
      <XpFooter />

    </div>
  );
}
