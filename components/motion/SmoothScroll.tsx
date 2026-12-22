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
        window.__scalekitScrollTo?.(target);
      });
    };
    document.addEventListener('click', onAnchorClick);

    const prefersStatic = reduced();
    const ctx = gsap.context(() => {
      const reveals = gsap.utils.toArray<HTMLElement>('[data-reveal]');
      if (prefersStatic) {
        gsap.set(reveals, { clearProps: 'all', autoAlpha: 1, y: 0 });
        return;
      }
      reveals.forEach((element) => {
        gsap.fromTo(
          element,
          { y: 32, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: element,
              start: 'top 96%',
              end: 'top 74%',
              scrub: 0.5,
              invalidateOnRefresh: true
            }
          }
        );
      });
    });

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
      if (prefersStatic) gsap.set('[data-reveal]', { autoAlpha: 1, y: 0, clearProps: 'transform' });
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
      window.removeEventListener('load', onLoad);
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('orientationchange', onResizeRefresh);
      reduceQuery.removeEventListener('change', onViewportChange);
      document.removeEventListener('click', onAnchorClick);
      pendingImages.forEach((image) => {
        image.removeEventListener('load', refresh);
        image.removeEventListener('error', refresh);
      });
      delete window.__scalekitScrollTo;
      ctx.revert();
      stopLenis();
      root.classList.remove('js-motion', 'js-still');
    };
  }, []);

  return null;
}
