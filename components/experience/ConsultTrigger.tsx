'use client';

import React from 'react';
import { consultContextFor, type ConsultContext } from '@/lib/consult-context';

/** Opens the single consultation dialog from anywhere on the site. */
export default function ConsultTrigger({
  label,
  className = 'xp-btn xp-btn--blue',
  children,
  withIcon = true,
  context,
  onClick
}: {
  label?: string;
  className?: string;
  children?: React.ReactNode;
  withIcon?: boolean;
  context?: Partial<ConsultContext>;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        onClick?.();
        const base = consultContextFor(window.location.pathname);
        window.dispatchEvent(new CustomEvent('scalekit:consult', { detail: { context: { ...base, ...context } } }));
      }}
    >
      <span>{children ?? label}</span>
      {withIcon ? (
        <span className="xp-btn-icon" aria-hidden="true">
          ↗
        </span>
      ) : null}
    </button>
  );
}
