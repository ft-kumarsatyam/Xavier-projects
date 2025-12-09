# Build stage
FROM node:18-alpine AS builder
WORKDIR /app

# Install deps
COPY package.json package-lock.json ./
RUN npm ci

# Copy source
COPY . .

# Build Next.js (standalone output)
RUN npm run build

# Runtime stage
FROM node:18-alpine AS runner
WORKDIR /app

# Set NODE_ENV
ENV NODE_ENV=production

# Copy standalone build
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

# Expose port
EXPOSE 3000

# Default Next.js port
ENV PORT=3000

# Runtime env vars (provide at docker run / compose)
# N8N_EXECUTE_URL
# NEXT_PUBLIC_SUPABASE_URL
# NEXT_PUBLIC_SUPABASE_ANON_KEY
# UPSTASH_REDIS_REST_URL (optional)
# UPSTASH_REDIS_REST_TOKEN (optional)
# UPSTASH_REDIS_CHANNEL (optional)
# NEXT_PUBLIC_METRICS_WS_URL (optional)
# AUTH0_BASE_URL
# AUTH0_ISSUER_BASE_URL
# AUTH0_CLIENT_ID
# AUTH0_CLIENT_SECRET
# AUTH0_SECRET
# AUTH0_REDIRECT_URI
# AUTH0_POST_LOGOUT_REDIRECT_URI

# Start app
CMD ["node", "server.js"]

