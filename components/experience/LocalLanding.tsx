import XpNav from './XpNav';
import XpFooter from './XpFooter';
import type { LandingPage } from '@/lib/local-landing';
import { publicSiteUrl } from '@/lib/site-social-metadata';

export default function LocalLanding({ page, section }: { page: LandingPage; section: 'locations' | 'solutions' }) {
  const route = `/${section}/${page.slug}/`;
  const schema = {'@context':'https://schema.org','@type':'Service',name:page.title,description:page.description,url:publicSiteUrl+route,
    provider:{'@type':'Organization','@id':publicSiteUrl+'/#organization',name:'ScaleKit',url:publicSiteUrl},
    areaServed:page.district?{'@type':'AdministrativeArea',name:page.district+', Uttar Pradesh, India'}:{'@type':'Country',name:'India'}};
  return <div className="v2-page xp-page sk45-catalog sk-quality-landing" id="top">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}} />
    <XpNav />
    <main id="main">
      <section className="sk45-catalog-hero">
        <div className="xp-shell">
          <p className="sk45-kicker">{section === 'locations' ? 'Serving businesses in Uttar Pradesh' : 'Industry solutions'}</p>
          <h1>{page.title}</h1>
          <p>{page.intro}</p>
          <div className="sk45-actions"><a className="xp-btn xp-btn--blue" href="/contact/">Request a consultation</a><a className="sk45-outline" href="/project-planner/">Plan your project</a></div>
        </div>
      </section>
      <section className="sk-quality-stories">
        <div className="xp-shell">
          <h2>What we can build</h2>
          <div className="sk-quality-story-grid">{page.points.map(point=><article key={point.title}><h3>{point.title}</h3><p>{point.body}</p></article>)}</div>
          <h2>Explore relevant work</h2>
          <ul>{page.related.map(item=><li key={item.href}><a className="v41-link" href={item.href}>{item.label}</a></li>)}</ul>
          <h2>{page.question}</h2><p>{page.answer}</p>
          <p>Share your requirements for a tailored scope and quotation. <a className="v41-link" href="/contact/">Talk to ScaleKit</a>.</p>
        </div>
      </section>
    </main><XpFooter />
  </div>;
}
