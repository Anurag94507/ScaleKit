import { withSiteSocial } from '@/lib/site-social-metadata';
import type { Metadata } from 'next';
import XpNav from '@/components/experience/XpNav';
import XpFooter from '@/components/experience/XpFooter';
import AirportProductPreview from '@/components/experience/AirportProductPreview';
import { LaheriVisual } from '@/components/experience/ProjectPortfolio';

export const metadata:Metadata=withSiteSocial({title:'Client Stories & Testimonials',description:'Explore ScaleKit’s real project stories and digital growth ideas for Indian businesses.',alternates:{canonical:'/testimonials/'}}, '/testimonials/');

const ideaVisuals=['/assets/demos/ecommerce/store.jpg','/assets/demos/pharmacy/hero.jpg','/assets/demos/university/hero.jpg','/assets/demos/gym/hero.jpg','/assets/demos/real-estate/hero.jpg','/assets/demos/restaurant/hero.jpg','/assets/work/aura-900.webp','/assets/work/office-900.webp','/assets/work/dash-900.webp','/assets/demos/ecommerce/hero.jpg','/assets/work/hotel-900.webp','/assets/work/dash-900.webp'];
const ideaGoals=['Bring your clothing collections online with a mobile-first catalogue and a direct enquiry path.','Connect product discovery, inventory, billing and order management in one practical system.','Give students and parents a clear path from programme discovery to application and admission.','Make your gym experience memorable while turning interest into trial bookings.','Showcase properties and organise buyer enquiries with landing pages and Meta Ads.','Make menus, location and reservations effortless to discover on a phone.','Let customers choose services and request appointments conveniently.','Organise leads and follow-up in one place so your team can respond promptly.','Present products and manufacturing capabilities clearly to potential B2B buyers.','Connect campaigns, product pages and checkout into a measurable customer journey.','Show packages and experiences with a clear enquiry path to help travellers plan.','Simplify stock, billing and everyday operations with easy-to-learn software.'];
const ideaLinks=['/industries/retail/','/industries/healthcare/','/industries/education/','/services/website-development/','/industries/real-estate/','/industries/restaurants/','/services/website-development/','/services/lead-generation/','/services/custom-software/','/services/ecommerce-development/','/industries/hospitality/','/services/custom-software/'];
const businessIdeas=[
 {sector:'Retail & fashion',initials:'RF',title:'A catalogue that feels like our shop',tag:'Website & e-commerce'},
 {sector:'Pharmacy',initials:'PH',title:'Everything in one place',tag:'Business software'},
 {sector:'Education',initials:'ED',title:'A smoother admission journey',tag:'Website & admissions'},
 {sector:'Fitness & wellness',initials:'FW',title:'An experience worth visiting',tag:'Website & leads'},
 {sector:'Real estate',initials:'RE',title:'Better-quality enquiries',tag:'Meta Ads & leads'},
 {sector:'Food & hospitality',initials:'FH',title:'A digital front door',tag:'Website development'},
 {sector:'Beauty & salon',initials:'BS',title:'Bookings without the back-and-forth',tag:'Booking automation'},
 {sector:'Local service',initials:'LS',title:'Leads we can actually follow up',tag:'CRM & lead generation'},
 {sector:'Manufacturing',initials:'MF',title:'Show our capabilities clearly',tag:'B2B website'},
 {sector:'Direct-to-consumer',initials:'DC',title:'A better path from ad to purchase',tag:'E-commerce & Meta Ads'},
 {sector:'Travel & tourism',initials:'TT',title:'Help travellers plan with confidence',tag:'Web development'},
 {sector:'Cooperative & SHG',initials:'SH',title:'Simple tools for everyday operations',tag:'Inventory & POS'}
];

export default function Testimonials(){
 return <div className="v2-page xp-page sk45-catalog sk48-reviews" id="top"><XpNav/><main id="main">
  <section className="sk48-review-hero"><div className="xp-shell sk48-review-hero-grid"><div>
   <p className="sk45-kicker">Client stories &amp; testimonials</p><h1>Good work.<br/><em>Built on trust.</em></h1>
   <p>See our selected project stories and discover practical ways to grow your business with websites, mobile apps, Meta Ads and connected software.</p>
   <div className="sk45-actions"><a href="#client-stories" className="xp-btn xp-btn--blue">Explore client stories</a><a href="/contact/" className="sk45-outline">Talk to our team</a></div>
  </div><div className="sk48-hero-proof"><div className="sk48-proof-image"><img src="/images/team/anurag-mishra-studio.webp" alt="Anurag Mishra, ScaleKit team leader" width="960" height="1200" fetchPriority="high"/></div><div className="sk48-proof-copy"><span>YOUR DIGITAL GROWTH PARTNER</span><h2>Direct conversations.<br/>Clear solutions.</h2><p>Anurag Mishra<br/><small>Team leader &amp; Meta Ads specialist</small></p><a href="/about/">Meet our team</a></div></div></div></section>
  <section className="sk48-story-section" id="client-stories"><div className="xp-shell">
   <div className="sk45-section-head"><div><p className="sk45-kicker">Selected project stories</p><h2>Real projects. <em>Real business needs.</em></h2></div><p>Discover the projects behind our approach to retail, billing and digital operations.</p></div>
   <div className="sk48-story-grid">
    <article className="sk48-story-card"><div className="sk48-story-visual"><AirportProductPreview/></div><div className="sk48-story-copy"><span className="sk48-story-kind">Software development · Ayodhya</span><h3>Ayodhya Airport — SHG</h3><p>Billing and inventory software developed for women-led Self Help Groups. A connected workflow for stock, barcode scanning and invoices.</p><div className="sk48-story-bottom"><span>Project interface • Sample data</span><a href="/work/ayodhya-airport-shg-inventory/" className="sk46-project-link">View case study</a></div></div></article>
    <article className="sk48-story-card"><div className="sk48-story-visual"><LaheriVisual/></div><div className="sk48-story-copy"><span className="sk48-story-kind">Retail &amp; e-commerce · Sultanpur</span><h3>Laheri Collection</h3><p>A digital storefront and retail management project for the clothing business in Dariyapur, supporting catalogue discovery and customer operations.</p><div className="sk48-story-bottom"><span>Original project imagery</span><a href="/work/laheri-collection/" className="sk46-project-link">View case study</a></div></div></article>
   </div>

  </div></section>
  <section className="sk48-review-section" id="review-examples"><div className="xp-shell">
    <div className="sk45-section-head"><div><p className="sk45-kicker">Growth inspiration</p><h2>Ideas to move <em>your business forward.</em></h2></div><p>Explore practical digital goals for 12 industries, and the solutions ScaleKit can build around them.</p></div>
    <div className="sk48-review-grid">{businessIdeas.map((r,i)=><article className="sk48-review-card" key={r.sector}>
      <img className="sk49-idea-image" src={ideaVisuals[i]} alt={`${r.sector} concept`} width="720" height="400" loading="lazy"/><div className="sk49-idea-body"><div className="sk48-review-top"><span className="sk48-review-industry">{r.tag}</span><span className="sk48-review-label">Business goal</span></div><h3>{r.title}</h3><p>{ideaGoals[i]}</p><div className="sk48-review-person"><span className="sk48-review-avatar" aria-hidden="true">{r.initials}</span><div><strong>{r.sector}</strong><small>Explore the opportunity</small></div><a className="sk49-idea-link" href={ideaLinks[i]}>Explore ↗</a></div></div>
     </article>)}</div>
  </div></section>
  <section className="sk48-trust-strip"><div className="xp-shell"><div><strong>Business-first approach</strong><span>Solutions around your workflow</span></div><div><strong>Working demonstrations</strong><span>Explore before you decide</span></div><div><strong>Clear project scope</strong><span>Understand what you receive</span></div><div><strong>Direct team access</strong><span>Discuss your goals with us</span></div></div></section>
  <section className="sk45-compact-call"><div className="xp-shell"><div><h2>Your business could be the next story.</h2><p>Tell us what you want to improve. Start with a free consultation.</p></div><a className="xp-btn xp-btn--blue" href="/contact/">Book a free consultation</a></div></section>
 </main><XpFooter/></div>
}
