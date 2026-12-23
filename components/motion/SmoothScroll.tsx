'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

type ScrollTarget = string | number | HTMLElement;
type ScrollOptions = { offset?: number; duration?: number; immediate?: boolean };

declare global {
  interface Window {
    __scalekitScrollTo?: (target: ScrollTarget, options?: ScrollOptions) => void;
  }
}

export default function SmoothScroll() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('js-motion');
    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stillParam = new URLSearchParams(window.location.search).has('still');
    if (stillParam) root.classList.add('js-still');

    const reduced = () => reduceQuery.matches || stillParam;
    const headerOffset = () =>
      (document.querySelector<HTMLElement>('.site-nav')?.offsetHeight ?? 74) + 14;

    let lenis: Lenis | null = null;
    let lenisRaf: ((time: number) => void) | null = null;

    const canUseLenis = () =>
      !reduced() &&
      window.innerWidth >= 1024 &&
      window.matchMedia('(pointer: fine)').matches;

    const startLenis = () => {
      if (lenis) return;
      lenis = new Lenis({
        duration: 1.05,
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1,
        lerp: 0.1
      });
      lenis.on('scroll', ScrollTrigger.update);
      lenisRaf = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(lenisRaf);
      gsap.ticker.lagSmoothing(0);
    };

    const stopLenis = () => {
      if (lenisRaf) gsap.ticker.remove(lenisRaf);
      if (lenis) {
        lenis.off('scroll', ScrollTrigger.update);
        lenis.destroy();
      }
      lenis = null;
      lenisRaf = null;
    };

    if (canUseLenis()) startLenis();

    // Handle hash navigation on initial load / direct links. Run after fonts
    // and layout settle, and once more on load for late layout shifts. Stop
    // as soon as the visitor scrolls or presses a key, so we never pull them back.
    let userMoved = false;
    const markUserMoved = () => {
      userMoved = true;
    };
    window.addEventListener('wheel', markUserMoved, { passive: true });
    window.addEventListener('touchstart', markUserMoved, { passive: true });
    window.addEventListener('keydown', markUserMoved);

    const handleInitialHash = () => {
      if (userMoved) return;
      const hash = window.location.hash;
      if (!hash || hash === '#') return;
      const target = document.getElementById(hash.slice(1));
      if (!target) return;
      const navHeight = document.querySelector<HTMLElement>('.site-nav')?.offsetHeight ?? 74;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight;
      window.__scalekitScrollTo?.(Math.max(0, top), { offset: 0, duration: 0, immediate: true });
    };
    const initialHashTimers = [
      window.setTimeout(handleInitialHash, 140),
      window.setTimeout(handleInitialHash, 500),
      window.setTimeout(handleInitialHash, 1000)
    ];
    window.addEventListener('load', handleInitialHash);
    if (document.fonts?.ready) {
      document.fonts.ready.then(handleInitialHash).catch(() => undefined);
    }

    // Hash changes while the page is open (links, back/forward, typed hash).
    const onHashChange = () => {
      const hash = window.location.hash;
      if (!hash || hash === '#top') {
        window.__scalekitScrollTo?.(0, { offset: 0, duration: 0, immediate: true });
        return;
      }
      const target = document.getElementById(hash.slice(1));
      if (!target) return;
      const navHeight = document.querySelector<HTMLElement>('.site-nav')?.offsetHeight ?? 74;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight;
      window.__scalekitScrollTo?.(Math.max(0, top), { offset: 0, duration: 0, immediate: true });
    };
    window.addEventListener('hashchange', onHashChange);

    const onViewportChange = () => {
      if (canUseLenis()) startLenis();
      else stopLenis();
    };
    window.addEventListener('resize', onViewportChange, { passive: true });
    reduceQuery.addEventListener('change', onViewportChange);

    window.__scalekitScrollTo = (target, options = {}) => {
      const offset = options.offset ?? -headerOffset();
      const immediate = options.immediate ?? false;
      if (lenis) {
        lenis.scrollTo(target, {
          offset,
          duration: options.duration ?? 1.25,
          immediate,
          force: true
        });
        return;
      }
      if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: immediate || reduced() ? 'auto' : 'smooth' });
        return;
      }
      const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top: Math.max(0, top), behavior: immediate || reduced() ? 'auto' : 'smooth' });
    };

    const onAnchorClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (event.button && event.button !== 0) return;
      const link = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link) return;
      const id = link.getAttribute('href');
      if (!id || id === '#') return;

      if (id === '#top') {
        event.preventDefault();
        history.replaceState(null, '', id);
        requestAnimationFrame(() => {
          window.__scalekitScrollTo?.(0, { offset: 0 });
        });
        return;
      }

      const target = document.getElementById(id.slice(1));
      if (!target) return;
      event.preventDefault();
      history.replaceState(null, '', id);
      // Wait one frame so the mobile menu can close and release scroll lock.
      requestAnimationFrame(() => {
        const navHeight = document.querySelector<HTMLElement>('.site-nav')?.offsetHeight ?? 74;
        const top = target.getBoundingClientRect().top + window.scrollY - navHeight;
        window.__scalekitScrollTo?.(Math.max(0, top), { offset: 0 });
      });
    };
    document.addEventListener('click', onAnchorClick);

    // Reveals are CSS animations triggered by an observer. Content is visible
    // by default, so a failed script or missing observer never hides it.
    const reveals = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (reduced()) {
      reveals.forEach((element) => element.classList.add('is-inview'));
    }
    let revealObserver: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window && reveals.length) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-inview');
              revealObserver?.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
      );
      reveals.forEach((element) => revealObserver?.observe(element));
    }

    const refresh = () => ScrollTrigger.refresh();
    let resizeTimer: number | undefined;
    const onResizeRefresh = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 180);
    };
    const onLoad = () => {
      ScrollTrigger.refresh();
    };

    const pendingImages = Array.from(document.images).filter((image) => !image.complete);
    pendingImages.forEach((image) => {
      image.addEventListener('load', refresh, { once: true });
      image.addEventListener('error', refresh, { once: true });
    });

    window.addEventListener('load', onLoad);
    window.addEventListener('orientationchange', onResizeRefresh);
    if (document.fonts?.ready) {
      document.fonts.ready.then(refresh).catch(() => undefined);
    }

    return () => {
      window.clearTimeout(resizeTimer);
      initialHashTimers.forEach((timer) => window.clearTimeout(timer));
      window.removeEventListener('wheel', markUserMoved);
      window.removeEventListener('touchstart', markUserMoved);
      window.removeEventListener('keydown', markUserMoved);
      window.removeEventListener('load', onLoad);
      window.removeEventListener('load', handleInitialHash);
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('orientationchange', onResizeRefresh);
      reduceQuery.removeEventListener('change', onViewportChange);
      document.removeEventListener('click', onAnchorClick);
      pendingImages.forEach((image) => {
        image.removeEventListener('load', refresh);
        image.removeEventListener('error', refresh);
      });
      revealObserver?.disconnect();
      reveals.forEach((element) => element.classList.remove('is-inview'));
      delete window.__scalekitScrollTo;
      stopLenis();
      root.classList.remove('js-motion', 'js-still');
    };
  }, []);

  return null;
}
