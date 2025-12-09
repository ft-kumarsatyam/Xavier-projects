# Redis & WebSocket Setup Guide

## 🔴 Redis Integration (Added to n8n Workflow)

### What Was Added:
1. **Redis - Check Cache** - Checks if classification result exists in cache before processing
2. **Redis - Store Result** - Stores classification results in Redis (1 hour TTL)
3. **Redis - Publish Metrics** - Publishes metrics to Redis channel for real-time dashboard updates

### Workflow Flow:
```
Webhook → Redis Check Cache → Switch → [Process] → Response → Redis Store → Redis Publish → Final Response
```

### n8n Environment Variables Needed:

Add these to your **n8n environment variables** (Settings → Environment Variables):

```bash
UPSTASH_REDIS_REST_URL=https://your-redis-instance.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-redis-token-here
UPSTASH_REDIS_CHANNEL=reply-metrics
```

### How to Get Upstash Redis Credentials:

1. Go to https://console.upstash.com
2. Create a Redis database (or use existing)
3. Click on your database
4. Go to **REST API** tab
5. Copy:
   - **UPSTASH_REDIS_REST_URL** - The REST URL
   - **UPSTASH_REDIS_REST_TOKEN** - The REST Token
6. Add these to n8n environment variables

### Benefits:
- ✅ **Caching**: Same replies are classified instantly (1 hour cache)
- ✅ **Real-time Metrics**: Dashboard updates automatically via Redis pub/sub
- ✅ **Performance**: Reduces API calls and processing time

---

## 🔵 WebSocket URL Setup

### Option 1: Use Upstash Redis WebSocket Proxy (Recommended)

Since you're using Upstash Redis, you need a **WebSocket proxy** that:
1. Subscribes to Redis `PUBLISH` events
2. Forwards them via WebSocket to your Next.js app

#### Create a Simple WebSocket Proxy:

**Option A: Vercel Edge Function** (Easiest)

Create `reply-metrics-dashboard/src/app/api/ws/route.ts`:

```typescript
import { NextRequest } from 'next/server';

export async function GET(req: NextRequest) {
  // This creates a WebSocket endpoint that subscribes to Redis
  // Implementation depends on your WebSocket library
  // You can use `ws` or `@upstash/redis` with WebSocket support
}
```

**Option B: Separate Node.js Server** (More Control)

Create a small Node.js server that:
- Subscribes to Upstash Redis channel
- Broadcasts to connected WebSocket clients
- Deploy to Railway/Render/Fly.io

**Option C: Use n8n WebSocket Response** (If Available)

If n8n supports WebSocket responses, you can:
1. Add a WebSocket Response node after Redis Publish
2. Use that WebSocket URL directly

### Option 2: Direct n8n WebSocket (If Supported)

If your n8n instance supports WebSocket responses:
1. Add a **WebSocket Response** node after Redis Publish Metrics
2. Configure it to stream metrics
3. Use that WebSocket URL in `.env.local`

### Your `.env.local` WebSocket URL:

```bash
# Option 1: Your WebSocket proxy (if you create one)
NEXT_PUBLIC_METRICS_WS_URL=wss://your-ws-proxy.vercel.app/api/ws

# Option 2: n8n WebSocket (if available)
NEXT_PUBLIC_METRICS_WS_URL=wss://ftsatyam.app.n8n.cloud/ws/metrics

# Option 3: Leave empty if you don't need real-time updates
# NEXT_PUBLIC_METRICS_WS_URL=
```

---

## 📋 Complete Setup Checklist

### n8n Environment Variables:
- [ ] `UPSTASH_REDIS_REST_URL` - From Upstash console
- [ ] `UPSTASH_REDIS_REST_TOKEN` - From Upstash console  
- [ ] `UPSTASH_REDIS_CHANNEL` - Set to `reply-metrics` (or custom)

### Next.js `.env.local`:
- [ ] `N8N_EXECUTE_URL` - Your webhook URL ✅ (Already set)
- [ ] `NEXT_PUBLIC_SUPABASE_URL` - Supabase URL ✅ (Already set)
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase key ✅ (Already set)
- [ ] `UPSTASH_REDIS_REST_URL` - Same as n8n
- [ ] `UPSTASH_REDIS_REST_TOKEN` - Same as n8n
- [ ] `UPSTASH_REDIS_CHANNEL` - Same as n8n (`reply-metrics`)
- [ ] `NEXT_PUBLIC_METRICS_WS_URL` - Your WebSocket endpoint (optional)

---

## 🚀 Quick Start

### 1. Set Up Upstash Redis:
```bash
# Go to https://console.upstash.com
# Create Redis database
# Copy REST URL and Token
```

### 2. Add to n8n:
- Settings → Environment Variables
- Add: `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `UPSTASH_REDIS_CHANNEL`

### 3. Add to Next.js `.env.local`:
```bash
UPSTASH_REDIS_REST_URL=https://your-redis.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-token
UPSTASH_REDIS_CHANNEL=reply-metrics
```

### 4. Test:
- Send a classification request from Next.js app
- Check n8n execution logs - should see Redis operations
- Check Upstash Redis console - should see cached data and published messages

---

## 🔍 Testing Redis Integration

### Test Cache:
1. Send same reply text twice
2. First request: processes normally
3. Second request: should return cached result instantly

### Test Metrics Publishing:
1. Send a classification request
2. Check Upstash Redis console → Monitor → Pub/Sub
3. Should see messages published to `reply-metrics` channel

### Test WebSocket (if set up):
1. Open Next.js dashboard
2. Send classification request
3. Dashboard should update in real-time via WebSocket

---

## 📝 Notes

- **Cache TTL**: Classification results are cached for 1 hour
- **Cache Key**: Based on reply text hash or lead email
- **Metrics Format**: Published as JSON with category, lead info, timestamp
- **WebSocket**: Optional - dashboard works without it, just no real-time updates

---

## 🆘 Troubleshooting

### Redis Not Working:
- Check n8n environment variables are set correctly
- Verify Upstash Redis credentials
- Check n8n execution logs for Redis errors

### WebSocket Not Connecting:
- Verify WebSocket URL is correct
- Check browser console for connection errors
- Ensure WebSocket proxy/server is running

### Metrics Not Updating:
- Verify Redis channel name matches (`reply-metrics`)
- Check if messages are being published (Upstash console)
- Ensure WebSocket is subscribed to correct channel

