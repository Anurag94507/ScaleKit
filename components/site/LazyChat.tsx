'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';

const Chat = dynamic(() => import('./Chat'), { ssr: false, loading: () => null });

/**
 * The assistant loads only when the contact widget asks for it. It no longer
 * shows a second floating button, so one widget controls the whole contact path.
 */
export default function LazyChat() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onAsk = () => { setShow(true); window.dispatchEvent(new CustomEvent('scalekit:chat-state', {detail:true})); };
    window.addEventListener('scalekit:ask', onAsk);
    return () => window.removeEventListener('scalekit:ask', onAsk);
  }, []);

  const dismiss = useCallback(() => {
    setShow(false);
    window.dispatchEvent(new CustomEvent('scalekit:chat-state', {detail:false}));
    requestAnimationFrame(() => document.querySelector<HTMLElement>('.v41-dock-ask')?.focus());
  }, []);

  if (!show) return null;
  return <Chat startOpen managed onDismiss={dismiss} />;
}
