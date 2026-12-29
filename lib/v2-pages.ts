export type DemoOption = {
  label: string;
  title: string;
  body: string;
  metric: string;
  metricLabel: string;
  points: string[];
};

export type DemoConfig = {
  title: string;
  intro: string;
  note: string;
  options: DemoOption[];
};

export type ServicePage = {
  slug: string;
  serviceId: string;
  number: string;
  name: string;
  short: string;
  kicker: string;
  headline: string;
  intro: string;
  proof: string;
  problems: { title: string; body: string }[];
  deliverables: { title: string; body: string }[];
  demo: DemoConfig;
  process: { title: string; body: string }[];
  faqs: { question: string; answer: string }[];
  related: string[];
  workSlugs: string[];
};

export type IndustryPage = {
  slug: string;
  name: string;
  kicker: string;
  headline: string;
  intro: string;
  problems: string[];
  offers: { title: string; body: string; serviceSlug: string }[];
  demo: DemoConfig;
  conceptSlug: string;
  faqs: { question: string; answer: string }[];
};

const discovery = [
  { title: 'Frame the problem', body: 'A short working session on the business, the audience and what a good outcome looks like. No long questionnaire.' },
  { title: 'Agree the scope', body: 'A written plan with deliverables, milestones, assumptions and one decision maker per side.' },
  { title: 'Design and build', body: 'Weekly reviews in the open. Senior hands do the work, and nothing important is decided in a hidden folder.' },
  { title: 'Launch and learn', body: 'A clean handover, measurement from day one, and a clear next round of improvements.' }
];

export const servicePages: ServicePage[] = [
  {
    slug: 'social-media-marketing',
    serviceId: 'social',
    number: '01',
    name: 'Social Media Marketing',
    short: 'Social',
    kicker: 'Attention, earned consistently',
    headline: 'A social presence people choose to follow.',
    intro:
      'Posting more is not a strategy. ScaleKit builds an editorial world, a repeatable content engine and a community rhythm that makes a brand worth following — then connects it to the business result you need.',
    proof: 'Strategy, content production and community in one senior team.',
    problems: [
      { title: 'The feed looks like a catalogue', body: 'Product posts, offers and festivals. Nothing gives a person a reason to remember the brand after they scroll past.' },
      { title: 'Content depends on one person', body: 'When the founder or one designer is busy, the channel goes quiet. There is no calendar, system or back-up.' },
      { title: 'Reach is not connected to revenue', body: 'Likes go up, enquiries do not. Nobody can say which post, format or message brought a real conversation.' }
    ],
    deliverables: [
      { title: 'Channel and audience strategy', body: 'One clear role per platform, audience tensions to speak to, and a content territory worth owning.' },
      { title: 'Editorial calendar', body: 'A four-week plan with formats, hooks, captions and a sensible production rhythm.' },
      { title: 'Content production', body: 'Reels, carousels, stills and stories art-directed as one recognisable system.' },
      { title: 'Community playbook', body: 'Reply tone, comment handling and a simple escalation path for complaints and sales questions.' },
      { title: 'Monthly learning review', body: 'What earned attention, what earned a save or a message, and what changes next month.' }
    ],
    demo: {
      title: 'Inside a four-week social rhythm',
      intro: 'Switch the content pillar to see how a month is deliberately balanced. Figures are illustrative, not a forecast.',
      note: 'Illustrative planning example. Not client performance data.',
      options: [
        { label: 'Point of view', title: 'Make the brand think out loud', body: 'One strong opinion each week, told with the founder’s voice rather than a stock caption.', metric: '4', metricLabel: 'editorial posts', points: ['Founder POV short form', 'Carousel with a real argument', 'Comment prompt that invites a story'] },
        { label: 'Proof', title: 'Show the work, not the badge', body: 'Process clips, before-and-after craft and a clear explanation of what changed.', metric: '3', metricLabel: 'proof pieces', points: ['Behind-the-scenes reel', 'Customer question answered', 'A small, honest case note'] },
        { label: 'Offer', title: 'Make the next step obvious', body: 'A direct offer with the value, the price logic and one place to act.', metric: '1', metricLabel: 'focused offer', points: ['Single-message creative', 'Landing page or DM path', 'Reply template for the team'] },
        { label: 'Community', title: 'Turn replies into relationships', body: 'A daily habit of useful replies, saves and conversations instead of broadcast-only posting.', metric: '5×', metricLabel: 'reply sessions', points: ['Comment starters', 'Saved-reply library', 'Weekly conversation review'] }
      ]
    },
    process: discovery,
    faqs: [
      { question: 'Do you create the content too?', answer: 'Yes. Strategy, copy, design and short-form editing can all be part of the scope. Product photography and paid talent are quoted separately if needed.' },
      { question: 'How many posts a month?', answer: 'It depends on the format and the team’s capacity to reply. We agree a volume that can be sustained at a consistent quality, not the largest number that fits a slide.' },
      { question: 'Can you work with our in-house team?', answer: 'Yes. We can own the system, coach the team, or run production while your team keeps community and sales conversations.' }
    ],
    related: ['meta-ads', 'lead-generation', 'seo'],
    workSlugs: ['mesa', 'aura', 'casa-lumen']
  },
  {
    slug: 'meta-ads',
    serviceId: 'paid',
    number: '02',
    name: 'Meta Ads',
    short: 'Meta Ads',
    kicker: 'Creative-led paid social',
    headline: 'Ads built around the idea, not just the targeting.',
    intro:
      'Meta rewards work people choose to watch. We connect a sharp creative idea, an honest offer and a clean measurement setup so testing teaches you something you can use again.',
    proof: 'Full-funnel campaign structure, creative testing and measurement.',
    problems: [
      { title: 'Every ad looks the same', body: 'One offer, one template and a thousand variations of the same sentence. The audience stops noticing.' },
      { title: 'The landing page loses the click', body: 'The ad promises one thing and the page asks for something else. Paid budget pays for a confusing experience.' },
      { title: 'Reporting stops at reach', body: 'Without qualification and downstream events, cheap clicks look successful while sales stay flat.' }
    ],
    deliverables: [
      { title: 'Account and funnel plan', body: 'Campaign structure, audiences, exclusions and the one action each stage asks for.' },
      { title: 'Creative testing board', body: 'Hooks, formats and offers tested in a deliberate order, with one question per round.' },
      { title: 'Pixel and event hygiene', body: 'A practical events map, consent-aware tracking and a shared definition of a qualified lead.' },
      { title: 'Weekly optimisation', body: 'Budget, creative and page decisions recorded with the reason, not changed on instinct.' },
      { title: 'Readable reporting', body: 'Spend, qualified actions and the next test. No dashboard theatre.' }
    ],
    demo: {
      title: 'A testing plan you can explain',
      intro: 'Pick a test stage to see what changes and what stays fixed. This is a planning example, not a performance promise.',
      note: 'Illustrative media plan. Results depend on offer, market and creative.',
      options: [
        { label: 'Hook', title: 'Find the first three seconds', body: 'Five openings for the same offer. Same audience, same page, one variable.', metric: '5 × 1', metricLabel: 'openings tested', points: ['Problem-first hook', 'Demonstration hook', 'Founder-to-camera hook'] },
        { label: 'Offer', title: 'Test the reason to act', body: 'The same creative with different risk reducers or bundles. Learn what the market values.', metric: '3', metricLabel: 'offer frames', points: ['Clear scope and price logic', 'Trial or consultation', 'Bundle with a real saving'] },
        { label: 'Page', title: 'Match the click to the page', body: 'One message carried from ad to headline to form. Remove every competing next step.', metric: '1', metricLabel: 'primary action', points: ['Headline mirror', 'Proof near the form', 'Short, qualified fields'] },
        { label: 'Scale', title: 'Keep the learning alive', body: 'Only increase spend when the downstream quality holds. Keep a control ad to compare against.', metric: '1', metricLabel: 'control retained', points: ['Budget step rules', 'Qualification check', 'Weekly creative refresh'] }
      ]
    },
    process: discovery,
    faqs: [
      { question: 'What budget do we need?', answer: 'We recommend a test budget that can produce enough signal to learn from, not a promise of leads. The right number depends on your price, market and sales capacity.' },
      { question: 'Do you guarantee ROAS?', answer: 'No. Any agency that guarantees a return on ad spend is guessing or hiding the conditions. We agree what will be measured and report it honestly.' },
      { question: 'Who makes the creative?', answer: 'We can. ScaleKit offers concept, copy, design and short-form editing. If you have an in-house studio, we can direct the testing plan instead.' }
    ],
    related: ['social-media-marketing', 'lead-generation', 'google-ads'],
    workSlugs: ['aura', 'mesa', 'restaurant']
  },
  {
    slug: 'google-ads',
    serviceId: 'paid',
    number: '03',
    name: 'Google Ads',
    short: 'Google Ads',
    kicker: 'Capture demand with intent',
    headline: 'Be the answer when someone is already looking.',
    intro:
      'Search is a different job from social. The person has a question and a shortlist. We build campaigns around intent, useful landing pages and measurement that separates a lead from a click.',
    proof: 'Search, Performance Max and conversion tracking with a human review loop.',
    problems: [
      { title: 'Broad match spends without direction', body: 'The account buys irrelevant searches, then blames the platform. Negative keywords and intent groups are missing.' },
      { title: 'One page for every query', body: 'A generic homepage receives every click. The user cannot see that the page understands their specific need.' },
      { title: 'Conversions are counted twice', body: 'Form starts, calls and duplicate events inflate the numbers. Decisions are made on a dashboard that is not true.' }
    ],
    deliverables: [
      { title: 'Intent and account map', body: 'Search themes, match-type policy, geography, schedule and a clean campaign hierarchy.' },
      { title: 'Ad and asset copy', body: 'Message matched to the query, with honest claims and a clear next step.' },
      { title: 'Landing page plan', body: 'Service or location pages that answer the search and remove competing actions.' },
      { title: 'Conversion measurement', body: 'One primary action per campaign, duplicate filtering and a simple lead-quality feedback loop.' },
      { title: 'Search term review', body: 'A weekly habit of adding negatives, moving themes and stopping waste.' }
    ],
    demo: {
      title: 'From query to qualified enquiry',
      intro: 'Choose a search intent to see how the page and offer would change. Illustrative structure only.',
      note: 'Illustrative search plan. No ranking or cost guarantee.',
      options: [
        { label: 'Ready to buy', title: 'Make the transaction easy', body: 'Price logic, availability and a short action path for a person with a decision already made.', metric: '1', metricLabel: 'clear action', points: ['Exact service page', 'Scope and starting range', 'Fast contact option'] },
        { label: 'Comparing', title: 'Help the shortlist decision', body: 'A fair comparison of approaches, what is included and what happens next.', metric: '3', metricLabel: 'decision aids', points: ['Process comparison', 'Deliverables list', 'Honest FAQ'] },
        { label: 'Researching', title: 'Answer before you sell', body: 'A useful guide that earns the visit, then offers a low-friction next step.', metric: '1', metricLabel: 'useful guide', points: ['Plain-language explainer', 'Checklist download', 'Consultation invitation'] },
        { label: 'Local', title: 'Show up for the area', body: 'Location-specific proof, contact details and directions that match the query.', metric: '1', metricLabel: 'location page', points: ['Local landing page', 'Map and hours', 'Call and WhatsApp paths'] }
      ]
    },
    process: discovery,
    faqs: [
      { question: 'Search or Performance Max?', answer: 'It depends on the account, the creative assets and how much control you need. We start with the structure that gives the clearest learning and add automation where it helps.' },
      { question: 'Can you fix an existing account?', answer: 'Yes. We start with a measured audit of wasted spend, tracking and page quality, then agree the smallest set of changes worth making first.' },
      { question: 'Do you write the landing pages?', answer: 'Yes, when page quality is the constraint. We can design and build focused pages, or give your team a clear brief if you prefer to build in-house.' }
    ],
    related: ['seo', 'lead-generation', 'website-development'],
    workSlugs: ['orbit', 'casa-lumen', 'aura']
  },
  {
    slug: 'lead-generation',
    serviceId: 'leads',
    number: '04',
    name: 'Lead Generation',
    short: 'Lead gen',
    kicker: 'Fewer, better conversations',
    headline: 'Leads your team can actually close.',
    intro:
      'More leads is not the goal. We design the offer, the landing path and the qualification questions around the conversations your team can handle and the customers you want more of.',
    proof: 'Offer design, landing experiences, qualification and CRM handoff.',
    problems: [
      { title: 'The offer is vague', body: '“Contact us” gives a busy person no reason to act now. There is no clear outcome, scope or next step.' },
      { title: 'Sales and marketing disagree', body: 'Marketing counts every form. Sales ignores most of them. Nobody has defined a qualified lead together.' },
      { title: 'Follow-up is manual and slow', body: 'A lead waits two days for a reply, or gets a generic brochure that answers nothing.' }
    ],
    deliverables: [
      { title: 'Offer and qualification design', body: 'A concrete promise, the minimum useful questions and a shared definition of qualified.' },
      { title: 'Landing experience', body: 'A focused page built around one action, with proof close to the decision.' },
      { title: 'Routing and response', body: 'Owner, response time and message template for each lead type, with a human fallback.' },
      { title: 'CRM handoff', body: 'Source, service interest and notes saved where the sales team already works.' },
      { title: 'Quality review', body: 'A weekly check on lead quality, not just lead count, with changes to the offer or form.' }
    ],
    demo: {
      title: 'Design the qualification path',
      intro: 'Choose a lead type to see the questions, routing and response that fit it. Illustrative workflow.',
      note: 'Illustrative workflow. Actual qualification is agreed with your sales team.',
      options: [
        { label: 'High intent', title: 'Call while interest is warm', body: 'A short form, an instant acknowledgement and a human call within the agreed window.', metric: '< 1 day', metricLabel: 'response target', points: ['Name, contact, need', 'Owner notified at once', 'Call script with context'] },
        { label: 'Researching', title: 'Nurture with substance', body: 'A useful guide and a low-pressure invitation instead of an immediate sales call.', metric: '2', metricLabel: 'useful follow-ups', points: ['Guide or checklist', 'Example scope', 'Consultation offer'] },
        { label: 'Partner', title: 'Qualify before the meeting', body: 'Fit, timing and decision role asked politely before anyone books a long call.', metric: '4', metricLabel: 'fit questions', points: ['Business model', 'Timeline', 'Budget range', 'Decision maker'] },
        { label: 'Existing customer', title: 'Make the next job easy', body: 'Recognise the relationship and route the enquiry to the person who already knows the account.', metric: '1', metricLabel: 'known owner', points: ['Account lookup', 'Previous work context', 'Priority routing'] }
      ]
    },
    process: discovery,
    faqs: [
      { question: 'Can you guarantee a number of leads?', answer: 'We can agree a testing plan and a quality standard. We cannot honestly guarantee a lead count before the offer, market and follow-up are tested.' },
      { question: 'Do you work with our CRM?', answer: 'We can post enquiries to the existing backend and support common CRM handoffs. The exact integration is confirmed during scoping.' },
      { question: 'What counts as a qualified lead?', answer: 'We define it with your sales team before launch: the need, fit, timing and ability to decide. That definition drives the form and the reporting.' }
    ],
    related: ['meta-ads', 'google-ads', 'ai-business-automation'],
    workSlugs: ['orbit', 'casa-lumen', 'mesa']
  },
  {
    slug: 'seo',
    serviceId: 'seo',
    number: '05',
    name: 'SEO',
    short: 'SEO',
    kicker: 'Be findable for the right question',
    headline: 'Search visibility built on usefulness.',
    intro:
      'SEO is not a pile of keywords. It is a technically healthy site, pages that answer a real question, and a structure that helps both a person and a search engine understand what you do.',
    proof: 'Technical foundations, intent mapping and content that deserves to rank.',
    problems: [
      { title: 'Important pages are invisible', body: 'Service and location pages are missing, thin or buried. The site competes for its homepage and nothing else.' },
      { title: 'Technical issues block crawling', body: 'Slow pages, broken canonicals, duplicate URLs and render-blocking scripts waste the attention the site earns.' },
      { title: 'Content is written for robots', body: 'Pages repeat keywords but do not answer the question, compare options or show real proof.' }
    ],
    deliverables: [
      { title: 'Technical audit', body: 'Crawlability, indexation, canonicals, speed and structured data, ranked by business impact.' },
      { title: 'Intent and page map', body: 'The questions your customers ask, grouped into pages with one clear job each.' },
      { title: 'On-page improvements', body: 'Titles, headings, internal links and content structure that make the topic obvious.' },
      { title: 'Content plan', body: 'A practical publishing plan your team can sustain, with briefs and internal link targets.' },
      { title: 'Monthly measurement', body: 'Impressions, qualified visits and enquiries, with a short note on what changed and why.' }
    ],
    demo: {
      title: 'Structure a page around intent',
      intro: 'Choose a searcher’s intent to see the page shape that answers it. Illustrative page architecture.',
      note: 'Illustrative page structure. No ranking guarantee.',
      options: [
        { label: 'Learn', title: 'Explain the decision clearly', body: 'A guide that answers the question, names the trade-offs and links to the relevant service.', metric: '1', metricLabel: 'question answered', points: ['Plain-language intro', 'Comparison table', 'Related service link'] },
        { label: 'Compare', title: 'Make the shortlist fair', body: 'Criteria, honest trade-offs and a clear next step for each type of buyer.', metric: '4', metricLabel: 'decision criteria', points: ['Scope comparison', 'Cost logic', 'Proof and FAQ', 'Consultation CTA'] },
        { label: 'Choose', title: 'Give the service page depth', body: 'Problems, deliverables, process, examples and FAQs on one canonical page.', metric: '1', metricLabel: 'canonical page', points: ['Unique title and H1', 'Deliverable detail', 'Structured data'] },
        { label: 'Local', title: 'Earn the nearby search', body: 'A useful location page with real contact details, proof and consistent business data.', metric: '1', metricLabel: 'location page', points: ['Local proof', 'Map and hours', 'Consistent NAP data'] }
      ]
    },
    process: discovery,
    faqs: [
      { question: 'How long does SEO take?', answer: 'Technical fixes can show up in weeks. Content and authority take months. We report leading indicators instead of promising a ranking date.' },
      { question: 'Do you guarantee first-page rankings?', answer: 'No. Search results depend on competitors, the query and the engine. We agree the pages and measurements we control and report progress honestly.' },
      { question: 'Can you work with our developer?', answer: 'Yes. We provide a prioritised technical brief and verify the fixes after release. We can also implement them ourselves.' }
    ],
    related: ['website-development', 'google-ads', 'social-media-marketing'],
    workSlugs: ['orbit', 'casa-lumen', 'aura']
  },
  {
    slug: 'website-development',
    serviceId: 'commerce',
    number: '06',
    name: 'Website Development',
    short: 'Websites',
    kicker: 'A first impression that converts',
    headline: 'A website that makes the choice feel easy.',
    intro:
      'Your website has one job: help the right person understand the value and take the next step. We design and build fast, original sites with the story, proof and structure to do that.',
    proof: 'Art direction, responsive build, CMS and measurement in one project.',
    problems: [
      { title: 'The homepage explains nothing', body: 'A visitor cannot tell what you do, who it is for or what to do next within the first screen.' },
      { title: 'The site is slow on a phone', body: 'Heavy images, external fonts and scripts make the first visit feel broken before the story starts.' },
      { title: 'The team cannot update it', body: 'Every text change needs a developer. The site slowly goes stale and the best offer disappears.' }
    ],
    deliverables: [
      { title: 'Content and page architecture', body: 'A clear story order, page map and conversion path before visual design starts.' },
      { title: 'Original art direction', body: 'Typography, colour, image direction and interaction that fit the brand rather than a template.' },
      { title: 'Responsive build', body: 'Accessible components, local assets and performance budgets checked on real device widths.' },
      { title: 'CMS and forms', body: 'Editable content, safe enquiry handling and a simple analytics view.' },
      { title: 'Launch support', body: 'Redirects, metadata, sitemap, checks and a handover document your team can use.' }
    ],
    demo: {
      title: 'A page that answers four questions',
      intro: 'Choose a section to see the job it does. This is a wireframe example, not a client site.',
      note: 'Illustrative page structure. Final content is written for your business.',
      options: [
        { label: 'What', title: 'Say what you do, plainly', body: 'A specific promise and the audience in the first screen. No abstract slogan standing alone.', metric: '5 sec', metricLabel: 'to understand', points: ['Specific headline', 'One-line explanation', 'Primary next step'] },
        { label: 'Proof', title: 'Earn belief with evidence', body: 'Relevant work, process detail and honest claims. Label concepts as concepts.', metric: '3', metricLabel: 'proof formats', points: ['Concept work', 'Process detail', 'Verifiable facts'] },
        { label: 'Value', title: 'Explain the business outcome', body: 'What changes for the customer, in their language, without invented numbers.', metric: '1', metricLabel: 'clear outcome', points: ['Before and after', 'Deliverables', 'Scope logic'] },
        { label: 'Action', title: 'Make the next step obvious', body: 'One primary CTA, a short form and a human alternative for people who prefer to talk.', metric: '1', metricLabel: 'primary CTA', points: ['Planner or brief', 'Email and WhatsApp', 'Useful confirmation'] }
      ]
    },
    process: discovery,
    faqs: [
      { question: 'Which platform do you build on?', answer: 'Most marketing sites are built with a modern React or Next.js stack and a static export for speed. The choice depends on who needs to edit the site and which integrations are required.' },
      { question: 'Can you migrate our existing content?', answer: 'Yes. We inventory the useful pages, write redirects and keep the content that earns search traffic instead of starting from zero.' },
      { question: 'Is hosting included?', answer: 'We can deploy to your account and hand over the keys. Ongoing hosting and maintenance can be included in a support plan.' }
    ],
    related: ['ecommerce-development', 'seo', 'custom-software'],
    workSlugs: ['casa-lumen', 'mesa', 'orbit']
  },
  {
    slug: 'ecommerce-development',
    serviceId: 'commerce',
    number: '07',
    name: 'Ecommerce Development',
    short: 'Ecommerce',
    kicker: 'A store built to be trusted',
    headline: 'A storefront that removes hesitation.',
    intro:
      'An online store is a chain of small decisions. We design the product story, the browse and cart flow, and the performance that lets a customer move from interest to checkout without doubt.',
    proof: 'Commerce art direction, product experience and a measurable checkout flow.',
    problems: [
      { title: 'Products look interchangeable', body: 'Flat photos and a short description give no reason to pay more or choose this store over a marketplace.' },
      { title: 'The cart adds friction', body: 'Hidden costs, forced accounts and a slow mobile flow lose the customer at the last step.' },
      { title: 'Nobody owns the store after launch', body: 'Collections, stock and content are hard to update, so the storefront stops reflecting the business.' }
    ],
    deliverables: [
      { title: 'Commerce experience design', body: 'Category, product, cart and checkout flows designed around real buying questions.' },
      { title: 'Product content system', body: 'Templates for images, descriptions, variants and comparison that scale across the catalogue.' },
      { title: 'Storefront build', body: 'Fast responsive pages, accessible controls and clean payment and shipping integration.' },
      { title: 'Merchandising setup', body: 'Collections, badges and cross-sell rules the team can manage without a developer.' },
      { title: 'Measurement and handover', body: 'Product and checkout events, a simple dashboard and a launch checklist.' }
    ],
    demo: {
      title: 'Follow one product decision',
      intro: 'Choose a step in the buying path to see what the interface must prove. Illustrative store concept.',
      note: 'Illustrative commerce concept. No revenue claim.',
      options: [
        { label: 'Discover', title: 'Help the right product surface', body: 'Clear categories, useful filters and a reason to explore beyond the first row.', metric: '1', metricLabel: 'clear collection', points: ['Intent-led navigation', 'Useful filter order', 'Editorial collection story'] },
        { label: 'Evaluate', title: 'Answer the doubt on the page', body: 'Material, fit, delivery and returns answered before the customer has to ask.', metric: '5', metricLabel: 'buying questions', points: ['Detail crops', 'Comparison', 'Delivery and returns', 'Reviews policy'] },
        { label: 'Cart', title: 'Keep the decision visible', body: 'A persistent summary, honest costs and a guest path that respects the customer.', metric: '1', metricLabel: 'clear total', points: ['Costs before account', 'Guest checkout', 'Saved cart'] },
        { label: 'After', title: 'Make the next visit easier', body: 'A useful confirmation, clear tracking and a reason to return that is not another discount.', metric: '1', metricLabel: 'useful follow-up', points: ['Order tracking', 'Care guidance', 'Relevant cross-sell'] }
      ]
    },
    process: discovery,
    faqs: [
      { question: 'Can you move our store from another platform?', answer: 'Yes, after an inventory of products, URLs and integrations. We protect search traffic with redirects and test orders before launch.' },
      { question: 'Which payment providers do you support?', answer: 'We integrate the provider your business is eligible for and keep payment secrets server-side. Final provider choice is confirmed during scoping.' },
      { question: 'Do you handle product photography?', answer: 'We can direct the shoot and design the content system. Production is quoted separately with the photographer.' }
    ],
    related: ['website-development', 'meta-ads', 'seo'],
    workSlugs: ['aura', 'mesa', 'casa-lumen']
  },
  {
    slug: 'mobile-app-development',
    serviceId: 'mobile',
    number: '08',
    name: 'Mobile App Development',
    short: 'Mobile apps',
    kicker: 'A product worth keeping',
    headline: 'An app that earns its place on the home screen.',
    intro:
      'People do not need another app. They need a faster way to do something that matters. We design lean mobile journeys and build them for Android and iOS without doubling the work.',
    proof: 'Product design, cross-platform build and a clear release path.',
    problems: [
      { title: 'The app repeats the website', body: 'Every feature from the desktop site is squeezed into a phone. The result is slow and hard to use.' },
      { title: 'The core job takes too many taps', body: 'The one thing a user opens the app for is buried under onboarding, banners and menus.' },
      { title: 'Release is an afterthought', body: 'Store requirements, permissions and crash monitoring are discovered at the end, delaying launch.' }
    ],
    deliverables: [
      { title: 'Mobile product definition', body: 'The core job, the first-session promise and the smallest useful feature set.' },
      { title: 'Interface and prototype', body: 'Real device flows, empty and error states, and a testable prototype before code.' },
      { title: 'Cross-platform build', body: 'A shared React Native codebase with platform-appropriate behaviour and accessible controls.' },
      { title: 'API and secure data', body: 'Server-side secrets, sensible authentication and offline or slow-network handling.' },
      { title: 'Store release', body: 'Listing assets, permissions review, test builds and a monitoring handover.' }
    ],
    demo: {
      title: 'Design the first session',
      intro: 'Choose a screen to see the job it must do in the first minute. Illustrative app concept.',
      note: 'Illustrative product concept. Not a shipped client app.',
      options: [
        { label: 'Open', title: 'Show value before asking', body: 'Let the person see the core experience before a long sign-up or permission request.', metric: '0', metricLabel: 'blocking sign-ups', points: ['Useful first screen', 'Guest path', 'Permission explained'] },
        { label: 'Core job', title: 'Make the main action obvious', body: 'One primary control, thumb-friendly placement and a clear result.', metric: '1', metricLabel: 'primary action', points: ['Large target', 'Immediate feedback', 'Undo instead of confirm'] },
        { label: 'Return', title: 'Bring people back with value', body: 'A useful update or saved state, not a generic notification.', metric: '1', metricLabel: 'useful reason', points: ['Saved progress', 'Relevant update', 'Quiet notification controls'] },
        { label: 'Trust', title: 'Handle the hard states', body: 'Offline, empty, error and permission states designed with the same care as the happy path.', metric: '4', metricLabel: 'states covered', points: ['Offline message', 'Recoverable error', 'Empty-state guidance'] }
      ]
    },
    process: discovery,
    faqs: [
      { question: 'Do you build native or cross-platform?', answer: 'We usually recommend React Native when the product fits, because one codebase reaches both stores. Native modules are added where the experience needs them.' },
      { question: 'Can you publish to both stores?', answer: 'We prepare the builds and listing assets, and support submission through your developer accounts. Account ownership stays with you.' },
      { question: 'What happens after launch?', answer: 'We agree a support window, monitoring and a short backlog of improvements. Ongoing product work can continue on a monthly plan.' }
    ],
    related: ['custom-software', 'website-development', 'ai-business-automation'],
    workSlugs: ['orbit', 'aura', 'mesa']
  },
  {
    slug: 'custom-software',
    serviceId: 'webapps',
    number: '09',
    name: 'Custom Software',
    short: 'Custom software',
    kicker: 'When off-the-shelf stops fitting',
    headline: 'Software shaped around how your team works.',
    intro:
      'A custom web application makes sense when the work is genuinely yours. We map the operation, design the screens people live in, and ship a secure product that replaces spreadsheets and workarounds.',
    proof: 'Discovery, UX architecture, full-stack build and launch support.',
    problems: [
      { title: 'The process lives in spreadsheets', body: 'Important data is duplicated, permissions are unclear and nobody trusts the latest version.' },
      { title: 'Existing tools almost fit', body: 'The team pays for three tools and still exports to Excel. The real workflow is hidden in people’s heads.' },
      { title: 'The old system cannot change', body: 'Every new rule needs a vendor ticket. The business adapts to the software instead of the other way round.' }
    ],
    deliverables: [
      { title: 'Operating map', body: 'Who does what, where data enters, where it is checked and which decisions need a human.' },
      { title: 'Product and UX architecture', body: 'Roles, permissions, core screens and a prototype tested with the people who will use it.' },
      { title: 'Full-stack build', body: 'A maintainable application with a clear database model, server-side validation and audit history.' },
      { title: 'Integration', body: 'Connections to existing tools, payments or messaging with retries and a safe failure path.' },
      { title: 'Launch and documentation', body: 'Migration, training, monitoring and a handover your team can own.' }
    ],
    demo: {
      title: 'Turn a manual workflow into a product',
      intro: 'Choose a stage to see the screen and control the team would need. Illustrative workflow.',
      note: 'Illustrative software concept. Final scope follows discovery.',
      options: [
        { label: 'Intake', title: 'Capture the work once', body: 'One structured form replaces email and spreadsheet entry. Required fields are based on what happens next.', metric: '1', metricLabel: 'source of truth', points: ['Guided intake', 'Validation at entry', 'Owner assigned automatically'] },
        { label: 'Review', title: 'Make the decision visible', body: 'A queue with the right context, clear status and a recorded reason for each decision.', metric: '3', metricLabel: 'decision states', points: ['Pending, held, approved', 'Context panel', 'Audit note'] },
        { label: 'Automate', title: 'Remove the repetitive step', body: 'Notifications, documents and status changes happen reliably, with a human override.', metric: '1', metricLabel: 'repeatable path', points: ['Trigger rules', 'Template documents', 'Failure alert'] },
        { label: 'Learn', title: 'Show where time is lost', body: 'A simple view of volume, cycle time and bottlenecks that helps the team improve the process.', metric: '4', metricLabel: 'useful measures', points: ['Volume', 'Cycle time', 'Backlog', 'Exceptions'] }
      ]
    },
    process: discovery,
    faqs: [
      { question: 'How do you avoid a huge, risky build?', answer: 'We ship the smallest useful version first, put it in front of real users, and expand only after the core workflow is proven.' },
      { question: 'Who owns the code?', answer: 'You do. The repository, accounts and documentation are handed over, and we do not lock you into a proprietary runtime.' },
      { question: 'Can it connect to our existing systems?', answer: 'Yes, where those systems expose a safe API. We confirm access, rate limits and data ownership during discovery.' }
    ],
    related: ['mobile-app-development', 'ai-business-automation', 'website-development'],
    workSlugs: ['orbit', 'casa-lumen', 'aura']
  },
  {
    slug: 'ai-business-automation',
    serviceId: 'ai',
    number: '10',
    name: 'AI & Business Automation',
    short: 'AI & automation',
    kicker: 'Useful automation, not theatre',
    headline: 'Let the repetitive work run itself.',
    intro:
      'We automate the work that repeats and add AI only where it improves the result. The goal is a calmer operation with faster replies, fewer errors and a human still in control of the important decisions.',
    proof: 'Workflow mapping, assistant design, integrations and human handoff rules.',
    problems: [
      { title: 'The team copies data between tools', body: 'Enquiries, orders and updates are retyped. Errors creep in and nobody has time for the work that matters.' },
      { title: 'AI is added without a job', body: 'A chatbot is bolted onto the site without knowledge, boundaries or a route to a person. It creates more work than it saves.' },
      { title: 'Nobody can see what happened', body: 'Automations fail silently. There is no log, alert or owner when a step breaks.' }
    ],
    deliverables: [
      { title: 'Automation opportunity map', body: 'Tasks ranked by time saved, error risk and how safely they can be automated.' },
      { title: 'Assistant and prompt design', body: 'A defined role, verified knowledge, refusal rules and a clear handoff to a human.' },
      { title: 'Workflow build', body: 'Triggers, steps and retries across your existing tools, with test data before launch.' },
      { title: 'Human review points', body: 'Approval steps for anything sensitive, with a visible queue and an audit trail.' },
      { title: 'Monitoring', body: 'Failure alerts, a simple log and a monthly review of what the automation actually saves.' }
    ],
    demo: {
      title: 'A safe path from question to human',
      intro: 'Choose a step to see how an assistant should behave. This is a design example, not a live AI service.',
      note: 'Illustrative automation design. AI answers are verified and limited to approved knowledge.',
      options: [
        { label: 'Understand', title: 'Ask before recommending', body: 'The assistant identifies the business and the actual need instead of firing a generic service list.', metric: '3', metricLabel: 'useful questions', points: ['Business type', 'Current bottleneck', 'Timeline and owner'] },
        { label: 'Answer', title: 'Use approved knowledge only', body: 'Services, process and indicative ranges come from a maintained source. No invented results or guarantees.', metric: '1', metricLabel: 'verified source', points: ['Service catalogue', 'Process facts', 'Pricing boundaries'] },
        { label: 'Act', title: 'Save the qualified lead', body: 'With consent, the conversation becomes a CRM record with a short, useful summary.', metric: '1', metricLabel: 'clear record', points: ['Consent captured', 'Summary and intent', 'Source and transcript'] },
        { label: 'Hand off', title: 'Know when a human should step in', body: 'Complex, sensitive or high-value conversations route to a person with the context attached.', metric: '1', metricLabel: 'human route', points: ['Escalation triggers', 'Contact details shared', 'No dead ends'] }
      ]
    },
    process: discovery,
    faqs: [
      { question: 'Will the AI invent prices or results?', answer: 'It is instructed and constrained to use approved knowledge, say when something is indicative, and hand off when it does not know. We test those boundaries before launch.' },
      { question: 'Which tools can you connect?', answer: 'Common CRMs, spreadsheets, email and messaging tools with safe APIs. The exact list is confirmed after we see your stack and data rules.' },
      { question: 'Does this replace our team?', answer: 'No. It removes repetitive steps and gives the team better context. Decisions, relationships and exceptions stay with people.' }
    ],
    related: ['custom-software', 'lead-generation', 'mobile-app-development'],
    workSlugs: ['orbit', 'mesa', 'casa-lumen']
  }
];

export const industryPages: IndustryPage[] = [
  {
    slug: 'restaurants',
    name: 'Restaurants',
    kicker: 'Food, atmosphere, bookings',
    headline: 'Turn a hungry scroll into a table booked.',
    intro:
      'A restaurant site has to do three things well: make the food feel real, make the visit easy, and keep the kitchen and floor team in control. We build that whole path.',
    problems: [
      'Menus are PDFs that are hard to read on a phone.',
      'The booking link is buried below a large hero image.',
      'Social content looks good but never points to a clear next step.'
    ],
    offers: [
      { title: 'Menu and booking experience', body: 'A fast mobile menu, clear hours and a booking action that is always within reach.', serviceSlug: 'website-development' },
      { title: 'Food and atmosphere content', body: 'A repeatable reel and photo system that makes the room and the plate feel genuine.', serviceSlug: 'social-media-marketing' },
      { title: 'Local discovery', body: 'Search and map presence for “restaurant near me” and the dishes people search for.', serviceSlug: 'seo' },
      { title: 'Direct orders and offers', body: 'A clear ordering path and campaigns that bring people back without constant discounting.', serviceSlug: 'ecommerce-development' }
    ],
    demo: {
      title: 'The first screen a hungry guest sees',
      intro: 'Choose what the guest needs to see. Illustrative restaurant concept.',
      note: 'Illustrative hospitality concept. Not a client performance claim.',
      options: [
        { label: 'Menu', title: 'Let the food lead', body: 'Readable menu sections, honest descriptions and prices without a download.', metric: '1 tap', metricLabel: 'to the menu', points: ['Phone-first menu', 'Dietary notes', 'Featured dishes'] },
        { label: 'Book', title: 'Keep the table one tap away', body: 'A persistent booking action with party size and time visible before the form.', metric: '3', metricLabel: 'booking fields', points: ['Date and party', 'Time slots', 'Confirmation details'] },
        { label: 'Visit', title: 'Answer the practical questions', body: 'Address, parking, hours and accessibility answered before the guest has to call.', metric: '1', metricLabel: 'visit panel', points: ['Map and directions', 'Hours and closures', 'Access and parking'] },
        { label: 'Return', title: 'Give a reason to come back', body: 'Seasonal menus and events, not a permanent discount that trains the guest to wait.', metric: '1', metricLabel: 'seasonal reason', points: ['New menu note', 'Event listing', 'Quiet email opt-in'] }
      ]
    },
    conceptSlug: 'mesa',
    faqs: [
      { question: 'Can you connect our existing booking system?', answer: 'Yes, if it provides a safe booking link or API. We confirm the flow and test it on a phone before launch.' },
      { question: 'Do you photograph the food?', answer: 'We can art-direct the shoot and design the content system. Photography is quoted with the production partner.' },
      { question: 'Can you manage our social channels?', answer: 'Yes. We can run strategy and production, or coach the in-house team with a repeatable calendar.' }
    ]
  },
  {
    slug: 'education',
    name: 'Education',
    kicker: 'Trust before enrolment',
    headline: 'Make the programme feel worth the decision.',
    intro:
      'Choosing a course is a trust decision. We turn the programme, the outcomes and the learning experience into a clear path from curiosity to a qualified enrolment conversation.',
    problems: [
      'Course pages list modules but not what a learner will be able to do.',
      'Enquiries are collected without knowing the learner’s goal or readiness.',
      'The site is slow on the phones students actually use.'
    ],
    offers: [
      { title: 'Programme pages', body: 'Outcomes, curriculum, faculty and fees structured for a real enrolment decision.', serviceSlug: 'website-development' },
      { title: 'Qualified enquiry flow', body: 'A short form that captures the goal, background and timeline before a counsellor calls.', serviceSlug: 'lead-generation' },
      { title: 'Student stories', body: 'Verified learner journeys, shared with permission, instead of invented placement claims.', serviceSlug: 'social-media-marketing' },
      { title: 'Search for intent', body: 'Pages for the questions learners search before they shortlist a programme.', serviceSlug: 'seo' }
    ],
    demo: {
      title: 'A programme page that answers the doubt',
      intro: 'Choose the question a prospective learner is asking. Illustrative education concept.',
      note: 'Illustrative education concept. Outcomes are shown only when verified.',
      options: [
        { label: 'Outcome', title: 'Say what changes', body: 'A concrete capability and the work a learner will be able to do, not a vague promise.', metric: '1', metricLabel: 'clear outcome', points: ['Capability statement', 'Example project', 'Assessment method'] },
        { label: 'Fit', title: 'Help them check the fit', body: 'Time commitment, prerequisites and learning format stated before the sales call.', metric: '4', metricLabel: 'fit checks', points: ['Weekly hours', 'Starting level', 'Format', 'Support model'] },
        { label: 'Proof', title: 'Show real learner work', body: 'Projects and verified journeys, with permission and clear labels.', metric: '3', metricLabel: 'proof formats', points: ['Learner project', 'Verified story', 'Faculty detail'] },
        { label: 'Enrol', title: 'Make the conversation useful', body: 'A qualified enquiry and a counsellor brief, not an immediate pressure call.', metric: '1', metricLabel: 'qualified path', points: ['Goal question', 'Timeline', 'Consent and privacy'] }
      ]
    },
    conceptSlug: 'orbit',
    faqs: [
      { question: 'Can you advertise programmes?', answer: 'Yes, with honest creative and a qualified enquiry path. We do not claim placements, salary increases or rankings that cannot be verified.' },
      { question: 'Do you build learning portals?', answer: 'We can build authenticated portals with role-based access as custom software. Scope follows a discovery of the learning and admin workflows.' },
      { question: 'Can our counsellors update content?', answer: 'Yes. Programme pages and FAQs can be managed through a CMS with a review step.' }
    ]
  },
  {
    slug: 'healthcare',
    name: 'Healthcare',
    kicker: 'Clarity, privacy, care',
    headline: 'A calm digital front door for care.',
    intro:
      'Healthcare visitors are often anxious and short on time. We build clear, accessible information and simple appointment paths, with privacy and clinical boundaries respected.',
    problems: [
      'Appointment information is scattered across pages and PDFs.',
      'Medical claims and language are not reviewed or compliant.',
      'Forms ask for sensitive information before trust is established.'
    ],
    offers: [
      { title: 'Clinic and service pages', body: 'Accessible information about services, clinicians, hours and what to expect.', serviceSlug: 'website-development' },
      { title: 'Appointment flow', body: 'A short, privacy-aware request path with a phone alternative and clear response time.', serviceSlug: 'lead-generation' },
      { title: 'Local search presence', body: 'Accurate location, hours and service information for people searching nearby.', serviceSlug: 'seo' },
      { title: 'Patient communication', body: 'Reminders and follow-ups automated carefully, with human review for clinical messages.', serviceSlug: 'ai-business-automation' }
    ],
    demo: {
      title: 'A calmer appointment request',
      intro: 'Choose a step to see how the experience reduces uncertainty. Illustrative healthcare concept.',
      note: 'Illustrative design concept. Not medical advice or a compliance certificate.',
      options: [
        { label: 'Understand', title: 'Explain what happens next', body: 'The service, the first visit and the practical details in plain language.', metric: '1', metricLabel: 'clear first step', points: ['Service explanation', 'What to bring', 'Accessibility notes'] },
        { label: 'Request', title: 'Ask only what is needed', body: 'Minimal fields, a clear privacy note and a phone route for anyone who prefers it.', metric: '4', metricLabel: 'form fields', points: ['Name and contact', 'Reason, optional', 'Preferred time', 'Privacy notice'] },
        { label: 'Confirm', title: 'Set expectations honestly', body: 'A response window and a named contact instead of an automated “we will call you”.', metric: '1', metricLabel: 'response promise', points: ['Response window', 'Contact route', 'Reschedule path'] },
        { label: 'Access', title: 'Design for everyone', body: 'Readable type, keyboard access and sufficient contrast across the patient journey.', metric: '0', metricLabel: 'blocking barriers', points: ['Keyboard flow', 'Contrast check', 'Screen-reader labels'] }
      ]
    },
    conceptSlug: 'casa-lumen',
    faqs: [
      { question: 'Can you write medical content?', answer: 'We structure and edit information your clinical team approves. Medical claims are reviewed by a qualified person on your side.' },
      { question: 'Is the site compliant?', answer: 'We follow privacy-aware design and accessibility practice, but compliance depends on your jurisdiction and clinical workflow. Your team confirms the final requirements.' },
      { question: 'Can patients book directly?', answer: 'We can add booking if your practice management system supports it safely. Otherwise the request path routes to your existing process.' }
    ]
  },
  {
    slug: 'real-estate',
    name: 'Real Estate',
    kicker: 'Property, proof, follow-up',
    headline: 'Make the property easier to believe in.',
    intro:
      'Property buyers compare, revisit and hesitate. We build clear listings, honest visual content and a follow-up path that keeps serious buyers moving without pressure.',
    problems: [
      'Listings are photo dumps without floor plans or context.',
      'Enquiries go to a shared inbox with no owner or response time.',
      'The same lead is called by three people, or by nobody.'
    ],
    offers: [
      { title: 'Project and listing pages', body: 'Location, plans, specifications and availability in a scannable structure.', serviceSlug: 'website-development' },
      { title: 'Qualified site visits', body: 'Budget, timeline and intent captured before a site visit is scheduled.', serviceSlug: 'lead-generation' },
      { title: 'Property campaigns', body: 'Targeted Meta and search campaigns with creative that matches the project stage.', serviceSlug: 'meta-ads' },
      { title: 'Lead routing', body: 'Automatic owner assignment and follow-up reminders with human override.', serviceSlug: 'ai-business-automation' }
    ],
    demo: {
      title: 'The listing page a serious buyer needs',
      intro: 'Choose the buyer’s question. Illustrative property concept.',
      note: 'Illustrative property concept. Availability and prices must come from the developer.',
      options: [
        { label: 'Location', title: 'Show the real context', body: 'Map, commute, schools and daily needs, not just a rendered skyline.', metric: '1', metricLabel: 'location view', points: ['Map with surroundings', 'Commute notes', 'Neighbourhood facts'] },
        { label: 'Plans', title: 'Make the space legible', body: 'Floor plans, carpet area and orientation with a clear comparison.', metric: '3', metricLabel: 'plan views', points: ['Floor plan', 'Area breakdown', 'Unit comparison'] },
        { label: 'Trust', title: 'Separate fact from render', body: 'Label renders, approvals and completion dates honestly. Show what is verified.', metric: '1', metricLabel: 'clear label', points: ['Render label', 'Approval status', 'Completion source'] },
        { label: 'Visit', title: 'Qualify the site visit', body: 'Budget, timeline and decision role asked before a sales person travels.', metric: '4', metricLabel: 'fit questions', points: ['Budget range', 'Timeline', 'Purpose', 'Decision maker'] }
      ]
    },
    conceptSlug: 'casa-lumen',
    faqs: [
      { question: 'Can you connect our CRM?', answer: 'Yes, where the CRM exposes a safe API or webhook. We map lead source, project interest and owner before launch.' },
      { question: 'Do you produce property renders?', answer: 'We art-direct the visual system and can work with a render partner. We always label renders as renders.' },
      { question: 'Can you run campaigns for one project?', answer: 'Yes. We scope the project, audience and sales capacity first so the campaign does not create more leads than the team can follow up.' }
    ]
  },
  {
    slug: 'retail',
    name: 'Retail',
    kicker: 'From shelf to screen',
    headline: 'Make the brand worth choosing in store and online.',
    intro:
      'Retail growth comes from repeat customers, not only new ones. We connect the brand, the store experience and the campaigns that bring people back for a real reason.',
    problems: [
      'The online store looks different from the physical store.',
      'Discounts train customers to wait instead of building preference.',
      'The team cannot see which products or campaigns create repeat buyers.'
    ],
    offers: [
      { title: 'Brand and retail design', body: 'A coherent identity and content system across packaging, store and digital.', serviceSlug: 'website-development' },
      { title: 'Commerce experience', body: 'Product discovery, cart and checkout designed around real buying questions.', serviceSlug: 'ecommerce-development' },
      { title: 'Retention campaigns', body: 'Useful follow-up based on purchase behaviour, not blanket discounts.', serviceSlug: 'meta-ads' },
      { title: 'Store and campaign analytics', body: 'A simple view of products, repeat rate and campaign contribution.', serviceSlug: 'ai-business-automation' }
    ],
    demo: {
      title: 'Build preference, not a discount habit',
      intro: 'Choose a retail moment to see the useful next step. Illustrative retail concept.',
      note: 'Illustrative retail concept. No revenue or retention guarantee.',
      options: [
        { label: 'Discover', title: 'Make the range easy to enter', body: 'Clear collections and a useful filter order based on how people actually shop.', metric: '1', metricLabel: 'clear entry point', points: ['Intent-led collections', 'Useful filters', 'Editorial context'] },
        { label: 'Buy', title: 'Remove checkout doubt', body: 'Costs, delivery and returns answered before the customer has to ask.', metric: '3', metricLabel: 'doubt removers', points: ['Delivery clarity', 'Guest checkout', 'Returns policy'] },
        { label: 'Keep', title: 'Make care and use easy', body: 'A useful confirmation and care guidance that protects the product and the relationship.', metric: '1', metricLabel: 'useful follow-up', points: ['Care guide', 'Order tracking', 'Easy exchange path'] },
        { label: 'Return', title: 'Give a reason beyond a coupon', body: 'New arrivals, restocks and relevant bundles based on what the customer bought.', metric: '1', metricLabel: 'relevant reason', points: ['Restock alert', 'Complementary product', 'Preference controls'] }
      ]
    },
    conceptSlug: 'aura',
    faqs: [
      { question: 'Can you connect our POS and online store?', answer: 'It depends on the POS provider and its API. We review inventory and customer data rules before proposing an integration.' },
      { question: 'Do you run retention campaigns?', answer: 'Yes, with consent-aware audiences and useful content. We do not promise a repeat-purchase rate.' },
      { question: 'Can you design packaging too?', answer: 'Yes. Brand systems can include packaging and retail collateral alongside the digital experience.' }
    ]
  },
  {
    slug: 'hospitality',
    name: 'Hospitality',
    kicker: 'Desire, trust, direct bookings',
    headline: 'Make the stay feel real before they book.',
    intro:
      'A hotel or venue sells a feeling and a promise. We build the visual world, the practical detail and a direct booking path that competes with the marketplaces.',
    problems: [
      'Guests book through platforms that take a commission.',
      'The site shows beautiful rooms but hides the practical details.',
      'Seasonal offers are hard to update and never reach past guests.'
    ],
    offers: [
      { title: 'Property website', body: 'Rooms, spaces, location and booking in one fast, atmospheric experience.', serviceSlug: 'website-development' },
      { title: 'Direct booking flow', body: 'Clear rates and a short path that gives guests a reason to book direct.', serviceSlug: 'ecommerce-development' },
      { title: 'Visual content system', body: 'Photography and short-form video that show the stay honestly and consistently.', serviceSlug: 'social-media-marketing' },
      { title: 'Seasonal campaigns', body: 'Timely offers to past guests and relevant audiences with clear terms.', serviceSlug: 'meta-ads' }
    ],
    demo: {
      title: 'From inspiration to a direct booking',
      intro: 'Choose a guest moment to see what the interface must show. Illustrative hospitality concept.',
      note: 'Illustrative hospitality concept. Rates and availability are examples only.',
      options: [
        { label: 'Inspire', title: 'Sell the feeling honestly', body: 'The room, the light and the experience, with real photography and no misleading crops.', metric: '1', metricLabel: 'honest hero', points: ['Real room photography', 'Atmosphere note', 'Location context'] },
        { label: 'Choose', title: 'Compare rooms clearly', body: 'Size, occupancy, view and inclusions in one readable comparison.', metric: '4', metricLabel: 'room facts', points: ['Room size', 'Occupancy', 'View', 'Inclusions'] },
        { label: 'Book', title: 'Make direct the better path', body: 'A clear direct benefit, transparent total and a short booking flow.', metric: '1', metricLabel: 'clear total', points: ['Direct benefit', 'Taxes and fees', 'Flexible cancellation'] },
        { label: 'Return', title: 'Stay in touch usefully', body: 'A quiet follow-up with seasonal reasons to return, not daily discounts.', metric: '1', metricLabel: 'seasonal note', points: ['Seasonal opening', 'Local event', 'Preference centre'] }
      ]
    },
    conceptSlug: 'casa-lumen',
    faqs: [
      { question: 'Can you integrate our booking engine?', answer: 'Yes, if it provides a safe embed or API. We test rates, dates and mobile behaviour before launch.' },
      { question: 'Do you produce hotel photography?', answer: 'We art-direct the shoot and can work with a production partner. The property approves all images before use.' },
      { question: 'Can you help fill low season?', answer: 'We can build a seasonal campaign around a real reason to visit and measure direct bookings, not just clicks.' }
    ]
  },
  {
    slug: 'ecommerce',
    name: 'Ecommerce',
    kicker: 'Conversion beyond the click',
    headline: 'A store that earns the second order.',
    intro:
      'For an online brand, the website is the shop, the salesperson and the receipt. We design the full commerce experience around discovery, trust and a reason to return.',
    problems: [
      'Traffic arrives but product pages do not answer the buying questions.',
      'Checkout loses people at shipping or account creation.',
      'Every campaign depends on a discount to work.'
    ],
    offers: [
      { title: 'Store experience', body: 'Collection, product and checkout flows built around real customer doubt.', serviceSlug: 'ecommerce-development' },
      { title: 'Product content system', body: 'A scalable template for images, descriptions and comparison across the catalogue.', serviceSlug: 'website-development' },
      { title: 'Performance campaigns', body: 'Creative and offer testing connected to product-level measurement.', serviceSlug: 'meta-ads' },
      { title: 'Retention and automation', body: 'Useful follow-up and care journeys with consent and preference controls.', serviceSlug: 'ai-business-automation' }
    ],
    demo: {
      title: 'A product page that closes the doubt gap',
      intro: 'Choose a doubt to see the page element that answers it. Illustrative commerce concept.',
      note: 'Illustrative store concept. No conversion or revenue guarantee.',
      options: [
        { label: 'Will it fit?', title: 'Make size concrete', body: 'A size guide with real measurements and a comparison to familiar products.', metric: '1', metricLabel: 'fit answer', points: ['Measurement guide', 'Model details', 'Exchange clarity'] },
        { label: 'Is it good?', title: 'Show material and making', body: 'Close detail, honest material notes and care guidance instead of a wall of adjectives.', metric: '3', metricLabel: 'proof details', points: ['Material close-up', 'Construction note', 'Care guidance'] },
        { label: 'When?', title: 'Be clear about delivery', body: 'Dispatch time, cost and tracking stated before checkout, with no surprise fees.', metric: '1', metricLabel: 'delivery promise', points: ['Dispatch window', 'Delivery cost', 'Tracking path'] },
        { label: 'What if?', title: 'Make returns safe', body: 'A short, fair returns policy and an easy path to use it.', metric: '1', metricLabel: 'returns path', points: ['Plain-language policy', 'Return request', 'Refund timing'] }
      ]
    },
    conceptSlug: 'aura',
    faqs: [
      { question: 'Can you improve an existing store without a rebuild?', answer: 'Often, yes. We start with the product and checkout path, fix the highest-friction points, then decide whether a rebuild is justified.' },
      { question: 'Do you manage ads as well?', answer: 'Yes. Commerce campaigns can be part of the engagement, with product-level reporting and honest creative.' },
      { question: 'Can you handle catalogue migration?', answer: 'Yes. We inventory products, variants, URLs and integrations, then protect search traffic with redirects.' }
    ]
  }
];

export const serviceBySlug = new Map(servicePages.map((page) => [page.slug, page]));
export const industryBySlug = new Map(industryPages.map((page) => [page.slug, page]));
