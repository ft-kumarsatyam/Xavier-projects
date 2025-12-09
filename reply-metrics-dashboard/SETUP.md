# Complete Setup Guide

## 📋 Environment Variables (.env.local)

Create a `.env.local` file in the `reply-metrics-dashboard` folder with these variables:

### 🔴 Required (Core Functionality)

```bash
# n8n Integration - Your Execute Workflow Trigger webhook URL
N8N_EXECUTE_URL=https://your-n8n-instance.com/webhook/execute-workflow-trigger
```

### 🟡 Optional but Recommended

```bash
# Metrics WebSocket - For real-time dashboard updates
# Point this to your n8n WebSocket endpoint or Redis proxy
NEXT_PUBLIC_METRICS_WS_URL=wss://your-n8n-metrics-ws-endpoint
```

### 🟢 Optional (Phase 3: Team Auth + RBAC)

```bash
# Supabase Auth - Only needed if you want team authentication
# Get these from: https://supabase.com/dashboard/project/_/settings/api
# NOTE: You need the API URL and anon key, NOT the PostgreSQL connection string
NEXT_PUBLIC_SUPABASE_URL=https://wkmmgplilkzcmqzbqkyo.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# Supabase Service Role - Only for server-side admin tasks (rarely needed)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

**How to get Supabase credentials:**
1. Go to your Supabase project dashboard
2. Click **Settings** → **API** (or go to: https://supabase.com/dashboard/project/wkmmgplilkzcmqzbqkyo/settings/api)
3. Under **Project API keys**, copy:
   - **Project URL** → Use as `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → Use as `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** key (optional) → Use as `SUPABASE_SERVICE_ROLE_KEY` if needed

**Important:** The PostgreSQL connection string (`postgresql://...`) is for direct database access and is NOT what the Next.js app needs. Use the API credentials instead.

### 🔵 Optional (If n8n doesn't publish metrics directly)

```bash
# Upstash Redis - For metrics pub/sub (only if you use /api/publish)
UPSTASH_REDIS_REST_URL=https://your-redis-instance.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-redis-token
UPSTASH_REDIS_CHANNEL=reply-metrics
```

---

## 🔌 External Services You Need to Connect

### 1. **n8n Workflow** (Required)

**What you need:**
- Your n8n instance running with the "AI Agent to chat with Airtable and analyze data.json" workflow imported
- An Execute Workflow Trigger node configured
- The webhook URL from that trigger

**How to get it:**
1. Import the workflow JSON into n8n
2. Find the "Execute Workflow Trigger" node
3. Copy its webhook URL (looks like: `https://your-n8n.com/webhook/execute-workflow-trigger`)
4. Add it to `.env.local` as `N8N_EXECUTE_URL`

**What it does:**
- Receives classification requests from your Next.js app
- Runs the AI Agent classification workflow
- Returns JSON with `category`, `reason`, `confidence`, `follow_up_date`, etc.

---

### 2. **Supabase** (Optional - Phase 3)

**What you need:**
- A Supabase project (free tier works)
- Database tables created from `supabase/schema.sql`

**How to set it up:**
1. Go to https://supabase.com and create a project
2. Go to Settings → API
3. Copy:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - anon/public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Go to SQL Editor and run the SQL from `supabase/schema.sql`
5. This creates: `teams`, `team_members`, `sdr_mappings`, `campaign_configs`, `metrics_log` tables with RLS policies

**What it does:**
- Handles user authentication (email/password)
- Manages teams and team memberships
- Stores SDR mappings (email → Slack user ID)
- Stores campaign configurations per team
- Logs metrics with team isolation

---

### 3. **Upstash Redis** (Optional)

**What you need:**
- An Upstash Redis database (free tier works)

**How to set it up:**
1. Go to https://upstash.com and create a Redis database
2. Copy:
   - REST URL → `UPSTASH_REDIS_REST_URL`
   - REST Token → `UPSTASH_REDIS_REST_TOKEN`
3. Set channel name (default: `reply-metrics`) → `UPSTASH_REDIS_CHANNEL`

**What it does:**
- Publishes metrics events when replies are classified
- Allows real-time updates via WebSocket subscription
- Used by n8n Code node to publish metrics

**Note:** You can skip this if n8n publishes metrics directly via WebSocket instead of Redis.

---

### 4. **WebSocket Endpoint** (Optional but Recommended)

**What you need:**
- A WebSocket server that streams metrics updates

**Options:**

**Option A: n8n WebSocket Response**
- Configure n8n Webhook node to respond via WebSocket
- Point `NEXT_PUBLIC_METRICS_WS_URL` to that endpoint

**Option B: Redis Proxy**
- Create a small Node.js/Edge function that:
  1. Subscribes to Upstash Redis `PUBLISH` events
  2. Forwards them via WebSocket to connected clients
  3. Point `NEXT_PUBLIC_METRICS_WS_URL` to this proxy

**What it does:**
- Streams real-time metrics to the dashboard
- Updates KPI cards and charts without page refresh

---

## 📝 Minimum Setup (To Get Started)

**Minimum `.env.local` file:**

```bash
# Only this is required to start
N8N_EXECUTE_URL=https://your-n8n-instance.com/webhook/execute-workflow-trigger
```

**Everything else is optional:**
- ✅ App will run without Supabase (auth disabled)
- ✅ App will run without WebSocket (no real-time updates)
- ✅ App will run without Redis (if n8n doesn't use it)

---

## 🚀 Quick Start Checklist

- [ ] Create `.env.local` file
- [ ] Add `N8N_EXECUTE_URL` (required)
- [ ] Import n8n workflow JSON
- [ ] Test classification form in UI
- [ ] (Optional) Set up Supabase for Phase 3
- [ ] (Optional) Set up Redis for metrics pub/sub
- [ ] (Optional) Set up WebSocket for real-time updates

---

## 🔍 Testing Your Setup

1. **Test n8n connection:**
   - Open the classification form in the UI
   - Enter a reply text
   - Click "Classify"
   - Should see category, confidence, reason returned

2. **Test Supabase (if configured):**
   - Try to access `/api/classify` with auth headers
   - Should see `team_id` and `user_email` passed to n8n

3. **Test WebSocket (if configured):**
   - Open browser console
   - Should see WebSocket connection status
   - Metrics should update in real-time

---

## 📚 Additional Resources

- **n8n Docs:** https://docs.n8n.io
- **Supabase Docs:** https://supabase.com/docs
- **Upstash Redis Docs:** https://docs.upstash.com/redis
- **Next.js Env Vars:** https://nextjs.org/docs/app/building-your-application/configuring/environment-variables

