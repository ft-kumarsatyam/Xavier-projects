# Reply Router Metrics

Next.js 15 + Tailwind + shadcn-style UI for live reply-classification metrics. Auth0 protects the app, n8n powers automation, Upstash Redis delivers real-time streams, and Supabase backs team data.

## Overview
- Real-time metrics: KPI cards, pie + bar charts, reply feed with “View more” pagination.
- Auth: Auth0 Universal Login (email/password) with protected routes.
- Automation: n8n receives classifications, publishes to Redis, and returns enriched data.
- Data: Upstash Redis for pub/sub; Supabase for team metadata and optional RLS; WebSocket client for live updates.
- UI shell: Header, nav, sidebar, footer, support/docs modals, dedicated pages for Metrics, Settings, Team, and Status.

## Getting started
```bash
cd reply-metrics-dashboard
npm install
npm run dev
```

## Environment variables (.env.local)
Core
- `N8N_EXECUTE_URL`

Auth0
- `AUTH0_BASE_URL`
- `AUTH0_ISSUER_BASE_URL`
- `AUTH0_CLIENT_ID`
- `AUTH0_CLIENT_SECRET`
- `AUTH0_SECRET`
- `AUTH0_REDIRECT_URI`
- `AUTH0_POST_LOGOUT_REDIRECT_URI`

Real-time / Data
- `NEXT_PUBLIC_METRICS_WS_URL` (optional WebSocket endpoint)
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
- `UPSTASH_REDIS_CHANNEL`

Supabase (used by APIs/metrics context)
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (optional for admin tasks)

Deploy with `vercel --prod` (ensure all env vars are set in Vercel).

## How automation works (n8n + Redis + WebSockets)
1) n8n receives inbound classification events (e.g., from Instantly, email replies, etc.).
2) n8n Code node publishes to Upstash Redis REST:
   - Event message: `{ category, campaign_name, lead_email, timestamp }`
   - Snapshot message (optional): `{ snapshot: { repliesToday, meetingReady, positive, processing, categories, hourly, lastEventAt } }`
3) A WebSocket endpoint (or proxy) subscribes to the Redis channel and pushes events to the frontend via `NEXT_PUBLIC_METRICS_WS_URL`.
4) The dashboard listens in real time: KPI cards, charts, and feed update instantly.

Example n8n Code node:
```js
const redisUrl = $env.UPSTASH_REDIS_REST_URL;
const redisToken = $env.UPSTASH_REDIS_REST_TOKEN;
const channel = $env.UPSTASH_REDIS_CHANNEL ?? "reply-metrics";

const payload = {
  category: $json.category,
  campaign: $json.campaign_name,
  lead: $json.lead_email,
  timestamp: new Date().toISOString()
};

await fetch(redisUrl + "/publish/" + channel, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${redisToken}`,
    "Content-Type": "application/json"
  },
  body: JSON.stringify(payload)
});

return $json;
```

## Data contract (frontend expects)
- Event: `{ category: "meeting_ready" | "positive" | "neutral" | "ooo" | "bounce" | "not_interested" | "processing", timestamp?: string }`
- Snapshot: `{ snapshot: { repliesToday, meetingReady, positive, processing, categories: Record<string, number>, hourly: { hour, count }[], lastEventAt } }`

## Pages & UX
- Dashboard `/`: KPIs, charts, reply form/preview, buckets, reply feed with “View more.”
- Metrics `/metrics`: Dedicated live metrics view.
- Settings `/settings`: Notification, webhook, Redis channel, refresh interval.
- Team `/team`: Invite members, view roles.
- Status `/status`: Service health (WebSocket, n8n, Redis, Supabase, Auth0).
- Support / Docs: Modals from footer.
- Shell: Header, nav, sidebar quick links, footer with attribution.

## Auth (Auth0)
- Universal Login (email/password) via Auth0.
- Protected routes enforced in middleware; login at `/login`, logout via `/api/auth/logout`.
- Set Allowed Callback/Logout/Web Origins in Auth0 to match your `AUTH0_BASE_URL` and redirect URIs.

## Notes
- Charts use `recharts`.
- shadcn primitives are hand-added (card, badge, dialog, etc.).
- `/api/publish` (if used) helps Vercel publish into Upstash; optional when n8n publishes directly.
- Supabase schema + RLS in `supabase/schema.sql` (teams, memberships, mappings, campaign configs, metrics log). Pass `x-team-id` to scope metrics/requests.
