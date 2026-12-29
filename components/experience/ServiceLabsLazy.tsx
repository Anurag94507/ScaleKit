'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';

const ServiceLabs = dynamic(() => import('./ServiceLabs'), {
  ssr: false,
  loading: () => <p className="labs-loading">Loading the interactive service labs…</p>
});

/**
 * The five service labs load only when the section approaches the viewport.
 * The homepage and the first demo screen never pay for this JavaScript.
 */
export default function ServiceLabsLazy() {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || show) return;
    if (!('IntersectionObserver' in window)) {
      setShow(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShow(true);
          observer.disconnect();
        }
      },
      { rootMargin: '400px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [show]);

  return (
    <div ref={ref} id="service-labs">
      {show ? <ServiceLabs /> : <p className="labs-loading">Interactive labs load when you reach this section.</p>}
    </div>
  );
}
