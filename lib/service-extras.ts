import type { ServicePage } from '@/lib/v2-pages';

const processSteps = [
  { title: 'Listen', body: 'A short session on the business, the customer and what the brand must make them feel.' },
  { title: 'Frame', body: 'Positioning, a verbal idea and three visual directions. One decision, made in the open.' },
  { title: 'Make', body: 'Identity system, type, colour and the core applications built to a usable standard.' },
  { title: 'Hand over', body: 'Files, rules and templates your team can use without asking a designer every time.' }
];

/** The branding service page offered at /services/branding/. */
export const brandingPage: ServicePage = {
  slug: 'branding',
  serviceId: 'creative',
  number: '11',
  name: 'Branding',
  short: 'Branding',
  kicker: 'Be recognised, not just seen',
  headline: 'A brand people can recognise in one second.',
  intro:
    'A logo is the smallest part of a brand. ScaleKit builds the idea, the voice and the visual system that make a business look like it belongs at a higher level — and stay consistent as it grows.',
  proof: 'Strategy, identity, type, colour and a practical set of applications.',
  problems: [
    { title: 'Every post looks like a different company', body: 'There is no type, colour or image rule, so the feed and the website do not feel related.' },
    { title: 'The logo carries all the weight', body: 'The mark is asked to do work that only a clear idea, voice and system can do.' },
    { title: 'Nobody can apply it', body: 'The brand exists in a PDF. The team cannot make a deck, a post or a sign without help.' }
  ],
  deliverables: [
    { title: 'Positioning and voice', body: 'Who the brand is for, what it promises and how it sounds in a caption, a menu or a sales call.' },
    { title: 'Identity system', body: 'Wordmark, mark, type, colour, layout and image direction with clear usage rules.' },
    { title: 'Core applications', body: 'Social templates, stationery, deck and a simple brand page the team can share.' },
    { title: 'Practical handover', body: 'Editable files and a short guide, not a 90-page document nobody opens.' }
  ],
  demo: {
    title: 'Switch the system, not just the colour',
    intro: 'Choose a direction to see how type, colour and tone change together. Sample only.',
    note: 'Illustrative identity directions. Not client work.',
    options: [
      { label: 'Editorial', title: 'Quiet confidence', body: 'Warm paper tones, a serif headline and a lot of space.', metric: '3', metricLabel: 'core colours', points: ['Serif display', 'Warm neutrals', 'Calm photography'] },
      { label: 'Technical', title: 'Precise and modern', body: 'Cool greys, a tight sans and a single electric accent.', metric: '1', metricLabel: 'accent colour', points: ['Tight sans', 'Grid layout', 'Data-led visuals'] },
      { label: 'Bold', title: 'Loud by design', body: 'A saturated field, heavy type and a mark that works small.', metric: '2', metricLabel: 'display weights', points: ['Heavy type', 'High contrast', 'Simple mark'] }
    ]
  },
  process: processSteps,
  faqs: [
    { question: 'Do we need a new logo?', answer: 'Not always. Sometimes the existing mark is fine and the system around it is the problem. We will say so if a full rebuild is not needed.' },
    { question: 'How long does a brand project take?', answer: 'Most identity projects take four to six working weeks, depending on how many applications are included.' },
    { question: 'Do you write the copy?', answer: 'Yes, for the core voice, tagline and key applications. Long-form website copy can be included in a website scope.' }
  ],
  related: ['website-development', 'social-media-marketing', 'meta-ads'],
  workSlugs: ['aura', 'casa-lumen', 'mesa']
};

export const plannerCssNote = 'Planner ranges are indicative and confirmed after a call.';
