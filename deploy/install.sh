#!/usr/bin/env bash
# První instalace Caravanixu na čistý server s Ubuntu/Debianem (stejně jako rozvadix). Spusťte jako root ve složce
# repozitáře (např. /opt/caravanix, viz docs/NASAZENI.md):
#   Varianta A, vlastní server:          DOMAIN=caravanix.cz ./deploy/install.sh
#   Varianta B, za jiným proxy (rozvadix): DOMAIN=caravanix.cz ZA_PROXY=1 [PORT=8081] [PROXY_SIT=rozvadix_default] ./deploy/install.sh
# U varianty A musí doména (DNS záznam A, i www) už mířit na tento server, jinak Caddy nezíská certifikát.
# Web je statický: žádná databáze, hesla ani zálohy dat. Tajemství se na server nedávají.
set -euo pipefail
cd "$(dirname "$0")/.."
: "${DOMAIN:?zadejte DOMAIN=...}"

command -v docker >/dev/null || curl -fsSL https://get.docker.com | sh

if [ ! -f .env ]; then
  {
    echo "DOMAIN=$DOMAIN"
    if [ -n "${ZA_PROXY:-}" ]; then
      echo "COMPOSE_FILE=docker-compose.za-proxy.yml"
      echo "PORT=${PORT:-8081}"
      echo "PROXY_SIT=${PROXY_SIT:-rozvadix_default}"
    fi
  } > .env
  echo "Vytvořen .env pro $DOMAIN${ZA_PROXY:+ (za proxy, port ${PORT:-8081})}"
fi

VERZE="${VERZE:-$(cat VERZE 2>/dev/null || echo "instalace $(date +%F)")}" docker compose up -d --build --wait
if [ -n "${ZA_PROXY:-}" ]; then
  # shellcheck disable=SC1091
  . ./.env
  curl -fsS "http://127.0.0.1:${PORT:-8081}/verze.txt" && echo "Běží lokálně na portu ${PORT:-8081}. Doplňte blok do předního Caddy (docs/NASAZENI.md, varianta B)."
else
  echo "Hotovo: https://$DOMAIN  (certifikát se vyřizuje při prvním požadavku, chvíli to trvá)"
fi
