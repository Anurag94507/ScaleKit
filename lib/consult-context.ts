/**
 * Context for the short callback form.
 *
 * The form infers what the visitor is looking at from the current path, so a
 * person never has to pick a service they already selected by opening a page.
 * These values travel to the server with the request and are stored on the lead.
 */

export type ConsultContext = {
  heading: string;
  service: string;
  serviceSlug: string;
  industry: string;
  demo: string;
  sourcePage: string;
};

const demos: Record<string, Omit<ConsultContext, 'sourcePage'>> = {
  medinova: {
    heading: 'Interested in a medical store website like this?',
    service: 'Medical Store Solutions',
    serviceSlug: 'web-development',
    industry: 'Pharmacy / medical store',
    demo: 'medinova'
  },
  aurevia: {
    heading: 'Build a complete digital campus for your college.',
    service: 'College Website & ERP',
    serviceSlug: 'web-development',
    industry: 'Education',
    demo: 'aurevia'
  },
  gyms: {
    heading: 'Want a gym website that fills memberships?',
    service: 'Website Development',
    serviceSlug: 'web-development',
    industry: 'Gym and fitness',
    demo: 'gyms'
  },
  restaurants: {
    heading: 'Want a restaurant site that takes bookings?',
    service: 'Website Development',
    serviceSlug: 'web-development',
    industry: 'Restaurant',
    demo: 'restaurants'
  },
  salons: {
    heading: 'Want a salon site that books appointments?',
    service: 'Website Development',
    serviceSlug: 'web-development',
    industry: 'Salon and beauty',
    demo: 'salons'
  },
  'real-estate': {
    heading: 'Want a property site that qualifies leads?',
    service: 'Website Development',
    serviceSlug: 'web-development',
    industry: 'Real estate',
    demo: 'real-estate'
  },
  ecommerce: {
    heading: 'Want an online store like this?',
    service: 'E-commerce',
    serviceSlug: 'web-development',
    industry: 'E-commerce',
    demo: 'ecommerce'
  },
  education: {
    heading: 'Want a course platform like this?',
    service: 'Website Development',
    serviceSlug: 'web-development',
    industry: 'Education',
    demo: 'education'
  }
};

const services: Record<string, Omit<ConsultContext, 'sourcePage'>> = {
  'meta-ads': {
    heading: "Let's grow your business with Meta Ads.",
    service: 'Meta Ads & Marketing',
    serviceSlug: 'meta-ads',
    industry: '',
    demo: ''
  },
  'web-development': {
    heading: 'Want a website that wins customers?',
    service: 'Website Development',
    serviceSlug: 'web-development',
    industry: '',
    demo: ''
  },
  'website-development': {
    heading: 'Want a website that wins customers?',
    service: 'Website Development',
    serviceSlug: 'web-development',
    industry: '',
    demo: ''
  },
  branding: {
    heading: "Let's build a brand people remember.",
    service: 'Branding',
    serviceSlug: 'branding',
    industry: '',
    demo: ''
  },
  seo: {
    heading: 'Want to be found on search?',
    service: 'SEO',
    serviceSlug: 'seo',
    industry: '',
    demo: ''
  },
  automation: {
    heading: 'Let us automate the work that repeats.',
    service: 'Business Automation',
    serviceSlug: 'automation',
    industry: '',
    demo: ''
  },
  'ai-business-automation': {
    heading: 'Let us automate the work that repeats.',
    service: 'Business Automation',
    serviceSlug: 'automation',
    industry: '',
    demo: ''
  }
};

const fallback: ConsultContext = {
  heading: 'Tell us what you want to grow.',
  service: '',
  serviceSlug: '',
  industry: '',
  demo: '',
  sourcePage: '/'
};

export function consultContextFor(pathname: string): ConsultContext {
  const path = (pathname || '/').split('?')[0].split('#')[0];
  const demoMatch = path.match(/^\/demos\/([a-z-]+)/);
  if (demoMatch && demos[demoMatch[1]]) {
    return { ...demos[demoMatch[1]], sourcePage: path };
  }
  const serviceMatch = path.match(/^\/services\/([a-z-]+)/);
  if (serviceMatch && services[serviceMatch[1]]) {
    return { ...services[serviceMatch[1]], sourcePage: path };
  }
  if (path.startsWith('/project-planner')) {
    return { ...fallback, heading: 'Plan the build. We will help with the next step.', sourcePage: path };
  }
  if (path.startsWith('/contact')) {
    return { ...fallback, heading: 'Request a callback from our team.', sourcePage: path };
  }
  return { ...fallback, sourcePage: path || '/' };
}

export function demoIndustry(slug: string) {
  return demos[slug]?.industry || '';
}
