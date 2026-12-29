'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { apiUrl } from '@/lib/api-base';

/**
 * Isolated demo sessions, backed by the server.
 *
 * Every visitor gets an opaque token from /api/demo/session. The server stores
 * only a hash of that token and scopes every read and write by the session, so
 * two visitors cannot see or change each other's records. The browser also
 * keeps a local copy so the demo still works if the network drops.
 */

const SESSION_PREFIX = 'sk3:session:';
const TOKEN_PREFIX = 'sk3:token:';
const DATA_PREFIX = 'sk3:data:';

const SCOPE: Record<string, string> = {
  medinova: 'pharmacy',
  aurevia: 'university',
  gyms: 'gym',
  restaurants: 'restaurant',
  salons: 'salon',
  'real-estate': 'real-estate',
  ecommerce: 'ecommerce',
  education: 'education'
};

function scopeFor(slug: string) {
  return SCOPE[slug] || slug;
}

function readLocal(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeLocal(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage may be blocked */
  }
}

function readSessionId(slug: string) {
  const key = `${SESSION_PREFIX}${slug}`;
  const existing = readLocal(key);
  if (existing) return existing;
  const next =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  writeLocal(key, next);
  return next;
}

const tokenPromises = new Map<string, Promise<string | null>>();

async function createToken(scope: string): Promise<string | null> {
  try {
    const response = await fetch(apiUrl('/api/demo/session'), {
      method: 'POST',
      credentials: 'omit',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scope })
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { token?: string };
    if (!data.token) return null;
    writeLocal(`${TOKEN_PREFIX}${scope}`, data.token);
    return data.token;
  } catch {
    return null;
  }
}

function getToken(scope: string): Promise<string | null> {
  const cached = readLocal(`${TOKEN_PREFIX}${scope}`);
  if (cached) return Promise.resolve(cached);
  if (!tokenPromises.has(scope)) tokenPromises.set(scope, createToken(scope));
  return tokenPromises.get(scope)!;
}

function demoHeaders(token: string | null, json = false): Record<string, string> {
  const headers: Record<string, string> = {};
  if (json) headers['Content-Type'] = 'application/json';
  if (token) headers['X-Demo-Token'] = token;
  return headers;
}

export function useDemoSession(slug: string) {
  const [sessionId, setSessionId] = useState('');

  useEffect(() => {
    setSessionId(readSessionId(slug));
    // Create the server session as soon as the demo opens, so records are real.
    void getToken(scopeFor(slug));
  }, [slug]);

  const reset = useCallback(() => {
    const scope = scopeFor(slug);
    const token = readLocal(`${TOKEN_PREFIX}${scope}`);
    const clear = () => {
      try {
        const prefix = `${DATA_PREFIX}${slug}:`;
        const sessionKey = `${SESSION_PREFIX}${slug}`;
        const keys: string[] = [];
        for (let i = 0; i < window.localStorage.length; i += 1) {
          const key = window.localStorage.key(i);
          if (key && (key.startsWith(prefix) || key === sessionKey || key === `${TOKEN_PREFIX}${scope}`)) {
            keys.push(key);
          }
        }
        keys.forEach((key) => window.localStorage.removeItem(key));
      } catch {
        /* optional */
      }
      window.location.reload();
    };
    if (!token) {
      clear();
      return;
    }
    fetch(apiUrl('/api/demo/reset'), {
      method: 'POST',
      credentials: 'omit',
      headers: demoHeaders(token, true),
      body: JSON.stringify({ scope })
    })
      .catch(() => undefined)
      .finally(clear);
  }, [slug]);

  return { sessionId, reset };
}

export function useDemoState<T>(
  slug: string,
  key: string,
  initial: () => T
): [T, React.Dispatch<React.SetStateAction<T>>, boolean] {
  const scope = scopeFor(slug);
  const storageKey = `${DATA_PREFIX}${slug}:${key}`;
  const [state, setState] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  const hydrated = useRef(false);
  const lastSynced = useRef('');

  // Local copy first (instant paint), then the server copy when it arrives.
  useEffect(() => {
    const raw = readLocal(storageKey);
    if (raw) {
      try {
        setState(JSON.parse(raw) as T);
      } catch {
        /* corrupt copy: keep the seed */
      }
    }
    let cancelled = false;
    (async () => {
      const token = await getToken(scope);
      if (!token || cancelled) {
        if (!cancelled) { hydrated.current = true; setReady(true); }
        return;
      }
      try {
        const response = await fetch(
          apiUrl(`/api/demo/state?scope=${encodeURIComponent(scope)}&key=${encodeURIComponent(key)}`),
          { headers: demoHeaders(token), cache: 'no-store' }
        );
        if (response.ok) {
          const data = (await response.json()) as { value?: T | null };
          if (!cancelled && data.value !== null && data.value !== undefined) {
            setState(data.value);
            lastSynced.current = JSON.stringify(data.value);
            writeLocal(storageKey, JSON.stringify(data.value));
          }
        }
      } catch {
        /* offline: keep the local copy */
      }
      if (!cancelled) {
        hydrated.current = true;
        setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [scope, key, storageKey]);

  // Write locally at once, and to the server after a quiet period.
  useEffect(() => {
    if (!hydrated.current) return;
    const next = JSON.stringify(state);
    writeLocal(storageKey, next);
    if (next === lastSynced.current) return;
    const timer = window.setTimeout(async () => {
      const token = await getToken(scope);
      if (!token) return;
      try {
        const response = await fetch(apiUrl(`/api/demo/state?scope=${encodeURIComponent(scope)}&key=${encodeURIComponent(key)}`), {
          method: 'PUT',
          credentials: 'omit',
          headers: demoHeaders(token, true),
          body: JSON.stringify({ key, value: state })
        });
        if (response.ok) lastSynced.current = next;
      } catch {
        /* the local copy still keeps the demo usable */
      }
    }, 700);
    return () => window.clearTimeout(timer);
  }, [state, scope, key, storageKey]);

  return [state, setState, ready];
}

export function demoDate(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

export function shortId(prefix: string, length = 4) {
  const value = Math.random().toString(36).slice(2, 2 + length).toUpperCase();
  return `${prefix}-${value}`;
}

export function money(value: number) {
  return `₹${Math.round(value).toLocaleString('en-IN')}`;
}
