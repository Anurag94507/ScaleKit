export type Service = {
  id: string;
  number: string;
  short: string;
  title: string;
  description: string;
  deliverables: string[];
  visual: 'social' | 'ads' | 'leads' | 'creative' | 'commerce' | 'webapp' | 'mobile' | 'ux';
  background: string;
  foreground: string;
  accent: string;
};

export const services: Service[] = [
  {
    id: 'social',
    number: '01',
    short: 'Social',
    title: 'Social media marketing & management',
    description:
      'A social presence with a point of view. We build the editorial world, the content engine and the community rhythm that make a brand worth following.',
    deliverables: ['Channel strategy', 'Editorial calendar', 'Content production', 'Community management'],
    visual: 'social',
    background: '#303CE9',
    foreground: '#F5F3EE',
    accent: '#F13D32'
  },
  {
    id: 'paid',
    number: '02',
    short: 'Paid media',
    title: 'Meta Ads & Google Ads',
    description:
      'Media buying built around creative, not just targeting. We connect the message, the audience and the measurement so every rupee has a job.',
    deliverables: ['Full-funnel strategy', 'Campaign management', 'Creative testing', 'Measurement setup'],
    visual: 'ads',
    background: '#141414',
    foreground: '#F5F3EE',
    accent: '#F13D32'
  },
  {
    id: 'leads',
    number: '03',
    short: 'Performance',
    title: 'Lead generation & performance marketing',
    description:
      'More is not the answer if the leads are wrong. We design the offer, the landing path and the qualification system around the leads your team can actually close.',
    deliverables: ['Offer design', 'Landing experiences', 'Lead qualification', 'CRM handoff'],
    visual: 'leads',
    background: '#E3E0D9',
    foreground: '#141414',
    accent: '#303CE9'
  },
  {
    id: 'creative',
    number: '04',
    short: 'Creative',
    title: 'Creative advertising, reels & content strategy',
    description:
      'Ideas made for the way people actually watch. From the first frame to the last caption, we create work that earns attention and keeps it.',
    deliverables: ['Campaign concepts', 'Reels & short form', 'Copy direction', 'Production direction'],
    visual: 'creative',
    background: '#141414',
    foreground: '#F5F3EE',
    accent: '#F13D32'
  },
  {
    id: 'commerce',
    number: '05',
    short: 'Commerce',
    title: 'Websites & e-commerce development',
    description:
      'Fast, tactile and considered. We design and build storefronts and marketing sites that make the choice feel easy — then give the team room to run.',
    deliverables: ['Digital art direction', 'Responsive build', 'Commerce systems', 'CMS & analytics'],
    visual: 'commerce',
    background: '#F5F3EE',
    foreground: '#141414',
    accent: '#303CE9'
  },
  {
    id: 'webapps',
    number: '06',
    short: 'Web apps',
    title: 'Custom web applications',
    description:
      'When off-the-shelf stops making sense. We shape and ship web products with the same care as the brand that sits in front of them.',
    deliverables: ['Product discovery', 'UX architecture', 'Full-stack build', 'Launch & support'],
    visual: 'webapp',
    background: '#E3E0D9',
    foreground: '#141414',
    accent: '#303CE9'
  },
  {
    id: 'mobile',
    number: '07',
    short: 'Mobile',
    title: 'Android & iOS app development',
    description:
      'A product in the pocket has to earn its place. We design lean mobile experiences and build them for both platforms without doubling the work.',
    deliverables: ['Mobile product design', 'React Native build', 'API integration', 'Store release'],
    visual: 'mobile',
    background: '#303CE9',
    foreground: '#F5F3EE',
    accent: '#F5F3EE'
  },
  {
    id: 'ux',
    number: '08',
    short: 'UI/UX',
    title: 'UI/UX design',
    description:
      'Clarity is a visual craft. We turn complex journeys into interfaces that feel obvious, distinctive and genuinely good to use.',
    deliverables: ['Research & flows', 'Interface design', 'Design systems', 'Prototyping'],
    visual: 'ux',
    background: '#F5F3EE',
    foreground: '#141414',
    accent: '#F13D32'
  },
  {
    id: 'seo',
    number: '09',
    short: 'SEO',
    title: 'Search engine optimisation',
    description:
      'Technical health, useful content and a clear page structure so the right customer can find you when they are already looking.',
    deliverables: ['Technical audit', 'Keyword & intent map', 'On-page fixes', 'Content plan'],
    visual: 'leads',
    background: '#E3E0D9',
    foreground: '#141414',
    accent: '#303CE9'
  },
  {
    id: 'ai',
    number: '10',
    short: 'AI & automation',
    title: 'AI and business automation',
    description:
      'Practical automation for the work that repeats. We connect the tools your team already uses and add AI only where it earns its place.',
    deliverables: ['Workflow mapping', 'Assistant design', 'API integrations', 'Human handoff rules'],
    visual: 'webapp',
    background: '#141414',
    foreground: '#F5F3EE',
    accent: '#F13D32'
  }
];

export type ServiceCategory = {
  id: string;
  index: string;
  kicker: string;
  name: string;
  summary: string;
  serviceIds: string[];
  cta: string;
  ctaHref: string;
};

export const serviceCategories: ServiceCategory[] = [
  {
    id: 'marketing',
    index: '02.1',
    kicker: 'Get seen',
    name: 'Marketing & advertising',
    summary:
      'Social media, paid advertising, creative and lead generation. We build the attention first, then make sure the right people act on it.',
    serviceIds: ['social', 'paid', 'leads', 'creative', 'seo'],
    cta: 'Plan a campaign',
    ctaHref: '#contact'
  },
  {
    id: 'web',
    index: '02.2',
    kicker: 'Get found',
    name: 'Websites & e-commerce',
    summary:
      'Marketing sites, online stores and custom web applications. Fast, clear and designed to turn a first look into a confident choice.',
    serviceIds: ['commerce', 'webapps'],
    cta: 'Scope a website',
    ctaHref: '#contact'
  },
  {
    id: 'product',
    index: '02.3',
    kicker: 'Get chosen',
    name: 'Applications & digital product design',
    summary:
      'Mobile apps and product interfaces that feel obvious to use. We design the journey and build the product around real behaviour.',
    serviceIds: ['mobile', 'ux', 'ai'],
    cta: 'Design a product',
    ctaHref: '#contact'
  }
];

export type Project = {
  slug: string;
  name: string;
  category: string;
  year: string;
  image: string;
  alt: string;
  summary: string;
  scope: string;
  accent: string;
};

export const projects: Project[] = [
  {
    slug: 'aura',
    name: 'Aura',
    category: 'Concept — beauty & commerce',
    year: '2026',
    image: '/assets/work/aura-900.webp',
    alt: 'Amber skincare bottle on warm stone beside a sculptural orange form',
    summary: 'A quiet skincare ritual, translated into an editorial commerce world.',
    scope: 'Art direction · E-commerce · Content system',
    accent: '#F13D32'
  },
  {
    slug: 'orbit',
    name: 'Orbit',
    category: 'Concept — fintech product',
    year: '2026',
    image: '/assets/work/orbit-900.webp',
    alt: 'Laptop showing a cobalt financial dashboard in a warm studio',
    summary: 'A clearer way to see where money moves. Product design for a calmer finance app.',
    scope: 'Product strategy · UX/UI · Web app',
    accent: '#303CE9'
  },
  {
    slug: 'casa-lumen',
    name: 'Casa Lumen',
    category: 'Concept — hospitality',
    year: '2026',
    image: '/assets/work/casa-900.webp',
    alt: 'Boutique hotel lobby with an orange reception desk and cobalt chair',
    summary: 'A boutique stay with a strong sense of place, from first look to booked room.',
    scope: 'Identity · Website · Booking flow',
    accent: '#F13D32'
  },
  {
    slug: 'mesa',
    name: 'Mesa',
    category: 'Concept — food & culture',
    year: '2026',
    image: '/assets/work/restaurant-900.webp',
    alt: 'Tandoori flatbread and drinks on a warmly lit restaurant table',
    summary: 'A neighbourhood restaurant with the confidence of a design house.',
    scope: 'Identity · Content · Ordering experience',
    accent: '#303CE9'
  }
];

export const navLinks = [
  { label: 'Studio', href: '#studio' },
  { label: 'Services', href: '#services' },
  { label: 'Work', href: '#work' },
  { label: 'Approach', href: '#process' },
  { label: 'Contact', href: '#contact' }
];

export const workflow = [
  {
    number: '01',
    title: 'Listen',
    lead: 'Before the idea.',
    copy: 'We start with the business, the audience and the truth of the category. Not a template with your logo dropped in.'
  },
  {
    number: '02',
    title: 'Frame',
    lead: 'Find the sharp edge.',
    copy: 'A positioning and creative platform that gives every decision a direction. One clear thought, carried through everything.'
  },
  {
    number: '03',
    title: 'Make',
    lead: 'Craft it properly.',
    copy: 'Identity, campaign, website or product — designed and built by the people in the room. Senior hands, fewer handoffs.'
  },
  {
    number: '04',
    title: 'Grow',
    lead: 'Put it to work.',
    copy: 'Media, content and product improvements connected by one measurement loop. We learn what earns attention and do more of it.'
  }
];

export const faq: { question: string; answer: string }[] = [
  {
    question: 'How do you price work?',
    answer:
      'Fixed scope for a defined project, and a monthly retainer for ongoing marketing. We quote after a short call. The budget range in your brief sets the first conversation.'
  },
  {
    question: 'How long does a project take?',
    answer:
      'It depends on the scope. We agree a milestone plan in writing before we start, so you always know what happens next.'
  },
  {
    question: 'Can we start with one service?',
    answer:
      'Yes. Most projects start with one clear need. We add the channels that support it only when they earn their place.'
  },
  {
    question: 'Do you work outside India?',
    answer:
      'Yes. The studio is based in India and works with teams worldwide. Calls, reviews and delivery all run remotely.'
  },
  {
    question: 'What do you need from us?',
    answer:
      'A real problem, a decision maker, and access to the people who know the business. That is enough to start.'
  }
];

export const studioEmail =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'hello@scalekit.in';

export const ownerEmail = 'mranurag0007@gmail.com';

export const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '917800509636';

export const whatsappHref = whatsappNumber
  ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent('Hi Scalekit, I would like to discuss a project.')}`
  : '#contact';
