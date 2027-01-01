'use client';

import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import WelcomePopup from './WelcomePopup';
import { consultContextFor, type ConsultContext } from '@/lib/consult-context';

/**
 * One consultation dialog for the whole site, plus a single quiet widget.
 * The widget carries both the callback request and the assistant, so the page
 * never shows two floating buttons that can cover controls.
 */
export default function ConsultLauncher() {
  const pathname = usePathname() || '/';
  const autoOpen = pathname === '/' || pathname === '/index.html';
  const [signal, setSignal] = useState(0);
  const [active, setActive] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);
  useEffect(() => {
    const footer = document.querySelector('footer.xp-footer');
    setFooterVisible(false);
    if (!footer || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => setFooterVisible(entry.isIntersecting), { threshold: 0 });
    observer.observe(footer);
    return () => observer.disconnect();
  }, [pathname]);
  useEffect(() => { const handler = (e:Event)=>setChatOpen(Boolean((e as CustomEvent).detail)); window.addEventListener('scalekit:chat-state',handler); return ()=>window.removeEventListener('scalekit:chat-state',handler); },[]);
  const [context, setContext] = useState<ConsultContext>(() => consultContextFor(pathname));
  const onOpenChange = useCallback((next: boolean) => setActive(next), []);

  useEffect(() => {
    setContext(consultContextFor(pathname));
  }, [pathname]);

  useEffect(() => {
    const onConsult = (event: Event) => {
      const detail = (event as CustomEvent<{ context?: ConsultContext }>).detail;
      setContext(detail?.context || consultContextFor(window.location.pathname));
      setSignal((value) => value + 1);
    };
    window.addEventListener('scalekit:consult', onConsult as EventListener);
    return () => window.removeEventListener('scalekit:consult', onConsult as EventListener);
  }, []);

  // Demo pages carry their own ScaleKit bar; the widget stays out of their way.
  const showDock = !pathname.startsWith('/demos/');

  return (
    <>
      <WelcomePopup
        autoOpen={autoOpen}
        openSignal={signal}
        defaultContext={context}
        onOpenChange={onOpenChange}
      />
      {showDock ? (
        <div className="v41-dock" hidden={active || hidden || chatOpen || footerVisible}>
          <button
            type="button"
            className="v41-dock-main"
            aria-haspopup="dialog"
            aria-label="Talk to Anurag. Free consultation."
            onClick={() => window.dispatchEvent(new CustomEvent('scalekit:consult'))}
          >
            <span className="v41-dock-avatar" aria-hidden="true">
              <img src="/images/team/anurag-mishra-studio-96.webp" alt="Anurag Mishra, ScaleKit team leader" width="40" height="40" loading="lazy" />
            </span>
            <span>
              <strong>Talk to Anurag</strong>
              <small>Free callback</small>
            </span>
          </button>
          <button
            type="button"
            className="v41-dock-ask"
            onClick={() => window.dispatchEvent(new CustomEvent('scalekit:ask'))}
            aria-label="Ask ScaleKit assistant"
          >
            Ask AI
          </button>
          <button
            type="button"
            className="v41-dock-hide"
            onClick={() => setHidden(true)}
            aria-label="Hide contact widget"
          >
            ×
          </button>
        </div>
      ) : null}
    </>
  );
}
