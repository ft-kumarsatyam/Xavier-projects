# Reply Router Metrics (Next.js + Tailwind + shadcn/ui)

## What this does
- Next.js 15 App Router + TypeScript + Tailwind + shadcn-style UI
- KPI cards: replies today, meeting ready, positive, processing
- Pie chart (category breakdown) + bar chart (hourly trend)
- WebSocket client that listens to `NEXT_PUBLIC_METRICS_WS_URL`
- `/api/publish` helper to publish metrics into Upstash Redis (`UPSTASH_REDIS_*`)

## Getting started
```bash
cd reply-metrics-dashboard
npm install
npm run dev
```

**📖 For complete setup instructions, see [SETUP.md](./SETUP.md)**

Set env vars in `.env.local`:
```
NEXT_PUBLIC_METRICS_WS_URL=wss://your-n8n-metrics-ws
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
UPSTASH_REDIS_CHANNEL=reply-metrics
N8N_EXECUTE_URL=https://your-n8n/execute-workflow-trigger
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=... (only if you run server-side admin tasks; not required for client)
```

Deploy: `vercel --prod` (make sure env vars are set in Vercel).

## n8n wiring (publish metrics)
Webhook → Code → Respond

Example Code node (JS):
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

If you also want a full snapshot message, publish `{ snapshot: { repliesToday, meetingReady, positive, processing, categories, hourly, lastEventAt } }`.

Classification form path:
- Frontend posts to `/api/classify` → forwards to `N8N_EXECUTE_URL` (your Execute Workflow Trigger). Response is shown in the UI with category, confidence, reason, follow_up_date, etc. The API also passes `team_id` (header `x-team-id` or body) and `user_email` from Supabase session if present.

## Data format expected by the app
- Event: `{ category: "meeting_ready" | "positive" | "neutral" | "ooo" | "bounce" | "not_interested" | "processing", timestamp?: string }`
- Snapshot: `{ snapshot: { repliesToday, meetingReady, positive, processing, categories: Record<string, number>, hourly: { hour, count }[], lastEventAt } }`

## WebSocket options
- Point `NEXT_PUBLIC_METRICS_WS_URL` to:
  - n8n Webhook > WS reply stream, or
  - A small proxy that subscribes to Upstash Redis `PUBLISH` and forwards via WS.

## Notes
- Charts use `recharts`.
- shadcn primitives are hand-added (card, badge, etc.). Extend as needed.
- `/api/publish` is a helper if you want Vercel to publish metrics into Upstash; skip if n8n publishes directly.
- Supabase Auth + teams scaffold:
  - Helpers: `src/lib/supabase/server.ts` / `client.ts`; middleware wires cookies.
  - Schema + RLS: see `supabase/schema.sql` (teams, team_members, sdr_mappings, campaign_configs, metrics_log).
  - Pass `x-team-id` to API calls so routing/classification/metrics are scoped per team.

