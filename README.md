# Scalekit

A complete digital growth studio website with an editorial visual system, a scroll-driven 3D brand journey, a pinned service showcase, a horizontal concept portfolio, a validated project inquiry form and a multilingual AI assistant.

## Stack

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS with a custom design layer
- `next/font/google`: Plus Jakarta Sans (display) and Manrope (body)
- GSAP + ScrollTrigger for the scroll timeline
- Lenis for smooth scrolling on desktop only (native touch scrolling on phones and tablets)
- Three.js for the real-time WebGL ribbon sculpture
- Framer Motion for the menu and chat panel
- SQLite through `better-sqlite3` for inquiries and chat sessions
- OpenAI-compatible Chat Completions API for the assistant, called only from the server

## Run locally

Requirements: Node.js 20.9 or later and npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

For a production-like local run:

```bash
npm run build
npm run start
```

Useful checks:

```bash
npm run typecheck
npm run build
```

## Configuration

Copy the values from `.env.example` into `.env.local` (or your host's environment settings). Do not commit secrets.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for metadata, sitemap and structured data |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Public contact email. The default is a placeholder — replace it. |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Optional WhatsApp number with country code, digits only. Leave blank to keep the form-only handoff. |
| `DATABASE_PATH` | SQLite database path. Defaults to `./data/scalekit.db` |
| `RATE_LIMIT_SALT` | Long random secret used to hash IP addresses for rate limiting |
| `LLM_BASE_URL` | OpenAI-compatible API base, including `/api/v3` but not `/chat/completions` |
| `LLM_API_KEY` | Server-only LLM credential. `ARK_API_KEY` is also accepted |
| `LLM_MODEL` | Model name, or the deployed endpoint ID for BytePlus ModelArk |

### Business placeholders

The brief did not supply a real business email, WhatsApp number, pricing or verified client results. The interface therefore uses:

- `hello@scalekit.studio` as a clearly configurable contact placeholder.
- No fixed price list. The assistant explains that scope determines price.
- Four clearly labelled **concept projects**. No invented client logos, testimonials, ROAS figures or sales claims.
- Empty WhatsApp integration until `NEXT_PUBLIC_WHATSAPP_NUMBER` is set.

Replace these before a public launch.

## The chatbot

The floating **Scalekit Assistant** supports English, Hindi and Hinglish, suggested questions, service recommendations, requirement questions, human handoff and a project-brief CTA. It is styled as part of the site and becomes full-screen on mobile.

- UI: `components/site/Chat.tsx`
- Secure route: `app/api/chat/route.ts`
- Studio knowledge: `lib/chat/knowledge.ts`
- Separate system prompt: `lib/chat/system-prompt.ts`
- Hybrid response engine: `lib/chat/engine.ts`

The route validates input, stores the conversation, applies an IP-based rate limit of 30 messages per minute, and calls the LLM only on the server. The API key is never sent to the browser.

Without `LLM_API_KEY`/`ARK_API_KEY` and `LLM_MODEL`, the assistant uses the approved local knowledge fallback. This is intentional: the UI works and never pretends a model is connected. Add the server-side credentials to enable model-generated replies.

### Connect an LLM

1. Create an API key and a deployed model endpoint with an OpenAI-compatible provider.
2. Add `LLM_BASE_URL`, `LLM_API_KEY` (or `ARK_API_KEY`) and `LLM_MODEL` to the server environment.
3. Restart the server and check `GET /api/health`; `assistant.llmConfigured` should become `true`.
4. Test a message in the chat and confirm the response returns without exposing credentials.

The included prompt tells the model not to invent prices, results, testimonials or timelines. Keep the prompt and knowledge base under review when business facts change.

## Inquiry storage

`POST /api/inquiry` validates every field on the server and stores the brief in the `inquiries` table with a reference number.

- 5 requests per minute per hashed IP
- 30 KB maximum request body
- Email, name, service, budget, timeline and message validation
- No client-side database access
- The browser shows loading, success, error and reference states

The database also stores chat sessions, messages and rate-limit events. It is created automatically on first use.

## Typography, layout and motion

- Fluid type scale in `app/upgrade.css` using `clamp()`: hero `2.75rem → 7rem`, section headings `2rem → 5rem`, service headings `1.75rem → 4rem`, body `16–19px`. Headings use tight-but-safe tracking (`-0.025em`, hero `-0.032em`) and line height around `1.05–1.15`.
- Phone-first breakpoints at 400, 767, 1023 and 1080px. Services become an eight-tab single-card view with 44px tabs; Work becomes a horizontal scroll-snap track; Process becomes a vertical timeline; the contact form stacks to one column; chat becomes full-screen with `100dvh` and safe-area padding.
- Desktop (≥981px) keeps the pinned Services index and pinned horizontal Work gallery, both driven by ScrollTrigger scrub and reversible on scroll up.
- The 3D journey (`components/site/BrandJourney.tsx`, `components/scene/JourneyCanvas.tsx`) uses keyframed camera/composition, warm lighting, blue fog, particles and a portal reveal. Progress is driven by scroll position, so it reverses naturally.
- Motion respects `prefers-reduced-motion`: Lenis, pinning and scroll scrubs are removed, and all sections render as static, fully accessible layouts.
- Preview flags: `?still=1` forces the reduced-motion/static mode; `?no3d=1` forces the non-WebGL fallback while keeping the DOM scroll story.
- The 3D scene pauses when off-screen or the tab is hidden, caps pixel ratio (1.25 mobile / 1.75 desktop), and uses fewer ribbon segments and particles on phones. A WebGL context loss switches to the image fallback.
- The chat launcher tucks away (`is-tucked`) while the contact form is in view and stays hidden behind the open mobile menu.

## Accessibility

- Keyboard-accessible navigation, form controls, service tabs and chapter rail, and chat dialog.
- Chat closes on Escape, traps focus while open, and restores focus to the launcher.
- Touch targets for navigation, tabs, chapter rail and chat controls are at least 44px.
- The 3D canvas is hidden from assistive technology; all chapter copy remains in the document.

## Main structure

```text
app/
  api/chat/route.ts        AI chat route
  api/inquiry/route.ts     validated inquiry storage
  api/health/route.ts      configuration and database health
  globals.css              base, navigation and hero
  sections.css             journey, services and mockups
  work-contact.css         work, process, integrated, contact, footer
  chat.css                 assistant interface
  responsive.css           breakpoints and reduced-motion overrides
  upgrade.css              typography scale, responsive and motion refinements
  layout.tsx               metadata, next/font setup, motion provider
  page.tsx                 full page composition
components/
  motion/SmoothScroll.tsx  desktop Lenis, ScrollTrigger refresh, anchor scrolling
  scene/JourneyCanvas.tsx  Three.js sculpture, keyframed camera and render loop
  site/                    page sections and chat
lib/
  chat/                    knowledge, prompt and reply engine
  db.ts                    SQLite schema and queries
  content.ts               editable services, projects and contact links
public/assets/             optimized art-directed images
data/                      SQLite database (created at runtime, ignored by git)
```

## Deployment

Use a Node.js host with a persistent disk for SQLite (for example a VPS, Railway, Render or Fly.io with a volume). Vercel's default filesystem is ephemeral, so SQLite needs a persistent volume or a replacement hosted database before using that platform.

1. Set every environment variable in the host dashboard.
2. Use a persistent `DATABASE_PATH`, such as `/var/data/scalekit.db`.
3. Run `npm ci && npm run build`.
4. Start with `npm run start`.
5. Put the app behind HTTPS.
6. Set `NEXT_PUBLIC_SITE_URL` to the final domain and submit `/sitemap.xml`.

If you use a managed database, replace `lib/db.ts` with the provider's server client and keep the same function signatures.

## Known limits

- Chat rate limiting is stored in SQLite. For horizontally scaled deployments, use a shared rate-limit store.
- The local fallback understands English, Hindi and Hinglish service intents. A configured LLM gives broader conversation coverage.
- No analytics, email notification or CRM integration is included because no provider was supplied.
- The concept projects are design demonstrations, not client case studies.
