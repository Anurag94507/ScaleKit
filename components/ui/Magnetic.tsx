'use client';

import { useRef } from 'react';

type Props = {
  children: React.ReactNode;
  className?: string;
  strength?: number;
};

export default function Magnetic({ children, className = '', strength = 0.16 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);

  function move(event: React.PointerEvent<HTMLSpanElement>) {
    if (event.pointerType !== 'mouse') return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left - rect.width / 2) * strength;
    const y = (event.clientY - rect.top - rect.height / 2) * strength;
    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);
    el.classList.add('is-magnetic');
  }

  function leave() {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--mx', '0px');
    el.style.setProperty('--my', '0px');
    el.classList.remove('is-magnetic');
  }

  return (
    <span
      ref={ref}
      className={`magnetic ${className}`.trim()}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      {children}
    </span>
  );
}
