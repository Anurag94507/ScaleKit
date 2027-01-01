import { withSiteSocial } from '@/lib/site-social-metadata';
import type { Metadata } from 'next';
import PrivacyNotice from '@/components/site/PrivacyNotice';

export const metadata: Metadata = withSiteSocial({
  title: 'Privacy notice — ScaleKit',
  description:
    'How ScaleKit collects, uses, stores and deletes the details you share through project briefs and the assistant.'
}, '/privacy/');

export default function PrivacyPage() {
  return (
    <PrivacyNotice
      notice="We collect the details you submit in the project brief or chatbot so we can respond to your enquiry. We never sell your data. Contact us to request access or deletion."
      retentionDays={365}
      contactEmail={process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'hello@scalekit.studio'}
    />
  );
}
