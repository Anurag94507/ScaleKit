import ConsultTrigger from './ConsultTrigger';
import { demoSlugs } from '@/lib/demo-catalog';

/**
 * Compact 4.1 hero. One short headline, two actions and one real product
 * screenshot. No WebGL, no animation library, no extra first-screen weight.
 */
export default function PremiumHero() {
  return (
    <section className="v41-hero" id="top" aria-labelledby="v41-hero-title">
      <span className="v41-hero-glow" aria-hidden="true" />
      <span className="v41-hero-grid-lines" aria-hidden="true" />

      <div className="xp-shell v41-hero-grid">
        <div className="v41-hero-copy">
          <p className="v41-eyebrow">
            <span className="v41-eyebrow-dot" aria-hidden="true" />
            Digital growth &amp; technology studio
          </p>

          <h1 id="v41-hero-title">
            Websites, apps &amp; Meta Ads.
            <br />
            <em>Built for growth.</em>
          </h1>

          <p className="v41-hero-lead">
            ScaleKit is a digital growth studio. We design and develop your website or mobile app, launch Meta Ads campaigns, and connect the systems that help turn enquiries into customers.
          </p>

          <div className="sk-hero-services">
            <a href="/services/website-development/">01 <b>Websites</b><small>Business sites, stores &amp; ERP</small></a>
            <a href="/services/mobile-app-development/">02 <b>Mobile apps</b><small>Android, iOS &amp; portals</small></a>
            <a href="/services/meta-ads/">03 <b>Meta Ads</b><small>Creatives, leads &amp; reporting</small></a>
          </div>
          <div className="v41-hero-actions">
            <a href="#work" className="xp-btn xp-btn--blue v41-btn-lg">
              <span>See Our Work</span>
              <span className="xp-btn-icon" aria-hidden="true">↗</span>
            </a>
            <ConsultTrigger label="Talk to Anurag" className="xp-btn xp-btn--glass v41-btn-lg" />
          </div>

          <p className="v41-hero-note">India · Working worldwide · No obligation</p>
        </div>

        <div className="v41-hero-stage">
          <figure className="v41-browser">
            <div className="v41-browser-bar" aria-hidden="true">
              <span><i /><i /><i /></span>
              <span className="v41-browser-url">scalekit.in/demos/medinova</span>
              <span className="v41-live"><i />live demo</span>
            </div>
            <img
              src="/assets/demos/shots/medinova-desktop.webp"
              alt="MediNova pharmacy storefront demo with a medicine catalogue and prescription review"
              width="1600"
              height="1067"
              fetchPriority="high"
              loading="eager"
            />
            <figcaption>
              <span>Flagship 01 — healthcare</span>
              <strong>MediNova Pharmacy OS</strong>
            </figcaption>
          </figure>

          <figure className="v41-phone">
            <img
              src="/assets/demos/shots/aurevia-mobile-360.webp"
              alt="Aurevia university website on a phone"
              width="390"
              height="844"
              loading="lazy"
              decoding="async"
            />
          </figure>

          <a href="/demos/" className="v41-stage-link">
            <span aria-hidden="true">{String(demoSlugs.length).padStart(2, '0')}</span>
            <span><strong>Live industry platforms</strong><small>Open the experience centre</small></span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}
