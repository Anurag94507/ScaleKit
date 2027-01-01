import type { Metadata } from 'next';

export const publicSiteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://scalekit.in').replace(/\/+$/, '');
export const socialImage = {
  url: publicSiteUrl + '/images/social/scalekit-share-v53.jpg',
  secureUrl: publicSiteUrl + '/images/social/scalekit-share-v53.jpg',
  type: 'image/jpeg',
  width: 1200,
  height: 630,
  alt: 'ScaleKit India — Websites, mobile apps and Meta Ads'
};

/** The source metadata is also the exported HTML metadata; no separate HTML rewrite. */
export function withSiteSocial(metadata: Metadata, fallbackRoute = '/'): Metadata {
  const canonical = metadata.alternates?.canonical || fallbackRoute;
  const route = typeof canonical === 'string' ? canonical : String(canonical);
  const title = typeof metadata.title === 'string' ? metadata.title : 'ScaleKit India | Website Development, Mobile Apps & Meta Ads';
  const description = metadata.description || 'ScaleKit India — Website development, mobile apps and Meta Ads.';
  return {
    ...metadata,
    alternates: { ...metadata.alternates, canonical: route },
    openGraph: {
      type: 'website', title, description, siteName: 'ScaleKit', locale: 'en_IN', url: route, images: [socialImage]
    },
    twitter: { card: 'summary_large_image', title, description, images: [{ url: socialImage.url, alt: socialImage.alt }] }
  };
}
