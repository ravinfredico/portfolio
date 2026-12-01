# Production image: Next.js standalone server (no dev dependencies, runs as a non-root user).
# Build:  docker build -t ravin-portfolio --build-arg SITE_URL=https://your-domain .
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM node:22-alpine AS build
WORKDIR /app
ARG SITE_URL=http://localhost
ARG SCRIBE_DEMO_URL=
ARG UMAMI_SRC=
ARG UMAMI_WEBSITE_ID=
ENV SITE_URL=$SITE_URL SCRIBE_DEMO_URL=$SCRIBE_DEMO_URL UMAMI_SRC=$UMAMI_SRC UMAMI_WEBSITE_ID=$UMAMI_WEBSITE_ID NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:22-alpine AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
RUN addgroup -S app && adduser -S app -G app
COPY --from=build --chown=app:app /app/.next/standalone ./
COPY --from=build --chown=app:app /app/.next/static ./.next/static
COPY --from=build --chown=app:app /app/public ./public
USER app
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD wget -qO- http://127.0.0.1:3000/robots.txt >/dev/null || exit 1
CMD ["node", "server.js"]
