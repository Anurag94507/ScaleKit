import ConsultTrigger from './ConsultTrigger';
import { consultContextFor } from '@/lib/consult-context';

const panels: Record<string, { industry: string; heading: string; items: { title: string; body: string }[] }> = {
  medinova: {
    industry: 'Pharmacy / medical store',
    heading: 'Help more local patients find your store.',
    items: [
      { title: 'Local business advertising', body: 'A Meta Ads concept for nearby searches, refill reminders and seasonal health offers.' },
      { title: 'Inventory automation', body: 'Low-stock alerts, expiry checks and a reorder list that reaches the right person.' },
      { title: 'Pharmacy CRM', body: 'Repeat customers, prescription review status and follow-up in one simple queue.' }
    ]
  },
  aurevia: {
    industry: 'Education',
    heading: 'Fill the next intake with the right students.',
    items: [
      { title: 'Admission lead campaign', body: 'Programme-specific creative and a short enquiry form that captures intent honestly.' },
      { title: 'Admission enquiry CRM', body: 'Counsellor ownership, call notes and a clear next step for every applicant.' },
      { title: 'College digital branding', body: 'A consistent identity across the website, prospectus, social and campus signage.' }
    ]
  },
  gyms: {
    industry: 'Gym and fitness',
    heading: 'Turn nearby interest into members.',
    items: [
      { title: 'Membership creative', body: 'Offer-led ad concepts for trials, couples and seasonal plans.' },
      { title: 'Trial booking funnel', body: 'A short form, instant confirmation and a reminder before the first session.' },
      { title: 'Lead management', body: 'Every trial lead has an owner, a follow-up date and a recorded outcome.' }
    ]
  },
  restaurants: {
    industry: 'Restaurant',
    heading: 'Fill tables on the quiet nights.',
    items: [
      { title: 'Food promotion ads', body: 'Menu-led creative for local reach, events and weekday offers.' },
      { title: 'Reservation automation', body: 'Confirmed bookings, reminders and a simple waitlist rule.' },
      { title: 'Customer engagement', body: 'Birthday offers and repeat-visit messages, with clear consent.' }
    ]
  },
  salons: {
    industry: 'Salon and beauty',
    heading: 'Keep the calendar full and the no-shows low.',
    items: [
      { title: 'Instagram creative', body: 'Before-and-after formats, service reels and price-led carousels.' },
      { title: 'Appointment automation', body: 'Reminders, rescheduling links and a waitlist for busy stylists.' },
      { title: 'Service promotions', body: 'Bundles and off-peak offers that protect the full-price weekend.' }
    ]
  },
  'real-estate': {
    industry: 'Real estate',
    heading: 'Spend on buyers, not clicks.',
    items: [
      { title: 'Property advertising', body: 'Listing creative by area, budget and property type.' },
      { title: 'Lead qualification', body: 'Budget, timeline and intent asked early, before a site visit is booked.' },
      { title: 'Property CRM', body: 'Owner, follow-up and viewing history for every enquiry.' }
    ]
  },
  ecommerce: {
    industry: 'E-commerce',
    heading: 'Recover the carts you already paid for.',
    items: [
      { title: 'Product advertising', body: 'Catalogue and collection creative built around real buying questions.' },
      { title: 'Sales dashboard', body: 'Orders, revenue and stock in one view your team can act on.' },
      { title: 'Cart recovery workflow', body: 'A polite reminder sequence with a clear opt-out and no fake urgency.' }
    ]
  },
  education: {
    industry: 'Education',
    heading: 'Make the next course easy to choose.',
    items: [
      { title: 'Course campaign', body: 'Programme creative matched to the outcome a learner wants.' },
      { title: 'Enrolment CRM', body: 'Enquiry owner, call notes and a clear next step.' },
      { title: 'Course branding', body: 'A consistent identity across the catalogue and social.' }
    ]
  }
};

export default function DemoIndustryPanel({ slug }: { slug: string }) {
  const panel = panels[slug];
  if (!panel) return null;
  const context = consultContextFor(`/demos/${slug}`);
  return (
    <section className="demo-services" aria-labelledby={`demo-services-${slug}`}>
      <div className="demo-services-inner">
        <div className="demo-services-head">
          <p>ScaleKit services for this industry</p>
          <h2 id={`demo-services-${slug}`}>{panel.heading}</h2>
        </div>
        <div className="demo-services-grid">
          {panel.items.map((item, index) => (
            <article key={item.title}>
              <span>0{index + 1}</span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
        <ConsultTrigger
          label="Request a callback for this industry"
          className="xp-btn xp-btn--blue"
          context={{ ...context, industry: panel.industry, heading: panel.heading }}
        />
        <p className="demo-services-note">
          Concept services shown inside a ScaleKit frame, not inside the business interface above.
          Nothing here is connected to a live advertising account.
        </p>
      </div>
    </section>
  );
}
