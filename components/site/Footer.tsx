import { navLinks, services, studioEmail, whatsappHref } from '@/lib/content';

export default function Footer() {
  const year = new Date().getFullYear();
  const hasWhatsApp = whatsappHref.startsWith('https://');

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <a href="#top" className="brand brand--footer" aria-label="Scalekit home">
              <span className="brand-mark" aria-hidden="true">
                <span>s</span>
              </span>
              <span className="brand-word">scalekit</span>
              <span className="brand-dot" aria-hidden="true">
                .
              </span>
            </a>
            <p>
              An independent digital growth studio.
              <br />
              Designed to be felt. Built to perform.
            </p>
          </div>

          <div className="footer-cols">
            <div className="footer-col">
              <span className="footer-col-title">Explore</span>
              {navLinks.map((link) => (
                <a key={link.href} href={link.href}>
                  {link.label}
                </a>
              ))}
            </div>
            <div className="footer-col">
              <span className="footer-col-title">Practice</span>
              {services.slice(0, 5).map((service) => (
                <a key={service.id} href="#services">
                  {service.short}
                </a>
              ))}
            </div>
            <div className="footer-col">
              <span className="footer-col-title">Start a conversation</span>
              <a href={`mailto:${studioEmail}`}>{studioEmail}</a>
              {hasWhatsApp ? (
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                  WhatsApp ↗
                </a>
              ) : (
                <a href="#contact">Project brief ↗</a>
              )}
              <span className="footer-location">India · Working worldwide</span>
              <a href="/privacy">Privacy notice</a>
            </div>
          </div>
        </div>

        <div className="footer-wordmark display" aria-hidden="true">
          scalekit<span>.</span>
        </div>

        <div className="footer-bottom">
          <span>© {year} Scalekit. All rights reserved.</span>
          <span className="footer-bottom-mid">Concept projects are labelled. Real results are never invented.</span>
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
