import Nav from '@/components/site/Nav';
import Hero from '@/components/site/Hero';
import Marquee from '@/components/site/Marquee';
import Manifesto from '@/components/site/Manifesto';
import BrandJourney from '@/components/site/BrandJourney';
import Services from '@/components/site/Services';
import Work from '@/components/site/Work';
import Process from '@/components/site/Process';
import Integrated from '@/components/site/Integrated';
import Contact from '@/components/site/Contact';
import Footer from '@/components/site/Footer';
import Chat from '@/components/site/Chat';
import { getPublishedProjects } from '@/lib/data/public-portfolio';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://scalekit.pages.dev';

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: 'Scalekit',
  url: siteUrl,
  description:
    'Independent digital growth studio for brand, social media, paid media, websites, web applications and mobile apps.',
  slogan: 'Get seen. Get chosen.',
  areaServed: 'Worldwide',
  serviceType: [
    'Social media marketing',
    'Meta Ads',
    'Google Ads',
    'Lead generation',
    'Content strategy',
    'Website development',
    'E-commerce development',
    'Web application development',
    'Mobile app development',
    'UI/UX design'
  ]
};

// Portfolio entries come from the database when they are published. The
// helper falls back to the built-in concept projects, so the grid never blanks.
export const revalidate = 300;

export default async function HomePage() {
  const workItems = await getPublishedProjects();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <Nav />
      <main id="main">
        <Hero />
        <Marquee />
        <Manifesto />
        <Services />
        <BrandJourney />
        <Integrated />
        <Work items={workItems} />
        <Process />
        <Contact />
      </main>
      <Footer />
      <Chat />
    </>
  );
}
