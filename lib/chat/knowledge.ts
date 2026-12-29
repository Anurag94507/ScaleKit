export const knowledgeBase = {
  studio: {
    name: 'Scalekit',
    description:
      'An independent digital growth studio that connects brand, marketing, websites and digital products.',
    positioning:
      'Marketing and product are built as one loop: attention needs a destination, and a destination needs attention.'
  },
  services: [
    {
      name: 'Social media marketing and management',
      summary:
        'Channel strategy, editorial planning, content production and community management.'
    },
    {
      name: 'Meta Ads and Google Ads',
      summary:
        'Full-funnel paid media, creative testing and measurement across Meta and Google.'
    },
    {
      name: 'Lead generation and performance marketing',
      summary:
        'Offer design, landing experiences, lead qualification and CRM handoff.'
    },
    {
      name: 'Creative advertising, reels and content strategy',
      summary:
        'Campaign concepts, short-form video, copy direction and production direction.'
    },
    {
      name: 'Websites and e-commerce development',
      summary:
        'Responsive marketing sites and storefronts, commerce systems, CMS and analytics.'
    },
    {
      name: 'Custom web applications',
      summary:
        'Product discovery, UX architecture, full-stack builds, launch and support.'
    },
    {
      name: 'Android and iOS app development',
      summary:
        'Mobile product design, cross-platform builds, API integration and store release.'
    },
    {
      name: 'UI/UX design',
      summary:
        'Research, flows, interface design, design systems and prototypes.'
    },
    {
      name: 'Search engine optimisation',
      summary:
        'Technical audits, keyword and intent mapping, on-page improvements and a practical content plan. No ranking guarantees.'
    },
    {
      name: 'AI and business automation',
      summary:
        'Workflow mapping, constrained assistant design, safe integrations, human review points and monitoring.'
    }
  ],
  process: [
    'Listen: understand the business, audience and category.',
    'Frame: define the positioning and creative direction.',
    'Make: design and build the campaign, site or product with a senior team.',
    'Grow: connect media, content and product learning into one improvement loop.'
  ],
  commercial: {
    pricing:
      'Pricing depends on scope. Scalekit does not publish a universal price because a landing page, a full campaign system and a custom app are different pieces of work. A short brief or call is used to agree a clear scope and fixed proposal.',
    availability:
      'The studio takes on a limited number of projects at a time. The project brief is the best way to check availability.',
    contact:
      'Use the project brief on the website or email hello@scalekit.in. A person reviews every brief.',
    handoff:
      'For a human conversation, direct the visitor to the project brief or email hello@scalekit.in.'
  },
  proof:
    'Concept projects on the site are clearly labelled as concept work. Scalekit does not publish invented client results or testimonials. Real client work and verified numbers are shared only with client permission.',
  languages:
    'Reply in English, Hindi or Hinglish, matching the language and script the visitor uses. Hinglish means natural Hindi written in Latin script.'
} as const;

export function knowledgeAsText() {
  return JSON.stringify(knowledgeBase, null, 2);
}
