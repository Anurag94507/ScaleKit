'use client';

import '@/app/chat.css';

import { AnimatePresence, motion } from 'framer-motion';
import { createPortal } from 'react-dom';
import BrandMark from '@/components/experience/BrandMark';
import { useCallback, useEffect, useRef, useState } from 'react';
import { apiUrl } from '@/lib/api-base';
import {
  COLD_START_HINT_MS,
  COLD_START_TIMEOUT_MS,
  fetchWithTimeout,
  isColdStartError,
  wakeBackend
} from '@/lib/cold-start';
import type { ChatAction, ChatLang } from '@/lib/chat/types';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  cta?: ChatAction;
};

const suggestionsByLang: Record<ChatLang, string[]> = {
  en: [
    'I need a new website',
    'Run our paid media',
    'Build a mobile app',
    'How do you price work?'
  ],
  hi: [
    'मुझे नई वेबसाइट चाहिए',
    'Meta Ads चलवाने हैं',
    'मोबाइल ऐप बनवाना है',
    'कीमत कैसे तय होती है?'
  ],
  hinglish: [
    'Nayi website chahiye',
    'Meta Ads chalwane hain',
    'App banwana hai',
    'Pricing kaise hoti hai?'
  ]
};

const placeholderByLang: Record<ChatLang, string> = {
  en: 'Tell us what you are building…',
  hi: 'बताइए आप क्या बना रहे हैं…',
  hinglish: 'Batao kya bana rahe ho…'
};

const welcome: Message = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Hi, I'm the Scalekit Assistant. I can help you find the right service, shape a brief, or connect you with a person. What are you working on?"
};

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function Chat({ startOpen = false, managed = false, onDismiss }: { startOpen?: boolean; managed?: boolean; onDismiss?: () => void }) {
  const [open, setOpen] = useState(startOpen);
  const [lang, setLang] = useState<ChatLang>('en');
  const [messages, setMessages] = useState<Message[]>([welcome]);
  const [suggestions, setSuggestions] = useState(suggestionsByLang.en);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState('');
  const [failed, setFailed] = useState('');
  const [hydrated, setHydrated] = useState(false);
  const [unread, setUnread] = useState(false);
  const [nearForm, setNearForm] = useState(false);
  const sessionRef = useRef('');
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const slowTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const closeChat = useCallback(() => {
    setOpen(false);
    onDismiss?.();
    launcherRef.current?.focus();
  }, [onDismiss]);

  // Keep the launcher clear of the project brief form.
  useEffect(() => {
    const form = document.querySelector<HTMLElement>('.contact-form-wrap');
    if (!form || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => setNearForm(entry.isIntersecting),
      { rootMargin: '0px 0px -32px 0px', threshold: 0.04 }
    );
    observer.observe(form);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let storedSession = '';
    try {
      storedSession = localStorage.getItem('scalekit-chat-session') || '';
      if (!/^[a-zA-Z0-9-]{8,80}$/.test(storedSession)) {
        storedSession = crypto.randomUUID();
        localStorage.setItem('scalekit-chat-session', storedSession);
      }
      const storedHistory = sessionStorage.getItem('scalekit-chat-history');
      if (storedHistory) {
        const parsed = JSON.parse(storedHistory) as Message[];
        if (Array.isArray(parsed) && parsed.length > 0 && parsed.length < 40) {
          setMessages(parsed);
        }
      }
    } catch {
      storedSession = crypto.randomUUID();
    }
    sessionRef.current = storedSession;
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      sessionStorage.setItem('scalekit-chat-history', JSON.stringify(messages.slice(-30)));
    } catch {
      /* Storage can be unavailable in private mode. Chat still works. */
    }
  }, [messages, hydrated]);

  const scrollToLatest = useCallback(() => {
    requestAnimationFrame(() => {
      const list = listRef.current;
      if (list) list.scrollTo({ top: list.scrollHeight, behavior: 'smooth' });
    });
  }, []);

  useEffect(() => {
    if (open) {
      scrollToLatest();
      const timer = setTimeout(() => { if (window.matchMedia('(max-width: 767px)').matches) panelRef.current?.querySelector<HTMLButtonElement>('.chat-close')?.focus({preventScroll:true}); else inputRef.current?.focus({preventScroll:true}); }, 200);
      return () => clearTimeout(timer);
    }
  }, [open, scrollToLatest]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeChat();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )
      ).filter((element) => !element.hasAttribute('hidden'));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, closeChat]);

  useEffect(() => {
    if (!open) return;
    const media = window.matchMedia('(max-width: 767px)');
    if (!media.matches) return;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = previous;
    };
  }, [open]);

  // Keep the panel inside the visible area when a mobile keyboard opens.
  useEffect(() => {
    if (!open) return;
    const viewport = window.visualViewport;
    if (!viewport) return;
    const root = document.documentElement;
    const update = () => {
      root.style.setProperty('--chat-vvh', `${Math.round(viewport.height)}px`);
      root.style.setProperty('--chat-vvtop', `${Math.round(viewport.offsetTop)}px`);
    };
    update();
    viewport.addEventListener('resize', update);
    viewport.addEventListener('scroll', update);
    return () => {
      viewport.removeEventListener('resize', update);
      viewport.removeEventListener('scroll', update);
      root.style.removeProperty('--chat-vvh');
      root.style.removeProperty('--chat-vvtop');
    };
  }, [open]);

  function changeLang(next: ChatLang) {
    setLang(next);
    setSuggestions(suggestionsByLang[next]);
    setError('');
  }

  async function send(text: string, isRetry = false) {
    const content = text.trim();
    if (!content || typing) return;

    setError('');
    setFailed('');
    setSlow(false);
    setUnread(false);
    setTyping(true);
    scrollToLatest();
    wakeBackend();

    if (!isRetry) {
      setInput('');
      setSuggestions([]);
      setMessages((current) => [
        ...current,
        { id: makeId(), role: 'user', content }
      ]);
    }

    // The free backend sleeps when idle. Show a clear hint during a cold start.
    slowTimer.current = setTimeout(() => setSlow(true), COLD_START_HINT_MS);

    try {
      if (!sessionRef.current) {
        sessionRef.current = crypto.randomUUID();
        localStorage.setItem('scalekit-chat-session', sessionRef.current);
      }

      const response = await fetchWithTimeout(
        apiUrl('/api/chat'),
        {
          method: 'POST',
          credentials: 'omit',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId: sessionRef.current,
            message: content,
            lang
          })
        },
        COLD_START_TIMEOUT_MS
      );

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        suggestions?: string[];
        cta?: ChatAction;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        setFailed(content);
        setError(
          [502, 503, 504].includes(response.status)
            ? 'The assistant is starting up. Wait a few seconds, then press Try again.'
            : data.error || 'Something went wrong. Try again, or use the project brief.'
        );
        setSuggestions(suggestionsByLang[lang]);
        return;
      }

      setMessages((current) => [
        ...current,
        {
          id: makeId(),
          role: 'assistant',
          content: data.reply as string,
          cta: data.cta
        }
      ]);
      setSuggestions(
        Array.isArray(data.suggestions) && data.suggestions.length
          ? data.suggestions
          : suggestionsByLang[lang]
      );
      if (!open) setUnread(true);
    } catch (error) {
      setFailed(content);
      setError(
        isColdStartError(error)
          ? 'The assistant is starting up and took too long. Wait a few seconds, then press Try again.'
          : 'The connection dropped. Please try again, or use the project brief.'
      );
    } finally {
      if (slowTimer.current) {
        clearTimeout(slowTimer.current);
        slowTimer.current = null;
      }
      setSlow(false);
      setTyping(false);
      scrollToLatest();
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(input);
  }

  const content = (
    <>
      <AnimatePresence>
        {!open && !managed && (
          <motion.button
            ref={launcherRef}
            type="button"
            className={`chat-launcher ${nearForm ? 'is-tucked' : ''}`}
            aria-label="Open Scalekit Assistant"
            aria-expanded={open}
            aria-controls="scalekit-chat"
            aria-hidden={nearForm}
            tabIndex={nearForm ? -1 : 0}
            onMouseEnter={() => wakeBackend()}
            onFocus={() => wakeBackend()}
            onClick={() => {
              wakeBackend();
              setOpen(true);
              setUnread(false);
            }}
            initial={{ opacity: 0, y: 16 }}
            animate={nearForm ? { opacity: 0, y: 22, scale: 0.9 } : { opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.3 }}
          >
            <span className="chat-launcher-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                <path d="M20.5 11.3a8.2 8.2 0 0 1-8.8 8.1 9 9 0 0 1-3.5-.8L3 20l1.5-4.8a7.8 7.8 0 0 1-1-3.9 8.1 8.1 0 0 1 8.3-7.8 8.2 8.2 0 0 1 8.7 7.8Z" />
                <path d="M8.6 11.5h.01M12.1 11.5h.01M15.6 11.5h.01" strokeLinecap="round" />
              </svg>
            </span>
            <span className="chat-launcher-label">Ask Scalekit</span>
            <span className="chat-launcher-status" aria-hidden="true" />
            {unread && <span className="chat-unread-dot" aria-hidden="true" />}
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            id="scalekit-chat"
            ref={panelRef}
            className="chat-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Scalekit Assistant"
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          >
            <header className="chat-head">
              <div className="chat-avatar" aria-hidden="true">
                <BrandMark />
                <i />
              </div>
              <div className="chat-head-copy">
                <strong>Scalekit Assistant</strong>
                <span>
                  <i aria-hidden="true" />
                  AI guide · online
                </span>
              </div>

              <label className="chat-language">
                <span className="sr-only">Chat language</span>
                <select
                  aria-label="Chat language"
                  value={lang}
                  onChange={(event) => changeLang(event.target.value as ChatLang)}
                >
                  <option value="en">EN</option>
                  <option value="hi">हिं</option>
                  <option value="hinglish">HGL</option>
                </select>
              </label>

              <button
                type="button"
                className="chat-close"
                aria-label="Close chat"
                onClick={() => {
                  closeChat();
                }}
              >
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7">
                  <path d="M4 4l12 12M16 4L4 16" />
                </svg>
              </button>
            </header>

            <div className="chat-context">
              <span>Independent digital growth studio</span>
              <a href="/contact/" onClick={closeChat}>
                Human support ↗
              </a>
            </div>

            <div className="chat-list" ref={listRef} aria-live="polite">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`chat-message chat-message--${message.role}`}
                >
                  {message.role === 'assistant' && (
                    <span className="chat-message-mark" aria-hidden="true"><BrandMark /></span>
                  )}
                  <div className="chat-bubble">
                    <p>{message.content}</p>
                    {message.cta && (
                      <a
                        className="chat-cta"
                        href={message.cta.href}
                        onClick={closeChat}
                      >
                        {message.cta.label}
                        <span aria-hidden="true">↗</span>
                      </a>
                    )}
                  </div>
                </div>
              ))}

              {typing && (
                <>
                  <div className="chat-message chat-message--assistant">
                    <span className="chat-message-mark" aria-hidden="true"><BrandMark /></span>
                    <div
                      className="chat-bubble chat-bubble--typing"
                      aria-label={slow ? 'Assistant is starting up' : 'Assistant is typing'}
                    >
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                  {slow && (
                    <div className="chat-waking" role="status">
                      Waking the assistant… the first reply can take up to a minute. Keep this page open.
                    </div>
                  )}
                </>
              )}

              {error && (
                <div className="chat-error" role="status">
                  <span>{error}</span>
                  {failed && (
                    <button
                      type="button"
                      className="chat-retry"
                      onClick={() => void send(failed, true)}
                    >
                      Try again
                    </button>
                  )}
                </div>
              )}
            </div>

            {suggestions.length > 0 && !typing && (
              <div className="chat-suggestions" aria-label="Suggested questions">
                {suggestions.map((suggestion) => (
                  <button
                    type="button"
                    key={suggestion}
                    onClick={() => void send(suggestion)}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            <form className="chat-form" onSubmit={handleSubmit}>
              <label className="sr-only" htmlFor="chat-input">
                Message the Scalekit Assistant
              </label>
              <input
                ref={inputRef}
                id="chat-input"
                type="text"
                value={input}
                maxLength={800}
                placeholder={placeholderByLang[lang]}
                autoComplete="off"
                onChange={(event) => setInput(event.target.value)}
              />
              <button
                type="submit"
                className="chat-send"
                aria-label="Send message"
                disabled={typing || !input.trim()}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </form>
            <p className="chat-disclaimer">
              AI assistant. A person reviews every brief. No details are sold.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
  return typeof document !== "undefined" ? createPortal(content, document.body) : null;
}
