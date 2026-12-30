# =============================================================================
# Stage 1: Base image with Bun on Alpine
# =============================================================================
FROM oven/bun:1.5-alpine AS base
WORKDIR /repo

# =============================================================================
# Stage 2: Install all workspace dependencies
# Copies only package manifests first for better layer caching.
# =============================================================================
FROM base AS deps

COPY package.json bun.lock ./
COPY packages/panda-preset/package.json ./packages/panda-preset/package.json
COPY packages/react/package.json        ./packages/react/package.json
COPY packages/cli/package.json          ./packages/cli/package.json
COPY packages/mcp/package.json          ./packages/mcp/package.json
COPY components/package.json            ./components/package.json
COPY website/package.json               ./website/package.json

RUN bun install --frozen-lockfile

# =============================================================================
# Stage 3: Build workspace packages and the website
# =============================================================================
FROM base AS builder

COPY --from=deps /repo ./
COPY . .

ARG VITE_SOURCE_REPO=dreamy-ui/dreamy-ui
ENV VITE_SOURCE_REPO=$VITE_SOURCE_REPO
ARG VITE_PUBLIC_POSTHOG_PROJECT_TOKEN
ENV VITE_PUBLIC_POSTHOG_PROJECT_TOKEN=$VITE_PUBLIC_POSTHOG_PROJECT_TOKEN
ARG VITE_PUBLIC_POSTHOG_HOST
ENV VITE_PUBLIC_POSTHOG_HOST=$VITE_PUBLIC_POSTHOG_HOST
# Prisma migrate and docs sync run during build; keep path aligned with runtime DATABASE_URL.
ENV DATABASE_URL=file:./prisma/data.db

RUN bun --filter @dreamy-ui/panda-preset build && \
    bun --filter @dreamy-ui/react build && \
    bun --filter dreamy-ui-website build && \
    bun --filter dreamy-ui-website docs:sync

# Drop devDependencies before the runner stage. Re-generate Prisma client after prune,
# then recompile the AOT bundle against the pruned production node_modules.
RUN bun install --frozen-lockfile --production && \
    cd website && bunx prisma generate && bun run build:aot

# Single archive avoids Coolify/BuildKit failures copying huge node_modules trees.
RUN tar -cf /tmp/node_modules.tar node_modules

# =============================================================================
# Stage 4: Minimal production runner
# Keep the monorepo layout so workspace symlinks in node_modules stay valid.
# =============================================================================
# Share the exact same Bun base stage so --aot-program-file matches the compiler version.
FROM base AS runner
WORKDIR /repo

RUN apk add --no-cache wget

COPY --from=builder /repo/package.json /repo/bun.lock ./
COPY --from=builder /repo/packages/panda-preset ./packages/panda-preset
COPY --from=builder /repo/packages/react ./packages/react
COPY --from=builder /repo/website ./website
COPY --from=builder /tmp/node_modules.tar /tmp/node_modules.tar
RUN tar -xf /tmp/node_modules.tar && rm /tmp/node_modules.tar

WORKDIR /repo/website

EXPOSE 3000

ENV NODE_ENV=production
ENV DATABASE_URL=file:./prisma/data.db

CMD ["bun", "--aot-program-file", "./build/server/index.aot"]
