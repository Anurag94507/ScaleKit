'use client';

import { useEffect, type RefObject } from 'react';

/**
 * Scroll motion for the existing public concept pages, not their operating
 * systems. No layout changes, timers, pinned sections, wheel handlers or
 * dependencies. Actual scroll position drives reversible transforms.
 */
const HERO = 'section:is(.mn-hero,.av-hero,.dxg-hero,.dxr-hero,.dxs-hero,.dxre-hero,.dxe-hero,.dxc-hero)';
const HERO_MEDIA = '> img, .mn-hero-media > img, .dxs-hero-img > img, .dxe-hero-media figure > img, .dxc-hero-img > img, .dxc-hero-product > img';
const HERO_COPY = '.mn-hero-copy, .av-hero-inner, .dxg-hero-inner, .dxr-hero-inner, .dxs-hero-copy, .dxre-hero-inner, .dxe-hero-copy, .dxc-hero-copy';
const HERO_DETAIL = '.mn-hero-card, .dxs-hero-badge, .dxe-hero-card, .dxe-hero-stamp, .dxc-hero-round';
const SECTIONS = 'section:is(.mn-shop,.mn-care,.mn-strip,.mn-track,.av-section,.av-cta,.dx-section,.dxr-gallery,.demo-services,.dx-convert)';
const HEADINGS = '.mn-sec-head, .av-sec-head, .dx-section-head, .demo-services-head, h2';
const CARDS = '.mn-product, .av-faculty-card, .av-gallery figure, .av-intro-points > div, .dxg-plan, .dxg-coach, .dxg-slot, .dxr-dish, .dxs-service, .dxre-card, .dxe-course, .dxc-card, .demo-services-grid article';
const FIGURES = 'figure > img, .av-life-grid img, .dxe-campus-grid img, .dxs-gallery img';
type Kind = 'hero-media' | 'hero-copy' | 'hero-detail' | 'heading' | 'card' | 'photo';
type Entry = { kind: Kind; section: HTMLElement; index: number };
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const ease = (n: number) => 1 - Math.pow(1 - clamp(n), 3);

export default function DemoScrollMotion({ rootRef, slug }: { rootRef: RefObject<HTMLDivElement | null>; slug: string }) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !('IntersectionObserver' in window)) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const nodes = new Map<HTMLElement, Entry>();
    const visible = new Set<HTMLElement>();
    let frame = 0;
    let dirty = false;
    let observer: IntersectionObserver | undefined;

    function reset(el: HTMLElement) {
      el.removeAttribute('data-sk-motion');
      el.removeAttribute('data-sk-progress');
      for (const name of ['--sk-y', '--sk-x', '--sk-scale', '--sk-alpha']) el.style.removeProperty(name);
    }

    function collect() {
      if (!root) return;
      const next = new Map<HTMLElement, Entry>();
      const register = (element: HTMLElement, kind: Kind, section: HTMLElement, index = 0) => {
        if (!next.has(element)) next.set(element, { kind, section, index });
      };
      root.querySelectorAll<HTMLElement>(HERO).forEach((section) => {
        section.querySelectorAll<HTMLElement>(HERO_MEDIA.split(',').map((s) => ':scope ' + s.trim()).join(',')).forEach((el) => register(el, 'hero-media', section));
        section.querySelectorAll<HTMLElement>(HERO_COPY).forEach((el) => register(el, 'hero-copy', section));
        section.querySelectorAll<HTMLElement>(HERO_DETAIL).forEach((el) => register(el, 'hero-detail', section));
      });
      root.querySelectorAll<HTMLElement>(SECTIONS).forEach((section) => {
        // Preserve form controls, live data, navigation, sticky headers and modals.
        section.querySelectorAll<HTMLElement>(HEADINGS).forEach((el) => {
          if (!el.parentElement?.closest('.mn-sec-head,.av-sec-head,.dx-section-head,.demo-services-head')) register(el, 'heading', section);
        });
        section.querySelectorAll<HTMLElement>(CARDS).forEach((el, i) => register(el, 'card', section, i % 4));
        section.querySelectorAll<HTMLElement>(FIGURES).forEach((el, i) => {
          if (!el.closest(CARDS)) register(el, 'photo', section, i % 3);
        });
        if (section.classList.contains('dx-convert')) {
          const image = section.querySelector<HTMLElement>(':scope > img');
          if (image) register(image, 'hero-media', section);
        }
      });
      for (const el of nodes.keys()) {
        if (!next.has(el)) { observer?.unobserve(el); visible.delete(el); nodes.delete(el); reset(el); }
      }
      for (const [el, entry] of next) {
        if (!nodes.has(el)) {
          nodes.set(el, entry);
          observer?.observe(el);
        } else nodes.set(el, entry);
      }
    }

    function paint() {
      frame = 0;
      if (!root || reduced.matches) return;
      if (dirty) { dirty = false; collect(); }
      const vh = Math.max(window.innerHeight, 1);
      const mobile = window.innerWidth < 700;
      const sectionRects = new Map<HTMLElement, DOMRect>();
      // First read all positions; then write styles. This avoids read/write layout thrash.
      const updates: { el: HTMLElement; progress: number; y: number; x: number; scale: number; alpha: number }[] = [];
      for (const el of visible) {
        const entry = nodes.get(el);
        if (!entry || !el.isConnected) continue;
        const { kind, section, index } = entry;
        let sectionRect = sectionRects.get(section);
        if (!sectionRect) { sectionRect = section.getBoundingClientRect(); sectionRects.set(section, sectionRect); }
        let p = 0, y = 0, x = 0, scale = 1, alpha = 1;
        if (kind.startsWith('hero')) {
          // Hero starts exactly in its original position; depth appears as it scrolls away.
          p = clamp(-sectionRect.top / Math.max(1, sectionRect.height));
          if (kind === 'hero-media') { y = p * (mobile ? 25 : 66); scale = 1 + p * 0.14; }
          if (kind === 'hero-copy') y = -p * (mobile ? 20 : 46);
          if (kind === 'hero-detail') y = -p * (mobile ? 30 : 64);
        } else {
          // Compute from the un-translated layout position, avoiding feedback oscillation.
          const rect = el.getBoundingClientRect();
          const lastY = Number.parseFloat(el.style.getPropertyValue('--sk-y')) || 0;
          const top = rect.top - lastY;
          p = clamp((vh - top - index * 16) / (vh * 0.48));
          const e = ease(p);
          if (kind === 'heading') { y = (1 - e) * (mobile ? 24 : 48); alpha = 0.68 + e * 0.32; }
          if (kind === 'card') { y = (1 - e) * (mobile ? 18 : 36); alpha = 0.78 + e * 0.22; }
          if (kind === 'photo') {
            // Slow photo layers (including gallery images) give visible reverse-scroll depth.
            y = (1 - e) * (mobile ? 12 : 28);
            scale = 1 + (1 - e) * 0.08;
          }
        }
        updates.push({ el, progress: p, y, x, scale, alpha });
      }
      for (const { el, progress, y, x, scale, alpha } of updates) {
        const entry = nodes.get(el);
        if (!entry) continue;
        el.dataset.skMotion = entry.kind;
        el.dataset.skProgress = progress.toFixed(3);
        el.style.setProperty('--sk-y', y.toFixed(2) + 'px');
        el.style.setProperty('--sk-x', x.toFixed(2) + 'px');
        el.style.setProperty('--sk-scale', scale.toFixed(4));
        el.style.setProperty('--sk-alpha', alpha.toFixed(3));
      }
      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      root.style.setProperty('--sk-demo-progress', String(clamp(window.scrollY / max)));
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        const el = target as HTMLElement;
        if (isIntersecting) visible.add(el);
        else { visible.delete(el); reset(el); }
      });
      schedule();
    }, { rootMargin: '120px 0px', threshold: 0 });

    function preferenceChanged() {
      if (reduced.matches) {
        root?.removeAttribute('data-sk-scroll');
        nodes.forEach((_, el) => reset(el));
        root?.style.removeProperty('--sk-demo-progress');
      } else { root?.setAttribute('data-sk-scroll', 'on'); dirty = true; schedule(); }
    }
    const mutation = new MutationObserver(() => { dirty = true; schedule(); });
    mutation.observe(root, { childList: true, subtree: true });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    reduced.addEventListener('change', preferenceChanged);
    preferenceChanged();
    return () => {
      observer?.disconnect();
      mutation.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      reduced.removeEventListener('change', preferenceChanged);
      if (frame) cancelAnimationFrame(frame);
      root.removeAttribute('data-sk-scroll');
      root.style.removeProperty('--sk-demo-progress');
      nodes.forEach((_, el) => reset(el));
    };
  }, [rootRef, slug]);
  return null;
}
