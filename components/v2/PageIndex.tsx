import XpNav from '@/components/experience/XpNav';
import XpFooter from '@/components/experience/XpFooter';
import { industryPages, servicePages } from '@/lib/v2-pages';
import { industryVisuals, serviceVisuals } from '@/lib/visual-catalog';

const serviceOrder=['website-development','mobile-app-development','meta-ads','ecommerce-development','custom-software','ai-business-automation','lead-generation','social-media-marketing','google-ads','seo'];
export default function PageIndex({kind}:{kind:'services'|'industries'}) {
 const services=kind==='services';
 const items=services?[...servicePages].sort((a,b)=>serviceOrder.indexOf(a.slug)-serviceOrder.indexOf(b.slug)).map(p=>({slug:p.slug,name:p.name,kicker:p.kicker,intro:p.intro,details:p.deliverables.slice(0,3).map(d=>d.title),href:'/services/'+p.slug,visual:serviceVisuals[p.slug]})):industryPages.map(p=>({slug:p.slug,name:p.name,kicker:p.kicker,intro:p.intro,details:p.offers.slice(0,3).map(d=>d.title),href:'/industries/'+p.slug,visual:industryVisuals[p.slug]}));
 return <div className="v2-page xp-page sk45-catalog" id="top"><XpNav/><main id="main">
  <section className="sk45-catalog-hero">
   <div className="xp-shell sk45-hero-grid">
    <div><p className="sk45-kicker">{services?'Development · Marketing · Automation':'Industry-specific digital solutions'}</p>
    <h1>{services?<>Build smarter.<br/><em>Grow faster.</em></>:<>Built around <em>your business.</em></>}</h1>
    <p>{services?'From your first website to a connected business platform, we design, build and market the systems that turn visitors into customers.':'Explore tailored digital platforms for your industry, from pharmacy and higher education to retail and hospitality.'}</p>
    <div className="sk45-actions"><a href="#catalog" className="xp-btn xp-btn--blue">{services?'Explore services':'Explore industries'}</a><a href="/project-planner/" className="sk45-outline">Plan my project</a></div></div>
    <div className="sk45-hero-collage"><img src={services?'/assets/demos/shots/medinova-desktop.webp':'/assets/demos/pharmacy/hero.jpg'} alt={services?'MediNova storefront concept':'Pharmacy concept'} width="800" height="520"/><img src={services?'/assets/demos/shots/aurevia-mobile.webp':'/assets/demos/university/hero.jpg'} alt={services?'Mobile education interface':'University campus'} width="400" height="520"/><div><b>{services?'Design → Development → Growth':'Explore live experiences'}</b><span>Original ScaleKit concept work</span></div></div>
   </div>
  </section>
  <section className="sk45-catalog-section" id="catalog"><div className="xp-shell">
   <div className="sk45-section-head"><div><p className="sk45-kicker">{services?'Our capabilities':'Solutions by industry'}</p><h2>{services?'Find the right expertise.':'Find your industry.'}</h2></div><p>{services?'Explore the deliverables, business benefits and approach for each service.':'Every industry has a different customer journey. See how we design around yours.'}</p></div>
   <div className="sk45-card-grid">{items.map(i=><article key={i.slug} className="sk45-catalog-card"><a href={i.href} className="sk45-card-image" aria-label={`Explore ${i.name}`}><img src={i.visual.src} alt={i.visual.alt} loading="lazy" width="720" height="440"/>{services&&<span className="sk49-service-image-label">{i.name} <b aria-hidden="true">↗</b></span>}</a><div className="sk45-card-body"><span>{i.kicker}</span><h3><a href={i.href}>{i.name}</a></h3><p>{i.intro}</p><ul className="sk49-card-deliverables">{i.details.map(d=><li key={d}>{d}</li>)}</ul><div className="sk45-card-links"><a href={i.href}>{services?'View service details':'Explore solution'} ↗</a>{!services&&<a href={'/demos/'+i.visual.demo}>Live example</a>}</div></div></article>)}</div>
  </div></section>
  <section className="sk45-compact-call"><div className="xp-shell"><div><h2>Let&apos;s plan your next step.</h2><p>Talk directly to Anurag, or build a personalised project brief.</p></div><a href="tel:+917800509636" className="xp-btn xp-btn--blue">Call +91 78005 09636</a><a href="/project-planner/" className="sk45-outline">Project planner</a></div></section>
 </main><XpFooter/></div>;
}
