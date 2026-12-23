-- Row Level Security
-- Migration: 20261223100001_rls
--
-- Model:
--   * RLS is enabled on every application table with a default-deny posture.
--   * No policies are granted to anon or authenticated. The public Supabase
--     REST API therefore cannot read or write any customer data.
--   * The Next.js server connects with DATABASE_URL (the database owner role,
--     which bypasses RLS) and enforces admin authorisation in app code.
--   * If Supabase service_role exists, it gets an explicit policy so a
--     server-side Supabase client would also keep working.

DO $$
DECLARE
  t TEXT;
  tables TEXT[] := ARRAY[
    'profiles', 'inquiries', 'chat_sessions', 'chat_messages', 'leads',
    'lead_notes', 'lead_status_history', 'clients', 'projects',
    'portfolio_projects', 'consultations', 'knowledge_documents',
    'knowledge_chunks', 'services', 'admin_sessions',
    'password_reset_tokens', 'audit_logs', 'rate_events', 'app_settings',
    'notifications', 'notification_deliveries', 'llm_diagnostics',
    'schema_migrations'
  ];
BEGIN
  FOREACH t IN ARRAY tables LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
  END LOOP;

  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
    FOREACH t IN ARRAY tables LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_service_role_all', t);
      EXECUTE format(
        'CREATE POLICY %I ON public.%I FOR ALL TO service_role USING (true) WITH CHECK (true)',
        t || '_service_role_all', t
      );
    END LOOP;
  END IF;

  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    FOREACH t IN ARRAY tables LOOP
      EXECUTE format('REVOKE ALL ON TABLE public.%I FROM anon', t);
    END LOOP;
  END IF;

  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    FOREACH t IN ARRAY tables LOOP
      EXECUTE format('REVOKE ALL ON TABLE public.%I FROM authenticated', t);
    END LOOP;
  END IF;
END $$;
