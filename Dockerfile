# Caravanix: statický web (Astro) sestavený v Node a servírovaný přes Caddy.
# Nasazení stejně jako rozvadix: deploy/install.sh (první instalace) a deploy/nasadit.sh (další verze), návod docs/NASAZENI.md.

FROM node:22-slim AS build
WORKDIR /src
ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 ASTRO_TELEMETRY_DISABLED=1
# nejdřív jen manifesty, aby se závislosti stahovaly znovu jen při jejich změně
COPY package.json package-lock.json ./
COPY packages/engine/package.json packages/engine/
COPY packages/data/package.json packages/data/
COPY packages/ui/package.json packages/ui/
COPY apps/web/package.json apps/web/
RUN npm ci --no-audit --no-fund
COPY . .
# adresa webu pro náhledy odkazů (og:image) a verze nasazeného commitu (deploy/nasadit.sh)
ARG SITE_URL=
ARG VERZE=vyvoj
ENV SITE_URL=$SITE_URL
RUN npm run build && printf '%s\n' "$VERZE" > apps/web/dist/verze.txt

FROM caddy:2
COPY deploy/Caddyfile deploy/Caddyfile.za-proxy deploy/caddy-web.caddy /etc/caddy/
COPY --from=build /src/apps/web/dist /srv
