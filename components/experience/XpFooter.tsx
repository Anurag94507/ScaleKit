import { studioEmail, whatsappHref } from '@/lib/content';
import { servicePages } from '@/lib/v2-pages';

import BrandMark from './BrandMark';

const explore = [
  { label: 'About', href: '/about/' },
  { label: 'Live demos', href: '/demos/' },
  { label: 'Services', href: '/services/' },
  { label: 'Project planner', href: '/project-planner/' },
  { label: 'Client stories', href: '/testimonials/' },
  { label: 'Service areas', href: '/locations/' },
  { label: 'Contact', href: '/contact/' }
];

export default function XpFooter() {
  const year = new Date().getFullYear();
  const hasWhatsApp = whatsappHref.startsWith('https://');

  return (
    <footer className="xp-footer" data-nav-theme="dark">
      <div className="xp-shell">
        <div className="xp-footer-cta">
          <p className="xp-kicker xp-kicker--light">
            <span className="xp-dot" aria-hidden="true" />
            Have something in mind?
          </p>
          <h2 className="xp-footer-title">Let&apos;s build <em>what&apos;s next.</em></h2>
          <div className="xp-footer-cta-row">
            <a href={`mailto:${studioEmail}`} className="xp-footer-mail">
              <span>{studioEmail}</span>
              <span aria-hidden="true">↗</span>
            </a>
            <a href="tel:+917800509636" className="sk45-footer-phone">Call +91 78005 09636</a><a href="/contact/" className="xp-btn xp-btn--blue">
              <span>Start My Project</span>
              <span className="xp-btn-icon" aria-hidden="true">
                ↗
              </span>
            </a>
          </div>
        </div>

        <div className="xp-footer-grid">
          <div className="xp-footer-brand">
            <a href="/" className="xp-brand xp-brand--footer" aria-label="ScaleKit home">
              <BrandMark /><span className="xp-brand-word">ScaleK<span className="sk-it">it</span></span>
              <span className="xp-brand-dot" aria-hidden="true">
                .
              </span>
            </a>
            <p>
              Website development, mobile apps and Meta Ads — one digital growth team.
            </p>
            <span className="xp-footer-loc">India · Working worldwide</span><a href={`mailto:${studioEmail}`}>{studioEmail}</a><a href="tel:+917800509636">+91 78005 09636</a>
          </div>

          <div className="xp-footer-col">
            <span className="xp-footer-col-title">Explore</span>
            {explore.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </div>

          <div className="xp-footer-col">
            <span className="xp-footer-col-title">Disciplines</span>
            {servicePages.filter(s=>['website-development','mobile-app-development','meta-ads','ecommerce-development','custom-software','ai-business-automation'].includes(s.slug)).map((service) => (
              <a key={service.slug} href={`/services/${service.slug}/`}>
                {service.name}
              </a>
            ))}
          </div>

          <div className="xp-footer-col">
            <span className="xp-footer-col-title">Elsewhere</span>
            <a href="/industries/">Industries</a>
            <a href="/demos/">All demos</a>
            {hasWhatsApp ? (
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                WhatsApp ↗
              </a>
            ) : (
              <a href="/project-planner/">Project planner ↗</a>
            )}
            <a href="https://www.facebook.com/1595314890324381" target="_blank" rel="noopener noreferrer">Facebook</a>
            <a href="https://www.instagram.com/scalekit.in/" target="_blank" rel="noopener noreferrer">Instagram</a>
            <a href="https://www.youtube.com/@ScaleKitIndia" target="_blank" rel="noopener noreferrer">YouTube</a>
            <a href="https://www.linkedin.com/in/anurag-mishra-21b87b244/" target="_blank" rel="noopener noreferrer">Connect with Anurag on LinkedIn</a>
            <a href="/privacy/">Privacy notice</a>
          </div>
        </div>

        <div className="sk49-footer-search"><div><strong>Explore our solutions</strong><p>Digital growth services for Indian businesses</p></div><div className="sk49-footer-search-links">{[
          ['Website development in India','/services/website-development/'], ['Mobile app development','/services/mobile-app-development/'], ['Facebook & Instagram Ads','/services/meta-ads/'], ['Lead generation services','/services/lead-generation/'], ['E-commerce website development','/services/ecommerce-development/'], ['Custom billing & inventory software','/services/custom-software/'], ['AI & business automation','/services/ai-business-automation/'], ['SEO services','/services/seo/'], ['Pharmacy website & POS','/industries/healthcare/'], ['College website & ERP','/industries/education/'], ['Retail digital solutions','/industries/retail/']
        ].map(([label,href])=><a key={label} href={href}>{label}</a>)}</div></div>
        <div className="xp-footer-bottom">
          <span>© {year} ScaleKit. All rights reserved.</span>
          <span>Built with care by ScaleKit · India</span>
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
