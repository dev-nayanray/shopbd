# =============================================================================
# ShopBD CommerceOS - Multi-Stage Dockerfile
# =============================================================================
# Stages:
#   1. deps    - Install production dependencies only
#   2. builder - Install all dependencies + build the Next.js standalone output
#   3. dev     - Development image with hot-reload support
#   4. production - Minimal production image with standalone output
# =============================================================================

# ---------------------------------------------------------------------------
# Base: Node.js 20 Alpine
# ---------------------------------------------------------------------------
FROM node:20-alpine AS base
RUN apk add --no-cache libc6-compat
WORKDIR /app

# ---------------------------------------------------------------------------
# Stage 1: deps - Install production dependencies only
# ---------------------------------------------------------------------------
FROM base AS deps
# Check package-lock.json or bun.lockb for dependency resolution
COPY package.json bun.lock* package-lock.json* ./

# Install production dependencies only (prune devDependencies later)
RUN if [ -f "bun.lock" ]; then \
      npm install --omit=dev --ignore-scripts; \
    else \
      npm ci --omit=dev --ignore-scripts; \
    fi

# Generate Prisma client (needed at runtime)
COPY prisma ./prisma/
RUN npx prisma generate

# ---------------------------------------------------------------------------
# Stage 2: builder - Full install + build
# ---------------------------------------------------------------------------
FROM base AS builder
COPY package.json bun.lock* package-lock.json* ./

# Install ALL dependencies (including devDependencies for build)
RUN if [ -f "bun.lock" ]; then \
      npm install --ignore-scripts; \
    else \
      npm ci --ignore-scripts; \
    fi

# Copy source code
COPY . .

# Generate Prisma client
RUN npx prisma generate

# Build Next.js with standalone output
# Environment variables needed at build time
ARG NEXT_PUBLIC_APP_URL=https://shopbd.example.com
ARG NEXT_PUBLIC_API_URL=https://api.shopbd.example.com
ARG NEXT_PUBLIC_CDN_URL=https://cdn.shopbd.example.com
ARG NEXT_PUBLIC_STRIPE_PK=pk_live_placeholder
ARG NEXT_PUBLIC_GA_ID=G-PLACEHOLDER
ARG NEXT_PUBLIC_SENTRY_DSN=https://placeholder@sentry.io/123

ENV NEXT_PUBLIC_APP_URL=${NEXT_PUBLIC_APP_URL}
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
ENV NEXT_PUBLIC_CDN_URL=${NEXT_PUBLIC_CDN_URL}
ENV NEXT_PUBLIC_STRIPE_PK=${NEXT_PUBLIC_STRIPE_PK}
ENV NEXT_PUBLIC_GA_ID=${NEXT_PUBLIC_GA_ID}
ENV NEXT_PUBLIC_SENTRY_DSN=${NEXT_PUBLIC_SENTRY_DSN}
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# Build the application
RUN npm run build

# ---------------------------------------------------------------------------
# Stage 3: dev - Development image with hot-reload
# ---------------------------------------------------------------------------
FROM base AS dev
ENV NODE_ENV=development

# Install ALL dependencies
COPY package.json bun.lock* package-lock.json* ./
RUN if [ -f "bun.lock" ]; then \
      npm install --ignore-scripts; \
    else \
      npm ci --ignore-scripts; \
    fi

COPY prisma ./prisma/
RUN npx prisma generate

COPY . .

# Expose dev server port
EXPOSE 3000

# Health check for dev mode
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/api/health || exit 1

# Start dev server with hot reload
CMD ["npm", "run", "dev", "--", "-H", "0.0.0.0"]

# ---------------------------------------------------------------------------
# Stage 4: production - Minimal image with standalone output
# ---------------------------------------------------------------------------
FROM node:20-alpine AS production
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Create non-root user for security
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Copy only the standalone build output
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

# Copy Prisma schema and migrations for runtime
COPY --from=builder --chown=nextjs:nodejs /app/prisma ./prisma
COPY --from=deps --chown=nextjs:nodejs /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=deps --chown=nextjs:nodejs /app/node_modules/@prisma ./node_modules/@prisma

# Create directory for Next.js cache (writable by nextjs user)
RUN mkdir -p .next/cache && chown nextjs:nodejs .next/cache

# Switch to non-root user
USER nextjs

# Expose application port
EXPOSE 3000

# Set hostname for standalone server
ENV HOSTNAME="0.0.0.0"
ENV PORT=3000

# Health check for production
HEALTHCHECK --interval=15s --timeout=5s --start-period=30s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/api/health || exit 1

# Start the standalone Next.js server
CMD ["node", "server.js"]
