import type { Metadata } from 'next';
import PrivacyNotice from '@/components/site/PrivacyNotice';
import { getAppSettings } from '@/lib/data/settings';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Privacy notice — Scalekit',
  description: 'How Scalekit collects, uses, stores and deletes the details you share through project briefs and the assistant.'
};

export default async function PrivacyPage() {
  const settings = await getAppSettings();
  const notice = String(settings.privacy_notice || '');
  const retentionDays = Number(settings.retention_days || 365);
  const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'hello@scalekit.studio';

  return <PrivacyNotice notice={notice} retentionDays={retentionDays} contactEmail={contactEmail} />;
}
