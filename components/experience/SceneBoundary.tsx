'use client';

import React from 'react';

type Props = { children: React.ReactNode; fallback?: React.ReactNode };

/** Keeps the page usable if a WebGL scene fails at runtime. */
export default class SceneBoundary extends React.Component<Props, { failed: boolean }> {
  constructor(props: Props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    /* The poster artwork underneath stays visible. */
  }

  render() {
    if (this.state.failed) return this.props.fallback ?? null;
    return this.props.children;
  }
}
