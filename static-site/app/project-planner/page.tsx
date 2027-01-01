import { withSiteSocial } from '@/lib/site-social-metadata';
import type { Metadata } from 'next';
import XpNav from '@/components/experience/XpNav';
import XpFooter from '@/components/experience/XpFooter';
import ConsultationForm from '@/components/experience/ConsultationForm';
import PlannerStory from '@/components/experience/PlannerStory';
import CostEstimator from '@/components/experience/CostEstimator';
import '../contact/contact.css';
import '../home-3.css';

export const metadata: Metadata = withSiteSocial({
  title: 'Project planner — shape your scope',
  description:
    'A simple, optional project planner from ScaleKit. Choose the work you need, create a project brief and request a callback.',
  alternates: { canonical: '/project-planner/' }
}, '/project-planner/');

export default function ProjectPlannerPage() {
  return (
    <div className="v2-page xp-page v41-page sk45-planner" id="top">
      <XpNav />
      <main id="main">
        <section className="v41-page-hero v41-planner-hero" aria-labelledby="v41-planner-title">
          <span className="v41-hero-glow" aria-hidden="true" />
          <div className="xp-shell sk45-hero-grid"><div>
            <p className="v41-eyebrow"><span className="v41-eyebrow-dot" aria-hidden="true" />Plan your digital project</p>
            <h1 id="v41-planner-title">From idea to <em>execution.</em></h1>
            <p className="v41-page-lead">
              Build a clear brief for your website, mobile app, Meta Ads or business software. Choose what matters to you, then discuss a personalised plan with our team. Nothing is sent until you request a callback.
            </p><div className="sk45-actions"><a href="#estimate" className="xp-btn xp-btn--blue">Start planning</a><a href="tel:+917800509636" className="sk45-outline">Talk to Anurag</a></div></div><figure className="sk45-planner-photo"><img src="/assets/work/office-900.webp" alt="Planning a digital project at a workspace" width="900" height="600"/><figcaption>Business goals · Feature roadmap · Personal consultation</figcaption></figure>
          </div>
        </section>
        <PlannerStory />
        <CostEstimator />
        <section className="v41-planner-next" id="contact">
          <div className="xp-shell v41-planner-next-inner">
            <div className="sk50-planner-copy"><h2>Ready to talk?</h2>
            <p>Send two fields and we will call you back. Your selected project brief will be included when you request a callback.</p><a href="tel:+917800509636">Call +91 78005 09636</a></div>
            <div className="sk45-planner-callback"><ConsultationForm source="project-planner" contextHeading="Discuss your project brief" /></div>
          </div>
        </section>
      </main>
      <XpFooter />
    </div>
  );
}
