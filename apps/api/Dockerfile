# ─── Stage 1: Build ──────────────────────────────────────────────
FROM node:22-alpine AS builder

WORKDIR /app

# Copy workspace files
COPY package*.json turbo.json ./
COPY packages/shared/package*.json ./packages/shared/
COPY apps/api/package*.json ./apps/api/

# Install deps
RUN npm ci --workspace=packages/shared --workspace=apps/api

# Copy source
COPY packages/shared ./packages/shared
COPY apps/api ./apps/api
COPY tsconfig.base.json ./

# Build shared package then API
RUN npm run build --workspace=packages/shared 2>/dev/null || true
RUN cd apps/api && npx tsc && npx tsc-alias

# ─── Stage 2: Production ─────────────────────────────────────────
FROM node:22-alpine AS production

ENV NODE_ENV=production
WORKDIR /app

# Only install production deps
COPY package*.json ./
COPY packages/shared/package*.json ./packages/shared/
COPY apps/api/package*.json ./apps/api/

RUN npm ci --omit=dev --workspace=apps/api --workspace=packages/shared

# Copy built files
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/packages/shared/dist ./packages/shared/dist

# Non-root user for security
RUN addgroup -g 1001 -S nodejs && adduser -S qabrcode -u 1001
USER qabrcode

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:5000/health || exit 1

CMD ["node", "apps/api/dist/server.js"]
