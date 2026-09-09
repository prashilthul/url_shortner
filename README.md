# TINYPATH

A self-hosted URL shortener with accounts, API keys, link management, and click analytics. Links are created behind authentication, tracked per user, and redirect through a single route handler.

## What it does

- Shorten URLs with either a random 7-character code or a custom alias (4–10 chars).
- Register / log in. Sessions use a short-lived access token plus a rotating refresh token, both in `httpOnly` cookies.
- Manage links from a dashboard: list, search, edit the destination, toggle active/inactive, copy, delete.
- Generate scoped API keys for programmatic link creation (`X-API-Key` header).
- Basic analytics: total links, total clicks, a 30-day daily timeline, and top links.
- Public redirects: `GET /<code>` looks the link up and 302s to the destination, logging the click in the background.

It is a single Next.js application — pages, API routes, and the redirect handler all live in one service. No separate backend.

## Tech stack

| Piece | Choice |
|---|---|
| Runtime | Next.js (App Router) on Node.js |
| Language | TypeScript |
| Database | PostgreSQL, via Prisma |
| Auth | JWT (access + rotating refresh), `httpOnly` cookies, bcrypt password hashing |
| API keys | `tp_`-prefixed secrets, SHA-256 hashed at rest |
| Styling | Tailwind CSS v4 |

## Performance & Monitoring

Real-time metrics from production monitoring:

| Metric | Value |
|---|---|
| Throughput | 0.0667 req/s |
| p95 Latency | 92.5 ms |
| Redirect p95 | 87.2 ms |

![Latency & Traffic](1.png)

## Requirements

- Node.js 20+
- A PostgreSQL database (or `docker compose up -d db`)

## Running it

Copy the env template and fill it in:

```bash
cp .env.example .env
```

Set `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` (32+ chars), and `NEXT_PUBLIC_APP_URL`.

Install, generate the Prisma client, run migrations, then start:

```bash
npm install
npx prisma migrate deploy
npm run dev
```

Open http://localhost:3000.

With Docker (app + database):

```bash
docker compose up -d
```

> The compose file runs the dev server with live reload. Containers are set to `restart: no` — bring them up explicitly with `docker compose up -d` when you want them.

## Project layout

```
src/
  app/
    (auth)/login|register      # Login / signup pages
    (dashboard)/               # Dashboard, analytics, API keys
    api/                       # REST API routes (auth, links, keys, analytics, health)
    [shortcode]/route.ts       # Public redirect handler
    page.tsx                   # Landing page
  components/                  # Navbar, footer, quick-shorten widget, toasts
  lib/
    auth/                      # JWT, cookies, password hashing, user lookup
    rate-limiter.ts            # In-memory token buckets
    prisma.ts                  # Prisma client (singleton)
  utils/
    shortcode.ts               # Code generation / alias validation
    url.ts                     # URL validation (incl. SSRF guards)
```

## How it works

### Authentication

- Register or log in with email + password. Passwords are hashed with bcrypt (cost 12).
- On success you get two `httpOnly` cookies: `token` (15 min) and `refresh` (7 days).
- When the access token expires, `/api/auth/me` attempts a silent refresh: it verifies the refresh token, revokes the used one, and issues a new pair. The same rotation logic lives in `/api/auth/refresh`.
- Logging out revokes the refresh token server-side and clears both cookies.

### Creating and resolving links

1. Authenticated user POSTs `{ originalUrl, customAlias?, expiresAt? }` to `/api/links`.
2. The URL is validated (protocol, private-IP / localhost blocking) and normalized.
3. A unique code is generated (or your alias is checked for conflicts).
4. When someone visits `/<code>`, the handler finds the link, checks it's active and not expired/deleted, records the click asynchronously, and redirects.

The click write is fire-and-forget (`void (async () => …)()`), so a slow database doesn't slow down the redirect itself.

### Rate limiting

In-memory token buckets (no external dependency), keyed by user or IP:

- Login: 10 attempts / IP (5 per min refill)
- Registration: 10 attempts / IP
- Link creation: ~10 per min per user

Because the buckets live in memory, limits are per-process. They're effective for a single instance; if you scale to multiple instances you'd move this to a shared store.

### API keys

`POST /api/keys` returns a key like `tp_…` once. Only the SHA-256 hash and an 8-char prefix are stored, so the full key can't be recovered later. Use it in the `X-API-Key` header (or as a `Bearer` token) for link creation without a browser login.

## Security notes

- **Cookies** are `httpOnly`, `SameSite=lax`, and `Secure` in production.
- **Refresh tokens** are single-use: rotated on every refresh, revoked on logout.
- **SSRF guards** in URL validation: only `http`/`https`, and private-network / localhost targets are rejected.
- **API keys** are stored hashed, never in plaintext.
- **Soft deletes** — links are flagged `deletedAt` rather than hard-deleted, so a removed link's redirect stops working while the row survives for auditing.
- **Passwords** use bcrypt, not a fast hash.

There are deliberate trade-offs worth knowing:

- Analytics geo fields (`country`, `city`) exist in the schema but aren't populated — no geo-IP lookup is wired up yet.
- Click counting has no dedup or bot filtering, so numbers include crawlers.
- Rate limits and token buckets reset if the process restarts.

## API overview

Base: `/api`. All endpoints except `POST /api/auth/login`, `POST /api/auth/register`, and `/api/health` require a session cookie or API key.

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create account, sets cookies |
| POST | `/api/auth/login` | Log in, sets cookies |
| POST | `/api/auth/logout` | Revoke refresh token, clear cookies |
| GET | `/api/auth/me` | Current user (silently refreshes tokens) |
| POST | `/api/auth/refresh` | Explicitly rotate token pair |
| POST | `/api/links` | Create a short link |
| GET | `/api/links` | List links (search, cursor pagination) |
| GET | `/api/links/:id` | Single link + recent clicks |
| PATCH | `/api/links/:id` | Edit URL, active state, expiry |
| DELETE | `/api/links/:id` | Soft-delete |
| POST | `/api/links/batch` | Create up to 50 links in one request |
| GET | `/api/analytics/overview` | KPIs, 30-day timeline, top links |
| GET | `/api/keys` | List API keys |
| POST | `/api/keys` | Generate an API key |
| DELETE | `/api/keys/:id` | Revoke a key |
| GET | `/api/health` | DB health check |

### Example

```bash
curl -X POST http://localhost:3000/api/links \
  -H "Content-Type: application/json" \
  -H "X-API-Key: tp_<your-key>" \
  -d '{"originalUrl": "https://example.com/some/long/path"}'
```

## Scripts

- `npm run dev` — dev server
- `npm run build` / `npm start` — production build and serve
- `npm run lint` — ESLint
- `npx prisma migrate deploy` — apply schema migrations

## Known limitations

- No email verification or password reset flow yet.
- No per-link analytics page (the API returns recent clicks, but there's no UI for it).
- The batch endpoint creates links but ignores custom aliases and expiry.