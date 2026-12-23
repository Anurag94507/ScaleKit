// Visual + behaviour QA for the public site.
// Usage: node scripts/visual-qa.mjs <mode>
//   shots   capture section screenshots at 1440 and 390
//   audit   layout, overflow, console, scroll, accordion, no-JS and keyboard checks
import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const BASE = process.env.QA_BASE_URL || 'http://127.0.0.1:3000';
const OUT = resolve(process.cwd(), 'screenshots');
const CHROME =
  process.env.QA_CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9333;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function launch() {
  const profile = mkdtempSync(join(tmpdir(), 'scalekit-qa-'));
  const proc = spawn(
    CHROME,
    [
      '--headless=new',
      `--remote-debugging-port=${PORT}`,
      `--user-data-dir=${profile}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--hide-scrollbars',
      '--window-size=1440,900',
      'about:blank'
    ],
    { stdio: 'ignore' }
  );

  let version = null;
  for (let i = 0; i < 60; i += 1) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (res.ok) {
        version = await res.json();
        break;
      }
    } catch {
      /* not ready */
    }
    await sleep(250);
  }
  if (!version) throw new Error('Chrome did not start');

  const res = await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, {
    method: 'PUT'
  });
  const target = await res.json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((ok, fail) => {
    ws.addEventListener('open', ok);
    ws.addEventListener('error', fail);
  });

  let nextId = 1;
  const pending = new Map();
  const listeners = new Map();
  ws.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve: done, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else done(message.result);
      return;
    }
    if (message.method && listeners.has(message.method)) {
      listeners.get(message.method).forEach((fn) => fn(message.params));
    }
  });

  const send = (method, params = {}) =>
    new Promise((done, reject) => {
      const id = nextId;
      nextId += 1;
      pending.set(id, { resolve: done, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

  const on = (method, fn) => {
    if (!listeners.has(method)) listeners.set(method, []);
    listeners.get(method).push(fn);
  };

  const logs = { console: [], exceptions: [], failedRequests: [] };
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Network.enable');
  on('Runtime.consoleAPICalled', (params) => {
    if (params.type === 'error' || params.type === 'warning') {
      logs.console.push({
        type: params.type,
        text: params.args.map((a) => a.value ?? a.description ?? '').join(' ')
      });
    }
  });
  on('Runtime.exceptionThrown', (params) => {
    logs.exceptions.push(
      params.exceptionDetails?.exception?.description || params.exceptionDetails?.text
    );
  });
  on('Network.loadingFailed', (params) => {
    if (!params.canceled) logs.failedRequests.push(params.errorText || 'failed');
  });

  const evaluate = async (expression) => {
    const result = await send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true
    });
    if (result.exceptionDetails) {
      throw new Error(
        result.exceptionDetails.exception?.description || 'evaluate failed'
      );
    }
    return result.result?.value;
  };

  const viewport = async (width, height = 900, mobile = false) => {
    await send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile
    });
  };

  const goto = async (url, settle = 1400) => {
    logs.console.length = 0;
    logs.exceptions.length = 0;
    logs.failedRequests.length = 0;
    await send('Page.navigate', { url });
    for (let i = 0; i < 80; i += 1) {
      await sleep(150);
      const ready = await evaluate('document.readyState');
      if (ready === 'complete') break;
    }
    await sleep(settle);
  };

  const scrollTo = async (selector, offset = 0) => {
    await evaluate(`(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) return;
      const nav = document.querySelector('.site-nav')?.offsetHeight ?? 74;
      const top = el.getBoundingClientRect().top + window.scrollY - nav + ${offset};
      if (window.__scalekitScrollTo) window.__scalekitScrollTo(Math.max(0, top), { duration: 0, immediate: true, offset: 0 });
      else window.scrollTo(0, Math.max(0, top));
    })()`);
    await sleep(700);
  };

  const wheel = async (deltaY) => {
    await send('Input.dispatchMouseEvent', {
      type: 'mouseWheel',
      x: 700,
      y: 450,
      deltaX: 0,
      deltaY
    });
  };

  const shot = async (name) => {
    mkdirSync(OUT, { recursive: true });
    await sleep(450);
    const result = await send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: false,
      fromSurface: true
    });
    writeFileSync(join(OUT, name), Buffer.from(result.data, 'base64'));
    return name;
  };

  const freshLogs = () => ({
    console: [...logs.console],
    exceptions: [...logs.exceptions],
    failed: [...logs.failedRequests]
  });

  const close = async () => {
    try {
      ws.close();
    } catch {
      /* ignore */
    }
    proc.kill();
    try {
      rmSync(profile, { recursive: true, force: true });
    } catch {
      /* ignore */
    }
  };

  return {
    send,
    on,
    evaluate,
    viewport,
    goto,
    scrollTo,
    wheel,
    shot,
    freshLogs,
    close,
    logs
  };
}

const mode = process.argv[2] || 'shots';
const browser = await launch();
let exitCode = 0;

try {
  if (mode === 'throttle') {
    await browser.viewport(390, 844, true);
    await browser.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 150,
      downloadThroughput: 200 * 1024,
      uploadThroughput: 80 * 1024
    });
    await browser.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const started = Date.now();
    await browser.send('Page.navigate', { url: `${BASE}/` });
    let h1At = null;
    let loadedAt = null;
    const samples = [];
    for (let i = 0; i < 40; i += 1) {
      await sleep(400);
      const state = await browser.evaluate(`(() => {
        const h1 = document.querySelector('.hero-title');
        const r = h1?.getBoundingClientRect();
        return {
          ready: document.readyState,
          h1: Boolean(h1 && r && r.width > 0 && getComputedStyle(h1).opacity === '1' && getComputedStyle(h1).visibility === 'visible'),
          text: h1?.textContent?.replace(/\\s+/g, ' ').trim() || null,
          overflowX: document.documentElement.scrollWidth > innerWidth + 1,
          font: h1 ? getComputedStyle(h1).fontFamily.split(',')[0] : null
        };
      })()`);
      const t = Date.now() - started;
      if (state.h1 && h1At === null) h1At = t;
      if (state.ready === 'complete' && loadedAt === null) loadedAt = t;
      if (i % 3 === 0 || loadedAt !== null) samples.push({ t, ...state });
      if (loadedAt !== null && t > loadedAt + 1200) break;
    }
    await browser.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    await browser.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 0,
      downloadThroughput: -1,
      uploadThroughput: -1
    });
    console.log(JSON.stringify({ h1VisibleAtMs: h1At, loadedAtMs: loadedAt, samples, logs: browser.freshLogs() }, null, 2));
  }

  if (mode === 'shots') {
    await browser.viewport(1440, 900);
    await browser.goto(`${BASE}/`);
    await browser.shot('after-hero-1440.png');

    for (const [name, selector, offset] of [
      ['after-studio-1440.png', '#studio', 0],
      ['after-capabilities-1440.png', '#services', 40],
      ['after-cap-marketing-1440.png', '#cap-marketing', 20],
      ['after-cap-web-1440.png', '#cap-web', 20],
      ['after-cap-product-1440.png', '#cap-product', 20],
      ['after-integrated-1440.png', '#integrated', 0],
      ['after-work-1440.png', '#work', 0],
      ['after-work-grid-1440.png', '#work', 620],
      ['after-process-1440.png', '#process', 0],
      ['after-faq-1440.png', '.faq', 0],
      ['after-contact-1440.png', '#contact', 0],
      ['after-footer-1440.png', 'footer', 0]
    ]) {
      await browser.scrollTo(selector, offset);
      await browser.shot(name);
    }

    await browser.evaluate(`(() => {
      const el = document.getElementById('journey');
      const top = el.getBoundingClientRect().top + window.scrollY;
      window.__scalekitScrollTo(top + (el.offsetHeight - window.innerHeight) * 0.36, { duration: 0, immediate: true, offset: 0 });
    })()`);
    await sleep(900);
    await browser.shot('after-journey-1440.png');

    await browser.evaluate(`(() => {
      const el = document.getElementById('journey');
      const top = el.getBoundingClientRect().top + window.scrollY;
      window.__scalekitScrollTo(top + (el.offsetHeight - window.innerHeight) * 0.9, { duration: 0, immediate: true, offset: 0 });
    })()`);
    await sleep(900);
    await browser.shot('after-journey-end-1440.png');

    await browser.viewport(390, 844, true);
    await browser.goto(`${BASE}/`);
    await browser.shot('after-hero-390.png');
    for (const [name, selector, offset] of [
      ['after-capabilities-390.png', '#services', 20],
      ['after-cap-marketing-390.png', '#cap-marketing', 10],
      ['after-work-390.png', '#work', 0],
      ['after-faq-390.png', '.faq', 0],
      ['after-contact-390.png', '#contact', 0],
      ['after-footer-390.png', 'footer', 0]
    ]) {
      await browser.scrollTo(selector, offset);
      await browser.shot(name);
    }
    console.log('Screenshots written to', OUT);
  }

  if (mode === 'audit') {
    const widths = [320, 360, 390, 430, 768, 1024, 1440, 1920];
    const rows = [];
    for (const width of widths) {
      const mobile = width < 768;
      await browser.viewport(width, width < 500 ? 844 : 900, mobile);
      await browser.goto(`${BASE}/`, 1700);
      const row = await browser.evaluate(`(() => {
        const root = document.documentElement;
        const h1 = document.querySelector('.hero-title');
        const h1Rect = h1?.getBoundingClientRect();
        const clipped = Array.from(document.querySelectorAll('h1, h2, h3')).filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && (r.right > innerWidth + 1 || r.left < -1);
        }).map((el) => el.textContent.slice(0, 40));
        const form = document.querySelector('#contact-form');
        const formRect = form?.getBoundingClientRect();
        const fields = Array.from(document.querySelectorAll('#contact-form input, #contact-form select, #contact-form textarea'));
        const formOverflow = formRect ? (formRect.right > innerWidth + 1 || formRect.left < -1) : null;
        const fieldOverflow = fields.some((f) => { const r = f.getBoundingClientRect(); return r.right > innerWidth + 1 || r.left < -1; });
        return {
          width: innerWidth,
          scrollW: root.scrollWidth,
          overflowX: root.scrollWidth > innerWidth + 1,
          h1Size: h1 ? getComputedStyle(h1).fontSize : null,
          h1Visible: h1Rect ? h1Rect.width > 0 && getComputedStyle(h1).opacity === '1' && getComputedStyle(h1).visibility === 'visible' : false,
          h1InViewport: h1Rect ? h1Rect.left >= 0 && h1Rect.right <= innerWidth + 1 : false,
          clippedHeadings: clipped,
          formWidth: formRect ? Math.round(formRect.width) : null,
          formOverflow,
          fieldOverflow
        };
      })()`);
      const logs = browser.freshLogs();
      row.consoleErrors = logs.console.length + logs.exceptions.length + logs.failed.length;
      if (row.consoleErrors) row.logs = logs;
      rows.push(row);
    }
    console.log('LAYOUT_ROWS ' + JSON.stringify(rows));

    await browser.viewport(1440, 900, false);
    const checks = {};

    checks.directHash = await (async () => {
      await browser.goto(`${BASE}/#services`, 1500);
      return browser.evaluate(`(() => {
        const nav = document.querySelector('.site-nav')?.offsetHeight ?? 74;
        const r = document.getElementById('services').getBoundingClientRect();
        return { y: Math.round(scrollY), servicesTop: Math.round(r.top), nav, ok: Math.abs(r.top - nav) < 30 };
      })()`);
    })();

    checks.directHashWork = await (async () => {
      await browser.goto(`${BASE}/#work`, 1500);
      return browser.evaluate(`(() => {
        const nav = document.querySelector('.site-nav')?.offsetHeight ?? 74;
        const r = document.getElementById('work').getBoundingClientRect();
        return { y: Math.round(scrollY), workTop: Math.round(r.top), nav, ok: Math.abs(r.top - nav) < 30 };
      })()`);
    })();

    await browser.goto(`${BASE}/`, 1500);

    // Accordion switching: rapid changes, stage text and details must always match.
    checks.accordion = await browser.evaluate(`(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const out = [];
      const items = Array.from(document.querySelectorAll('.cap-item'));
      const sample = (label) => ({
        label,
        cats: Array.from(document.querySelectorAll('.cap-category')).map((cat) => {
          const active = cat.querySelector('.cap-item.is-active');
          const stage = cat.querySelector('.cap-stage');
          const detail = active?.querySelector('.cap-detail');
          const sv = stage?.querySelector('.sv');
          const short = active?.querySelector('.cap-item-short')?.textContent;
          const stageShort = stage?.querySelector('.cap-stage-top span:last-child')?.textContent;
          return {
            active: short,
            stage: stageShort,
            match: short === stageShort,
            open: active?.hasAttribute('open') ?? false,
            openCount: cat.querySelectorAll('details[open]').length,
            detailVisible: detail ? getComputedStyle(detail).display !== 'none' && detail.getBoundingClientRect().height > 20 : false,
            stageOpacity: stage ? getComputedStyle(stage).opacity : null,
            stageVisibility: stage ? getComputedStyle(stage).visibility : null,
            visualOpacity: sv ? getComputedStyle(sv).opacity : null,
            activeOpacity: active ? getComputedStyle(active).opacity : null
          };
        })
      });
      out.push(sample('initial'));
      for (const index of [1, 2, 3, 4, 5, 7, 6, 0]) {
        items[index]?.querySelector('summary')?.click();
        await sleep(45);
        out.push(sample('item ' + index));
      }
      return out;
    })()`);

    // Fast forwards/backwards scroll through the capabilities area.
    await browser.scrollTo('#services', 20);
    const scrollSamples = [];
    for (const dy of [650, 900, 1100, -1400, 900, -2200, 1600, -900, 500]) {
      await browser.wheel(dy);
      await sleep(110);
      scrollSamples.push(
        await browser.evaluate(`(() => {
          const cats = Array.from(document.querySelectorAll('.cap-category')).filter((cat) => {
            const r = cat.getBoundingClientRect();
            return r.bottom > 80 && r.top < innerHeight - 80;
          }).map((cat) => {
            const active = cat.querySelector('.cap-item.is-active');
            const stage = cat.querySelector('.cap-stage');
            const r = cat.getBoundingClientRect();
            return {
              id: cat.id,
              active: active?.querySelector('.cap-item-short')?.textContent,
              stage: stage?.querySelector('.cap-stage-top span:last-child')?.textContent,
              openCount: cat.querySelectorAll('details[open]').length,
              stageOpacity: stage ? getComputedStyle(stage).opacity : null,
              stageVisible: stage ? (getComputedStyle(stage).visibility === 'visible' && stage.getBoundingClientRect().height > 100) : false,
              textOpacity: active ? getComputedStyle(active.querySelector('.cap-detail')).opacity : null,
              inViewTop: Math.round(r.top)
            };
          });
          const slides = document.querySelectorAll('.service-slide').length;
          return { y: Math.round(scrollY), visibleCategories: cats, legacySlides: slides };
        })()`)
      );
    }
    checks.servicesScroll = scrollSamples;

    // Journey: wheel forwards and backwards through the whole pinned scene.
    await browser.goto(`${BASE}/`, 1200);
    await browser.evaluate(`(() => {
      const el = document.getElementById('journey');
      const top = el.getBoundingClientRect().top + window.scrollY;
      window.__scalekitScrollTo(top + 20, { duration: 0, immediate: true, offset: 0 });
    })()`);
    await sleep(700);
    const journeySamples = [];
    for (const dy of [700, 700, 700, 700, 700, -900, -900, 1200, 700, 700]) {
      await browser.wheel(dy);
      await sleep(280);
      journeySamples.push(
        await browser.evaluate(`(() => {
          const chapterEls = Array.from(document.querySelectorAll('.journey-chapter'));
          const ops = chapterEls.map((el) => Number(getComputedStyle(el).opacity));
          const portal = document.querySelector('.journey-portal');
          const portalCopy = document.querySelector('.journey-portal-copy');
          const portalRect = portal?.getBoundingClientRect();
          const portalCovers = portalRect ? portalRect.width > innerWidth * 1.1 && portalRect.height > innerHeight * 1.1 : false;
          const intro = document.querySelector('.journey-intro');
          return {
            y: Math.round(scrollY),
            p: document.querySelector('.journey-stage')?.style.getPropertyValue('--jp'),
            visibleChapters: ops.filter((o) => o > 0.35).length,
            maxChapterOpacity: Math.max(...ops).toFixed(2),
            introOpacity: intro ? Number(getComputedStyle(intro).opacity).toFixed(2) : null,
            rail: document.querySelector('.journey-rail-item.is-active span')?.textContent,
            portalCovers,
            portalCopy: portalCopy ? Number(getComputedStyle(portalCopy).opacity).toFixed(2) : null,
            canvas: Boolean(document.querySelector('.journey-canvas canvas')),
            fail: Boolean(document.querySelector('.journey.is-fallback'))
          };
        })()`)
      );
    }
    checks.journeyScroll = journeySamples;

    // Anchor click navigation.
    await browser.goto(`${BASE}/`, 1400);
    checks.anchorClick = await browser.evaluate(`(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const link = document.querySelector('.site-nav a[href="#work"]');
      link?.click();
      await sleep(1800);
      const nav = document.querySelector('.site-nav')?.offsetHeight ?? 74;
      const r = document.getElementById('work').getBoundingClientRect();
      return { hash: location.hash, workTop: Math.round(r.top), nav, ok: Math.abs(r.top - nav) < 30 };
    })()`);

    // Still mode and no-WebGL fallback.
    await browser.goto(`${BASE}/?no3d`, 1300);
    checks.no3d = await browser.evaluate(`(() => {
      const stage = document.querySelector('.journey-stage');
      const top = stage ? stage.getBoundingClientRect().top + scrollY : 0;
      window.scrollTo(0, top + innerHeight * 1.2);
      return { fallback: document.querySelector('.journey')?.classList.contains('is-fallback'), canvas: Boolean(document.querySelector('.journey-canvas canvas')), chapters: document.querySelectorAll('.journey-chapter').length };
    })()`);
    await sleep(600);
    checks.no3dChapters = await browser.evaluate(`(() => {
      const ops = Array.from(document.querySelectorAll('.journey-chapter')).map((el) => Number(getComputedStyle(el).opacity));
      return { maxChapterOpacity: Math.max(...ops).toFixed(2) };
    })()`);

    await browser.goto(`${BASE}/?still`, 1200);
    checks.still = await browser.evaluate(`(() => ({
      h1Opacity: getComputedStyle(document.querySelector('.hero-title')).opacity,
      journeyReduced: document.getElementById('journey')?.classList.contains('is-reduced'),
      journeyHeight: document.getElementById('journey')?.offsetHeight,
      staticShown: getComputedStyle(document.querySelector('.journey-static')).display
    }))()`);

    // Mobile nav, chat, contact fields and visual viewport.
    await browser.viewport(390, 844, true);
    await browser.goto(`${BASE}/`, 1500);
    checks.mobileNav = await browser.evaluate(`(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const toggle = document.querySelector('.menu-toggle');
      toggle?.click();
      await sleep(800);
      const menu = document.getElementById('mobile-menu');
      const links = menu ? Array.from(menu.querySelectorAll('.mobile-link')).map((a) => a.textContent.trim()) : [];
      const expanded = toggle?.getAttribute('aria-expanded');
      const menuScrollW = menu ? menu.scrollWidth : 0;
      menu?.querySelectorAll('.mobile-link')[2]?.click();
      await sleep(1800);
      const nav = document.querySelector('.site-nav')?.offsetHeight ?? 66;
      const workTop = Math.round(document.getElementById('work')?.getBoundingClientRect().top ?? -1);
      return { expanded, links, menuOpen: Boolean(menu), menuOverflow: menuScrollW > innerWidth + 1, afterClickHash: location.hash, workTop, nav, navOk: Math.abs(workTop - nav) < 35 };
    })()`);

    checks.mobileChat = await browser.evaluate(`(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const launcher = document.querySelector('.chat-launcher');
      const hidden = launcher ? getComputedStyle(launcher).opacity : null;
      launcher?.click();
      await sleep(700);
      const panel = document.getElementById('scalekit-chat');
      const input = document.getElementById('chat-input');
      const rect = panel?.getBoundingClientRect();
      const inputRect = input?.getBoundingClientRect();
      const result = {
        launcherOpacity: hidden,
        panelOpen: Boolean(panel),
        panelFits: rect ? rect.top >= -1 && rect.bottom <= innerHeight + 1 && rect.left >= -1 && rect.right <= innerWidth + 1 : false,
        inputVisible: inputRect ? inputRect.top >= 0 && inputRect.bottom <= innerHeight + 1 && inputRect.width > 100 : false,
        chatVar: getComputedStyle(document.documentElement).getPropertyValue('--chat-vvh').trim()
      };
      document.querySelector('.chat-close')?.click();
      await sleep(400);
      return result;
    })()`);

    checks.mobileContact = await browser.evaluate(`(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      window.__scalekitScrollTo?.('#contact', { duration: 0, immediate: true, offset: 0 });
      await sleep(900);
      const fields = Array.from(document.querySelectorAll('#contact-form input, #contact-form select, #contact-form textarea, #contact-form button'));
      const overflowing = fields.filter((f) => { const r = f.getBoundingClientRect(); return r.right > innerWidth + 1 || r.left < -1; }).length;
      const form = document.querySelector('#contact-form')?.getBoundingClientRect();
      const launcher = document.querySelector('.chat-launcher');
      return { fields: fields.length, overflowing, formWidth: form ? Math.round(form.width) : null, launcherTucked: launcher?.classList.contains('is-tucked') ?? false };
    })()`);

    // Reduced motion.
    checks.reducedMotion = await (async () => {
      await browser.send('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-reduced-motion', value: 'reduce' }]
      });
      await browser.goto(`${BASE}/`, 1200);
      const result = await browser.evaluate(`(() => ({
        h1Opacity: getComputedStyle(document.querySelector('.hero-title')).opacity,
        journeyReduced: document.getElementById('journey')?.classList.contains('is-reduced'),
        reveals: document.querySelectorAll('[data-reveal].is-inview').length,
        cardsAnimated: getComputedStyle(document.querySelector('.hero-card')).animationName
      }))()`);
      await browser.send('Emulation.setEmulatedMedia', { features: [] });
      return result;
    })();

    const finalLogs = browser.freshLogs();
    checks.console = finalLogs;

    // JavaScript disabled: all content must remain readable and reachable.
    await browser.viewport(1440, 900, false);
    await browser.send('Emulation.setScriptExecutionDisabled', { value: true });
    await browser.goto(`${BASE}/`, 1200);
    checks.noJs = await browser.evaluate(`(() => {
      const h1 = document.querySelector('.hero-title');
      const items = Array.from(document.querySelectorAll('.cap-item'));
      const details = Array.from(document.querySelectorAll('.cap-item')).map((d) => d.querySelector('.cap-item-full')?.textContent);
      const images = Array.from(document.querySelectorAll('img')).filter((img) => img.complete && img.naturalWidth > 0).length;
      const totalImgs = document.querySelectorAll('img').length;
      return {
        h1Text: h1?.textContent?.replace(/\\s+/g, ' ').trim(),
        h1Visible: h1 ? getComputedStyle(h1).opacity === '1' && h1.getBoundingClientRect().height > 0 : false,
        serviceItems: items.length,
        openDetails: document.querySelectorAll('.cap-item[open]').length,
        services: details,
        journeyStaticDisplay: getComputedStyle(document.querySelector('.journey-static')).display,
        imagesLoaded: images + '/' + totalImgs,
        overflowX: document.documentElement.scrollWidth > innerWidth + 1
      };
    })()`);
    await browser.send('Emulation.setScriptExecutionDisabled', { value: false });

    // CPU throttle (4x) on production-like load: the hero must stay visible.
    await browser.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const start = Date.now();
    await browser.goto(`${BASE}/`, 800);
    const loadMs = Date.now() - start;
    checks.cpuThrottle = await browser.evaluate(`(() => {
      const h1 = document.querySelector('.hero-title');
      return { loadMs: ${loadMs}, h1Visible: h1 ? getComputedStyle(h1).opacity === '1' && h1.getBoundingClientRect().width > 0 : false, scrollW: document.documentElement.scrollWidth, innerW: innerWidth };
    })()`);
    await browser.send('Emulation.setCPUThrottlingRate', { rate: 1 });

    console.log('CHECKS ' + JSON.stringify(checks, null, 2));
  }

  // Submit the real public brief form from the page and report what the page
  // shows. Dummy data only. Point QA_BASE_URL at the deployed static site to
  // prove the browser-to-backend path across origins.
  if (mode === 'form') {
    await browser.viewport(1440, 1000);
    await browser.goto(`${BASE}/`, 1200);
    const result = await browser.evaluate(`(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      window.__scalekitScrollTo?.('#contact', { duration: 0, immediate: true, offset: 0 });
      await sleep(500);
      const form = document.querySelector('#contact-form');
      if (!form) return { ok: false, reason: 'form missing' };
      const set = (name, value) => {
        const field = form.querySelector('[name="' + name + '"]');
        if (!field) return;
        field.value = value;
        field.dispatchEvent(new Event('input', { bubbles: true }));
        field.dispatchEvent(new Event('change', { bubbles: true }));
      };
      const stamp = Date.now().toString(36);
      set('name', 'QA Browser');
      set('email', 'qa.browser.' + stamp + '@example.test');
      set('company', 'QA Browser Co');
      set('service', 'UI/UX design');
      set('budget', 'Not sure yet');
      set('timeline', 'Exploring for now');
      set('message', 'Dummy browser brief from the deployment test. Please ignore. ' + stamp);
      form.requestSubmit();
      let status = null;
      for (let i = 0; i < 30; i += 1) {
        await sleep(500);
        const box = document.querySelector('.form-status');
        const cls = box?.className || '';
        if (cls.includes('is-success') || cls.includes('is-error')) {
          status = { cls, text: (box?.textContent || '').replace(/\\s+/g, ' ').trim() };
          break;
        }
      }
      return { ok: Boolean(status?.cls.includes('is-success')), status };
    })()`);
    console.log('FORM ' + JSON.stringify({ base: BASE, ...result, logs: browser.freshLogs() }, null, 2));
  }

  // Mobile menu link -> section jump, sampled over three seconds.
  if (mode === 'nav') {
    await browser.viewport(390, 844, true);
    await browser.goto(`${BASE}/`, 1500);
    const result = await browser.evaluate(`(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      document.querySelector('.menu-toggle')?.click();
      await sleep(800);
      document.querySelectorAll('.mobile-link')[2]?.click();
      const samples = [];
      for (let i = 0; i < 12; i += 1) {
        await sleep(300);
        samples.push({ t: (i + 1) * 300, hash: location.hash, y: Math.round(scrollY), workTop: Math.round(document.getElementById('work')?.getBoundingClientRect().top ?? -1) });
      }
      return { samples, navH: document.querySelector('.site-nav')?.offsetHeight ?? null, menuOpen: Boolean(document.getElementById('mobile-menu')), htmlOverflow: getComputedStyle(document.documentElement).overflow };
    })()`);
    console.log('NAV ' + JSON.stringify({ base: BASE, ...result }, null, 2));
  }

  // Ask the public assistant one question in the browser. Dummy data only.
  if (mode === 'chat') {
    await browser.viewport(1440, 1000);
    await browser.goto(`${BASE}/`, 1200);
    const result = await browser.evaluate(`(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      document.querySelector('.chat-launcher')?.click();
      await sleep(800);
      const input = document.getElementById('chat-input');
      if (!input) return { ok: false, reason: 'chat input missing' };
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      setter.call(input, 'Do you build mobile apps?');
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.closest('form').requestSubmit();
      let reply = null;
      for (let i = 0; i < 40; i += 1) {
        await sleep(500);
        const bubbles = document.querySelectorAll('.chat-message--assistant .chat-bubble p');
        const error = document.querySelector('.chat-error')?.textContent;
        if (bubbles.length > 1) { reply = bubbles[bubbles.length - 1].textContent; break; }
        if (error) return { ok: false, error };
      }
      return { ok: Boolean(reply), reply, bubbles: document.querySelectorAll('.chat-message--assistant').length };
    })()`);
    console.log('CHAT ' + JSON.stringify({ base: BASE, ...result, logs: browser.freshLogs() }, null, 2));
  }
} catch (error) {
  console.error('QA failed:', error);
  exitCode = 1;
} finally {
  await browser.close();
}
process.exit(exitCode);
