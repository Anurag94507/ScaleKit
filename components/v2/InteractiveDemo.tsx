'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import RestaurantDemo from '@/components/demos/restaurants/Demo';
import GymDemo from '@/components/demos/gyms/Demo';
import SalonDemo from '@/components/demos/salons/Demo';
import RealEstateDemo from '@/components/demos/real-estate/Demo';
import EducationDemo from '@/components/demos/education/Demo';
import EcommerceDemo from '@/components/demos/ecommerce/Demo';
import MediNovaDemo from '@/components/demos/pharmacy/MediNova';
import AureviaDemo from '@/components/demos/university/Demo';
import DemoIndustryPanel from '@/components/experience/DemoIndustryPanel';
import DemoScrollMotion from '@/components/motion/DemoScrollMotion';

type DemoSlug =
  | 'medinova'
  | 'aurevia'
  | 'restaurants'
  | 'gyms'
  | 'salons'
  | 'real-estate'
  | 'education'
  | 'ecommerce';

type Toast = { text: string } | null;

const demoMeta: Record<
  DemoSlug,
  { name: string; brand: string; businessType: string; image: string }
> = {
  medinova: {
    name: 'Pharmacy platform',
    brand: 'MediNova',
    businessType: 'Healthcare or pharmacy',
    image: '/assets/demos/pharmacy/hero.jpg'
  },
  aurevia: {
    name: 'University platform',
    brand: 'Aurevia',
    businessType: 'Education',
    image: '/assets/demos/university/hero.jpg'
  },
  restaurants: {
    name: 'Restaurant',
    brand: 'Mesa',
    businessType: 'Restaurant or cafe',
    image: '/assets/demos/restaurant/hero.jpg'
  },
  gyms: {
    name: 'Gym & fitness',
    brand: 'Ironforge',
    businessType: 'Healthcare',
    image: '/assets/demos/gym/hero.jpg'
  },
  salons: {
    name: 'Salon & beauty',
    brand: 'Élan',
    businessType: 'Professional services',
    image: '/assets/demos/salon/hero.jpg'
  },
  'real-estate': {
    name: 'Real estate',
    brand: 'Estate',
    businessType: 'Real estate',
    image: '/assets/demos/real-estate/hero.jpg'
  },
  education: {
    name: 'Education',
    brand: 'Aster Academy',
    businessType: 'Education',
    image: '/assets/demos/education/hero.jpg'
  },
  ecommerce: {
    name: 'E-commerce',
    brand: 'Aura',
    businessType: 'Retail or ecommerce',
    image: '/assets/demos/ecommerce/hero.jpg'
  }
};

function ToastBar({ toast }: { toast: Toast }) {
  if (!toast) return null;
  return (
    <div className="dx-toast dx-toast--success" role="status" aria-live="polite">
      {toast.text}
    </div>
  );
}

export default function InteractiveDemo({ slug }: { slug: DemoSlug }) {
  const meta = demoMeta[slug];
  const pageRef = useRef<HTMLDivElement>(null);
  const [toast, setToast] = useState<Toast>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Every demo opens at the top, even after a previous demo was scrolled.
  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
  }, [slug]);

  function showToast(text: string) {
    setToast({ text });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 3600);
  }

  function addToBrief() {
    const detail = {
      serviceId: 'commerce',
      label: 'Commerce',
      businessType: meta.businessType,
      note: `Demo explored: ${meta.brand} (${meta.name} website). Wants a similar build.`
    };
    try {
      sessionStorage.setItem('scalekit-brief-selection', JSON.stringify(detail));
    } catch {
      /* storage is optional */
    }
    window.dispatchEvent(new CustomEvent('scalekit:brief', { detail }));
  }

  const content = useMemo(() => {
    switch (slug) {
      case 'medinova':
        return <MediNovaDemo onToast={showToast} />;
      case 'aurevia':
        return <AureviaDemo onToast={showToast} />;
      case 'restaurants':
        return <RestaurantDemo onToast={showToast} />;
      case 'gyms':
        return <GymDemo onToast={showToast} />;
      case 'salons':
        return <SalonDemo onToast={showToast} />;
      case 'real-estate':
        return <RealEstateDemo onToast={showToast} />;
      case 'education':
        return <EducationDemo onToast={showToast} />;
      case 'ecommerce':
        return <EcommerceDemo onToast={showToast} />;
      default:
        return null;
    }
  }, [slug]);

  return (
    <div className="v2-page dx-page" data-demo={slug} ref={pageRef}>
      <DemoScrollMotion rootRef={pageRef} slug={slug} />
      <div className="dx-topbar">
        <a href="/" className="dx-topbar-brand" aria-label="ScaleKit home">
          ScaleK<span className="sk-it">it</span>
        </a>
        <span className="dx-topbar-mid">
          <i aria-hidden="true" /> Concept demo — {meta.brand} · {meta.name}
        </span>
        <div className="dx-topbar-actions">
          <a href="/demos/">All demos</a>
          <a href="/contact/" className="dx-topbar-cta" onClick={addToBrief}>
            Start a project ↗
          </a>
        </div>
      </div>

      {content}

      <DemoIndustryPanel slug={slug} />

      <section className="dx-convert" style={{ '--dx-bg': meta.image } as React.CSSProperties}>
        <img src={meta.image} alt="" aria-hidden="true" loading="lazy" />
        <div className="dx-shell dx-convert-inner">
          <p className="dx-kicker">Like this world?</p>
          <h2>
            Want a website this <em>alive?</em>
          </h2>
          <p>
            Tell us about your business and we will shape a similar experience around your goals.
            This page is a concept demo — no real business, booking or payment is involved.
          </p>
          <div className="dx-convert-actions">
            <a href="/contact/" className="dx-btn dx-btn--light" onClick={addToBrief}>
              Start a similar project <span aria-hidden="true">↗</span>
            </a>
            <a href="/demos/" className="dx-btn dx-btn--outline-light">
              Explore all seven demos
            </a>
          </div>
        </div>
      </section>

      <ToastBar toast={toast} />
    </div>
  );
}
