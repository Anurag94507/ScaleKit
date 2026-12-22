import 'server-only';
import { getDb } from '@/lib/db';

export function seedKnowledgeBase() {
  const db = getDb();

  // Check if already seeded
  const count = (db.prepare('SELECT COUNT(*) as c FROM knowledge_documents').get() as { c: number }).c;
  if (count > 0) return;

  const docs = [
    {
      title: 'Scalekit Company Overview',
      category: 'company',
      content: `Scalekit is an independent digital growth studio that connects brand, marketing, websites and digital products. Marketing and product are built as one loop: attention needs a destination, and a destination needs attention. The studio provides: social media marketing and management, Meta Ads and Google Ads, lead generation and performance marketing, creative advertising, reels and content strategy, websites and e-commerce development, custom web applications, Android and iOS app development, and UI/UX design. The studio takes on a limited number of projects at a time. A person reviews every brief.`,
      published: 1
    },
    {
      title: 'Scalekit Services Overview',
      category: 'services',
      content: `Scalekit offers eight core services: 1) Social media marketing and management - channel strategy, editorial planning, content production, community management. 2) Meta Ads and Google Ads - full-funnel paid media, creative testing, measurement across Meta and Google. 3) Lead generation and performance marketing - offer design, landing experiences, lead qualification, CRM handoff. 4) Creative advertising, reels and content strategy - campaign concepts, short-form video, copy direction, production direction. 5) Websites and e-commerce development - responsive marketing sites and storefronts, commerce systems, CMS, analytics. 6) Custom web applications - product discovery, UX architecture, full-stack builds, launch and support. 7) Android and iOS app development - mobile product design, cross-platform builds, API integration, store release. 8) UI/UX design - research, flows, interface design, design systems, prototypes.`,
      published: 1
    },
    {
      title: 'Scalekit Process',
      category: 'process',
      content: `Scalekit works in four moves: Listen (understand the business, audience and category), Frame (define positioning and creative direction), Make (design and build the campaign, site or product with a senior team), Grow (connect media, content and product learning into one improvement loop). A project starts with a short brief and a clear scope. Strategy, design, media and engineering sit in the same team, so the idea and the build stay connected.`,
      published: 1
    },
    {
      title: 'Scalekit Pricing and Commercial',
      category: 'commercial',
      content: `Pricing depends on scope. Scalekit does not publish a universal price because a landing page, a full campaign system and a custom app are different pieces of work. A short brief or call is used to agree a clear scope and fixed proposal. The studio takes on a limited number of projects at a time. The project brief is the best way to check availability. Contact: use the project brief on the website or email hello@scalekit.studio. A person reviews every brief.`,
      published: 1
    },
    {
      title: 'Scalekit Proof and Results Policy',
      category: 'proof',
      content: `Concept projects on the site are clearly labelled as concept work. Scalekit does not publish invented client results or testimonials. Real client work and verified numbers are shared only with client permission. The studio never guarantees revenue, leads, rankings or advertising performance.`,
      published: 1
    },
    {
      title: 'Scalekit Languages',
      category: 'languages',
      content: `Scalekit Assistant supports English, Hindi and Hinglish. Reply in English, Hindi or Hinglish, matching the language and script the visitor uses. Hinglish means natural Hindi written in Latin script.`,
      published: 1
    },
    {
      title: 'Scalekit Contact and Support',
      category: 'contact',
      content: `Contact Scalekit via the project brief form on the website or email hello@scalekit.studio. WhatsApp contact is available when a verified business number is configured. A person reviews every brief. For a human conversation, direct the visitor to the project brief or email hello@scalekit.studio. The studio does not request passwords, OTPs, card details or advertising account credentials.`,
      published: 1
    }
  ];

  const insert = db.prepare(
    `INSERT INTO knowledge_documents (title, category, content, published) VALUES (?, ?, ?, ?)`
  );

  const insertMany = db.transaction(() => {
    for (const doc of docs) {
      insert.run(doc.title, doc.category, doc.content, doc.published);
    }
  });

  insertMany();
}