-- Seed reference data (services catalogue and concept portfolio).
-- Migration: 20261223100002_seed

INSERT INTO services (slug, name, description, deliverables, sort_order, active) VALUES
  ('social', 'Social media marketing & management', 'A social presence with a point of view. Editorial world, content engine and community rhythm.', '["Channel strategy","Editorial calendar","Content production","Community management"]'::jsonb, 1, true),
  ('paid-media', 'Meta Ads & Google Ads', 'Media buying built around creative, not just targeting. Message, audience and measurement connected.', '["Full-funnel strategy","Campaign management","Creative testing","Measurement setup"]'::jsonb, 2, true),
  ('lead-generation', 'Lead generation & performance marketing', 'Offer design, the landing path and qualification system around leads your team can close.', '["Offer design","Landing experiences","Lead qualification","CRM handoff"]'::jsonb, 3, true),
  ('creative', 'Creative advertising, reels & content strategy', 'Campaign concepts, short-form video, copy direction and production direction.', '["Campaign concepts","Reels & short form","Copy direction","Production direction"]'::jsonb, 4, true),
  ('commerce', 'Websites & e-commerce development', 'Fast, tactile storefronts and marketing sites with room for the team to run.', '["Digital art direction","Responsive build","Commerce systems","CMS & analytics"]'::jsonb, 5, true),
  ('webapps', 'Custom web applications', 'Product discovery, UX architecture, full-stack builds, launch and support.', '["Product discovery","UX architecture","Full-stack build","Launch & support"]'::jsonb, 6, true),
  ('mobile', 'Android & iOS app development', 'Lean mobile product design and cross-platform builds.', '["Mobile product design","React Native build","API integration","Store release"]'::jsonb, 7, true),
  ('ux', 'UI/UX design', 'Research, flows, interface design, design systems and prototypes.', '["Research & flows","Interface design","Design systems","Prototyping"]'::jsonb, 8, true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO portfolio_projects (slug, title, category, description, image, case_study, is_concept, published, sort_order) VALUES
  ('aura', 'Aura', 'Concept — beauty & commerce', 'A quiet skincare ritual, translated into an editorial commerce world.', '/assets/work/aura.jpg', NULL, true, false, 1),
  ('orbit', 'Orbit', 'Concept — fintech product', 'A clearer way to see where money moves. Product design for a calmer finance app.', '/assets/work/orbit.jpg', NULL, true, false, 2),
  ('casa-lumen', 'Casa Lumen', 'Concept — hospitality', 'A boutique stay with a strong sense of place, from first look to booked room.', '/assets/work/casa.jpg', NULL, true, false, 3),
  ('mesa', 'Mesa', 'Concept — food & culture', 'A neighbourhood restaurant with the confidence of a design house.', '/assets/work/restaurant.jpg', NULL, true, false, 4)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO app_settings (key, value) VALUES
  ('retention_days', '365'::jsonb),
  ('privacy_notice', '"We collect the details you submit in the project brief or chatbot so we can respond to your enquiry. We never sell your data. Contact us to request access or deletion."'::jsonb)
ON CONFLICT (key) DO NOTHING;
