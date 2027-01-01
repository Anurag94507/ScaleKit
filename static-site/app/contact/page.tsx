import { withSiteSocial } from '@/lib/site-social-metadata';
import type { Metadata } from 'next';
import XpNav from '@/components/experience/XpNav';
import XpFooter from '@/components/experience/XpFooter';
import ConsultationForm from '@/components/experience/ConsultationForm';
import { studioEmail, ownerEmail, whatsappHref } from '@/lib/content';
import './contact.css';

export const metadata: Metadata = withSiteSocial({
  title: 'Contact ScaleKit — request a callback',
  description:
    'Request a callback from ScaleKit. Share your name and phone number, and Anurag will call you back about your website, marketing or automation project.',
  alternates: { canonical: '/contact/' }
}, '/contact/');

export default function ContactPage() {
  return (
    <div className="v2-page xp-page v41-page">
      <XpNav />
      <main id="main">
        <section className="v41-page-hero" aria-labelledby="v41-contact-title">
          <span className="v41-hero-glow" aria-hidden="true" />
          <div className="xp-shell v41-page-hero-grid">
            <div>
              <p className="v41-eyebrow"><span className="v41-eyebrow-dot" aria-hidden="true" />Contact</p>
              <h1 id="v41-contact-title">Let&apos;s talk about <em>your business.</em></h1>
              <p className="v41-page-lead">
                Two fields are enough. Leave your name and number, and Anurag or a member of the team
                will call you back. Add an email only if you prefer to write.
              </p>
              <ul className="v41-contact-facts">
                <li><strong>Email</strong><a href={`mailto:${studioEmail}`}>{studioEmail}</a></li>
                <li><strong>Direct email</strong><a href={`mailto:${ownerEmail}`}>{ownerEmail}</a></li><li><strong>Phone</strong><a href="tel:+917800509636">+91 78005 09636</a> · <a href={whatsappHref}>WhatsApp</a></li><li><strong>Studio</strong><span>India · working worldwide</span></li>
                <li><strong>Reply time</strong><span>One working day for most requests</span></li>
              </ul>
            </div>
            <div className="v41-contact-card v41-contact-card--page">
              <ConsultationForm source="contact-page" contextHeading="Tell us what you want to grow." />
              <p className="v41-form-alt">
                Prefer a detailed brief? <a href="/project-planner">Open the project planner</a>.
              </p>
            </div>
          </div>
        </section>
      </main>
      <XpFooter />
    </div>
  );
}
