import Link from 'next/link';

type Props = {
  notice: string;
  retentionDays: number;
  contactEmail: string;
};

export default function PrivacyNotice({ notice, retentionDays, contactEmail }: Props) {
  return (
    <main style={{ minHeight: '100vh', background: '#F5F3EE', color: '#141414', padding: '48px 20px 72px' }}>
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        <Link href="/" style={{ color: '#303CE9', fontSize: 14, fontWeight: 600, textDecoration: 'none' }}>
          ← Back to Scalekit
        </Link>
        <p style={{ margin: '28px 0 8px', fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#6c6a62' }}>
          Privacy notice
        </p>
        <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', lineHeight: 1.08, letterSpacing: '-0.03em', margin: '0 0 20px' }}>
          Your details, handled with care.
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.65, color: '#3b3a35', marginBottom: 24 }}>{notice}</p>

        <section style={{ background: '#fff', border: '1px solid #e9e6de', borderRadius: 16, padding: '22px 24px', marginBottom: 16 }}>
          <h2 style={{ fontSize: 18, margin: '0 0 10px' }}>What we collect</h2>
          <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.7, color: '#3b3a35' }}>
            <li>Project brief details: name, work email, optional company and phone, service, budget range, timeline and message.</li>
            <li>Chatbot messages, the selected language and a random session ID stored in your browser.</li>
            <li>Security data: a hashed IP address for rate limiting, and administrative audit logs.</li>
          </ul>
        </section>

        <section style={{ background: '#fff', border: '1px solid #e9e6de', borderRadius: 16, padding: '22px 24px', marginBottom: 16 }}>
          <h2 style={{ fontSize: 18, margin: '0 0 10px' }}>Why we use it</h2>
          <p style={{ margin: 0, lineHeight: 1.65, color: '#3b3a35' }}>
            We use these details only to reply to your enquiry, prepare a scope or proposal, and follow up with you.
            We never sell your details. We ask for contact details in the assistant only with your permission. We never
            ask for passwords, OTPs, card details or advertising account credentials.
          </p>
        </section>

        <section style={{ background: '#fff', border: '1px solid #e9e6de', borderRadius: 16, padding: '22px 24px', marginBottom: 16 }}>
          <h2 style={{ fontSize: 18, margin: '0 0 10px' }}>Retention</h2>
          <p style={{ margin: 0, lineHeight: 1.65, color: '#3b3a35' }}>
            Enquiries and related lead records are kept for up to {retentionDays} days after the last contact, unless a
            longer period is needed for an active project or required by law. Old records are removed with a manual,
            audited retention cleanup.
          </p>
        </section>

        <section style={{ background: '#fff', border: '1px solid #e9e6de', borderRadius: 16, padding: '22px 24px', marginBottom: 16 }}>
          <h2 style={{ fontSize: 18, margin: '0 0 10px' }}>Access, correction and deletion</h2>
          <p style={{ margin: '0 0 10px', lineHeight: 1.65, color: '#3b3a35' }}>
            Email{' '}
            <a href={`mailto:${contactEmail}?subject=Data%20request`} style={{ color: '#303CE9', fontWeight: 600 }}>
              {contactEmail}
            </a>{' '}
            with the subject &ldquo;Data request&rdquo; to ask for a copy, correction or deletion of your details. Include the
            reference number from your brief if you have it. The studio deletes a customer&apos;s enquiries, leads, private
            notes, linked chatbot conversations and consultations from the admin dashboard.
          </p>
          <p style={{ margin: 0, lineHeight: 1.65, color: '#3b3a35' }}>
            Chatbot sessions are kept only as long as needed to support your enquiry or improve service quality. You can
            ask the studio to delete a conversation at any time.
          </p>
        </section>

        <section style={{ background: '#fff', border: '1px solid #e9e6de', borderRadius: 16, padding: '22px 24px' }}>
          <h2 style={{ fontSize: 18, margin: '0 0 10px' }}>Service providers</h2>
          <p style={{ margin: 0, lineHeight: 1.65, color: '#3b3a35' }}>
            We use Supabase (PostgreSQL database), Google Gemini (AI assistant), Resend (transactional email) and our
            hosting provider to run this website. Credentials stay on the server and are never sent to your browser.
          </p>
        </section>
      </div>
    </main>
  );
}
