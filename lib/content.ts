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
    background: '#2444ED',
    foreground: '#F7F6F2',
    accent: '#FF4D2E'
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
    background: '#FF4D2E',
    foreground: '#151513',
    accent: '#2444ED'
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
    background: '#F7F6F2',
    foreground: '#151513',
    accent: '#2444ED'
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
    background: '#151513',
    foreground: '#F7F6F2',
    accent: '#FF4D2E'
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
    background: '#E8EAFF',
    foreground: '#151513',
    accent: '#FF4D2E'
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
    background: '#FFFFFF',
    foreground: '#151513',
    accent: '#2444ED'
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
    background: '#FFD8D1',
    foreground: '#151513',
    accent: '#2444ED'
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
    background: '#E9E6DE',
    foreground: '#151513',
    accent: '#FF4D2E'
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
    image: '/assets/work/aura.jpg',
    alt: 'Amber skincare bottle on warm stone beside a sculptural orange form',
    summary: 'A quiet skincare ritual, translated into an editorial commerce world.',
    scope: 'Art direction · E-commerce · Content system',
    accent: '#FF4D2E'
  },
  {
    slug: 'orbit',
    name: 'Orbit',
    category: 'Concept — fintech product',
    year: '2026',
    image: '/assets/work/orbit.jpg',
    alt: 'Laptop showing a cobalt financial dashboard in a warm studio',
    summary: 'A clearer way to see where money moves. Product design for a calmer finance app.',
    scope: 'Product strategy · UX/UI · Web app',
    accent: '#2444ED'
  },
  {
    slug: 'casa-lumen',
    name: 'Casa Lumen',
    category: 'Concept — hospitality',
    year: '2026',
    image: '/assets/work/casa.jpg',
    alt: 'Boutique hotel lobby with an orange reception desk and cobalt chair',
    summary: 'A boutique stay with a strong sense of place, from first look to booked room.',
    scope: 'Identity · Website · Booking flow',
    accent: '#FF4D2E'
  },
  {
    slug: 'mesa',
    name: 'Mesa',
    category: 'Concept — food & culture',
    year: '2026',
    image: '/assets/work/restaurant.jpg',
    alt: 'Tandoori flatbread and drinks on a warmly lit restaurant table',
    summary: 'A neighbourhood restaurant with the confidence of a design house.',
    scope: 'Identity · Content · Ordering experience',
    accent: '#2444ED'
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

export const studioEmail =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'hello@scalekit.studio';

export const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '';

export const whatsappHref = whatsappNumber
  ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent('Hi Scalekit, I would like to discuss a project.')}`
  : '#contact';
