import type { Metadata } from 'next';
import XpNav from '@/components/experience/XpNav';
import XpFooter from '@/components/experience/XpFooter';
import { locationPages, solutionPages, uttarPradeshDistricts } from '@/lib/local-landing';
import { withSiteSocial } from '@/lib/site-social-metadata';
import '../v41.css';

export const metadata: Metadata = withSiteSocial({
  title: 'Service areas in Uttar Pradesh',
  description: 'Explore ScaleKit digital services across Uttar Pradesh, including Ayodhya, Sultanpur, Fatehpur, Pratapgarh, Mirzapur and Chunar, and Sonbhadra.',
  alternates: { canonical: '/locations/' }
}, '/locations/');

export default function LocationsIndex() {
  return <div className="v2-page xp-page v41-page" id="top"><XpNav/><main id="main">
        <section className="sk-local-coverage" aria-labelledby="sk-quality-local-title" style={{paddingTop:"clamp(110px,12vw,152px)"}}>
          <div className="xp-shell sk-local-grid">
            <div>
              <p className="sk-local-kicker"><span aria-hidden="true" /> Uttar Pradesh &amp; beyond</p>
              <h1 id="sk-quality-local-title" className="sk-local-title">Service areas in <em>Uttar Pradesh.</em></h1>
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

  </main><XpFooter/></div>;
}
